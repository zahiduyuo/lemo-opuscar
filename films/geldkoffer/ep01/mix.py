# Score + foley + voice → out/mix.wav.   $LIB/.venv/bin/python ep01/mix.py
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.abspath(os.path.join(HERE, '../../..')))
sys.path.insert(0, LIB)
from core.audio import sampler as S, pluck as P
from core.audio import sfx as X
from core.audio.sfx import SR, add
TL = json.load(open(f'{HERE}/timeline.json')); EV = json.load(open(f'{HERE}/events.json'))['ev']
DUR = TL['dur']; N = int((DUR + 1) * SR)
sc = {s['id']: s for s in TL['scenes']}

# ---------------- voice ----------------
voice = np.zeros((N, 2), np.float32)
for L in TL['lines']:
    y, sr = sf.read(f'{HERE}/voice/{L["id"]}.wav', dtype='float32')
    add(voice, y, L['t0'], 1.0, 0)
v = voice[:, 0].copy(); v = X.compress(v / (np.abs(v).max() + 1e-9) * .9, thr=.22, ratio=3.2)
voice = np.stack([v, v], 1)

# ---------------- score: 92 BPM, A minor, Am F Dm E ----------------
BPM = 92; B = 60 / BPM
CH = [('A', [57, 60, 64]), ('F', [53, 57, 60]), ('D', [50, 53, 57]), ('E', [52, 56, 59])]
def chord_at(t): return CH[int(t / (4 * B)) % 4][1]
def section(t):
    for s in TL['scenes']:
        if s['t0'] <= t < s['t1']: return s['id']
    return 'choice'
ev = []; kal = np.zeros((N, 2), np.float32)
quiet = (sc['unit']['t1'] - 1.6, sc['open']['t0'] + .1)            # silence before the freezer opens
quiet2 = (sc['choice']['t0'], sc['choice']['t0'] + .9)               # silence before the question
nb = int(DUR / (B / 2))
for i in range(nb):
    t = i * B / 2; s = section(t); ch = chord_at(t); beat = i // 2; e8 = i % 8
    if quiet[0] <= t < quiet[1] or quiet2[0] <= t < quiet2[1] or t > DUR - .3: continue
    r = ch[0]
    # kalimba ostinato (8ths)
    if s in ('hook', 'auction', 'lease', 'open', 'weight', 'rule', 'bars', 'note', 'choice') and not (s == 'note' and e8 % 2):
        pat = [r + 12, r + 19, r + 24, r + 19, ch[1] + 12, r + 19, r + 24, ch[2] + 12]
        x = P.pluck('kalimba', pat[e8], 1.2, vel=.5 + .15 * (e8 == 0))
        add(kal, x, t, .32, -.25 + .5 * (e8 % 2))
    # marimba off-beats
    if s in ('auction', 'weight', 'rule', 'bars') and i % 2 == 1:
        ev.append((t, 'marimba', ch[(i // 2) % 3] + 12, .4, .38, .3))
    # bass: pizz on 1 and 3
    if i % 4 == 0 and s not in ('lease',):
        ev.append((t, 'marimba', r - 12, .8, .55, 0))
        add(kal, P.pluck('upright_bass_pizz', r - 24, 1.0, vel=.75), t, .55, 0)
    # vibraphone pad in note/choice/van
    if i % 8 == 0 and s in ('note', 'van', 'choice', 'unit'):
        for n in ch: ev.append((t, 'vibraphone', n, 4 * B, .32, 0))
# glock on number moments
glock_t = [TL['lines'][0]['t0'] + 1.9, sc['weight']['t0'] + .2]
for e in EV:
    if e['type'] in ('chip', 'rise'): glock_t.append(e['t'])
for t in glock_t:
    for k, n in enumerate([81, 84, 88]): ev.append((t + k * .09, 'glockenspiel', n, 1.2, .45, .2))
# vibraphone chords on the find and the end
for t in (sc['open']['t0'], DUR - 2.6):
    for n in [57, 60, 64, 69]: ev.append((t, 'vibraphone', n, 3.5, .55, 0))
music = S.render(ev, dur=DUR + 1)[:N] + kal
music = S.room(music, size=.4, mix=.16)

# ---------------- foley ----------------
fx = np.zeros((N, 2), np.float32)
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'count':
        n = 34
        for k in range(n):
            tk = t + e['dur'] * (1 - (1 - k / n) ** 1.8); add(fx, X.click(1.6 + .4 * k / n, .35), tk, .35, .2)
        add(fx, X.ding(.7), t + e['dur'], .45, 0)
    elif ty == 'cut': add(fx, X.lp(X.whoosh(.25, .5), 2500), t - .12, .25, 0)
    elif ty == 'rollup':
        r = X.bp(X.noise(1.4), 300, 2500) * X.env_exp(1.4, .6) * .25
        for k in range(18): add(fx, X.clack(.7, .25), t + k * .07, .3, -.3)
        add(fx, r, t, .5, -.3)
    elif ty == 'gavel': add(fx, X.clack(.8, 1), t, .9, .3); add(fx, X.thump(.8, 110), t, .7, .3)
    elif ty == 'stamp': add(fx, X.thump(.9, 95), t, .8, 0); add(fx, X.click(.7, .6), t, .4, 0)
    elif ty == 'hum':
        d = e['until'] - t; tt = X.t_(d)
        h = (np.sin(2 * np.pi * 60 * tt) * .5 + np.sin(2 * np.pi * 120 * tt) * .25 + X.lp(X.noise(d), 300) * .15) * .06
        f = np.minimum(1, np.minimum(tt / .4, (d - tt) / .4)); add(fx, h * f, t, 1, 0)
    elif ty == 'snap': add(fx, X.clack(1.4, 1), t, .9, 0); add(fx, X.click(2.0, .8), t + .02, .6, 0)
    elif ty == 'lid': add(fx, X.creak(.8), t, .5, 0); add(fx, X.whoosh(.5, .5), t + .1, .3, 0)
    elif ty == 'thud': add(fx, X.thump(.6, 80 + (e['i'] % 4) * 6), t, .45, -.3 + .04 * e['i'])
    elif ty == 'pop': add(fx, X.pop(.8), t, .5, .2)
    elif ty == 'paper': add(fx, X.hp(X.whoosh(.3, .6), 1500), t, .35, 0)
    elif ty == 'rise': add(fx, X.whoosh(1.4, .7), t, .35, .2)
    elif ty == 'vandoor': add(fx, X.thump(1, 70), t, .9, 0); add(fx, X.clack(.6, .7), t + .03, .5, 0)
    elif ty == 'chip': add(fx, X.ding(.6), t, .3, .4)

# ---------------- mix: duck music under voice, voice ~10 dB over music ----------------
def rms(x, m=None):
    x = x if m is None else x[m]; return np.sqrt(np.mean(x ** 2) + 1e-12)
venv = np.abs(voice[:, 0]); from scipy.ndimage import uniform_filter1d, maximum_filter1d
venv = uniform_filter1d(maximum_filter1d(venv, int(.15 * SR)), int(.2 * SR)); act = venv > .02
duck = 1 - .45 * np.clip(venv / .15, 0, 1)
vr = rms(voice[:, 0], act); mr = rms(music[:, 0], act)
music *= (vr / mr) * 10 ** (-12 / 20)
music *= duck[:, None]
fx *= (vr / (rms(fx[:, 0], np.abs(fx[:, 0]) > 1e-4) + 1e-9)) * 10 ** (-6 / 20)
mix = voice + music + fx
# fade out tail
fo = int(1.5 * SR); end = int(DUR * SR); mix[end - fo:end] *= np.linspace(1, 0, fo)[:, None]; mix[end:] = 0
for c in range(2): mix[:, c] = X.limit(mix[:, c], .9)
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', mix[:int((DUR) * SR)], SR)
print('mix written', round(DUR, 2), 's; voice rms', round(20 * np.log10(vr), 1), 'dBFS')

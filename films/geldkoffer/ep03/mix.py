# Score + foley + voice → out/mix.wav.   $LIB/.venv/bin/python ep03/mix.py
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

# ---------------- score: 116 BPM, A minor, Am F Dm E: driving, brighter than part 1 ----------------
BPM = 116; B = 60 / BPM
CH = [('A', [57, 60, 64]), ('F', [53, 57, 60]), ('D', [50, 53, 57]), ('E', [52, 56, 59])]
def chord_at(t): return CH[int(t / (4 * B)) % 4][1]
def section(t):
    for s in TL['scenes']:
        if s['t0'] <= t < s['t1']: return s['id']
    return 'choice'
ev = []; kal = np.zeros((N, 2), np.float32)
quiet = (sc['choice']['t0'] - .15, sc['choice']['t0'] + .5)          # a short breath before the question
nb = int(DUR / (B / 2))
for i in range(nb):
    t = i * B / 2; s = section(t); ch = chord_at(t); e8 = i % 8
    if quiet[0] <= t < quiet[1] or t > DUR - .3: continue
    r = ch[0]
    # kalimba ostinato (8ths), thinner in the mattress joke and the typing
    if not (s in ('sar', 'folder') and e8 % 2):
        pat = [r + 12, r + 19, r + 24, r + 19, ch[1] + 12, r + 19, r + 24, ch[2] + 12]
        add(kal, P.pluck('kalimba', pat[e8], 1.0, vel=.5 + .18 * (e8 % 4 == 0)), t, .3, -.25 + .5 * (e8 % 2))
    # marimba off-beats almost everywhere: the drive
    if i % 2 == 1 and s not in ('recap', 'folder'):
        ev.append((t, 'marimba', ch[(i // 2) % 3] + 12, .3, .34, .3))
    # pizzicato bass on every beat (part 1: every other)
    if i % 2 == 0 and not (s == 'folder' and i % 4 == 2):
        add(kal, P.pluck('upright_bass_pizz', r - 24 + (7 if i % 8 == 4 else 0), .8, vel=.7 + .1 * (i % 8 == 0)), t, .55, 0)
    if i % 8 == 0 and s in ('sar', 'folder', 'choice'):
        for n in ch: ev.append((t, 'vibraphone', n, 4 * B, .3, 0))
# glock on number moments
glock_t = [e['t'] for e in EV if e['type'] in ('chip', 'flip', 'rise', 'tick')] + [e['t'] + e['dur'] for e in EV if e['type'] == 'count']
for t in glock_t:
    for k, n in enumerate([81, 84, 88]): ev.append((t + k * .08, 'glockenspiel', n, 1.0, .42, .2))
for t in (sc['choice']['t0'] + .5, DUR - 1.3):
    for n in [57, 60, 64, 69]: ev.append((t, 'vibraphone', n, 3.0, .5, 0))

# ---------------- foley ----------------
fx = np.zeros((N, 2), np.float32)
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'count':
        n = 22
        for k in range(n):
            tk = t + e['dur'] * (1 - (1 - k / n) ** 1.8); add(fx, X.click(1.6 + .4 * k / n, .35), tk, .3, .2)
        add(fx, X.ding(.7), t + e['dur'], .4, 0)
    elif ty == 'cut': add(fx, X.lp(X.whoosh(.2, .5), 3000), t + .02, .16, 0)   # quiet, after the previous word has ended
    elif ty == 'flip': add(fx, X.clack(1.2, .8), t, .5, 0); add(fx, X.hp(X.whoosh(.15, .5), 1500), t, .3, 0)
    elif ty == 'stamp': add(fx, X.thump(.9, 95), t, .8, 0); add(fx, X.click(.7, .6), t, .4, 0)
    elif ty == 'thud': add(fx, X.thump(.6, 85 + (e['i'] % 3) * 8), t, .5, -.2 + .1 * e['i'])
    elif ty == 'sock': add(fx, X.lp(X.thump(.4, 140), 900), t, .5, .2)
    elif ty == 'counter':
        d = e['until'] - t; tt = X.t_(d)
        brr = X.bp(X.noise(d), 1500, 6000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 28 * tt))) * .25
        f = np.minimum(1, np.minimum(tt / .05, (d - tt) / .05)); add(fx, brr * f, t, .5, .3)
    elif ty == 'ding': add(fx, X.ding(.8), t, .35, .3)
    elif ty == 'pop': add(fx, X.pop(.8), t, .5, .1)
    elif ty == 'paper': add(fx, X.hp(X.whoosh(.3, .6), 1500), t, .4, 0)
    elif ty == 'pen':
        for k in range(6): add(fx, X.hp(X.noise(.05), 3000) * X.env_exp(.05, .02), t + k * .06, .12, 0)
    elif ty == 'sting': add(fx, X.whoosh(.25, .7), t - .05, .4, 0); add(fx, X.thump(.8, 60), t, .6, 0)
    elif ty == 'rise': add(fx, X.whoosh(1.0, .7), t, .3, .2)
    elif ty == 'whooshes':
        for k in range(4): add(fx, X.lp(X.whoosh(.25, .5), 2500), t + k * .12, .25, -.4)
    elif ty == 'chip': add(fx, X.ding(.6), t, .3, .4)
    elif ty == 'tick':
        for k in range(10): add(fx, X.click(1.8, .5), t - .8 + k * .08, .2, -.4)
    elif ty == 'swish': add(fx, X.lp(X.whoosh(.22, .6), 3500), t, .3, .4)
    elif ty == 'drop': add(fx, X.lp(X.whoosh(.18, .4), 2000), t, .2, 0); add(fx, X.lp(X.thump(.4, 160), 1200), t + .2, .4, 0)
    elif ty == 'scratch':
        d = .28; tt = X.t_(d); add(fx, X.bp(X.noise(d), 2000, 7000) * np.minimum(1, (d - tt) / .05) * .5, t, .35, -.3)
    elif ty == 'confetti':
        for k in range(8): add(fx, X.pop(.4 + .05 * k), t + k * .04, .18, -.4 + .1 * k)
    elif ty == 'sparkle':
        for k, n in enumerate([88, 91, 96]): ev.append((t + k * .06, 'glockenspiel', n, .8, .3, .3))
    elif ty == 'freeze': add(fx, X.hp(X.whoosh(.5, .5), 2500), t, .3, .2); ev.append((t + .1, 'glockenspiel', 93, 1.2, .25, -.2))
    elif ty == 'zip':
        for k in range(9): add(fx, X.click(2.2 + .1 * k, .4), t + k * .022, .2, .3)
    elif ty == 'riser': add(fx, X.whoosh(.7, .6), t - .3, .35, 0); add(fx, X.thump(.7, 55), t + .4, .5, 0)
    elif ty == 'typing':
        d = e['until'] - t; k = 0; tk = t
        while tk < t + d - .2:
            add(fx, X.click(1.1 + .3 * ((k * 7) % 5) / 5, .5), tk, .18, .2 - .1 * (k % 3)); k += 1
            tk += .07 + .05 * ((k * 13) % 7) / 7

music = S.render(ev, dur=DUR + 1)[:N] + kal
music = S.room(music, size=.35, mix=.14)

# ---------------- mix: duck music under voice, voice ~10 dB over music ----------------
def rms(x, m=None):
    x = x if m is None else x[m]; return np.sqrt(np.mean(x ** 2) + 1e-12)
venv = np.abs(voice[:, 0]); from scipy.ndimage import uniform_filter1d, maximum_filter1d
venv = uniform_filter1d(maximum_filter1d(venv, int(.15 * SR)), int(.2 * SR)); act = venv > .02
duck = 1 - .45 * np.clip(venv / .15, 0, 1)
vr = rms(voice[:, 0], act); mr = rms(music[:, 0], act)
music *= (vr / mr) * 10 ** (-13.5 / 20)
music *= duck[:, None]
fx *= (vr / (rms(fx[:, 0], np.abs(fx[:, 0]) > 1e-4) + 1e-9)) * 10 ** (-6 / 20)
mix = voice + music + fx
# fade out tail
fo = int(1.2 * SR); end = int(DUR * SR); mix[end - fo:end] *= np.linspace(1, 0, fo)[:, None]; mix[end:] = 0
for c in range(2): mix[:, c] = X.limit(mix[:, c], .9)
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', mix[:int((DUR) * SR)], SR)
print('mix written', round(DUR, 2), 's; voice rms', round(20 * np.log10(vr), 1), 'dBFS')

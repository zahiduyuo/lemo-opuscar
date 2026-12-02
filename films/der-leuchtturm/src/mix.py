"""Der Leuchtturm – teaser mix: original score (sampled harp, strings, vibraphone, timpani, glockenspiel),
procedural foley and ambience from the page's events, the two voices; ducked, balanced → out/mix.wav (48 kHz stereo)."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx as X
import sampler as S
from sfx import SR, add, lp, hp, bp, noise, brown, norm, env_exp, t_

EVJ = json.load(open(os.path.join(HERE, 'events.json'))); DUR = EVJ['dur']; EV = EVJ['ev']
N = int(DUR * SR) + SR
E = {e['type']: e['t'] for e in EV if e['type'] != 'vo'}
VO = {e['id']: e['t'] for e in EV if e['type'] == 'vo'}
rng = np.random.default_rng(7); S.seed(3)
def tt(d): return np.arange(int(d * SR)) / SR
def fade(x, a=.05, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def envline(keys, n=N):   # piecewise-linear gain curve [(t, g), ...]
    ts = np.arange(n) / SR; k = np.array(keys); return np.interp(ts, k[:, 0], k[:, 1])

# ═════════ ambience ═════════
amb = np.zeros((N, 2))
def sea_bed(d, seed, cut=700):
    b = lp(brown(d), cut); m = .55 + .45 * np.sin(2 * np.pi * tt(d) / 6.5 + seed) ** 2   # slow swell
    return norm(b * m)
def wind_bed(d, lo=300, hi=1600, seed=0):
    n = bp(noise(d), lo, hi); m = .6 + .4 * np.sin(2 * np.pi * tt(d) * .13 + seed) * np.sin(2 * np.pi * tt(d) * .31 + 1 + seed)
    return norm(n * m)
L = sea_bed(DUR + 1, 0); R = sea_bed(DUR + 1, 2)
seaG = envline([(0, .0), (.6, .22), (10.3, .22), (10.6, .05), (20, .05), (20.1, .03), (24, .03), (24.3, .09), (31.0, .09), (31.05, .12), (35.5, .14), (DUR, .0)])
amb[:len(L), 0] += L[:N] * seaG[:len(L)]; amb[:len(R), 1] += R[:N] * seaG[:len(R)]
W1 = wind_bed(DUR + 1, 350, 1800, 0); W2 = wind_bed(DUR + 1, 300, 1500, 2)
windG = envline([(0, 0), (.6, .09), (10.4, .09), (10.6, .0), (24, .0), (24.3, .14), (30.9, .14), (31.0, .0), (35.5, .0), (36.2, .05), (DUR, 0)])
amb[:len(W1), 0] += W1[:N] * windG[:len(W1)]; amb[:len(W2), 1] += W2[:N] * windG[:len(W2)]
# hut: muffled wind outside + clock tick
mw = lp(wind_bed(9.6, 200, 900, 4), 500); add(amb, fade(mw, .3, .3) * .1, 10.5, 1, 0)
for k in range(int((20 - 10.6) / .5)):
    tk = X.click(.55 if k % 2 else .5, .05); add(amb, lp(tk, 3500), 10.6 + k * .5, .5, .35)
# hut candle crackle
for k in range(30): add(amb, bp(noise(.02), 2000, 6000) * env_exp(.02, .004) * .05, 10.6 + rng.random() * 9.3, 1, -.1)
# foghorn far away (arrive)
def foghorn(d=2.4):
    x = tt(d); f = 110
    s = sum(a * np.sin(2 * np.pi * f * h * x) for h, a in [(1, 1), (2, .5), (3, .3), (4, .15)])
    e = np.minimum(1, x / .4) * np.minimum(1, (d - x) / .8); return lp(norm(s * e), 900)
add(amb, foghorn(), 1.8, .07, -.4)
# far gulls (arrive)
def gull_call(v=1.0, f0=1500, n=3):
    out = np.zeros(int(.9 * SR))
    for i in range(n):
        d = .16 + rng.random() * .06; x = tt(d); f = f0 * (1 + .35 * np.sin(np.pi * x / d)) * (1 - .25 * x / d)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .25 * np.sin(6 * np.pi * np.cumsum(f) / SR)
        s = np.tanh(s * 1.5) * np.sin(np.pi * x / d) ** .6; st = int(i * .22 * SR); out[st:st + len(s)] += bp(s, 700, 5000)
    return norm(out) * v
add(amb, gull_call(.05, 1700), 3.1, 1, .5); add(amb, gull_call(.04, 1900, 2), 4.6, 1, .6)

# ═════════ foley ═════════
fol = np.zeros((N, 2))
# boat motor, fading away
d = 7.0; x = tt(d); motor = lp(np.sign(np.sin(2 * np.pi * 9 * x)) * .5 + lp(noise(d), 200) * .6, 400) * np.exp(-x / 3.2)
add(fol, fade(motor, .2, .5), E['boat'], .09, .2)
# gull: flaps, landing, the screech
for k in range(6): add(fol, X.whoosh(.12, 1) * .5, E['flap'] + k * .16, .12, .3)
add(fol, X.thump(.6, 140), E['land'], .12, .25); add(fol, hp(noise(.04), 2000) * env_exp(.04, .006), E['land'], .05, .25)
add(fol, gull_call(1, 1350, 3), E['screech'], .33, .3)
# hut: page turn + tear
def paper(d=.45, v=1):
    n = bp(noise(d), 1500, 7000); m = (rng.random(len(n)) > .7) * 1.0; m = lp(m, 60) * 3; return norm(n * m * np.sin(np.pi * tt(d) / d)) * v
add(fol, paper(.5), E['pageturn'], .22, .1)
def tear(d=.7):
    n = hp(noise(d), 900); grit = (rng.random(len(n)) > .55) * 1.0
    return norm(n * grit * np.minimum(1, tt(d) / .05) * np.exp(-tt(d) / .4))
add(fol, tear(), E['tear'], .12, .15)
# lamp: steps on iron, match strike, wick catches, glass, ignition, lens rumble
for k in range(4): add(fol, X.step(.8) * .6, 24.15 + k * .22, .1, -.2); add(fol, X.thump(.3, 180) * .4, 24.15 + k * .22, .1, -.2)
def match_strike():
    d = .5; x = tt(d); scr = bp(noise(d), 2500, 8000) * np.exp(-x / .05) * 1.3; flare = lp(noise(d), 1800) * np.minimum(1, x / .03) * np.exp(-x / .2)
    pops = sum(bp(noise(d), 3000, 9000) * np.exp(-np.maximum(0, x - p) / .003) * (x > p) for p in (.04, .09, .15)) * .5
    return norm(scr + flare * .8 + pops)
add(fol, match_strike(), E['match'], .4, .2)
fl = lp(noise(2.9), 900) * .5 + (rng.random(int(2.9 * SR)) > .995) * bp(noise(2.9), 2000, 6000) * 3
add(fol, fade(norm(fl), .1, .2), E['match'] + .1, .05, .2)   # match burning
add(fol, X.whoosh(.4, 1) * .6, E['wick'], .14, 0)
add(fol, X.ding(1) * .5, E['glass'] + .05, .05, .1)
add(fol, X.ignite(1), E['ignite'], .55, 0); add(fol, X.whoosh(.6, 1), E['ignite'] - .05, .25, 0)
rb = X.rumble(3.0, 1); add(fol, rb, E['ignite'] + .25, .18, 0)
# lens clockwork ticking after ignition
for k in range(10): add(fol, X.click(.4, .5), E['ignite'] + .6 + k * .3, .06, -.15)
# note insert: unfold paper; ending boom
add(fol, paper(.6), E['unfold'], .16, 0)
add(fol, X.thump(1, 42), E['title'] + .7, .35, 0); add(fol, X.rumble(2.5, 1) * .4, E['title'] + .7, .35, 0)
# room / reverb for foley
fol = fol + S.room(fol, size=.35, mix=.18)

# ═════════ score (D minor; 72 bpm) ═════════
b = 60 / 72
ev = []
def n_(t, inst, p, d, v, pan=0, g=1.0): ev.append((t, inst, p, d, v, pan, g))
# 1. arrive + jetty: cold drone + sparse harp
n_(0.3, 'cellos', 'D3', 10.0, .32, -.2, .7); n_(0.3, 'violas', 'A3', 10.0, .26, .2, .5)
for i, p in enumerate(['D5', 'A4', 'F5', 'E5', 'D5', 'A4', 'C5']):
    n_(1.2 + i * b * 1.5, 'harp', p, 2.5, .38 + (i % 2) * .06, .3 - i * .08, .8)
n_(6.0, 'vibraphone_bowed', 'F4', 4.0, .3, -.2, .5)
# 2. hut: warmth arrives with Henrik (F – C – Dm – Bb), harp arpeggios, bowed vibraphone
chords = [('F3', ['F4', 'A4', 'C5']), ('C3', ['E4', 'G4', 'C5']), ('D3', ['D4', 'F4', 'A4']), ('A#2', ['D4', 'F4', 'A#4'])]
t0 = 10.6
for ci, (bass, tri) in enumerate(chords):
    tc = t0 + ci * b * 3
    n_(tc, 'cellos', bass if bass != 'A#2' else 'A#2', b * 3 + .3, .34, -.25, .75)
    for k, p in enumerate(tri + [tri[1]]): n_(tc + k * b * .75, 'harp', p, 1.8, .4, .25 - k * .12, .85)
    n_(tc, 'vibraphone_bowed', tri[2], b * 3, .28, .3, .45)
n_(t0 + 4 * b * 3, 'cellos', 'F3', 1.8, .3, -.2, .7); n_(t0 + 4 * b * 3, 'harp', 'A4', 2.0, .4, 0, .9)
# 3. torn page: drone only
n_(20.1, 'cellos', 'D3', 4.0, .3, -.2, .65); n_(20.6, 'harp', 'D4', 3, .32, 0, .7)
# 4. lamp: tension (tremolo) — silence just before the match — then the swell on ignition
n_(24.0, 'violins_trem', 'A4', 1.0, .16, .3, .35)
# (24.9–25.0: silence, then the match is the first sound)
n_(25.6, 'violins_trem', 'A4', 2.3, .2, .3, .4); n_(25.6, 'cellos', 'D3', 2.3, .3, -.2, .6)
n_(26.7, 'violins_trem', 'C5', 1.2, .22, .3, .4)
ig = 27.9
n_(ig, 'timpani', 'D2', 2.5, .7, 0, .9)
for p, inst, v, pan in [('D3', 'cellos', .5, -.3), ('A3', 'violas', .45, -.1), ('F#4', 'violins', .42, .2), ('A4', 'violins', .4, .35), ('D4', 'horn', .38, 0)]:
    n_(ig, inst, p, 3.0, v, pan, .9)
for i, p in enumerate(['D5', 'F#5', 'A5', 'D6']): n_(ig + .15 + i * b * .5, 'glockenspiel', p, 1.5, .32, .2 - i * .1, .6)
# 5. note: hard stop at 31.0; one bowed tone under "Tag 31."
n_(32.0, 'vibraphone_bowed', 'D4', 3.5, .3, 0, .6); n_(32.0, 'contrabass', 'D2', 3.5, .25, 0, .45)
# 6. title: low swell + a four-note motif (the series' tag)
n_(35.6, 'cellos', 'D3', 5.0, .38, -.25, .75); n_(35.6, 'violas', 'F3', 5.0, .3, .1, .6); n_(35.6, 'violins', 'A4', 5.0, .25, .3, .5)
for i, p in enumerate(['A4', 'D5', 'E5', 'F5']): n_(36.3 + i * b * .75, 'glockenspiel', p, 2.0, .34, .15 - i * .1, .7)
n_(36.3 + 3 * b * .75, 'harp', 'D3', 3.0, .45, 0, .8)
mus = S.render(ev, dur=N / SR)
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus + S.room(mus, size=.6, mix=.25)
# hard stop at 31.0 (the reverb tail of the swell is cut short, leaving only waves)
gate = envline([(0, 1), (30.95, 1), (31.02, 0), (31.9, 0), (31.95, 1), (DUR + 1, 1)])
gate2 = envline([(0, 1), (24.85, 1), (24.9, 0), (25.55, 0), (25.6, 1), (DUR + 1, 1)])
mus *= (gate * gate2)[:, None]

# ═════════ voices ═════════
vo = np.zeros((N, 2))
VD = os.path.join(HERE, 'voices')
def load(id_):
    x, sr = sf.read(os.path.join(VD, id_ + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    if sr != SR:
        import soxr; x = soxr.resample(x, sr, SR)
    return x
for id_, t in VO.items():
    x = load(id_)
    x = X.compress(hp(x, 70), thr=.18, ratio=3.0)
    loud = x[np.abs(x) > .01]
    if len(loud) == 0: continue
    x = x / (np.sqrt(np.mean(loud ** 2)) + 1e-9) * .16   # RMS-match
    if id_.startswith('h'): x = lp(x, 7500)
    add(vo, x, t, 1.0, 0)
vo = vo + S.room(vo, size=.25, mix=.08)
# duck the music ~10 dB under the voice (down only)
env = np.abs(vo).max(1); from scipy.ndimage import maximum_filter1d, uniform_filter1d
env = uniform_filter1d(maximum_filter1d(env, int(.25 * SR)), int(.12 * SR))
duck = 1 - .68 * np.clip(env / .05, 0, 1)
mus *= duck[:, None]; amb *= (1 - .35 * np.clip(env / .05, 0, 1))[:, None]

mix = mus * .9 + amb * 1.0 + fol * 1.0 + vo * 1.25
mix = np.stack([X.limit(mix[:, 0], .95), X.limit(mix[:, 1], .95)], 1)[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
# stems for checking
for nm, s in [('mus', mus), ('amb', amb), ('fol', fol), ('vo', vo)]: sf.write(os.path.join(HERE, 'out', f'stem_{nm}.wav'), s[:int(DUR * SR)].astype(np.float32), SR)

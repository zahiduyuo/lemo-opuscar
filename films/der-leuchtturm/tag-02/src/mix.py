"""Der Leuchtturm · Tag 2 – mix: original score (sampled harp, strings, vibraphone, timpani, glockenspiel, horn),
procedural foley and ambience from the page's events (events.json), the voices; ducked, balanced → out/mix.wav (48 kHz stereo)."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx as X
import sampler as S
from sfx import SR, add, lp, hp, bp, noise, brown, norm, env_exp

EVJ = json.load(open(os.path.join(HERE, 'events.json'))); DUR = EVJ['dur']; EV = EVJ['ev']
N = int(DUR * SR) + SR
E = {e['type']: e['t'] for e in EV if e['type'] != 'vo'}
VO = {e['id']: e['t'] for e in EV if e['type'] == 'vo'}
VDUR = json.load(open(os.path.join(HERE, 'voices', 'dur.json')))
SH = {k[4:]: v for k, v in E.items() if k.startswith('cut_')}
order = sorted(SH, key=SH.get); SHB = {s: (SH[s], SH[order[i + 1]] if i + 1 < len(order) else DUR) for i, s in enumerate(order)}
rng = np.random.default_rng(7); S.seed(3)
def tt(d): return X.t_(d)
def fade(x, a=.05, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def envline(keys, n=N):
    ts = np.arange(n) / SR; k = np.array(sorted(keys)); return np.interp(ts, k[:, 0], k[:, 1])
def shotgain(levels, xf=.25):
    """gain per shot {shot: g}, crossfaded at cuts"""
    keys = []
    for s in order:
        a, b = SHB[s]; g = levels.get(s, 0)
        keys += [(a + (xf if a > 0 else 0), g), (b - .001, g)]
    return envline(keys)


# ═════════ ambience ═════════
amb = np.zeros((N, 2))
def sea_bed(d, seed, cut=700):
    b = lp(brown(d), cut); m = .55 + .45 * np.sin(2 * np.pi * tt(d) / 6.5 + seed) ** 2
    return norm(b * m)
def wind_bed(d, lo=300, hi=1600, seed=0):
    n = bp(noise(d), lo, hi); m = .6 + .4 * np.sin(2 * np.pi * tt(d) * .13 + seed) * np.sin(2 * np.pi * tt(d) * .31 + 1 + seed)
    return norm(n * m)
L = sea_bed(DUR + 1, 0)[:N]; R = sea_bed(DUR + 1, 2)[:N]
seaG = shotgain({'hook': .03, 'dawn': .05, 'gull': .07, 'read': .03, 'rule': .02, 'lamp': .12, 'glass': .04, 'radio': .03, 'dial': .02,
                 'stairs': .04, 'photo': .03, 'end': .05})
amb[:len(L), 0] += L * seaG[:len(L)]; amb[:len(R), 1] += R * seaG[:len(R)]
W1 = wind_bed(DUR + 1, 350, 1800, 0)[:N]; W2 = wind_bed(DUR + 1, 300, 1500, 2)[:N]
windG = shotgain({'gull': .04, 'lamp': .08, 'stairs': .04, 'end': .02})
amb[:len(W1), 0] += W1 * windG[:len(W1)]; amb[:len(W2), 1] += W2 * windG[:len(W2)]
# hut: muffled wind; NO clock tick (the clock has stopped – the silence is the point)
for s in ('dawn', 'gull', 'read', 'radio'):
    sa, sb = SHB[s]; mw = lp(wind_bed(sb - sa, 200, 900, 4), 500); add(amb, fade(mw, .3, .3) * .08, sa, 1, 0)
# radio static beds: hook, radio (low under the call), dial
def static(d, v=1):
    n = bp(noise(d), 800, 6000); m = .7 + .3 * lp(rng.random(len(n)), 8) ; crack = (rng.random(len(n)) > .9993) * bp(noise(d), 2000, 7000) * 6
    return norm(n * m + crack) * v
add(amb, fade(static(SHB['hook'][1] - .1), .4, .3), 0, .05, 0)
add(amb, fade(static(SHB['radio'][1] - E['mic']), .1, .2), E['mic'], .02, .3)
add(amb, fade(static(SHB['dial'][1] - SHB['dial'][0]), .1, .3), SHB['dial'][0], .03, 0)
add(amb, fade(static(SHB['dial'][1] - E['static']), .05, .4), E['static'], .1, 0)   # the call breaks off – only static
def gull_call(v=1.0, f0=1500, n=3):
    out = np.zeros(int(.9 * SR))
    for i in range(n):
        d = .16 + rng.random() * .06; x = tt(d); f = f0 * (1 + .35 * np.sin(np.pi * x / d)) * (1 - .25 * x / d)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .25 * np.sin(6 * np.pi * np.cumsum(f) / SR)
        s = np.tanh(s * 1.5) * np.sin(np.pi * x / d) ** .6; st = int(i * .22 * SR); out[st:st + len(s)] += bp(s, 700, 5000)
    return norm(out) * v
for t0, f0, n, p in [(SHB['dawn'][0] + 3, 1700, 2, .5), (SHB['lamp'][0] + 1.5, 1900, 2, -.4), (SHB['lamp'][0] + 4.5, 1800, 3, .5), (SHB['stairs'][0] + 2, 1750, 2, -.5)]:
    add(amb, gull_call(.04, f0, n), t0, 1, p)

# ═════════ foley ═════════
fol = np.zeros((N, 2))
def paper(d=.45, v=1):
    n = bp(noise(d), 1500, 7000); m = (rng.random(len(n)) > .7) * 1.0; m = lp(m, 60) * 3; return norm(n * m * np.sin(np.pi * tt(d) / d)) * v
def pen(d):
    n = bp(noise(d), 2500, 7000); m = lp((rng.random(len(n)) > .6) * 1.0, 25) * 3; return norm(n * m)
def drip(v=1):
    d = .12; x = tt(d); f = 900 + 1400 * x / d; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .03); return norm(s) * v
def cloth(d):   # leather on glass, circular strokes
    n = bp(noise(d), 1800, 6000) * (.5 + .5 * np.sin(2 * np.pi * 1.6 * tt(d)) ** 2); return norm(n)
# hook: the radio dial hums; flash card thump
add(fol, X.thump(.6, 70), E['cut_flash'], .2, 0)
# dawn: wake-up rustle, a dull "tock" on the stopped clock, the two cups set down earlier – a tiny porcelain clink
add(fol, paper(.6) * .6, SHB['dawn'][0] + .3, .08, -.4)
add(fol, X.click(.7, .6), E['clock'], .08, .2)
add(fol, X.ding(1) * .3, E['cups'], .05, .1); add(fol, X.ding(1) * .25, E['cups'] + .14, .04, .15)
# gull: beak taps on the glass, window creak, flaps, the cap snatched, the scream from the sill
for k in range(3): add(fol, X.click(1.5, .8), E['tap'] + k * .18, .12, .35)
add(fol, X.creak(1), E['open'], .25, .35)
for k in range(6): add(fol, X.whoosh(.12, 1) * .5, E['gullIn'] + k * .15, .12, .3 - k * .08)
add(fol, X.whoosh(.25, 1), E['capGrab'], .15, .1); add(fol, X.thump(.3, 200), E['capOn'], .08, 0)
add(fol, gull_call(1, 1350, 3), E['sill'] + .15, .3, .35)
# the oilskin: wet drips onto the floor
add(fol, paper(.4) * .4, E['pan'], .05, .3)
for k in range(9): add(fol, drip(), E['drip'] + k * .62 + rng.random() * .1, .07, .4)
# read / rule: page, pencil, the pressed red underline
add(fol, paper(.5), SHB['read'][0] + .15, .14, 0)
add(fol, paper(.45), SHB['rule'][0] + .05, .16, 0)
add(fol, fade(pen(3.2), .05, .2), VO['h02'] + .1, .035, .1)
add(fol, fade(pen(1.0), .05, .1), VO['h03'] + VDUR['h03'] - .9, .07, .1)
# lamp: cloth squeaks on the lens
add(fol, fade(cloth(VDUR['e07'] + .6), .3, .4), SHB['lamp'][0] + .2, .03, .1)
# glass: a breath on the glass, a low heart-thud on the prints, wet drip, count
def breath(d=1.0): x = tt(d); return norm(lp(bp(noise(d), 300, 3000), 2200) * np.sin(np.pi * x / d) ** 1.5)
add(fol, breath(1.1), E['breath'], .18, 0)
add(fol, X.heartbeat(1), E['prints'], .25, 0); add(fol, X.heartbeat(1) * .7, E['prints'] + .9, .2, 0)
add(fol, drip(), E['prints'] + 1.6, .08, .2)
# radio: the mic key click, the freeze, "Noch."
add(fol, X.click(1, 1), E['mic'], .15, .2); add(fol, X.click(1.3, .8), E['mic'] + .08, .08, .2)
add(fol, X.click(1, 1), E['freeze'] - .1, .1, .2)
add(fol, X.click(1.1, 1), E['static'] - .05, .15, 0)
# stairs: descending iron steps, the wobbly last board, the lift, the tin
t = E['steps']
while t < E['bottom']:
    add(fol, X.step(.8) * .6, t, .09, -.15 if int(t / .3) % 2 else .15); add(fol, X.thump(.3, 180) * .4, t, .08, 0); t += .34
add(fol, X.creak(1), E['wobble'], .3, 0); add(fol, X.creak(1) * .7, E['wobble'] + .45, .2, 0)
add(fol, X.creak(1), E['lift'], .25, 0); add(fol, X.thump(.4, 130), E['lift'] + .3, .1, 0)
add(fol, X.click(.9, .8), E['tin'], .12, 0); add(fol, X.ding(1) * .2, E['tin'] + .02, .05, 0)
# photo: lid scrape, photo out, a far boat motor (Jens), flip
def scrape(d=.5): x = tt(d); return norm(bp(noise(d), 1500, 6000) * (.6 + .4 * np.sin(2 * np.pi * 30 * x)) * np.sin(np.pi * x / d))
add(fol, scrape(.6), E['open2'], .2, 0)
add(fol, paper(.4), E['photoIn'], .16, 0)
def motor(d): x = tt(d); return lp(np.sign(np.sin(2 * np.pi * 9 * x)) * .5 + lp(noise(d), 200) * .6, 400)
add(fol, fade(motor(4.5), 1.5, 1.5), E['figure'] + .2, .035, .6)
add(fol, paper(.4), E['flip'], .2, 0)
add(fol, X.ding(1), E['money'], .2, .35); add(fol, X.ding(1) * .7, E['money'] + .09, .12, .4)
add(fol, X.ding(1) * .35, VO['h01'] - .2, .05, 0)          # dialogue box chime
add(fol, X.pop(1), E['endIn'] + 2.2, .12, .2)
fol = fol + S.room(fol, size=.35, mix=.18)

# ═════════ score (D minor, 72 bpm) ═════════
b = 60 / 72
ev = []
def n_(t, inst, p, d, v, pan=0, g=1.0): ev.append((t, inst, p, d, v, pan, g))
# 1. hook: cold drone under the radio, timpani on "Drei Stunden vorher"
n_(0.2, 'contrabass', 'D2', SHB['hook'][1] - .3, .22, 0, .45); n_(VO['e01'], 'cellos', 'D3', SHB['hook'][1] - VO['e01'], .24, -.2, .55)
n_(VO['e01'] + 3, 'violins_trem', 'D#5', SHB['hook'][1] - VO['e01'] - 3, .12, .3, .35)
n_(E['cut_flash'], 'timpani', 'D2', 2.0, .6, 0, .85)
# 2. dawn: almost nothing – a single high harmonic when the clock is seen, a pizz on the second cup
n_(E['clock'], 'vibraphone_bowed', 'A4', 3.0, .2, .2, .4); n_(E['cups'] + .2, 'violins_pizz', 'G#4', .5, .35, .2, .6)
# 3. gull: comic pizzicato; the channel tag when the cap sits
ga = E['open']; seq = ['D4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4', 'A3']
for i in range(int((E['capOn'] - ga) / (b / 2))): n_(ga + i * b / 2, 'violins_pizz', seq[i % 8], .4, .38, .25, .7); 
for i in range(int((E['capOn'] - ga) / b)): n_(ga + i * b, 'cellos_pizz', 'D3' if i % 2 == 0 else 'A2', .5, .35, -.25, .75)
for i, p in enumerate(['A4', 'D5', 'E5', 'F5']): n_(E['capOn'] + i * b * .5, 'glockenspiel', p, 1.4, .3, .15 - i * .1, .6)
n_(E['capOn'] + 1.5 * b, 'harp', 'D3', 2.0, .4, 0, .75)
n_(VO['e05'] + VDUR['e05'] - .3, 'contrabass_pizz', 'D2', .6, .45, 0, .75)
# oilskin: unease – low cluster
n_(VO['e06'] + 2.6, 'cellos', 'D3', 4.0, .24, -.2, .55); n_(VO['e06'] + 2.6, 'violas', 'D#3', 4.0, .18, .2, .4)
# 4. read / rule: Henrik's harp theme (F – C – Dm – Bb), cut off before h03
chords = [('F3', ['F4', 'A4', 'C5']), ('C3', ['E4', 'G4', 'C5']), ('D3', ['D4', 'F4', 'A4']), ('A#2', ['D4', 'F4', 'A#4'])]
t = SHB['read'][0] + .2; ci = 0
while t < VO['h03'] - b * 2:
    bass, tri = chords[ci % 4]
    n_(t, 'cellos', bass, b * 3 + .3, .28, -.25, .65)
    for j, p in enumerate(tri + [tri[1]]): n_(t + j * b * .75, 'harp', p, 1.8, .34, .25 - j * .12, .78)
    t += b * 3; ci += 1
n_(VO['h03'] + 2.8, 'contrabass', 'D2', 4.5, .26, 0, .5); n_(VO['h03'] + 2.8, 'vibraphone_bowed', 'G#4', 4.0, .2, .2, .4)
# 5. lamp: beauty – vibraphone and harp in D major
la = SHB['lamp'][0] + .2
n_(la, 'cellos', 'D3', SHB['lamp'][1] - la, .26, -.2, .55); n_(la, 'violas', 'F#3', SHB['lamp'][1] - la, .2, .2, .45)
for i, p in enumerate(['F#4', 'A4', 'D5', 'E5', 'F#5', 'A5']): n_(la + .3 + i * b * .66, 'harp', p, 2.0, .3, .3 - i * .1, .7)
n_(la + 1.0, 'vibraphone_bowed', 'D5', 4.0, .22, 0, .45)
# 6. glass: hard cut to silence, a low swell on the prints, a tremolo while you "don't count"
n_(E['prints'] - .2, 'cellos', 'D3', 5.0, .3, -.2, .65); n_(E['prints'] - .2, 'contrabass', 'D2', 5.0, .28, 0, .55)
n_(E['prints'] + .6, 'violins_trem', 'A#4', 4.5, .16, .3, .4)
n_(E['count'], 'glockenspiel', 'E6', 1.0, .18, .3, .4)
# 7. radio: no music during the call; one low hit after "Noch."
n_(E['noch'] + .55, 'timpani', 'D2', 2.5, .55, 0, .85); n_(E['noch'] + .55, 'contrabass', 'D2', 4.0, .3, 0, .6)
n_(E['noch'] + .55, 'violins_trem', 'D#5', 4.0, .14, .3, .35)
# 8. stairs: descending pizzicato
st = E['steps']; scale = ['D4', 'C#4', 'A#3', 'A3', 'G3', 'F3', 'E3', 'D3']
for i in range(int((E['bottom'] - st) / (b / 2))): n_(st + i * b / 2, 'cellos_pizz', scale[i % 8], .4, .36, -.2, .72)
n_(E['wobble'], 'violins_pizz', 'G#4', .5, .4, .2, .65)
# 9. photo: near silence, a tremolo grows to the flip, a stab on 3:12, low pad under the question
n_(E['photoIn'], 'contrabass', 'D2', E['flip'] - E['photoIn'] + 1, .22, 0, .45)
n_(E['figure'], 'violins_trem', 'A4', E['flip'] - E['figure'], .14, .3, .38); n_(E['figure'] + 1.5, 'violins_trem', 'A#4', E['flip'] - E['figure'] - 1.5, .16, -.3, .38)
n_(E['flip'], 'timpani', 'D2', 2.5, .6, 0, .85)
for p, inst, v, pan in [('D3', 'cellos', .34, -.3), ('A#3', 'violas', .26, -.1), ('D#4', 'violins', .2, .3)]: n_(E['flip'], inst, p, 3.0, v, pan, .7)
n_(VO['e15'] + .2, 'cellos', 'D3', VDUR['e15'] + 1.5, .26, -.2, .55); n_(VO['e15'] + .2, 'violas', 'F3', VDUR['e15'] + 1.5, .2, .2, .45)
n_(E['money'], 'glockenspiel', 'A5', 1.5, .3, .3, .5)
# 10. end card: the series' four-note tag
en = E['endIn'] + .3
n_(en, 'cellos', 'D3', 4.0, .34, -.25, .7); n_(en, 'violas', 'F3', 4.0, .28, .1, .55); n_(en, 'violins', 'A4', 4.0, .22, .3, .45)
for i, p in enumerate(['A4', 'D5', 'E5', 'F5']): n_(en + .4 + i * b * .75, 'glockenspiel', p, 2.0, .32, .15 - i * .1, .65)
n_(en + .4 + 3 * b * .75, 'harp', 'D3', 2.5, .42, 0, .8)
mus = S.render(ev, dur=N / SR)
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus + S.room(mus, size=.6, mix=.25)
# hard cut at the glass shot; music gated out during the radio call
g0 = SHB['glass'][0]
gate = envline([(0, 1), (g0 - .05, 1), (g0, 0), (E['prints'] - .3, 0), (E['prints'] - .2, 1),
                (SHB['radio'][0] + .2, 1), (SHB['radio'][0] + .6, 0), (E['noch'] + .5, 0), (E['noch'] + .55, 1),
                (DUR - .8, 1), (DUR, 0), (DUR + 1, 0)])
mus *= gate[:, None]

# ═════════ voices ═════════
vo = np.zeros((N, 2))
def load(id_):
    x, sr = sf.read(os.path.join(HERE, 'voices', id_ + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    if sr != SR:
        import soxr; x = soxr.resample(x, sr, SR)
    return x
for id_, t in VO.items():
    x = load(id_)
    x = X.compress(hp(x, 70), thr=.18, ratio=3.0)
    loud = x[np.abs(x) > .01]
    x = x / (np.sqrt(np.mean(loud ** 2)) + 1e-9) * .16
    if id_[0] == 'h': x = lp(x, 7500)
    if id_[0] == 'k': x = X.radio(x) * .55 + bp(x, 300, 3200) * .25   # coast radio through the speaker
    add(vo, x, t, 1.0, .15 if id_[0] == 'k' else 0)
vo = vo + S.room(vo, size=.25, mix=.08)
env = np.abs(vo).max(1); from scipy.ndimage import maximum_filter1d, uniform_filter1d
env = uniform_filter1d(maximum_filter1d(env, int(.25 * SR)), int(.12 * SR))
mus *= (1 - .68 * np.clip(env / .05, 0, 1))[:, None]; amb *= (1 - .35 * np.clip(env / .05, 0, 1))[:, None]

musG = shotgain({k: 2.4 for k in order} | {'end': 1.6}, xf=.05)
mus *= musG[:, None]
mix = mus * .9 + amb * 1.0 + fol * 1.0 + vo * 1.25
fo = envline([(0, 1), (DUR - .6, 1), (DUR, 0), (DUR + 1, 0)])
mix *= fo[:, None]
mix = np.stack([X.limit(mix[:, 0], .95), X.limit(mix[:, 1], .95)], 1)[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
for nm, s in [('mus', mus), ('amb', amb), ('fol', fol), ('vo', vo)]: sf.write(os.path.join(HERE, 'out', f'stem_{nm}.wav'), s[:int(DUR * SR)].astype(np.float32), SR)

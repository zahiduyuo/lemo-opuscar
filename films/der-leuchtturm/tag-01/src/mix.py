"""Der Leuchtturm · Tag 1 – mix: original score (sampled harp, strings, vibraphone, timpani, glockenspiel, horn),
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
seaG = shotgain({'hook': .07, 'flash': 0, 'boat': .2, 'dock': .2, 'isle': .2, 'sit': .16, 'hut': .04, 'hut2': .04, 'rule': .02,
                 'log': .02, 'hut3': .03, 'stairs': .03, 'lamp': .07, 'night': .2, 'note': .06, 'end': .05})
amb[:len(L), 0] += L * seaG[:len(L)]; amb[:len(R), 1] += R * seaG[:len(R)]
W1 = wind_bed(DUR + 1, 350, 1800, 0)[:N]; W2 = wind_bed(DUR + 1, 300, 1500, 2)[:N]
windG = shotgain({'hook': .04, 'boat': .07, 'dock': .08, 'isle': .1, 'sit': .1, 'stairs': .05, 'lamp': .1, 'night': .12, 'note': .03})
amb[:len(W1), 0] += W1 * windG[:len(W1)]; amb[:len(W2), 1] += W2 * windG[:len(W2)]
# hut: muffled wind + a clock
a, b = SHB['hut'][0], SHB['hut3'][1]
for s in ('hut', 'hut2', 'hut3'):
    sa, sb = SHB[s]; mw = lp(wind_bed(sb - sa, 200, 900, 4), 500); add(amb, fade(mw, .3, .3) * .1, sa, 1, 0)
    for k in range(int((sb - sa - .3) / .5)): add(amb, lp(X.click(.55 if k % 2 else .5, .05), 3500), sa + .2 + k * .5, .45, .35)
# far gulls
def gull_call(v=1.0, f0=1500, n=3):
    out = np.zeros(int(.9 * SR))
    for i in range(n):
        d = .16 + rng.random() * .06; x = tt(d); f = f0 * (1 + .35 * np.sin(np.pi * x / d)) * (1 - .25 * x / d)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .25 * np.sin(6 * np.pi * np.cumsum(f) / SR)
        s = np.tanh(s * 1.5) * np.sin(np.pi * x / d) ** .6; st = int(i * .22 * SR); out[st:st + len(s)] += bp(s, 700, 5000)
    return norm(out) * v
for t0, f0, n, p in [(9.5, 1700, 3, .5), (15.2, 1900, 2, -.4), (25.4, 1800, 2, .6), (36.1, 1750, 3, -.5), (45.5, 1900, 2, .4), (143.5, 1700, 2, .5)]:
    add(amb, gull_call(.045, f0, n), t0, 1, p)
# seals (a low bark under "zwei Robben")
def seal_bark(d=.35):
    x = tt(d); f = 180 + 120 * np.sin(np.pi * x / d)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6 + lp(noise(d), 800) * .4
    return norm(lp(s, 1400) * np.sin(np.pi * x / d) ** .5)
add(amb, seal_bark(), E['robben'] + .1, .07, -.3); add(amb, seal_bark(.28), E['robben'] + .55, .05, -.35)

# ═════════ foley ═════════
fol = np.zeros((N, 2))
def motor(d, decay=None):
    x = tt(d); m = lp(np.sign(np.sin(2 * np.pi * 9 * x)) * .5 + lp(noise(d), 200) * .6, 400)
    return m if decay is None else m * np.exp(-x / decay)
# boat: approaching through boat shot, idling at the dock, leaving after boatGo
bt0, bt1 = SHB['boat'][0], E['boatDock']
m0 = fade(motor(bt1 - bt0 + .2), 1.5, .4); add(fol, m0 * envline([(0, .3), (bt1 - bt0, 1)], len(m0)), bt0, .06, .2)
add(fol, fade(motor(E['boatGo'] - bt1) * .5, .3, .5), bt1, .06, .2)
add(fol, fade(motor(6.0, 2.2), .2, .8), E['boatGo'], .09, .3)
add(fol, X.thump(.5, 90), E['boatDock'], .12, .1)                     # hull bumps the jetty
add(fol, X.thump(.8, 120), E['land'], .2, 0); add(fol, X.step(.8), E['land'] + .05, .12, 0)
add(fol, X.whoosh(.3, 1), E['jump'], .1, 0)
add(fol, X.thump(.5, 110), E['koffer'] - .3, .06, .4)                  # the suitcase on the boat deck
# the gull: flaps, landing on the bollard, the screech
for k in range(5): add(fol, X.whoosh(.12, 1) * .5, E['moewe'] + .1 + k * .16, .1, .3)
add(fol, X.thump(.5, 150), E['gullLand'], .1, .25)
add(fol, gull_call(1, 1350, 3), E['screech'], .3, .3)
# phone: no signal (two low beeps)
def beep(f=880, d=.12): x = tt(d); return np.sin(2 * np.pi * f * x) * np.minimum(1, np.minimum(x, d - x) / .01)
add(fol, beep(660), E['phone'] + .15, .06, .1); add(fol, beep(520, .2), E['phone'] + .4, .06, .1)
# paper and books
def paper(d=.45, v=1):
    n = bp(noise(d), 1500, 7000); m = (rng.random(len(n)) > .7) * 1.0; m = lp(m, 60) * 3; return norm(n * m * np.sin(np.pi * tt(d) / d)) * v
add(fol, paper(.4), E['photo'], .12, .1)
add(fol, X.thump(.4, 160), E['book'], .1, -.1); add(fol, paper(.5), E['book'] + .3, .15, -.1)
add(fol, paper(.5), SHB['hut2'][0] + .1, .14, 0)
add(fol, paper(.45), SHB['rule'][0] + .05, .16, 0)
def pen(d):   # pencil scratching while the rule is written
    n = bp(noise(d), 2500, 7000); m = lp((rng.random(len(n)) > .6) * 1.0, 25) * 3; return norm(n * m)
add(fol, fade(pen(3.6), .05, .2), VO['h02'], .035, .1)
add(fol, X.thump(.6, 120), E['cut_log'] + .5, .14, 0)                 # the logbook laid down
add(fol, paper(.7), E['logOpen'], .2, 0)
for i in range(4): add(fol, pen(.5), E['row%d' % i], .03, -.1 + i * .07)
add(fol, paper(.6), VO['e11'] - .1, .2, 0)                             # page flip to Henrik's pages
add(fol, paper(.4), SHB['hut3'][0] + .1, .1, .2)
# stairs: iron steps the whole climb (pausing for the gull), one bright step-counter tick roll
def stepsurf(): return X.step(.8) * .6
t = SHB['stairs'][0] + .3
while t < SHB['stairs'][1] - .2:
    if not (E['grab'] - .1 < t < E['snatch'] + .3):
        add(fol, stepsurf(), t, .09, -.15 if int(t / .3) % 2 else .15); add(fol, X.thump(.3, 180) * .4, t, .08, 0)
    t += .32
for k in range(10): add(fol, X.click(1.4, .4), E['steps'] + k * .17, .03, .2)
add(fol, X.whoosh(.25, 1), E['grab'] - .1, .14, .3)                    # gull swoops
for k in range(4): add(fol, X.click(1.1, .6) * .4, E['grab'] + .05 + k * .05, .06, .3)   # matchbox rattle
add(fol, gull_call(.8, 1500, 3), E['laugh'], .22, .35)
add(fol, X.whoosh(.25, 1), E['snatch'], .12, -.3); add(fol, gull_call(.6, 1700, 2), E['snatch'] + .3, .14, -.4)
# lamp: wick snip, glass wipe, match strike, ignition, lens rumble and clockwork
add(fol, X.click(1.6, 1), E['wick'] + .25, .12, 0); add(fol, X.click(1.8, .8), E['wick'] + .45, .08, 0)
add(fol, fade(bp(noise(.6), 1500, 5000) * (0.6 + .4 * np.sin(2 * np.pi * 6 * tt(.6))), .1, .2), E['glass'] + .1, .05, .1)
add(fol, X.ding(1) * .5, E['glass'] + .55, .04, .1)
def match_strike():
    d = .5; x = tt(d); scr = bp(noise(d), 2500, 8000) * np.exp(-x / .05) * 1.3; flare = lp(noise(d), 1800) * np.minimum(1, x / .03) * np.exp(-x / .2)
    pops = sum(bp(noise(d), 3000, 9000) * np.exp(-np.maximum(0, x - p) / .003) * (x > p) for p in (.04, .09, .15)) * .5
    return norm(scr + flare * .8 + pops)
add(fol, match_strike(), E['match'], .4, .2)
d = E['ignite'] - E['match'] - .1; fl = lp(noise(d), 900) * .5 + (rng.random(len(X.t_(d))) > .995) * bp(noise(d), 2000, 6000) * 3
add(fol, fade(norm(fl), .1, .1), E['match'] + .1, .05, .2)
add(fol, X.whoosh(.4, 1) * .6, E['match'] + .7, .12, 0)
add(fol, X.ignite(1), E['ignite'], .55, 0); add(fol, X.whoosh(.6, 1), E['ignite'] - .05, .25, 0)
add(fol, X.rumble(3.0, 1), E['ignite'] + .25, .18, 0)
for k in range(6): add(fol, X.click(.4, .5), E['ignite'] + .6 + k * .3, .05, -.15)
# night: a ship's horn answers from far away
def foghorn(d=2.4, f=98):
    x = tt(d); s = sum(a * np.sin(2 * np.pi * f * h * x) for h, a in [(1, 1), (2, .5), (3, .3), (4, .15)])
    e = np.minimum(1, x / .4) * np.minimum(1, (d - x) / .8); return lp(norm(s * e), 900)
hn = foghorn(2.6); add(fol, hn, E['horn'], .14, .5); add(fol, lp(hn, 600) * .5, E['horn'] + .35, .1, .6)   # echo
# note: unfold behind the lens, flip, coin for the 1.000 €
add(fol, paper(.6), SHB['note'][0] + .15, .18, 0)
add(fol, paper(.4), E['flip'], .2, 0)
add(fol, X.ding(1), E['money'], .2, .35); add(fol, X.ding(1) * .7, E['money'] + .09, .12, .4)
# dialogue boxes: soft chime on entry
for id_ in ('j01', 'h01'): add(fol, X.ding(1) * .35, VO[id_] - .2, .05, 0)
# end card: FOLGEN button pop
add(fol, X.pop(1), E['endIn'] + 2.2, .12, .2)
fol = fol + S.room(fol, size=.35, mix=.18)

# ═════════ score (D minor, 72 bpm) ═════════
b = 60 / 72
ev = []
def n_(t, inst, p, d, v, pan=0, g=1.0): ev.append((t, inst, p, d, v, pan, g))
# 1. hook: cold drone + tremolo, a timpani hit on the cut to "Zwölf Stunden vorher"
n_(0.1, 'cellos', 'D3', 5.6, .3, -.2, .7); n_(0.1, 'contrabass', 'D2', 5.6, .25, 0, .5)
n_(1.4, 'violins_trem', 'A4', 4.2, .16, .3, .4); n_(3.4, 'violins_trem', 'A#4', 2.2, .18, .3, .4)
n_(E['cut_flash'], 'timpani', 'D2', 2.0, .6, 0, .85)
# 2. boat + dock: light, a little ironic – pizzicato and harp in D (major colour: the job sounds fair)
t0 = E['cut_boat'] + .2
bars = [('D3', ['D4', 'F#4', 'A4']), ('G2', ['D4', 'G4', 'B4']), ('A2', ['C#4', 'E4', 'A4']), ('D3', ['D4', 'F#4', 'A4'])]
k = 0; t = t0
while t < E['cut_isle'] - b * 2:
    bass, tri = bars[k % 4]
    n_(t, 'cellos_pizz', bass, .6, .42, -.25, .8); n_(t + b * 2, 'cellos_pizz', bass, .6, .32, -.25, .8)
    for j, p in enumerate(tri + [tri[1]]): n_(t + j * b, 'harp', p, 1.4, .34 + (j == 0) * .06, .25 - j * .1, .75)
    t += b * 4; k += 1
n_(E['boatGo'], 'violas', 'A3', 3.0, .22, .2, .5); n_(E['boatGo'], 'cellos', 'D3', 3.0, .25, -.2, .55)
# 3. island: pizzicato steps on robben / schuppen / möwe, a stab on the screech
for tk, p in [('robben', 'D4'), ('schuppen', 'F4'), ('moewe', 'A4')]: n_(E[tk], 'violins_pizz', p, .5, .45, .2, .7); n_(E[tk], 'cellos_pizz', 'D3', .5, .35, -.2, .7)
n_(E['screech'], 'violins_pizz', 'G#4', .5, .5, .2, .75); n_(E['screech'], 'cellos_pizz', 'D3', .5, .45, -.2, .75)
# 4. sitting on the jetty: alone – one bowed vibraphone line over a low pad
sa = SHB['sit'][0] + .3
n_(sa, 'cellos', 'D3', 8.0, .26, -.2, .6); n_(sa, 'violas', 'A3', 8.0, .2, .2, .45)
for i, p in enumerate(['F4', 'E4', 'D4', 'A3']): n_(sa + .4 + i * b * 2.5, 'vibraphone_bowed', p, b * 2.5, .28, .1, .5)
# 5. the hut: warmth arrives with Henrik (F – C – Dm – Bb), harp arpeggios
chords = [('F3', ['F4', 'A4', 'C5']), ('C3', ['E4', 'G4', 'C5']), ('D3', ['D4', 'F4', 'A4']), ('A#2', ['D4', 'F4', 'A#4'])]
t = SHB['hut'][0] + .2; ci = 0
while t < SHB['hut2'][1] - b * 3:
    bass, tri = chords[ci % 4]
    n_(t, 'cellos', bass, b * 3 + .3, .3, -.25, .7)
    for j, p in enumerate(tri + [tri[1]]): n_(t + j * b * .75, 'harp', p, 1.8, .36, .25 - j * .12, .8)
    if ci % 2 == 0: n_(t, 'vibraphone_bowed', tri[2], b * 3, .24, .3, .4)
    t += b * 3; ci += 1
n_(t, 'cellos', 'F3', 2.0, .28, -.2, .65); n_(t, 'harp', 'A4', 2.0, .36, 0, .8)
# 6. the rule: a single low tone under "Lass das Licht nie ausgehen"
n_(SHB['rule'][0] + .2, 'contrabass', 'D2', 4.5, .3, 0, .55); n_(VO['h02'] + 1.6, 'vibraphone_bowed', 'D4', 3.0, .26, 0, .45)
# 7. the logbook: mystery – low ostinato, a glockenspiel tick per name that stops, timpani under "hören einfach auf"
la = SHB['log'][0] + .3
for i in range(int((VO['e10'] - la) / (b * 2))):
    n_(la + i * b * 2, 'cellos', 'D3' if (i // 2) % 2 == 0 else 'C#3', b * 2, .26, -.25, .6)
for i in range(4): n_(E['row%d' % i] + .55, 'glockenspiel', ['A5', 'G5', 'F5', 'E5'][i], 1.4, .26, .2 - i * .1, .5)
n_(E['zoom'], 'timpani', 'D2', 2.0, .45, 0, .75); n_(E['zoom'], 'violins_trem', 'D#5', 4.0, .14, .3, .35)
# Henrik kept writing: the warm chords return, slowly (Dm → Bb → F)
for tc, bass, top in [(VO['e11'] + .3, 'D3', 'A4'), (E['hen31'], 'A#2', 'F4'), (E['years'], 'F2', 'C5')]:
    n_(tc, 'cellos', bass, 2.6, .3, -.2, .65); n_(tc, 'violas', top, 2.6, .22, .2, .45); n_(tc, 'harp', top, 2.0, .34, .1, .75)
n_(E['sign'], 'glockenspiel', 'F5', 2.0, .3, 0, .55); n_(E['sign'], 'harp', 'F3', 2.5, .4, 0, .75)
# 8. back in the hut: doubt (the ad again) – a pad that does not resolve
ha = SHB['hut3'][0] + .3
n_(ha, 'cellos', 'D3', 6.5, .26, -.2, .6); n_(ha, 'violas', 'G#3', 6.5, .2, .2, .45)
n_(VO['e12'] + 4.4, 'violins_pizz', 'G#4', .5, .4, .2, .65)
# 9. the stairs: a quick, comic climb (pizzicato scale) – sunset is coming
st = SHB['stairs'][0] + .2; scale = ['D3', 'E3', 'F3', 'G3', 'A3', 'A#3', 'C#4', 'D4']
for i in range(int((E['grab'] - st) / (b / 2))): n_(st + i * b / 2, 'cellos_pizz', scale[i % 8], .4, .38, -.2, .75)
n_(E['grab'], 'violins_pizz', 'A#4', .4, .45, .3, .75); n_(E['grab'] + .12, 'violins_pizz', 'A4', .4, .45, .3, .75)
n_(E['laugh'], 'contrabass_pizz', 'D2', .6, .5, 0, .8)
st2 = E['snatch'] + .6
for i in range(int((SHB['stairs'][1] - st2) / (b / 2))): n_(st2 + i * b / 2, 'cellos_pizz', scale[(i + 3) % 8], .4, .4, -.2, .75)
# 10. the lamp: tremolo tension – silence right before the match – the swell on ignition (D major)
lt = SHB['lamp'][0]
n_(lt, 'violins_trem', 'A4', E['match'] - lt - .35, .18, .3, .4); n_(lt, 'cellos', 'D3', E['match'] - lt - .35, .28, -.2, .6)
n_(E['match'] + .2, 'violins_trem', 'C5', E['ignite'] - E['match'] - .4, .2, .3, .4)
ig = E['ignite']
n_(ig, 'timpani', 'D2', 2.5, .7, 0, .9)
for p, inst, v, pan in [('D3', 'cellos', .5, -.3), ('A3', 'violas', .45, -.1), ('F#4', 'violins', .42, .2), ('A4', 'violins', .4, .35), ('D4', 'horn', .38, 0)]:
    n_(ig, inst, p, 3.5, v, pan, .9)
for i, p in enumerate(['D5', 'F#5', 'A5', 'D6']): n_(ig + .15 + i * b * .5, 'glockenspiel', p, 1.5, .3, .2 - i * .1, .6)
# 11. night: not alone – warm sustained chord over the beams, the horn motif after the ship
na = SHB['night'][0]
for p, inst, v, pan in [('D3', 'cellos', .32, -.3), ('F#3', 'violas', .26, -.1), ('A4', 'violins', .22, .3)]: n_(na + .3, inst, p, 8.0, v, pan, .6)
n_(E['horn'] + 2.8, 'horn', 'A3', 1.6, .3, -.1, .6); n_(E['horn'] + 4.4, 'horn', 'D4', 2.8, .32, -.1, .65)
n_(VO['e16'] + 4.2, 'harp', 'D4', 2.5, .34, .1, .7); n_(VO['e16'] + 4.6, 'harp', 'F#4', 2.5, .32, .1, .7)
# 12. the note: tension rises to the flip, then a hard stop – one bowed tone under Henrik's words
nt = SHB['note'][0] + .2
n_(nt, 'cellos', 'D3', E['hardStop'] - nt, .26, -.2, .6); n_(nt + 1.5, 'violins_trem', 'A4', E['hardStop'] - nt - 1.5, .16, .3, .4)
n_(E['flip'] - .4, 'violins_trem', 'A#4', 1.0, .2, .3, .45)
n_(VO['h03'] + .3, 'vibraphone_bowed', 'D4', 7.0, .28, 0, .55); n_(VO['h03'] + .3, 'contrabass', 'D2', 7.0, .22, 0, .4)
n_(E['money'], 'glockenspiel', 'A5', 1.5, .3, .3, .5)
n_(VO['e18'] + 1.0, 'cellos', 'D3', 4.5, .3, -.2, .6); n_(VO['e18'] + 1.0, 'violas', 'F3', 4.5, .24, .1, .5)
# 13. end card: the series' four-note tag
en = E['endIn'] + .3
n_(en, 'cellos', 'D3', 4.2, .34, -.25, .7); n_(en, 'violas', 'F3', 4.2, .28, .1, .55); n_(en, 'violins', 'A4', 4.2, .22, .3, .45)
for i, p in enumerate(['A4', 'D5', 'E5', 'F5']): n_(en + .4 + i * b * .75, 'glockenspiel', p, 2.0, .32, .15 - i * .1, .65)
n_(en + .4 + 3 * b * .75, 'harp', 'D3', 2.5, .42, 0, .8)
mus = S.render(ev, dur=N / SR)
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus + S.room(mus, size=.6, mix=.25)
# silences: before the match, and the hard stop at the flip (only the sea remains)
gate = envline([(0, 1), (E['match'] - .4, 1), (E['match'] - .35, 0), (E['match'] + .15, 0), (E['match'] + .2, 1),
                (E['hardStop'] - .05, 1), (E['hardStop'], 0), (VO['h03'] + .25, 0), (VO['h03'] + .3, 1),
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
    if id_[0] in 'hj': x = lp(x, 7500)
    add(vo, x, t, 1.0, 0)
vo = vo + S.room(vo, size=.25, mix=.08)
env = np.abs(vo).max(1); from scipy.ndimage import maximum_filter1d, uniform_filter1d
env = uniform_filter1d(maximum_filter1d(env, int(.25 * SR)), int(.12 * SR))
mus *= (1 - .68 * np.clip(env / .05, 0, 1))[:, None]; amb *= (1 - .35 * np.clip(env / .05, 0, 1))[:, None]

# music sits ~8 dB higher than the teaser's; the ignition swell and the night chord stay where they were
musG = shotgain({k: 2.4 for k in order} | {'lamp': 1.0, 'night': 1.1, 'end': 1.6}, xf=.05)
mus *= musG[:, None]
mix = mus * .9 + amb * 1.0 + fol * 1.0 + vo * 1.25
fo = envline([(0, 1), (DUR - .6, 1), (DUR, 0), (DUR + 1, 0)])
mix *= fo[:, None]
mix = np.stack([X.limit(mix[:, 0], .95), X.limit(mix[:, 1], .95)], 1)[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
for nm, s in [('mus', mus), ('amb', amb), ('fol', fol), ('vo', vo)]: sf.write(os.path.join(HERE, 'out', f'stem_{nm}.wav'), s[:int(DUR * SR)].astype(np.float32), SR)

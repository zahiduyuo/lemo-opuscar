# Split one-passage scene takes into per-line clips, checked by Whisper.
# $LIB/.venv/bin/python tools/split.py ep01 [scene,scene]
# For each scene take: Whisper word timestamps → align to the scene's script words → each line's word range.
# Cuts sit in the middle of the pause between lines, so the clips played back to back give the original read
# (use gap 0 inside scenes). Sound outside the words (breaths, "hiih") is lowered, not removed.
import sys, os, json, difflib
import numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.path.join(os.environ.get('LIB', '/home/user/lemo-opuscar'), 'core', 'tts'))
from asr_check import norm_en
from faster_whisper import WhisperModel
ep = sys.argv[1]; only = set(sys.argv[2].split(',')) if len(sys.argv) > 2 and sys.argv[2] else None
LI = {L['id']: L for L in json.load(open(f'{ep}/lines.json'))}; SC = json.load(open(f'{ep}/scenes.json'))['scenes']
vdir = f'{ep}/voice'; os.makedirs(vdir, exist_ok=True); SR = 48000
wpath = f'{vdir}/words.json'; WORDS = json.load(open(wpath)) if os.path.exists(wpath) else {}
m = WhisperModel(os.environ.get('WHISPER_MODEL', 'small.en'), device='cpu', compute_type='int8')
bad = []
for sc in SC:
    if only and sc['id'] not in only: continue
    y, sr = sf.read(f"{ep}/scene_takes/{sc['id']}.wav", dtype='float32')
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR); n = len(y)
    segs, _ = m.transcribe(soxr.resample(y, SR, 16000), language='en', beam_size=5, word_timestamps=True, vad_filter=False)
    ws = [dict(w=x.word.strip(), s=x.start, e=x.end) for sg in segs for x in sg.words]
    # script tokens with line labels; whisper tokens with word index
    st, sl = [], []
    for lid in sc['lines']:
        t = norm_en(LI[lid]['say']); st += t; sl += [lid] * len(t)
    wt, wi = [], []
    for k, w in enumerate(ws):
        t = norm_en(w['w']); wt += t; wi += [k] * len(t)
    lab = [None] * len(ws)
    for a, b, size in difflib.SequenceMatcher(None, st, wt, autojunk=False).get_matching_blocks():
        for j in range(size): lab[wi[b + j]] = sl[a + j]
    # unmatched words: take the next matched word's line if a sentence just ended, else the previous one
    order = sc['lines']
    for k in range(len(ws)):
        if lab[k]: continue
        prev = next((lab[j] for j in range(k - 1, -1, -1) if lab[j]), order[0])
        nxt = next((lab[j] for j in range(k + 1, len(ws)) if lab[j]), order[-1])
        ended = k > 0 and ws[k - 1]['w'][-1:] in '.?!'
        lab[k] = nxt if (ended and nxt != prev) else prev
    rng = {}
    for k, l in enumerate(lab): rng.setdefault(l, [k, k])[1] = k
    if any(l not in rng for l in order): print('BAD', sc['id'], 'missing line', [l for l in order if l not in rng]); bad.append(sc['id']); continue
    # cut points
    cuts = [max(0, ws[rng[order[0]][0]]['s'] - .08)]
    for a, b in zip(order, order[1:]):
        cuts.append((ws[rng[a][1]]['e'] + ws[rng[b][0]]['s']) / 2)
    cuts.append(min(n / SR, ws[rng[order[-1]][1]]['e'] + .25))
    # lower everything outside words to -24 dB (keeps the breathing room natural, kills sighs)
    mk = np.zeros(n, np.float32)
    for w in ws: mk[int(max(0, w['s'] - .07) * SR):int(min(n / SR, w['e'] + .14) * SR)] = 1
    kk = int(.02 * SR); g = np.convolve(mk, np.ones(kk) / kk, 'same'); y = y * (0.063 + 0.937 * g)
    for i, lid in enumerate(order):
        a, b = int(cuts[i] * SR), int(cuts[i + 1] * SR); c = y[a:b].copy(); off = a / SR
        f = int(.008 * SR); c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f)
        lw = ws[rng[lid][0]:rng[lid][1] + 1]
        sim = difflib.SequenceMatcher(None, norm_en(LI[lid]['say']), norm_en(' '.join(w['w'] for w in lw))).ratio()
        # stray: seconds of loud sound outside words in the ORIGINAL take span
        sf.write(f'{vdir}/{lid}.wav', c, SR)
        WORDS[lid] = dict(dur=round(len(c) / SR, 3), take=f"scene:{sc['id']}", sim=round(sim, 3),
                          words=[dict(w=w['w'], s=round(w['s'] - off, 3), e=round(w['e'] - off, 3)) for w in lw])
        flag = '' if sim >= .86 else '  <-- CHECK'
        print(f"{sc['id']:8s} {lid} sim={sim:.2f} {len(c)/SR:5.2f}s | {' '.join(w['w'] for w in lw)}{flag}", flush=True)
        if sim < .86 and sc['id'] not in bad: bad.append(sc['id'])
json.dump(WORDS, open(wpath, 'w'), indent=1)
print('BAD SCENES:', ','.join(bad) if bad else 'none')

# Pick the cleanest Qwen take per line and clean it.
# $LIB/.venv/bin/python tools/pick.py lines.json takes_dir voice_dir
# For each take: Whisper word timestamps → word similarity to the script, and seconds of sound outside words
# (sighs, gasps, breaths). Best take = passes similarity, least stray sound. Then: gate the gaps between words,
# trim to the first/last word, write <id>.wav (48 kHz mono) + words.json (times relative to the trimmed file).
import sys, os, json, glob, difflib
import numpy as np, soundfile as sf, soxr
sys.path.insert(0, os.path.join(os.environ.get('LIB', '/home/user/lemo-opuscar'), 'core', 'tts'))
from asr_check import norm_en
from faster_whisper import WhisperModel

lines = json.load(open(sys.argv[1])); tdir, vdir = sys.argv[2], sys.argv[3]
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
os.makedirs(vdir, exist_ok=True)
SR = 48000
m = WhisperModel(os.environ.get('WHISPER_MODEL', 'small.en'), device='cpu', compute_type='int8')
wpath = os.path.join(vdir, 'words.json')
WORDS = json.load(open(wpath)) if os.path.exists(wpath) else {}
REPORT = []

def mask_for(words, n, pre=.06, post=.10):
    mk = np.zeros(n, bool)
    for w in words:
        a, b = int(max(0, w['s'] - pre) * SR), int(min(n / SR, w['e'] + post) * SR); mk[a:b] = True
    return mk

def stray(y, words):
    """seconds of audible sound outside the words (20 ms frames above -38 dB of the take's peak)"""
    mk = mask_for(words, len(y)); f = int(.02 * SR); peak = np.abs(y).max() + 1e-9; s = 0
    for i in range(0, len(y) - f, f):
        if not mk[i:i + f].any() and np.sqrt(np.mean(y[i:i + f] ** 2)) > peak * 10 ** (-38 / 20): s += .02
    return s

for L in lines:
    if only and L['id'] not in only: continue
    want = norm_en(L['say']); best = None
    for p in sorted(glob.glob(f"{tdir}/{L['id']}_*.wav")):
        y, sr = sf.read(p, dtype='float32')
        if y.ndim > 1: y = y.mean(1)
        y = soxr.resample(y, sr, SR)
        segs, _ = m.transcribe(soxr.resample(y, SR, 16000), language='en', beam_size=5, word_timestamps=True, vad_filter=False)
        words = [dict(w=x.word.strip(), s=x.start, e=x.end) for sg in segs for x in sg.words]
        got = norm_en(' '.join(w['w'] for w in words))
        sim = difflib.SequenceMatcher(None, want, got).ratio()
        st = stray(y, words); dur = len(y) / SR
        score = (sim >= .86, -st, sim)
        REPORT.append(f"{os.path.basename(p)} sim={sim:.2f} stray={st:.2f}s dur={dur:.1f}")
        if best is None or score > best[0]: best = (score, p, y, words, sim, st)
    if not best: print('no takes for', L['id']); continue
    _, p, y, words, sim, st = best
    if not words or sim < .6: print('BAD', L['id'], 'regenerate this line'); continue
    # gate everything outside the words, with 15 ms fades
    mk = mask_for(words, len(y), pre=.05, post=.12).astype(np.float32)
    k = int(.015 * SR); g = np.convolve(mk, np.ones(k) / k, 'same')
    y = y * (0.006 + 0.994 * g)
    a = max(0, int((words[0]['s'] - .06) * SR)); b = min(len(y), int((words[-1]['e'] + .22) * SR))
    y = y[a:b]; off = a / SR
    if len(y) < SR * .3: print('BAD', L['id'], 'too short'); continue
    fade = int(.01 * SR); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
    sf.write(f"{vdir}/{L['id']}.wav", y, SR)
    WORDS[L['id']] = dict(dur=len(y) / SR, take=os.path.basename(p), sim=round(sim, 3), stray=round(st, 2),
                          words=[dict(w=w['w'], s=round(w['s'] - off, 3), e=round(w['e'] - off, 3)) for w in words])
    print(f"{L['id']}: {os.path.basename(p)} sim={sim:.2f} stray={st:.2f}s → {len(y)/SR:.2f}s", flush=True)
json.dump(WORDS, open(wpath, 'w'), indent=1)
open(os.path.join(vdir, 'pick_report.txt'), 'w').write('\n'.join(REPORT))

"""Tag 2 voice check: every take in voices/takes/ against the script.
Whisper (de) transcript vs text (word errors), plus length, speaking rate, level, clipping, lead/tail silence and long pauses.
Prints one line per take and the best take per line; writes voices/check.json.
Usage (library root): HF_HUB_DISABLE_XET=1 .venv/bin/python films/der-leuchtturm/tag-02/check_takes.py [ids…]"""
import difflib, glob, json, os, re, sys
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel

HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HERE, 'voices')
lines = {L['id']: L for f in ('lines.json', 'lines_k.json') for L in json.load(open(os.path.join(V, f)))}
only = set(sys.argv[1:])
m = WhisperModel(os.environ.get('WHISPER_MODEL', 'small'), device='cpu', compute_type='int8')
NUM = {'3': 'drei', '12': 'zwölf', '132': 'hundertzweiunddreißig', '41': 'einundvierzig', '8': 'acht', '2': 'zwei'}
def norm(s):
    s = s.lower().replace('ß', 'ss').replace("'s ", 's ').replace('’s ', 's ').replace("käpt'n", 'käptn').replace('käpt’n', 'käptn')
    return [NUM.get(w, w).replace('ß', 'ss') for w in re.sub(r"[^\wäöü ]", ' ', s).split()]
PROMPT = 'Leuchtturm, Henrik, Möwe, Käpt’n, Kaltensand, Küstenfunk, Ölzeug, Spiritus, Lederlappen, Prismen.'

res = {}
for p in sorted(glob.glob(os.path.join(V, 'takes', '*_t*.wav'))):
    tid = os.path.basename(p)[:-4]; lid = tid.split('_')[0]
    if lid not in lines or (only and lid not in only): continue
    a, sr = sf.read(p)
    if a.ndim > 1: a = a.mean(1)
    dur = len(a) / sr; peak = 20 * np.log10(np.abs(a).max() + 1e-9); rms = 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
    segs, _ = m.transcribe(p, language='de', beam_size=5, word_timestamps=True, initial_prompt=PROMPT)
    segs = list(segs); got = ' '.join(s.text for s in segs).strip(); words = [w for s in segs for w in s.words]
    want, have = norm(lines[lid]['text']), norm(got)
    sm = difflib.SequenceMatcher(a=want, b=have); err = sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal')
    lead = words[0].start if words else dur; tail = dur - words[-1].end if words else dur
    gaps = [words[i + 1].start - words[i].end for i in range(len(words) - 1)]; maxgap = max(gaps, default=0)
    rate = len(want) / max(.1, (words[-1].end - words[0].start) if words else dur)
    # score: word errors dominate; then odd pauses, trailing junk, clipping, too fast / too slow
    score = float(err * 10) + max(0, maxgap - 1.0) * 6 + max(0, tail - .8) * 4 + max(0, lead - .6) * 3 + (peak > -.3) * 3 + max(0, rate - 3.4) * 4 + max(0, 1.6 - rate) * 4
    res[tid] = dict(line=lid, dur=round(dur, 2), err=int(err), rate=round(rate, 2), lead=round(lead, 2), tail=round(tail, 2), maxgap=round(maxgap, 2), peak=round(float(peak), 1), rms=round(float(rms), 1), score=round(float(score), 2), got=got)
    print(f"{'OK  ' if err == 0 else 'DIFF'} {tid:8} {dur:5.2f}s rate {rate:4.2f} w/s lead {lead:.2f} tail {tail:.2f} gap {maxgap:.2f} peak {peak:5.1f} score {score:5.2f}" + ('' if err == 0 else f"\n     got: {got}"), flush=True)

best = {}
for tid, r in res.items():
    if r['line'] not in best or r['score'] < res[best[r['line']]]['score']: best[r['line']] = tid
print('\nBEST:'); [print(f"  {l}: {t} (err {res[t]['err']}, score {res[t]['score']})") for l, t in sorted(best.items())]
old = json.load(open(os.path.join(V, 'check.json'))) if os.path.exists(os.path.join(V, 'check.json')) else {}
old.update(res); json.dump(old, open(os.path.join(V, 'check.json'), 'w'), ensure_ascii=False, indent=1)

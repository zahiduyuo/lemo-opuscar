"""Tag 1 speech check: Whisper (de) transcript vs script text, plus level, clipping and silences."""
import json, os, re, sys
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
V = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voices')
lines = json.load(open(os.path.join(V, 'lines.json')))
only = sys.argv[1:]
m = WhisperModel(os.environ.get('WHISPER_MODEL', 'small'), device='cpu', compute_type='int8')
norm = lambda s: re.sub(r"[^\wäöüß ]", ' ', s.lower().replace('ß', 'ss')).split()
for L in lines:
    p = os.path.join(V, L['id'] + '.wav')
    if not os.path.exists(p) or (only and L['id'] not in only): continue
    a, sr = sf.read(p)
    peak = 20*np.log10(np.abs(a).max()+1e-9); rms = 20*np.log10(np.sqrt((a**2).mean())+1e-9)
    segs, _ = m.transcribe(p, language='de', beam_size=5, word_timestamps=True, initial_prompt='Leuchtturm, Henrik, Möwe, Docht, Logbuch, Paulsen, Hansen, Brodersen, Petersen.')
    segs = list(segs); got = ' '.join(s.text for s in segs).strip()
    words = [w for s in segs for w in s.words]
    gaps = [round(words[i+1].start-words[i].end, 1) for i in range(len(words)-1) if words[i+1].start-words[i].end > 1.2]
    ok = norm(got) == norm(L['text'])
    print(f"{'OK  ' if ok else 'DIFF'} {L['id']} {len(a)/sr:5.2f}s peak {peak:5.1f} rms {rms:5.1f} lead {words[0].start:.2f} tail {len(a)/sr-words[-1].end:.2f} gaps>1.2s {gaps}")
    if not ok: print('   want:', L['text']); print('   got :', got)

"""German speech check: transcribe every voice line with faster-whisper (language='de') and compare word for word."""
import json, os, re, sys
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HERE, 'voices')
lines = json.load(open(os.path.join(V, 'lines.json')))
m = WhisperModel(os.environ.get('WHISPER_MODEL', 'small'), device='cpu', compute_type='int8')
NUM = {'30': 'dreißig', '1': 'eins'}
norm = lambda s: [NUM.get(w, w) for w in re.sub(r"[^\wäöüß ]", ' ', s.lower()).split()]
bad = 0
for L in lines:
    segs, _ = m.transcribe(os.path.join(V, L['id'] + '.wav'), language='de', beam_size=5)
    got = ' '.join(s.text for s in segs).strip(); ok = norm(got) == norm(L.get('asr', L['text']))
    bad += not ok; print(('OK  ' if ok else 'FAIL'), L['id'], '|', got)
sys.exit(1 if bad else 0)

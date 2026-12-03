# Per-line voice QA after split.py: duration, words/s, longest inner pause, peak, loudness, trailing noise.
# ../../.venv/bin/python tools/vcheck.py ep03
# per-line voice QA: duration, words/s, longest inner pause, peak, rms, trailing noise
import json,sys,numpy as np,soundfile as sf
ep=sys.argv[1];W=json.load(open(f'{ep}/voice/words.json'));L={l['id']:l for l in json.load(open(f'{ep}/lines.json'))}
for lid in sorted(W):
    if lid not in L: continue
    y,sr=sf.read(f'{ep}/voice/{lid}.wav');ws=W[lid]['words']
    gaps=[b['s']-a['e'] for a,b in zip(ws,ws[1:])]; sp=ws[-1]['e']-ws[0]['s']
    rms=20*np.log10(np.sqrt(np.mean(y**2))+1e-9);pk=20*np.log10(np.abs(y).max()+1e-9)
    tail=y[int(ws[-1]['e']*sr)+int(.15*sr):];tl=20*np.log10(np.sqrt(np.mean(tail**2))+1e-9) if len(tail)>100 else -99
    print(f"{lid} sim={W[lid]['sim']:.2f} dur={W[lid]['dur']:5.2f} wps={len(L[lid]['say'].split())/sp:4.2f} maxgap={max(gaps) if gaps else 0:4.2f} rms={rms:5.1f} pk={pk:5.1f} tail={tl:5.1f}")

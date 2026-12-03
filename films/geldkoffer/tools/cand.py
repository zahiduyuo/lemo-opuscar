# Compare candidate scene takes (ep/takes_s<seed>/<scene>.wav): Whisper similarity, words/s, longest pause, loudness.
# LIB=$PWD/../.. ../../.venv/bin/python tools/cand.py ep03 bank,bag
# score candidate scene takes: whisper similarity to script, words/s, longest pause, rms, non-word sound
import sys,os,json,difflib,glob,numpy as np,soundfile as sf,soxr
sys.path.insert(0,os.path.join(os.environ.get('LIB', '/home/user/lemo-opuscar'), 'core', 'tts')); from asr_check import norm_en
from faster_whisper import WhisperModel
ep=sys.argv[1];scenes=sys.argv[2].split(',')
LI={L['id']:L for L in json.load(open(f'{ep}/lines.json'))};SC={s['id']:s for s in json.load(open(f'{ep}/scenes.json'))['scenes']}
m=WhisperModel('small.en',device='cpu',compute_type='int8')
for s in scenes:
    ref=norm_en(' '.join(LI[l]['say'] for l in SC[s]['lines']))
    for d in sorted(glob.glob(f'{ep}/takes_s*')):
        p=f'{d}/{s}.wav'
        if not os.path.exists(p): continue
        y,sr=sf.read(p,dtype='float32');y16=soxr.resample(y,sr,16000)
        segs,_=m.transcribe(y16,language='en',beam_size=5,word_timestamps=True,vad_filter=False)
        ws=[w for sg in segs for w in sg.words];hyp=norm_en(' '.join(w.word for w in ws))
        sim=difflib.SequenceMatcher(None,ref,hyp).ratio();gaps=[b.start-a.end for a,b in zip(ws,ws[1:])] or [0]
        sp=ws[-1].end-ws[0].start;rms=20*np.log10(np.sqrt(np.mean(y**2)))
        print(f"{s:8s} {os.path.basename(d)} sim={sim:.2f} dur={len(y)/sr:4.1f} wps={len(ref)/sp:4.2f} maxgap={max(gaps):4.2f} rms={rms:5.1f} | {' '.join(w.word.strip() for w in ws)}",flush=True)

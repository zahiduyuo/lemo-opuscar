# Whisper medium.en over the finished film: compare with the script.  ../../.venv/bin/python ep04/asr_final.py ep04
import sys,os,json,difflib,subprocess,numpy as np
sys.path.insert(0,os.path.join(os.environ.get('LIB','/home/user/lemo-opuscar'),'core','tts'));from asr_check import norm_en
from faster_whisper import WhisperModel
ep=sys.argv[1];n=ep[-1]
a=subprocess.run(['ffmpeg','-v','error','-i',f'{ep}/the-freezer-ep0{n}.mp4','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
y=np.frombuffer(a,np.float32)
m=WhisperModel('medium.en',device='cpu',compute_type='int8')
segs,_=m.transcribe(y,language='en',beam_size=5,vad_filter=False)
hyp=' '.join(s.text.strip() for s in segs);print(hyp)
ref=norm_en(' '.join(l['say'] for l in json.load(open(f'{ep}/lines.json'))));h=norm_en(hyp)
sm=difflib.SequenceMatcher(None,ref,h,autojunk=False);print('sim',round(sm.ratio(),3))
for op,a1,a2,b1,b2 in sm.get_opcodes():
    if op!='equal':print(op,' '.join(ref[a1:a2]),'->',' '.join(h[b1:b2]))

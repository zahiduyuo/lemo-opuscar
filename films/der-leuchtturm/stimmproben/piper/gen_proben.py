import sys, wave
from piper import PiperVoice, SynthesisConfig
def say(model, text, out, sid=None, ls=1.0, ns=0.667, nw=0.8):
    v=PiperVoice.load(model)
    cfg=SynthesisConfig(speaker_id=sid, length_scale=ls, noise_scale=ns, noise_w_scale=nw)
    with wave.open(out,'wb') as w: v.synthesize_wav(text,w,syn_config=cfg)
N="Tag zwei. Du hast kaum geschlafen. Und jemand klopft. Kaum ist das Fenster offen, fliegt sie an dir vorbei. Direkt zu Henriks alter Kapitänsmütze. Steht ihr besser als ihm."
W="Im Hauch auf dem Glas: eine Zahl. Von innen geschrieben. Mit bloßen Fingern."
H="Moin. Regel zwei: Die Linse wird jeden Morgen geputzt. Ein einziger Fingerabdruck … und das Licht reicht nur halb so weit."
K="Leuchtturm Kaltensand, hier Küstenfunk. Bitte kommen. Verstanden. Grüßen Sie Henrik von uns."
say('de_DE-thorsten-high.onnx',N,'N_thorsten.wav',ls=1.08)
say('de_DE-thorsten_emotional-medium.onnx',N,'N_thorsten_amused.wav',sid=0,ls=1.08)
say('de_DE-thorsten_emotional-medium.onnx',W,'N_thorsten_whisper.wav',sid=7,ls=1.15)
say('de_DE-pavoque-low.onnx',N,'N_pavoque.wav',ls=1.08)
for m in ['karlsson','pavoque','thorsten']:
    say(f'de_DE-{m}-{"high" if m=="thorsten" else "low"}.onnx',H,f'H_{m}.wav',ls=1.2)
for m,q in [('kerstin','low'),('ramona','low'),('eva_k','x_low')]:
    say(f'de_DE-{m}-{q}.onnx',K,f'K_{m}.wav',ls=1.0)

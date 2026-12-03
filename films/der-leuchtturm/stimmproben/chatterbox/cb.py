# Chatterbox Multilingual (MIT, CPU): German, voice from a reference clip, emotion via `exaggeration`.
import time, torch, torchaudio as ta, subprocess
torch.set_num_threads(4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
R = "../voicestudio/ref/"
JOBS = [  # name, text, reference, exaggeration, cfg_weight
 ("e02_muede", "Tag zwei. Du hast kaum geschlafen. Und jemand klopft.", R+"stefan_e04.wav", 0.5, 0.4),
 ("e03_amuesiert", "Kaum ist das Fenster offen, fliegt sie an dir vorbei. Direkt zu Henriks alter Kapitänsmütze. Steht ihr besser als ihm.", R+"stefan_e05.wav", 0.8, 0.3),
 ("e10_fluestern", "Im Hauch auf dem Glas: eine Zahl. Von innen geschrieben. Mit bloßen Fingern.", R+"stefan_e09.wav", 0.7, 0.3),
 ("h03_lachend", "Und sag der Möwe Guten Morgen. Sonst klaut sie.", R+"cornelius.wav", 0.9, 0.3),
]
for name, text, ref, ex, cfg in JOBS:
    t = time.time()
    wav = m.generate(text, language_id="de", audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg)
    ta.save(f"{name}.wav", wav, m.sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{name}.wav", "-b:a", "160k", f"cb_{name}.mp3"], check=True)
    print("READY", name, f"{wav.shape[-1]/m.sr:.1f}s in {time.time()-t:.0f}s", flush=True)

# Emotion test with Qwen3-TTS VoiceDesign (Apache-2.0, CPU). Same voice descriptions as ../design.py + an emotion per line.
import time, torch, soundfile as sf, subprocess
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
N = ("Male narrator, about 40 years old, native German speaker with standard Hochdeutsch accent. Calm, warm, thoughtful baritone voice, "
     "like an audiobook narrator of a mystery story. Slightly dry humor, measured pace, clear articulation.")
H = ("Old man, about 75 years old, a retired North German lighthouse keeper, native German speaker. Deep, raspy, slightly gravelly voice, "
     "warm and kind like a grandfather, speaks slowly with gentle pauses, a hint of a smile.")
JOBS = [
 ("e02_muede", "Tag zwei. Du hast kaum geschlafen. Und jemand klopft.",
  N + " In this line he sounds very tired and sleepy, sighing, then the last sentence is dry and deadpan."),
 ("e03_amuesiert", "Kaum ist das Fenster offen, fliegt sie an dir vorbei. Direkt zu Henriks alter Kapitänsmütze. Steht ihr besser als ihm.",
  N + " In this line he is clearly amused, smiling and holding back a laugh, playful comedic timing."),
 ("e10_fluestern", "Im Hauch auf dem Glas: eine Zahl. Von innen geschrieben. Mit bloßen Fingern.",
  N + " In this line he whispers, tense and frightened, slow, like telling a ghost story at night."),
 ("h03_lachend", "Und sag der Möwe Guten Morgen. Sonst klaut sie.",
  H + " In this line he chuckles warmly and laughs a little while speaking, teasing and amused."),
]
for name, text, ins in JOBS:
    t = time.time()
    wavs, sr = m.generate_voice_design(text=text, language="German", instruct=ins)
    sf.write(f"{name}.wav", wavs[0], sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{name}.wav", "-b:a", "160k", f"qwen_{name}.mp3"], check=True)
    print("READY", name, f"{len(wavs[0])/sr:.1f}s audio in {time.time()-t:.0f}s", flush=True)

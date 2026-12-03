# Voice design samples (Qwen3-TTS VoiceDesign, Apache-2.0, CPU). Usage: python design.py
import time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
JOBS = [
 ("N1_erzaehler", "Tag zwei. Du hast kaum geschlafen. Und jemand klopft. Kaum ist das Fenster offen, fliegt sie an dir vorbei. Direkt zu Henriks alter Kapitänsmütze. Steht ihr besser als ihm.",
  "Male narrator, about 40 years old, native German speaker with standard Hochdeutsch accent. Calm, warm, thoughtful baritone voice, like an audiobook narrator of a mystery story. Slightly dry humor, measured pace, clear articulation."),
 ("H1_henrik", "Moin. Regel zwei: Die Linse wird jeden Morgen geputzt. Ein einziger Fingerabdruck … und das Licht reicht nur halb so weit.",
  "Old man, about 75 years old, a retired North German lighthouse keeper, native German speaker. Deep, raspy, slightly gravelly voice, warm and kind like a grandfather, speaks slowly with gentle pauses, a hint of a smile."),
 ("K1_kuestenfunk", "Leuchtturm Kaltensand, hier Küstenfunk. Bitte kommen. Verstanden. Grüßen Sie Henrik von uns.",
  "Female coast guard radio operator, about 35 years old, native German speaker. Calm, neutral, professional and formal voice, clear and concise, speaking into a radio microphone."),
]
for name, text, ins in JOBS:
    t = time.time()
    wavs, sr = m.generate_voice_design(text=text, language="German", instruct=ins)
    sf.write(f"{name}.wav", wavs[0], sr)
    print(name, f"{len(wavs[0])/sr:.1f}s audio in {time.time()-t:.0f}s", flush=True)

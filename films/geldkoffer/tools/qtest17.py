import time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.float32)
txt = "Jonas räumt seit drei Jahren fremde Keller leer. Heute öffnet er eine Kühltruhe. Und darin liegen eins Komma acht Millionen Euro. Er sieht sich um. Niemand ist da."
V = {"A": "Erzähle ruhig und natürlich, wie ein Freund, der eine spannende Geschichte erzählt. Leise Spannung, kleine Pausen, nicht zu schnell.",
     "B": "Speak like a warm, natural storyteller telling a gripping true story: calm, intimate, with suspense and emotion, short pauses, not too fast.",
     "C": ""}
for k,ins in V.items():
    t=time.time(); w,sr=m.generate_custom_voice(text=txt, language="German", speaker="Ryan", instruct=ins)
    sf.write(f"voicetest/ryan17_{k}.wav", w[0], sr); print(k, round(time.time()-t,1), round(len(w[0])/sr,1), flush=True)

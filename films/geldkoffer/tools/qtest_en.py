import time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
txt = "One point eight million euros. In cash. And nobody knows you have it. You're twenty-six, and you clear out storage units for a living. Today, it's unit one hundred fourteen. Who locks a freezer?"
ins = "A warm, natural storyteller telling a gripping true story to a friend: calm, intimate, a little suspense, short pauses, not too fast."
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map="cpu", dtype=torch.float32)
for spk in ["Ryan","Aiden"]:
    w,sr=m.generate_custom_voice(text=txt, language="English", speaker=spk); sf.write(f"voicetest/en_{spk}_klein.wav", w[0], sr); print(spk,"small",flush=True)
del m
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.float32)
for spk in ["Ryan","Aiden"]:
    w,sr=m.generate_custom_voice(text=txt, language="English", speaker=spk, instruct=ins); sf.write(f"voicetest/en_{spk}_gross_erzaehler.wav", w[0], sr); print(spk,"big",flush=True)

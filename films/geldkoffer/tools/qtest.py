import sys, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
t=time.time()
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map="cpu", dtype=torch.float32)
print("load", time.time()-t, m.get_supported_speakers(), m.get_supported_languages(), flush=True)
txt = "Jonas räumt seit drei Jahren fremde Keller leer. Heute öffnet er eine Kühltruhe. Und darin liegen eins Komma acht Millionen Euro."
for spk in sys.argv[1:]:
    t=time.time()
    w, sr = m.generate_custom_voice(text=txt, language="German", speaker=spk, instruct="")
    sf.write(f"voicetest/{spk}.wav", w[0], sr)
    print(spk, "gen", round(time.time()-t,1), "s for", round(len(w[0])/sr,1), "s audio", flush=True)

# Qwen3-TTS takes per line: python tools/qvoice.py lines.json takes_dir [K]
import sys, os, json, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; K = int(sys.argv[3]) if len(sys.argv) > 3 else 3
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
os.makedirs(out, exist_ok=True)
INS = ("A warm, natural male storyteller, calm and close, telling a true story to a friend with dry humor. "
       "Clean studio narration, medium pace. No breathing sounds, no sighs, no gasps, no laughter.")
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.float32)
for L in lines:
    if only and L['id'] not in only: continue
    for k in range(K):
        p = f"{out}/{L['id']}_{k}.wav"
        if os.path.exists(p): continue
        torch.manual_seed(1000 * k + int(L['id'][1:]))
        t = time.time()
        w, sr = m.generate_custom_voice(text=L['say'], language="English", speaker="Ryan", instruct=INS, temperature=0.7)
        sf.write(p, w[0], sr); print(L['id'], k, round(time.time() - t, 1), round(len(w[0]) / sr, 1), flush=True)

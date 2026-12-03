# One Qwen take per scene, read as one passage (same settings as the approved sample "en_Ryan_gross_erzaehler"):
# .qvenv/bin/python tools/qscene.py ep01 [scene,scene...] [seed]
import sys, os, json, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
ep = sys.argv[1]; only = set(sys.argv[2].split(',')) if len(sys.argv) > 2 and sys.argv[2] else None
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 0
LI = {L['id']: L for L in json.load(open(f'{ep}/lines.json'))}; SJ = json.load(open(f'{ep}/scenes.json')); SC = SJ['scenes']
# ep01's approved read; an episode can set its own "instruct" in scenes.json (ep02: livelier, faster)
INS = SJ.get('instruct', "A warm, natural storyteller telling a gripping true story to a friend: calm, intimate, a little suspense, short pauses, not too fast.")
os.makedirs(f'{ep}/scene_takes', exist_ok=True)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.float32)
for s in SC:
    if only and s['id'] not in only: continue
    text = ' '.join(LI[l]['say'] for l in s['lines'])
    torch.manual_seed(seed * 100 + len(text)); t = time.time()
    w, sr = m.generate_custom_voice(text=text, language="English", speaker="Ryan", instruct=INS)
    sf.write(f"{ep}/scene_takes/{s['id']}.wav", w[0], sr)
    print(s['id'], round(time.time() - t, 1), 's for', round(len(w[0]) / sr, 1), 's', flush=True)

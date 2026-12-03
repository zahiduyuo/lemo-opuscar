# Qwen3-TTS CustomVoice: fixed preset speakers + per-line emotion instruction (Apache-2.0, CPU).
import time, torch, soundfile as sf, subprocess
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.float32)
sp = m.get_supported_speakers(); print("SPEAKERS", sp, flush=True)
low = {s.lower(): s for s in sp}
pick = lambda *names: next((low[n] for n in names if n in low), sp[0])
N, H = pick("ryan", "aiden", "eric", "dylan"), pick("uncle_fu", "eric", "dylan")
print("NARRATOR", N, "HENRIK", H, flush=True)
JOBS = [
 ("e02_muede", N, "Tag zwei. Du hast kaum geschlafen. Und jemand klopft.", "Sehr müde und verschlafen, mit einem Seufzer. Der letzte Satz trocken."),
 ("e03_amuesiert", N, "Kaum ist das Fenster offen, fliegt sie an dir vorbei. Direkt zu Henriks alter Kapitänsmütze. Steht ihr besser als ihm.", "Amüsiert, lächelnd, mit einem unterdrückten Lachen."),
 ("e10_fluestern", N, "Im Hauch auf dem Glas: eine Zahl. Von innen geschrieben. Mit bloßen Fingern.", "Flüsternd, angespannt und ängstlich, langsam."),
 ("h03_lachend", H, "Und sag der Möwe Guten Morgen. Sonst klaut sie.", "Ein alter Mann, der beim Sprechen herzlich lacht."),
]
for name, spk, text, ins in JOBS:
    t = time.time()
    wavs, sr = m.generate_custom_voice(text=text, language="German", speaker=spk, instruct=ins)
    sf.write(f"{name}.wav", wavs[0], sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{name}.wav", "-b:a", "160k", f"cv_{name}.mp3"], check=True)
    print("READY", name, f"{len(wavs[0])/sr:.1f}s in {time.time()-t:.0f}s", flush=True)

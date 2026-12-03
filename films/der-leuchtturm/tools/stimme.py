"""Voice lines with Chatterbox Multilingual (MIT, runs on CPU, no credits).

Usage (from the library root):
  /opt/chatterbox/bin/python films/der-leuchtturm/tools/stimme.py LINES.json OUT_DIR [--takes 3] [--only e02,h01]

LINES.json is a list of lines:
  {"id": "e02", "text": "Tag zwei. …", "ref": "stefan_e04", "ex": 0.5, "cfg": 0.4}
  - ref: reference clip in films/der-leuchtturm/stimmen/ref/ (without .wav). It carries the
         voice AND the mood: pick a calm, amused or quiet clip to match the line.
  - ex:  emotion exaggeration, 0.25 calm … 1.0 very dramatic (default 0.5).
  - cfg: pacing, lower = slower and more deliberate (default 0.4; use ~0.3 with high ex).
Each take is written as OUT_DIR/<id>_t<n>.wav (24 kHz mono); pick the best one by ear.
The environment's setup script installs /opt/chatterbox and the model, so nothing waits.
"""
import argparse, json, pathlib, time

import torch
import torchaudio as ta

REF_DIR = pathlib.Path(__file__).resolve().parent.parent / "stimmen" / "ref"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("lines")
    ap.add_argument("out")
    ap.add_argument("--takes", type=int, default=1)
    ap.add_argument("--only", default="", help="comma-separated ids")
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()

    lines = json.loads(pathlib.Path(a.lines).read_text(encoding="utf-8"))
    only = {s for s in a.only.split(",") if s}
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    torch.set_num_threads(4)
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")

    for line in lines:
        if only and line["id"] not in only:
            continue
        ref = REF_DIR / f"{line['ref']}.wav"
        for n in range(1, a.takes + 1):
            torch.manual_seed(a.seed + n)
            t = time.time()
            wav = model.generate(line["text"], language_id=line.get("lang", "de"),
                                 audio_prompt_path=str(ref),
                                 exaggeration=line.get("ex", 0.5), cfg_weight=line.get("cfg", 0.4))
            path = out / f"{line['id']}_t{n}.wav"
            ta.save(str(path), wav, model.sr)
            print(f"{path.name}  {wav.shape[-1] / model.sr:.1f}s audio  {time.time() - t:.0f}s", flush=True)


if __name__ == "__main__":
    main()

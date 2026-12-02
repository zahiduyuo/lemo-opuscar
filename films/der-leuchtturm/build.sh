#!/bin/sh
# Der Leuchtturm – teaser: picture (1080×1920, 30 fps) + mix + master. Needs the library (LIB) with core + voice tiers.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
SRC="$HERE/src"
cd "$LIB"
"$LIB/.venv/bin/python" core/audio/sampler.py --need "$SRC/mix.py"
node core/render/events.mjs "$SRC" --size 1080x1920
node core/render/video.mjs "$SRC" --fps 30 --workers 2 --size 1080x1920 --q 'tilt=1' --out "$SRC/out/video.mp4"
"$LIB/.venv/bin/python" "$SRC/mix.py"
"$LIB/.venv/bin/python" "$SRC/subs.py" "$HERE/subtitles_de.srt"
sh core/render/mux.sh "$SRC/out/video.mp4" "$SRC/out/mix.wav" "$HERE/der-leuchtturm-teaser.mp4" 30 0
# voice check (German): HF_HUB_DISABLE_XET=1 "$LIB/.venv/bin/python" "$SRC/asr_de.py"

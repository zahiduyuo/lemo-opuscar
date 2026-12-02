#!/bin/sh
# Der Leuchtturm – Tag 1: picture (1080×1920, 30 fps) + mix + subtitles + master. Needs the library (LIB) with core + music tier.
# The voices are finished takes in voices/ (ElevenLabs, never regenerate them).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
SRC="$HERE/src"
cd "$LIB"
export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
"$LIB/.venv/bin/python" core/audio/sampler.py --need "$SRC/mix.py"
node core/render/events.mjs "$SRC" --size 1080x1920
node core/render/video.mjs "$SRC" --fps 30 --workers ${WORKERS:-4} --size 1080x1920 --q 'tilt=1' --out "$SRC/out/video.mp4"
"$LIB/.venv/bin/python" "$SRC/mix.py"
node "$SRC/subs.mjs" "$HERE/der-leuchtturm-tag-01_de.srt"
sh core/render/mux.sh "$SRC/out/video.mp4" "$SRC/out/mix.wav" "$HERE/der-leuchtturm-tag-01.mp4" 30 0

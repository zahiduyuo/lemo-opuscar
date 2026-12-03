#!/bin/sh
# The Freezer, part 3: voice (scene takes split by tools/split.py) → timeline → horizontal master 1920×1080 → mix
# → film → vertical Shorts/TikTok copy made from the horizontal master (tools/to_vertical.sh)
# Voice first (once):  .qvenv/bin/python tools/qscene.py ep03  &&  LIB=$PWD/../.. ../../.venv/bin/python tools/split.py ep03
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../../.." && pwd)}; export LIB
cd "$HERE/.." && python3 tools/timeline.py ep03
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1920x1080
node core/render/video.mjs "$HERE" --fps 60 --workers 4 --size 1920x1080 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/the-freezer-ep03.mp4" 60 0
sh "$HERE/../tools/to_vertical.sh" "$HERE/the-freezer-ep03.mp4" "$HERE/the-freezer-ep03_vertical.mp4" 3 "THE FREEZER"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/cues.json" "$HERE/subtitles_en.srt"

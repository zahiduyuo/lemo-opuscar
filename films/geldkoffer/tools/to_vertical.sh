#!/bin/sh
# Horizontal master → vertical Shorts/TikTok copy: the 16:9 film in the middle of a black 1080×1920 frame,
# "PART N" (yellow) + series title in the black band above, channel handle in the band below.
# sh tools/to_vertical.sh in_16x9.mp4 out_9x16.mp4 2 "THE FREEZER"
set -e
IN=$1; OUT=$2; N=$3; TITLE=${4:-THE FREEZER}
FONT=$(cd "$(dirname "$0")/.." && pwd)/fonts/Jost.ttf
ffmpeg -y -v error -i "$IN" -filter_complex "\
[0:v]scale=1080:-2:flags=lanczos,pad=1080:1920:0:(oh-ih)/2:black,\
drawtext=fontfile='$FONT':text='PART $N':fontsize=120:fontcolor=0xF2B82E:x=(w-tw)/2:y=380,\
drawtext=fontfile='$FONT':text='$TITLE':fontsize=54:fontcolor=white@0.85:x=(w-tw)/2:y=530,\
drawtext=fontfile='$FONT':text='@yellowbeanie.stories':fontsize=40:fontcolor=white@0.6:x=(w-tw)/2:y=1330[v]" \
 -map "[v]" -map 0:a -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 60 -c:a copy -movflags +faststart "$OUT"
echo "$OUT"

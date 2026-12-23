#!/bin/bash
# finish.sh <masters> <wav> <out> : final H.264 + AAC, ready for Instagram
set -e; mkdir -p "$3"
for n in 1 2 3 4 5 6 7; do [ -f "$1/$n.mp4" ] || continue
ffmpeg -v error -y -i "$1/$n.mp4" -i "$2/$n.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -maxrate 25M -bufsize 40M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30 -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$3/slide_$n.mp4"; done

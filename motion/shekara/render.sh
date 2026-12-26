#!/bin/bash
# bash render.sh <жұмыс папкасы> <дайын.mp4>
set -e; cd "$(dirname "$0")"; W=$1; mkdir -p "$W"; rm -f "$W"/s0*.mp4; python3 sfx.py "$W/sfx.wav"
P=(); for i in 0 1 2 3; do node render.js "$W" $i 4 & P+=($!); done; for p in "${P[@]}"; do wait $p; done
for i in 0 1 2 3; do echo "file '$W/s0$i.mp4'"; done > "$W/l.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$W/l.txt" -i "$W/sfx.wav" -map 0:v -map 1:a -c:v copy -af "volume=-3.2dB" -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest "$2"
ls -la "$2"

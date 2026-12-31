#!/bin/bash
# bash scripts/render.sh <жұмыс папкасы> <дайын.mp4>
set -e; cd "$(dirname "$0")/.."; W=$1; mkdir -p "$W"
python3 scripts/sfx.py "$W/sfx.wav" & A=$!
npx remotion render src/index.tsx Tilek "$W/v.mp4" --codec=h264 --crf=16 --muted --concurrency=4 --browser-executable=/opt/pw-browsers/chromium_headless_shell --log=error
wait $A
ffmpeg -v error -y -i "$W/v.mp4" -i "$W/sfx.wav" -map 0:v -map 1:a -c:v copy -af "volume=-6.5dB" -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest "$2"
ls -la "$2"

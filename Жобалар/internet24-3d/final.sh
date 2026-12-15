#!/bin/bash
set -e
cd /home/user/montage-/.matin/internet24/out
O=/home/user/montage-/Дайын/internet24_v1.mp4
ffmpeg -v error -y -framerate 30 -i frames/f%05d.jpg -c:v libx264 -preset slow -b:v 14M -pass 1 -passlogfile p2 -an -f null /dev/null
ffmpeg -v error -y -framerate 30 -i frames/f%05d.jpg -i ../audio/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 14M -maxrate 20M -bufsize 28M -pass 2 -passlogfile p2 -pix_fmt yuv420p -profile:v high -level 5.1 -r 30 -c:a aac -b:a 256k -ar 48000 -t 46.03 -movflags +faststart "$O"
ls -la "$O"; ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact "$O"
echo FINALDONE

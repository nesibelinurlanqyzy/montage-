#!/bin/bash
cd /home/user/montage-/.matin/internet24
for attempt in 1 2 3 4 5; do
  for k in 0 1 2; do node render.js frames out/frames 2 30 1381 $k 3 > out/flog$k.txt 2>&1 & done
  wait
  n=$(ls out/frames/*.jpg 2>/dev/null | wc -l); echo "attempt $attempt frames $n"
  [ "$n" -ge 1381 ] && break
done
echo ALLDONE

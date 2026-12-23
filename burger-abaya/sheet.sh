#!/bin/bash
# бақылау кадрлары: sheet.sh <A|B> <ені> <spp> <кадрлар>
S=${SCR:-/tmp}; rm -rf $S/p$1; timeout 280 python3 scene.py $1 $2 $3 $S/p$1 $4 2>&1 | grep -E "^F |Error:|line"; python3 - <<P
from PIL import Image;import glob
L=sorted(glob.glob('$S/p$1/*.png'));w=$2;h=w*16//9;W=Image.new('RGB',(w*min(5,len(L)),h*((len(L)+4)//5)))
for i,p in enumerate(L): W.paste(Image.open(p).convert('RGB'),(i%5*w,i//5*h))
W.save('$S/sheet$1.jpg',quality=92)
P

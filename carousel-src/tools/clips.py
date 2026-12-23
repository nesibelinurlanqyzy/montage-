# builds the playing thumbnails (slide 1) from text-free frames: clips.py <framesdir>
import sys,glob
from PIL import Image
d=sys.argv[1]
J={'ride':(2,155,(60,400,1020,1014)),'portal':(3,38,(150,440,930,939)),'site':(4,80,(60,370,1020,984)),'orbit':(5,80,(110,470,970,1020)),'ride2':(6,50,(90,440,990,1016))}
for n,(s,a,b) in J.items():
  o=Image.new('RGB',(2500,1600))
  for i in range(24): o.paste(Image.open(f'{d}/s{s}_{a+round(i*2.5):03d}.png').convert('RGB').crop(b).resize((500,320),Image.LANCZOS),(i%5*500,i//5*320))
  o.save(f'public/clips/{n}.jpg',quality=93)

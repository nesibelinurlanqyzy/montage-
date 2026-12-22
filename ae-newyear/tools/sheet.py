import sys,glob
from PIL import Image
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]);f=sorted(glob.glob(d+'/*.png'));r=-(-len(f)//c)
w=Image.new('RGB',(405*c,720*r))
for i,p in enumerate(f):w.paste(Image.open(p).convert('RGB').resize((405,720)),(i%c*405,i//c*720))
w.save(o)

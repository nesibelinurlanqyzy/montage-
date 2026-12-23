import sys,glob
from PIL import Image
pat,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]);w=int(sys.argv[4]) if len(sys.argv)>4 else 480
fs=sorted(sum([glob.glob(p) for p in pat.split(',')],[]));h=w*5//4
o=Image.new('RGB',(cols*w,-(-len(fs)//cols)*h))
for i,f in enumerate(fs):o.paste(Image.open(f).convert('RGB').resize((w,h)),(i%cols*w,i//cols*h))
o.save(out)

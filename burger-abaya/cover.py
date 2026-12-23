"""Обложка 1080x1920: python3 cover.py <рендер папкасы> <шығыс.jpg>"""
import sys,cv2,numpy as np,cairo,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
a=cv2.imread(f'{sys.argv[1]}/0534.png').astype(np.float32)/255;a=cv2.resize(a,(1080,1920),interpolation=cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(a,(0,0),1.6);a=np.clip(a+.6*(a-b),0,1);a=a+.09*(a*a*(3-2*a)-a)*2
y=np.linspace(0,1,1920)[:,None,None];a*=1-.75*np.clip((.40-y)/.16,0,1)
im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)[...,::-1]).convert('RGB')
L=Image.open('tex/logo.png').resize((250,250),3);im.paste(L,(415,215),L)
F='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def line(t,y,c,w):
    s=300
    while ImageFont.truetype(F,s).getlength(t)>w:s-=2
    f=ImageFont.truetype(F,s);x=(1080-f.getlength(t))/2;sh=Image.new('RGBA',im.size);ImageDraw.Draw(sh).text((x,y+8),t,font=f,fill=(0,0,0,230),anchor='ls');sh=sh.filter(ImageFilter.GaussianBlur(14));im.paste(sh,(0,0),sh);ImageDraw.Draw(im).text((x,y),t,font=f,fill=c,anchor='ls')
line('ШЫРЫНДЫ',640,(255,190,26),900);line('БУРГЕР КЕРЕК ПЕ?',765,(255,246,232),900)
im.save(sys.argv[2],quality=93)

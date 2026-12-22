# Логотипті суреттен дәл контурға айналдырады (пішіні өзгермейді)
import sys,json
import numpy as np, potrace
from PIL import Image, ImageFilter
im=Image.open(sys.argv[1]).convert('RGB').crop((50,1080,1160,1550))
a=np.asarray(im).astype(float)
S=4
g=im.convert('L').resize((im.width*S,im.height*S),Image.LANCZOS)
G=np.asarray(g)
thr=95
m=G>thr
pl=potrace.Bitmap(~m).trace(turdsize=200,alphamax=1.0,opttolerance=0.4)
def rdp(P,e):
    # P — ашық сынық сызық; e пиксельден аз ауытқу ғана рұқсат
    keep=[0,len(P)-1];st=[(0,len(P)-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        v=P[b]-P[a];L=np.hypot(*v);q=P[a+1:b]-P[a]
        ds=np.abs(v[0]*q[:,1]-v[1]*q[:,0])/L if L>1e-9 else np.hypot(q[:,0],q[:,1])
        k=int(ds.argmax())
        if ds[k]>e: k+=a+1; keep.append(k); st+=[(a,k),(k,b)]
    return P[sorted(keep)]
d=[];polys=[]
for c in pl:
    p0=np.array([c.start_point.x,c.start_point.y])/S; P=[p0]
    for q in c.segments:
        e=np.array([q.end_point.x,q.end_point.y])/S
        if q.is_corner: P+=[np.array([q.c.x,q.c.y])/S,e]
        else:
            u,w=[np.array([z.x,z.y])/S for z in (q.c1,q.c2)]
            for t in np.linspace(0,1,13)[1:]: P.append((1-t)**3*p0+3*(1-t)**2*t*u+3*(1-t)*t*t*w+t**3*e)
        p0=e
    P=np.array(P); h=len(P)//2
    R=np.vstack([rdp(P[:h+1],.22)[:-1],rdp(P[h:],.22)[:-1]])
    out=[R[0]]
    for p in R[1:]:
        if np.hypot(*(p-out[-1]))>1.0: out.append(p)
    if np.hypot(*(out[-1]-out[0]))<1.0: out.pop()
    polys.append(np.array(out)); d.append('M'+'L'.join(f"{x:.2f} {y:.2f}" for x,y in out)+'Z')
# дәлдікті тексеру: контур мен түпнұсқа сурет сәйкестігі
from PIL import ImageDraw, ImageChops
acc=Image.new('1',(im.width*S,im.height*S))
for p in polys:
    q=Image.new('1',acc.size); ImageDraw.Draw(q).polygon([tuple(v*S) for v in p],fill=1); acc=ImageChops.logical_xor(acc,q)
A=np.asarray(acc); print('IoU',round((A&m).sum()/(A|m).sum(),5),[len(p) for p in polys])
json.dump({'w':im.width,'h':im.height,'d':''.join(d)},open('public/logo.json','w'))
# бет текстурасы: алтын түсті шеттен сыртқа созу
lum=a.max(2); ok=lum>170
c=a.copy(); c[~ok]=0
for _ in range(24):
    if ok.all():break
    acc=np.zeros_like(c);n=np.zeros(ok.shape)
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
        acc+=np.roll(c*ok[...,None],(dy,dx),(0,1)); n+=np.roll(ok,(dy,dx),(0,1))
    new=(~ok)&(n>0); c[new]=acc[new]/n[new][:,None]; ok|=new
c[~ok]=(224,178,90)
Image.fromarray(c.astype('uint8')).save('public/logo_face.png')
ys,xs=np.where(lum>120);print(im.size,xs.min(),xs.max(),ys.min(),ys.max(),len(pl))

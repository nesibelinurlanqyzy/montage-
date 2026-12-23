"""Композит: 720p рендер -> 1080x1920, грейд, дән, логотип, дыбыс. python3 comp.py <кадрлар> <шығыс.mp4> [сурет кадрлары: 0,50..]"""
import sys,subprocess,numpy as np,cv2
SRC,OUT=sys.argv[1:3];W,H=1080,1920;cv2.setNumThreads(2)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.hypot((xx-W/2)/W,(yy-H*.52)/H*1.15);VIG=(1-.42*ss(.36,.82,r))[...,None].astype(np.float32)
LS=640;L=cv2.imread('tex/logo.png',-1);L=cv2.resize(L,(LS,LS),interpolation=cv2.INTER_AREA).astype(np.float32)/255
CX,CY=W/2,455
g=np.random.default_rng(1);GR=[cv2.GaussianBlur(g.normal(size=(H+64,W+64)).astype(np.float32),(0,0),.8) for _ in range(4)]
def logo(im,f):
    a=float(ss(520,540,f))
    if a<=0:return im
    s=.86+.14*(1-(1-np.clip((f-520)/26,0,1))**3)+.012*np.clip((f-546)/54,0,1);d=np.hypot(xx-CX,yy-CY)
    im=im*(1-.45*a*np.exp(-(d/470)**2))[...,None];im+=(a*.30*np.exp(-(np.maximum(d-LS*s/2,0)/85)**1.1)*(1-.35*ss(548,585,f)))[...,None]*np.array([.03,.34,.80],np.float32)
    M=np.float32([[s,0,CX-s*LS/2],[0,s,CY-s*LS/2]]);q=cv2.warpAffine(L,M,(W,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_LINEAR);al=q[...,3:];c=q[...,:3]
    p=(f-524)/17*1.6-.3;u=((xx-CX)+(yy-CY)*.45)/LS+.5;c=np.minimum(1,c+.20*np.exp(-((u-p)/.07)**2)[...,None])
    return im*(1-al*a)+c*al*a
def frame(f):
    a=cv2.imread(f'{SRC}/{f:04d}.png').astype(np.float32)/255;a=cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4)
    b=cv2.GaussianBlur(a,(0,0),1.6);a=np.clip(a+.55*(a-b),0,1)
    if f<210: # от өзегі жасыл емес, жылы алтын болсын
        q=cv2.GaussianBlur(cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),4);q=cv2.resize(q,(W,H));w=(ss(.70,.92,q[...,1]/(q[...,2]+.02))*ss(.25,.45,q[...,1])).astype(np.float32)[...,None]
        t=a.copy();t[...,2]=np.maximum(a[...,2],a[...,1]*1.32);t[...,0]=np.minimum(a[...,0],a[...,1]*.42);a=np.clip(a*(1-w)+t*w,0,1)
    h=cv2.resize(np.maximum(cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA)-.62,0),None,fx=1,fy=1);h=cv2.resize(cv2.GaussianBlur(h,(0,0),11),(W,H));a=1-(1-a)*(1-np.clip(h*.42,0,1))
    a=a*VIG;a=a+.055*(a*a*(3-2*a)-a)*2
    if 206<=f<=213: a=a*(1-.55*np.exp(-((f-209.5)/1.6)**2))
    if f>=462: a=a*(1+.16*np.exp(-(f-462)/3.5))
    a=logo(np.clip(a,0,1),f);n=GR[f%4];o=(f*37%64,f*23%64);lu=a.mean(2);a=a+(n[o[0]:o[0]+H,o[1]:o[1]+W]*.012*(.35+1.3*np.sqrt(np.clip(lu*(1-lu),0,1))))[...,None]
    a*=float(ss(-1,7,f));return (np.clip(a,0,1)*255+.5).astype(np.uint8)
if len(sys.argv)>3:
    for f in map(int,sys.argv[3].split(',')):cv2.imwrite(f'{OUT}_{f:04d}.png',frame(f))
    sys.exit()
p=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -i sfx/mix.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset slow -crf 16 -maxrate 26M -bufsize 40M -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -frames:v 600 -t 20 -movflags +faststart {OUT}'.split(),stdin=subprocess.PIPE)
from multiprocessing import Pool
if __name__=='__main__':
    with Pool(3) as P:
        for q in P.imap(frame,range(600),4):p.stdin.write(q.tobytes())
    p.stdin.close();sys.exit(p.wait())

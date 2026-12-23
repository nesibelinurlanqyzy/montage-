"""Қызанақ пен салат жапырағының текстуралары (процедуралық, 2K)."""
import numpy as np,cv2
from scipy.ndimage import gaussian_filter as G
rng=np.random.default_rng(7);N=2048
def fbm(s0,o=5):
    a=np.zeros((N,N),np.float32)
    for i in range(o):
        k=max(2,int(N/(s0/2**i)));a+=cv2.resize(rng.standard_normal((k,k)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)/1.8**i
    return a/a.std()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,m:a+(np.asarray(b,np.float32)-a)*m[...,None]
g=(np.arange(N)+.5)/N*2-1;X,Y=np.meshgrid(g,g)
def tomato(seed):
    global rng;rng=np.random.default_rng(seed)
    q=ss(.97,.7,np.hypot(X,Y));wx,wy=fbm(500,3)*.02*q,fbm(500,3)*.02*q;x,y=X+wx,Y+wy;r=np.hypot(x,y);t=np.arctan2(y,x)
    n1,n2,n3=fbm(300),fbm(60,4),fbm(14,3)
    n=rng.integers(5,8);e=np.sort((np.arange(n)+rng.uniform(-.17,.17,n))/n*2*np.pi)-np.pi
    c=np.ones((N,N,3),np.float32)*np.array([190,40,24]);c*=(1+.05*n1+.045*n2+.03*n3)[...,None]
    streak=cv2.warpPolar(cv2.resize(rng.standard_normal((400,16)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC),(N,N),(N/2,N/2),N/2,cv2.WARP_INVERSE_MAP)
    c=mix(c,[226,92,58],np.clip(streak*.16+.04,0,.4)*ss(.98,.6,r))
    h=np.zeros((N,N),np.float32)+.5;gel=np.zeros((N,N),np.float32)
    for i in range(n):
        a0,a1=e[i],e[(i+1)%n];a1+=2*np.pi*(a1<a0);am=(a0+a1)/2;w=(a1-a0)/2
        d=np.abs((t-am+np.pi)%(2*np.pi)-np.pi);ri,ro=rng.uniform(.27,.36),rng.uniform(.80,.85)
        wall=(w-d)*r-.042-.012*n1  # қабырға
        rad=np.minimum(r-ri-.05*np.cos(d/w*1.5),ro-r-.07*(d/w)**3)
        k=.05;sd=-k*np.log(np.exp(-wall/k)+np.exp(-rad/k)+1e-9);gel=np.maximum(gel,ss(0,.022,sd))
    c=mix(c,[232,116,74],np.exp(-((gel-.35)/.28)**2)*.55)       # қуыс шеті ақшыл
    gc=np.array([158,30,8])*(1+.12*n1[...,None]+.08*n2[...,None]);c=c+(gc-c)*(ss(.4,1,gel)*.92)[...,None];h-=.36*gel
    core=ss(.30,.05,r+.03*n1);c=mix(c,[232,138,104],core*.75);c=mix(c,[246,196,160],core*np.clip(streak*.5,0,.6))
    # тұқымдар
    dg=cv2.distanceTransform((gel>.7).astype(np.uint8),cv2.DIST_L2,5);pts=[]
    ys,xs=np.where(dg>34)
    for j in rng.permutation(len(ys)):
        p=(xs[j],ys[j])
        if all((p[0]-q[0])**2+(p[1]-q[1])**2>104**2 for q in pts): pts.append(p)
        if len(pts)>52: break
    sd=np.zeros((N,N),np.float32);tn=np.ones((N,N),np.float32)
    for p in pts:
        a=np.degrees(np.arctan2(N/2-p[1],N/2-p[0]))+rng.normal(0,28);cv2.ellipse(sd,p,(int(rng.uniform(24,32)),int(rng.uniform(13,17))),a,0,360,1.,-1,cv2.LINE_AA)
    halo=G(sd,13);c=mix(c,[206,96,34],np.clip(halo*1.5,0,1)*.6*(gel>.3))
    s=G(sd,2.2);c=mix(c,[226,184,112],s*.88);inner=np.clip(G(sd,7)-.55,0,1)*2;c=mix(c,[196,140,74],inner*.45);h+=.26*G(sd,5)
    c=mix(c,[236,120,84],np.exp(-((r-.885-.008*n1)/.013)**2)*.35) # өткізгіш сақина
    c=mix(c,[176,16,10],ss(.955,.975,r));h+=.02*n2+.012*n3
    return c.clip(0,255),h
for i,s in enumerate((3,11)):
    c,h=tomato(s);cv2.imwrite(f'tex/tomato{i}.png',c[...,::-1]);cv2.imwrite(f'tex/tomato{i}_h.png',(G(h,1.5)*65535*.8).clip(0,65535).astype(np.uint16))
# --- салат: орталықтан тарайтын тармақталған жүйкелер
rng=np.random.default_rng(5);v=np.zeros((N,N),np.float32);fine=np.zeros((N,N),np.float32)
def grow(p,a,L,w,d):
    n=int(L/14);P=[p]
    for i in range(n):
        a+=rng.normal(0,.045);p=(p[0]+14*np.cos(a),p[1]+14*np.sin(a));P.append(p);ww=w*(1-.75*i/n)
        cv2.line(v if ww>2.2 else fine,tuple(int(q*16) for q in P[-2]),tuple(int(q*16) for q in P[-1]),1.,max(1,int(round(ww))),cv2.LINE_AA,4)
        if d and i>1 and rng.random()<(.085 if d>2 else .10): grow(p,a+rng.choice([-1,1])*rng.uniform(.45,.95),L*(1-i/n)*rng.uniform(.45,.8)+60,ww*.55,d-1)
for i in range(11): grow((N/2,N/2),i/11*2*np.pi+rng.normal(0,.12),N*.54,13,3)
r=np.hypot(X,Y);n1,n2,n3=fbm(400),fbm(70,4),fbm(16,3)
c=np.ones((N,N,3),np.float32)*np.array([116,172,50]);c=mix(c,[92,140,26],ss(.62,1.0,r+.05*n1));c=mix(c,[150,204,96],ss(.6,.1,r)*.8);c*=(1+.07*n1+.08*n2+.035*n3)[...,None]
V=np.clip(G(v,3.5)*1.1,0,1);F=np.clip(G(fine,1.6)*1.2,0,1);c=mix(c,[196,216,128],V*.62);c=mix(c,[150,192,78],F*.45);c=mix(c,[62,104,14],np.clip(G(v,16)*1.2-V,0,1)*.25)
cv2.imwrite('tex/lettuce.png',c.clip(0,255)[...,::-1])
cell=G(np.abs(fbm(46,2)),6);h=.45+.16*cell-.22*G(v,7)-.13*G(fine,4)+.012*n3
cv2.imwrite('tex/lettuce_h.png',(h*65535).clip(0,65535).astype(np.uint16))

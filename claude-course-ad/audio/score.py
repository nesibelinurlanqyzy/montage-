"""Original score + sound design, fully synthesised (no samples). 96 BPM: 5 s = 2 bars, so every scene cut is a downbeat."""
import numpy as np, sys
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;D=30.0;N=int(SR*D);BEAT=.625;rng=np.random.default_rng(5)
mus=np.zeros((N+SR*6,2));fx=np.zeros_like(mus);send=np.zeros_like(mus);kicks=[]
def t_(d):return np.arange(int(d*SR))/SR
def f_(m):return 440*2**((m-69)/12)
def lp(x,c,o=2):return sosfilt(butter(o,min(c,SR*.45),'low',fs=SR,output='sos'),x)
def hp(x,c,o=2):return sosfilt(butter(o,c,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def put(bus,x,at,g=1,pan=0,rv=0):
    i=int(at*SR);
    if i<0:x=x[-i:];i=0
    a=(pan+1)*np.pi/4;s=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.414*g if x.ndim==1 else x*g
    n=min(len(s),len(bus)-i);bus[i:i+n]+=s[:n]
    if rv:send[i:i+n]+=s[:n]*rv
def env(n,a,r):e=np.ones(n);a=max(1,int(a*SR));r=max(1,int(r*SR));e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2;e[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2;return e
# ---------- instruments
def pad(ms,d,bright):
    t=t_(d+1.2);o=np.zeros((len(t),2))
    for m in ms:
        for k,det in enumerate([-.09,-.03,.04,.10]):
            f=f_(m+det);ph=rng.uniform(0,6.28);w=sum(np.sin(2*np.pi*f*h*t+ph*h)/h**1.25*(1+.25*np.sin(.7*t+h)) for h in range(1,9) if f*h<9000);p=(k/3*2-1)*.8;o[:,0]+=w*(1-p*.6);o[:,1]+=w*(1+p*.6)
    o=np.stack([lp(o[:,c],bright) for c in(0,1)],1);return o*env(len(t),.55,1.3)[:,None]/len(ms)/4
def pluck(m,d=.9,b=1.):
    t=t_(d);f=f_(m);x=np.sin(2*np.pi*f*t+1.6*b*np.exp(-t*9)*np.sin(2*np.pi*f*2*t))*np.exp(-t*5.5)+.22*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*13);return x*env(len(t),.002,.05)
def bell(f,d=2.6,b=1.):
    t=t_(d);return sum(a*np.sin(2*np.pi*f*r*t+p)*np.exp(-t*k) for r,a,k,p in[(1,1,1.7,0),(2.0,.35,2.6,1),(2.76,.42*b,3.4,.4),(5.4,.22*b,6,2),(8.93,.10*b,10,.8)])*env(len(t),.001,.1)
def bass(m,d):
    t=t_(d);f=f_(m);x=np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t);return np.tanh(x*1.2)*env(len(t),.012,.09)
def kick():
    t=t_(.42);ph=2*np.pi*np.cumsum(46+95*np.exp(-t*34))/SR;return np.sin(ph)*np.exp(-t*8.5)+.12*hp(rng.normal(size=len(t)),2500)*np.exp(-t*210)
def hat(o=0):t=t_(.25 if o else .07);return hp(rng.normal(size=len(t)),8200,4)*np.exp(-t*(17 if o else 75))
def snap():t=t_(.3);n=rng.normal(size=len(t));return bp(n,1300,6500)*np.exp(-t*24)*.8+bp(n,500,1400)*np.exp(-t*38)*.4
# ---------- score: Am9-Fmaj9-Cmaj9-G6 colours in A minor / C major
CH=[([57,64,67,71,72],33),([53,60,64,67,69],29),([55,60,64,67,71],36),([55,59,62,64,69],31)]
prog=[0,1,2,3,0,1,2,3,1,3,1,2]
for b,c in enumerate(prog):
    T=b*2.5;ms,root=CH[c];put(mus,pad(ms,2.5,900+130*min(b,9)),T,.34,rv=.35)
    if b>=9 or 1<b<9:put(mus,pad([m+12 for m in ms[1:4]],2.5,2600),T,.10,rv=.4)
    if b!=9:
        for k,(o,l,g) in enumerate([(0,.95,1),(1.5,.4,.7),(2.5,.5,.8),(3.5,.35,.55)]):
            if b>=1 or k==0:put(mus,bass(root+(12 if root<31 else 0)-0,l*BEAT*1.3),T+o*BEAT,.30*g)
    arp=[ms[1],ms[3],ms[4]+0,ms[2]+12,ms[1]+12,ms[4],ms[3]+12,ms[2]+12]
    for s in range(16):
        if b==0 and s<6:continue
        if b==9 and s>9:continue
        n=arp[(s*3+b)%8]+12;v=(.6+.4*((s%4)==0))*(1 if b>=2 else .7);put(mus,pluck(n,.8,.6+.05*b),T+s*BEAT/4,.085*v,pan=.65*np.sin(s*1.9+b),rv=.5)
    if 2<=b<9 or b>=10.5:
        for s in range(4):
            if not(b==8 and s>1):k=T+s*BEAT;kicks.append(k);put(mus,kick(),k,.46)
        for s in(1,3):put(mus,snap(),T+s*BEAT,.13,rv=.3)
        for s in range(8):put(mus,hat(),T+(s+.0)*BEAT/2+(BEAT/4 if s%2 else 0)*.0,.045 if s%2 else .025,pan=.3)
        if b%2:put(mus,hat(1),T+3.5*BEAT,.05,pan=-.3)
# melody: sparse glassy motif
for at,m in[(5,76),(5.94,79),(6.56,83),(7.5,81),(8.75,79),(10,76),(10.94,79),(11.56,84),(12.5,83),(13.75,79),(15,81),(15.94,84),(16.56,88),(17.5,86),(18.75,83),(20,84),(21.25,83),(22.5,79),(27.5,84),(28.125,88),(28.75,91)]:put(mus,bell(f_(m),2.2,.5),at,.055,pan=.2*np.sin(at),rv=.8)
# sidechain
duck=np.ones(len(mus));tt=np.arange(len(mus))/SR
for k in kicks+[26.25]:
    i=int(k*SR);n=int(.3*SR);duck[i:i+n]=np.minimum(duck[i:i+n],1-.38*np.exp(-np.arange(n)/SR*11))
# ---------- sound design
def whoosh(d,lo,hi,peak=.6,g=1):
    t=t_(d);n=rng.normal(size=(len(t),2));o=np.zeros_like(n);K=22;c=np.geomspace(lo,hi,K);u=t/d;cur=np.interp(u,[0,peak,1],[0,K-1,K*.35])
    for i in range(K):
        w=np.exp(-((cur-i)/2.1)**2)
        for ch in(0,1):o[:,ch]+=bp(n[:,ch],c[i]*.82,min(c[i]*1.22,20000),1)*w
    e=np.where(u<peak,(u/peak)**2.2,((1-u)/(1-peak))**1.8);p=np.linspace(-.7,.7,len(t));return np.stack([o[:,0]*(1-p*.5),o[:,1]*(1+p*.5)],1)*e[:,None]*g
def W(at,d,lo,hi,g,peak=.6):x=whoosh(d,lo,hi,peak);put(fx,x/np.abs(x).max(),at-d*peak,g,rv=.25)   # 'at' = loudest moment
def click(f=2600):t=t_(.05);return 1.35*(np.sin(2*np.pi*f*t)*np.exp(-t*190)+.5*hp(rng.normal(size=len(t)),3500)*np.exp(-t*420)+.5*np.sin(2*np.pi*f*.42*t)*np.exp(-t*120))
def metal(f=900,d=1.4):t=t_(d);return sum(a*np.sin(2*np.pi*f*r*t+i)*np.exp(-t*k) for i,(r,a,k) in enumerate([(1,.6,5),(1.51,.5,6),(2.33,.45,7),(3.17,.35,9),(4.62,.3,12),(6.8,.18,18)]))*env(len(t),.002,.1)
def riser(d):t=t_(d);n=rng.normal(size=len(t));u=t/d;x=hp(n,1500)*u**3*.5;f=np.cumsum(220*2**(u*2))/SR;return x*.5+np.sin(2*np.pi*f)*u**2.5*.25+np.sin(2*np.pi*f*1.5)*u**3*.15
def boom(d=2.6,f0=95,f1=38):t=t_(d);ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*9))/SR;return np.tanh(1.7*np.sin(ph)*np.exp(-t*1.9))+.25*lp(rng.normal(size=len(t)),500)*np.exp(-t*9)
G=[f_(m) for m in(84,88,91,95,96,100)]
def chime(at,k,g):put(fx,bell(G[k%6],2.4,1.1),at,g,pan=.5*np.sin(at*3),rv=.9)
put(fx,boom(1.6,80,42),0,.34);W(.55,1.3,250,5200,.34);put(fx,metal(720),.12,.07,rv=.6);put(fx,click(1900),.45,.2);chime(.52,0,.10);chime(.68,2,.09);chime(.84,4,.08)
W(2.7,1.4,1500,9000,.10,.5);chime(2.7,5,.04);W(4.2,1.2,1500,9000,.09,.5)
W(5.05,1.3,250,6500,.36)
for j in range(4):W(5.75+j*.13,.5,700,5000,.10);put(fx,click(2300+j*220),5.98+j*.13,.13,pan=-.5+j*.33)
for a in(6.55,6.9):put(fx,click(3000),a,.11)
for j in range(7):put(fx,click(3400),7.2+j*.3125,.035,pan=.4)
W(9.75,1.2,250,6500,.33);chime(9.95,3,.08)
for j,a in enumerate((10.35,10.65,10.95,11.3,11.6)):W(a+.3,.6,500,3500,.10);t=t_(.16);put(fx,np.sin(2*np.pi*np.cumsum(150+90*np.exp(-t*40))/SR)*np.exp(-t*26),a+.75,.22);chime(a+.06,j,.055)
W(14.75,1.2,250,6500,.33)
for j in range(9):a=14.95+j*.17;W(a+.55,.45,900,6000,.07);put(fx,click(2100+120*(j%4)),a+.78,.17,pan=-.6+.15*j);put(fx,metal(1500+90*j,.4),a+.78,.022,rv=.4)
W(17.0,1.0,300,6000,.26);chime(17.4,4,.09);W(17.6,1.4,180,2600,.24);put(fx,metal(430,1.6),18.0,.085,rv=.6);put(fx,click(900),18.3,.2)
W(19.9,1.4,300,5000,.22);[chime(20.0+j*.156,j,.05) for j in range(5)]
r=riser(1.55);put(fx,r,23.2,.30,rv=.3);W(24.72,1.6,250,9000,.42,.85);put(fx,boom(2.0,88,44),24.75,.38);chime(24.78,0,.12);chime(24.82,2,.10);chime(24.9,4,.09)
for i in range(70):a=25.0+rng.random()*1.2;put(fx,bell(rng.choice(G)*rng.choice([1,2,1.5]),.5,.8),a,.010+.008*(a-25),pan=rng.uniform(-.9,.9),rv=.8)
put(fx,riser(.9)*1,25.35,.20);W(26.24,.8,250,8000,.30,.92)
put(fx,boom(3.0,105,36),26.25,.80);put(fx,metal(520,2.4),26.25,.12,rv=.8);[chime(26.25+j*.03,j,.10) for j in(0,2,4)]
W(26.5,.6,600,5000,.13);put(fx,click(1700),26.72,.22);put(fx,click(2500),26.9,.14);chime(27.0,3,.07)
# ---------- reverb + mix
ride=np.interp(np.arange(len(fx))/SR,[0,2,2.6,22.8,23.2,36],[1,1,1.55,1.55,1,1])[:,None];fx*=ride
t=t_(2.8);ir=np.stack([hp(lp(rng.normal(size=len(t)),6500),220) for _ in(0,1)],1)*(np.exp(-t*2.3)*np.minimum(1,t/.018))[:,None];ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(send[:,c],ir[:,c])[:len(mus)] for c in(0,1)],1)
mix=(mus*duck[:,None]*.95+fx+wet*.55*(.6+.4*duck[:,None]))[:N]
mix=np.stack([hp(mix[:,c],28) for c in(0,1)],1)
fade=np.ones(N);fade[:int(.01*SR)]=np.linspace(0,1,int(.01*SR));n=int(1.1*SR);fade[-n:]=np.cos(np.linspace(0,np.pi/2,n));mix*=fade[:,None]
mix/=np.percentile(np.abs(mix),99.95)/.8;mix=np.tanh(mix*1.05);mix*=.89/np.abs(mix).max()
wavfile.write(sys.argv[1],SR,(mix*32767).astype(np.int16))
if len(sys.argv)>2: # stems for checking
    for k,b in(('mus',mus),('fx',fx)):wavfile.write(sys.argv[2]+k+'.wav',SR,(np.clip(b[:N],-1,1)*32767).astype(np.int16))
for a in np.arange(0,30,2.5):s=mix[int(a*SR):int((a+2.5)*SR)];print(f'{a:5.1f}s rms {20*np.log10(np.sqrt((s**2).mean())+1e-9):6.1f} dB  music {20*np.log10(np.sqrt((mus[int(a*SR):int((a+2.5)*SR)]**2).mean())+1e-9):6.1f}  fx {20*np.log10(np.sqrt((fx[int(a*SR):int((a+2.5)*SR)]**2).mean())+1e-9):6.1f}')

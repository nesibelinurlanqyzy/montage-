"""Sound mix: 20.000 s, 48 kHz stereo -> sfx/mix.wav"""
import numpy as np
from scipy.io import wavfile as w
from scipy.signal import butter,sosfilt,sosfiltfilt
R=48000;N=20*R;t=np.arange(N)/R;g=np.random.default_rng(4);mix=np.zeros((N,2))
def load(n):
    a=w.read(f'sfx/{n}.wav')[1].astype(float)/32768;return a/np.abs(a).max()
def put(a,at,v=1):
    if a.ndim==1:a=np.stack([a,a],1)
    i=int(round(at*R));s=max(0,-i);i=max(0,i);a=a[s:s+N-i];mix[i:i+len(a)]+=a*v
def bp(x,lo,hi):return sosfiltfilt(butter(2,[lo,hi],'band',fs=R,output='sos'),x,axis=0)
def lp(x,f):return sosfiltfilt(butter(3,f,'low',fs=R,output='sos'),x,axis=0)
env=lambda xs,ys:np.interp(t,xs,ys)[:,None]
# music: kick grid moved so that a beat falls on 15.4 s
m=load('groove');mu=np.zeros((N,2));o=int(.107*R);mu[o:]=m[:N-o]
dark=lp(mu,420);k=env([0,3.6,4.2,6.7,7],[0,.0,.45,.6,1])
gap=env([14.72,14.8,15.36,15.4],[1,.10,.10,1]);swell=env([0,1.5,7,12,15.4,18.9,19.9,20],[.35,.55,.8,.85,.95,.9,0,0])
mix+=(dark*(1-k)+mu*k)*gap*swell*.55
# sizzle + crackle
s=load('sizzle2');s=np.clip(s/np.percentile(np.abs(s),99.7),-1.3,1.3);f=int(.6*R);r=np.linspace(0,1,f)[:,None]
s2=np.vstack([s[:-f],s[-f:]*(1-r)+s[:f]*r,s[f:]])[:N];sz=np.zeros((N,2));sz[:len(s2)]=s2
mix+=sz*env([0,.15,3.8,4.9,5.05,6,7,7.5,20],[0,1,.8,.6,1.15,.8,.6,0,0])*.30
# sear noise when cheese lands
n=bp(g.normal(size=(N,2)),2500,11000);mix+=n*env([4.9,5,5.5,7,7.3],[0,1,.45,.2,0])*.035
cr=np.zeros((N,2))
for x in g.uniform(0,7.1,95):
    L=int(g.uniform(.002,.012)*R);i=int(x*R);b=g.normal(size=L)*np.exp(-np.linspace(0,7,L));p=g.uniform(.3,.7);cr[i:i+L]+=b[:,None]*[p,1-p]*g.uniform(.2,1)**2
mix+=bp(cr,700,9000)*.55+lp(g.normal(size=(N,2)),110)*env([0,.3,6.6,7.3],[0,1,1,0])*.25
# whooshes
def whoosh(d,peak=.62,lo=250,hi=3800):
    L=int(d*R);x=np.linspace(0,1,L);e=np.where(x<peak,(x/peak)**2.4,((1-x)/(1-peak))**1.7);n=g.normal(size=L);out=np.zeros(L)
    cs=np.geomspace(lo,hi,9)
    for j,c in enumerate(cs):out+=bp(n,c*.75,c*1.3)*np.exp(-((e*8-j)/1.5)**2)
    out*=e;out/=np.abs(out).max();pan=.5+.35*np.sin(np.linspace(-1.4,1.4,L));return np.stack([out*np.sqrt(1-pan),out*np.sqrt(pan)],1)
put(whoosh(.9),3.45,.30);put(whoosh(1.0),6.42,.55);put(whoosh(1.1),11.45,.42);put(whoosh(.7),9.0,.2)
for x in(12.75,13.25,13.75,14.25,14.7):put(whoosh(.42,.7,350,2600),x-.3,.17)
put(whoosh(1.3,.45,300,5200),17.1,.26)
put(load('splash'),7.2,.5)
# riser, soft ingredient taps, impact
r0=t[:int(1.5*R)];rs=np.sin(2*np.pi*np.cumsum(70+130*(r0/1.5)**2)/R)*(r0/1.5)**2.5;put(rs*np.minimum(1,(1.5-r0)/.03),13.9,.16)
b=np.arange(int(2.2*R))/R;boom=np.sin(2*np.pi*np.cumsum(38+62*np.exp(-b*13))/R)*np.exp(-b*2.3)*np.minimum(1,b/.003);put(boom,15.4,.62)
im=load('impact');put(im,15.4-.03,.55)
mix=sosfilt(butter(2,28,'high',fs=R,output='sos'),mix,axis=0);mix*=env([0,.05,19.6,19.99,20],[0,1,1,0,0])
mix=np.tanh(mix*1.25)/1.25;mix*=.89/np.abs(mix).max()
w.write('sfx/mix.wav',R,(mix*32767).astype(np.int16));q=R//2
print(' '.join(f'{20*np.log10(np.sqrt(np.mean(mix[i:i+q]**2))+1e-9):.0f}' for i in range(0,N,q)))

# Synthesises every sound cue and mixes one loop-safe stereo WAV per slide.
import numpy as np, json, subprocess, sys, os
from scipy.signal import butter, sosfilt, sosfiltfilt
from scipy.io import wavfile
SR=48000; rg=np.random.default_rng(7)
T=lambda d: np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
noise=lambda d: rg.standard_normal(int(d*SR))
def sweep(x,f):  # time-varying state-variable bandpass
    lowv=band=0.; y=np.empty_like(x); g=2*np.sin(np.pi*np.minimum(f,SR/7)/SR)
    for i in range(len(x)):
        lowv+=g[i]*band; h=x[i]-lowv-.55*band; band+=g[i]*h; y[i]=band
    return y
def norm(x,p=1.): return x/(np.abs(x).max()+1e-9)*p
def verb(x,d=.9,w=.25):
    n=noise(d)*np.exp(-T(d)*6.5/d); n=lp(hp(n,250),6500); L=len(x)+len(n)-1; k=2**int(np.ceil(np.log2(L)))
    y=np.fft.irfft(np.fft.rfft(x,k)*np.fft.rfft(n,k),k)[:L]; return np.pad(x,(0,L-len(x)))+norm(y,np.abs(x).max()*w)
def whoosh(d,f0,f1,f2,pk):
    t=T(d)/d; f=np.where(t<pk,f0*(f1/f0)**(t/pk),f1*(f2/f1)**((t-pk)/(1-pk))); e=np.where(t<pk,(t/pk)**2.2,np.maximum(0,1-(t-pk)/(1-pk))**2.4)
    return norm(sweep(noise(d),f)*e)
def tone(d,f,dec): t=T(d); return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR)*np.exp(-t*dec)
def click():
    a=np.pad(hp(noise(.012),2500)*np.exp(-T(.012)*420),(0,int(.15*SR))); t=T(.05); b=tone(.05,2100,110)*.5+tone(.05,310,70)*.9; a[:len(b)]+=b
    o=int(.062*SR); r=hp(noise(.01),3200)*np.exp(-T(.01)*500)*.45; a[o:o+len(r)]+=r; return norm(a)
def pop(): t=T(.16); return norm(tone(.16,260+620*np.exp(-t*8)*(1-np.exp(-t*90)),26)*np.minimum(1,t*500))
def impact(big):
    d=1.5 if big else .6; t=T(d); x=tone(d,(38 if big else 62)+(150 if big else 110)*np.exp(-t*(20 if big else 30)),3.4 if big else 9)
    n=lp(noise(d),900 if big else 600)*np.exp(-t*(22 if big else 40))*.9; c=hp(noise(d),2000)*np.exp(-t*90)*.35
    x=np.tanh((x*1.3+n+c)*(1.6 if big else 1.1)); return norm(verb(x,1.4 if big else .5,.3 if big else .15))
def shimmer(fs,d=1.3,st=.045):
    x=np.zeros(int((d+st*len(fs))*SR))
    for i,f in enumerate(fs):
        s=tone(d,f,4.2)+.4*tone(d,f*2.756,8)+.15*tone(d,f*5.4,14); o=int(i*st*SR); x[o:o+len(s)]+=s*np.minimum(1,T(d)*300)
    return norm(verb(x,1.3,.4))
def riser():
    d=1.0; t=T(d); x=sweep(noise(d),300*(24**t))*t**2.5; y=np.sin(2*np.pi*np.cumsum(110*(4**t))/SR)*t**3*.35; return norm(x/np.abs(x).max()+y)
def key(i): 
    r=np.random.default_rng(i); d=.09;t=T(d); x=hp(r.standard_normal(len(t)),1400)*np.exp(-t*260)+tone(d,190+r.uniform(-25,25),60)*.8+tone(d,1500+r.uniform(-200,200),130)*.35; return norm(x)
def typing():
    x=np.zeros(int(1.6*SR))
    for i in range(20): o=int(i*1.35/20*SR); k=key(i)*(.7+.3*rg.random()); x[o:o+len(k)]+=k
    return norm(x)
def card():
    a=whoosh(.22,600,3200,900,.6)*.6; b=pop()*.5; o=int(.17*SR); x=np.zeros(o+len(b)+2000); x[:len(a)]+=a; c=click(); x[o:o+len(b)]+=b; m=min(len(c),len(x)-o); x[o:o+m]+=c[:m]*.7; return norm(x)
def portal():
    d=1.6;t=T(d); x=sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*(3+f/90)*t)) for f in (55,82.5,110,165))*np.sin(np.pi*t/d)**1.2; return norm(x/4+whoosh(d,200,1500,300,.5)*.7)
B={'whoosh_big':lambda:norm(whoosh(.75,120,2200,260,.42)+.5*lp(whoosh(.75,60,300,70,.45),400)),'whoosh':lambda:whoosh(.42,350,3000,700,.5),'swipe':lambda:whoosh(.3,700,3800,1500,.45),'click':click,'pop':pop,'impact_soft':lambda:impact(0),'impact_big':lambda:impact(1),
 'riser':riser,'shimmer':lambda:shimmer([1319,1568,1976,2637,3136]),'cash':lambda:shimmer([1047,1319,1568,2093],1.1,.07),'type':typing,'key':lambda:key(3),'card':card,'portal':portal}
LV={'whoosh_big':.5,'whoosh':.42,'swipe':.5,'click':.62,'pop':.5,'impact_soft':.75,'impact_big':.95,'riser':.45,'shimmer':.2,'cash':.3,'type':.35,'key':.5,'card':.5,'portal':.35}
C={k:f() for k,f in B.items()}
S=json.loads(subprocess.check_output(['node','-e',"import('./src/cues.js').then(m=>console.log(JSON.stringify(m.SLIDES)))"]))
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
for n,s in S.items():
    N=int(round(s['dur']*SR)); M=np.zeros((N,2)); t=np.arange(N)/SR; q=lambda f: round(f*s['dur'])/s['dur']  # whole cycles: bed loops with no seam
    for f,a in ((55,.5),(82.4,.35),(110,.3),(164.8,.16),(220,.08)):
        for c in (0,1): M[:,c]+=.022*a*np.sin(2*np.pi*q(f)*t+c*1.1+f)*(1+.35*np.sin(2*np.pi*(2/s['dur'])*t+f))
    for i,q0 in enumerate(s['cues']):
        a,k,g=q0[:3]; p=q0[3] if len(q0)>3 else 0
        x=key(i) if k=='key' else C[k]
        if k=='pop': x=np.interp(np.arange(0,len(x)-1,2**((i%5)*2/12)),np.arange(len(x)),x)
        # whooshes and risers peak on the action; hits start on it
        o=int(a*SR); idx=(o+np.arange(len(x)))%N; th=(p*.8+1)*np.pi/4
        np.add.at(M,(idx,0),x*g*LV[k]*np.cos(th)*1.35); np.add.at(M,(idx,1),x*g*LV[k]*np.sin(th)*1.35)
    M=np.tanh(M*1.15); M*=.84/np.abs(M).max(); wavfile.write(f'{out}/{n}.wav',SR,(M*32767).astype(np.int16)); print(n,s['dur'],'peak',np.abs(M).max().round(2),'rms dB',round(20*np.log10(np.sqrt((M**2).mean())),1))

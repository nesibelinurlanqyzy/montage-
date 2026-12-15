import numpy as np, subprocess, wave, sys
SR=48000; DUR=46.10; N=int(SR*DUR)
rng=np.random.default_rng(7)
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
voice=load(sys.argv[1]); vo=np.zeros(N); vo[:min(N,len(voice))]=voice[:N]
t=np.arange(N)/SR
L=np.zeros(N); Rr=np.zeros(N)  # stereo buses
def add(sig,at,gain=1.0,pan=0.0):
    i=int(at*SR); 
    if i>=N: return
    s=sig[:N-i]*gain; L[i:i+len(s)]+=s*np.sqrt((1-pan)/2)*1.414; Rr[i:i+len(s)]+=s*np.sqrt((1+pan)/2)*1.414
def env(n,a,d,shape=3.0):
    e=np.ones(n); ai=max(1,int(a*SR)); e[:ai]=np.linspace(0,1,ai)
    tt=np.arange(n)/SR; e*=np.exp(-np.maximum(0,tt-a)*shape/max(d,1e-3)); return e
def tone(f,d,a=0.005,dec=None,harm=(1,),wave='sin'):
    n=int(d*SR); tt=np.arange(n)/SR; s=np.zeros(n)
    for k,h in enumerate(harm): s+=h*np.sin(2*np.pi*f*(k+1)*tt)
    return s*env(n,a,dec or d)
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); acc=0.0
    # vectorized one-pole via lfilter-like loop in chunks
    from scipy.signal import lfilter
    return lfilter([1-a],[1,-a],x)
def hp(x,fc): return x-lp(x,fc)
def noise(d): return rng.standard_normal(int(d*SR))
def sweep(f0,f1,d,curve=1.0):
    n=int(d*SR); k=(np.arange(n)/n)**curve; f=f0*(f1/f0)**k; ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)
def reverb(x,dec=2.0,mix=0.3):
    from scipy.signal import fftconvolve
    n=int(dec*SR); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/dec); ir=lp(ir,6000); ir/=np.sqrt((ir**2).sum())
    return x*(1-mix)+fftconvolve(x,ir)[:len(x)]*mix
# ---------- SFX ----------
def S(*xs):
    n=max(len(x) for x in xs); o=np.zeros(n)
    for x in xs: o[:len(x)]+=x
    return o
def whoosh(d=1.0,up=True):
    n=noise(d); from scipy.signal import lfilter
    k=np.linspace(0,1,len(n)); e=np.sin(np.pi*k)**2
    out=np.zeros(len(n)); 
    for j,(fc) in enumerate(np.geomspace(300,4000,6) if up else np.geomspace(4000,300,6)):
        seg=slice(j*len(n)//6,(j+1)*len(n)//6)
    fcs=np.geomspace(250,5000,len(n)) if up else np.geomspace(5000,250,len(n))
    y=np.zeros(len(n)); acc=0.0
    a=np.exp(-2*np.pi*fcs/SR); 
    # time-varying one-pole lowpass
    for i in range(0,len(n),256):
        aa=a[i]; from scipy.signal import lfilter as lf
        y[i:i+256],_=lf([1-aa],[1,-aa],n[i:i+256],zi=[acc*aa]) ; acc=y[min(i+255,len(n)-1)]
    return y*e*0.6
def boom(d=2.5): return S((sweep(90,28,d,0.5)*env(int(d*SR),0.005,d,4))*0.9, lp(noise(0.3),400)*env(int(0.3*SR),0.002,0.3,6)*0.6)
def powerdown(d=1.6): s=sweep(420,35,d,0.6); s=np.sign(s)*np.abs(s)**0.6; return lp(s,1800)*env(int(d*SR),0.01,d,2.0)*0.35
def crackle(d=0.25): n=noise(d); m=(rng.random(len(n))<0.02); return hp(n*m,2000)*0.8
def glitch(d=0.35):
    n=int(d*SR); out=np.zeros(n); i=0
    while i<n:
        L_=int(rng.uniform(0.01,0.04)*SR); f=rng.choice([220,440,880,1760,3520])
        seg=np.sign(np.sin(2*np.pi*f*np.arange(L_)/SR))*0.3 if rng.random()<0.6 else noise(L_/SR)*0.3
        out[i:i+L_]=seg[:n-i]; i+=L_+int(rng.uniform(0,0.02)*SR)
    return hp(out,300)*env(n,0.002,d,1.5)
def beep_err(): return np.concatenate([tone(880,0.09,harm=(1,0.3,0.15)),np.zeros(int(0.04*SR)),tone(660,0.14,harm=(1,0.3,0.15))])*0.32
def ping(f=1318): return tone(f,0.6,0.002,0.5,harm=(1,0.2,0.1))*0.25
def tick(): return hp(noise(0.012),3000)*env(int(0.012*SR),0.0005,0.012,5)*0.35
def thud(): return S(tone(55,0.7,0.002,0.5)*1.0, hp(noise(0.05),1500)*env(int(0.05*SR),0.001,0.05,5)*0.4)*0.8
def chime(f=1046): return sum(tone(f*m,1.8,0.002,1.6,harm=(1,0.15))*g for m,g in [(1,1),(1.5,0.5),(2.0,0.35)])*0.14
def ching(): return S(sum(tone(f,1.2,0.001,0.9,harm=(1,0.4)) for f in [2093,2637,3136])*0.12, hp(noise(0.05),3000)*env(int(0.05*SR),0.001,0.05,4)*0.4)
def coin(): return sum(tone(f,0.4,0.001,0.3)*0.1 for f in rng.uniform(3000,6000,3))
def rustle(d=0.5): return hp(noise(d),2500)*env(int(d*SR),0.05,d,2)*0.12*(0.5+0.5*np.abs(np.sin(np.arange(int(d*SR))/SR*40)))
def key(): return hp(noise(0.02),1800)*env(int(0.02*SR),0.0005,0.02,6)*0.18
def bounce(): return S(tone(110,0.25,0.001,0.2)*0.5, lp(noise(0.03),800)*0.3*env(int(0.03*SR),0.001,0.03,5))
def bird():
    d=0.12; s=sweep(rng.uniform(3000,4200),rng.uniform(4500,6000),d,1)*env(int(d*SR),0.005,d,3); return s*0.06
def riser(d=1.2): n=hp(noise(d),1500); k=np.linspace(0,1,len(n)); return (n*k**2*0.25 + sweep(200,1200,d)*k**2*0.12)
def hit(): return S(boom(1.2)*0.7, hp(noise(0.4),2000)*env(int(0.4*SR),0.001,0.4,4)*0.25)
def pop(): return sweep(300,900,0.08)*env(int(0.08*SR),0.002,0.08,4)*0.3
# ---------- MUSIC ----------
def note(f): return 440*2**((f-69)/12)
def pad(freqs,d,bright=0.3,lfo=0.2):
    n=int(d*SR); tt=np.arange(n)/SR; s=np.zeros(n)
    for f in freqs:
        for det in (-0.12,0.0,0.11):
            ff=f*2**(det/12); s+=np.sin(2*np.pi*ff*tt+rng.uniform(0,6))+bright*np.sin(4*np.pi*ff*tt)*0.5
    s/=len(freqs)*3; a=min(1.5,d/3); e=np.minimum(1,np.minimum(tt/a,(d-tt)/a)); return s*e*(1+0.15*np.sin(2*np.pi*lfo*tt))
def piano(f,d=2.5): return tone(f,d,0.003,d*0.8,harm=(1,0.45,0.22,0.12,0.06))*0.22
mus=np.zeros(N)
# cold drone 0..26.6 (D minor), pulse from 5.45
mus[:int(27.2*SR)]+=pad([note(38),note(45),note(50),note(53)],27.2,0.1,0.07)[:int(27.2*SR)]*0.55
dr=lp(noise(27.2),300)*0.15; mus[:len(dr)]+=dr*np.minimum(1,np.arange(len(dr))/SR/2)*np.minimum(1,(27.2-np.arange(len(dr))/SR)/1.5)
bpm=100; beat=60/bpm; tt=5.45
while tt<26.3:
    s=tone(48,0.35,0.002,0.3)*0.55; i=int(tt*SR); mus[i:i+len(s[:N-i])]+=s[:N-i]; tt+=beat
# arp (cold) 10.45..26.4
seq=[note(62),note(65),note(69),note(72),note(69),note(65)]; tt=10.45; k=0
while tt<26.3:
    s=tone(seq[k%6],0.3,0.003,0.25,harm=(1,0.3))*0.07; i=int(tt*SR); mus[i:i+len(s[:N-i])]+=s[:N-i]; tt+=beat/2; k+=1
# warm part 26.4..46 : D - Bm - G - A
prog=[[50,54,57,62],[47,50,54,59],[43,47,50,55],[45,49,52,57]]; cl=60/80*4; tt=26.42; k=0
while tt<46.1:
    ch=prog[k%4]; d=min(cl+1.2,46.1-tt); p=pad([note(c) for c in ch],d,0.25,0.15)*0.5; i=int(tt*SR); mus[i:i+len(p[:N-i])]+=p[:N-i]
    for j,o in enumerate([0,0.75,1.5,2.25]):
        if tt+o<45.6: s=piano(note(ch[(j+1)%4]+12)); i=int((tt+o)*SR); mus[i:i+len(s[:N-i])]+=s[:N-i]
    s=tone(note(ch[0]-12),cl,0.01,cl,harm=(1,0.2))*0.3; i=int(tt*SR); mus[i:i+len(s[:N-i])]+=s[:N-i]
    tt+=cl; k+=1
mus=reverb(mus,2.5,0.3)
# crossfade swell at 26.42
mus*= np.clip((46.1-t)/1.2,0,1)
# sidechain duck from voice envelope
from scipy.ndimage import maximum_filter1d
ve=np.abs(vo); ve=maximum_filter1d(ve,int(0.05*SR)); ve=lp(ve,6); duck=1-0.45*np.clip(ve/0.15,0,1)
vrms=np.sqrt(np.mean(vo[vo!=0]**2)); mrms=np.sqrt(np.mean(mus**2))
mus*= (vrms*10**(-21/20))/mrms   # music ~17 dB under voice
mus*=duck
# ---------- place SFX ----------
add(boom(3),0.0,0.35); add(whoosh(1.4,True),0.0,0.45)
for k,a in enumerate(np.linspace(3.7,5.2,8)): add(crackle(0.2),a,0.22,rng.uniform(-.6,.6))
add(powerdown(1.8),3.8,0.45)
for tr,kind in [(5.45,'g'),(10.45,'w'),(16.08,'g'),(22.62,'w'),(33.0,'c')]:
    if kind=='g': add(glitch(0.4),tr-0.2,0.5)
    elif kind=='w': add(whoosh(0.8,True),tr-0.5,0.45,0.2)
    else: add(chime(784),tr-0.1,0.9)
add(riser(1.4),25.1,0.35); add(chime(587),26.4,1.0); add(whoosh(1.2,False),26.0,0.4)
for s_ in [5.5,10.46,16.1,22.64,26.44]: add(thud(),s_,0.5); add(tick(),s_+0.05,1.0)
tt=5.6
while tt<26.3: add(tick(),tt,0.35); tt+=0.5
for a in [7.0,7.9,8.7,9.25]: add(beep_err(),a,0.5,rng.uniform(-.4,.4))
add(ping(),7.6,0.7); 
for a in np.arange(8.6,9.6,0.12): add(tick(),a,0.25)
add(beep_err(),12.45,0.9,0.3); add(beep_err(),12.72,0.8,-0.3)
crowd=lp(noise(5.6),900)*0.05*(1+0.3*np.sin(np.arange(int(5.6*SR))/SR*3)); add(crowd*np.minimum(1,np.minimum(np.arange(len(crowd))/SR/0.5,(5.6-np.arange(len(crowd))/SR)/0.5)),10.45,1.0)
for i in range(14): add(bounce()*0.15,13.0+i*0.24,0.6,rng.uniform(-.5,.5))  # footsteps
for a in np.arange(16.2,18.6,0.07): add(key(),a+rng.uniform(0,0.03),0.8*(1-(a-16.2)/2.6),rng.uniform(-.5,.5))
for a in [17.0,17.4,17.9,18.3,18.8]: add(ping(523),a,0.5,rng.uniform(-.6,.6))
for a in np.arange(20.4,22.5,0.45): add(tone(980,0.18,0.003,0.15,harm=(1,0.5))*0.1,a,1.0)
fan=lp(noise(6.5),500)*0.03; add(fan*np.linspace(1,0.2,len(fan)),16.08,1.0)
add(ching(),24.3,1.0); add(rustle(0.6),23.4,1.0,-0.3); add(rustle(0.5),24.9,1.0,0.3)
for i in range(6): add(coin(),25.0+i*0.07,1.0,rng.uniform(-.4,.4))
for k in range(8): add(bounce(),26.42+k/0.9,0.5,0.3)
for a in rng.uniform(27,33,14): add(bird(),a,1.0,rng.uniform(-.8,.8))
for i,a in enumerate([38.15,38.65,39.15,39.65,40.15,40.65]): add(hit()*0.5,a,0.5); add(whoosh(0.3,True),a-0.15,0.4)
add(riser(1.0),40.15,0.7); add(hit(),41.15,0.55)
for a in [41.18,42.18,42.68,43.5]: add(pop(),a,0.8)
add(chime(1318),44.15,0.6); add(whoosh(0.6,True),44.0,0.3)
sfx=np.stack([L,Rr]); sfx=np.stack([reverb(sfx[0],1.4,0.18),reverb(sfx[1],1.4,0.18)])
vpk=np.max(np.abs(vo)); spk=np.max(np.abs(sfx)); sfx*=0.33*vpk/spk
sfx*=np.stack([duck,duck])**0.6
mix=np.stack([vo+mus+sfx[0], vo+mus+sfx[1]])
import tempfile,re
def lufs(x):
    tmp='/tmp/claude-0/s/330455988224/scratchpad/_l.wav'; o=(np.clip(x.T,-1,1)*32767).astype(np.int16)
    with wave.open(tmp,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(o.tobytes())
    r=subprocess.run(['ffmpeg','-nostats','-i',tmp,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
mix*=0.5/np.max(np.abs(mix)); Lm=lufs(mix); print('pre LUFS',Lm); mix*=10**((-14.5-Lm)/20)
pk=np.max(np.abs(mix))
mix=np.where(np.abs(mix)>0.7, np.sign(mix)*(0.7+0.27*np.tanh((np.abs(mix)-0.7)/0.27)), mix)
out=(np.clip(mix.T,-1,1)*32767).astype(np.int16)
with wave.open(sys.argv[2],'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('ok peak',pk,'music rms db',20*np.log10(np.sqrt(np.mean(mus**2))/vrms))

# report voice-vs-bed ratio per sentence
bed=(mix[0]+mix[1])/2; vv=vo*(mix.max()/1)  # placeholder

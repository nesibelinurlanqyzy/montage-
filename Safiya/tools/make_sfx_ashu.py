#!/usr/bin/env python3
"""«Ашу» SFX: діріл, хабарлама, перне, STOP, жарықшақ (синтез)."""
import numpy as np, wave
from scipy.signal import butter, lfilter
SR=44100; r=np.random.default_rng(11)
def save(n,x):
    x=x/(np.abs(x).max()+1e-9)*.9; f=min(len(x)//4,300); x[-f:]*=np.linspace(1,0,f)
    with wave.open(f'public/sfx/{n}.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes())
def bp(x,lo,hi,o=2): b,a=butter(o,[lo/(SR/2),hi/(SR/2)],'band'); return lfilter(b,a,x)
T=lambda d:np.arange(int(d*SR))/SR
t=T(.7); g=((t%.36)<.26).astype(float); g=lfilter([.02],[1,-.98],g); save('buzz',bp(np.sign(np.sin(2*np.pi*165*t))+.3*r.normal(0,1,len(t)),120,900)*g)
t=T(.9); x=np.sin(2*np.pi*988*t)*np.exp(-t*9); d=int(.13*SR); x[d:]+=np.sin(2*np.pi*1319*t[:-d])*np.exp(-t[:-d]*7); save('notif',x)
for n,f in (('key',2300),('key2',1900)):
    t=T(.06); save(n,bp(r.normal(0,1,len(t)),f*.6,f*1.7)*np.exp(-t*120)+.35*np.sin(2*np.pi*240*t)*np.exp(-t*90))
t=T(.75); x=sum(np.sin(2*np.pi*f*t) for f in (196,247,294))*np.exp(-t*5)+1.6*np.sin(2*np.pi*(70*t+18*(1-np.exp(-t*18))/18*6))*np.exp(-t*9); save('stop',x)
t=T(1.6); save('rumble',(bp(r.normal(0,1,len(t)),50,190)+.4*np.sin(2*np.pi*58*t))*np.sin(np.pi*np.clip(t/1.6,0,1))**.7)
t=T(.5); x=np.zeros(len(t))
for s,a in ((0,1),(.03,.7),(.055,.9),(.1,.4),(.15,.3)):
    q=T(.09); p=int(s*SR); x[p:p+len(q)]+=a*bp(r.normal(0,1,len(q)),1400,7000)*np.exp(-q*70)
save('crack',x)
t=T(1.1); f=620*np.exp(-t*1.1); save('down',np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/1.1)**1.2)
t=T(.4); f=500+1500*(t/.4)**1.5; save('sent',np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.4)*.6+.4*bp(r.normal(0,1,len(t)),900,4500)*np.sin(np.pi*t/.4))

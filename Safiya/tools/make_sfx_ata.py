#!/usr/bin/env python3
"""«Ата-ана» SFX: қоңырау әуені мен шай құю (синтез)."""
import numpy as np, wave
from scipy.signal import butter, lfilter
SR=44100; r=np.random.default_rng(5)
def save(n,x):
    x=x/np.abs(x).max()*.9; x[-300:]*=np.linspace(1,0,300)
    with wave.open(f'public/sfx/{n}.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes())
x=np.zeros(int(2.4*SR))
for k,f in enumerate((784,988,1175,988,784,988,1175,1319)*2):
    t=np.arange(int(.45*SR))/SR; p=int(k*.145*SR); e=min(len(x)-p,len(t))
    if e>0: x[p:p+e]+=((np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*f*4*t)*np.exp(-t*30))*np.exp(-t*11))[:e]
save('ring',x)
t=np.arange(int(1.3*SR))/SR; b,a=butter(2,[500/(SR/2),2600/(SR/2)],'band')
save('pour',(lfilter(b,a,r.normal(0,1,len(t)))+.25*np.sin(2*np.pi*(420+260*t)*t)*(r.random(len(t))>.4))*np.sin(np.pi*t/1.3)**.5)

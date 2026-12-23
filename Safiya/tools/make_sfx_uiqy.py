#!/usr/bin/env python3
"""«Ұйқы сүннеттері» SFX: түн, мата, шам, үрлеу, су (синтез)."""
import numpy as np, wave
from scipy.signal import butter, lfilter
SR=44100; r=np.random.default_rng(5)
def save(n,x):
    x=x/(np.abs(x).max()+1e-9)*.9
    with wave.open(f'public/sfx/{n}.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes())
def bp(x,lo,hi,o=2): b,a=butter(o,[lo/(SR/2),hi/(SR/2)],'band'); return lfilter(b,a,x)
T=lambda d:np.arange(int(d*SR))/SR
t=T(14); x=bp(r.normal(0,1,len(t)),150,600)*.05                    # түнгі ауа + шегіртке
for f,ph,g in [(4300,.0,.05),(4750,.37,.03)]:
    gate=((t+ph)%1.15<.42)*(.5+.5*np.sin(2*np.pi*27*t)); gate=lfilter([.01],[1,-.99],gate); x+=np.sin(2*np.pi*f*t)*gate*g
f=int(.5*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); save('night',x)
t=T(.55); save('cloth',bp(r.normal(0,1,len(t)),250,3200)*np.sin(np.pi*np.clip(t/.55,0,1))**1.6*(.7+.3*np.sin(2*np.pi*9*t)))
t=T(.12); c=bp(r.normal(0,1,len(t)),1800,6000)*np.exp(-t*160); c[int(.045*SR):]+=.6*c[:len(c)-int(.045*SR)]; save('click',c)
t=T(.7); save('puff',bp(r.normal(0,1,len(t)),500,2600,1)*np.sin(np.pi*t/.7)**2)
t=T(5); w=bp(r.normal(0,1,len(t)),700,5200)*(.55+.12*np.sin(2*np.pi*3.1*t))
for s in r.uniform(0,4.8,70):
    tt=T(.07); fr=r.uniform(700,1900)*(1+tt*5); p=int(s*SR); w[p:p+len(tt)]+=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt*55)*r.uniform(.3,.9)
f=int(.25*SR); w[:f]*=np.linspace(0,1,f); w[-f:]*=np.linspace(1,0,f); save('tap',w)

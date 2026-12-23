"""Синтезделген дыбыс эффектілері (музыка, дауыс жоқ). python3 sfx.py out.wav"""
import json,subprocess,sys,os
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;H=os.path.dirname(os.path.abspath(__file__))
D=json.loads(subprocess.check_output(['node','-e','const d=require("./data.js");console.log(JSON.stringify(d))'],cwd=H))
SC,IN,OUT=D['SC'],D['INTRO'],D['OUTRO'];T=IN+OUT+sum(s['dur'] for s in SC)
R=np.random.default_rng(7);mix=np.zeros((int(T*SR)+SR,2))
t_=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b):return sosfilt(butter(2,[a,min(b,22000)],'band',fs=SR,output='sos'),x)
def put(t,x,g=1,pan=0):
    i=int(t*SR);x=x[:max(0,len(mix)-i)];mix[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);mix[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
def nrm(x):return x/(abs(x).max()+1e-9)
def fade(x,a=.004,r=.02):
    n=int(a*SR);m=int(r*SR);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def noise(d,a,b,pk=.4,p=2):
    t=t_(d)/d;e=np.where(t<pk,(t/pk)**p,((1-t)/(1-pk))**p);return nrm(bp(R.normal(size=len(t)),a,b)*e)
def whoosh(d,f0,f1):  # жиілігі жылжитын лебіз
    n=int(d*SR);x=R.normal(size=n);k=10;o=np.zeros(n);t=np.linspace(0,1,n)
    for i in range(k):
        c=f0*(f1/f0)**(i/(k-1));w=np.exp(-((t-i/(k-1))/.13)**2);o+=bp(x,c*.7,c*1.4)*w
    return nrm(o*np.sin(np.pi*t)**1.3)
def tone(f,d,dec,part=((1,1),(2.76,.35),(5.4,.12))):
    t=t_(d);return fade(nrm(sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*dec*m**.6) for m,a in part)))
def wood(f=420,d=.14):
    t=t_(d);return fade(nrm(np.sin(2*np.pi*f*t*(1+.1*np.exp(-t*80)))*np.exp(-t*42)+.35*bp(R.normal(size=len(t)),800,3500)*np.exp(-t*130)))
def drop(f=620,d=.3):
    t=t_(d);fr=f*(1+1.3*(t/d)**.7);return fade(nrm(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*15)))
def thud(d=.55):
    t=t_(d);fr=48+75*np.exp(-t*24);return fade(nrm(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*8)+.25*bp(R.normal(size=len(t)),90,500)*np.exp(-t*22)))
def grains(d,n,a,b,dec=220):
    o=np.zeros(int((d+.1)*SR))
    for _ in range(n):
        i=int(R.beta(1.6,1.8)*d*SR);g=bp(R.normal(size=int(.035*SR)),a,b)*np.exp(-t_(.035)*dec);o[i:i+len(g)]+=g*R.uniform(.3,1)
    return nrm(o)
def creak(d,f0,f1):
    n=int(d*SR);t=np.linspace(0,1,n);fr=f0+(f1-f0)*t+8*np.sin(t*23);ph=np.cumsum(fr)/SR;x=(np.diff(np.floor(ph),prepend=0)>0)*1.;return nrm(bp(x,350,2600)*np.sin(np.pi*t))
def bubbles(d,n):
    o=np.zeros(int((d+.3)*SR))
    for _ in range(n):
        i=int(R.uniform(0,d)*SR);g=drop(R.uniform(350,950),.12);o[i:i+len(g)]+=g*R.uniform(.2,1)
    return nrm(o)
PEN=[1046.5,1174.7,1318.5,1568,1760,2093,2349,2637]
def spark(t,n,dt,g=.09,seq=None):
    for i in range(n):put(t+i*dt,tone((seq or PEN)[i%8],.9,7,((1,1),(3,.12))),g*(1-.3*i/n),(-1)**i*.35)

def crickets(d):
    t=t_(d);e=np.clip(np.sin(2*np.pi*14*t),0,1)**2*np.clip(np.sin(2*np.pi*.9*t+1),0,1)**.6
    return fade(nrm(np.sin(2*np.pi*4300*t)*e+.6*np.sin(2*np.pi*4720*t)*np.roll(e,int(.31*SR))),.4,.6)
def breeze(d):
    t=t_(d);return fade(nrm(bp(R.normal(size=len(t)),180,900)*(.55+.45*np.sin(2*np.pi*t/3.1))),.6,.8)
def bird(t0,g=.05,f=2700,pan=.3):
    for f1,dl in [(f,0),(f*1.18,.14),(f*1.05,.27)]:
        t=t_(.1);put(t0+dl,np.sin(2*np.pi*np.cumsum(f1+600*np.sin(np.pi*t/.1))/SR)*np.sin(np.pi*t/.1)**2,g,pan)
def paper(d,g0=1):  # парақ сыбдыры
    n=int(d*SR);t=np.linspace(0,1,n);x=bp(R.normal(size=n),1600,9000)*np.sin(np.pi*t)**1.4*(.55+.45*np.abs(np.sin(t*31+3*np.sin(t*9))))
    return nrm(x+.5*np.pad(grains(d*.9,int(60*d),2500,9000),(0,n))[:n]*abs(x).max())
def tick(f=2300):return wood(f,.045)
# --- бүкіл видео бойы үзілмейтін нәзік табиғат фоны
PRE=.4
put(0,breeze(T),.05);put(0,nrm(bp(R.normal(size=int(T*SR)),500,2400)*(.6+.4*np.sin(2*np.pi*t_(T)/5.3))),.012)
# --- бастапқы
put(0,crickets(IN),.028);put(0,breeze(IN),.07)
put(.05,whoosh(.8,250,900),.16);put(.3,tone(659.3,1.6,3),.08)
for i in range(7):put(1.05+i*.2,tone(PEN[i],1.1,5.5,((1,1),(3,.1))),.085,(i-3)*.13)
put(IN-.62,whoosh(.75,300,1700),.26)
g0=IN
for i,s in enumerate(SC):
    r0=g0;g0=g0-PRE;tB=g0+s['tB'];k=i+1
    B=lambda p:tB+p*2.3
    a=lambda p:g0+p*1.15
    put(g0+.12,tone(PEN[i],1.2,5,((1,1),(3,.1))),.075)      # прогресс жұлдызы жанады
    put(tB,whoosh(.55,400,1100),.09)
    put(g0+s['tK']+.03,wood(620,.08),.10);put(g0+s['tV']-.08,paper(.42),.075)
    if k==1:
        for j in range(3):put(a(.3+j*.25),tick(),.09,-.35)
        for j in range(12):put(B(.02+j*.07),tick(2300 if j%2 else 1900),.10,-.35)
        for j in range(5):put(B(.1+j*.15),tone(1318.5+j*110,.8,8),.05,-.3)
        put(B(.12),noise(1.7,350,2200,.45,1.5),.17,.3);put(B(.84),noise(.18,120,600,.1),.18,.3)
    if k==2:
        put(a(.25),wood(230,.2),.16);put(B(0),creak(.4,70,50),.035);put(B(.06),paper(1.0),.20)
        for j in range(3):put(B(.52+j*.17),paper(.6),.21,(-1)**j*.25)
        for j in range(2):put(B(1.55+j*1.0),paper(.7),.10)
        spark(B(.6),5,.16,.045)
    if k==3:
        for j in range(7):put(a(.05+j*.08),wood(500+j*22,.07),.09,(j-3)*.12)
        put(a(.68),noise(.28,1800,5200,.4),.10,-.3);put(a(.82),noise(.28,1800,5200,.4),.10)
        put(B(.05),breeze(3.6),.09);bird(B(.2));bird(B(.42),.035,3100,-.4)
        for j in range(5):put(B(.6+j*.05),wood(300+j*12,.06),.08,-.2)
        put(B(.7),bubbles(.7,26),.17,.35);put(B(.68),noise(.85,900,4500,.4),.07,.35);put(B(1.3),crickets(2.6),.018)
    if k==4:
        put(a(.2),whoosh(.5,500,1100),.07,.3);put(a(1),grains(.1,14,600,2600,120),.24);put(a(1)+.02,wood(210,.12),.10)
        put(B(.12),noise(1.3,700,3200,.5),.09);put(B(.2),creak(.7,45,30),.02)
        for j in range(7):put(B(.45+j*.06),grains(.16,14,2200,7500),.15,(j-3)*.16)
        put(B(.9),breeze(3.2),.09);bird(B(1.15),.035)
    if k==5:
        for j in range(6):put(a(.38+j*.1),tone(1174.7 if j%2 else 987.8,.25,20),.08,(-1)**(j+1)*.4)
        t=t_(.45);bz=np.sign(np.sin(2*np.pi*165*t))*(np.sin(2*np.pi*4.4*t)>-.2);put(a(.8),fade(nrm(bp(bz,120,500)),.02,.05),.075)
        for j in range(6):put(B(.02+j*.06),noise(.2,500,2600,.12),.13,(-1)**(j+1)*.4)
        put(B(.3),whoosh(.9,350,1300),.14);put(B(.6),paper(.6),.17)
        for j in range(7):put(B(.75)+j*.5,tick(),.07*(1-j*.07))
    if k==6:
        for j in range(6):
            t=t_(.3);m=np.sign(np.sin(2*np.pi*(130+j*14)*t+4*np.sin(2*np.pi*9*t)));put(a(.08+j*.11),fade(nrm(bp(m,250,900)*np.sin(np.pi*t/.3)),.02,.04),.05,(j%3-1)*.4)
        for j in range(6):put(B(.05+j*.1),grains(.22,22,1500,6500,160),.18,(j%3-1)*.35);put(B(.3+j*.1),noise(.3,350,1500,.25),.08,(j%3-1)*.35)
        spark(B(.55),5,.14,.05);bird(B(1.05),.03)
    if k==7:
        for j in range(16):put(a(.02+j*.06),wood(1050+R.uniform(-90,90),.05),.09,(j%5-2)*.15)
        for j in range(int(s['dur']/.36)-4):put(tB+.2+j*.36,wood(980+R.uniform(-70,70),.05),.075,.1)
        put(B(.1),whoosh(1.6,250,800),.12);put(B(.3),tone(523.3,2.6,1.9),.08);put(B(.5),tone(784,2.4,2.1),.06);spark(B(.55),6,.2,.04)
    g0=r0;e=g0+s['tE'];L_=[noise(.65,250,1600,.5),paper(.7),whoosh(.7,300,1200),grains(.5,120,1800,7000),whoosh(.65,500,1700),whoosh(.6,400,1500),whoosh(.8,250,1000)][i]
    put(e-.05,L_,.20);put(e,whoosh(.55,350,1100),.10);g0+=s['dur']
# --- соңғы
g0-=PRE
put(g0,crickets(OUT),.028);put(g0,breeze(OUT),.075)
for i in range(7):put(g0+.55+i*.11,whoosh(.4,900,2200),.045,(i-3)*.13);put(g0+1.05+i*.13,tone(PEN[i],1.3,4.5,((1,1),(3,.1))),.07,(i-3)*.13)
put(g0+.3,whoosh(1.5,220,800),.18);put(g0+1.9,tone(523.3,3,1.6),.09);put(g0+1.95,tone(784,3,1.8),.06)
put(g0+4.1,tone(1046.5,2.2,2.6),.08);put(g0+4.25,tone(1568,2.2,2.8),.05)
# жеңіл кеңістік
n=int(.9*SR);ir=np.stack([bp(R.normal(size=n),300,6000)*np.exp(-t_(.9)*7) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mix[:,c],ir[:,c])[:len(mix)] for c in(0,1)],1);m=(mix+.2*wet)[:int(T*SR)]
m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
m=np.tanh(m/abs(m).max()*1.9);m*=.8/abs(m).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=[20*np.log10(np.sqrt((m[int(a*SR):int((a+.5)*SR)]**2).mean())+1e-9) for a in np.arange(0,T-.5,.5)];print('ұзақтығы',T,'ең тыныш/қатты 0.5с дБ',round(min(r)),round(max(r)))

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
# --- бастапқы
for i in range(6):put(.05+i*.07,wood(360+i*28),.16,(i%4-1.5)*.3)
for i in range(12):put(1.3+i*.1,wood(300+i*14,.1),.13,(i%4-1.5)*.35);
put(1.3,creak(1.1,38,70),.05);spark(2.5,5,.09,.07);put(3.2,whoosh(.85,250,1500),.30)
g0=IN
def B(p):return tB+p*1.9
for i,s in enumerate(SC):
    tB=g0+s['tB'];k=i+1
    put(g0+.14,wood(520,.08),.11);                         # сұрақ шығуы
    put(tB,whoosh(.55,400,1100),.10)                       # композиция ауысуы
    put(g0+s['tV']-.08,whoosh(.35,1500,3200),.07);put(g0+s['tK']+.03,drop(700,.16),.13)  # карточка, кеңес
    a=lambda p:g0+.05+p*1.05
    if k==1:put(a(1),tone(1500,.5,13),.12);put(B(.05),grains(1.25,260,2200,8000),.30);put(B(.75),whoosh(.5,700,1600),.08)
    if k==2:put(a(.1),noise(.8,1200,3600),.06);put(B(0),noise(.9,1000,3200,.6),.09);put(B(.8),tone(1318.5,1.4,4.5),.12);put(B(.85),tone(1760,1.4,4.5),.09)
    if k==3:put(a(.4),creak(.5,60,85),.08);put(B(.02),creak(.45,80,45),.08);put(B(.38),noise(.22,300,1600,.12),.22);put(B(.4),whoosh(1.2,300,1000),.24)
    if k==4:
        for j in range(11):put(a(.1)+j*.06,wood(760+j*18,.05),.06,(j%5-2)*.2);put(B(j*.055)+.12,grains(.12,7,2500,7000),.12,(j%5-2)*.25)
        put(B(.95),tone(784,1.2,5),.09)
    if k==5:
        for j in range(5):put(a(.1+j*.13),drop(170-j*9,.18),.17,(j-2)*.25)
        put(B(.27),drop(880,.4),.34);put(B(.31),drop(640,.4),.15,.4);put(B(.3),whoosh(1.1,700,3000),.13)
    if k==6:
        for j in range(4):put(a(.4+j*.17),grains(.14,34,500,2600,120),.22)
        put(B(.17),noise(.1,300,1500,.1),.2);put(B(.2),bubbles(1.1,42),.24);put(B(.5),noise(1.2,900,5200,.35),.10)
    if k==7:put(a(.2),whoosh(1.1,250,600),.12);put(B(0),whoosh(1.3,350,1200),.14);spark(B(.32),8,.13,.075)
    if k==8:
        for j in range(5):put(a(.45+j*.11),wood(900+j*60,.05),.10)
        put(B(.05),noise(.4,900,3000,.3),.09);put(B(.42),noise(.35,350,1400,.2),.16);spark(B(.6),4,.1,.06)
    if k==9:
        put(a(.4),thud(),.5);put(a(.66),grains(.16,12,900,5000),.2);put(B(.02),grains(.35,42,700,5200,140),.32);put(B(.2),thud(.4),.24);spark(B(.4),8,.085,.085,[1568,2093,2637,1760,2349,3136,2093,2637])
    if k==10:put(a(.4),creak(.6,48,75),.09);put(a(.45),thud(.4),.24);put(B(.08),whoosh(.9,400,1300),.13);put(B(.53),wood(240,.2),.24);put(B(.88),tone(880,1.3,5),.13)
    if k==11:put(a(.88),tone(2637,.35,18),.12);put(B(.02),whoosh(.85,600,2200),.15);put(B(.48),tone(1318.5,1.8,3.2),.12);spark(B(.55),6,.11,.055)
    if k==12:
        put(a(.2),noise(1.2,250,900),.07);put(B(.1),noise(1.4,2200,7000,.5),.06)
        for j,(f,dl) in enumerate([(2500,0),(3000,.13),(2700,.24),(3300,.42)]):
            t=t_(.09);x=np.sin(2*np.pi*np.cumsum(f+500*np.sin(np.pi*t/.09))/SR)*np.sin(np.pi*t/.09)**2;put(B(.72)+dl,x,.055,.3)
    # ауысу
    e=g0+s['tE'];L=[grains(.5,120,1800,7000),whoosh(.6,500,1600),whoosh(.65,250,900),grains(.4,50,2000,7000),whoosh(.6,700,2600),bubbles(.45,20),whoosh(.6,900,3600),whoosh(.55,400,1500),grains(.35,40,600,3800,130),whoosh(.55,300,900),whoosh(.6,700,2000),whoosh(.7,300,1500)][i]
    put(e-.04,L,.15);put(e,whoosh(.55,350,1100),.13);g0+=s['dur']
for j in range(3):put(g0+.2+j*.55,thud(.45),.22);put(g0+.2+j*.55,tone([523.3,659.3,784][j],1.2,5),.09)
put(g0+3,whoosh(.95,300,1500),.26);put(g0+3.75,wood(500,.12),.24);put(g0+3.84,wood(760,.1),.2);spark(g0+3.95,7,.09,.07);put(g0+4.7,tone(1046.5,2.2,2.4),.10);put(g0+4.7,tone(1568,2.2,2.6),.06)
# жеңіл кеңістік
n=int(.9*SR);ir=np.stack([bp(R.normal(size=n),300,6000)*np.exp(-t_(.9)*7) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mix[:,c],ir[:,c])[:len(mix)] for c in(0,1)],1);m=(mix+.2*wet)[:int(T*SR)]
m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
m=np.tanh(m/abs(m).max()*1.9);m*=.8/abs(m).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=[20*np.log10(np.sqrt((m[int(a*SR):int((a+.5)*SR)]**2).mean())+1e-9) for a in np.arange(0,T-.5,.5)];print('ұзақтығы',T,'ең тыныш/қатты 0.5с дБ',round(min(r)),round(max(r)))

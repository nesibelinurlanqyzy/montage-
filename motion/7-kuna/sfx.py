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
def pop(f=520):return drop(f,.13)
def beat(t0,g=.3):put(t0,thud(.3),g);put(t0+.19,thud(.26),g*.6)
def cloth(d):return noise(d,900,5200,.4)
def crackle(d=.22):return grains(d,16,1500,6500,170)
def coin(f=2900):return tone(f,.35,14,((1,1),(1.52,.5),(2.4,.25)))
def snap():
    x=noise(.09,900,7000,.06,1);return nrm(np.pad(x,(0,int(.1*SR)))+.5*np.pad(tone(210,.15,24),(0,int(.04*SR)))[:len(x)+int(.1*SR)])
# --- бүкіл видео бойы үзілмейтін нәзік фон
PRE=.4
put(0,breeze(T),.05);put(0,nrm(bp(R.normal(size=int(T*SR)),500,2400)*(.6+.4*np.sin(2*np.pi*t_(T)/5.3))),.012)
# --- бастапқы: жүрек соғады, жеті тамшы тамады
put(.02,whoosh(.7,250,900),.14);beat(.25,.26);beat(3.55,.24)
for k in range(7):put(1.36+k*.3-.3-.02,drop([560,500,620,540,480,650,440][k],.3),.20,[-.3,.25,-.05,-.25,.12,.35,0][k]);put(1.4+k*.3-.3,noise(.22,200,1100,.1),.09)
put(IN-.62,whoosh(.75,300,1500),.24)
g0=IN
for i,s in enumerate(SC):
    r0=g0;g0=g0-PRE;tB=g0+s['tB'];k=i+1;bl=s['bl']
    B=lambda p:tB+p*bl
    a=lambda p:g0+p*1.15
    put(g0+.12,drop(700+i*45,.22),.09);put(g0+.35,tone(PEN[i],.9,7,((1,1),(3,.1))),.045)   # прогресс: дақ, гүл
    put(tB,whoosh(.55,400,1100),.08)
    put(g0+s['tV']-.08,paper(.42),.075);put(g0+s['tK']+.03,wood(620,.08),.10)
    if k==1:
        put(a(.1),wood(240,.18),.12)
        for j in range(3):put(a(.45+j*.17),pop(520+j*60),.13)
        for j in range(8):put(B(.03+j*.047),pop(470+j*55),.12,(-1)**j*.35)
        for j in range(9):put(B(.42+j*.055),drop(300+R.uniform(-60,90),.32),.15,(-1)**j*.3);put(B(.43+j*.055),noise(.25,160,900,.15),.07,(-1)**j*.3)
    if k==2:
        beat(a(.45),.24)
        for j in range(4):put(a(.4+j*.14),pop(400+j*50),.09,(-1)**(j+1)*.4)
        for j,p in enumerate([.1,.27,.44,.6]):
            z=(-1)**(j+1)*.3;put(B(p)-.12,whoosh(.2,500,1500),.09,z);put(B(p),thud(.35),.24,z);put(B(p)+.03,crackle(),.17,z)
        beat(B(.95),.16)
    if k==3:
        for j in range(7):put(a(.15+j*.1),wood(420+j*25,.07),.09,(j-3)*.12)
        put(a(.6),pop(600),.11,-.3);put(B(.02),whoosh(.5,500,1600),.13,-.3)
        for j in range(7):
            p=B(.24+j*.085+.17);put(p,wood(520-j*28,.12),.24+j*.012,(j-3)*.13);put(p,thud(.2),.07,(j-3)*.13)
        for j in range(5):put(B(.36+j*.1),pop(650+j*50),.075,(j-2)*.15)
        put(B(.98),thud(.3),.13,.3)
    if k==4:
        t=t_(.35)
        for j in range(4):put(a(.25+j*.2),fade(nrm(np.sin(2*np.pi*np.cumsum(300+110*np.sin(2*np.pi*7*t)*np.exp(-t*6))/SR)*np.exp(-t*11))),.09,(-1)**j*.1)
        put(B(.08),cloth(1.2),.13,.2);put(B(.38),creak(.7,40,26),.018,-.2)
        t=t_(1.4);put(B(.62),fade(nrm(np.sin(2*np.pi*(196-14*t)*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*98*t)*np.exp(-t*2)),.05,.2),.10);put(B(.5),noise(.7,1500,5200,.4),.05,.25)
    if k==5:
        put(a(.1),paper(.4),.12)
        for j in range(9):put(a(.4+j*.055),wood(1300+j*30,.04),.06,(j-4)*.08)
        for j in range(16):put(B(.01+j*.035),noise(.075,2200,6500,.4),.085,(j%7-3)*.09)
        put(B(.33),creak(.85,45,110),.05);put(B(.68),snap(),.30);put(B(.69),whoosh(.4,900,300),.12)
        put(B(.72),tone(146.8,1,4,((1,1),(2,.3))),.10)
    if k==6:
        put(a(.1),wood(300,.15),.11,-.3)
        for j in range(5):put(a(.52+j*.09),tone(PEN[j],.4,12,((1,1),(3,.1))),.04,-.3)
        put(B(.05),paper(.65),.19,-.3);put(B(.22),noise(.4,900,300+3000,.3),.05,-.2)
        for j in range(4):put(B(.31+j*.08),crackle(.16),.18,-.3);put(B(.31+j*.08),tone(2100-j*160,.12,45),.035,-.3)
        for j in range(5):put(B(.47+j*.06),coin(2700+j*140),.075,.35)
        put(B(.52),creak(.8,34,20),.035,.25);put(B(.62),thud(.4),.14,.3)
    if k==7:
        put(a(.3),tone(1174.7,.5,9),.06,-.3);put(a(.45),tone(1568,.6,8),.06,-.3);beat(a(.7),.2)
        put(B(.03),whoosh(.35,700,1900),.13,.3);put(B(.13),thud(.5),.30);put(B(.15),crackle(.35),.22)
        put(B(.42),cloth(.9),.09,.3)
        for j in range(5):put(B(.5+j*.07),noise(.12,1800,5000,.5),.09);put(B(.52+j*.07),wood(700+j*60,.05),.06)
        spark(B(.62),6,.13,.05);beat(B(.84),.24);beat(B(.84)+.95,.2)
    e=r0+s['tE'];g0=r0
    L_=[noise(.6,180,1100,.45),np.concatenate([nrm(bp(R.normal(size=int(.25*SR)),500,5000)*np.exp(-t_(.25)*9)),np.zeros(100)]),whoosh(.6,250,900),whoosh(.6,400,1500),paper(.7),noise(.7,220,1300,.5),whoosh(.75,300,1100)][i]
    put(e-.05,L_,.18);put(e,whoosh(.55,350,1100),.10)
    if k==3:put(e+.38,thud(.35),.14)
    g0+=s['dur']
# --- соңғы: дақтар гүлге айналады
g0-=PRE
beat(g0+.3,.24)
SQ=[784,880,1046.5,1174.7,1318.5,1568,1760]
for k in range(7):put(g0+1.6+k*.24,grains(.2,12,2200,7000),.07,(k-3)*.12);put(g0+1.75+k*.24,tone(SQ[k],1.4,4,((1,1),(3,.1))),.075,(k-3)*.12)
put(g0+1.2,whoosh(1.5,220,800),.13);put(g0+3.75,tone(523.3,2.6,1.8),.07);bird(g0+4.05,.03)
put(g0+4.5,whoosh(.5,400,1300),.12);put(g0+4.85,wood(620,.08),.12);beat(g0+5.9,.18);beat(g0+6.95,.14)
# жеңіл кеңістік
n=int(.9*SR);ir=np.stack([bp(R.normal(size=n),300,6000)*np.exp(-t_(.9)*7) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mix[:,c],ir[:,c])[:len(mix)] for c in(0,1)],1);m=(mix+.2*wet)[:int(T*SR)]
m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
m=np.tanh(m/abs(m).max()*1.9);m*=.8/abs(m).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=[20*np.log10(np.sqrt((m[int(a*SR):int((a+.5)*SR)]**2).mean())+1e-9) for a in np.arange(0,T-.5,.5)];print('ұзақтығы',T,'ең тыныш/қатты 0.5с дБ',round(min(r)),round(max(r)))

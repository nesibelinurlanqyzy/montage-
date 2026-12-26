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
def key(g=1):return nrm(np.pad(wood(1500+R.uniform(-250,250),.04),(0,int(.03*SR)))+.5*np.pad(wood(700,.03),(int(.035*SR),0))[:int(.07*SR)] if 0 else wood(1400+R.uniform(-250,250),.045))
def notif(f=1174.7):
    x=np.zeros(int(.6*SR));a=tone(f,.4,11,((1,1),(3,.08)));b=tone(f*1.335,.45,10,((1,1),(3,.08)));x[:len(a)]+=a;i=int(.09*SR);x[i:i+len(b)]+=b;return nrm(x)
def buzz(d=.38):
    t=t_(d);return fade(nrm(np.sign(np.sin(2*np.pi*150*t))*.3*np.sin(2*np.pi*75*t)+np.sin(2*np.pi*150*t)),.02,.05)
PRE=.4
def lock(t0,g=.22,pan=0):put(t0,tick(1900),g*.8,pan);put(t0+.05,snap()[:int(.12*SR)],g*.7,pan);put(t0+.05,wood(300,.16),g,pan);put(t0+.06,tone(1650,.25,22),g*.18,pan)
def knock(t0,g=.32,pan=.1):put(t0,wood(210,.16),g,pan);put(t0,thud(.22),g*.6,pan);put(t0,wood(520,.06),g*.35,pan)
def shutter(t0,g=.16):put(t0,noise(.05,2000,8000,.2),g);put(t0+.07,noise(.07,1200,6000,.2),g*.8);put(t0+.07,wood(900,.05),g*.5)
put(0,breeze(T),.05);put(0,nrm(bp(R.normal(size=int(T*SR)),500,2400)*(.6+.4*np.sin(2*np.pi*t_(T)/5.3))),.012)
# --- бастапқы (экрандағы t = нақты уақыт + .3)
put(.05,whoosh(1.1,350,1400),.12);put(1.05,tone(784,1.2,4.5,((1,1),(3,.1))),.05)
for i,(p,x) in enumerate([(.95,-.4),(1.25,.4),(1.6,0),(1.9,-.4),(2.15,.4),(2.5,-.4),(2.7,.4)]):
    e=p+.6-.3;put(e-.4,whoosh(.42,400,1500),.055,x);put(e,wood([520,460,560,330,350,480,620][i],.1),.15,x);put(e,thud(.2),.07,x)
    if i in(0,6):put(e-.12,notif(1046.5 if i==0 else 1318.5),.065,x)
    elif i not in(3,4):put(e-.15,pop(520+i*40),.10,x)
put(IN-.62,whoosh(.8,300,1500),.22)
g0=IN
for i,s in enumerate(SC):
    e=g0+s['tE'];g=g0-PRE;tB=g+s['tB'];bl=s['bl'];B=lambda p:tB+p*bl;k=i+1;pg=g+.35
    put(pg,tone(PEN[i],.9,7,((1,1),(3,.1))),.045)
    put(tB,whoosh(.55,400,1100),.07);put(g+s['tV']-.08,paper(.42),.085)
    if s['k']:put(g+s['tK']+.03,wood(620,.08),.10)
    if k==1:
        for j in range(4):put(g+.45+j*.06,coin(2300+j*190),.04,(-.4+j*.27))
        for j in range(3):put(g+.6+j*.62,pop(430+j*70),.17,(j-1)*.4)
        for j in range(8):put(g+1.95+j*.11,pop(560+j*50),.10,(-1)**j*.4)
        put(g+1.2,thud(.4),.08)
        for j in range(3):put(B(j*.09+.02),grains(.6,22,2000,7000,150),.09,(j-1)*.4)
        put(B(.03),whoosh(1.1,900,300),.09);put(B(.22),whoosh(1.0,350,1300),.09);put(B(.72),tone(784,1.4,4,((1,1),(3,.1))),.05)
        for j in range(3):put(B(.95+j*.22),coin(2200+j*260),.035,(j-1)*.4)
    if k==2:
        put(g+.4,thud(.3),.13);put(g+.75,notif(1174.7),.11);put(g+.75,buzz(.3),.05)
        put(B(.02),cloth(.9),.13,.4);put(B(.35),tick(1000),.10,.1);lock(B(.36+.2*.6),.26);put(B(.4),buzz(.4),.05)
        put(B(.38),whoosh(.9,350,1200),.08);put(B(.58),cloth(.8),.13,.45);put(B(.74),tone(659.3,1.4,4),.04)
    if k==3:
        put(g+.4,thud(.25),.10,-.3);put(g+.55,thud(.25),.09,.3)
        for j in range(4):put(g+.5+j*.17,pop(480+j*55),.09,-.3)
        shutter(B(.03),.2);put(B(.08),whoosh(.85,500,1900),.14,.1);put(B(.29),wood(420,.1),.13,.3);put(B(.3),cloth(.6),.07,.4)
        put(B(.46),thud(.35),.12,.3);put(B(.59),whoosh(.8,1600,500),.13,-.1);put(B(.76),paper(.3),.08,-.3);lock(B(.74+.18*.72),.26,-.25);put(B(.8),whoosh(.8,350,1100),.07,-.2);put(B(1),tone(587.3,1.4,4),.04)
    if k==4:
        for j in range(4):put(g+.3+j*.2,thud(.18),.11,-.4+j*.08);put(g+.3+j*.2,wood(180,.08),.07,-.4+j*.08)
        for p in(.02,.09,.16):knock(B(p+.03))
        for j in range(3):put(B(.27+j*.055),pop(420+j*40),.06,-.35)
        put(B(.47),drop(620,.2),.11,.1);put(B(.5),notif(1318.5),.05,.1);put(B(.585),tick(1500),.14,.1);put(B(.6),wood(260,.14),.16,.1);put(B(.62),creak(.6,55,90),.03,.1)
        put(B(.63),whoosh(.9,250,900),.09,.1);put(B(.85),tone(784,1.5,4),.035)
    if k==5:
        put(g+.4,thud(.25),.10);put(g+.62,notif(1046.5),.07)
        n1,n2=17+13,13+17
        for j in range(16):put(g+.77+j*.045,key(),.085,(-1)**j*.1)
        for j in range(5):put(g+1.8+j*.1,tick(1200),.025)
        put(g+2.22,notif(1318.5),.07)
        for j in range(16):put(g+2.37+j*.042,key(),.085,(-1)**j*.1)
        put(B(.0),paper(.45),.15);put(B(.1),whoosh(1.3,500,1500),.09);put(B(.55),wood(560,.1),.16,.15);put(B(.56),drop(700,.18),.08,.15)
        put(B(.45),whoosh(1.4,300,900),.05)
        for j in range(2):put(B(.66+j*.12),tone([784,1046.5][j],1.2,5,((1,1),(3,.1))),.05,(j*2-1)*.4)
        beat(B(.95),.16)
    L_=[lambda:np.concatenate([pop(300)*.6,whoosh(.55,300,1200)]),lambda:whoosh(.7,250,1100),lambda:np.concatenate([creak(.18,60,80)*.15,noise(.5,180,1400,.5)]),lambda:whoosh(.7,300,1300),lambda:whoosh(.75,250,900)][i]()
    put(e-.05,L_,.19);g0+=s['dur']
g=g0-PRE
put(g+.3,whoosh(1.8,250,800),.11);put(g+2.1,wood(480,.12),.17);put(g+2.1,thud(.3),.10);put(g+2.12,tone(784,1.6,3.5,((1,1),(3,.1))),.05)
for j in range(6):put(g+2.2+j*.17,grains(.22,10,2200,7000),.06,(-1)**j*.3);put(g+2.25+j*.17,tone(PEN[j],1,6,((1,1),(3,.08))),.035,(-1)**j*.3)
bird(g+3.6,.026);bird(g+6.6,.022,3000,-.3)
put(g+4.85,whoosh(.5,400,1300),.12);put(g+5.25,wood(620,.08),.14);beat(g+6.0,.14)
# жеңіл кеңістік
n=int(.9*SR);ir=np.stack([bp(R.normal(size=n),300,6000)*np.exp(-t_(.9)*7) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mix[:,c],ir[:,c])[:len(mix)] for c in(0,1)],1);m=(mix+.2*wet)[:int(T*SR)]
m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
m=np.tanh(m/abs(m).max()*1.9);m*=.8/abs(m).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=[20*np.log10(np.sqrt((m[int(a*SR):int((a+.5)*SR)]**2).mean())+1e-9) for a in np.arange(0,T-.5,.5)];print('ұзақтығы',T,'ең тыныш/қатты 0.5с дБ',round(min(r)),round(max(r)))

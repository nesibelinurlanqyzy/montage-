"""Синтезделген дыбыс эффектілері (музыка, дауыс жоқ). python3 sfx.py out.wav"""
import json,subprocess,sys,os
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;H=os.path.dirname(os.path.abspath(__file__))
D=json.loads(subprocess.check_output(['node','--no-warnings','--input-type=module','-e','const d=await import("./src/data.ts");console.log(JSON.stringify(d))'],cwd=os.path.dirname(H)))
SC,IN,T=D['SC'],D['INTRO'],D['TOTAL'];DUA,CTA=D['DUA'],D['CTA']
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
PRE=.385;TICKS=[1.5,3,4.7];VT=[3.3,3.75,4.2];RG=4.1
def birds(a,b,g=.03):
    x=a
    while x<b:bird(x,g,R.uniform(2500,3300),R.uniform(-.5,.5));x+=R.uniform(1.1,2)
def rain(d):
    n=int(d*SR);t=np.linspace(0,1,n);return nrm((bp(R.normal(size=n),1800,7000)*.5+.5*np.pad(grains(d*.9,int(70*d),1500,6000),(0,n))[:n])*np.sin(np.pi*t)**.6)
def flap(t0,g=.07,pan=0):put(t0,noise(.13,250,1600,.35),g,pan)
def peep(t0,g=.03,pan=-.4):
    t=t_(.07);put(t0,np.sin(2*np.pi*(3400+900*t/.07)*t)*np.sin(np.pi*t/.07)**2,g,pan)
def pour(d):
    n=int(d*SR);x=bubbles(d,int(26*d))[:n];x=np.pad(x,(0,max(0,n-len(x))));return nrm(x*.6+.25*nrm(bp(R.normal(size=n),500,2600))*np.sin(np.pi*np.linspace(0,1,n)))
def box(t0,g=.2,pan=-.4):put(t0,wood(230,.18),g,pan);put(t0+.03,coin(2500),g*.35,pan);put(t0+.11,coin(3100),g*.2,pan);put(t0,thud(.3),g*.6,pan)
def step(t0,g=.08,pan=0):put(t0,thud(.13),g,pan);put(t0,grains(.1,8,900,3800),g*.5,pan)
def dish(f=2100):return tone(f,.4,15,((1,1),(1.83,.4),(2.9,.18)))
def shower(d,a=.25,r=.8):
    n=int(d*SR);x=nrm(bp(R.normal(size=n),900,6500))*.5+.5*np.pad(grains(d-.1,int(95*d),1500,6000),(0,n))[:n];return fade(nrm(x),a,r)
def pencil(d):
    n=int(d*SR);t=t_(d)[:n];return fade(nrm(bp(R.normal(size=n),2200,7000)*np.abs(np.sin(2*np.pi*3.6*t))**.7),.02,.08)
put(0,breeze(T),.045)
# --- мұқаба
for j in range(9):put(.05+j*.5,tick(2000 if j%2 else 1700),.075,.35)
put(1.05,paper(.8),.17,-.1);put(1.15,whoosh(.7,500,1500),.08);put(1.35,pencil(.8),.07,-.1)
for j in range(7):put(1.95+j*.06,paper(.4),.05,(-1)**j*.4);put(2.55+j*.06,grains(.15,8,1500,6000),.05,(-1)**j*.4)
put(3.35,whoosh(.8,350,1000),.05)
for j in range(7):put(3.3+j*.07,pop(420+j*45),.05,-.4+j*.13);put(3.35+j*.07,grains(.3,14,2000,7000,150),.07,-.4+j*.13)
g0=IN;put(IN-.57,whoosh(.75,300,1100),.14)
for i,s in enumerate(SC):
    d=s['dur'];g=g0-PRE;V=lambda v:g+v*(d-.5)/7-.1;end=g0+d-.55;k=i+1
    put(g+.1,paper(.45),.05);put(g+.35,tone(PEN[i],.9,7,((1,1),(3,.1))),.036)
    if k==1:
        put(V(.1),shower(V(4.6)-V(.1),.3,1.6),.075)
        for j in range(12):put(V(.2)+j*.5,tick(1900 if j%2 else 1600),.045,.45)
        for j,(z,f) in enumerate([(.85,880),(1.4,988),(1.95,1046.5)]):put(V(z),notif(f),.06,(-.3,.35,-.3)[j]);put(V(z),buzz(.22),.022)
        put(V(2.75),wood(260,.16),.08);put(V(2.75),thud(.25),.06)
        put(V(3.2),whoosh(1.2,900,300),.06);beat(V(4.6),.07);put(V(4.4),grains(.9,34,2000,7000,150),.06)
        birds(V(4.9),end,.028)
    if k==2:
        for j in range(3):put(V(.15+j*.2),paper(.25),.07,(j-1)*.4)
        put(V(.45),wood(520,.08),.09);put(V(.95),coin(2700),.075);put(V(1.35),coin(3000),.03)
        put(V(1.75),whoosh(.8,700,250),.06);put(V(2.75),thud(.2),.08);put(V(2.78),grains(.25,16,900,4500),.07)
        for j in range(5):put(V(3+j*.3),grains(.35,14,2000,7000,150),.065,(j-2)*.25)
        put(V(4.75),whoosh(.7,350,1100),.06);put(V(4.8),cloth(.7),.09)
        for j,z in enumerate([5.3,5.38,5.48]):put(V(z)+.08,dish(1900+j*230),.03,(.4,-.4,.3)[j])
        put(V(5.95),pour(V(6.75)-V(5.95)),.085,-.4)
    if k==3:
        put(V(.35),creak(.35,85,130),.022);put(V(.38),wood(380,.12),.10);put(V(.4),whoosh(.7,350,1000),.06);put(V(.6),cloth(.6),.05)
        put(V(.8),pour(V(1.8)-V(.8)),.085,-.45);birds(V(1),end+.1,.032)
        for a,b in [(1.1,2.3),(2.8,3.7),(4.4,5.3)]:
            n=int((V(b)-V(a))/.27)
            for j in range(n):step(V(a)+j*.27,.055,-.15)
        put(V(3.1),whoosh(1.5,250,600),.045,.1)
        for z in TICKS:put(V(z),pencil(.22),.07,.4)
        put(V(5.7),tone(784,1.4,4.2),.035)
    if k==4:
        put(V(.1),wood(240,.16),.10);put(V(.55),cloth(.85),.13);put(V(1.45),whoosh(.8,600,250),.06)
        put(V(1.62),tick(1200),.05,.3)
        for j,z in enumerate([2.35,2.7,3.05,3.2,3.35,3.5,3.7,3.9]):put(V(z)+.1,dish(1750+(j*317)%800),.034,(-1)**j*.35);put(V(z)+.1,wood(520,.07),.04,(-1)**j*.35)
        for j,z in enumerate([2.5,2.85,3.2,3.5,3.8,4.1]):put(V(z),cloth(.3),.05,(-.4,-.2,-.5,.1,.4,.5)[j]);put(V(z)+.12,tone(PEN[j]/2,.8,6,((1,1),(2,.12))),.03)
        put(V(5.1),pour(V(6.2)-V(5.1)),.10,.2);put(V(6.2),tone(784,1.2,4.5),.03)
    if k==5:
        for j in range(2):put(V(.2+j*.45),paper(.45),.13)
        for j in range(5):put(V(.55+j*.18),pencil(.2),.075,-.25)
        put(V(1.05),pencil(.55),.05,.25);put(V(2.75),wood(300,.14),.11);put(V(2.7),paper(.3),.07);put(V(2.75),whoosh(.5,700,350),.05,-.3)
        put(V(2.95),paper(.45),.10,.3);put(V(3.25),grains(.35,14,900,3000),.05)
        for j in range(8):
            z=V(3.6+j*.42+.12)
            if z<end:put(z,wood(980+30*(j%2),.06),.10,.15);put(z+.025,wood(1350,.045),.045,.15)
        put(V(3.9),pencil(V(5.1)-V(3.9)),.085);put(V(5),pencil(.35),.06)
        put(V(5.2),grains(.8,22,2000,7000,150),.045);birds(V(5.3),end,.022)
    if k==6:
        put(V(.05),whoosh(.8,300,900),.05)
        for j in range(3):put(V(.1+j*.2),grains(.3,12,2000,7000,150),.045,(j-1)*.5)
        n=int((V(2.9)-V(1.5))/.24)
        for j in range(n):step(V(1.5)+j*.24,.075,.1*j/n)
        put(V(1.35),tone(784,1.1,5),.03);put(V(2.8),whoosh(.7,300,800),.05)
        for j,z in enumerate(VT):put(V(z),pop(440+j*70),.045,(j-1)*.5)
        put(V(VT[0]+.25),paper(.4),.10,-.5);put(V(VT[1]+.25),dish(1900),.03);put(V(VT[2]+.2),wood(260,.12),.08,.5)
        for j in range(6):put(V(4.75+j*.22),grains(.35,14,2000,7000,150),.06,-.5+j*.2)
        for j in range(5):put(V(5.3+j*.16),pop(560+j*50),.03,(-.4,0,.4,-.2,.2)[j])
        birds(V(3.3),end,.024)
    if k==7:
        put(V(.05),shower(V(4.6)-V(.05),.3,1.5),.07,-.45);birds(V(.5),V(2.3),.022)
        for j in range(3):put(V(.9+j*.4),pencil(.2),.05,.45)
        put(V(2.35),whoosh(.8,700,280),.07);put(V(3.25),wood(330,.12),.08);put(V(3.2),cloth(.55),.10)
        put(V(RG),cloth(.8),.15,-.1);put(V(RG+.75),thud(.2),.08);put(V(4.8),wood(420,.12),.10,.4);put(V(4.83),thud(.2),.06,.4)
        put(V(5.6),grains(.6,22,2000,7000,150),.05,-.4);put(V(5.7),tone(1046.5,1.4,4,((1,1),(3,.1))),.032);birds(V(5.2),end,.022)
    put(end-.02,[whoosh(.7,300,1100),np.concatenate([drop(430,.18)*.4,whoosh(.55,300,1000)]),whoosh(.7,320,1150),nrm(whoosh(.7,300,1000)+.5*np.pad(paper(.55),(0,int(.15*SR)))[:int(.7*SR)]),nrm(whoosh(.7,300,1200)+.4*np.pad(grains(.5,30,1800,7000),(0,int(.7*SR)))[:int(.7*SR)]),whoosh(.7,250,900),whoosh(.75,280,1000)][i],.13);g0+=d
# --- дұға
g=g0-PRE
for i in range(7):put(g+.05+i*.1,paper(.2),.06,(-1)**i*.4)
for i in range(7):put(g+2.65+i*.1,paper(.45),.07,(-1)**i*.4);put(g+3.85+i*.1,grains(.3,12,2000,7000,150),.055,(-1)**i*.35)
put(g+2.6,whoosh(1.6,250,800),.07)
for i in range(4):put(g+.2+i*.8,tone([523.3,587.3,659.3,784][i],1.6,3.6,((1,1),(2,.12))),.032)
put(g+4.15,pop(620),.05);birds(g+4.4,g+DUA-.4,.026)
put(g0+DUA-.57,nrm(whoosh(.75,280,1000)+.4*np.pad(grains(.5,30,1800,7000),(0,int(.75*SR)))[:int(.75*SR)]),.12)
# --- шақыру
g=g0+DUA-PRE
for i in range(6):put(g+.22+i*.42,paper(.22),.08,(i%3-1)*.4);put(g+.5+i*.42,pencil(.55),.065,(i%3-1)*.4)
put(g+3.1,paper(.35),.11);put(g+3.2,wood(420,.1),.07)
for i in range(3):put(g+3.55+i*.42,pencil(.25),.055)
for i in range(6):put(g+4.9+i*.09,grains(.4,16,2000,7000,150),.06,(-1)**i*.35);put(g+5.55+i*.09,pop(480+i*50),.035,(-1)**i*.35)
put(g+4.7,whoosh(1,300,1000),.06);put(g+6.1,tone(1046.5,1.8,3.2,((1,1),(3,.1))),.035);birds(g+6.2,g+CTA-.7,.024)
for i in range(3):put(g+6.5+i*.8,pencil(.3),.03)
# жеңіл кеңістік
n=int(.9*SR);ir=np.stack([bp(R.normal(size=n),300,6000)*np.exp(-t_(.9)*7) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mix[:,c],ir[:,c])[:len(mix)] for c in(0,1)],1);m=(mix+.2*wet)[:int(T*SR)]
m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
m=np.tanh(m/abs(m).max()*1.9);m*=.8/abs(m).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=[20*np.log10(np.sqrt((m[int(a*SR):int((a+.5)*SR)]**2).mean())+1e-9) for a in np.arange(0,T-.5,.5)];print('ұзақтығы',T,'ең тыныш/қатты 0.5с дБ',round(min(r)),round(max(r)))

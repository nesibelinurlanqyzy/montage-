"""Синтезделген дыбыс эффектілері (музыка, дауыс жоқ). python3 sfx.py out.wav"""
import json,subprocess,sys,os
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;H=os.path.dirname(os.path.abspath(__file__))
D=json.loads(subprocess.check_output(['node','--no-warnings','--input-type=module','-e','const d=await import("./src/data.ts");console.log(JSON.stringify(d))'],cwd=os.path.dirname(H)))
SC,IN,OUT,T=D['SC'],D['INTRO'],D['OUTRO'],D['TOTAL']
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
PRE=.385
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
put(0,breeze(T),.045);put(0,nrm(bp(R.normal(size=int(T*SR)),500,2400)*(.6+.4*np.sin(2*np.pi*t_(T)/5.3))),.011)
# --- мұқаба: есіктер
for k in range(10):put(max(.02,k*.055-.02),wood(300+k*22,.11),.12,(k%5-2)*.22)
put(.02,whoosh(.7,350,1300),.10)
for k in range(10):
    e=.63+((k*7)%10)*.16+.1;put(e,creak(.22,70,105),.022,(k%5-2)*.22);put(e+.06,wood(480,.07),.07,(k%5-2)*.22);put(e+.16,pop(480+k*45),.045,(k%5-2)*.22)
put(IN-.62,whoosh(.85,300,1500),.2)
g0=IN
for i,s in enumerate(SC):
    d=s['dur'];g=g0-PRE;V=lambda v:g+v*(d-.55)/7-.1;end=g0+d-.55;k=i+1
    put(g+.35,tone(PEN[i%8]*(1 if i<8 else 1.335),.9,7,((1,1),(3,.1))),.042)
    put(g+s['tB'],whoosh(.6,400,1100),.055);put(g+s['tB']+.25,paper(.42),.085)
    put(g+s['tB']+1.15+len(s['v'])*.35,wood(620,.08),.09)
    if k==1:
        put(V(.45),creak(.2,90,130),.035);put(V(.5),snap(),.11);put(V(.55),cloth(.4),.08)
        for j in range(4):put(V(1.15+j*.22),coin(2500+j*160),.05)
        put(V(2.05),whoosh(.5,600,1800),.07);put(V(2.05),cloth(.6),.06);put(V(3.03),thud(.3),.2);put(V(3.05),grains(.3,18,900,4500),.09)
        for j in range(5):put(V(3.2+j*.2),grains(.4,14,2000,7000,150),.07,(j-2)*.25)
        put(V(4.7),whoosh(.9,350,1200),.09);put(V(4.75),cloth(.8),.10);put(V(5.2),wood(330,.14),.14);put(V(5.2),thud(.25),.08)
        for j in range(3):put(V(5.62+j*.12),crackle(.14),.05,(j-1)*.2)
        put(V(5.65),tone(1568,.4,13),.03,.4)
    if k==2:
        for j in range(3):put(V(.3+j*.75),tick(1500),.08);put(V(.36+j*.75),noise(.2,1200,4500,.3),.03)
        for j in range(5):put(V(.72+j*.28),paper(.22),.09,(-.5,.5,-.5,.5,-.2)[j]);put(V(.74+j*.28),pop(360+j*30),.06,(-.5,.5,-.5,.5,-.2)[j])
        put(V(1.1),buzz(.3),.06);put(V(1.9),buzz(.3),.06)
        put(V(1.7),creak(1.5,40,85),.035);put(V(2.5),whoosh(.9,1200,400),.09);put(V(3.9),whoosh(1.5,900,280),.10)
        birds(V(5),end+.2);put(V(4.95),grains(.6,20,1800,6500,150),.06)
        for j in range(3):put(V(5.1+j*.2),pop(560+j*70),.05,(j-1)*.4)
    if k==3:
        put(V(0),whoosh(.5,300,900),.08)
        for j in range(3):put(V(.25+j*1.05),noise(.18,1500,6000,.3),.08);put(V(.35+j*1.05),pop(520+j*90),.07)
        put(V(1.95),coin(2700),.03);put(V(2.45),whoosh(.7,500,1500),.05,.2)
        put(V(3.5),whoosh(.8,1100,350),.12);put(V(4.35),thud(.25),.13);put(V(4.3),pour(1.1),.085,.2)
        for j in range(3):put(V(4.85+j*.4),tone(PEN[j+1],.9,7,((1,1),(3,.08))),.035,(.2,-.4,.4)[j])
        put(V(5.8),tone(2100,.3,16),.03,.2)
    if k==4:
        put(V(1),wood(700,.07),.15);put(V(1),tone(1240,.4,12),.05);put(V(1.35),grains(.25,14,900,4500),.09)
        put(V(1.4),creak(1.2,35,60),.014)
        for j in range(8):put(V(1.95+j*.26),grains(.24,12,1800,6500),.075,(-1)**j*.35);put(V(1.97+j*.26),pop(420+j*35),.045,(-1)**j*.35)
        for j in range(4):put(V(3.7+j*.2),grains(.3,12,2200,7500),.05,(-1)**j*.5)
        spark(V(4.05),6,.11,.05);put(V(4.05),tone(784,1.5,4),.045);birds(V(5),end+.1,.024)
    if k==5:
        for j in range(8):put(V(.6+j*.19),thud(.14),.10,-.4+j*.04);put(V(.6+j*.19),grains(.1,8,900,3800),.05,-.4+j*.04)
        put(V(1.55),whoosh(.3,900,300),.07);put(V(1.85),thud(.7),.36);put(V(1.86),grains(.45,30,400,2600),.11)
        put(V(3),whoosh(1.1,300,1000),.10);put(V(3.7),paper(.7),.05)
        for j in range(9):put(V(4.7+j*.19),thud(.13),.085,-.1+j*.06);put(V(4.7+j*.19),grains(.1,8,900,3800),.045,-.1+j*.06)
        birds(V(5.1),end+.2,.034);put(V(6.4),tone(784,1.2,4.5),.04)
    if k==6:
        for j in range(8):
            z=V(.6+j*.78+.3);put(z,wood(900+30*(j%2),.07),.17);put(z+.03,wood(1250,.05),.08)
            if j<7:put(V(.6+j*.78+.98),drop(560+(j*97)%260,.28),.15,(0,-.4,.4,-.6,.6,.2,-.2)[j]);put(V(.6+j*.78+1.2),grains(.3,10,1500,5500),.035,(0,-.4,.4,-.6,.6,.2,-.2)[j])
        put(V(3.2),rain(end+.3-V(3.2)),.05)
    if k==7:
        put(V(.1),whoosh(.5,300,900),.08);n=28
        for j in range(n):put(V(.72+j*1.13/n),key(),.075,(-1)**j*.1)
        put(V(1.97),whoosh(.3,700,2000),.10);put(V(1.97),pop(700),.12)
        for j in range(4):put(V(2.45+j*.17),tick(1200),.03)
        put(V(3.1),notif(1174.7),.10);put(V(3.1),buzz(.3),.05)
        put(V(3.9),whoosh(.7,1200,400),.09);put(V(4.45),creak(1.1,38,70),.016)
        for j in range(8):put(V(4.6+j*.15),grains(.22,10,1900,6800),.06,-.5+j*.14)
        put(V(5.2),tone(784,1.3,4.5),.05);put(V(5.5),tick(1000),.09,.5);put(V(5.35),tick(1000),.08,-.5);spark(V(5.6),4,.12,.035)
    if k==8:
        put(V(.3),pop(500),.09,-.4);put(V(.9),coin(2600),.025,-.4);put(V(1.35),coin(2800),.025,-.4)
        put(V(1.75),whoosh(.3,900,400),.06,-.4);box(V(2.27),.26)
        for j in range(4):put(V(2.35+j*.3),tone(523*(1+j*.125),1,6,((1,1),(2,.15))),.045,-.4+j*.15)
        for j,(z,x) in enumerate([(2.7,0),(3.4,.15),(4.1,.3)]):put(V(z),pop(460+j*80),.08,-.3);put(V(z+.45),whoosh(.5,400,1300),.06,x-.2)
        put(V(4.15),wood(420,.08),.09,0);put(V(4.85),paper(.35),.14,.15);put(V(5.55),tone(1900,.35,14),.045,.3)
        put(V(5.3),tone(784,1.4,4.2),.055,.3);spark(V(5.5),4,.12,.035)
    if k==9:
        for j in range(16):put(V(.1+j*.16),tick(2100 if j%2 else 1750),.055,.35)
        for j in range(15):put(V(.2+j*.075+(.35 if j>8 else 0)),key(),.06,-.1)
        for j in range(3):put(V(.42+j*.35),paper(.18),.06,-.5)
        put(V(1.3),notif(1046.5),.13,.3);put(V(1.27),buzz(.35),.09,.4);put(V(2.25),tick(900),.10,.4)
        put(V(3.15),wood(300,.13),.17);put(V(3.15),thud(.25),.10);put(V(3.4),whoosh(.8,900,300),.08)
        put(V(4),cloth(.85),.15,.15);put(V(4.7),cloth(.8),.12,.1);put(V(5.55),thud(.22),.09,.15)
        for j in range(3):put(V(5.72+j*.08),wood(1000,.05),.07,.5)
        put(V(4.6),tone(587.3,1.8,3.2),.045);birds(V(5.6),end+.1,.018)
    if k==10:
        birds(V(0),V(1.7),.034);put(V(1.45),cloth(.3),.06,-.5)
        def fl(a,b,p0,p1):
            z=V(a);n=int((V(b)-z)/.185)
            for j in range(n):flap(z+j*.185,.10,p0+(p1-p0)*j/max(1,n-1))
        fl(1.93,2.95,-.5,0);fl(3.38,4.15,0,.45);fl(4.78,6.05,.45,-.5)
        for j in range(2):put(V(3.12+j*.16),wood(1100,.04),.06);put(V(4.32+j*.18),grains(.15,9,2000,7000),.07,.45)
        put(V(4.5),pop(760),.08,.45);put(V(3.4),grains(1.2,26,1900,6500,150),.03,.4)
        for j in range(9):peep(V(6.0)+j*.17+R.uniform(0,.05),.045)
        put(V(6.15),tone(784,1.4,4),.045);put(V(5.3),crickets(end+.5-V(5.3)),.016)
    L_=[lambda:whoosh(.75,250,1200),lambda:np.concatenate([whoosh(.65,220,900)]),lambda:np.concatenate([drop(420,.2)*.5,whoosh(.55,300,1200)]),lambda:nrm(whoosh(.75,300,1300)+.4*np.pad(grains(.5,30,1800,7000),(0,int(.75*SR)))[:int(.75*SR)]),lambda:whoosh(.75,250,1000),lambda:np.concatenate([drop(500,.18)*.5,whoosh(.6,350,1400)]),lambda:nrm(whoosh(.75,300,1300)+.4*np.pad(grains(.5,30,1800,7000),(0,int(.75*SR)))[:int(.75*SR)]),lambda:np.concatenate([drop(460,.18)*.5,whoosh(.6,300,1200)]),lambda:whoosh(.75,220,850),lambda:whoosh(.8,300,1100)][i]()
    put(end-.02,L_,.17);g0+=d
g=g0-PRE-.35
for i in range(10):
    put(g+.27+i*.09,grains(.2,10,2000,7200),.07,(-1)**i*.4);put(g+1.5+i*.09,wood(700+i*45,.06),.06,(-1)**i*.3);put(g+1.52+i*.09,tone(PEN[i%8]*(1 if i<8 else 1.335),.8,7,((1,1),(3,.08))),.022,(-1)**i*.3)
put(g+.5,whoosh(1.4,250,900),.09)
for i in range(3):put(g+1.65+i*.6,wood(560+i*60,.09),.09)
put(g+2.4,whoosh(.6,350,1300),.12);put(g+2.75,thud(.35),.13);put(g+2.75,wood(420,.12),.12);put(g+3.15,tone(1046.5,1.8,3.2,((1,1),(3,.1))),.055)
put(g+4.05,wood(620,.08),.12);put(g+4.7,tick(1300),.08);put(g+4.72,tone(1318.5,1.4,4,((1,1),(3,.1))),.04);birds(g+5,g+7.2,.02)
# жеңіл кеңістік
n=int(.9*SR);ir=np.stack([bp(R.normal(size=n),300,6000)*np.exp(-t_(.9)*7) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mix[:,c],ir[:,c])[:len(mix)] for c in(0,1)],1);m=(mix+.2*wet)[:int(T*SR)]
m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
m=np.tanh(m/abs(m).max()*1.9);m*=.8/abs(m).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=[20*np.log10(np.sqrt((m[int(a*SR):int((a+.5)*SR)]**2).mean())+1e-9) for a in np.arange(0,T-.5,.5)];print('ұзақтығы',T,'ең тыныш/қатты 0.5с дБ',round(min(r)),round(max(r)))

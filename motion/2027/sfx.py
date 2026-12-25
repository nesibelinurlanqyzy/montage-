"""Синтезделген дыбыс эффектілері (музыка, дауыс жоқ). python3 sfx.py out.wav"""
import json,subprocess,sys,os
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;H=os.path.dirname(os.path.abspath(__file__))
D=json.loads(subprocess.check_output(['node','-e','const d=require("./data.js");console.log(JSON.stringify(d))'],cwd=H))
SC=D['SC'];T=sum(s['dur'] for s in SC)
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
def write(t0,d,g=.1,pan=-.1):  # қалам: қысқа сызылған штрихтар
    x=t0;i=0
    while x<t0+d-.04:
        l=R.uniform(.05,.11);z=bp(R.normal(size=int(l*SR)),1500+300*(i%3),6500)*np.sin(np.pi*np.linspace(0,1,int(l*SR)))**.7;put(x,nrm(z),g*R.uniform(.55,1),pan+(x-t0)/d*.25);x+=l+R.uniform(.015,.05);i+=1
def key(g=1):return nrm(np.pad(wood(1500+R.uniform(-250,250),.04),(0,int(.03*SR)))+.5*np.pad(wood(700,.03),(int(.035*SR),0))[:int(.07*SR)] if 0 else wood(1400+R.uniform(-250,250),.045))
def notif(f=1174.7):
    x=np.zeros(int(.6*SR));a=tone(f,.4,11,((1,1),(3,.08)));b=tone(f*1.335,.45,10,((1,1),(3,.08)));x[:len(a)]+=a;i=int(.09*SR);x[i:i+len(b)]+=b;return nrm(x)
def buzz(d=.38):
    t=t_(d);return fade(nrm(np.sign(np.sin(2*np.pi*150*t))*.3*np.sin(2*np.pi*75*t)+np.sin(2*np.pi*150*t)),.02,.05)
def pour(d):
    t=t_(d);return fade(nrm(bp(R.normal(size=len(t)),500,2600)*(.6+.4*np.sin(2*np.pi*9*t))+.5*bubbles(d,int(26*d))[:len(t)]),.1,.2)
PRE=.4;t0=0;ST=[]
for k,s in enumerate(SC):
    ST.append(-.3 if k==0 else t0-(0 if SC[k-1]['tr']=='none' else PRE));t0+=s['dur']
END=[sum(s['dur'] for s in SC[:k+1]) for k in range(len(SC))]
# --- бүкіл видео бойғы нәзік фон; 7-кадрда басылады
tt=t_(T);env=np.interp(tt,[0,ST[6]+.1,ST[6]+.7,ST[7]-.2,ST[7]+1.2,T],[1,1,.12,.12,1,1])
put(0,breeze(T)*env,.055);put(0,nrm(bp(R.normal(size=len(tt)),500,2400)*(.6+.4*np.sin(2*np.pi*tt/5.3)))*env,.013)
# --- 0: үстел
g=ST[0]
for i in range(3):put(g+.38+i*.14,thud(.25),.13,[-.4,.4,.45][i]);put(g+.38+i*.14,wood(300+i*90,.1),.10,[-.4,.4,.45][i])
put(g+.7,thud(.3),.15);put(g+.9,paper(.75),.22);put(g+1.35,whoosh(.35,500,1500),.07)
write(g+1.7,1.8,.15);write(g+3.5,.3,.15);put(g+4.05,wood(900,.06),.14,.4);put(g+4.35,whoosh(1.0,250,1300),.24)
def head(k,g):  # мақсаттың жазылуы, жапырақ
    n=len(SC[k]['q'].replace(' ',''));w=min(1.5,n*.05);soft=.8 if k>6 else 1
    write(g+.14,w,.10*soft);i=(k-1 if k<=5 else k-2);put(g+.14+w+.06,drop(720+i*30,.16),.11*soft);put(g+.2+w,tone(PEN[i%8],.9,7,((1,1),(3,.1))),.045)
for k in range(1,14):
    if k==6:continue
    s=SC[k];g=ST[k];tB=g+s['tB'];bl=s['bl'];B=lambda p:tB+p*bl;head(k,g)
    if k==1:
        put(g+.1,thud(.3),.14)
        for j in range(9):put(B(.02+j*.045),key(),.07,(-1)**j*.15)
        for j in range(16):put(B(.18+j*.047),coin(2500+R.uniform(0,900)),.055+.002*j,(-1)**j*.4)
        put(B(.15),whoosh(1.6,300,1400),.07);put(B(.82),notif(1318.5),.07)
    if k==2:
        put(g+.1,cloth(.5),.13)
        for j in range(3):put(g+.4+j*.16,pop(480+j*70),.12,(j-1)*.3)
        for j in range(4):put(B(.04+j*.14),notif(1046.5*[1,1.122,1.26,1.335][j]),.075,(-1)**(j+1)*.4)
        put(B(.02),noise(2.4,120,500,.5),.07)
        for j in range(4):put(B(.22+j*.17),drop(330,.12),.10,-.3);put(B(.3+j*.17),paper(.18),.12,-.1);put(B(.34+j*.17),wood(260,.12),.17,0)
    if k==3:
        put(g+.45,whoosh(.4,600,1600),.08,.3);put(B(.0),tick(2600),.16,.2);put(B(.03),coin(3100),.05,.2);put(B(.07),snap()[:int(.12*SR)],.12,.2);put(B(.12),wood(380,.12),.18,.2)
        put(B(.14),creak(.65,45,85),.05,-.1);put(B(.42),whoosh(.7,300,1200),.15)
        for j in range(3):put(B(.51+j*.05),wood(380+j*60,.1),.10,-.3)
        z=noise(1.35,70,420,.35);put(B(.55),z,.22,-.2);put(B(.6),noise(1.1,500,2200,.4),.05,0);put(B(.94),creak(.22,120,70),.03,.1)
    if k==4:
        put(g+.3,thud(.25),.10,-.3);put(B(.02),paper(.45),.20,-.3);put(B(.2),whoosh(.5,500,1400),.10,.2)
        put(B(.12),noise(2.4,160,1000,.5),.13,.1)
        for j in range(3):put(B(.45+j*.13),thud(.2),.15,-.35);put(B(.45+j*.13),wood(330,.08),.13,-.35)
        for j in range(4):put(B(.34+j*.19),pop(620+j*60),.09,(-.3+j*.2))
    if k==5:
        for j in range(4):put(g+.5+j*.16,thud(.25),.16);put(g+.5+j*.16,wood(300+j*40,.09),.12)
        for j in range(20):put(B(.02+j*.041),tick(1700+j*45),.075,(-1)**j*.4)
        put(B(.12),creak(1.2,30,60),.016);put(B(.55),whoosh(.7,400,1500),.09);spark(B(.62),6,.09,.045)
    if k==7:
        put(g+.4,thud(.25),.09)
        for j in range(2):put(g+.72+j*.42,buzz(.26),.05)
        put(B(.13),whoosh(.6,700,300),.08,-.2);put(B(.41),wood(330,.12),.15,-.4);put(B(.3),cloth(1.5),.17,.2);put(B(.84),thud(.3),.09,.2)
        for x,f in [(.45,2700),(.75,3050),(1.05,2800)]:bird(B(x),.03,f,-.4)
    if k==8:
        put(g+.5,creak(.3,35,28),.015);put(B(.02),paper(.6),.15)
        for j in range(11):put(B(.12+j*.075),paper(.12),.09,.1);put(B(.13+j*.075),tick(1500),.05,.1)
        for j in range(3):put(B(.3+j*.27),paper(.6),.13,(-1)**j*.2)
        put(B(1),tone(1318.5,1.2,5,((1,1),(3,.1))),.04)
    if k==9:
        for j in range(6):put(g+.35+j*.32,noise(.2,700,2600,.3),.085,-.2);put(g+.4+j*.32,tick(1900),.04,-.2)
        put(B(.27),whoosh(.5,900,300),.09,-.2);put(B(.4),tone(392,.4,9),.05,-.2);put(B(.6),wood(300,.13),.15,-.4)
        put(B(.62),paper(.7),.15,.1)
        for j in range(12):put(B(.68+j*.026),wood(1250+j*35,.05),.09,.35)
    if k==10:
        for j in range(2):put(g+.55+j*.6,buzz(.36),.06);put(g+.55+j*.6,notif(880),.035)
        put(B(.18),tick(1200),.15,.1);put(B(.2),whoosh(.7,300,1000),.14)
        for j in range(4):put(B(.37+j*.06),cloth(.25),.07,(-.45+j*.3))
        for j in range(5):put(B(.53+j*.05),coin(2300+j*170),.05,(-.4+j*.2))
        put(B(.7),pour(1.0),.12,.2);put(B(1.0),coin(2500),.045,.2)
    if k==11:
        for j in range(12):put(B(.05+j*.026),key(),.10,-.3)
        put(B(.4),tick(1300),.12,-.2);put(B(.42),whoosh(.4,600,2000),.14,-.1);put(B(.5),grains(.4,14,2200,6500),.07,.2)
        for j in range(5):put(B(.6+j*.05),wood(650+j*60,.05),.08,.3)
        beat(B(.8),.24);beat(B(.8)+1.0,.18);spark(B(.76),5,.13,.045)
    if k==12:
        put(g+.4,thud(.25),.08)
        for j in range(8):put(g+.55+j*.06,tick(1800+j*40),.035)
        put(B(.12),wood(900,.07),.16);put(B(.26),wood(600,.08),.13);put(B(.33),notif(1174.7),.055);put(B(.42),whoosh(.7,250,900),.13)
        put(B(.5),crickets(2.6),.022,.3);put(B(.58),cloth(.5),.08,-.3);put(B(.75),thud(.35),.20,-.3);put(B(.75),wood(230,.14),.13,-.3)
        put(B(.84),creak(.55,50,80),.04,.1)
    if k==13:
        put(g+.5,crickets(1.5),.012,-.3);put(B(0),breeze(3.6),.09)
        for x,f,p in [(.35,2700,-.4),(.55,3100,.4),(.72,2850,-.2),(.9,3000,.3)]:bird(B(x),.032,f,p)
        put(B(.4),tone(523.3,2.4,1.8),.045);put(B(.6),tone(784,2.0,2),.03)
    # ауысулар
    if s['tl']:
        e=END[k]-s['tl'];L_={1:lambda:whoosh(.5,300,1500),2:lambda:np.concatenate([wood(210,.14),whoosh(.45,300,1100)*.8]),3:lambda:noise(.55,150,1500,.5),4:lambda:noise(.6,220,2200,.5),7:lambda:cloth(.75),8:lambda:paper(.75),9:lambda:whoosh(.6,350,1200),10:lambda:noise(.7,300,1500,.5),11:lambda:whoosh(.7,250,900),12:lambda:noise(.8,180,900,.5),13:lambda:whoosh(.75,200,700)}[k]()
        put(e-.03,L_,.20 if k<6 else .15)
# --- 6: пауза
g=ST[6];put(g,whoosh(.6,900,200),.10);put(g+.75,paper(1.0),.26,.1)
for i,x in enumerate([1.42,1.62,1.98,2.52]):put(g+x,wood([420,440,470,392][i],.1),.09)
put(g+2.55,tone(392,2.4,1.9),.06);put(END[6]-.65,whoosh(.8,200,900),.13)
bird(END[6]-.1,.022,2700,-.3)
# --- 14: аят
g=ST[14];put(g+.1,breeze(6.4),.10)
for j in range(9):put(g+.9+j*.5,grains(.35,9,2200,7000,120),.035,(-1)**j*.3)
put(g+.75,paper(.5),.08);put(g+1,tone(392,3.2,1.2),.04);put(g+3.3,tone(587.3,3,1.3),.035);bird(g+4.6,.022,2800,.3);put(END[14]-.68,paper(.8),.2)
# --- 15: соңы
g=ST[15];put(g+.15,thud(.3),.13)
for i in range(12):put(g+.4+i*.143,drop(480+i*32,.13),.075,-.3 if i<5 else .3);put(g+.45+i*.143,noise(.1,1800,6000,.4),.035)
put(g+3.6,paper(.9),.17)
SQ=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5,1568,1760,2093,2349]
for i in range(12):put(g+4.35+i*.105,tone(SQ[i],1.3,4.5,((1,1),(3,.08))),.05,np.sin(i*np.pi/6)*.4);put(g+4.3+i*.105,grains(.16,8,2200,7000),.05,np.sin(i*np.pi/6)*.4)
put(g+5.3,tone(392,2.8,1.4),.05);bird(g+6.3,.03,2750,-.35);bird(g+7.7,.026,3000,.35)
put(g+8.4,whoosh(.45,400,1300),.12);put(g+8.75,wood(620,.08),.14);bird(g+10.1,.022,2800,.2)
# жеңіл кеңістік
n=int(.9*SR);ir=np.stack([bp(R.normal(size=n),300,6000)*np.exp(-t_(.9)*7) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mix[:,c],ir[:,c])[:len(mix)] for c in(0,1)],1);m=(mix+.2*wet)[:int(T*SR)]
m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
m=np.tanh(m/abs(m).max()*1.9);m*=.8/abs(m).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=[20*np.log10(np.sqrt((m[int(a*SR):int((a+.5)*SR)]**2).mean())+1e-9) for a in np.arange(0,T-.5,.5)];print('ұзақтығы',T,'ең тыныш/қатты 0.5с дБ',round(min(r)),round(max(r)))

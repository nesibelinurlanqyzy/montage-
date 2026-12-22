# Дыбыс эффектілері: src/timeline.ts уақыттарымен дәл синхрон. Бәрі нөлден синтезделеді (авторлық құқықсыз).
import re,wave,sys
import numpy as np
SR=48000;N=25*SR;rs=np.random.RandomState(7)
src=open('src/timeline.ts').read()
T={k:float(v) for k,v in re.findall(r'(\w+): ([\d.]+)',src)}
dry=np.zeros((N+SR*4,2));wet=np.zeros_like(dry);hits=[]
def put(x,t,g=1,pan=0,rv=.25,name=''):
    i=int(max(0,t)*SR); a=(pan+1)*np.pi/4; st=np.stack([x*np.cos(a),x*np.sin(a)],1) if x.ndim==1 else x
    n=min(len(st),len(dry)-i); dry[i:i+n]+=st[:n]*g; wet[i:i+n]+=st[:n]*g*rv; hits.append((round(t,2),name))
tt=lambda d:np.arange(int(d*SR))/SR
def bp(x,f1,f2):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X*=1/(1+(f1/np.maximum(f,1))**4)*1/(1+(f/f2)**4);return np.fft.irfft(X,len(x))
norm=lambda x:x/np.abs(x).max()
def whoosh(d=.9,peak=.6,lo=250,hi=5200):
    # шу жолақтары арасында жүзетін сүзгі; pan солдан оңға
    t=tt(d);n=rs.randn(len(t));c=np.geomspace(lo,hi,9);u=np.clip(t/(d*peak),0,1);v=np.clip((t-d*peak)/(d*(1-peak)),0,1)
    pos=(u**1.6)*(1-v*.55)*8;out=sum(bp(n,f*.7,f*1.4)*np.exp(-((pos-i)/1.5)**2) for i,f in enumerate(c))
    env=np.where(t<d*peak,u**2.4,(1-v)**2);x=norm(out*env);p=t/d*1.1-.55;return np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)
def metal(f0=190,d=2.2,heavy=1.):
    t=tt(d);r=[1,1.51,2.03,2.76,3.42,4.17,5.40,6.33,7.92,9.1];x=sum(np.sin(2*np.pi*f0*k*t+i)*np.exp(-t*(1.8+i*1.1))/(1+i*.35) for i,k in enumerate(r))*.35
    sub=np.sin(2*np.pi*(46*t+34*(1-np.exp(-t*22))/22*2))*np.exp(-t*5)*1.5*heavy
    cl=bp(rs.randn(len(t)),900,9000)*np.exp(-t*70)*.9;th=bp(rs.randn(len(t)),60,400)*np.exp(-t*16)*1.6*heavy
    return norm(x+sub+cl+th)
def bell(f,d=2.4,b=1.):
    t=tt(d);return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,2.2),(2.0,.55*b,3),(3.01,.35*b,4.5),(4.2,.22*b,7),(5.43,.14*b,9)))*np.minimum(1,t*900)/2
def sparkle(d=1.1,n=26,up=True):
    x=np.zeros((int((d+.8)*SR),2));sc=np.array([0,2,4,7,9,12,14,16,19,21,24])
    for i in range(n):
        u=i/n;f=1568*2**(sc[min(10,int((u if up else 1-u)*10+rs.rand()*2))]/12);b=bell(f,.7,.4)*np.exp(-tt(.7)*5)*(.4+.6*rs.rand());j=int((u*d+rs.rand()*.03)*SR);a=rs.rand()*np.pi/2;x[j:j+len(b)]+=b[:,None]*[np.cos(a),np.sin(a)]
    return norm(x)
def jingle(d=.5):
    # сілкінген қоңырау (sleigh bells)
    t=tt(d);return norm(sum(np.sin(2*np.pi*f*t+rs.rand()*6)*np.exp(-t*(9+rs.rand()*8)) for f in rs.uniform(4200,9800,22))*np.minimum(1,t*400)+bp(rs.randn(len(t)),5000,12000)*np.exp(-t*26)*3)
def click(f=2100):
    t=tt(.09);return norm(np.sin(2*np.pi*f*t)*np.exp(-t*90)+bp(rs.randn(len(t)),2500,9000)*np.exp(-t*260)*.8)
def slash():
    t=tt(.32);n=rs.randn(len(t));return norm((bp(n,2500,5000)*np.exp(-((t-.08)/.06)**2)+bp(n,5000,11000)*np.exp(-((t-.17)/.07)**2)))
def shimmer(d=.9):
    t=tt(d);x=bp(rs.randn(len(t)),6000,13000)*np.sin(np.pi*t/d)**2;return norm(x+.5*np.std(x)*np.sin(2*np.pi*(1800*t+1500*t*t))*np.sin(np.pi*t/d)**2)
def ding():
    x=np.zeros(int(1.8*SR))
    for f,o in((1046.5,0),(1568,.11)): b=bell(f,1.6,.5);j=int(o*SR);x[j:j+len(b)]+=b[:len(x)-j]
    return norm(x)
def jr(t0,n,g,step=.16):
    for i in range(n): put(jingle(),t0+i*step,g*(1 if i%2==0 else .6),(-1)**i*.35,.4,'қоңырау')
S=T
# 1
put(whoosh(1.3,.75,300,6500),0,.38,rv=.4,name='whoosh');put(sparkle(1.2,34),.15,.2,rv=.5,name='жылтыр')
put(metal(260,2,.6),S['logoSolid'],.42,rv=.45,name='соққы');put(whoosh(.5,.6),S['title']-.15,.2,name='whoosh');jr(S['title']+.15,5,.10);put(shimmer(),S['logoSweep'],.06,rv=.4,name='жарық')
# 2
put(whoosh(.75,.82,200,5000),S['pctHit']-.62,.55,name='whoosh');put(metal(130,3,1.3),S['pctHit'],.85,rv=.5,name='АУЫР СОҚҚЫ');put(sparkle(.6,18,False),S['pctHit']+.05,.12,rv=.5,name='ұшқын');put(shimmer(1),S['pctSweep'],.11,rv=.4,name='жарық');put(sparkle(.7,14),S['pctSweep']+.25,.10,rv=.5,name='жылтыр')
# 3-5
for i,s in enumerate(('s3','s4','s5')):
    b=S[s];put(whoosh(1.0,.45),b-.3,.42,name='whoosh');put(click(1500),b+S['name'],.16,name='клик');put(click(1900),b+S['old'],.2,.1,name='клик')
    put(slash(),b+S['strike']-.02,.3,rv=.3,name='сызу');put(metal([210,185,235][i],1.8,.8),b+S['price']+.12,.52,rv=.4,name='баға соққысы');put(sparkle(.6,16),b+S['sweep'],.10,rv=.5,name='жылтыр')
b=S['s3']
for i in range(9): put(click(2300+i*70),b+1.05+i*.17,.07,(i%3-1)*.3,.1,'цифрлық клик')
put(ding(),b+S['check'],.34,rv=.45,name='ДАЙЫН')
put(metal(330,1.6,.3),S['s4']+1.03,.26,rv=.45,name='қалқан құсбелгісі')
t=tt(2.6);put(bp(rs.randn(len(t)),3000,9500)*np.sin(np.pi*np.clip(t/2.6,0,1))**.7*(.75+.25*np.sin(2*np.pi*11*t))*.28,S['s5']+.95,.13,rv=.2,name='тонер')
# 6
for i in range(3): put(whoosh(.7,.6),S['s6']-.12+i*.14,.3,name='whoosh')
put(metal(165,2.4,1),S['save']+.25,.62,rv=.45,name='соққы');put(whoosh(.45,.6),S['saveWord']-.1,.18,name='whoosh');put(click(1700),S['until'],.2,name='клик');jr(S['until']+.1,7,.12);put(sparkle(.9,20),20.4,.11,rv=.5,name='жылтыр')
# 7
put(whoosh(1.0,.85,300,6500),S['s7']-.32,.42,name='whoosh');put(sparkle(.75,26),S['s7']-.15,.17,rv=.5,name='жылтыр');put(metal(260,1.8,.7),S['finalSolid'],.42,rv=.45,name='логотип')
for k,f in(('w1',196),('w2',220),('w3',262)): put(metal(f,1.6,1),S[k]+.12,.5,rv=.4,name=k)
def brass(f,d):
    t=tt(d);e=np.minimum(1,t/.05)*np.exp(-t*1.1);return sum(np.sin(2*np.pi*f*(1+dt)*k*t)*np.exp(-k*(.22+t*.35))/k**.4 for k in range(1,9) for dt in(-.002,0,.0025))*e
ch=sum(brass(f,1.9) for f in(130.8,196,261.6,329.6,392,523.3));put(norm(ch),S['w3']+.14,.34,rv=.6,name='САЛТАНАТТЫ АККОРД')
for i,f in enumerate((1046.5,1318.5,1568,2093)): put(bell(f,1.8),S['w3']+.14+i*.09,.13,(i-1.5)*.35,.6,'қоңырау')
jr(S['w3']+.2,6,.09,.15)
# реверберация
t=tt(2.0);ir=rs.randn(len(t),2)*np.exp(-t*3.6)[:,None];ir=np.stack([bp(ir[:,c],250,7000) for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
L=1<<int(np.ceil(np.log2(len(wet)+len(ir))));rv=np.stack([np.fft.irfft(np.fft.rfft(wet[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:len(wet)] for c in(0,1)],1)
x=(dry+rv*.9)[:N];x=np.tanh(x*1.35);f=int(.35*SR);x[-f:]*=np.linspace(1,0,f)[:,None]**1.3;x*=.89/np.abs(x).max()
w=wave.open('public/sfx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
print(sorted(hits))
for s in range(25): print(s,round(20*np.log10(np.sqrt((x[s*SR:(s+1)*SR]**2).mean())+1e-9),1),end=' | ')

"""2D сұйықтық симуляциясы: от пен бу (баяу қозғалыс). python3 fluid.py fire|steam"""
import numpy as np,cv2,sys
K=sys.argv[1];W,H=(320,512);N=dict(fire=212,steam=300)[K];sub=2;pre=dict(fire=80,steam=260)[K];UP=dict(fire=1.5,steam=.9)[K]
r=np.random.default_rng(3 if K=='fire' else 9)
kx=np.fft.rfftfreq(W)*2*np.pi;ky=np.fft.fftfreq(H)*2*np.pi;KX,KY=np.meshgrid(kx,ky);K2=KX**2+KY**2;K2[0,0]=1
X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32));u=np.zeros((H,W),np.float32);v=u.copy();T=u.copy()
adv=lambda a,k=1.:cv2.remap(a,X-u*k,Y-(v-UP)*k,cv2.INTER_LINEAR if K=='steam' else cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
nz=[cv2.resize(r.standard_normal((40,12)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC) for _ in range(3)]
src=np.exp(-((Y-(H-26))/9)**2);fade=np.clip((Y-20)/90,0,1)*np.clip((H-4-Y)/12,0,1)
for f in range(-pre,N):
    for s in range(sub):
        t=(f*sub+s);n=np.roll(nz[0],-int(t*1.1),0)+np.roll(nz[1],int(t*.7),0)
        if K=='fire':
            em=np.clip(.55+.75*n,0,1.6);T=np.maximum(T,src*em);buoy=.115;cool=.0062;vort=.07
        else:
            em=np.clip(.35+.6*n,0,1)*np.exp(-((X-W/2)/70)**2);T=np.maximum(T,src*em*.9);buoy=.012;cool=.0012;vort=.0
        w=(np.roll(v,-1,1)-np.roll(v,1,1)-np.roll(u,-1,0)+np.roll(u,1,0))/2;a=np.abs(w);gx=(np.roll(a,-1,1)-np.roll(a,1,1))/2;gy=(np.roll(a,-1,0)-np.roll(a,1,0))/2;m=np.sqrt(gx*gx+gy*gy)+1e-4
        u+=vort*gy/m*w;v-=vort*gx/m*w;v-=buoy*T;u+=(.012 if K=='fire' else .006)*np.roll(nz[2],-int(t*1.6),0)
        u,v=adv(u)*.995,adv(v)*.995;T=np.clip(adv(T),0,2);T=np.maximum(T-cool*(1+1.2*T if K=='fire' else 1),0)*(.2+.8*fade)**.06
        U,V=np.fft.rfft2(u),np.fft.rfft2(v);D=(KX*U+KY*V)/K2;u=np.fft.irfft2(U-KX*D,(H,W)).astype(np.float32);v=np.fft.irfft2(V-KY*D,(H,W)).astype(np.float32)
        u*=fade**.05;v*=fade**.05
    if f>=0:
        o=cv2.resize(cv2.GaussianBlur(T*fade,(0,0),.8 if K=='fire' else 1.6),(W*2,H*2),interpolation=cv2.INTER_CUBIC);cv2.imwrite(f'sim/{K}/{f:04d}.png',(np.clip(o/1.3,0,1)*255).astype(np.uint8))

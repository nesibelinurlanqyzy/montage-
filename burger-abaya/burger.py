from lib import *
Z=dict(bot=0.,sauce=.355,let=.43,tom=.52,pick=.60,pat=.815,cheese=.965,sauce2=1.055,top=1.20)
def build():
    B={};bp,buv=bun_bottom();mc,mk=mat_crust(),mat_crumb();e=B['bot']=empty('bot');o=polar('bbot',bp,buv,mc);o.parent=e
    cp,cuv=disc_cap(bp[0],bp[0,:,2].mean(),amp=.03);o=polar('bcap',cp,cuv,mk);o.parent=e
    sm=mat_sauce();e=B['sauce']=empty('sauce');P=sauce_pool(4,.90,.055);o=polar('sc',P,P[...,:2],sm);o.parent=e
    e=B['let']=empty('let');lm=mat_lettuce()
    for i,(s,R,z,am) in enumerate(((1,1.27,0,.75),(5,1.20,.035,.8))): P,uv=lettuce(s,R,am);o=polar(f'let{i}',P,uv,lm);o.location.z=z;o.parent=e
    for i in range(3):
        a=math.radians(-100+i*122);hf=img(f'tomato{i%2}_h.png').astype(np.float32)/65535;P,uv=slab(.60,.085,lambda x,y:(lambda c:np.stack([.5+.492*c[0]/np.maximum(1,np.hypot(*c)),.5+.492*c[1]/np.maximum(1,np.hypot(*c))],-1))((x,y)),seed=i+2,hf=hf,ha=.05,wob=.02)
        e=B[f'tom{i}']=empty(f'tom{i}');o=polar('t',P,uv,B.setdefault('_m',{}).setdefault(i%2,mat_tomato(i%2)));o.parent=e;e['home']=(.47*math.cos(a),.47*math.sin(a),Z['tom']+.018*i);e.rotation_euler=(.05*math.sin(a),-.05*math.cos(a),i*1.3)
    B.pop('_m');pm=mat_pickle();op=img('cuke_Opacity.png');op=op if op.ndim==2 else op[...,0];n,lab,st,cen=cv2.connectedComponentsWithStats((op>128).astype(np.uint8));hf=G(img('cuke_Displacement.jpg').astype(np.float32).reshape(op.shape[0],op.shape[1],-1)[...,0]/255,2)
    ids=[i for i in range(1,n) if st[i,4]>50000]
    for i in range(5):
        k=ids[i%len(ids)];x0,y0,w,h,_=st[k];cx,cy=cen[k];Hh=op.shape[0];ys,xs=np.where(lab==k);an=np.arctan2(-(ys-cy),xs-cx);rd=np.hypot(xs-cx,ys-cy);bins=((an+np.pi)/(2*np.pi)*180).astype(int)%180;pr=np.zeros(180);np.maximum.at(pr,bins,rd)
        pr=np.convolve(np.r_[pr[-4:],pr,pr[:4]],np.ones(5)/5,'same')[4:-4]
        def uvf(x,y):
            r=np.hypot(x,y);a=np.arctan2(y,x);q=np.interp((a+np.pi)/(2*np.pi)*180,np.arange(181),np.r_[pr,pr[0]])*.965*np.minimum(r,1);return np.stack([(cx+q*np.cos(a))/op.shape[1],1-(cy-q*np.sin(a))/Hh],-1)
        P,uv=slab(.27,.062,uvf,ns=(40,10,40),nt=260,seed=i,hf=hf,ha=.03,wob=.02,bend=.12);o=polar('p',P,uv,pm);a=math.radians(-60+i*72);e=B[f'pick{i}']=empty(f'pick{i}');o.parent=e
        e['home']=(.70*math.cos(a),.70*math.sin(a),Z['pick']+.03);e.rotation_euler=(.12*math.sin(a),-.12*math.cos(a),i*1.7)
    e=B['pat']=empty('pat');P,uv=patty();o=polar('patty',P,uv,mat_beef());o.parent=e
    c,f=cheese(1.);o=mesh('cheese',c,f,None,mat_cheese());o.parent=e;o.location.z=.234;B['_cheese']=o
    e=B['sauce2']=empty('sauce2');P=sauce_pool(8,1.10,.07,drip=1.);o=polar('sc2',P,P[...,:2],sm);o.parent=e
    e=B['top']=empty('top');P,uv,N=bun_top();o=polar('btop',P,uv,mc);o.parent=e;cp,cuv=disc_cap(P[-1],P[-1,:,2].mean()+.01,amp=.03);o2=polar('tcap',cp,cuv,mk);o2.data.flip_normals();o2.parent=e;seeds_on(P,N,mat_seed(),e)
    for k,o in B.items():
        if k[0]=='_':continue
        if 'home' not in o:o['home']=(0,0,Z.get(k,0))
        o.location=o['home']
    return B

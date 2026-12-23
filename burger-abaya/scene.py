"""BURGER NA ABAYA — 20 с жарнама. python3 scene.py <A|B> <ені> <spp> <шығыс папка> <кадрлар: 0,50,.. немесе a-b[:қадам]>
A: 0–209 (гриль, чеддер), B: 210–599 (ұшу, жиналу, финал)"""
import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
from burger import build,Z
from mathutils import Vector,Quaternion,Euler
PART,W,SPP,OUT,FR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
if '-' in FR: a,b=FR.split(':')[0].split('-');FRAMES=list(range(int(a),int(b)+1,int(FR.split(':')[1]) if ':' in FR else 1))
else: FRAMES=[int(x) for x in FR.split(',')]
os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);S=setup(W,W*16//9,SPP);S.cycles.adaptive_threshold=.05;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=2
S.render.use_motion_blur=True;S.render.motion_blur_shutter=.35
def bg(inner,outer,cx=.5,cy=.55,rad=.62,st=1.,amb=(.05,.03,.016)):
    n=S.world.node_tree;N=n.nodes;L=n.links;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(-cx,-cy*1.5,0);mp.inputs['Scale'].default_value=(1,1.5,0)
    ln=N.new('ShaderNodeVectorMath');ln.operation='LENGTH';mr=N.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHERSTEP';mr.inputs[2].default_value=rad
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*inner,1);mx.inputs[7].default_value=(*outer,1);lp=N.new('ShaderNodeLightPath');m2=N.new('ShaderNodeMix');m2.data_type='RGBA';m2.inputs[6].default_value=(*amb,1)
    L.new(tc.outputs['Window'],mp.inputs[0]);L.new(mp.outputs[0],ln.inputs[0]);L.new(ln.outputs['Value'],mr.inputs[0]);L.new(mr.outputs[0],mx.inputs[0]);L.new(lp.outputs['Is Camera Ray'],m2.inputs[0]);L.new(mx.outputs[2],m2.inputs[7]);L.new(m2.outputs[2],N['Background'].inputs[0]);N['Background'].inputs[1].default_value=st
def card(name,kind,w,h,st,off=0):
    """симуляция түсірілген жазықтық: от (сәуле) немесе бу"""
    im=bpy.data.images.load(os.path.join(HERE,f'sim/{kind}/0000.png'),check_existing=False);im.colorspace_settings.name='Non-Color';im.source='FILE'
    m=M(name);t=m.add('TexImage',extension='EXTEND');t.image=im;m.set(t,0,m.add('UVMap').outputs[0]);ux=m.add('SeparateXYZ',{0:m.add('UVMap').outputs[0]}).outputs[0];ed=m.math('MULTIPLY',m.add('MapRange',{0:ux,1:.02,2:.24},interpolation_type='SMOOTHSTEP').outputs[0],m.add('MapRange',{0:ux,1:.98,2:.76},interpolation_type='SMOOTHSTEP').outputs[0]);v=m.math('MULTIPLY',t.outputs[0],ed) if kind=='fire' else t.outputs[0];tr=m.add('BsdfTransparent')
    if kind=='fire':
        r=m.add('ValToRGB',{0:v});e=r.color_ramp;e.elements[0].position=.05;e.elements[0].color=(0,0,0,1);e.elements[1].position=.95;e.elements[1].color=(1,.62,.16,1)
        for p,c in((.18,(.035,.003,.0,1)),(.36,(.24,.030,.001,1)),(.56,(.62,.13,.006,1)),(.76,(.92,.34,.03,1))): x=e.elements.new(p);x.color=c
        em=m.add('Emission',{0:r.outputs[0],1:st});sh=m.add('AddShader',{0:tr.outputs[0],1:em.outputs[0]})
    else:
        em=m.add('Emission',{0:(1,.76,.48),1:st});sh=m.add('MixShader',{0:m.math('MULTIPLY',m.math('POWER',v,1.25 if PART=='B' else 1.5),.55 if PART=='B' else .26),1:tr.outputs[0],2:em.outputs[0]})
    m.done(sh);o=mesh(name,[(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],m.m,False);o.visible_shadow=False;o.visible_diffuse=False;o['k']=kind;o['off']=off;o['im']=im.name;return o
def cards(f,L):
    for j,o in enumerate(L):
        im=bpy.data.images[o['im']];i=f+o['off'];p=lambda k:os.path.join(HERE,f"sim/{o['k']}/{int(k):04d}.png")
        if o['k']=='steam': i%=598;i=i if i<300 else 598-i;im.filepath=p(i)
        else:
            # цикл түйісінде 24 кадрлық жұмсақ ауысу
            n=212;c=round(i/n);q=i-c*n;i%=n
            if c>=1 and abs(q)<12:
                from PIL import Image as PI
                w=float(ss(-12,12,q));A=PI.open(p(n-1-abs(q) if q>=0 else n+q)).convert('L');T=PI.open(p(abs(q))).convert('L');t=os.path.join(OUT,f'../fx/{f:04d}_{j}.png');PI.blend(A,T,w).save(t);im.filepath=os.path.abspath(t)
            else: im.filepath=p(i)
        im.reload()
def spline(K,f):
    """монотонды тегіс интерполяция (Catmull-Rom)"""
    t=[k[0] for k in K];V=np.array([np.hstack(k[1:]) for k in K],float);i=int(np.clip(np.searchsorted(t,f,'right')-1,0,len(t)-2))
    D=np.gradient(V,np.array(t,float),axis=0);D[0]=D[-1]=0;h=t[i+1]-t[i];u=np.clip((f-t[i])/h,0,1)
    return (2*u**3-3*u**2+1)*V[i]+(u**3-2*u**2+u)*h*D[i]+(-2*u**3+3*u**2)*V[i+1]+(u**3-u**2)*h*D[i+1]
cam=camera(85,2.8);KEY=[]
KEYCAM=lambda f:key(cam,f)
def key(o,f):
    for p in('location','rotation_quaternion' if o.rotation_mode=='QUATERNION' else 'rotation_euler','scale'):o.keyframe_insert(p,frame=f)
if PART=='A':
    bg((.10,.028,.006),(.004,.002,.001),.5,.62,.75)
    P,uv=patty(amp=.62);mb=mat_beef(hot=1);pat=polar('patty',P,uv,mb);pat.location.z=.20;TOP=.20+.185
    # терінің майлы толқыны
    nt=mb.node_tree;ns=[n for n in nt.nodes if n.type=='TEX_NOISE'][0];ns.noise_dimensions='4D';ns.inputs['Scale'].default_value=7
    # гриль торы
    mi=M('iron');n=mi.noise(18,5);mi.done(mi.bsdf(color=(.018,.015,.013),rough=mi.ramp(n,.3,.7,.28,.6),metal=.6,normal=mi.bump(n,.35,.02),coat=.2,coatr=.2,ecol=(1,.12,.01),estr=mi.math('MULTIPLY',mi.ramp(mi.add('SeparateXYZ',{0:mi.add('NewGeometry').outputs['Position']}).outputs[2],-.16,-.02,1,0),.12)))
    th=np.linspace(0,2*np.pi,40,endpoint=False);yy=np.linspace(-7,7,90)
    for i in range(-9,10):
        x=.34*i;c=np.stack([x+.062*np.sign(np.cos(th))*np.abs(np.cos(th))**.6+0*yy[:,None],np.repeat(yy[:,None],40,1),-.075+.075*np.sign(np.sin(th))*np.abs(np.sin(th))**.6+0*yy[:,None]],-1);polar('bar',c,c[...,:2],mi.m)
    # шоқ
    mc=M('coal');n=mc.noise(2.6,5,.65);g=mc.ramp(n,.44,.66);rr=mc.add('ValToRGB',{0:g});e=rr.color_ramp;e.elements[0].color=(0,0,0,1);e.elements[1].color=(1,.36,.02,1);x=e.elements.new(.45);x.color=(.85,.09,.006,1)
    mc.done(mc.bsdf(color=(.03,.026,.024),rough=.9,normal=mc.bump(mc.noise(14,5),.6,.05),ecol=rr.outputs[0],estr=1.25))
    g=np.random.default_rng(2);a,b=np.meshgrid(np.linspace(0,np.pi,40),np.linspace(0,2*np.pi,60,endpoint=False),indexing='ij');C=np.stack([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)],-1)
    cm=[]
    for i in range(5):
        q=C*(1+.18*np.sin(3*C[...,:1]+i)*np.sin(2.5*C[...,1:2]+2*i)+.10*np.sin(6*C[...,2:]+i)*np.sin(5*C[...,:1]));q=np.sign(q)*np.abs(q)**.8;cm.append(polar(f'coal{i}',q,q[...,:2],mc.m).data)
    for o in [o for o in bpy.data.objects if o.name.startswith('coal')]: bpy.data.objects.remove(o)
    for i in range(190):
        o=bpy.data.objects.new('coal',cm[i%5]);S.collection.objects.link(o);o.location=(g.uniform(-3.4,3.4),g.uniform(-2.5,6),-1.15+g.uniform(-.12,.14));s=g.uniform(.17,.30);o.scale=(s,s*g.uniform(.8,1.2),s*.8);o.rotation_euler=g.uniform(0,6.3,3)
    FI=[]
    for i,(x,y,w,h,st,of) in enumerate(((-1.0,1.9,3.3,4.6,.85,0),(1.25,2.1,3.5,5.0,.8,83),(.1,2.9,5.2,6.6,.55,150),(.25,1.32,3.0,3.0,.6,40))):
        o=card(f'fire{i}','fire',w,h,st,of);o.location=(x,y,-.85);FI.append(o)
    st1=card('steam0','steam',2.0,2.9,.34,0);st1.location=(-.15,.75,.36);st2=card('steam1','steam',1.5,2.2,.24,120);st2.location=(.55,.95,.36);FI+=[st1,st2]
    # май көпіршіктері
    mf=M('fat');mf.done(mf.bsdf(color=(.50,.17,.035),rough=.05,coat=1.,coatr=.02,ior=1.5));hs=np.stack([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)],-1);bm=polar('bub',hs[:,::2],hs[:,::2,:2],mf.m);bme=bm.data;bpy.data.objects.remove(bm)
    tp=P[:225].reshape(-1,3);zz=P[:225,:,2]-G(P[:225,:,2],(9,14));q=np.where((zz<np.quantile(zz,.40)).ravel()&(tp[:,1]<.15)&(np.hypot(tp[:,0],tp[:,1])<.86)&(tp[:,2]>.13))[0]
    BU=[]
    for i in range(150):
        c=tp[g.choice(q)];o=bpy.data.objects.new('bub',bme);S.collection.objects.link(o);BU.append((o,c,g.uniform(.007,.022)*(1.4 if i%9==0 else 1),g.uniform(14,44),g.uniform(0,60)))
    SP=[]
    for i in range(16):
        o=bpy.data.objects.new('spit',bme);S.collection.objects.link(o);SP.append((o,np.array([g.uniform(-.8,.8),g.uniform(-.95,.1),TOP]),g.uniform(-.006,.006),g.uniform(-.008,.003),g.uniform(.016,.030),g.uniform(.005,.011),g.uniform(50,75),g.uniform(0,75)))
    mch=mat_cheese();ch0,cf=cheese(0.);ch=mesh('cheese',ch0,cf,None,mch);ch.hide_render=True
    area('key',(-2.6,-2.6,3.0),(0,-.4,.3),1.3,190,(1,.86,.68));area('rim',(1.8,3.0,2.0),(0,-.2,.3),1.4,260,(1,.60,.26));under=area('under',(0,.3,-.95),(0,.3,1),3.4,95,(1,.30,.06));area('fr',(1.6,-3.2,.5),(0,-.8,.2),1.2,70,(1,.78,.55))
    CAM=[(0,(-.78,-2.12,.90),(-.34,-.62,.36)),(60,(-.25,-2.50,.88),(-.08,-.54,.48)),(119,(.48,-3.05,.82),(.12,-.45,.60))]
    CAM2=[(120,(.85,-4.5,1.45),(.02,-.2,.70)),(152,(.62,-4.0,1.20),(.0,-.3,.52)),(180,(.20,-3.2,.86),(-.02,-.55,.36)),(209,(-.25,-2.75,.66),(-.10,-.65,.30))]
    def pose(f):
        k=spline(CAM if f<120 else CAM2,f);j=.004*np.array([math.sin(f*.09),math.sin(f*.07+1),math.sin(f*.11+2)]);look(cam,Vector(k[:3]+j),Vector(k[3:]));cam.data.dof.focus_distance=(Vector(k[3:])-cam.location).length-(.12 if f<120 else .10*ss(150,185,f)+.02);cam.data.dof.keyframe_insert('focus_distance',frame=f)
        if f>=120:
            t=(f-120)/30;z=TOP+.045+max(0,1.05*(1-ss(0,1,t)**1.0)) ;w=1-ss(.55,1.05,t);ch.location=(0,0,z);ch.rotation_mode='XYZ';ch.rotation_euler=(.22*w,-.16*w,.42+.25*w);key(ch,f)
        for o,c,s,L,p in BU:
            u=((f+p)%L)/L;k=s*(ss(0,.7,u)*(1+.06*math.sin(f*1.1+p)) if u<.96 else 0);o.location=Vector(c)+Vector((.004*math.sin(f*.3+p),0,.20-.0+k*.15));o.scale=(k,k,k*.8);key(o,f)
        for o,c,vx,vy,vz,s,L,p in SP:
            q=(f+p)%L;o.location=Vector((c[0]+vx*q,c[1]+vy*q,c[2]+vz*q-.00042*q*q));v=vz-.00084*q;on=s if (o.location.z>TOP-.01 and f<128) else 0;o.scale=(on,on,on*(1+abs(v)*14));key(o,f)
    def upd(f):
        cards(f,FI);ns.inputs['W'].default_value=f*.012;ch.hide_render=f<120
        under.data.energy=95*(1+.16*math.sin(f*.31)+.11*math.sin(f*.53+1)+.07*math.sin(f*.97));cam.data.lens=62 if f<120 else 60;cam.data.dof.aperture_fstop=2.5 if f<120 else 2.4
        if f>=120: setco(ch,cheese(float(ss(143,206,f)))[0])
    R0,R1=(0,211)
else:
    from skimage.measure import marching_cubes
    bg((.066,.024,.006),(.003,.002,.0015),.5,.56,.62);B=build();st=mesh('stone',[(-14,-14,0),(14,-14,0),(14,14,0),(-14,14,0)],[(0,1,2,3)],[(0,0),(6.4,0),(6.4,6.4),(0,6.4)],mat_stone(),False)
    # ұшу күйі: (орын, бұрыш, айналу жылдамдығы, жиналу кадры)
    FL=dict(top=((.10,.45,4.55),(-.38,.20,.2),(.0006,-.0008,.003),462),pat=((-.12,.1,3.05),(.40,.16,.3),(.0008,.0005,.0035),441),let=((.10,.35,1.55),(.42,-.16,0),(-.0007,.0008,.0035),400),bot=((-.05,.25,.42),(.24,.10,0),(.0004,-.0006,.003),374),
      tom0=((-1.02,-.72,2.02),(1.02,.30,.4),(.0012,.0018,.006),410),tom1=((.98,-.62,2.28),(1.12,-.42,1.2),(-.0014,.0016,.005),415),tom2=((.42,.85,2.35),(.85,.2,2.),(.0012,-.0012,.005),420),
      pick0=((-.88,-.55,3.72),(1.05,.35,0),(.003,.002,.009),424),pick1=((.95,-.35,3.55),(.8,-.5,1),(-.003,.003,.008),427),pick2=((.30,-1.02,3.92),(1.15,.1,2),(.002,-.003,.01),430),pick3=((-1.25,.35,3.0),(.6,.7,1),(.003,.002,.008),432),pick4=((1.28,.30,2.9),(1.,-.6,.5),(-.002,.002,.009),434))
    HOME={k:(Vector(o['home']),Vector(o.rotation_euler)) for k,o in B.items() if k[0]!='_'}
    sm=bpy.data.materials['sauce'];g=np.random.default_rng(6)
    # тұздық шашырауы: имплицит беті
    def blobs(seed,c,arms):
        r=np.random.default_rng(seed);L=[]
        for a in range(arms):
            d=r.standard_normal(3);d[2]=abs(d[2])*.8+.2;d/=np.linalg.norm(d);side=np.cross(d,r.standard_normal(3));side/=np.linalg.norm(side);ln=r.uniform(.45,.85);cv=r.uniform(-.35,.35)
            for q in np.linspace(0,1,13): L.append((d*ln*q+side*cv*math.sin(q*2.4)*ln,.070*(1-.74*q)*(1+.28*math.sin(q*9+a))+(.030 if q>.98 else 0),q,r.uniform(0,6.28)))
            for k in range(6): L.append((d*ln*r.uniform(1.12,1.55)+side*cv*ln*.7+r.standard_normal(3)*.10,r.uniform(.022,.055),1.2,r.uniform(0,6.28)))
        L+=[(r.standard_normal(3)*.05,.15,0,0)];return np.array(c),L
    SPL=[blobs(3,(.42,-.42,3.02),10),blobs(12,(-.62,-.15,2.42),8)];SO=[mesh(f'splash{i}',[(0,0,0),(1,0,0),(0,1,0)],[(0,1,2)],None,sm) for i in range(2)]
    def splash(i,f):
        c,L=SPL[i];o=SO[i];t0=214+i*14;ex=.45+.62*(1-math.exp(-(f-205-i*10)/38));sh=1-ss(370+5*i,400+5*i,f);o.hide_render=bool(sh<.02)
        if o.hide_render:return
        ps=np.array([p*ex*(1+.05*q*math.sin(f*.05+h))+np.array([0,0,-.05*q*((f-300)/90)]) for p,_,q,h in L]);rr=np.array([r*(1+.09*math.sin(f*.09+h)) for _,r,_,h in L])*sh**.5;ps*=.3+.7*sh
        n=150;e=1.42;ax=np.linspace(-e,e,n,dtype=np.float32);F=np.full((n,n,n),9.,np.float32);k=.042
        A=np.zeros((n,n,n),np.float32)
        for p,r in zip(ps,rr):
            m=r+.24;s=[slice(max(0,int((q-m+e)/(2*e)*(n-1))),min(n,int((q+m+e)/(2*e)*(n-1))+2)) for q in p]
            if min(q.stop-q.start for q in s)<2: continue
            x,y,z=np.meshgrid(*[ax[q] for q in s],indexing='ij');A[tuple(s)]+=np.exp(-(np.sqrt((x-p[0])**2+(y-p[1])**2+(z-p[2])**2)-r)/k)
        v,fc,_,_=marching_cubes(A,1.);v=v/(n-1)*2*e-e;tmp=mesh('tmp',v,fc[:,::-1],None,sm);old=o.data;o.data=tmp.data;bpy.data.objects.remove(tmp);bpy.data.meshes.remove(old)
        a=.0035*(f-210)*(1 if i==0 else -1);tgt=np.array([0,0,1.2 if i==0 else .6]);w=ss(362,402,f);o.location=Vector(c*(1-w)+tgt*w);o.rotation_euler=(0,0,a)
    area('key',(-3.6,-3.4,5.4),(0,0,1.6),1.7,400,(1,.85,.63));area('rim',(3.0,4.0,4.2),(0,0,1.6),1.8,760,(1,.58,.22));area('riml',(-3.6,3.2,1.6),(0,0,1.),1.2,330,(1,.47,.14));fill=area('fill',(3.4,-4.4,1.3),(0,0,1.2),2.6,190,(1,.80,.60));up=area('up',(0,-1.2,7.5),(0,0,2.5),3,40,(1,.80,.55))
    STM=[card('steam0','steam',2.9,4.2,.42,0),card('steam1','steam',2.3,3.4,.26,140)];STM[0].location=(-.25,1.5,.5);STM[1].location=(.65,1.7,.3)
    me=M('ember');me.done(me.add('Emission',{0:(1,.33,.05),1:16.}));a,b=np.meshgrid(np.linspace(0,np.pi,8),np.linspace(0,2*np.pi,10,endpoint=False),indexing='ij');q=np.stack([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)],-1);em=polar('ember',q,q[...,:2],me.m);emd=em.data;bpy.data.objects.remove(em);EM=[]
    for i in range(0): o=bpy.data.objects.new('ember',emd);S.collection.objects.link(o);EM.append((o,np.array([g.uniform(-3.6,3.6),g.uniform(3.2,7),g.uniform(0,6.5)]),g.uniform(.006,.014),g.uniform(.009,.02),g.uniform(0,6.28)))
    CAM=[(210,(-1.9,-4.0,1.55),(-.55,-.35,1.80)),(245,(.9,-4.1,1.95),(.35,-.40,2.15)),(282,(2.3,-3.75,3.05),(.15,-.15,2.95)),(318,(.5,-4.4,4.05),(-.02,-.10,3.72)),(350,(-1.5,-5.9,4.15),(0,0,3.05)),(392,(-1.1,-9.6,2.9),(0,0,1.95)),(438,(-.35,-9.9,2.15),(0,0,1.45)),(462,(0,-9.4,1.95),(0,0,1.30)),(480,(0.,-9.15,1.9),(0,0,1.27))]
    def orbit(f):
        u=np.clip((f-478)/121,0,1);a=-math.pi/2+math.radians(64)*(u*.55+.45*ss(0,1,u));d=9.15-3.0*ss(478,515,f)+4.05*ss(518,556,f);z=1.9-.42*ss(478,515,f)+.42*ss(518,556,f);lift=1.27-.12*ss(478,515,f)+1.03*ss(518,556,f);return np.array([d*math.cos(a),d*math.sin(a),z,0,0,lift])
    def pose(f):
        k=spline(CAM,f) if f<479 else orbit(f)
        if f<479: pass
        sh=.045*math.exp(-(f-462)/5.)*math.sin((f-462)*1.9) if f>=462 else 0;look(cam,Vector(k[:3])+Vector((0,0,sh)),Vector(k[3:])+Vector((sh*.4,0,sh)))
        t=Vector(k[3:]);d=(t-cam.location).length;cam.data.dof.focus_distance=float(lerp(d-.25,(Vector((0,0,1.0))-cam.location).length-.95,ss(380,440,f)));cam.data.dof.keyframe_insert('focus_distance',frame=f)
        q=f-462;sq=(.10*math.exp(-q/7)*math.cos(q*.55)+.018*(1-math.exp(-q/4))) if q>=0 else 0
        for n,(p,r,w,te) in FL.items():
            o=B[n];h,hr=HOME[n];p=Vector(p);bob=Vector((.03*math.sin(f*.045+p.x*3),.03*math.sin(f*.04+p.z*2),.05*math.sin(f*.05+p.x*5+p.z)));fr=Vector(r)+Vector(w)*(f-280);P0=p+bob-(Vector((0,0,1.15*float(ss(362,418,f)))) if n=='top' else Vector())
            t0=te-(40 if n!='top' else 46);u=np.clip((f-t0)/(te-t0),0,1);e=float(u*u*(3-2*u)) if n!='top' else float(1-(1-u)**1.0*(1-u**1.6));e=float(ss(0,1,u))
            H=Vector((h.x,h.y,h.z*(1-sq)));over=(1-e)*e*4*(.30 if n!='top' else .12)*Vector((0,0,1));o.location=P0.lerp(H,e)+over
            q0=Euler(fr).to_quaternion();q1=Euler(hr).to_quaternion();o.rotation_mode='QUATERNION';qq=q0.slerp(q1,e)
            if o.get('pq') and qq.dot(Quaternion(o['pq']))<0:qq.negate()
            o['pq']=tuple(qq);o.rotation_quaternion=qq;zs=1-sq*(.8 if n in('let','top') else .45);o.scale=(1+sq*.22,1+sq*.22,zs);key(o,f)
        for n,ta,tb in(('sauce',384,398),('sauce2',441,454)):
            o=B[n];h=HOME[n][0];v=float(ss(ta,tb,f));o.location=(0,0,h.z*(1-sq));o.scale=(max(v,.001),max(v,.001),max(.001,v*(1.6-.6*v)));key(o,f)
        for o,p,v,s,h in EM: o.location=(p[0]+.25*math.sin(f*.02+h),p[1],(p[2]+v*(f-210))%6.8);o.scale=(s,)*3;key(o,f)
    def upd(f):
        cards(f,STM);v=ss(478,515,f)
        for o in STM: o.hide_render=bool(v<.01);o.rotation_euler=(0,0,math.atan2(cam.location.x,-cam.location.y))
        b=math.atan2(cam.location.y,cam.location.x)+math.pi;STM[0].location=(1.5*math.cos(b)-.25,1.5*math.sin(b),.45);STM[1].location=(1.8*math.cos(b)+.4,1.8*math.sin(b),.25)
        for o,s in zip(STM,(.62,.40)): [n for n in o.data.materials[0].node_tree.nodes if n.type=='EMISSION'][0].inputs[1].default_value=s;[n for n in o.data.materials[0].node_tree.nodes if n.type=='MATH' and n.operation=='MULTIPLY' and not n.inputs[1].is_linked][0].inputs[1].default_value=.5*float(v)
        for i in range(2): splash(i,f)
        cam.data.lens=66;cam.data.dof.aperture_fstop=float(lerp(1.5,2.6,ss(380,440,f)))
        st.hide_render=f<330 and False
    R0,R1=(209,601)
S.view_settings.view_transform='Khronos PBR Neutral';S.view_settings.look='None';S.view_settings.exposure=float(os.environ.get('EXPO','0'))
lo,hi=max(R0,min(FRAMES)-2),min(R1,max(FRAMES)+2)
for f in range(lo,hi+1): pose(f);key(cam,f)
for m in bpy.data.materials:
    for n in (m.node_tree.nodes if m.node_tree else []):
        if n.type=='BSDF_PRINCIPLED':
            if True:n.subsurface_method='BURLEY'
            if os.environ.get('SSS')=='0':n.inputs['Subsurface Weight'].default_value=0
if os.environ.get('MB')=='0':S.render.use_motion_blur=False
if os.environ.get('LT')=='0':S.cycles.use_light_tree=False
if os.environ.get('BO'):S.cycles.max_bounces=S.cycles.glossy_bounces=int(os.environ['BO'])
for f in FRAMES:
    p=f'{OUT}/{f:04d}.png'
    if os.path.exists(p) and '-' in FR: continue
    t=time.time();S.frame_set(f);upd(f);S.cycles.seed=f;S.render.filepath=p;bpy.ops.render.render(write_still=True);print('F',f,round(time.time()-t,1),flush=True)

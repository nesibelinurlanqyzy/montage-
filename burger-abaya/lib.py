import bpy,numpy as np,cv2,os,math
from scipy.ndimage import gaussian_filter as G,map_coordinates
HERE=os.path.dirname(os.path.abspath(__file__));T=lambda n:os.path.join(HERE,'tex',n)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
lerp=lambda a,b,t:a+(b-a)*t
def harm(th,ks,seed,p=1.):
    r=np.random.default_rng(seed);o=0
    for k in ks:o=o+np.sin(k*th+r.uniform(0,6.28))*r.uniform(.5,1)/k**p
    return o
def noise2(shape,cells,seed,o=4,wrap=True):
    r=np.random.default_rng(seed);a=np.zeros(shape,np.float32)
    for i in range(o):
        k=[max(2,int(c*2**i)) for c in cells];g=r.standard_normal((k[0]+4,k[1])).astype(np.float32);g=np.concatenate([g,g[:,:4]],1)
        yy=np.linspace(1,k[0]+1,shape[0]);xx=np.linspace(0,k[1],shape[1],endpoint=False)
        a+=map_coordinates(g,np.meshgrid(yy,xx,indexing='ij'),order=1 if min(k)>400 else 3,mode='grid-wrap' if 0 else 'nearest')/1.9**i
    return a/a.std()
def img(name): return cv2.imread(T(name),cv2.IMREAD_UNCHANGED)
def samp(a,u,v,mirror=False):
    if mirror: u=1-np.abs((u%2)-1);v=1-np.abs((v%2)-1)
    return map_coordinates(a,[(1-v)*(a.shape[0]-1),u*(a.shape[1]-1)],order=1,mode='nearest')
# ---------- mesh
def grid_faces(n,m,wrap=True):
    i=np.arange(n-1)[:,None]*m;j=np.arange(m if wrap else m-1)[None];k=(j+1)%m
    return np.stack([i+j,i+m+j,i+m+k,i+k],-1).reshape(-1,4)
def mesh(name,co,faces,uv=None,mat=None,smooth=True,attrs={}):
    me=bpy.data.meshes.new(name);co=np.asarray(co,np.float32).reshape(-1,3);f=np.asarray(faces,np.int32);k=f.shape[1]
    me.vertices.add(len(co));me.vertices.foreach_set('co',co.ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.ravel())
    me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32))
    if uv is not None: me.uv_layers.new(name='UV').data.foreach_set('uv',np.asarray(uv,np.float32).reshape(-1,2)[f.ravel()].ravel())
    for a,v in attrs.items(): me.attributes.new(a,'FLOAT','POINT').data.foreach_set('value',np.asarray(v,np.float32).ravel())
    me.update(calc_edges=True)
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    if mat: me.materials.append(mat)
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def setco(o,co): o.data.vertices.foreach_set('co',np.asarray(co,np.float32).ravel());o.data.update()
def normals(P):  # (n,m,3) θ бойынша тұйық тор
    du=np.gradient(P,axis=0);dv=(np.roll(P,-1,1)-np.roll(P,1,1))/2;n=np.cross(du,dv);return n/(np.linalg.norm(n,axis=-1,keepdims=True)+1e-9)
# ---------- materials
class M:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.n=s.t.nodes;s.n.clear();s.out=s.n.new('ShaderNodeOutputMaterial')
    def add(s,ty,inp={},**kw):
        n=s.n.new('ShaderNode'+ty)
        for k,v in kw.items(): setattr(n,k,v)
        for k,v in inp.items(): s.set(n,k,v)
        return n
    def set(s,n,k,v):
        i=n.inputs[k]
        if isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,i)
        else: i.default_value=(tuple(v)+(1,) if isinstance(v,(tuple,list)) and len(v)==3 and i.type=='RGBA' else v)
    def tex(s,name,uv=None,scale=1,cs='sRGB',ext='EXTEND',attr=None):
        im=bpy.data.images.load(T(name),check_existing=True);im.colorspace_settings.name=cs
        n=s.add('TexImage',extension=ext);n.image=im
        u=uv or s.add('UVMap').outputs[0]
        if scale!=1:u=s.add('Mapping',{0:u,'Scale':(scale,)*3}).outputs[0]
        s.set(n,0,u);return n
    def math(s,op,a,b=0.,c=0.):
        n=s.add('Math',operation=op)
        for i,v in enumerate((a,b,c)): s.set(n,i,v)
        return n.outputs[0]
    def ramp(s,f,a,b,c=0.,d=1.): return s.add('MapRange',{0:f,1:a,2:b,3:c,4:d}).outputs[0]
    def noise(s,scale,det=4,rough=.55,co=None,dim='3D'):
        n=s.add('TexNoise',{'Scale':scale,'Detail':det,'Roughness':rough});n.noise_dimensions=dim
        s.set(n,'Vector',co or s.add('TexCoord').outputs['Object']);return n.outputs[0]
    def hsv(s,c,h=.5,sa=1.,v=1.): return s.add('HueSaturation',{'Color':c,'Hue':h,'Saturation':sa,'Value':v}).outputs[0]
    def mixc(s,a,b,f,mode='MIX'):
        n=s.add('Mix');n.data_type='RGBA';n.blend_type=mode;n.inputs[0].default_value=0
        s.set(n,0,f);s.set(n,6,a);s.set(n,7,b);return n.outputs[2]
    def bump(s,h,st=.3,d=.02,nrm=None):
        n=s.add('Bump',{'Height':h,'Strength':st,'Distance':d})
        if nrm:s.set(n,'Normal',nrm)
        return n.outputs[0]
    def bsdf(s,**k):
        n=s.add('BsdfPrincipled');al=dict(color='Base Color',rough='Roughness',normal='Normal',sss='Subsurface Weight',rad='Subsurface Radius',sscale='Subsurface Scale',coat='Coat Weight',coatr='Coat Roughness',ior='IOR',trans='Transmission Weight',spec='Specular IOR Level',alpha='Alpha',metal='Metallic',ecol='Emission Color',estr='Emission Strength',coatn='Coat Normal')
        for a,v in k.items(): s.set(n,al[a],v)
        return n
    def done(s,sh): s.t.links.new(sh.outputs[0] if hasattr(sh,'outputs') else sh,s.out.inputs[0]);return s.m
def mat_beef(sc=1.,hot=0):
    m=M('beef');t=m.tex('beef.jpg',ext='MIRROR').outputs[0];L=m.add('RGBToBW',{0:t}).outputs[0]
    c=m.hsv(t,.5,1.1,1.75)
    c=m.hsv(m.add('Gamma',{0:c,1:1.35}).outputs[0],.504,.90,1.12) if hot else c
    fat=m.noise(5,3);wet=m.ramp(fat,.42,.62)
    return m.done(m.bsdf(color=c,rough=m.math('ADD',m.ramp(L,.0,.35,.62,.36),m.math('MULTIPLY',wet,-.14)),sss=.0,rad=(1,.25,.12),sscale=.03,coat=m.math('MULTIPLY',wet,.45),coatr=.16,normal=m.bump(L,.22 if hot else .35,.012)))
def mat_crust():
    m=M('crust');t=m.tex('crust.jpg').outputs[0];L=m.add('RGBToBW',{0:t}).outputs[0]
    sp=m.ramp(m.noise(3,2),.3,.7,.26,.42);n=m.bump(m.noise(34,3),.16,.01,m.bump(L,.28,.02))
    return m.done(m.bsdf(color=m.hsv(t,.512,1.02,1.35),rough=.5,sss=.0,rad=(1,.45,.15),sscale=.04,coat=.26,coatr=sp,normal=n))
def mat_crumb():
    m=M('crumb');t=m.tex('crumb.jpg').outputs[0];L=m.add('RGBToBW',{0:t}).outputs[0]
    return m.done(m.bsdf(color=m.hsv(t,.5,1.05,1.05),rough=.72,sss=.3,rad=(1,.6,.25),sscale=.05,normal=m.bump(L,.7,.03)))
def mat_cheese():
    m=M('cheese');n=m.noise(2.2,3);c=m.mixc((.84,.385,.022),(.86,.49,.055),m.ramp(n,.35,.65));b=m.bump(m.noise(42,4,.7),.16,.008,m.bump(n,.1,.05))
    return m.done(m.bsdf(color=c,rough=m.ramp(m.noise(4,3),.35,.65,.30,.46),sss=.5,rad=(1,.42,.08),sscale=.07,coat=.3,coatr=.14,normal=b))
def mat_tomato(i):
    m=M(f'tomato{i}');t=m.tex(f'tomato{i}.png').outputs[0];h=m.tex(f'tomato{i}_h.png',cs='Non-Color').outputs[0]
    return m.done(m.bsdf(color=t,rough=m.ramp(m.noise(6,3),.35,.65,.16,.34),sss=.35,rad=(1,.22,.1),sscale=.06,coat=.5,coatr=.06,normal=m.bump(m.noise(45,3),.12,.01,m.bump(h,.9,.05))))
def mat_pickle():
    m=M('pickle');t=m.tex('cuke_Color.jpg').outputs[0];d=m.tex('cuke_Displacement.jpg',cs='Non-Color').outputs[0]
    c=m.mixc(m.hsv(t,.468,1.0,.82),(.72,.62,.20),.62,'MULTIPLY');c=m.hsv(c,.5,1.05,1.5)
    return m.done(m.bsdf(color=c,rough=.24,sss=.45,rad=(.7,.8,.2),sscale=.06,coat=.6,coatr=.05,normal=m.bump(m.noise(30,3),.14,.01,m.bump(d,.8,.04))))
def mat_lettuce():
    m=M('lettuce');t=m.tex('lettuce.png').outputs[0];h=m.tex('lettuce_h.png',cs='Non-Color').outputs[0];n=m.bump(h,1.,.07)
    a=m.bsdf(color=m.hsv(t,.508,.95,1.2),rough=.36,coat=.25,coatr=.12,normal=n);b=m.add('BsdfTranslucent',{0:m.hsv(t,.52,1.0,1.8),1:n})
    return m.done(m.add('MixShader',{0:.45,1:a.outputs[0],2:b.outputs[0]}))
def mat_sauce():
    m=M('sauce');v=m.add('TexVoronoi',{'Scale':16.});m.set(v,'Vector',m.add('TexCoord').outputs['Object']);sp=m.ramp(v.outputs[0],.10,.16,1,0)
    pick=m.ramp(m.noise(9,1),.5,.56);c=m.mixc((.90,.50,.17),(.50,.12,.03),m.math('MULTIPLY',m.math('MULTIPLY',sp,pick),.75))
    return m.done(m.bsdf(color=c,rough=.2,sss=.4,rad=(1,.65,.35),sscale=.04,coat=.45,coatr=.05,normal=m.bump(m.noise(9,3),.12,.03)))
def mat_seed():
    m=M('seed');r=m.add('ObjectInfo').outputs['Random'];c=m.mixc((.86,.62,.32),(.70,.40,.14),r)
    return m.done(m.bsdf(color=c,rough=.42,sss=0.,rad=(1,.6,.3),sscale=.012,coat=.25,coatr=.2))
def mat_stone():
    m=M('stone');u=m.add('UVMap').outputs[0];t=m.tex('stone_Color.jpg',u,ext='REPEAT').outputs[0];r=m.tex('stone_Roughness.jpg',u,cs='Non-Color',ext='REPEAT').outputs[0]
    nm=m.add('NormalMap',{'Color':m.tex('stone_NormalGL.jpg',u,cs='Non-Color',ext='REPEAT').outputs[0],'Strength':.7}).outputs[0]
    c=m.mixc(m.hsv(t,.5,.22,1.15),(1,.9,.8),1.,'MULTIPLY');return m.done(m.bsdf(color=c,rough=m.ramp(r,0,1,.13,.62),normal=nm,spec=.55))
# ---------- тамақ геометриясы (R≈1)
def revolve(prof,n=512): return prof
def patty(seed=1,R=1.04,H=.37,ns=430,nt=1700,amp=1.):
    th=np.linspace(0,2*np.pi,nt,endpoint=False);rr=.165;L1=R-rr;L2=np.pi*rr;L3=H-2*rr;tot=2*L1+L2+max(L3,0)
    s=np.linspace(0,tot,ns);x=np.zeros(ns);z=np.zeros(ns);a=s<L1;x[a]=s[a];z[a]=H/2
    e=L2+max(L3,0);b=(s>=L1)&(s<L1+e);q=(s[b]-L1)/e*np.pi;x[b]=L1+rr*np.sin(q)**.8;z[b]=np.cos(q)*H/2
    c=s>=L1+e;x[c]=np.maximum(tot-s[c],0);z[c]=-H/2
    out=1+.022*harm(th,(2,3,5,8,13),seed,.35);S,TH=np.meshgrid(s,th,indexing='ij');k=1.55/2
    P=np.stack([x[:,None]*np.cos(th)*out,x[:,None]*np.sin(th)*out,np.repeat(z[:,None],nt,1)],-1);N=normals(P);N*=np.sign((N*P).sum(-1,keepdims=True).mean())
    N[:2]=(0,0,1);N[-2:]=(0,0,-1)
    r=np.minimum(S,tot-S*0);uv=np.stack([.5+S*np.cos(TH)*k,.5+S*np.sin(TH)*k],-1)
    im=img('beef.jpg').astype(np.float32).mean(-1)/255;fine=G(im,3);big=G(im,22)
    ed=ss(L1*.75,L1,S)*ss(tot,tot-L1*.8,S);d=samp(fine-.32,uv[...,0],uv[...,1],True)*(.105-.055*ed)+samp(big-.32,uv[...,0],uv[...,1],True)*.17
    X=P[...,0];Y=P[...,1]
    lump=.5*np.sin(5.1*X+1)*np.sin(4.3*Y+2)+.5*np.sin(9.7*X+3)*np.sin(8.9*Y+.4);d+=lump*.016+ed*.034*noise2((ns,nt),(10,46),seed+4,3)
    P=P+N*(d*amp)[...,None];return P,uv
def bun_top(ns=300,nt=900,R=1.06,H=.84):
    th=np.linspace(0,2*np.pi,nt,endpoint=False);q=np.linspace(0,1,ns);a=q*(np.pi/2+.62);x=np.sin(a)**.86*np.where(a>np.pi/2,1,1);z=np.cos(a)
    x=np.abs(np.sin(a))**.88;z=np.where(a<np.pi/2,np.abs(np.cos(a))**.92*H*.80,-np.abs(np.cos(a))*H*.30)
    x=np.where(a>np.pi/2,x+.0,x);out=1+.012*harm(th,(2,3,4,5),3,.3)
    P=np.stack([R*x[:,None]*np.cos(th)*out,R*x[:,None]*np.sin(th)*out,np.repeat(z[:,None],nt,1)],-1)
    P[...,2]+=.018*np.sin(2.1*P[...,0]+1)*np.sin(2.4*P[...,1]+.3)
    N=normals(P);N*=np.sign((N*P).sum(-1).mean());N[:2]=(0,0,1);rr=q/q.max()*.492;uv=np.stack([.5+rr[:,None]*np.cos(th),.5+rr[:,None]*np.sin(th)],-1)
    P+=N*(.006*noise2((ns,nt),(8,30),8,4))[...,None];return P,uv,N
def disc_cap(ring,z,nr=120,dome=0.,name='crumb',amp=.02,seed=0):
    m=ring.shape[0];q=np.linspace(0,1,nr)[:,None];P=np.zeros((nr,m,3));c=ring.mean(0);P[...,:2]=c[:2]+(ring[None,:,:2]-c[:2])*q[...,None];P[...,2]=lerp(z,ring[None,:,2],q**8)+dome*(1-q**2)
    t=np.linspace(0,2*np.pi,m,endpoint=False);uv=np.stack([.5+.485*q*np.cos(t),.5+.485*q*np.sin(t)],-1)
    im=G(img(name+'.jpg').astype(np.float32).mean(-1)/255,2.5);P[...,2]+=(samp(im,uv[...,0],uv[...,1])-.6)*amp*(1-q**20)*(np.sign(dome) if dome else 1);return P,uv
def bun_bottom(ns=200,nt=900,R=1.05,H=.34):
    th=np.linspace(0,2*np.pi,nt,endpoint=False);a=np.linspace(-.35,np.pi/2,ns);x=1-(1-np.cos(np.clip(a,0,None)*1.0))*.0
    zz=np.linspace(0,1,ns);r=np.where(zz<.62,1-.05*(1-zz/.62)**2,1-.34*(np.clip(zz-.62,0,1)/.38)**2.6)
    out=1+.012*harm(th,(2,3,5),9,.3);P=np.stack([R*r[:,None]*np.cos(th)*out,R*r[:,None]*np.sin(th)*out,np.repeat((H*(1-zz))[:,None],nt,1)],-1)
    N=normals(P);N*=np.sign((N[...,:2]*P[...,:2]).sum(-1).mean());P+=N*(.006*noise2((ns,nt),(6,30),18,4))[...,None]
    q=.492-.13*zz;uv=np.stack([.5+q[:,None]*np.cos(th),.5+q[:,None]*np.sin(th)],-1);return P,uv
def slab(R,H,uvf,ns=(90,16,90),nt=400,seed=0,hf=None,ha=0.,wob=.012,bend=0.):
    """жұқа тілім: үсті-бүйір-асты; hf — биіктік картасы"""
    th=np.linspace(0,2*np.pi,nt,endpoint=False);b=H*.32;q1=np.linspace(0,1,ns[0]);a=np.linspace(0,np.pi,ns[1]+2)[1:-1];q3=np.linspace(1,0,ns[2])
    r=np.concatenate([q1*(R-b),R-b+b*np.sin(a),q3*(R-b)]);z=np.concatenate([np.full(ns[0],H/2),np.sign(np.cos(a))*np.abs(np.cos(a))**.6*H/2,np.full(ns[2],-H/2)])
    out=1+wob*harm(th,(2,3,4,6),seed,.2);X=r[:,None]*np.cos(th)*out;Y=r[:,None]*np.sin(th)*out;uv=uvf(X/R,Y/R);Z=np.repeat(z[:,None],nt,1)
    if hf is not None: Z=Z+(samp(hf,uv[...,0],uv[...,1])-.5)*ha*np.sign(z)[:,None]*ss(R,R*.93,r)[:,None]
    Z=Z+bend*(X*X-.4*Y*Y)+.02*R*np.sin(3*X/R+seed)*np.sin(2.6*Y/R+seed*2);return np.stack([X,Y,Z],-1),uv
def lettuce(seed,R=1.30,amp=1.,ns=230,nt=1500,inner=.62,droop=.16,comp=1.):
    """желбір жапырақ: шеті гиперболалық бүрмелі"""
    th=np.linspace(0,2*np.pi,nt,endpoint=False);q=np.linspace(0,1,ns)[:,None];g=np.random.default_rng(seed);f=lambda:g.uniform(0,6.28)
    lob=1+.055*harm(th,(2,3,5,7),seed,.3)+.022*harm(th,(17,23,31,47),seed+1,.25);r=R*q*lob
    w=ss(inner,1.02,q);w2=ss(.80,1.02,q);m1=.6+.4*np.sin(2*th+f());m2=.55+.45*np.sin(3*th+f())
    ph=1.1*np.sin(2*th+f())+.8*np.sin(3*th+f());Z=amp*(.075*w*np.sin(6*th+ph)*m1+.085*w*np.sin(11*th+1.3*ph+f()+1.6*q)*m2+.075*w2*np.sin(23*th+2*ph+f()+3*q)+.042*w2*np.sin(43*th+3*ph+f()+4*q)+.016*w2*np.sin(83*th+5*ph))
    dt=.045*w*np.cos(11*th+1.3*ph+f())+.034*w2*np.cos(23*th+2*ph+f());dr=.05*w2*np.sin(17*th+ph+f())
    Z=Z-droop*w*q**2+.012*noise2((ns,nt),(10,60),seed+3,3)*ss(.3,.7,q);t2=th+dt;rr=r*(1+dr);P=np.stack([rr*np.cos(t2),rr*np.sin(t2),Z*np.ones_like(rr)],-1)
    k=.485;uv=np.stack([.5+k*q*np.cos(th+seed),.5+k*q*np.sin(th+seed)],-1);return P,uv
def cheese(melt,seed=2,R=1.045,half=1.0,H=.05,n=220,zr=0.,rim=.15,edge=1.):
    """чеддер тілімі: melt 0 = жазық, 1 = еріп, жиегінен аққан"""
    u=np.linspace(-1,1,n);U,V=np.meshgrid(u,u,indexing='ij');k=.10  # бұрыштары жұмыр шаршы
    X=U*half*np.sqrt(1-k*V**2*U**2*V**2);Y=V*half*np.sqrt(1-k*U**2*V**2*U**2);r=np.hypot(X,Y)+1e-9;t=np.arctan2(Y,X)
    e0=np.maximum(np.abs(U),np.abs(V));Rm=R*(1+.012*harm(t,(2,3,5),1,.3));dr=np.maximum(harm(t,(3,5,7,11),seed,.25)*.5+.25,0)
    d=r+melt*ss(.55,1.,e0)*(.02+.17*dr);ex=d-Rm+rim*.55;ex=np.maximum(ex,0);bm=ss(0,1,melt)*1.50+.05*(1-melt)
    b=rim*1.0;a=np.minimum(ex/b,bm);rest=np.maximum(ex-b*bm,0);rad=np.where(ex>0,Rm-rim*.55,d)+b*np.sin(a)+rest*np.cos(a);z=-b*(1-np.cos(a))-rest*np.sin(a)
    z=z+(1-melt)*.03*np.sin(1.3*X+.5)+melt*.012*np.sin(6*X+1)*np.sin(5*Y);P=np.stack([rad*np.cos(t),rad*np.sin(t),z+zr],-1)
    gx=np.gradient(P,axis=0);gy=np.gradient(P,axis=1);N=np.cross(gx,gy);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    el=1-e0;h=H*(1-.25*melt*ss(.5,.9,e0))+melt*.030*np.exp(-((el-.035)/.03)**2)*(.6+dr*1.5)*edge;h=h*np.sqrt(np.clip(1-(1-np.clip(el/.03,0,1))**2,0.0,1))
    A=P+N*h[...,None]/2;B=P-N*h[...,None]/2;f=[grid_faces(n,n,False),grid_faces(n,n,False)[:,::-1]+n*n];return np.concatenate([A.reshape(-1,3),B.reshape(-1,3)]),np.concatenate(f)
def sauce_pool(seed=4,R=.86,H=.05,ns=90,nt=700,drip=.0):
    th=np.linspace(0,2*np.pi,nt,endpoint=False);q=np.linspace(0,1,ns)[:,None];o=1+.07*harm(th,(3,5,7,11),seed,.3);r=R*q*o
    z=H*np.sqrt(np.clip(1-q**6,0,1))+.010*np.sin(9*r*np.cos(th)+1)*np.sin(8*r*np.sin(th));ex=np.maximum(r-.93,0);z=z-drip*ss(1.09,1.21,r)*.20-np.maximum(r-1.09,0)*.5*drip
    P=np.stack([r*np.cos(th),r*np.sin(th),z*np.ones_like(r)],-1);return P
def polar(name,P,uv,mat): return mesh(name,P,grid_faces(P.shape[0],P.shape[1]),uv,mat)
def seeds_on(P,N,mat,parent,n=150,seed=1):
    """күнжіт: тамшы пішінді дәндер"""
    g=np.random.default_rng(seed);a,b=np.meshgrid(np.linspace(0,np.pi,14),np.linspace(0,2*np.pi,18,endpoint=False),indexing='ij')
    w=np.sin(a)*(1-.38*np.cos(a));C=np.stack([np.cos(a)*1.0,w*.60*np.cos(b),w*.34*np.sin(b)],-1);base=mesh('seed',C,grid_faces(14,18),None,mat);me=base.data;bpy.data.objects.remove(base)
    from mathutils import Matrix,Vector
    pts=[];o=[]
    while len(o)<n:
        i=int(g.beta(1.5,1.9)*P.shape[0]*.62);j=g.integers(P.shape[1]);p=P[i,j]
        if g.random()>np.hypot(p[0],p[1])*1.1+.12 or any(np.linalg.norm(p-q)<.078 for q in pts): continue
        pts.append(p);nn=Vector(N[i,j]);t=Vector(g.standard_normal(3)).cross(nn).normalized();s=g.uniform(.036,.045)
        nn=(nn+Vector(g.standard_normal(3)*.12)).normalized();t=(t-nn*t.dot(nn)).normalized()
        ob=bpy.data.objects.new('seed',me);bpy.context.scene.collection.objects.link(ob);R=Matrix((t,nn.cross(t),nn)).transposed().to_4x4();ob.matrix_world=Matrix.Translation(Vector(p)+nn*.007)@R@Matrix.Diagonal((s,s,s*g.uniform(.85,1.1),1));ob.parent=parent;o.append(ob)
    return o
def empty(n):
    o=bpy.data.objects.new(n,None);bpy.context.scene.collection.objects.link(o);return o
def area(name,loc,to,size,power,col,sy=None,vis=True):
    from mathutils import Vector
    l=bpy.data.lights.new(name,'AREA');l.energy=power;l.color=col;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new(name,l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);o.visible_camera=False;return o
def camera(lens=85,f=2.8):
    c=bpy.data.cameras.new('cam');c.lens=lens;c.sensor_fit='VERTICAL';c.sensor_height=36;c.dof.use_dof=True;c.dof.aperture_fstop=f;c.clip_start=.01
    o=bpy.data.objects.new('cam',c);bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o;return o
def look(o,loc,to,roll=0.):
    from mathutils import Vector,Euler
    q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y');e=q.to_matrix().to_4x4()
    from mathutils import Matrix
    o.location=loc;o.rotation_mode='QUATERNION';o.rotation_quaternion=(e@Matrix.Rotation(roll,4,'Z')).to_quaternion()
def setup(w,h,spp):
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=7;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=5;c.transparent_max_bounces=10;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4;c.sample_clamp_direct=12
    s.render.use_persistent_data=True;s.render.resolution_x=w;s.render.resolution_y=h;s.render.fps=30;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    s.render.image_settings.file_format='PNG';s.render.image_settings.compression=15;s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;return s
def world(col,st):
    b=bpy.context.scene.world.node_tree.nodes['Background'];b.inputs[0].default_value=(*col,1);b.inputs[1].default_value=st

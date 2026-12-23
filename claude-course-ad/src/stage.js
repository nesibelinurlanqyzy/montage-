import * as THREE from 'three';
import gsap from 'gsap';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {C,U,clamp,lerp,prog,ss,smooth,out3,out5,in3,io3,back,rng,canvasTex,slab,face,mesh,group,loadFonts,text3D,sampleText} from './lib.js';
import {initMaterials,makeEnv,M} from './materials.js';
import {makePhone,makeLaptop,makeSet} from './devices.js';
import {drawPhone,drawDesktop,drawSite,setLogo} from './screens.js';
import {person,robot,girl2D,leopard2D} from './characters.js';
import {clipPanel,makeTimeline,makeLayers,filmStrip,makeSite} from './workspace.js';
const FOV=28,TAN=Math.tan(FOV/2*Math.PI/180),NF=80;
export async function loadAssets(url){await loadFonts(url);const f=new FontFace('MZ',`url(${url('fonts/Montserrat-Bold.ttf')})`,{weight:'700'}),g=new FontFace('MZ',`url(${url('fonts/Montserrat-ExtraBold.ttf')})`,{weight:'800'}),h=new FontFace('MZ',`url(${url('fonts/Montserrat-Medium.ttf')})`,{weight:'500'});for(const k of[f,g,h]){await k.load();document.fonts.add(k);}
  const svg=await(await fetch(url('claude-logo.svg'))).text();const d=svg.match(/ d="([^"]+)"/)[1];setLogo(d);return{svg,url,cache:new Map()};}
const loadImg=async(A,i)=>{if(A.cache.has(i))return A.cache.get(i);const im=new Image();im.src=A.url(`clips/${String(i).padStart(3,'0')}.jpg`);await im.decode();A.cache.set(i,im);if(A.cache.size>12)A.cache.delete(A.cache.keys().next().value);return im;};
export async function framesFor(A,t){const f=(t*16)%(NF*2-2);const pp=i=>{i=i%(NF*2-2);return i<NF?i:2*NF-2-i;};const a=Math.floor(f);return{a:await loadImg(A,pp(a)),b:await loadImg(A,pp(a+1)),k:f-a};}

export function buildStage(gl,scene,camera,A,W,H){
  initMaterials();scene.environment=makeEnv(gl);gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFShadowMap;camera.fov=FOV;camera.near=.5;camera.far=200;camera.aspect=9/16;
  const S={scene,camera,cam:{focus:12,aperture:.1,flash:0},lightBase:new THREE.Vector3(-3.2,8.5,5.2),lightSize:1.5,textVisible:true};
  const key=new THREE.DirectionalLight('#fff8f4',2.7);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:1,far:24});key.shadow.bias=-.0006;key.shadow.normalBias=.012;key.target.position.set(0,-.4,0);
  const rim=new THREE.DirectionalLight('#d9ccff',1.3);rim.position.set(5,4,-6);const hemi=new THREE.HemisphereLight('#ffffff','#9f8cd0',.35);for(const l of[key,rim,hemi]){l.layers.enable(1);scene.add(l);}scene.add(key.target);S.light=key;
  const set=makeSet();set.dome.material.uniforms.R.value.set(W,H);scene.add(set.g);
  const cp=canvasTex(600,1304),cl=canvasTex(1296,804),cs=canvasTex(1020,1180),cv=canvasTex(864,1152);
  const vid=new THREE.MeshBasicMaterial({map:cv.t});
  const phone=makePhone(cp.t),laptop=makeLaptop(cl.t);scene.add(phone,laptop);
  // --- scene 2 items
  const panels=[[1.36,1.76,0],[.98,1.28,1],[.98,1.28,2],[.9,1.14,3]].map(([w,h,k])=>clipPanel(w,h,k,vid));panels.forEach(p=>scene.add(p));
  const tl2=makeTimeline(vid),lay=makeLayers(vid),film=filmStrip(vid);scene.add(tl2,lay,film);
  // --- scene 3 characters
  const ch=[{g:person({hair:'bun',seed:.2}),x:.02,z:.78,t0:10.35,s:1,ph:0},{g:robot({seed:1.2}),x:.74,z:.2,t0:10.95,s:.95,ph:1},{g:person({hair:'short',top:M.white,pants:M.deepMatte,shoe:M.lavMetal,accent:M.lavMetal,seed:1.4}),x:-.62,z:.28,t0:10.65,s:1.04,ph:2},{g:girl2D(),x:-1.17,z:.62,t0:11.3,s:1,ph:1.2,flat:1},{g:leopard2D(),x:1.0,z:.82,t0:11.6,s:.92,ph:.4,flat:1}];ch.forEach(c=>{c.g.rotation.order='YXZ';scene.add(c.g);});
  // --- scene 4
  const site=makeSite(cs.t);scene.add(site);
  const minis=[5,6,7].map(i=>{const q=site.userData.parts[i];const g=q.p.clone();scene.add(g);return g;});
  const pearls=[0,1,2,3,4,5].map(i=>{const m=mesh(new THREE.SphereGeometry([.16,.1,.2,.12,.14,.09][i],36,24),[M.glass,M.chrome,M.lavMetal,M.glass,M.silver,M.chrome][i]);scene.add(m);return m;});
  const orbR=[[2.15,.012,M.chrome],[2.32,.007,M.lavMetal]].map(([r,t,m])=>{const k=mesh(new THREE.TorusGeometry(r,t,12,160),m,{cast:false});scene.add(k);return k;});
  // --- overlay (pixel space at focus distance)
  const O=new THREE.Group();O.matrixAutoUpdate=false;scene.add(O);
  const Y=y=>960-y;const fit=(str,size,max,o={})=>{let tx=text3D(str,{size,mats:[M.textFace,M.textSide],...o});if(tx.width>max)tx=text3D(str,{size:size*max/tx.width,mats:[M.textFace,M.textSide],...o});return tx;};
  // text sweep highlight in overlay space
  for(const[m,hh,amt]of[[M.textFace,46,.05],[M.priceFace,92,.24]]){m.customProgramCacheKey=()=>'txt'+hh;m.onBeforeCompile=s=>{s.uniforms.uTS=U.textSweep;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec4 vClip;varying float vLy;').replace('#include <project_vertex>','#include <project_vertex>\nvClip=gl_Position;vLy=position.y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vClip;varying float vLy;uniform float uTS;').replace('#include <opaque_fragment>',`outgoingLight+=vec3(.42,.26,.88)*${amt.toFixed(2)}*smoothstep(-${hh}.,${hh}.,vLy);float sx=(vClip.x/vClip.w*540.+vClip.y/vClip.w*250.-uTS);outgoingLight+=vec3(.86,.74,1.)*(exp(-sx*sx/2600.)*.34+exp(-sx*sx/160.)*.55);\n#include <opaque_fragment>`);};}
  const titles=[{a:1.0,b:4.55,l:[['Ноутбук',136,1404],['міндетті емес!',128,1516]]},{a:5.75,b:9.6,l:[['Телефонмен',128,1404],['видеомонтаж',128,1520]]},{a:10.9,b:14.6,l:[['Анимациялық',128,1404],['видеолар',128,1520]]},{a:15.7,b:19.6,l:[['Сайт жасау',150,1452]]},{a:20.55,b:24.0,l:[['Бір құрал.',136,1404],['Шексіз мүмкіндік.',128,1512]]}];
  titles.forEach(T=>{T.lines=T.l.map(([s,z,y])=>{const tx=fit(s,z,820);tx.group.position.y=Y(y);O.add(tx.group);return tx;});let i=0;T.lines.forEach(l=>l.chars.forEach(c=>c.o=i++));T.n=i;});
  const fin=[['CLAUDE —',124,664],['ҚАЗАҚША КУРС',124,790]].map(([s,z,y])=>{const tx=fit(s,z,820);tx.group.position.y=Y(y);O.add(tx.group);return tx;});
  const price=text3D('3 990 ₸',{size:262,track:-4,depth:.2,mats:[M.priceFace,M.textSide],bevel:.022});{const k=Math.min(1,838/price.width);price.k=k;price.group.scale.setScalar(k);}price.group.position.y=Y(1108);O.add(price.group);
  const pill=new THREE.Group();pill.position.set(0,Y(1318),0);pill.add(mesh(slab(838,142,34,71,8,5),M.chrome,{p:[0,0,-34]}),mesh(slab(816,120,30,60,8,5),M.pill,{p:[0,0,-22]}));O.add(pill);
  const mWhite=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.3,metalness:.1,clearcoat:.6,emissive:'#d8c8f6',emissiveIntensity:.35});const cta=fit('Пікірге “Claude” деп жаз!',62,728,{font:'Bold',mats:[mWhite,M.lavMetal],depth:.12});cta.group.position.set(0,-cta.chars[0].cy*.98,8);pill.add(cta.group);
  // logo (extruded, front face untouched)
  const lg=new THREE.Group();{const sh=new SVGLoader().parse(A.svg).paths.flatMap(p=>SVGLoader.createShapes(p));const flip=a=>a.map(p=>new THREE.Vector2(p.x-124,124-p.y));const shp=sh.map(q=>{const{shape,holes}=q.extractPoints(10);const n=new THREE.Shape(flip(shape));holes.forEach(h=>n.holes.push(new THREE.Path(flip(h))));return n;});const g=new THREE.ExtrudeGeometry(shp,{depth:26,bevelEnabled:true,bevelThickness:3,bevelSize:1.6,bevelOffset:-1.6,bevelSegments:3});g.translate(0,0,-13);lg.add(mesh(g,[M.clay,M.claySide]));}O.add(lg);
  const shock=[0,1].map(i=>{const m=mesh(new THREE.TorusGeometry(1,.03-.012*i,10,140),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.5,1.8),transparent:true,depthWrite:false}),{cast:false});O.add(m);return m;});
  // particles
  const R=rng(42),PN=2600,tg=[];const push=(tx,n,off,t0,t1,k=1)=>sampleText(tx,n,R).forEach(([x,y])=>{const w=(x/tx.width+.5);tg.push({x:x*k,y:y*k+off,z:12,a:lerp(t0,t1,w)+R()*.12});});push(fin[0],480,Y(664),25.3,25.6);push(fin[1],720,Y(790),25.45,25.8);push(price,1100,Y(1108),25.95,26.17,price.k);push(cta,300,Y(1318),26.45,26.62);
  tg.forEach(p=>{const a=R()*6.283,r=260+R()*560,el=(R()-.5);p.sx=Math.cos(a)*r*.8;p.sy=Y(470)+Math.sin(a)*r*(.95);p.sz=-200+R()*900*Math.abs(el)+R()*260;p.w=(R()-.5)*2.2;p.r=4+R()*R()*8;p.e=[R()*6,R()*6];p.sp=2+R()*5;});
  const pm=[new THREE.InstancedMesh(new THREE.OctahedronGeometry(1.15,0),new THREE.MeshPhysicalMaterial({color:'#e9eaf3',metalness:.9,roughness:.12,emissive:'#c0c5d0',emissiveIntensity:.42,envMapIntensity:1.5}),PN/2),new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.9,1),new THREE.MeshPhysicalMaterial({color:'#c4aef2',metalness:.35,roughness:.08,clearcoat:1,envMapIntensity:1.4,emissive:'#b49be4',emissiveIntensity:.4}),PN/2)];pm.forEach(m=>{m.frustumCulled=false;O.add(m);});
  O.traverse(o=>o.layers.set(1));

  // ---- master timeline (camera + devices) ----------------------------------------
  const K={tx:.1,ty:.62,tz:0,az:-46,el:12,d:5.4,ap:.075,roll:-5},P={x:0,y:.02,z:0,rx:0,ry:-3.72,rz:.10,s:1},Lp={x:7.5,y:-.6,z:-1.4,ry:-1.3,rx:.1,lid:1.571,s:.68},V={env:0,pod:1,sweep:-4};
  const T=gsap.timeline({paused:true});const k=(o,t,d,v,e='power2.inOut')=>T.to(o,{duration:d,ease:e,...v},t);
  // S1
  k(K,0,2.1,{tx:0,ty:-1.14,az:-30,el:5,d:13.3,roll:0},'power3.inOut');k(K,1.95,2.85,{az:33,el:10,d:12.5},'sine.inOut');k(P,0,2.0,{ry:-.06,rz:0},'power3.out');k(P,2.0,2.7,{ry:.06},'sine.inOut');
  // S2
  k(K,4.7,1.25,{az:-13,el:16,d:13.9,ty:-1.16,ap:.12},'power3.inOut');k(K,5.95,3.6,{az:13,el:12,d:13.3},'sine.inOut');k(P,4.75,1.05,{y:-1.33,z:.35,rx:-1.12,ry:0,s:.9},'power3.inOut');k(P,5.8,3.7,{rz:.05},'sine.inOut');
  // S3
  k(K,9.55,1.3,{az:15,el:9,d:12.6,ty:-1.36,ap:.1},'power3.inOut');k(K,10.85,3.6,{az:-13,el:11,d:11.9},'sine.inOut');k(P,9.5,.9,{y:-.12,z:-.85,rx:-.06,ry:.0,rz:0,s:.9},'power3.inOut');
  // S4
  k(K,14.45,1.2,{az:-14,el:5,d:13.4,ty:-1.24},'power3.inOut');k(K,15.65,1.3,{az:8,el:7},'sine.inOut');k(P,14.6,1.0,{z:-3.6,y:.25,ry:-.35,s:.9},'power3.inOut');
  k(P,16.5,.9,{x:-.45,y:-.35,z:1.0,ry:.22,rx:0,s:.8},'power3.inOut');k(K,16.7,1.5,{az:-9,el:9,d:18.8,ty:-1.5,tx:.12},'power2.inOut');k(P,17.45,1.1,{x:-1.3,y:-.62,z:.9,ry:.36,s:.72});k(Lp,16.95,1.35,{x:.1,y:-1.12,z:-.9,ry:-.30,rx:.0},'power3.out');k(Lp,17.3,1.0,{lid:-.26},'power2.inOut');k(V,16.9,1.5,{pod:1.32});
  // S5
  k(K,18.2,5.2,{az:5,el:11,d:18.6},'sine.inOut');k(P,19.6,3.8,{ry:.22,y:-.5},'sine.inOut');k(Lp,19.6,3.7,{ry:-.42,y:-1.02},'sine.inOut');
  k(P,23.45,1.15,{x:0,y:.9,z:.6,ry:5.2,rx:.5,s:.001},'power3.in');k(Lp,23.35,1.2,{x:0,y:.7,z:-.2,ry:-4.6,s:.001,lid:.9},'power3.in');k(V,23.8,1.2,{pod:1});
  // S6
  k(K,23.5,1.7,{tx:0,az:0,el:4,d:12.4,ty:-.3,ap:.09},'power3.inOut');k(K,25.2,4.8,{d:11.6,az:3.5,el:5},'sine.out');
  // light choreography
  k(V,0,30,{env:2.6},'none');T.set(V,{sweep:-3.4},1.9);T.to(V,{sweep:3.6,duration:1.5,ease:'sine.inOut'},1.95);T.set(V,{sweep:-3.6},3.5);T.to(V,{sweep:3.8,duration:1.2,ease:'sine.inOut'},3.6);T.fromTo(V,{sweep:-3.4},{sweep:3.4,duration:1,immediateRender:false},.0);T.fromTo(V,{sweep:-3},{sweep:4,duration:1.6,immediateRender:false},19.0);T.fromTo(V,{sweep:-3},{sweep:4,duration:1.4,immediateRender:false},21.9);
  T.time(30,true);T.time(0,true);

  const v3=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(),m4=new THREE.Matrix4(),sc=new THREE.Vector3(),wLogo=new THREE.Vector3(),deg=Math.PI/180;let cur=null;
  const vis=(o,a)=>{o.visible=a;return a;};
  S.setVideo=f=>{cur=f;};
  S.prepare=(t)=>{const x=cv.x;if(cur){x.globalAlpha=1;x.drawImage(cur.a,0,0);x.globalAlpha=cur.k;x.drawImage(cur.b,0,0);x.globalAlpha=1;cv.t.needsUpdate=true;}drawPhone(cp,t,cv.c);if(t>16.8&&t<25)drawDesktop(cl,t,cv.c);if(t>14.8&&t<25)drawSite(cs,t,cv.c);S.ft=t;};
  const S5=20;const orbit=(i,n,t,yo=0)=>{const a=i/n*Math.PI*2+(t-18.5)*.62;return[Math.cos(a)*1.98,.52+Math.sin(a)*1.72+yo,-.35-Math.sin(a)*2.0,a];};
  const conv=(o,t,j,x,y,z,s)=>{const t0=23.2+j*.045,c=prog(t,t0,t0+1.15),f=in3(c);const a=f*3.2,dx=x-wLogo.x,dz=z-wLogo.z,r=1-f;o.position.set(wLogo.x+(dx*Math.cos(a)-dz*Math.sin(a))*r,lerp(y,wLogo.y,smooth(c))+.5*Math.sin(Math.PI*c),wLogo.z+(dx*Math.sin(a)+dz*Math.cos(a))*r+.4*f);const k=s*(1-in3(c)*.97);o.scale.setScalar(Math.max(.001,c>=1?.001:k));o.rotation.z+=f*2.5;return c<1;};
  S.update=(t,i)=>{T.time(t,true);
    // camera
    const az=(K.az+.6*Math.sin(t*.9))*deg,el=(K.el+.4*Math.sin(t*.7+1))*deg,d=K.d;const imp=t>26.25?Math.exp(-(t-26.25)*7)*Math.sin((t-26.25)*46)*.035:0;
    camera.position.set(K.tx+Math.sin(az)*Math.cos(el)*d,K.ty+Math.sin(el)*d+imp,K.tz+Math.cos(az)*Math.cos(el)*d);camera.up.set(Math.sin(K.roll*deg),Math.cos(K.roll*deg),0);camera.lookAt(K.tx,K.ty+imp,K.tz);camera.updateMatrixWorld();S.cam.focus=d-.1;S.cam.aperture=K.ap;S.cam.flash=.62*Math.exp(-Math.pow((t-24.78)/.16,2))+.20*Math.exp(-Math.pow((t-26.27)/.07,2));
    scene.environmentRotation.y=V.env+.35*Math.sin(t*.8);U.sweep.value=V.sweep;U.sweepAmt.value=1.5;
    const u=2*S.cam.focus*TAN/1920;O.matrix.copy(camera.matrixWorld).multiply(m4.makeTranslation(0,0,-S.cam.focus)).multiply(m4.makeScale(u,u,u));O.matrixWorldNeedsUpdate=true;wLogo.set(0,Y(620),0).applyMatrix4(O.matrix);
    set.update(t);set.pod.scale.set(V.pod,1,V.pod);{const pk=ss(t,24.3,25.1);set.pod.position.y=-pk*1.6;set.pod.visible=pk<1;set.floor.visible=t<24.9;}
    // devices
    if(vis(phone,t<24.62)){phone.position.set(P.x,P.y+.035*Math.sin(t*1.5),P.z);phone.rotation.set(P.rx+.02*Math.sin(t*1.1),P.ry,P.rz+.012*Math.sin(t*1.3));phone.scale.setScalar(P.s);}
    if(vis(laptop,t>16.95&&t<24.56)){laptop.position.set(Lp.x,Lp.y+.04*Math.sin(t*1.3+1),Lp.z);laptop.rotation.set(Lp.rx+.05,Lp.ry,.01*Math.sin(t));laptop.scale.setScalar(Lp.s);laptop.userData.lid.rotation.x=Lp.lid;}
    // scene 2 workspace
    const s2=t>5.1&&t<10.4,s5=t>19.3&&t<24.75;phone.updateMatrixWorld();const po=v3.set(0,0,.1).applyMatrix4(phone.matrixWorld).clone();
    const homes=[[0,.72,-.25,0,0],[-1.24,.92,-.6,.36,0],[1.24,.92,-.6,-.36,0],[0,.6,-1.5,0,0]];
    panels.forEach((p,j)=>{if(s2){const a=5.35+j*.13,o=9.35+j*.05,kI=prog(t,a,a+1.0),kO=in3(prog(t,o,o+.6)),ei=back(kI,.9),f=ei*(1-kO);const h=homes[j];p.visible=kI>0&&kO<1&&j<3;p.position.set(lerp(po.x,h[0],f),lerp(po.y,h[1]+.05*Math.sin(t*1.4+j*2),f)+Math.sin(Math.PI*clamp(kI))*.25,lerp(po.z,h[2],f)+.03*Math.sin(t+j));p.rotation.set(lerp(-1.2,-.03,f),h[3]*f+.05*Math.sin(t*.9+j),(1-f)*.5*(j-1));p.scale.setScalar(Math.max(.001,f*.96));}
      else if(s5){const n=9,[x,y,z,a]=orbit([0,3,6,9][j],12,t,0);const kI=back(prog(t,19.5+j*.14,20.4+j*.14),.8);p.visible=kI>0;p.rotation.set(0,.45*Math.cos(a),.05*Math.sin(t+j));if(!conv(p,t,j*2,x*1.0,y,z,.62*kI))p.visible=false;}else p.visible=false;
      p.userData.dot.position.x=-(p.userData.w-.34)/2+((t*.22+j*.2)%1)*(p.userData.w-.34);});
    for(const[o,a,h,r,s]of[[tl2,5.8,[0,-.52,.72],[-.30,0,0],.92],[lay,6.15,[-1.22,-1.3,.7],[-.2,.62,.0],.95]]){const kI=prog(t,a,a+.95),kO=in3(prog(t,9.3,9.85));if(vis(o,s2&&kI>0&&kO<1)){const f=back(kI,.8)*(1-kO);o.position.set(lerp(po.x,h[0],f),lerp(po.y,h[1]+.025*Math.sin(t*1.6),f),lerp(po.z,h[2],f));o.rotation.set(lerp(-1.2,r[0],f),r[1]*f,r[2]);o.scale.setScalar(Math.max(.001,f*s));o.userData.update(t,ss(t,a+.3,a+1.5));}}
    {const kF=ss(t,5.7,6.9)*(1-ss(t,9.2,9.8));if(vis(film,s2&&kF>0)){film.userData.update(t,kF);film.position.set(0,.15,-.2);}}
    // characters
    ch.forEach((c,j)=>{const g=c.g,u=g.userData;const kJ=prog(t,c.t0,c.t0+.75),kW=prog(t,c.t0+.72,c.t0+1.75),kX=prog(t,14.35+j*.07,14.95+j*.07);const on3=t>c.t0&&t<14.35+j*.07+.6;const tt=c.flat?S.ft:t;
      if(on3){g.visible=true;const lx=c.x*.42,lz=.12,gy=-1.75;let x,y,z,s;const sx=0,sy=.1,sz=-.75;const ej=smooth(kJ);x=lerp(sx,lx,ej);z=lerp(sz,lz,ej);y=lerp(sy-.4,gy,kJ*kJ)+Math.sin(Math.PI*kJ)*.75;s=lerp(.12,1,out3(kJ));const wk=smooth(kW);x=lerp(x,c.x,wk);z=lerp(z,c.z,wk);
        if(kX>0){const f=smooth(kX);x=lerp(c.x,0,f);z=lerp(c.z,-.8,f);y=lerp(gy,-.3,f)+Math.sin(Math.PI*kX)*1.0;s=lerp(1,.05,in3(kX));}
        const dir=Math.atan2(c.x-lx,c.z-lz+.25),walking=Math.sin(Math.PI*clamp(kW))**.5;const wv=ss(t,c.t0+1.7,c.t0+2.1)*(1-ss(t,14.0,14.3));const sq=kJ>=1&&kJ<=1?1-.12*Math.exp(-(t-c.t0-.75)*9)*Math.cos((t-c.t0-.75)*22):1;
        g.position.set(x,y,z);g.scale.set(s*c.s*(2-sq),s*c.s*sq,s*c.s*(2-sq));g.rotation.set(0,c.flat?az*.7+(1-kJ)*2:lerp(dir*.8*walking,az*.6,.35)+(kX>0?kX*5:0),0);
        if(!c.flat||i===0)u.pose({t:tt,phase:(tt-c.t0)*9.5+c.ph,walk:clamp(walking*(kW<1?1:0)),wave:wv*(j===2?ss(t,12.9,13.2):1),air:Math.sin(Math.PI*clamp(kJ>0&&kJ<1?kJ:kX))});}
      else if(s5){const[x,y,z,a]=orbit([1,4,7,5,10][j],12,t,0);const kI=back(prog(t,19.8+j*.13,20.6+j*.13),.8);g.visible=kI>0;g.rotation.set(0,c.flat?az*.8:az*.5+.4*Math.sin(t*1.2+j),.06*Math.sin(t*1.5+j));if(!conv(g,t,j*2+1,x*1.05,y-.45,z,.72*kI*c.s))g.visible=false;if(g.visible&&(!c.flat||i===0))u.pose({t:tt,phase:tt*7+j,walk:.55,wave:j%2?1:0,air:.25});}
      else g.visible=false;});
    // website
    if(vis(site,t>14.8&&t<17.55)){site.userData.update(t,14.95);const f=smooth(prog(t,16.6,17.4)),b=.9*(1+.02*Math.sin(t*2)*ss(t,16.2,16.5));site.position.set(lerp(0,phone.position.x,f),lerp(-.06,phone.position.y,f)+.03*Math.sin(t*1.5),lerp(.35,phone.position.z+.12,f));site.rotation.set(0,lerp(.10*Math.sin((t-15)*.9),phone.rotation.y,f),0);const kx=lerp(b,.40*.8,f),ky=lerp(b,.80*.8,f);site.scale.set(kx*(1-ss(t,17.25,17.5)*.98),ky*(1-ss(t,17.25,17.5)*.98),lerp(b,.1,f));}
    minis.forEach((g,j)=>{if(vis(g,s5)){const[x,y,z,a]=orbit([2,8,11][j],12,t,-.2);const kI=back(prog(t,19.7+j*.2,20.5+j*.2),.8);g.visible=kI>0;g.rotation.set(0,.4*Math.cos(a),.08*Math.sin(t*1.1+j));if(!conv(g,t,j*3,x*1.05,y+.2,z,.6*kI))g.visible=false;}});
    pearls.forEach((g,j)=>{if(vis(g,s5)){const[x,y,z]=orbit(j*2+.5,12,t,.42);const kI=ss(t,19.4+j*.1,20.2+j*.1);g.rotation.set(0,0,0);if(!conv(g,t,j,x*1.12,y+.4*Math.sin(j*2),z,kI))g.visible=false;}});
    if(t>25)pearls.forEach((g,j)=>{const a=j/6*6.283+t*.32,s=ss(t,25.2+j*.1,26.4+j*.1);g.visible=true;g.position.set(Math.cos(a)*2.35,-.1+Math.sin(a)*2.5,-2.2+Math.sin(a*2)*.6);g.scale.setScalar(Math.max(.001,s*1.35));});
    orbR.forEach((g,j)=>{const kI=out3(prog(t,19.5+j*.2,20.8+j*.2)),c=in3(prog(t,23.5,24.6));if(vis(g,kI>0&&c<1)){g.position.set(lerp(0,wLogo.x,c),lerp(.52,wLogo.y,c),lerp(-.35,wLogo.z,c));g.rotation.set(-.86+.04*Math.sin(t+j),(j?-.1:.08),0);{const q=Math.max(.001,kI*(1-c));g.scale.set(q*.86,q*1.18,q);};}});
    // overlay text
    titles.forEach((T,j)=>{const on=t>T.a-.05&&t<T.b+.65;T.lines.forEach(L=>{L.group.visible=on;if(on)L.chars.forEach(c=>{const kI=prog(t,T.a+c.o*.026,T.a+c.o*.026+.62),kO=in3(prog(t,T.b+c.o*.012,T.b+c.o*.012+.36));const f=1-out5(kI),b=back(kI,1.3);c.g.position.set(c.x,c.y-90*f+70*kO+1.5*Math.sin(t*2+c.o*.4),-140*f+120*kO);c.g.rotation.set(1.5*f-1.3*kO,.06*Math.sin(t*1.3)+.5*f,0);c.g.scale.setScalar(Math.max(.001,Math.max(.001,b)*(1-kO)));});});});
    {let sw=-9999;for(const T of titles)if(t>T.a+.9&&t<T.b)sw=-760+((t-T.a-.9)/1.0)*1500;if(t>27.15)sw=-900+((t-27.15)%1.7)/1.1*1800;U.textSweep.value=sw;}
    // finale
    const L1=back(prog(t,24.15,24.95),1.2);if(vis(lg,L1>0)){const mv=smooth(prog(t,24.95,25.75));lg.position.set(0,lerp(Y(620),Y(420),mv)+3*Math.sin(t*1.8),0);lg.scale.setScalar(Math.max(.001,L1*lerp(1.75,.98,mv)));lg.rotation.set(.03*Math.sin(t),(1-out3(prog(t,24.15,25.3)))*-5+.16*Math.sin(t*1.1),0);}
    fin.forEach((L,j)=>{const a=[25.35,25.5][j];if(vis(L.group,t>a))L.chars.forEach((c,n)=>{const kI=prog(t,a+.18+n*.035,a+.62+n*.035);const b=back(kI,1.1);c.g.position.set(c.x,c.y,40*(1-kI));c.g.rotation.set(0,1.2*(1-out3(kI))+.05*Math.sin(t*1.2),0);c.g.scale.set(Math.max(.001,lerp(.6,1,b)*(kI>0?1:0)),Math.max(.001,lerp(.6,1,b)*(kI>0?1:0)),Math.max(.001,b));});});
    {const kI=prog(t,26.05,26.25),kk=in3(kI);const af=t>26.25?1+.07*Math.exp(-(t-26.25)*7)*Math.cos((t-26.25)*26):1;if(vis(price.group,kI>0)){price.group.scale.setScalar(price.k*(kI<1?lerp(2.3,1.07,kk):af)*(1+.008*Math.sin(t*2.2)));price.group.position.z=lerp(700,14,kk);price.group.rotation.set(0,.07*Math.sin(t*1.1),0);}}
    shock.forEach((m,j)=>{const k=prog(t,26.24+j*.07,27.05+j*.1);if(vis(m,k>0&&k<1)){m.position.set(0,Y(1030),-60);m.scale.setScalar(120+out3(k)*(780+j*160));m.rotation.set(0,0,0);m.material.opacity=(1-k)*.9;m.scale.z=(120+out3(k)*780)*(1-k);}});
    {const kI=prog(t,26.35,26.8),b=back(kI,1.2);if(vis(pill,kI>0)){pill.scale.set(Math.max(.001,b),Math.max(.001,lerp(.3,1,b)),Math.max(.001,kI))}const pu=t>26.9?1+.018*Math.max(0,Math.sin((t-26.9)*Math.PI*2/1.25)):1;if(t>26.9)pill.scale.setScalar(pu);cta.chars.forEach((c,n)=>{const q=back(prog(t,26.48+n*.008,26.72+n*.008),1.3);c.g.scale.setScalar(Math.max(.001,q));});}
    const pOn=t>24.75;pm.forEach(m=>m.visible=pOn);if(pOn)for(let n=0;n<PN;n++){const p=tg[n],a0=p.a-.85,k=prog(t,a0,p.a),f=smooth(k),app=ss(t,24.75,25.15);const an=p.w*(t-24.7)*.55+ (1-f)*0,c=Math.cos(an),s=Math.sin(an),oy=p.sy-Y(470),bx=(p.sx*c-oy*s)*lerp(.12,1,app),by=Y(470)+(p.sx*s+oy*c)*lerp(.12,1,app);const keep=n%21===0;const gone=keep?0:ss(t,p.a+.02,p.a+.3);
        const X=lerp(bx,p.x,keep?0:f),Yy=lerp(by,p.y,keep?0:f)+Math.sin(Math.PI*f)*60*(p.w>0?1:-1)*(keep?0:1),Z=lerp(p.sz,p.z+18,keep?0:f);const kr=keep?p.r*(1.0)*ss(t,24.75,25.4):p.r*app*(1-gone);let kz=keep?-Math.abs(Z)*.6-60:Z;v3.set(X,Yy,kz);e.set(p.e[0]+t*p.sp,p.e[1]+t*p.sp*.7,0);q.setFromEuler(e);sc.setScalar(Math.max(.0001,kr));m4.compose(v3,q,sc);pm[n%2].setMatrixAt(n>>1,m4);}
    if(pOn)pm.forEach(m=>m.instanceMatrix.needsUpdate=true);
    scene.updateMatrixWorld(true);};
  return S;}

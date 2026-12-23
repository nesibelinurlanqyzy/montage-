import * as THREE from 'three';
import {M} from './materials.js';
import {slab,face,mesh,group,rrShape,canvasTex} from './lib.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export function makePhone(tex){const W=1.434,H=3,D=.165,R=.262,g=new THREE.Group();
  g.add(mesh(slab(W,H,D,R,.035,5),M.silver));
  g.add(mesh(face(W-.045,H-.045,R-.02),M.bezel,{p:[0,0,D/2+.0015],cast:false}));
  const sw=W-.105,sh=H-.105;const screen=mesh(face(sw,sh,R-.05),new THREE.MeshBasicMaterial({map:tex}),{p:[0,0,D/2+.003],cast:false,recv:false});g.add(screen);
  g.add(mesh(face(W-.045,H-.045,R-.02),M.screenGlass,{p:[0,0,D/2+.006],cast:false,recv:false}));
  // pill camera
  g.add(mesh(face(.34,.1,.05),new THREE.MeshBasicMaterial({color:'#120c1b'}),{p:[0,H/2-.155,D/2+.0045],cast:false}));
  g.add(mesh(new THREE.CircleGeometry(.026,20),M.lens,{p:[.115,H/2-.155,D/2+.0062],cast:false}));
  // back
  const back=mesh(face(W-.05,H-.05,R-.02),M.phoneBack,{p:[0,0,-D/2-.002],r:[0,Math.PI,0],cast:false});g.add(back);
  const bump=group(mesh(slab(.66,.68,.07,.19,.022,4),M.phoneBack));bump.position.set(W/2-.42,H/2-.44,-D/2-.028);g.add(bump);
  for(const[x,y]of[[.155,.155],[.155,-.155],[-.15,0]]){const l=group(mesh(new THREE.CylinderGeometry(.142,.147,.07,48),M.silver,{r:[Math.PI/2,0,0]}),mesh(new THREE.TorusGeometry(.137,.012,12,48),M.chrome,{p:[0,0,-.036]}),mesh(new THREE.CylinderGeometry(.122,.122,.074,48),M.bezel,{r:[Math.PI/2,0,0]}),mesh(new THREE.SphereGeometry(.09,28,18),M.lens,{p:[0,0,-.02],s:[1,1,.35]}),mesh(new THREE.TorusGeometry(.066,.006,8,32),M.deep,{p:[0,0,-.044]}));l.position.set(x,y,-.05);bump.add(l);}
  bump.add(mesh(new THREE.CylinderGeometry(.036,.036,.01,24),M.white,{r:[Math.PI/2,0,0],p:[-.21,.22,-.038]}),mesh(new THREE.CylinderGeometry(.036,.036,.01,24),M.bezel,{r:[Math.PI/2,0,0],p:[-.21,-.22,-.038]}));
  // side keys, antenna gaps, port
  const key=(x,y,h)=>g.add(mesh(new RoundedBoxGeometry(.022,h,.066,3,.01),M.silver,{p:[x,y,0]}));key(W/2+.004,.52,.4);key(-W/2-.004,.95,.13);key(-W/2-.004,.62,.24);key(-W/2-.004,.3,.24);
  const gap=new THREE.MeshStandardMaterial({color:'#e8e4f2',roughness:.5});for(const s of[-1,1])for(const y of[1.12,-1.12])g.add(mesh(new THREE.BoxGeometry(.003,.022,D-.05),gap,{p:[s*(W/2+.0004),y,0],cast:false}));
  g.add(mesh(new RoundedBoxGeometry(.19,.012,.06,3,.005),M.bezel,{p:[0,-H/2+.001,0],cast:false}));for(let i=0;i<5;i++)for(const s of[-1,1])g.add(mesh(new THREE.CylinderGeometry(.0135,.0135,.01,14),M.bezel,{p:[s*(.2+i*.052),-H/2+.002,0],cast:false}));
  g.userData={screen,sw,sh};return g;}
export function makeLaptop(tex){const W=5.6,Dp=3.86,T=.17,g=new THREE.Group();const flat=m=>{m.rotation.x=-Math.PI/2;return m;};
  const base=flat(mesh(slab(W,Dp,T,.2,.045,5),M.silverSoft));g.add(base);const top=T/2;
  g.add(mesh(face(5.0,1.86,.06),new THREE.MeshPhysicalMaterial({color:'#8f8aa6',metalness:.8,roughness:.5}),{p:[0,top+.001,-.72],r:[-Math.PI/2,0,0],cast:false}));
  const kg=new RoundedBoxGeometry(1,.05,1,2,.02);const rows=[[14,.6],[14,1],[14,1],[13,1],[12,1],[8,1]];const L=[];let z=-1.6;
  rows.forEach(([n,h],r)=>{const kh=.31*h;const w=4.9;let ws=Array(n).fill(1);if(r==1)ws[n-1]=1.5;if(r==2)ws[0]=1.5;if(r==3){ws[0]=1.7;ws[n-1]=1.75;}if(r==4){ws[0]=2.2;ws[n-1]=2.2;}if(r==5){ws=[1,1,1,1.25,5.6,1.25,1,1.9];}const s=ws.reduce((a,b)=>a+b);let x=-w/2;for(const q of ws){const kw=q/s*w;L.push([x+kw/2,z+kh/2,kw-.045,kh-.045]);x+=kw;}z+=kh;});
  const keys=new THREE.InstancedMesh(kg,new THREE.MeshPhysicalMaterial({color:'#f3effb',roughness:.45,clearcoat:.3}),L.length);const m4=new THREE.Matrix4();L.forEach(([x,z,w,h],i)=>{m4.compose(new THREE.Vector3(x,top+.018,z),new THREE.Quaternion(),new THREE.Vector3(w,1,h));keys.setMatrixAt(i,m4);});keys.receiveShadow=true;g.add(keys);
  g.add(mesh(face(2.1,1.3,.08),new THREE.MeshPhysicalMaterial({color:'#c9cbd8',metalness:.9,roughness:.3}),{p:[0,top+.002,1.06],r:[-Math.PI/2,0,0],cast:false}));
  g.add(mesh(new THREE.CylinderGeometry(.075,.075,4.4,24),M.deep,{p:[0,top-.01,-Dp/2+.03],r:[0,0,Math.PI/2]}));
  const lid=new THREE.Group();lid.position.set(0,top+.01,-Dp/2+.03);const Hh=3.72,p=new THREE.Group();p.position.y=Hh/2+.03;lid.add(p);
  p.add(mesh(slab(W,Hh,.085,.2,.03,4),M.silverSoft));p.add(mesh(face(W-.05,Hh-.05,.18),M.bezel,{p:[0,0,.044],cast:false}));
  const sw=W-.2,sh=sw*.62;const screen=mesh(face(sw,sh,.09),new THREE.MeshBasicMaterial({map:tex}),{p:[0,.06,.046],cast:false,recv:false});p.add(screen);p.add(mesh(face(W-.05,Hh-.05,.18),M.screenGlass,{p:[0,0,.05],cast:false,recv:false}));
  g.add(lid);g.userData={lid,screen};return g;}
export function makeSet(){const g=new THREE.Group();
  const dome=new THREE.Mesh(new THREE.SphereGeometry(60,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0},R:{value:new THREE.Vector2(1,1)}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t;uniform vec2 R;vec3 L(vec3 c){return pow(c,vec3(2.2));}void main(){vec2 u=gl_FragCoord.xy/R;vec3 pale=L(vec3(.918,.882,.980)),soft=L(vec3(.706,.608,.894)),w=vec3(1.);
     float d=length((u-vec2(.5+.05*sin(t*.35),.62))*vec2(.95,1.));vec3 c=mix(mix(w,pale,.35)*1.02,pale,smoothstep(.0,.34,d));c=mix(c,mix(pale,soft,.62),smoothstep(.22,.82,d));
     float fl=smoothstep(.36,.0,u.y);c=mix(c,mix(soft,pale,.45),fl*.55);
     float b=0.;vec2 o=vec2(-.12,1.12);vec2 q=u-o;float a=atan(q.x*.5625,-q.y);b+=smoothstep(.09,.0,abs(a-.33-.02*sin(t*.4)))*.55;b+=smoothstep(.05,.0,abs(a-.52+.02*sin(t*.5)))*.45;b+=smoothstep(.035,.0,abs(a-.16+.01*sin(t*.7)))*.4;b*=smoothstep(1.35,.15,length(q));c+=vec3(1.,.95,1.05)*b*.5;gl_FragColor=vec4(c,1.);}`}));dome.renderOrder=-10;dome.frustumCulled=false;g.add(dome);
  const floor=mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({color:'#3b2470',opacity:.42}),{p:[0,-2.12,0],r:[-Math.PI/2,0,0],cast:false});g.add(floor);
  // backdrop architecture: big soft ring lights
  const ring=(r,tb,m,p)=>{const k=mesh(new THREE.TorusGeometry(r,tb,24,140),m,{p,cast:false});g.add(k);return k;};
  const glow=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.4,1.7)});
  const r1=ring(3.3,.05,M.silver,[0,.55,-5]),r2=ring(3.12,.022,glow,[0,.55,-5]),r3=ring(4.3,.03,M.lavMetal,[0,.55,-6]);
  // podium
  const pod=new THREE.Group();const prof=(r,h,b)=>{const p=[new THREE.Vector2(0,-h)];p.push(new THREE.Vector2(r-b,-h));for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI/2;p.push(new THREE.Vector2(r-b+Math.cos(a)*b,-h+b+Math.sin(a)*b));}for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;p.push(new THREE.Vector2(r-b+Math.cos(a)*b,-b+Math.sin(a)*b));}p.push(new THREE.Vector2(0,0));return new THREE.LatheGeometry(p,128);};
  pod.add(mesh(prof(1.5,.12,.03),new THREE.MeshPhysicalMaterial({color:'#efe8fc',roughness:.16,clearcoat:1,clearcoatRoughness:.06,metalness:.1}),{p:[0,-1.75,0]}),mesh(prof(1.78,.14,.035),M.lavGloss,{p:[0,-1.86,0]}));
  for(const[r,y]of[[1.51,-1.80],[1.79,-1.92]])pod.add(mesh(new THREE.TorusGeometry(r,.017,12,140),M.chrome,{p:[0,y,0],r:[Math.PI/2,0,0]}));pod.add(mesh(new THREE.TorusGeometry(1.5,.008,8,140),glow,{p:[0,-1.862,0],r:[Math.PI/2,0,0],cast:false}));g.add(pod);
  // floating glass/pearl spheres (soft, out of focus) + dust
  const sph=[];const def=[[-2.5,2.4,-3.2,.42,'glass'],[2.7,1.6,-3.8,.6,'pearl'],[-3.0,-.7,-3.4,.3,'chrome'],[2.2,-1.1,-2.4,.2,'glass'],[1.5,2.9,-2.6,.2,'chrome'],[-1.35,-1.3,2.7,.13,'glass'],[1.5,1.9,2.6,.12,'glass']];
  const mm={glass:M.glass,pearl:M.paleMatte,chrome:M.chrome};def.forEach(([x,y,z,r,k],i)=>{const m=mesh(new THREE.SphereGeometry(r,40,28),mm[k],{p:[x,y,z],cast:false});sph.push([m,x,y,z,i]);g.add(m);});
  const n=150,pos=new Float32Array(n*3);let s=7;const rd=()=>{s=(s*16807)%2147483647;return s/2147483647;};const base=[];for(let i=0;i<n;i++)base.push([(rd()-.5)*8,(rd()-.4)*7,(rd()-.6)*8,rd()*6.28]);const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const dt=canvasTex(64,64);const gr=dt.x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');dt.x.fillStyle=gr;dt.x.fillRect(0,0,64,64);
  const dust=new THREE.Points(pg,new THREE.PointsMaterial({size:.045,map:dt.t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(1.2,1.1,1.3),opacity:.8}));dust.frustumCulled=false;g.add(dust);
  return{g,pod,floor,rings:[r1,r2,r3],update(t){dome.material.uniforms.t.value=t;sph.forEach(([m,x,y,z,i])=>m.position.set(x+.15*Math.sin(t*.5+i),y+.2*Math.sin(t*.6+i*2.1),z+.1*Math.cos(t*.4+i)));for(let i=0;i<n;i++){const b=base[i];pos[i*3]=b[0]+.3*Math.sin(t*.25+b[3]);pos[i*3+1]=((b[1]+t*.09+3)%7+7)%7-3;pos[i*3+2]=b[2]+.3*Math.cos(t*.2+b[3]);}pg.attributes.position.needsUpdate=true;r1.rotation.y=.12*Math.sin(t*.3);r3.rotation.y=-.18*Math.sin(t*.27+1);},dome};}

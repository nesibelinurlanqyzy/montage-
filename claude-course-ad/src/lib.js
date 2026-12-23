import * as THREE from 'three';
import opentype from 'opentype.js';
export const C={pale:'#EAE1FA',soft:'#B49BE4',silver:'#C0C5D0',white:'#FFFFFF',deep:'#302345',clay:'#D97757'};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const prog=(t,a,b)=>clamp((t-a)/(b-a));
export const smooth=x=>x*x*x*(x*(x*6-15)+10);
export const out3=x=>1-Math.pow(1-x,3);
export const out5=x=>1-Math.pow(1-x,5);
export const in3=x=>x*x*x;
export const io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const back=(x,s=1.5)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);
export const ss=(t,a,b)=>smooth(prog(t,a,b));
export const rng=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};

// ---- shared uniforms: a travelling band of light -------------------------------
export const U={sweep:{value:-99},sweepAmt:{value:0},textSweep:{value:-9999}};
export function withSweep(m,k=1){
  m.onBeforeCompile=s=>{s.uniforms.uSweep=U.sweep;s.uniforms.uAmt=U.sweepAmt;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform float uSweep;uniform float uAmt;')
     .replace('#include <opaque_fragment>',`float sd=(vWp.y+vWp.x*.55-uSweep);outgoingLight+=vec3(1.,.96,1.)*uAmt*${k.toFixed(2)}*(exp(-sd*sd*14.)*.8+exp(-sd*sd*160.)*1.6);\n#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'sweep'+k;return m;}
export function fresnelGlass({color='#ffffff',min=.1,max=.85,rough=.06,env=1.6,tint=1,pow=2.2,spec=.5}={}){
  const m=new THREE.MeshPhysicalMaterial({color,roughness:rough,metalness:0,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:env,transparent:true,depthWrite:false,side:THREE.FrontSide,specularIntensity:1,ior:1.6});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),${pow.toFixed(2)});float lum=dot(outgoingLight,vec3(.3,.6,.1));diffuseColor.a*=clamp(mix(${min.toFixed(3)},${max.toFixed(3)},fr)+smoothstep(1.2,4.,lum)*${spec.toFixed(2)},0.,1.);\n#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>`fg${min}_${max}_${pow}_${spec}`;return m;}

// ---- geometry helpers ----------------------------------------------------------
export function rrShape(w,h,r,cont=true){const s=new THREE.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);const k=cont?.62:.5523; // slightly squarer than a circle = continuous corner
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.bezierCurveTo(x-r+r*k,-y,x,-y+r-r*k,x,-y+r);s.lineTo(x,y-r);s.bezierCurveTo(x,y-r+r*k,x-r+r*k,y,x-r,y);s.lineTo(-x+r,y);s.bezierCurveTo(-x+r-r*k,y,-x,y-r+r*k,-x,y-r);s.lineTo(-x,-y+r);s.bezierCurveTo(-x,-y+r-r*k,-x+r-r*k,-y,-x+r,-y);return s;}
export function slab(w,h,d,r,bevel=.02,seg=3){const g=new THREE.ExtrudeGeometry(rrShape(w-2*bevel,h-2*bevel,Math.max(r-bevel,.001)),{depth:d-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:seg,curveSegments:14});g.translate(0,0,-(d-2*bevel)/2);return g;}
export function face(w,h,r,uv=[0,0,1,1]){const g=new THREE.ShapeGeometry(rrShape(w,h,r),14);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,lerp(uv[0],uv[2],p.getX(i)/w+.5),lerp(uv[1],uv[3],p.getY(i)/h+.5));return g;}
export const mesh=(g,m,o={})=>{const k=new THREE.Mesh(g,m);k.castShadow=o.cast!==false;k.receiveShadow=o.recv!==false;if(o.p)k.position.set(...o.p);if(o.r)k.rotation.set(...o.r);if(o.s)k.scale.set(...(Array.isArray(o.s)?o.s:[o.s,o.s,o.s]));return k;};
export const group=(...c)=>{const g=new THREE.Group();c.forEach(x=>x&&g.add(x));return g;};
export function canvasTex(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return{c,x:c.getContext('2d'),t,w,h};}

// ---- 3D type -------------------------------------------------------------------
const signed=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=(p[j].x-p[i].x)*(p[j].y+p[i].y);return a/2;};
function inside(pt,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>pt.y)!==(b.y>pt.y)&&pt.x<(b.x-a.x)*(pt.y-a.y)/(b.y-a.y)+a.x)c=!c;}return c;}
export function pathToShapes(cmds){const paths=[];let p=null;for(const c of cmds){if(c.type==='M'){p=new THREE.Path();paths.push(p);p.moveTo(c.x,-c.y);}else if(c.type==='L')p.lineTo(c.x,-c.y);else if(c.type==='Q')p.quadraticCurveTo(c.x1,-c.y1,c.x,-c.y);else if(c.type==='C')p.bezierCurveTo(c.x1,-c.y1,c.x2,-c.y2,c.x,-c.y);}
  const L=paths.filter(p=>p.curves.length).map(p=>{const pts=p.getPoints(6);return{p,pts,a:Math.abs(signed(pts)),sg:Math.sign(signed(pts))};}).sort((a,b)=>b.a-a.a);
  const outer=L[0]?.sg,shapes=[];for(const q of L){if(q.sg===outer){const s=new THREE.Shape();s.curves=q.p.curves;s._pts=q.pts;shapes.push(s);}else{const h=shapes.filter(s=>inside(q.pts[0],s._pts)).pop();if(h)h.holes.push(q.p);}}return shapes;}
export const fonts={};
export async function loadFonts(url){for(const k of['Bold','ExtraBold']){fonts[k]=opentype.parse(await(await fetch(url(`fonts/Montserrat-${k}.ttf`))).arrayBuffer());}}
/** returns {group, chars:[{g,mesh,cx,w}], width}. Units = pixels, baseline-centred on x. */
export function text3D(str,{size,font='ExtraBold',depth=.16,mats,track=0,bevel=.018}){const f=fonts[font],sc=size/f.unitsPerEm;let x=0;const chars=[];const glyphs=f.stringToGlyphs(str,{features:{liga:false}});
  glyphs.forEach((gl,i)=>{const adv=gl.advanceWidth*sc+track;const nx=glyphs[i+1]?f.getKerningValue(gl,glyphs[i+1])*sc:0;const cm=gl.getPath(0,0,size).commands;if(cm.length){const sh=pathToShapes(cm);const g=new THREE.ExtrudeGeometry(sh,{depth:size*depth,bevelEnabled:true,bevelThickness:size*bevel,bevelSize:size*bevel*.8,bevelOffset:-size*bevel*.45,bevelSegments:3,curveSegments:8});g.computeBoundingBox();const cx=(g.boundingBox.min.x+g.boundingBox.max.x)/2,cy=size*.35;g.translate(-cx,-cy,-size*depth/2);
    const m=new THREE.Mesh(g,mats);const h=new THREE.Group();h.add(m);chars.push({g:h,m,x:x+cx,y:cy,shapes:sh,cx,cy,i});}x+=adv+nx;});
  const G=new THREE.Group(),width=x-track;chars.forEach(c=>{c.x-=width/2;c.g.position.set(c.x,c.y,0);G.add(c.g);});return{group:G,chars,width};}
export function sampleText(tx,n,rand){ // random points on the glyph faces (px units, local to text group)
  const tris=[];let A=0;for(const c of tx.chars){const g=new THREE.ShapeGeometry(c.shapes,6),p=g.attributes.position,ix=g.index;for(let i=0;i<ix.count;i+=3){const v=[0,1,2].map(k=>[p.getX(ix.getX(i+k))-c.cx+c.x,p.getY(ix.getX(i+k))]);const a=Math.abs((v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(v[1][1]-v[0][1]))/2;A+=a;tris.push([A,v]);}}
  const o=[];for(let i=0;i<n;i++){const r=rand()*A;let lo=0,hi=tris.length-1;while(lo<hi){const m=lo+hi>>1;tris[m][0]<r?lo=m+1:hi=m;}const v=tris[lo][1];let a=rand(),b=rand();if(a+b>1){a=1-a;b=1-b;}o.push([v[0][0]+a*(v[1][0]-v[0][0])+b*(v[2][0]-v[0][0]),v[0][1]+a*(v[1][1]-v[0][1])+b*(v[2][1]-v[0][1])]);}return o;}

import * as THREE from 'three';
import {C,withSweep,fresnelGlass} from './lib.js';
const P=o=>new THREE.MeshPhysicalMaterial(o);
export const M={};
export function initMaterials(){
  M.silver=withSweep(P({color:'#cdd1db',metalness:1,roughness:.2,envMapIntensity:1.15}));
  M.silverSoft=withSweep(P({color:C.silver,metalness:1,roughness:.36,envMapIntensity:1.15}));
  M.chrome=P({color:'#e4e5ee',metalness:1,roughness:.06,envMapIntensity:1.2});
  M.lavMetal=P({color:'#b9a0ea',metalness:1,roughness:.24,envMapIntensity:1.2});
  M.lavGloss=withSweep(P({color:'#c6b4ea',metalness:.3,roughness:.26,clearcoat:1,clearcoatRoughness:.12}));
  M.lavMatte=P({color:'#b39be0',roughness:.62,sheen:.5,sheenColor:new THREE.Color('#fff'),sheenRoughness:.5});
  M.paleMatte=P({color:'#e6dcfa',roughness:.5,clearcoat:.3,clearcoatRoughness:.4});
  M.white=P({color:'#f7f4ff',roughness:.35,clearcoat:.7,clearcoatRoughness:.2});
  M.deep=P({color:C.deep,roughness:.28,clearcoat:1,clearcoatRoughness:.08});
  M.deepMatte=P({color:'#3d2d58',roughness:.55});
  M.bezel=P({color:'#17111f',roughness:.15,clearcoat:1,clearcoatRoughness:.03});
  M.lens=P({color:'#1b1430',roughness:.05,metalness:.3,clearcoat:1,clearcoatRoughness:.0,iridescence:1,iridescenceIOR:1.8});
  M.phoneBack=withSweep(P({color:'#c9ccd8',metalness:.82,roughness:.3,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:1.1}));
  M.skin=P({color:'#e8b594',roughness:.55,sheen:.6,sheenColor:new THREE.Color('#ffd9d0'),sheenRoughness:.4});
  M.hair=P({color:'#3a2636',roughness:.38,clearcoat:.4,clearcoatRoughness:.35});
  M.cheek=new THREE.MeshStandardMaterial({color:'#f0958f',roughness:.8,transparent:true,opacity:.45});
  M.mouth=P({color:'#a8463f',roughness:.5});
  M.clay=new THREE.MeshBasicMaterial({color:C.clay});M.claySide=P({color:'#b85c40',roughness:.4,emissive:'#7a3a28',emissiveIntensity:.5});
  M.glass=fresnelGlass({min:.10,max:.8});
  M.glassSheet=fresnelGlass({color:'#f4eeff',min:.26,max:.85,rough:.12});
  M.screenGlass=fresnelGlass({color:'#1a1426',min:.0,max:.3,rough:.03,env:.9,pow:3.4,spec:.22});
  M.textFace=P({color:'#2c1a52',metalness:0,roughness:.85,specularIntensity:.15,envMapIntensity:.55,emissive:'#33205c',emissiveIntensity:.4,clearcoat:.2,clearcoatRoughness:.05});
  M.textSide=P({color:'#dcdce8',metalness:1,roughness:.14,envMapIntensity:1.25});
  M.priceFace=P({color:'#3f2688',metalness:0,roughness:.8,specularIntensity:.2,envMapIntensity:.6,emissive:'#3b2378',emissiveIntensity:.4,clearcoat:.45,clearcoatRoughness:.05});
  M.pill=P({color:'#251a38',roughness:.35,envMapIntensity:.5,clearcoat:.6,clearcoatRoughness:.12});
  return M;}
export function makeEnv(gl){const s=new THREE.Scene();const E=(c,i)=>{const m=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide});return m;};
  const add=(w,h,p,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),E(c,i));m.position.set(...p);m.lookAt(0,0,0);s.add(m);};
  const dome=new THREE.Mesh(new THREE.SphereGeometry(20,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;void main(){float y=normalize(p).y;vec3 a=vec3(.17,.11,.33),b=vec3(.50,.38,.80),c=vec3(.95,.88,1.05);vec3 k=y<0.?mix(b,a,smoothstep(0.,.75,-y)):mix(b,c,smoothstep(0.,.7,y));gl_FragColor=vec4(mix(vec3(dot(k,vec3(.33))),k,.42)*.70,1.);}'}));s.add(dome);
  add(9,5,[0,11,2],'#ffffff',7);add(2.2,11,[-10,2,4],'#ffffff',9);add(1.6,10,[10,1.5,5],'#f0e6ff',7);add(.5,12,[-5,3,11],'#ffffff',6);add(5,3,[5,6,-10],'#e6d8ff',4);
  add(3.4,12,[-9,0,-4],'#1d1230',1);add(3,12,[8.5,0,-3],'#1d1230',1);add(1.4,9,[4,0,11],'#241640',1);add(12,2.2,[0,-4,10],'#2a1b48',1);
  const pm=new THREE.PMREMGenerator(gl);const t=pm.fromScene(s,.012,.1,60,{size:512}).texture;return t;}

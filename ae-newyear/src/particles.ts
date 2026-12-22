import * as THREE from "three";
import { rng } from "./ease";

const frag = `varying float vA; varying vec3 vC; uniform float uSoft;
void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; float a=mix(exp(-d*d*5.),smoothstep(1.,.75,d)*.55,uSoft); gl_FragColor=vec4(vC*vA*a,1.); }`;
const mk = (vs: string, u: any, soft = 0) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: frag, uniforms: { ...u, uSoft: { value: soft } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });

/** Логотип контурына жиналатын / одан шашылатын алтын бөлшектер */
export const logoParticles = (targets: Float32Array, seed: number) => {
  const n = targets.length / 3, r = rng(seed), st = new Float32Array(n * 3), rd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, R = 5 + r() * 10;
    st.set([Math.cos(a) * R, Math.sin(a) * R * 1.3, -14 + r() * 34], i * 3); rd.set([r(), r(), r(), r()], i * 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(targets, 3)); g.setAttribute("st", new THREE.BufferAttribute(st, 3)); g.setAttribute("rd", new THREE.BufferAttribute(rd, 4));
  const m = mk(`attribute vec3 st; attribute vec4 rd; uniform float uP,uFade,uT,uOut; varying float vA; varying vec3 vC;
  void main(){ float k=clamp((uP-rd.x*.42)/.58,0.,1.); float e=1.-pow(1.-k,3.4);
   vec3 p=mix(st,position,e); float w=(1.-e); float an=w*w*3.6*(rd.y>.5?1.:.75); float c=cos(an),s=sin(an); p.xy=mat2(c,-s,s,c)*p.xy;
   p+=vec3(sin(uT*3.+rd.z*40.),cos(uT*2.6+rd.w*40.),sin(uT*2.+rd.y*40.))*(.02+w*.5);
   p+=normalize(vec3(rd.y-.5,rd.z-.5,rd.w-.35)+position*.03)*uOut*uOut*(6.+rd.x*22.);
   vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
   float tw=.55+.45*sin(uT*14.+rd.w*60.); gl_PointSize=(rd.z>.96?13.:4.2+rd.y*3.4)*30./-mv.z*(1.+w*.6);
   vA=uFade*smoothstep(0.,.08,k+.02)*(.35+tw)*(1.-uOut*.7); vC=mix(vec3(1.,.5,.12),vec3(1.,.86,.5),rd.y)*1.3; }`,
    { uP: { value: 0 }, uFade: { value: 1 }, uT: { value: 0 }, uOut: { value: 0 } });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
};

/** Қар, алтын тозаң, бокэ — бір шейдер */
export const field = (n: number, seed: number, o: { box: number[]; vel: number[]; size: number[]; col: string; col2: string; a: number; soft?: number; sway?: number }) => {
  const r = rng(seed), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), rd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { p.set([r(), r(), r()], i * 3); rd.set([r(), r(), r(), r()], i * 4); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("rd", new THREE.BufferAttribute(rd, 4));
  const V = (a) => ({ value: new THREE.Vector3(...a) });
  const m = mk(`attribute vec4 rd; uniform float uT,uAl,uSway; uniform vec3 uB,uV,uO,c1,c2; uniform vec2 uS; varying float vA; varying vec3 vC;
  void main(){ vec3 q=position+uV*uT*(.6+rd.x*.8)/uB; q=fract(q); float ed=smoothstep(0.,.08,q.y)*smoothstep(1.,.92,q.y);
   vec3 w=(q-.5)*uB+uO; w.x+=sin(uT*(.6+rd.y)+rd.z*6.3)*uSway; vec4 mv=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mv;
   gl_PointSize=mix(uS.x,uS.y,rd.y*rd.y)*30./-mv.z; vA=uAl*ed*(.4+.6*rd.z)*(.7+.3*sin(uT*5.*rd.w+rd.x*30.)); vC=mix(c1,c2,rd.w); }`,
    { uT: { value: 0 }, uAl: { value: o.a }, uSway: { value: o.sway ?? 0.4 }, uB: V(o.box.slice(0, 3)), uO: V([0, 0, o.box[3] ?? 0]), uV: V(o.vel), uS: { value: new THREE.Vector2(...(o.size as [number, number])) }, c1: { value: new THREE.Color(o.col) }, c2: { value: new THREE.Color(o.col2) } }, o.soft ?? 0);
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; return pts;
};

/** Бір нүктеден шашылатын ұшқын */
export const burst = (n: number, seed: number) => {
  const r = rng(seed), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), rd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); p.set([Math.cos(a) * q, Math.sin(a) * q, z], i * 3); rd.set([r(), r(), r(), r()], i * 4); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("rd", new THREE.BufferAttribute(rd, 4));
  const m = mk(`attribute vec4 rd; uniform float uA,uR; uniform vec3 uSc; varying float vA; varying vec3 vC;
  void main(){ float l=.7+rd.x*.9; float k=clamp(uA/l,0.,1.); vec3 w=position*uSc*uR*(1.-exp(-uA*(3.+rd.y*3.)))*(.35+rd.z); w.y-=uA*uA*1.3;
   vec4 mv=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(3.+rd.y*7.)*30./-mv.z;
   vA=(uA>0.?1.:0.)*pow(1.-k,1.5)*(.6+.6*sin(uA*30.+rd.w*60.)); vC=mix(vec3(1.,.55,.15),vec3(1.,.9,.6),rd.w)*1.5; }`,
    { uA: { value: -1 }, uR: { value: 7 }, uSc: { value: new THREE.Vector3(1, 1, 0.8) } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; return pts;
};

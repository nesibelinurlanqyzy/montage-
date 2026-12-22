import * as THREE from "three";

/** Студиялық жарық: софтбокстар көрінетін қоршаған орта (металл шағылысы үшін) */
export const makeEnv = (r: THREE.WebGLRenderer) => {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0.012, 0.01, 0.008);
  const box = (x, y, z, w, h, c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(0, 9, 4, 12, 4, "#fff1d6", 9);
  box(-9, 2, 4, 2.2, 12, "#ffe2b0", 11);
  box(9, 1, 3, 1.6, 12, "#fff4e2", 12);
  box(4, 4, 10, 5, 1.2, "#fff0d0", 6);
  box(-4, -3, 10, 7, 0.8, "#ffc873", 3);
  box(0, 0, 12, 9, 5, "#7a5a2c", 0.55);
  box(0, -9, 2, 14, 4, "#c98a35", 1.2);
  box(6, 5, -8, 5, 5, "#ffd9a0", 6);
  box(-6, 3, -9, 3, 7, "#dfe8ff", 4);
  const p = new THREE.PMREMGenerator(r);
  const t = p.fromScene(s, 0.02).texture;
  p.dispose();
  return t;
};

export type FxU = {
  uSweep: { value: number }; uSweepI: { value: number };
  uReveal: { value: number }; uRevealDir: { value: THREE.Vector2 };
  uY: { value: THREE.Vector2 }; uGrad: { value: number };
};
/** Жарық сәулесі (sweep), маскамен ашылу (reveal) және алтын градиент қосылған металл */
export const fx = (mat: THREE.MeshPhysicalMaterial, grad = 0, y0 = 0, y1 = 1) => {
  const u: FxU = {
    uSweep: { value: -99 }, uSweepI: { value: 3 },
    uReveal: { value: 999 }, uRevealDir: { value: new THREE.Vector2(1, 0) },
    uY: { value: new THREE.Vector2(y0, y1) }, uGrad: { value: grad },
  };
  mat.userData.u = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vL;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz; vL=transformed;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vW; varying vec3 vL; uniform float uSweep,uSweepI,uReveal,uGrad; uniform vec2 uRevealDir,uY;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float rd=dot(vW.xy,uRevealDir)-uReveal; if(rd>0.) discard;
if(uGrad>0.){ float g=clamp((vL.y-uY.x)/(uY.y-uY.x),0.,1.);
 vec3 gc=mix(vec3(.56,.33,.095),vec3(1.,.83,.50),smoothstep(0.,1.,g)); diffuseColor.rgb=mix(diffuseColor.rgb,gc,uGrad);}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*.16*uGrad;
float sw=vW.x+vW.y*.45-uSweep; float band=exp(-sw*sw*2.2)+.35*exp(-pow(sw+1.3,2.)*9.);
totalEmissiveRadiance+=vec3(1.,.86,.56)*band*uSweepI*.36;
totalEmissiveRadiance+=vec3(1.,.7,.3)*smoothstep(-.35,0.,rd)*5.;`);
  };
  return mat;
};
export const U = (m: THREE.Material) => m.userData.u as FxU;

export const gold = (o: THREE.MeshPhysicalMaterialParameters = {}, y0 = 0, y1 = 1, grad = 1) =>
  fx(new THREE.MeshPhysicalMaterial({ color: "#e9b355", metalness: 1, roughness: 0.24, envMapIntensity: 1.25, ...o }), grad, y0, y1);
export const goldSide = () =>
  fx(new THREE.MeshPhysicalMaterial({ color: "#c98a2e", metalness: 1, roughness: 0.3, envMapIntensity: 1.1 }));
export const silver = (o = {}) => new THREE.MeshPhysicalMaterial({ color: "#c9ccd2", metalness: 1, roughness: 0.3, envMapIntensity: 1.1, ...o });
export const plastic = (o = {}) => new THREE.MeshPhysicalMaterial({ color: "#0c0c0e", metalness: 0.1, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35, envMapIntensity: 1, ...o });

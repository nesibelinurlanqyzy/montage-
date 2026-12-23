// Cinematic accumulation renderer: every output frame is the average of N sub-frames, each with
// its own time (motion blur), lens position (depth of field), light position (soft shadows) and pixel offset (AA).
import * as THREE from 'three';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quad=(fs,u,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,...o});
export class Pipeline{
  constructor(gl,w,h){this.gl=gl;this.w=w;this.h=h;const rt=(w,h,type,depth)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:depth,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    this.scene=rt(w,h,THREE.HalfFloatType,true);this.acc=rt(w,h,THREE.FloatType,false);
    this.b=[4,8,16,32].map(k=>[rt(w/k|0,h/k|0,THREE.HalfFloatType,false),rt(w/k|0,h/k|0,THREE.HalfFloatType,false)]);
    this.qs=new THREE.Scene();this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.qs.add(this.q);
    this.mAdd=quad('uniform sampler2D a;uniform float k;varying vec2 vUv;void main(){gl_FragColor=vec4(min(texture2D(a,vUv).rgb,vec3(24.))*k,1.);}',{a:{value:null},k:{value:1}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
    this.mDown=quad('uniform sampler2D a;uniform vec2 px;uniform float th;varying vec2 vUv;void main(){vec3 c=vec3(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec3 s=texture2D(a,vUv+(vec2(float(x),float(y))-1.5)*px).rgb;float l=max(s.r,max(s.g,s.b));c+=s*(th>0.?smoothstep(th,th+1.4,l):1.);}gl_FragColor=vec4(c/16.,1.);}',{a:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
    this.mBlur=quad('uniform sampler2D a;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(a,vUv).rgb*.1964;float w[6];w[0]=.1747;w[1]=.1210;w[2]=.0656;w[3]=.0278;w[4]=.0092;w[5]=.0035;for(int i=0;i<6;i++){vec2 o=d*float(i+1);c+=(texture2D(a,vUv+o).rgb+texture2D(a,vUv-o).rgb)*w[i];}gl_FragColor=vec4(c,1.);}',{a:{value:null},d:{value:new THREE.Vector2()}});
    this.mFin=quad(`uniform sampler2D a,b0,b1,b2,b3;uniform float bloom,seed,flash,ca;uniform vec2 R;varying vec2 vUv;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b));float p=max(c.r,max(c.g,c.b));float s=.78;if(p<s)return c;float d=1.-s;float n=1.-d*d/(p+d-s);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
      void main(){vec2 q=vUv-.5;vec2 o=q*dot(q,q)*ca;vec3 c=vec3(texture2D(a,vUv+o).r,texture2D(a,vUv).g,texture2D(a,vUv-o).b);
      c+=bloom*(texture2D(b0,vUv).rgb*.5+texture2D(b1,vUv).rgb*.6+texture2D(b2,vUv).rgb*.6+texture2D(b3,vUv).rgb*.6);
      float v=dot(q*vec2(1.,.82),q*vec2(1.,.82));c*=mix(vec3(1.),vec3(.86,.82,.93),smoothstep(.10,.52,v));c=mix(c,vec3(1.35,1.28,1.45),flash);c=neutral(c);
      c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.30);c+=(h(gl_FragCoord.xy+seed)+h(gl_FragCoord.xy+seed*1.7+31.)-1.)*(1.6/255.);gl_FragColor=vec4(c,1.);}`,
      {a:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},bloom:{value:.22},seed:{value:0},flash:{value:0},ca:{value:.003},R:{value:new THREE.Vector2(w,h)}});}
  pass(m,t){this.q.material=m;this.gl.setRenderTarget(t);this.gl.render(this.qs,this.qc);}
  /** S:{update(t,i),scene,camera,cam:{focus,aperture,flash},light,lightBase} */
  render(S,t,frame,N,shutter=.55/30){const gl=this.gl;gl.autoClear=false;gl.toneMapping=THREE.NoToneMapping;gl.outputColorSpace=THREE.LinearSRGBColorSpace;gl.setClearColor(0,0);
    gl.setRenderTarget(this.acc);gl.clear();S.prepare(t,frame);const ga=2.399963;const cam=S.camera;
    for(let i=0;i<N;i++){const ti=N>1?t+((i+.5)/N-.5)*shutter:t;S.update(Math.max(ti,0),i);
      const j=(i*7+3)%N; // decorrelate lens position from time
      const r=N>1?Math.sqrt((j+.5)/N):0,a=j*ga+frame*.7,ap=S.cam.aperture,lx=Math.cos(a)*r*ap,ly=Math.sin(a)*r*ap;
      cam.updateMatrixWorld();const e=cam.matrixWorld.elements;cam.position.set(cam.position.x+e[0]*lx+e[4]*ly,cam.position.y+e[1]*lx+e[5]*ly,cam.position.z+e[2]*lx+e[6]*ly);cam.updateMatrixWorld(true);cam.updateProjectionMatrix();
      const P=cam.projectionMatrix.elements,D=S.cam.focus;const hx=((i*.7549+.5)%1-.5)*1.3,hy=((i*.5698+.5)%1-.5)*1.3;P[8]+=-P[0]*lx/D+(N>1?hx*2/this.w:0);P[9]+=-P[5]*ly/D+(N>1?hy*2/this.h:0);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const L=S.light,b=S.lightBase,la=i*ga,lr=Math.sqrt((i+.5)/N)*S.lightSize;if(N>1)L.position.set(b.x+Math.cos(la)*lr,b.y,b.z+Math.sin(la)*lr);else L.position.copy(b);
      gl.setRenderTarget(this.scene);gl.clear();gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;cam.layers.set(0);gl.render(S.scene,cam);
      if(S.textVisible){gl.clearDepth();gl.shadowMap.needsUpdate=false;cam.layers.set(1);gl.render(S.scene,cam);}
      this.mAdd.uniforms.a.value=this.scene.texture;this.mAdd.uniforms.k.value=1/N;this.pass(this.mAdd,this.acc);}
    let src=this.acc;this.b.forEach(([A,B],i)=>{const d=this.mDown.uniforms;d.a.value=src.texture;d.px.value.set(1/src.width*(i?0.5:1),1/src.height*(i?.5:1));d.th.value=i?0:1.05;this.pass(this.mDown,A);const u=this.mBlur.uniforms;u.a.value=A.texture;u.d.value.set(1/A.width,0);this.pass(this.mBlur,B);u.a.value=B.texture;u.d.value.set(0,1/A.height);this.pass(this.mBlur,A);src=A;});
    const f=this.mFin.uniforms;f.a.value=this.acc.texture;['b0','b1','b2','b3'].forEach((k,i)=>f[k].value=this.b[i][0].texture);f.seed.value=(frame*17.13)%977;f.flash.value=S.cam.flash||0;this.pass(this.mFin,null);}
}

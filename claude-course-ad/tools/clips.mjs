// Original procedural "footage": ray-marched landscapes, saved as 2x2 atlas JPG frames.
import {createRequire} from 'module';import fs from 'fs';
const require=createRequire('/opt/node22/lib/node_modules/');const {chromium}=require('playwright');
const [from,to,step=1,out='public/clips']=process.argv.slice(2);const W=432,H=576;
const frag=`precision highp float;uniform vec2 R;uniform float T;uniform int M;uniform sampler2D N;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 float a=texture2D(N,(i+.5)/256.).r,b=texture2D(N,(i+vec2(1.5,.5))/256.).r,c=texture2D(N,(i+vec2(.5,1.5))/256.).r,d=texture2D(N,(i+1.5)/256.).r;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
mat2 m2=mat2(1.6,-1.2,1.2,1.6);
float fbm(vec2 p,int o){float s=0.,a=.5;for(int i=0;i<9;i++){if(i>=o)break;s+=a*n(p);p=m2*p;a*=.5;}return s;}
float ridge(vec2 p,int o){float s=0.,a=.5,w=1.;for(int i=0;i<9;i++){if(i>=o)break;float v=1.-abs(2.*n(p)-1.);v*=v;s+=a*v*w;w=clamp(v*1.6,0.,1.);p=m2*p;a*=.5;}return s;}
float wave(vec2 p,int o){float s=0.,a=.5;vec2 q=p;for(int i=0;i<8;i++){if(i>=o)break;float t=T*(.9+.25*float(i));vec2 d=vec2(sin(float(i)*1.7),cos(float(i)*1.7));s+=a*(1.-abs(2.*n(q+d*t*.6)-1.));q=m2*q;a*=.42;}return s;}
float map(vec2 p,int o){
 if(M==0){float v=smoothstep(.6,5.5,abs(p.x+.7*sin(p.y*.22)));return -.35+v*(ridge(p*.17+3.,o)*4.6+.25*fbm(p*.9,o))+.12*fbm(p*2.,o);}
 if(M==1)return wave(p*.7,o)*.42-.4;
 if(M==2){float d=abs(p.x+1.1*sin(p.y*.35)+.5*sin(p.y*.9));float h=smoothstep(.5,2.6,d+1.2*fbm(p*.8,o))*3.1;float st=h*3.2;h=mix(h,(floor(st)+smoothstep(.25,.9,fract(st)))/3.2,.72);return h+.35*fbm(p*2.2,o)-.3;}
 return 1.7*fbm(p*.22+7.,(o<4?o:4))+.10*fbm(p*2.6,o)-.6;}
vec3 sunD(){return M==0?normalize(vec3(-.55,.30,.75)):M==1?normalize(vec3(.12,.13,1.)):M==2?normalize(vec3(.7,.55,.2)):normalize(vec3(-.6,.38,.6));}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 s=sunD();float g=max(dot(d,s),0.);vec3 a,b,c;
 if(M==0){a=vec3(1.,.72,.62);b=vec3(.42,.45,.78);c=vec3(1.,.75,.5);}else if(M==1){a=vec3(1.,.6,.42);b=vec3(.38,.36,.66);c=vec3(1.,.7,.4);}
 else if(M==2){a=vec3(.93,.82,.80);b=vec3(.32,.5,.82);c=vec3(1.,.9,.7);}else{a=vec3(.86,.88,.95);b=vec3(.25,.46,.82);c=vec3(1.,.9,.72);}
 vec3 k=mix(a,b,1.-exp(-y*4.2));k+=c*(.35*pow(g,8.)+.6*pow(g,64.)+3.*smoothstep(.9988,.9995,g)*(M==1?1.:.6));
 vec2 q=d.xz/(d.y+.12)*.9+vec2(T*.03,T*.05);float cl=smoothstep(.46,.86,fbm(q*1.3,6));k=mix(k,mix(vec3(1.),c,.35)*1.05,cl*smoothstep(.02,.25,d.y)*.8);return k;}
vec3 nor(vec2 p,float t,int o){float e=max(.004,.0016*t);float h=map(p,o);return normalize(vec3(h-map(p+vec2(e,0),o),e,h-map(p+vec2(0,e),o)));}
float march(vec3 ro,vec3 rd,float mx,int o){float t=.05,l=0.;for(int i=0;i<150;i++){vec3 p=ro+rd*t;float h=p.y-map(p.xz,o);if(h<.0012*t||t>mx)break;l=t;t+=h*(M==2?.32:.42)+.002*t;if(p.y>5.&&rd.y>0.)return mx+1.;}return t;}
vec3 shade(vec3 ro,vec3 rd,float t){vec3 p=ro+rd*t,s=sunD();vec3 nn=nor(p.xz,t,8);float df=max(dot(nn,s),0.);
 float sh=1.;{float tt=.08;for(int i=0;i<22;i++){vec3 q=p+s*tt;float h=q.y-map(q.xz,5);sh=min(sh,10.*h/tt);if(sh<.02)break;tt+=clamp(h,.05,.5);}sh=clamp(sh,0.,1.);}
 float am=.5+.5*nn.y;vec3 c,sc=M==2?vec3(2.3,1.8,1.35):M==0?vec3(2.6,1.7,1.25):vec3(2.2,1.85,1.35),ac=M==2?vec3(.38,.42,.62):vec3(.36,.40,.66);
 float f=fbm(p.xz*3.,5);
 if(M==0){c=mix(vec3(.16,.13,.14),vec3(.30,.26,.27),f);c=mix(c,vec3(.10,.15,.08),smoothstep(.55,.8,nn.y)*(1.-smoothstep(.3,1.1,p.y)));c=mix(c,vec3(.86,.88,.95),smoothstep(.45,.72,nn.y+.12*f)*smoothstep(.75,1.5,p.y+.6*f));}
 else if(M==2){float b=fract(p.y*2.1+.25*f);c=mix(vec3(.62,.27,.15),vec3(.85,.50,.30),smoothstep(.2,.8,b));c=mix(c,vec3(.72,.44,.27),smoothstep(.75,.95,nn.y));c*=.75+.5*f;}
 else{c=mix(vec3(.17,.26,.07),vec3(.42,.42,.15),f);c=mix(c,vec3(.36,.24,.40),smoothstep(.55,.7,fbm(p.xz*1.1+9.,4))*.8);c*=.8+.5*fbm(p.xz*16.,3);}
 c*=sc*df*sh+ac*am+.15*sc*max(dot(nn,normalize(vec3(-s.x,0.,-s.z))),0.);return c;}
vec3 fog(vec3 c,vec3 rd,float t){float d=M==2?.0016:M==0?.0028:.0022;return mix(c,sky(normalize(vec3(rd.x,.03,rd.z))),1.-exp(-d*t*t));}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;float z=T*(M==1?.35:M==2?.42:M==3?.6:.5);vec3 ro=vec3(0.,0.,z);
 if(M==0){ro.x=-.7*sin(z*.22);ro.y=.62+.05*T;}else if(M==1)ro.y=.42+.04*sin(T);else if(M==2){ro.x=-1.1*sin(z*.35)-.5*sin(z*.9);ro.y=1.0;}else ro.y=max(1.35,map(ro.xz+vec2(0,.6),4)+.75);
 float yaw=(M==0?.10:.06)*sin(T*.5),pit=M==0?.10:M==1?-.02:M==2?.10:-.10;vec3 rd=normalize(vec3(u.x,u.y,1.75));
 rd.yz=mat2(cos(pit),-sin(pit),sin(pit),cos(pit))*rd.yz;rd.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*rd.xz;float mx=42.;vec3 c;
 float t=march(ro,rd,mx,M==1?5:6);
 if(M==1){if(rd.y<-.001&&t<=mx){vec3 p=ro+rd*t;vec3 q=nor(p.xz,t,8);q=normalize(mix(q,vec3(0,1,0),clamp(t/30.,0.,.75)));float F=.03+.97*pow(1.-max(dot(q,-rd),0.),5.);vec3 r=reflect(rd,q);r.y=abs(r.y);
   vec3 s=sunD();c=mix(vec3(.05,.09,.16)+vec3(.10,.16,.20)*max(p.y+.35,0.)*2.,sky(r)*.85,F)+vec3(1.,.72,.45)*pow(max(dot(r,s),0.),180.)*2.2;c=mix(c,sky(normalize(vec3(rd.x,.02,rd.z))),1.-exp(-.0012*t*t));}else c=sky(rd);}
 else{c=t>mx?sky(rd):fog(shade(ro,rd,t),rd,t);
  if(M==0&&rd.y<0.){float w=(-.02-ro.y)/rd.y;if(w>0.&&w<t){vec3 p=ro+rd*w;float e=.02;vec2 q=p.xz*vec2(5.,9.);vec3 nn=normalize(vec3((n(q+T)-n(q+vec2(.3,0)+T))*.05,1.,(n(q-T)-n(q+vec2(0,.3)-T))*.05));vec3 r=reflect(rd,nn);r.y=abs(r.y)+.001;float t2=march(p+vec3(0,.02,0),r,mx,5);
   vec3 k=t2>mx?sky(r):fog(shade(p,r,t2),r,t2);float F=.12+.88*pow(1.-max(-rd.y,0.),4.);c=mix(vec3(.05,.10,.14),k*.92,F);}}}
 c=c/(1.+c*.42)*1.12;c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.45);c*=1.-.16*dot(u,u);gl_FragColor=vec4(c,1.);}`;
const html=`<body style="margin:0"><canvas id=c width=${W*2} height=${H*2}></canvas>`;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>console.log(m.text()));await p.setContent(html);
await p.evaluate(([frag])=>{const c=document.getElementById('c'),g=c.getContext('webgl',{preserveDrawingBuffer:true});window.g=g;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.log(g.getShaderInfoLog(o));return o;};
 const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,frag));g.linkProgram(P);g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 let s=12345;const d=new Uint8Array(65536);for(let i=0;i<65536;i++){s=(s*1664525+1013904223)>>>0;d[i]=s>>>24;}
 g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,256,256,0,g.LUMINANCE,g.UNSIGNED_BYTE,d);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);window.P=P;},[frag.replace('gl_FragCoord.xy*2.','(gl_FragCoord.xy-O)*2.').replace('uniform vec2 R;','uniform vec2 R,O;')]);
for(let f=+from;f<+to;f+=+step){const s=Date.now();const u=await p.evaluate(([f,W,H])=>{const u=n=>g.getUniformLocation(P,n);g.uniform2f(u('R'),W,H);g.uniform1f(u('T'),f/24+2);
 for(let m=0;m<4;m++){const x=(m%2)*W,y=(m<2?1:0)*H;g.viewport(x,y,W,H);g.uniform2f(u('O'),x,y);g.uniform1i(u('M'),m);g.drawArrays(g.TRIANGLES,0,3);g.finish();}
 return document.getElementById('c').toDataURL('image/jpeg',.9);},[f,W,H]);fs.writeFileSync(`${out}/${String(f).padStart(3,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));if(f%20==0)console.log(f,Date.now()-s);}
await b.close();

// Canvas-drawn UI: phone screens, website (mobile / desktop / assembled), all original.
import {C,clamp,lerp,ss,prog,out3,back,smooth} from './lib.js';
export let LOGO;export const setLogo=d=>{LOGO=new Path2D(d);};
export const logo=(x,cx,cy,s,a=0,col=C.clay)=>{x.save();x.translate(cx,cy);x.rotate(a);x.scale(s/248,s/248);x.translate(-124,-124);x.fillStyle=col;x.fill(LOGO);x.restore();};
export const rr=(x,X,Y,W,H,r,f)=>{x.beginPath();x.roundRect(X,Y,W,H,r);if(f){x.fillStyle=f;x.fill();}};
const F=(x,w,s)=>{x.font=`${w} ${s}px MZ`;};
const T=(x,s,X,Y,c=C.deep,al='left')=>{x.fillStyle=c;x.textAlign=al;x.textBaseline='alphabetic';x.fillText(s,X,Y);};
export const clip=(x,atlas,k,X,Y,W,H,r=0)=>{const cw=atlas.width/2,ch=atlas.height/2,sx=(k%2)*cw,sy=(k>>1)*ch;const ar=W/H,ca=cw/ch;let w=cw,h=ch;if(ar>ca)h=cw/ar;else w=ch*ar;const oy=(ch-h)*.55;x.save();rr(x,X,Y,W,H,r);x.clip();x.drawImage(atlas,sx+(cw-w)/2,sy+oy,w,h,X,Y,W,H);x.restore();};
const bg=(x,w,h,a='#f7f2ff',b='#dccff7')=>{const g=x.createLinearGradient(0,0,w*.4,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);};
const status=(x,w)=>{F(x,'700',23);T(x,'9:41',70,66);x.fillStyle=C.deep;for(let i=0;i<4;i++)x.fillRect(w-140+i*8,64-6-i*4,5,6+i*4);rr(x,w-96,46,38,18,5);x.strokeStyle=C.deep;x.lineWidth=2;x.stroke();rr(x,w-93,49,28,12,3,C.deep);};
function logoScreen(x,w,h,t,t0){bg(x,w,h,'#ffffff','#d9caf6');const k=t-t0;for(let i=0;i<3;i++){const p=(((t0<1?t-.95:k)*.45+i/3+1)%1);x.beginPath();x.arc(w/2,h*.46,120+p*420,0,7);x.strokeStyle=`rgba(160,130,220,${.34*(1-p)})`;x.lineWidth=3+6*(1-p);x.stroke();}
  const g=x.createRadialGradient(w/2,h*.46,0,w/2,h*.46,360);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);const a=back(prog(k,0,.8),1.4);if(k>0)logo(x,w/2,h*.46,300*a,(1-ss(k,0,1.1))*-1.6);status(x,w);F(x,'700',62);x.globalAlpha=ss(k,.5,1);T(x,'Claude',w/2,h*.46+262,C.deep,'center');x.globalAlpha=1;}
export function wave(i,t){return .25+.75*Math.abs(Math.sin(i*.61)*Math.sin(i*.23+1.3)*.7+.3*Math.sin(i*1.9+t*7));}
function editScreen(x,w,h,t,atlas){bg(x,w,h,'#fbf9ff','#e6dcfa');status(x,w);logo(x,66,130,46);F(x,'700',30);T(x,'Claude',100,141);
  const p=ss(t,5.0,5.5);x.globalAlpha=p;rr(x,130,178,w-160,76,30,'#cdb9f1');F(x,'500',26);T(x,'Осы видеоны монтаждап бер',156,225);x.globalAlpha=1;
  const cur=Math.floor((t*.8)%4);clip(x,atlas,cur,60,284,w-120,560,34);x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(w/2,790,30,0,7);x.fill();x.fillStyle=C.deep;x.fillRect(w/2-11,778,7,24);x.fillRect(w/2+4,778,7,24);
  rr(x,30,876,w-60,300,34,'#fff');const off=(t*46)%130;x.save();rr(x,46,892,w-92,268,20);x.clip();for(let i=-1;i<6;i++)clip(x,atlas,((i+Math.floor(t*46/130))%4+4)%4,46+i*130-off,900,124,104,12);
  rr(x,46-off,1020,330,44,12,'#b49be4');rr(x,390-off,1020,260,44,12,'#8f73cc');x.fillStyle=C.deep;for(let i=0;i<62;i++){const a=wave(i+Math.floor(t*6),t)*56;rr(x,50+i*8.2,1114-a/2,4.6,a,2,'#7f63bf');}x.restore();x.fillStyle=C.clay;x.fillRect(w/2-3,884,6,284);x.beginPath();x.arc(w/2,884,11,0,7);x.fill();
  for(let i=0;i<4;i++){rr(x,64+i*126,1200,94,60,22,i==0?'#b49be4':'#efe8fc');}F(x,'700',26);T(x,'Т',111+126,1240,C.deep,'center');x.strokeStyle=C.deep;x.lineWidth=4;x.beginPath();x.moveTo(98,1216);x.lineTo(124,1244);x.moveTo(124,1216);x.lineTo(98,1244);x.stroke();x.beginPath();x.moveTo(363-14,1230);x.lineTo(363-5,1218);x.lineTo(363+5,1242);x.lineTo(363+14,1230);x.stroke();x.strokeRect(489-14,1218,28,24);}
function portal(x,w,h,t){bg(x,w,h,'#f6f0ff','#a98be0');for(let i=7;i>=0;i--){const p=((t*.42+i/8)%1);const a=60+p*620;x.beginPath();x.arc(w/2,h*.5,a,0,7);const g=x.createRadialGradient(w/2,h*.5,a*.72,w/2,h*.5,a);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,`rgba(255,255,255,${.75*(1-p)})`);x.fillStyle=g;x.fill();}const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,h*.36);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}
export const CARDS=[['Көлсай көлдері',0],['Шарын шатқалы',2],['Жайлау',3]];
function mobileSite(x,w,h,t,atlas,t0){x.fillStyle='#fbf9ff';x.fillRect(0,0,w,h);const sc=ss(t,t0+1.2,t0+3.4)*620;x.save();x.translate(0,-sc);rr(x,30,210,w-60,560,40);clip(x,atlas,0,30,210,w-60,560,40);const g=x.createLinearGradient(0,430,0,770);g.addColorStop(0,'rgba(48,35,69,0)');g.addColorStop(1,'rgba(48,35,69,.78)');rr(x,30,210,w-60,560,40,g);F(x,'800',62);T(x,'Таулар',66,650,'#fff');T(x,'шақырады',66,718,'#fff');rr(x,30,800,w-60,96,48,C.deep);F(x,'700',32);T(x,'Тур таңдау',w/2,859,'#fff','center');
  CARDS.forEach(([n,k],i)=>{const y=930+i*350;rr(x,30,y,w-60,326,36,'#efe8fc');clip(x,atlas,k,46,y+16,w-92,222,26);F(x,'700',32);T(x,n,56,y+288);});x.restore();x.fillStyle='rgba(251,249,255,.94)';x.fillRect(0,0,w,180);status(x,w);F(x,'800',36);T(x,'Алатау',40,144);for(let i=0;i<3;i++)rr(x,w-88,118+i*12,48,5,2,C.deep);}
export function drawPhone(cv,t,atlas){const{x,w,h}=cv;x.clearRect(0,0,w,h);const layer=(f,a)=>{if(a<=0)return;x.save();x.globalAlpha=1;if(a<1){x.beginPath();x.arc(w/2,h*.46,Math.hypot(w,h)*.62*a,0,7);x.clip();}f();x.restore();};
  bg(x,w,h,'#4a3570','#2b1f40');
  if(t<6)layer(()=>logoScreen(x,w,h,t,.55),ss(t,.40,.95));
  if(t>4.7&&t<11)layer(()=>editScreen(x,w,h,t,atlas),ss(t,4.8,5.4));
  if(t>9.6&&t<18)layer(()=>portal(x,w,h,t),ss(t,9.75,10.3));
  if(t>16.7)layer(()=>mobileSite(x,w,h,t,atlas,17.4),ss(t,16.95,17.4));
  if(t>22.6)layer(()=>logoScreen(x,w,h,t,22.75),ss(t,22.7,23.2));cv.t.needsUpdate=true;}
export function drawDesktop(cv,t,atlas){const{x,w,h}=cv;const lg=ss(t,22.8,23.3);x.fillStyle='#fbf9ff';x.fillRect(0,0,w,h);const sc=ss(t,20.6,22.6)*360;
  x.save();x.translate(0,-sc);clip(x,atlas,0,40,130,w-80,470,36);const g=x.createLinearGradient(40,0,w*.75,0);g.addColorStop(0,'rgba(48,35,69,.72)');g.addColorStop(1,'rgba(48,35,69,0)');rr(x,40,130,w-80,470,36,g);F(x,'800',92);T(x,'Таулар',90,320,'#fff');T(x,'шақырады',90,416,'#fff');rr(x,90,466,270,76,38,'#fff');F(x,'700',30);T(x,'Тур таңдау',225,514,C.deep,'center');
  CARDS.forEach(([n,k],i)=>{const cw=(w-80-48)/3,X=40+i*(cw+24);rr(x,X,626,cw,420,30,'#efe8fc');clip(x,atlas,k,X+14,640,cw-28,316,22);F(x,'700',32);T(x,n,X+24,1012);});x.restore();
  x.fillStyle='rgba(251,249,255,.96)';x.fillRect(0,0,w,106);F(x,'800',40);T(x,'Алатау',44,68);F(x,'700',26);T(x,'Турлар',w-560,66);T(x,'Галерея',w-430,66);rr(x,w-270,28,226,56,28,C.deep);T(x,'Байланыс',w-157,65,'#fff','center');
  if(lg>0){x.save();x.beginPath();x.arc(w/2,h/2,w*.65*lg,0,7);x.clip();bg(x,w,h,'#fff','#d9caf6');logo(x,w/2,h/2,300*back(prog(t,22.9,23.5)),0);x.restore();}cv.t.needsUpdate=true;}
// website components (px rects on a 1020x1180 canvas)
export const PARTS=[['nav',30,30,960,104],['head',30,158,470,300],['btn',30,482,300,96],['btn2',350,482,150,96],['img',524,158,466,420],['c0',30,602,304,390],['c1',358,602,304,390],['c2',686,602,304,390],['foot',30,1016,960,100]];
export function drawSite(cv,t,atlas){const{x,w,h}=cv;x.fillStyle='#fff';x.fillRect(0,0,w,h);const P=Object.fromEntries(PARTS.map(p=>[p[0],p]));const fill=(n,c)=>{const p=P[n];x.fillStyle=c;x.fillRect(p[1]-6,p[2]-6,p[3]+12,p[4]+12);return p;};
  fill('nav','#fff');F(x,'800',42);T(x,'Алатау',66,97);F(x,'700',28);T(x,'Турлар',400,94);T(x,'Галерея',530,94);rr(x,740,52,220,62,31,'#cdb9f1');T(x,'Байланыс',850,93,C.deep,'center');
  fill('head','#fff');F(x,'800',70);T(x,'Таулар',58,254);T(x,'шақырады',58,334);rr(x,60,372,300,14,7,'#d9ccf5');rr(x,60,402,220,14,7,'#e8dffa');
  fill('btn',C.deep);F(x,'700',36);T(x,'Тур таңдау',180,543,'#fff','center');fill('btn2','#cdb9f1');x.fillStyle=C.deep;x.beginPath();x.moveTo(412,508);x.lineTo(446,530);x.lineTo(412,552);x.fill();
  clip(x,atlas,0,518,152,478,432);['c0','c1','c2'].forEach((n,i)=>{const p=fill(n,'#f1ebfd');clip(x,atlas,CARDS[i][1],p[1]+16,p[2]+16,p[3]-32,270,20);F(x,'700',29);T(x,CARDS[i][0],p[1]+22,p[2]+340);});
  fill('foot',C.deep);F(x,'800',34);T(x,'Алатау',66,1078,'#fff');for(let i=0;i<3;i++){x.beginPath();x.arc(840+i*50,1066,15,0,7);x.fillStyle='#b49be4';x.fill();}cv.t.needsUpdate=true;}

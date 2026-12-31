import {C,G,P,O,E,RR,L,cl,io,out,back,seg,st,f,pi,lin,poly,mix,hex,blob,scal,leafD,clip,draw,rnd,words,rrP,polar,heartP,glow,flower,twk,T,STAR,hand27} from './kit';
import {SC,INTRO,DUA,CTA} from './data';
import {ph,sp,S,bgF,wind,hrtS} from './scenes/base';
import {s1,s2,s3} from './scenes/a';
import {s4,s5,s6,s7} from './scenes/b';
export const IL=[s1,s2,s3,s4,s5,s6,s7];
const DEFS=`<defs><filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#1B352C" flood-opacity=".2"/></filter><filter id="cut" x="-5%" y="-10%" width="110%" height="120%"><feDropShadow dx="0" dy="-7" stdDeviation="8" flood-color="#1B352C" flood-opacity=".2"/></filter></defs>`;
export const svg=(c,x='')=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0;${x}">${DEFS}${c}</svg>`;
// 7 жапырақты бұтақ
const LX=k=>108+k*82,LY=k=>288+Math.sin(k*1.1)*9;
const leafP=(l,w)=>polar(a=>{const s=Math.abs(Math.sin(a));return[l/2,w*Math.pow(s,.45)]});
export function vine(i,p,ink,dark,done=0){let s='';const d=poly([...Array(15)].map((_,j)=>[LX(j/2-.4),LY(j/2-.4)]),0),sg=dark?C.sage:C.sageD;
 s+=P(d,'none',ink,3,'opacity=".25"')+draw(d,ink,5,(i+p+.35)/7);
 for(let k=0;k<7;k++){const up=k%2?1:-1,r=up<0?-52:52,on=k<i?1:k==i?back(p):0,pv=k==i-1?1-io(p):0;s+=G(LX(k),LY(k),1,r,P(leafD(46,15),i==0&&k?sg:'none',ink,2.5,`fill-opacity="${i==0?(1-p).toFixed(2):0}" stroke-opacity=".4"`));if(on>0)s+=G(LX(k),LY(k),on*(k==i?L(1.3,1.1,done):1+.3*pv),r,P(leafD(46,15),k==i?hex(C.peachD,sg,done):hex(sg,C.peachD,pv))+P('M7,0H36','none',C.cream,2.5,'opacity=".6"'))}
 return s}
// Мәтін отырған қағаз қабат: әр көріністің жиегі бөлек
const EDGE=[x=>14*Math.sin(x/150),x=>-26*Math.cos((x-505)/520*pi*.9),x=>18*Math.sin(x/210+1),x=>30*Math.cos((x-505)/600*pi),x=>16*Math.sin(x/120)+8*Math.sin(x/47),x=>24*Math.sin(x/260-1),x=>-20*Math.sin(x/190)];
const panel=(i,t,c)=>{const e=sp(t,.12,15,90),y=L(1980,1272,e),pts=[...Array(24)].map((_,k)=>{const x=-30+k*50;return[x,y+EDGE[i](x)+3*Math.sin(t*1.1+k*.4)]});return`<g filter="url(#cut)">${P('M'+pts.map(p=>f(p[0])+','+f(p[1])).join('L')+'V2000H-30Z',c)}</g>`};
export const story=(s,t)=>cl((t+.1)/(s.dur-.5))*7;
export function scene(i,t){const s=SC[i],v=story(s,t),dark=i==0,k=1+.035*seg(t,.5,s.dur),dx=Math.sin(t*.8+i)*5,dy=Math.cos(t*.7+i)*4,vp=Math.min(1,Math.max(0,(t-.1)/.7));
 let h=svg(G(505+dx,900+dy,k,0,G(-505,-900,1,0,IL[i](v,t)))+panel(i,t,s.panel)+vine(i,vp,s.ink,dark,i==6?ph(v,5.6,6.4):0));
 h+=`<div class="num" style="left:730px;top:322px;color:${s.num};opacity:${(.95*seg(t,.2,.7)).toFixed(2)};transform:translateY(${f((1-out(seg(t,.2,.8)))*60)}px)">${String(i+1).padStart(2,'0')}</div>`;
 h+=`<div class="q" style="${i==5?'width:670px;':''}color:${s.ink}">${words(s.q,seg(t,.05,.75))}</div>`;
 h+=`<div class="d" style="color:${s.pink};top:${s.d.length==3?1322:1346}px">${s.d.map((l,j)=>`<div>${words(l,seg(t,.75+j*.45,1.45+j*.45))}</div>`).join('')}</div>`;
 return{bg:s.bg,h,sub:s.psub}}
// ---- мұқаба: күнтізбе → купюра → 7 жапырақ
const note=(q)=>RR(-82,-43,164,86,9,C.sageL,`opacity="${q}"`)+RR(-72,-34,144,68,6,'none',`stroke="${C.sageD}" stroke-width="3.5" opacity="${q}"`)+G(0,0,1,0,O(0,0,24,C.sage)+P('M0,-11V13M-12,-13H12M-12,-5H12','none',C.paper,5),q)+O(-54,0,7,C.sageD,`opacity="${q}"`)+O(54,0,7,C.sageD,`opacity="${q}"`);
const NT=[[196,1236,-16],[470,1262,7],[330,1272,14],[716,1112,-20],[150,1116,12],[610,1250,-10],[758,1226,16]];
const BR=k=>[150+k*118,1130+Math.sin(k*.9+.5)*34];
export function intro(t0){const t=t0,fp=seg(t,1.05,1.85),mo=i=>io(seg(t,3+i*.07,3.75+i*.07)),go=io(seg(t,4.45,5.2)),fade=1-go;let s=bgF(C.cream)+glow(505,1020,620,.6,C.peach);
 s+=G(505,1030,1,0,P(lin(scal(11,430,330,.03)),C.lilacL,'none',0,`opacity="${(.75*fade).toFixed(2)}"`));
 // күнтізбе
 let c=S(RR(-216,-216,432,452,22,C.paper))+RR(-206,-206,432,452,22,C.peachL,'opacity="0"');
 c+=`<g opacity="${seg(t,1,1.2)}">`+(()=>{const[a]=hand27(-176,-46,1.18,seg(t,1.35,2.15),C.peachD);return a})()+P('M-150,116Q0,136 150,112','none',C.sage,6)+'</g>';
 if(fp<1){const a=io(fp),k=Math.cos(a*pi*.93),pg=RR(-216,0,432,392,16,k>0?C.paper:C.peachL)+(k>0?T(0,196,'31',206,C.green,'middle','Lora',700)+T(0,276,'желтоқсан',50,C.green2,'middle','Onest',600)+T(0,340,'2026',40,'#6F8E6B','middle','Onest',600):'');
  c+=`<g transform="translate(${f(a*a*330)} ${f(-156+a*a*70)}) rotate(${f(a*34)}) scale(1 ${k.toFixed(3)}) skewX(${f(-Math.sin(a*pi)*16)})" opacity="${1-seg(fp,.82,1)}">`+S(pg)+'</g>'}
 c+=RR(-216,-216,432,78,22,C.peachD)+[-130,-44,44,130].map(x=>RR(x-9,-244,18,62,9,C.green)).join('');
 s+=G(420,1050+(1-1)*0,L(1,.7,go),Math.sin(t*1.2)*.8,c,fade);
 // сағат: тіл 12-ге жетеді
 const ck=seg(t,0,1.1);s+=G(812,936,L(1,.6,go),0,S(O(0,0,96,C.green))+O(0,0,79,C.paper)+[...Array(12)].map((_,i)=>G(0,0,1,i*30,RR(-3,-72,6,i%3?9:17,3,C.green))).join('')+G(0,0,1,L(-14,0,out(ck))+Math.max(0,t-1.1)*3,RR(-5,-42,10,50,5,C.green))+G(0,0,1,L(-150,0,out(ck))+Math.max(0,t-1.1)*30,RR(-4,-62,8,72,4,C.peachD))+O(0,0,9,C.ink),fade);
 // бұтақ
 const bd=seg(t,3.35,4.2),bp=u=>{const k=Math.min(6,u);const a=[150+u*118,1130+Math.sin(u*.9+.5)*34],b=[LX(u),LY(u)];return[L(a[0],b[0],go),L(a[1],b[1],go)]};
 if(bd>0)s+=draw(poly([...Array(15)].map((_,j)=>bp(j/2-.4)),0),C.green,L(9,5,go),bd);
 NT.forEach(([x,y,r],i)=>{const q=cl((t-1.85-i*.06)/.75);if(q<=0)return;const m=mo(i),e=out(q),b=bp(i),up=i%2?52:-52,lz=L(1.9,1,go),R=up*pi/180,lx=b[0]+Math.cos(R)*23*lz,ly=b[1]+Math.sin(R)*23*lz;
  const X=L(x+Math.sin(q*7+i)*(1-q)*90,lx,m),Y=L(L(790,y,q*q*.4+e*.6),ly,m)-Math.sin(m*pi)*70,rot=L(r+Math.sin(q*8+i)*(1-q)*40,up,m)+Math.sin(m*pi)*50+Math.sin(t*2+i)*3*(1-go);
  s+=G(X,Y,1,rot,S(P(lin(mix(rrP(170,92),leafP(46*lz,15*lz*.72),m)),hex(C.sageL,C.sageD,m)))+(m<.6?note(1-m/.6):P(`M${-17*lz},0H${15*lz}`,'none',C.cream,3,`opacity="${.6*seg(m,.6,1)}"`)),seg(q,0,.2))});
 const p=seg(t+.45,0,1),o=1-go;let h=svg(s);
 h+=`<div class="ti" style="top:300px;opacity:${o}"><div style="font-size:216px;line-height:.98;color:#D9703F;letter-spacing:-4px">${words('2027',seg(p,0,.45))}</div><div style="font-size:84px;margin-top:6px">${words('жылы Алладан',seg(p,.2,.75))}<br>${words('тек ақша сұрама…',seg(p,.4,1))}</div></div>`;
 return{bg:C.cream,h,sub:'#5E7168'}}
// ---- дұға: 7 көрініс → 7 жапырақ → гүл
const DV=[5.7,6.2,6.2,6.6,6.4,6.4,6.6],DP=[[160,830],[390,800],[620,800],[850,830],[275,1060],[505,1040],[735,1060]],ZY=[880,1000,860,960,900,820,1000];
const ORD=[0,1,2,3,6,5,4];
export const DTXT=['Аллам, алдағы күндерімде','мен қалағанды ғана емес,','мен үшін қайырлы болғанды','нәсіп ет. Әмин.'];
export function dua(t){const bg=hex(C.cream,'#BFCDB1',io(seg(t,2.6,5.4)));let s=bgF(bg)+O(505,1080,L(0,392,out(seg(t,3.2,5))),hex(C.peachL,'#D5DFCB',seg(t,3.2,5)),'opacity=".75"');
 const spin=Math.max(0,t-4.4)*4;
 for(let i=0;i<7;i++){const q=sp(t,-.1+i*.1,12,110),m=io(seg(t,2.5+ORD.indexOf(i)*.1,4+ORD.indexOf(i)*.1));if(q<=0)continue;const n=ORD.indexOf(i),a=n*360/7-90+spin,R=172,tx=505+Math.cos(a*pi/180)*R,ty=1080+Math.sin(a*pi/180)*R;
  const x=L(DP[i][0],tx,m),y=L(DP[i][1],ty,m)-Math.sin(m*pi)*60+Math.sin(t*1.5+i)*6*(1-m),pts=lin(mix(blob(i,104,104,.03),leafP(296,82),m)),col=[C.sageD,C.peachD,C.green3,C.lilacD,C.sageD,C.peachD,C.lilacD][n],bt=1+.02*Math.sin(t*2+n)*seg(t,5,5.5);
  s+=G(x,y,q*bt,m*a,S(P(pts,C.paper,C.paper,L(12,0,m)))+(m<.75?clip(pts,G(0,0,.215,-m*a,G(-505,-ZY[i],1,0,IL[i](DV[i],t*.6)))):'')+(m>.2?P(pts,col,'none',0,`opacity="${seg(m,.2,.75).toFixed(2)}"`)+draw('M-124,0H112',C.cream,5,seg(t,4.2,5),'opacity=".75"')+[-60,-15,30,70].map(z=>draw(`M${z},0l30,-26M${z},0l30,26`,C.cream,3.5,seg(t,4.4,5.1),'opacity=".6"')).join(''):''))}
 if(t>4)s+=G(505,1080,sp(t,4.1,9,90),spin*-2,S(P(lin(scal(12,54,54,.07)),C.peach))+O(0,0,34,C.paper)+[...Array(8)].map((_,i)=>O(Math.cos(i*pi/4)*20,Math.sin(i*pi/4)*20,5,C.peachD)).join('')+O(0,0,7,C.peachD));
 s+=wind(t,seg(t,4.2,5),720,1450,9,4)+twk(12,44,100,910,740,1450,seg(t,4.6,6),t,[C.paper,C.peach],[[250,760,830,1330]]);
 let h=svg(s);h+=`<div class="ti" style="top:318px;font-size:55px;line-height:1.3;white-space:nowrap">${DTXT.map((l,i)=>`<div${i==3?' style="color:#B4552F"':''}>${words(l,seg(t,.05+i*.8,.85+i*.8))}</div>`).join('')}</div>`;
 return{bg,h,sub:'#475E50'}}
// ---- соңғы шақыру: карточкалар → гүл шоғы, бос карточка күтіп тұр
const KW=['Береке','Денсаулық','Иман','Амандық','Тыныштық','Қайырлы несібе'],KP=[[212,790,-5],[505,768,3],[798,792,-3],[212,930,4],[505,912,-3],[798,934,5]],FP=[[268,850],[416,772],[590,764],[744,846],[356,930],[656,934]];
export function cta(t){let s=bgF('#FAE3D3')+G(505,1050,1,0,P(lin(scal(9,L(0,440,sp(t,-.1,15,80)),L(0,400,sp(t,-.1,15,80)),.035)),C.cream)),b='';
 const cx=505,cy=1150;
 KW.forEach((w,i)=>{const q=sp(t,.15+i*.42,11,120);if(q<=0)return;const m=io(seg(t,4.7+i*.09,5.9+i*.09)),[x,y,r]=KP[i],[X,Y]=FP[i],col=[C.peachD,C.lilacD,C.paper,C.peach,C.lilac,C.peachD][i],cc=[C.paper,C.peach,C.peachD,C.peachD,C.paper,C.peach][i];
  const sw=Math.sin(t*1.4+i)*7*m,px=L(x,X,m)+sw,py=L(y,Y,m)+Math.sin(t*1.8+i)*4;
  if(m>.3){const g=seg(m,.3,1);b+=draw(`M${cx},${cy}Q${f(L(cx,X,.35))},${f(L(cy,Y,.6))} ${f(X+sw)},${f(Y)}`,C.sageD,10,g);const lx=L(cx,X,.62),ly=L(cy,Y,.52);b+=G(lx,ly,back(seg(t,5.6+i*.08,6.3+i*.08)),X<cx?-150+i*5:-30-i*5,P(leafD(78,20),i%2?C.sage:C.sageD)+P('M8,0H60','none',C.sageL,3))}
  const shp=lin(mix(rrP(272,106),scal(7,62,62,.13),m));
  b+=G(px,py,q*(1-m*.05),r*(1-m)+m*Math.sin(t+i)*6,S(P(shp,hex(C.paper,col,m)))+(m<.5?(()=>{const wp=seg(t,.45+i*.42,1.1+i*.42);return clip(`M-136,-53H${f(L(-130,136,wp))}V53H-136Z`,T(0,13,w,w.length>9?32:42,C.green2,'middle','Lora',600,`font-style="italic" opacity="${f(1-m*2)}"`))})():flower(76*seg(m,.5,1),col,cc,seg(m,.5,1),7)))});
 // бос карточка
 const bq=sp(t,2.95,12,95);if(bq>0){const hv=Math.sin(t*2.6),on=Math.floor(t*1.9)%2==0;b+=G(cx,1238+Math.sin(t*1.3)*4,bq,-1.5,S(RR(-292,-112,584,224,24,C.paper))+RR(-274,-94,548,188,16,'none',`stroke="${C.peach}" stroke-width="4" stroke-dasharray="14 14"`)+P('M-216,40H216','none',C.sageL,5)+(on?RR(-212,-38,7,64,3,C.peachD):'')+G(-150+hv*10,20-Math.abs(Math.sin(t*5.2))*10,.95,38,P('M0,0L-12,-34H12Z','#F0C6A4')+P('M0,0L-5,-14H5Z',C.green)+RR(-12,-196,24,164,3,C.peachD)+P('M4,-190V-38','none',C.peach,5)+RR(-12,-212,24,18,0,C.sage)+RR(-12,-232,24,24,8,C.lilacD)));}
 s+=b+wind(t,seg(t,5.6,6.6),700,1450,7,8)+twk(9,71,90,920,720,1100,seg(t,6,7.2),t,[C.peachD,C.lilacD,C.paper],[[210,800,690,1080]]);
 let h=svg(s);h+=`<div class="ti" style="top:312px;font-size:76px;line-height:1.12">${words('2027',seg(t,.05,.3),'pk')} ${words('жылға бір тілегіңді жазшы.',seg(t,.1,.8))}</div>`;
 h+=`<div class="d" style="top:506px;font-size:47px;color:#1B352C"><div>${words('Бір-біріміздің дұғамызға',seg(t,.9,1.5))}</div><div>${words('«Әмин» дейік.',seg(t,1.3,1.8))}</div></div>`;
 return{bg:'#FAE3D3',h,sub:'#5E5F55'}}
export const cover=()=>intro(2.98);
export function maskPath(type,p){const q=io(p),at=(a,x,y,k,r=0)=>{const c=Math.cos(r*pi/180),s=Math.sin(r*pi/180);return lin(a.map(([X,Y])=>[x+(X*c-Y*s)*k,y+(X*s+Y*c)*k]))};
 switch(type){case'heart':return at(heartP(1),505,860,L(0,3400,q*q)+q*60);
 case'grain':return at(blob(0,.62,1,0).map(([x,y])=>[x*(1-.25*Math.max(0,-y)),y]),505,900,q*2700,L(40,0,q));
 case'circle':return at(blob(0,1,1,0),505,880,q*1500);
 case'up':{const y=L(1960,-300,q),b=300*Math.sin(p*pi);return`M-20,${f(y)}Q540,${f(y-b)} 1100,${f(y)}V2300H-20Z`}
 case'slant':{const x=L(1500,-620,q);return`M${f(x)},-20L${f(x-380)},1940H2400V-20Z`}
 case'leaf':{const pt=[];for(let i=0;i<=24;i++){const u=i/24;pt.push([u-.5,-Math.sin(u*pi)*.31])}for(let i=23;i>0;i--){const u=i/24;pt.push([u-.5,Math.sin(u*pi)*.31])}return at(pt,560,960,L(.02,7600,q*q),-58)}
 case'petal':return at(scal(7,1,1,.16*(1-q*.6)),505,1000,q*2200,q*60)}return''}

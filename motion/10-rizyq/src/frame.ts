import {C,TH,G,P,O,L,cl,io,out,back,seg,st,f,pi,lin,poly,mix,hex,blob,scal,archP,leaf,leafD,clip,draw,E,rnd,words,rrP} from './kit';
import {SC,INTRO,OUTRO} from './data';
import {s1,s2,s3,s4,s5,sp} from './scenes/a';
import {s6,s7,s8,s9,s10} from './scenes/b';
export const IL=[s1,s2,s3,s4,s5,s6,s7,s8,s9,s10];
const DEFS=`<defs><filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#1B352C" flood-opacity=".2"/></filter></defs>`;
export const svg=(c,x='')=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0;${x}">${DEFS}${c}</svg>`;
// Жоғарыдағы 10 жапырақты бұтақ
const LX=k=>100+k*66,LY=k=>286+Math.sin(k*.95)*9;
export function vine(i,p,th,detach=0){let s='';const d=poly([...Array(21)].map((_,j)=>[LX(j/2-.4),LY(j/2-.4)]),0);
 s+=P(d,'none',TH[th].ink,3,'opacity=".22"')+draw(d,TH[th].ink,5,(i+p+.35)/10);
 for(let k=0;k<10;k++){const up=k%2?1:-1,r=up<0?-52:52,on=k<i?1:k==i?back(p):0,pv=k==i-1?1-io(p):0;s+=G(LX(k),LY(k),1,r,P(leafD(40,13),'none',TH[th].ink,2.5,'opacity=".35"'));if(on>0&&detach<1)s+=G(LX(k),LY(k),on*(k==i?1.28:1+.28*pv),r,P(leafD(40,13),k==i?C.peachD:hex(th=='dark'?C.sage:C.sageD,C.peachD,pv)))}
 return s}
const FORM=[()=>archP(850,580),()=>rrP(850,560),()=>archP(850,580),()=>scal(10,430,292,.035),()=>rrP(850,560),()=>archP(850,580),()=>rrP(850,560),()=>blob(2.2,432,290,.035),()=>rrP(850,560),()=>rrP(850,560)];
const verse=(v,p)=>{let note=false;const w=('«'+v+'»').split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.35));let c='';if(x[0]=='/'&&!note){note=true;c='nt'}else if(note){c='nt';if(x[0]=='/')note=false}return`<span class="w ${c}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*18)}px)">${x}</span>`}).join(' ')};
// Жел: көріністің соңында да қозғалыс тоқтамайды
const WD={0:1.9,1:4.7,3:4.6,4:4.8,6:5.2,9:.6};
const wind=(i,v,t)=>{if(WD[i]===undefined)return'';const o=seg(v,WD[i],WD[i]+.6);let s='';if(o>0)for(let k=0;k<7;k++){const p=(t*(.2+.05*rnd(k+3))+rnd(k*5+i))%1,x=L(-470,470,p),y=L(-190,130,rnd(k*3+i))+Math.sin(p*9+k)*34;s+=G(x,y,1,t*110+k*60,P(leafD(24+rnd(k)*10,8),[C.peachD,C.sageD,C.paper,C.lilacD][k%4]),o*Math.sin(p*pi))}return s};
export const story=(s,t)=>cl((t+.1)/(s.dur-.55))*7;
export function scene(i,t){const s=SC[i],th=TH[s.th],m=io(seg(t,s.tB,s.tB+.7)),v=story(s,t),big=String(i+1).padStart(2,'0');
 const a=seg(t,0,.8),shp=lin(mix(blob(i*1.7,60,60,.2),FORM[i](),Math.min(1.02,back(a))));
 const cam=1.01+.075*seg(t,.6,s.dur),dx=Math.sin(t*.9+i)*7,dy=Math.cos(t*.75+i)*4;
 let h=svg(G(505,L(905,s.long?690:765,m),L(1,s.long?.8:1,m),0,`<g filter="url(#soft)">${P(shp,C.paper)}</g>`+clip(shp,G(dx,dy,cam,0,IL[i](v,t)+wind(i,v,t)))));
 h+=`<div class="num" style="left:730px;top:326px;color:${s.th=='dark'?C.sage:C.green};opacity:${(.92*seg(t,.25,.8)).toFixed(2)};transform:translateY(${f((1-out(seg(t,.25,.85)))*60)}px)">${big}</div>`;
 h+=`<div class="q" style="top:${L(352,340,m)}px;color:${th.ink}">${words(s.q,seg(t,.1,.8))}</div>`;
 const o=1-seg(t,s.tB-.05,s.tB+.3);if(o>0)h+=`<div class="ds" style="color:${th.ink};opacity:${o.toFixed(2)};transform:translateY(${f(-m*60)}px)">${words(s.d,seg(t,.5,1.25))}</div>`;
 const tV=s.tB+.25,cp=back(seg(t,tV,tV+.6)),n=s.v.length,tK=tV+.9+n*.35;
 if(t>tV-.05){h+=`<div class="col" style="${s.long?'top:944px':''}"><div class="card" style="clip-path:inset(0 ${f((1-cl(cp))*100)}% 0 0 round 34px);background:${th.card}">`+s.v.map((x,j)=>{const vp=seg(t,tV+.15+j*.4,tV+1.05+j*.4);return`<div class="v" style="${s.vf?`font-size:${s.vf}px;`:''}${j?'margin-top:18px':''}">${verse(x[0],vp)}</div><div class="src" style="opacity:${seg(vp,.6,1)}"><b>${x[1]}</b>${x[2]?'<i>үзінді</i>':''}</div>`}).join('')+'</div>';
  const kp=seg(t,tK,tK+.6);h+=`<div class="tip" style="color:${th.ink}"><svg width="66" height="66" viewBox="-33 -33 66 66">${O(0,0,33*back(seg(kp,0,.4)),C.peachD)}${G(-13,12,back(seg(kp,.2,.6)),-45,P(leafD(38,13),C.paper))}</svg><div>${words(s.k,kp)}</div></div></div>`}
 return{bg:th.bg,h}}
// 10 есік
const DV=[[6.9,0,40,.62],[3.3,0,0,.44],[6.9,-20,30,.62],[6.8,0,-10,.5],[6.8,262,-20,.85],[4.2,0,20,.58],[6.8,-6,10,.52],[1.2,-240,20,.72],[6.9,70,130,.75],[1.7,-262,-20,.62]];
export function doors(open,t,cx,cy,sc=1){let s='';for(let k=0;k<10;k++){const c=k%5,r=Math.floor(k/5),e=sp(open.t,k*.055,11,150),o=open.o(k),W=156,H=300,ar=lin(archP(W,H)),[dv,dx,dy,z]=DV[k];
 let g=`<g filter="url(#soft)">${P(lin(archP(W+20,H+20)),C.green)}</g>`+clip(ar,P(ar,C.sageL)+(o>0?G(-dx*z,-dy*z+20,z,0,IL[k](dv+.12*Math.sin(t*1.4+k)*0,t)):''));
 [-1,1].forEach(d=>{const w=Math.max(.06,1-o*.82);g+=clip(ar,`<g transform="translate(${d*W/2} 0) scale(${w.toFixed(3)} 1)"><rect x="${d>0?-W/2:0}" y="${-H/2}" width="${W/2}" height="${H}" fill="${o>0?hex(C.sageD,C.green3,o*.6):C.sageD}"/><rect x="${d>0?-W/2+13:13}" y="-62" width="${W/2-26}" height="78" rx="6" fill="none" stroke="${C.sage}" stroke-width="4"/><rect x="${d>0?-W/2+13:13}" y="34" width="${W/2-26}" height="90" rx="6" fill="none" stroke="${C.sage}" stroke-width="4"/><circle cx="${d>0?-W/2+10:W/2-10}" cy="26" r="6" fill="${C.peach}"/><path d="M${d>0?-W/2:W/2},${-H/2}V${H/2}" stroke="${C.green}" stroke-width="4"/></g>`)});
 s+=G((c-2)*176,(r-.5)*330,e,(1-e)*(k%2?8:-8),g)}return G(cx,cy,sc,0,s)}
const OP=[.95,.72,1,.8,.95,.9,.8,1,.55,1];
const title=(p,top,z)=>`<div class="ti" style="top:${top}px;font-size:${z}px;white-space:nowrap">${words('Ризықты бөгейтін',seg(p,0,.4))}<div class="tw" style="opacity:${seg(p,.3,.45)};transform:scale(${back(seg(p,.3,.8)).toFixed(3)})"><b>10</b> әдет</div></div>`;
export function intro(t){const z=io(seg(t,INTRO-.6,INTRO));return{bg:C.cream,h:`<div style="position:absolute;inset:0;transform-origin:153px 910px;transform:scale(${L(1,7.5,z*z)})">${svg(doors({t:t+.12,o:k=>OP[k]*Math.min(1.06,sp(t,.75+((k*7)%10)*.16,9,60))},t,505,1075,.955))}</div><div style="opacity:${1-seg(z,0,.25)}">${title(seg(t+.25,0,1),352,90)}</div>`}}
export const cover=()=>({bg:C.cream,h:svg(doors({t:9,o:k=>OP[k]},2,505,1075,.955))+title(1,352,90)});
export function outro(t){const A=archP(430,560),Bk=A.map(([x,y])=>y<-60?[x,y]:[x,y>=279?280-(1-Math.abs(x)/215)*96:y]),bm=lin(mix(blob(1,30,30,.1),Bk,cl(back(seg(t,2.4,3.3)),0,1.03))),CX=505,CY=1018;let s='';
 const vo=1-seg(t,.6,1.6);if(vo>0)s+=`<g opacity="${f(vo)}">`+vine(10,1,'cream',1)+'</g>';
 s+=O(CX,CY,L(0,330,out(seg(t,.4,1.8))),C.sageL,'opacity=".7"');
 if(t>2.4)s+=G(CX,CY,1+.014*Math.sin(t*2.6)*seg(t,3.4,4),0,`<g filter="url(#soft)">${P(bm,C.peachD)}</g>`);
 for(let i=0;i<10;i++){const q=io(seg(t,.25+i*.09,1.7+i*.09)),an=i*36-90+L(150,0,io(seg(t,1.2,3.4)))+Math.max(0,t-3.2)*9,R=46,tx=CX+Math.cos(an*pi/180)*R,ty=CY-28+Math.sin(an*pi/180)*R,x0=LX(i),y0=LY(i),x=L(x0,tx,q)+Math.sin(q*pi)*(i%2?120:-90),y=L(y0,ty,q)+Math.sin(q*pi*2)*46,r=L(i%2?52:-52,an+(1-q)*200,q),l=L(40,112,q),w=L(13,31,q);
  s+=G(x,y,1,r,P(leafD(l,w),hex(C.sageD,i%2?C.paper:C.peachL,seg(t,2.5,3.2)))+(q>.8?P(`M${l*.12},0H${l*.84}`,'none',C.peachD,3,`opacity="${f(seg(t,2.6,3.3))}"`):''))}
 if(t>3)s+=O(CX,CY-28,20*sp(t,3.1,9,110),C.paper)+O(CX,CY-28,9*sp(t,3.3,9,110),C.peachD);
 if(t>3.2)for(let i=0;i<10;i++){const p=((t-3.2)*.22+rnd(i))%1,a=i*36*pi/180+t*.1,R=L(215,345,p);s+=G(CX+Math.cos(a)*R*(1.02),CY+Math.sin(a)*R*.95,.55*Math.sin(p*pi),t*40,P('M0,-24Q4,-4 24,0Q4,4 0,24Q-4,4 -24,0Q-4,-4 0,-24Z',[C.peachD,C.lilacD,C.sageD][i%3]))}
 let h=svg(s);h+=`<div class="ti" style="top:322px;font-size:70px;white-space:nowrap">${words('Ризықты беруші – Алла.',seg(t,.7,1.4))}</div>`;
 h+=['Сен әрекет ет.','Шүкір ет.','Тәуекел ет.'].map((x,i)=>`<div class="ti" style="top:${430+i*70}px;font-size:56px;color:#C9653B">${words(x,seg(t,1.6+i*.6,2.1+i*.6))}</div>`).join('');
 h+=`<div class="ti" style="top:1362px;font-size:50px;text-align:center">${words('Кейін қайта оқып шығу үшін сақтап қой',seg(t,4,4.8))}</div>`;
 return{bg:C.cream,h}}
// Ауысулар: келесі кадр нақты пішіннің ішінде ашылады
export function maskPath(type,p){const q=io(p),at=(a,x,y,k,r=0)=>{const c=Math.cos(r*pi/180),s=Math.sin(r*pi/180);return lin(a.map(([X,Y])=>[x+(X*c-Y*s)*k,y+(X*s+Y*c)*k]))};
 switch(type){case'grain':return at(blob(0,.6,1,0).map(([x,y])=>[x*(1-.25*Math.max(0,-y)),y]),505,820,q*2600,L(40,0,q));
 case'ring':return at(blob(0,1,1,0),485,960,q*1650);case'ripple':return at(scal(12,1,1,.05*(1-q)),505,900,q*1750);
 case'up':{const y=L(1960,-260,q),b=280*Math.sin(p*pi);return`M-20,${f(y)}Q540,${f(y-b)} 1100,${f(y)}V2300H-20Z`}
 case'wave':{const y=L(2000,-160,q);return`M-20,${f(y)}q140,-100 280,0t280,0t280,0t280,0V2300H-20Z`}
 case'leaf':{const l=1,w=.5,pt=[];for(let i=0;i<=24;i++){const u=i/24;pt.push([u-.5,-Math.sin(u*pi)*w*.62])}for(let i=23;i>0;i--){const u=i/24;pt.push([u-.5,Math.sin(u*pi)*w*.62])}return at(pt,L(200,540,q),L(286,960,q),L(.02,7600,q*q),-58)}
 case'petal':return at(scal(7,1,1,.16*(1-q*.6)),505,800,q*2100,q*60);
 case'arch':return at(archP(520,700),505,900,q*7)}return''}

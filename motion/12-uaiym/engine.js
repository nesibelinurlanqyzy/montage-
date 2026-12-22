const C={cream:'#F7EFE1',paper:'#FFFBF3',sage:'#A9BD9D',sageD:'#6F8E6B',sageL:'#D5DFCB',peach:'#F5C6A9',peachD:'#E58F69',peachL:'#FBE3D3',lilac:'#CBBDE4',lilacD:'#9380BF',lilacL:'#E6DEF3',green:'#1F4438',green2:'#2D5A4A',ink:'#1B352C'};
const TH={cream:{bg:C.cream,ink:C.ink,card:C.paper,sub:'#5E7168'},peach:{bg:'#F8D3BC',ink:C.ink,card:C.paper,sub:'#5E5F55'},sage:{bg:'#BCCCB1',ink:C.ink,card:C.paper,sub:'#475E50'},lilac:{bg:'#D8CCEB',ink:C.ink,card:C.paper,sub:'#575670'},dark:{bg:C.green,ink:'#FBF3E6',card:'#FBF3E6',sub:'#C3D2BE'}};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),L=(a,b,t)=>a+(b-a)*t;
const io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},out=t=>1-Math.pow(1-cl(t),3);
const back=t=>{t=cl(t);const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const seg=(p,a,b)=>cl((p-a)/(b-a)),st=(p,i,n,w=.45)=>cl((p-(1-w)*i/Math.max(1,n-1))/w);
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const f=x=>x.toFixed(1),pi=Math.PI;
const G=(x,y,s,r,c,o=1)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r||0)}) scale(${(+s).toFixed(3)})" opacity="${o.toFixed(2)}">${c}</g>`;
const P=(d,fill='none',str='none',w=0,x='')=>`<path d="${d}" fill="${fill}" stroke="${str}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const draw=(d,str,w,p,x='')=>p<=0?'':P(d,'none',str,w,`pathLength="1" stroke-dasharray="${cl(p).toFixed(3)} 2" ${x}`);
const O=(x,y,r,fill,x2='')=>r<=0?'':`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${x2}/>`;
const E=(x,y,rx,ry,fill,x2='')=>rx<=0||ry<=0?'':`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${x2}/>`;
const poly=(a,cls=1)=>{let d=`M${f(a[0][0])},${f(a[0][1])}`,n=a.length;for(let i=0;i<(cls?n:n-1);i++){const g=k=>cls?a[(k+n)%n]:a[cl(k,0,n-1)];const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);d+=`C${f(p1[0]+(p2[0]-p0[0])/6)},${f(p1[1]+(p2[1]-p0[1])/6)} ${f(p2[0]-(p3[0]-p1[0])/6)},${f(p2[1]-(p3[1]-p1[1])/6)} ${f(p2[0])},${f(p2[1])}`}return d+(cls?'Z':'')};
const mix=(a,b,t)=>a.map((p,i)=>[L(p[0],b[i][0],t),L(p[1],b[i][1],t)]);
const hex=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(L(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
const N=96;
const polar=fn=>[...Array(N)].map((_,i)=>{const a=i/N*2*pi-pi/2,r=fn(a);return[Math.cos(a)*r[0],Math.sin(a)*r[1]]});
const blob=(sd,rx,ry,k=.09)=>polar(a=>{const m=1+k*Math.sin(2*a+sd)+k*.7*Math.sin(3*a+sd*2.3);return[rx*m,ry*m]});
const scal=(n,rx,ry,k=.06)=>polar(a=>{const m=1+k*Math.cos(n*(a+pi/2));return[rx*m,ry*m]});
const archP=(w,h)=>{ // үшкір күмбезді арка
 const pts=[],hw=w/2,sp=-h/2+hw*1.05;const seq=[];for(let i=0;i<=24;i++){const t=i/24;seq.push([hw*Math.sin(t*pi/2)*(1),L(-h/2,sp,1-Math.cos(t*pi/2)*1)])}
 for(let i=1;i<=16;i++)seq.push([hw,L(sp,h/2,i/16)]);for(let i=1;i<=8;i++)seq.push([L(hw,0,i/8),h/2]);
 const all=seq.concat(seq.slice(1,-1).reverse().map(p=>[-p[0],p[1]]));return all};
const lin=a=>'M'+a.map(p=>f(p[0])+','+f(p[1])).join('L')+'Z';
const leafD=(l,w)=>`M0,0C${f(l*.25)},${f(-w)} ${f(l*.75)},${f(-w)} ${f(l)},0C${f(l*.75)},${f(w)} ${f(l*.25)},${f(w)} 0,0Z`;
const leaf=(x,y,r,l,w,c,p=1,rib=C.green)=>p<=0?'':G(x,y,back(p),r,P(leafD(l,w),c)+draw(`M${l*.1},0L${l*.85},0`,rib,Math.max(1.5,l*.03),p,'opacity=".45"'));
let uid=0;
const clip=(d,c)=>{const i='c'+(uid++);return`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${c}</g>`};
const cdisc=(x,y,r)=>`M${f(x-r)},${f(y)}a${f(r)},${f(r)} 0 1,0 ${f(2*r)},0a${f(r)},${f(r)} 0 1,0 ${f(-2*r)},0Z`;
const cloud=(x,y,s,c,o=1)=>G(x,y,s,0,P('M-90,30a34,34 0 0,1 8,-66a50,50 0 0,1 92,-14a40,40 0 0,1 72,30a27,27 0 0,1 6,50Z',c),o);
// ---------- 12 иллюстрация: a — құралу (0..1), b — мағыналық өзгеріс (0..1), t — секунд
const IL=[
function(a,b,t){let s='';const w=st;
 for(let i=0;i<6;i++){const sd=i%2?1:-1,k=Math.floor(i/2),h=[250,200,150][k],x=sd*(120+k*62),p=io(seg(b,.35+.08*i,.8+.03*i));if(p<=0)continue;
  let g=draw(`M0,150Q${sd*8},${150-h/2} ${sd*30},${150-h*1.25}`,C.sageD,7,p);
  for(let j=0;j<7;j++){const q=st(p,j,9,.3),u=.52+j*.065,yy=150-h*1.25*u,xx=sd*30*u*u;[-1,1].forEach(z=>g+=G(xx,yy,back(q),z>0?-52:-128,E(20,0,21,9,j%2?C.peachD:'#EFAE84')))}
  g+=G(sd*30,150-h*1.25,back(seg(p,.8,1)),-90,E(18,0,20,8,C.peachD));s+=G(x,0,1,Math.sin(t*1.3+i)*1.6*b,g)}
 const m=io(seg(b,.12,.75));s=s+E(0,205,210*out(a),20,C.green,'opacity=".14"');
 let bowl=E(0,20,190,40,C.green);
 bowl+=P(`M-172,24Q-90,${f(L(24,-120,m))} 0,${f(L(24,-128,m))}Q90,${f(L(24,-120,m))} 172,24Q0,${f(L(24,70,m))} -172,24Z`,'#EFAE84');
 for(let i=0;i<46;i++){const u=rnd(i)*2-1,yy=L(20,-112*(1-u*u)*rnd(i+50)*.92+16,m);if(m>.02)bowl+=G(u*150*Math.min(1,m*1.6),yy,1,rnd(i+9)*180,E(0,0,13,6.5,i%3?C.peachD:C.peachL))}
 bowl+=P('M-190,20C-186,150 -110,196 0,196S186,150 190,20A190,40 0 0,1 -190,20Z',C.green2)+P('M-172,72Q0,128 172,72','none',C.sage,7,'opacity=".9"')+P('M-150,108Q0,160 150,108','none',C.peach,4,'stroke-dasharray="2 16"');
 s+=G(0,L(160,0,back(a)),out(a),0,bowl);
 const cp=seg(a,.45,1),cy=L(-260,-6,Math.pow(cp,2));if(b<.15&&cp>0)s+=G(10,cy-Math.abs(Math.sin(cp*pi*2))*0,1,0,`<g transform="scale(${f(Math.abs(Math.cos(cp*9))*.8+.2)} 1)">`+O(0,0,40,C.peachD)+O(0,0,29,'#EFAE84')+'</g>',1-seg(b,0,.12));
 for(let i=0;i<26;i++){const q=seg(b,.05+i*.022,.25+i*.022);if(q>0&&q<1)s+=G(L(-250,0,Math.sqrt(q))+rnd(i)*30-15,L(-270,-60*m-10,q*q),1,rnd(i)*200+q*200,E(0,0,14,7,i%2?C.peachD:'#EFAE84'))}
 return s},
function(a,b,t){let s='';
 [[-310,-150],[-330,60],[300,-170],[330,40],[-190,190],[210,190]].forEach((p,i)=>{const q=back(st(a,i,6)),d=Math.sin(t*1.5+i)*4;s+=G(p[0],p[1]+d,q,i*31,O(-19,0,22,i%2?C.lilac:C.sage)+O(19,0,22,i%2?C.lilacD:C.sageD,'opacity=".85"'),L(1,.55,b))});
 const th1='M-420,230C-300,-60 -230,260 -150,60C-120,-20 -120,-120 -70,-120',th2='M420,-240C300,-80 260,-250 180,-110C140,-40 150,40 100,60';
 const o=1-seg(b,.55,.85);
 s+=draw(th1,C.peachD,13,L(io(a)*.55,1,io(seg(b,0,.4))),`opacity="${o}"`)+draw(th2,C.green,13,io(seg(b,.05,.45)),`opacity="${o}"`);
 const r1=io(seg(b,.3,.75)),r2=io(seg(b,.38,.85)),ci=(x)=>`M${x},-118a118,118 0 1,1 -0.1,0`,rot=Math.sin(t)*2;
 let g=draw(ci(-72),C.peachD,30,r1)+draw(ci(72),C.green,30,r2);
 if(b>.8)g+=P('M27.2,-64.4A118,118 0 0,1 43.5,-23','none',C.peachD,30,'stroke-linecap="butt"');
 g+=draw('M-158,-52a100,100 0 0,1 50,-40',C.peachL,6,seg(b,.75,1))+draw('M116,-94a100,100 0 0,1 46,46',C.sage,6,seg(b,.75,1));
 [[-72,-134,-120],[-72,-134,-60],[72,-134,-120],[72,-134,-60]].forEach((l,i)=>g+=leaf(l[0],l[1],l[2],62,20,i<2?C.sageD:C.lilacD,seg(b,.72+i*.05,.9+i*.03)));
 if(a>0&&b<.35)s+=G(-72+Math.sin(t)*6,-120+0,back(seg(a,.5,1)),0,O(0,0,24,C.peachD),1-seg(b,.2,.35));
 return s+G(0,10,1,rot,g)},
function(a,b,t){let s='';const u=io(b);
 s+=cloud(L(420,250,out(a))-u*60,L(-120,60,u),1,C.paper,.85)+cloud(L(-420,-240,out(a))+u*40,L(-190,110,u),.8,C.paper,.7);
 s+=P('M-400,262C-330,170 -150,140 20,190S300,180 400,262Q0,290 -400,262Z',C.sageD,'none',0,`transform="translate(0 ${f(L(120,u*70,out(a)))})"`);
 const kx=L(-30,170,u)+Math.sin(t*2)*L(9,14,u),ky=L(-40,-120,u)+Math.cos(t*1.7)*8,kr=L(24,14,u)+Math.sin(t*2.3)*L(6,4,u),sy=u*90;
 // тас пен түйін
 const rock=P(poly([[-95,60],[-80,-10],[-30,-46],[40,-40],[88,0],[100,62],[0,74]]),C.green)+P('M-50,-10Q-20,-32 20,-24','none',C.green2,8);
 const un=io(seg(b,0,.4)),kn=1-un;
 const tip=[kx-62,ky+105];const ex=L(-190,-40,un)+Math.sin(t*3)*18*un,ey=L(118,120,un);
 s+=draw(`M${f(ex)},${f(ey)}C${f(L(-150,60,un))},${f(L(60,170,un))} ${f(L(tip[0]-10,10,un))},${f(tip[1]+70)} ${f(tip[0])},${f(tip[1])}`,C.peachD,6,out(seg(a,.3,1)));
 s+=G(-190,170+sy,back(a),0,rock);
 if(kn>.02)s+=G(-190,122+sy,back(seg(a,.3,.8)),0,draw('M-84,14Q0,40 88,12',C.peachD,8,kn)+draw('M0,22C-70,-50 -70,40 0,22C70,-50 70,40 0,22',C.peachD,8,kn));
 else s+='';
 let k='';const q=back(seg(a,.15,.8));
 k+=P('M0,-125L78,-10L0,120L-78,-10Z',C.lilacD)+P('M0,-125L78,-10L0,-10Z',C.peachD)+P('M-78,-10L0,-10L0,120Z',C.green2)+P('M0,-125V120M-78,-10H78','none',C.paper,4);
 let tl='M0,120';for(let i=1;i<=4;i++)tl+=`q${i%2?26:-26},22 0,44`;k+=draw(tl,C.green,5,q);
 for(let i=1;i<=3;i++)k+=G(0,120+i*44,q,Math.sin(t*3+i)*18,P('M0,0L-26,-14V14ZM0,0L26,-14V14Z',i%2?C.peachD:C.sage));
 return s+G(kx,ky,q*L(.92,1.08,u),kr,k)},
function(a,b,t){let s='';const n=11,ps=[[-330,-170],[-120,-205],[110,-190],[330,-160],[-370,0],[-235,-70],[245,-60],[370,20],[-320,165],[330,170],[0,220]];
 const q=io(seg(b,.25,1));s+=O(0,0,L(46,92,q)*back(seg(a,.2,.8)),C.green)+O(0,0,L(0,60,q),C.peach)+O(0,0,L(0,30,q),C.paper)+O(0,0,L(46,140,q),'none',`stroke="${C.sageD}" stroke-width="3" opacity="${f(q*.7)}" stroke-dasharray="3 14" stroke-linecap="round"`);
 for(let i=0;i<n;i++){const e=back(st(a,i,n)),k=io(st(b,i,n,.55)),an=i/n*360-90,R=182;const tx=Math.cos(an*pi/180)*R,ty=Math.sin(an*pi/180)*R;
  const x=L(ps[i][0],tx,k),y=L(ps[i][1],ty,k),cls=seg(k,0,.45),blink=Math.pow(Math.max(0,Math.sin(t*1.1+i*1.9)),40);
  const h=L(50,2,Math.max(cls*(k<.5?1:0),blink*(1-k)))*(k<.5?1:0)+(k>=.5?L(2,30,seg(k,.5,1)):0);
  const ll=L(132,128,k),da=Math.atan2(-y,-x),dx=Math.cos(da)*18,dy=Math.sin(da)*9;
  let g=`<g transform="translate(${-ll/2} 0)">`+P(leafD(ll,Math.max(3,h)),k<.45?C.paper:(i%3==0?C.peachD:i%3==1?C.sageD:C.lilacD),C.green,L(7,0,k))+'</g>';
  if(k<.45)g+=clip(`M${-ll/2},0`+leafD(ll,h).slice(4).replace(/(-?[\d.]+),(-?[\d.]+)/g,(m,p,r)=>`${f(+p-ll/2)},${r}`),O(dx,dy,22,C.green)+O(dx+5,dy-6,6,C.paper));
  else g+=draw(`M${-ll*.36},0H${ll*.36}`,C.paper,4,seg(k,.6,1),'opacity=".7"');
  s+=G(x,y,e,L(0,an+90+62,k)+Math.sin(t+i)*2*k,g)}
 return s},
function(a,b,t){let s='';const R=218;s+=G(0,8,back(a),0,O(0,10,R+4,C.peachD,'opacity=".35"')+O(0,0,R,C.paper));
 const rp=io(seg(b,.28,.95)),rr=rp*330;const bl=[[-80,-70,62],[70,-90,40],[95,40,68],[-50,80,54],[-140,30,30],[20,-10,30],[30,140,28],[-20,-150,26]];
 let g='';bl.forEach((m,i)=>{const q=out(st(a,i,8,.5));if(q>0){g+=G(m[0],m[1],q,i*50,P(poly(blob(i*1.7,m[2],m[2]*.9,.13)),C.green));for(let j=0;j<4;j++){const an=rnd(i*4+j)*6.28;g+=O(m[0]+Math.cos(an)*m[2]*1.35*q,m[1]+Math.sin(an)*m[2]*1.3*q,(3+rnd(j+i)*7)*q,C.green)}}});
 if(rr<R*1.45){const i='m'+(uid++);s+=`<mask id="${i}"><rect x="-300" y="-300" width="600" height="600" fill="#fff"/><circle r="${f(rr)}" fill="#000"/></mask>`+clip(cdisc(0,8,R),`<g mask="url(#${i})">${g}</g>`)}
 s+=clip(cdisc(0,8,R),[0,1,2,3].map(i=>{const q=seg(b,.28+i*.1,.85+i*.05);return q>0?O(0,0,L(0,[205,150,98,48][i],out(q)),'none',`stroke="${[C.sage,C.lilac,C.peach,C.peachD][i]}" stroke-width="${f(L(16,7,q))}" opacity=".9"`):''}).join(''));
 for(let i=0;i<12;i++){const an=i*30;s+=leaf(Math.cos(an*pi/180)*228,Math.sin(an*pi/180)*228+8,an+20,54,17,i%2?C.sageD:C.lilacD,st(seg(b,.6,1),i,12,.4))}
 const d=seg(b,0,.28);if(d>0&&d<1)s+=G(0,L(-330,-10,d*d),1,0,P('M0,-46C10,-20 30,0 30,20A30,30 0 0,1 -30,20C-30,0 -10,-20 0,-46Z',C.lilacD));
 if(b>.9)s+=O(0,0,16*back(seg(b,.9,1)),C.peachD);
 return s},
function(a,b,t){const W=840,H=520,y0=-90;let s='',g='';const cols=[C.peach,'#EFAE84',C.lilac,C.sage,C.sageD];
 g+=`<rect x="-420" y="-260" width="840" height="520" fill="${C.sageL}"/>`+O(270,-180,38,C.paper);
 for(let i=0;i<5;i++){const q=back(st(a,i,5,.5)),y=y0+i*66;let d=`M-430,${y+20*Math.sin(i)}`;d=`M-430,${y}C-250,${y-(i%2?26:-22)} -60,${y+(i%2?24:-20)} 120,${y}S 330,${y-14} 430,${y+8}V300H-430Z`;g+=P(d,cols[i],'none',0,`transform="translate(0 ${f(L(330,0,q))})"`)}
 for(let i=0;i<34;i++){const x=rnd(i+3)*800-400,y=rnd(i+70)*300-50;if(Math.abs(x)>75)g+=E(x,y,5+rnd(i)*8,4+rnd(i)*4,C.green,`opacity="${f(.13*out(a))}"`)}
 const dep=L(0,212,io(seg(a,.35,1)))+L(0,40,io(seg(b,0,.18)));const wl=io(seg(b,.18,.6));
 g+=P(`M-430,212Q-200,190 0,214T430,206V300H-430Z`,C.lilacD,'none',0,`opacity="${f(L(.0,1,seg(b,.02,.3)))}"`);
 if(dep>1)g+=P(`M-48,${y0-4}V${y0+dep}Q0,${y0+dep+30} 48,${y0+dep}V${y0-4}Z`,C.green);
 if(wl>0)g+=clip(`M-48,${y0-4}V260H48V${y0-4}Z`,P(`M-60,${f(L(190,y0+6,wl))}q30,${f(Math.sin(t*5)*10)} 60,0t60,0V280H-60Z`,C.lilacD)+P(`M-22,250V${f(L(250,y0+40,wl))}`,'none',C.lilac,7));
 // бұрғы / күрек
 const sh=1-seg(b,.1,.25);if(dep>1&&sh>0)g+=G(0,y0+dep-10+Math.abs(Math.sin(t*5))*-14,1,0,`<rect x="-6" y="-170" width="12" height="140" rx="6" fill="${C.peachL}"/>`+P('M-24,-34H24V-4Q0,24 -24,-4Z',C.peachD),sh);
 const fo=io(seg(b,.55,.9));if(fo>0){[-150,-90,90,150].forEach((x,i)=>{const h=i%3?120:150;g+=draw(`M0,${y0}C${x*.15},${y0-h*fo*1.2} ${x*.8},${y0-h*fo} ${x},${y0-4}`,i%2?C.lilac:C.lilacD,13,fo)});g+=draw(`M0,${y0}V${y0-120}`,C.lilacD,16,fo)+O(0,y0-128*fo,10,C.lilacD)}
 for(let i=0;i<12;i++){const x=(i<6?-390+i*46:160+(i-6)*46),q=st(seg(b,.6,1),i%6,6,.5);g+=leaf(x,y0+6,-104,50+rnd(i)*34,12,i%2?C.sageD:C.green,q)+leaf(x+6,y0+6,-68,44+rnd(i+5)*24,11,C.sageD,q);if(i%3==1&&q>.6)g+=O(x-8,y0-62,11*back(seg(q,.6,1)),C.peachD)}
 const rr=lin(archP(840,520).map(p=>p));
 return clip(`M-420,-200a60,60 0 0,1 60,-60H360a60,60 0 0,1 60,60V200a60,60 0 0,1 -60,60H-360a60,60 0 0,1 -60,-60Z`,G(0,0,1,0,g))},
function(a,b,t){let s='';const u=io(b);
 for(let i=0;i<20;i++){const x=(rnd(i+2)*2-1)*350,y=-250+rnd(i+33)*230,k=back(st(seg(b,.3,1),i,20,.35));if(k>0)s+=G(x,y,k*(.5+rnd(i)*.75)*(1+.12*Math.sin(t*3+i)),i*20,P('M0,-24Q4,-4 24,0Q4,4 0,24Q-4,4 -24,0Q-4,-4 0,-24Z',i%3==0?C.peach:i%3==1?C.paper:C.lilac))}
 for(let i=0;i<9;i++){const q=((t*.28+i/9)%1),x=Math.sin(i*2.1+q*4)*L(26,120,q),y=L(70,-190,q),o=Math.sin(q*pi)*out(seg(a,.4,1));if(q<L(.62,1,u))s+=draw(`M${f(x)},${f(y+34)}Q${f(x+8)},${f(y+16)} ${f(x)},${f(y)}`,C.peach,3,1,`opacity="${f(o*.45)}"`)+O(x,y,9,C.peach,`opacity="${f(o)}"`)}
 [[-230,-70,1.35],[40,-105,1.6],[260,-50,1.25],[-80,-40,1.2]].forEach((c,i)=>{s+=cloud(c[0]+(c[0]<0||i==3?-1:1)*u*330+Math.sin(t*.7+i)*8,L(c[1]-160,c[1],out(a))-u*30,c[2],i%2?C.sage:C.sageD,out(a)*(1-u*.85))});
 // алақан: шынтақсыз, стильденген
 const hand=`<g>`+P('M6,214C-10,176 -8,150 6,116C22,76 58,50 84,6C94,-12 118,-4 114,18C112,34 104,46 98,58C116,30 130,2 146,-28C156,-46 180,-36 174,-14C168,8 156,30 146,52C160,30 172,10 184,-8C196,-24 218,-12 210,8C200,34 186,56 174,78C184,66 192,54 202,46C216,36 232,50 222,66C200,106 172,152 134,180C112,196 100,206 96,240L20,240Z',C.peach)+P('M98,58Q84,82 66,96M146,52Q128,86 104,108M174,78Q154,104 130,124','none',C.peachD,5)+P('M20,238H98V300H20Z',C.lilac)+P('M14,238H104','none',C.paper,9)+`</g>`;
 const hy=L(170,6,back(a));s+=`<g transform="translate(6 ${f(hy)}) scale(.92)">${hand}</g><g transform="translate(-6 ${f(hy)}) scale(-.92 .92)">${hand}</g>`;
 return s},
function(a,b,t){let s='';const xs=[-300,-150,0,150,300],h=[250,310,210,285,335],u=io(seg(b,0,.4));
 // сызғыш
 const rl=back(seg(a,.3,.8));s+=G(-395,0,1,0,`<rect x="-24" y="${f(L(230,-170,rl))}" width="48" height="${f(400*rl)}" rx="8" fill="${C.peach}"/>`+[...Array(13)].map((_,i)=>st(seg(a,.5,1),i,13,.3)>0?P(`M-24,${200-i*28}h${i%3?16:28}`,'none',C.green,4):'').join(''),1-u);
 xs.forEach((x,i)=>{const top=220-h[i];s+=draw(`M-370,${f(top)}H${x-40}`,C.peachD,4,seg(a,.6,1)*(1-u),`opacity="${f((i==2?1:.55)*(1-u))}"`)});
 s+=draw('M-400,232Q0,216 400,232',C.sageD,14,out(a));
 xs.forEach((x,i)=>{const q=io(st(a,i,5,.55)),me=i==2,hh=me?L(h[i],330,io(seg(b,.3,.8))):h[i],top=226-hh*q,sw=Math.sin(t*1.2+i)*5;
  s+=P(`M${x},226Q${x+(i%2?14:-14)},${f(226-hh*q*.5)} ${f(x+sw)},${f(top)}`,'none',C.sageD,9);
  s+=leaf(x,226-hh*q*.35,-28,70,20,C.sageD,seg(q,.5,1))+leaf(x,226-hh*q*.5,-152,64,18,C.sage,seg(q,.6,1));
  let g='';if(!me){const n=[5,6,0,7,5][i],c=[C.peachD,C.lilacD,0,C.peach,C.lilac][i];for(let j=0;j<n;j++)g+=G(0,0,1,j*360/n,E(0,-34,20,30,c));g+=O(0,0,17,C.green)}
  else{const o=io(seg(b,.4,1));for(let r=0;r<3;r++)for(let j=0;j<9;j++){const an=(j-4)/4*L(16,160,o)+(r%2?20:0)*o;g+=G(0,0,L(.72,1.25-r*.3,o),an,P(`M0,0C${-26},-30 ${-22},-74 0,-92C22,-74 26,-30 0,0Z`,[C.peachD,C.peach,C.paper][r]))}g+=O(0,0,20*seg(o,.4,1),C.green);if(o<.5)g+=P('M-30,6Q-26,-30 0,-34Q26,-30 30,6Q0,26 -30,6Z',C.sageD,'none',0,`opacity="${1-o*2}"`)}
  s+=G(x+sw,top,back(seg(q,.55,1)),sw,g)});
 return s},
function(a,b,t){let s='';const u=io(seg(b,.22,.8)),dr=seg(a,0,.4),y=L(-1500,0,dr*dr),im=seg(a,.4,.55),sq=1-.07*Math.sin(im*pi);
 const rock=[...Array(N)].map((_,i)=>{const an=i/N*2*pi-pi/2,m=1+.07*Math.sin(3*an+1)+.05*Math.sin(5*an+2)+.03*Math.cos(9*an);return[Math.cos(an)*205*m,Math.sin(an)*190*m]});
 s+=E(0,212,L(80,L(210,350,u),dr),22,C.green,'opacity=".16"');
 if(im>0&&im<1)for(let i=0;i<8;i++)s+=O((i<4?-1:1)*(170+im*110+i%4*18),206-im*(14+i%4*14),(1-im)*13,C.sageD);
 if(u<=0){const sh=Math.sin(t*40)*4*seg(b,0,.2);s+=G(sh,y,1,0,`<g transform="translate(0 ${f((1-sq)*190)}) scale(1 ${sq.toFixed(3)})">`+P(poly(rock),C.green)+P('M-130,-60Q-90,-140 -10,-150','none',C.green2,16)+P('M-150,40Q-120,120 -60,140M70,130Q120,110 145,50','none',C.green2,10)+draw('M6,-186L-22,-120L26,-60L-18,0L30,60L-14,120L8,186',C.peach,9,L(seg(a,.62,1)*.35,1,seg(b,0,.22)))+'</g>')}
 else [-1,1].forEach(z=>{let g='';const wx=L(.5,1,u);const sh=rock.map(p=>[p[0]*(z*p[0]>0?1:L(.03,1,u)),p[1]]);
   g+=P(poly(sh),C.green);[[.86,C.sage],[.74,C.paper],[.62,C.lilac],[.49,C.lilacD],[.34,C.peach],[.17,C.paper]].forEach((q,i)=>{const k=out(seg(u,.1+i*.09,.55+i*.09));g+=P(poly(sh.map((p,j)=>{const w=1+.05*Math.sin(j*.9+i*2)*(i>1?1:0);return[p[0]*q[0]*w*k-0*z,p[1]*q[0]*w*k]})),q[1])});
   for(let i=0;i<10;i++){const an=i*36+t*3*z;g+=G(0,0,.92*back(seg(u,.6+i*.02,1)),an,P('M-8,-32L0,-68L8,-32Z',i%2?C.peachD:C.paper))}
   s+=G(z*L(0,205,u),L(0,14,u),L(1,.9,u),z*L(0,8,u),g)});
 if(u>0)s+=draw('M6,-186L-22,-120L26,-60L-18,0L30,60L-14,120L8,186',C.peach,9*(1-seg(u,0,.25)),1,`opacity="${1-seg(u,.15,.25)}"`);
 if(u>.3)for(let i=0;i<12;i++){const q=seg(u,.3,1),an=-pi*(.12+.76*i/11);s+=O(Math.cos(an)*L(40,330,out(q))*1.05,Math.sin(an)*L(40,238,out(q))+20,(4+rnd(i)*7)*Math.sin(q*pi*.8),i%3?C.peachD:C.lilacD)}
 return s},
function(a,b,t){let s='';const q=back(seg(a,0,.6)),sp=seg(b,.1,.95),dir=b<=0?-17*out(seg(a,.4,.9))+Math.sin(t*2)*1.2:-17*Math.exp(-4.2*sp)*Math.cos(sp*13)*(1-seg(sp,.85,1));
 s+=E(0,240,170*q,17,C.green,'opacity=".15"')+P(`M-105,238Q0,190 105,238Z`,C.green)+`<rect x="-10" y="${f(L(226,-196,q))}" width="20" height="${f(L(0,422,q))}" rx="10" fill="${C.green}"/>`;
 const by=-176,R=265,an=dir*pi/180,ends=[-1,1].map(z=>[z*R*Math.cos(an),by+z*R*Math.sin(an)]);
 const mv=io(seg(b,.05,.55));
 const pan=(x,y,c)=>G(x,y,q,0,P('M0,0L-92,190M0,0L92,190','none',C.green,5)+c+P('M-116,190H116Q96,248 0,248T-116,190Z',C.sageD)+P('M-116,190H116','none',C.green,8));
 // Сол жақта ауыр блок; екіге бөлініп, жартысы оңға өтеді
 const bk=(w,c)=>`<rect x="${-w/2}" y="-84" width="${w}" height="80" rx="12" fill="${c}"/>`+P(`M${-w/2+14},-62h${w-28}`,'none',C.lilac,6,'opacity=".7"');
 s+=pan(ends[0][0],ends[0][1],G(0,190,back(seg(a,.35,.7)),0,mv<=0?bk(150,C.lilacD):G(0,0,1,0,bk(L(75,96,mv),C.lilacD))+(mv>0?'':'')));
 s+=pan(ends[1][0],ends[1][1],mv>=1?G(0,190,1,0,bk(96,C.lilacD)):G(0,190,back(seg(a,.6,.95)),0,O(0,-16,14,C.peachD),1-mv));
 if(mv>0&&mv<1){const x=L(ends[0][0]+20,ends[1][0],mv),yy=L(ends[0][1]+190,ends[1][1]+190,mv)-Math.sin(mv*pi)*230;s+=draw(`M${f(ends[0][0]+20)},${f(ends[0][1]+150)}Q0,-330 ${f(ends[1][0])},${f(ends[1][1]+150)}`,C.paper,5,mv,'opacity=".8"')+G(x,yy,1,mv*360,G(0,42,1,0,bk(L(75,96,mv),C.lilacD)))}
 s+=G(0,by,q,dir,P(`M${-R},0Q0,-34 ${R},0Q0,10 ${-R},0Z`,C.green,C.green,8))+O(0,by-8,25*q,C.peachD)+O(0,by-8,11*q,C.paper);
 const ok=seg(b,.75,1);[-1,1].forEach(z=>{s+=leaf(z*20,by-34,z>0?-38:-142,78,22,C.sageD,ok)+leaf(z*10,by-40,z>0?-68:-112,62,18,C.peachD,seg(b,.82,1))});
 return s},
function(a,b,t){let s='';let k=0;const u=io(seg(b,0,.5)),cx=20,cy=-10;
 for(let r=-3;r<=3;r++)for(let c=-6;c<=6;c++){const x=c*62+(r%2?31:0),y=r*74,i=k++;const q=st(a,i,91,.3);if(Math.hypot(x-cx,y-cy)<20)continue;s+=O(x,y,(5+rnd(i)*5)*back(q),i%4?C.paper:C.lilacD,`opacity="${f(L(.9,.45,u))}"`)}
 const dy=L(-300,cy,out(seg(a,.35,.9)));s+=O(cx,dy,8*(1+.2*Math.sin(t*4)),C.peachD);
 if(a>.85&&b<.3){const rr=(t*.6)%1;s+=O(cx,cy,10+rr*40,'none',`stroke="${C.peachD}" stroke-width="3" opacity="${f((1-rr)*.6)}"`)}
 if(u>0){const x=L(520,cx,u),y=L(300,cy,u)-Math.sin(u*pi)*60,R=178,z=io(seg(b,.4,1));
  let g=draw(`M${R*.72},${R*.72}L${R*1.42},${R*1.42}`,C.green,40,1)+draw(`M${R*.95},${R*.95}L${R*1.38},${R*1.38}`,C.peachD,20,1)+O(0,0,R,C.paper);
  let r='';const star=(R1,c,rot)=>G(0,0,1,rot,`<rect x="${-R1}" y="${-R1}" width="${2*R1}" height="${2*R1}" rx="6" fill="${c}"/><rect x="${-R1}" y="${-R1}" width="${2*R1}" height="${2*R1}" rx="6" fill="${c}" transform="rotate(45)"/>`);
  for(let i=0;i<16;i++)r+=G(0,0,back(st(z,i,24,.35)),i*22.5,P(leafD(158,17),i%2?C.lilac:C.sage));
  r+=star(74*back(seg(z,.25,.75)),C.peach,t*3)+star(52*back(seg(z,.4,.9)),C.peachD,-t*3)+star(30*back(seg(z,.55,1)),C.paper,t*3)+O(0,0,L(13,13,z),C.green);
  g+=clip(cdisc(0,0,R-8),r)+O(0,0,R,'none',`stroke="${C.green}" stroke-width="17"`)+P('M-128,-72A147,147 0 0,1 -66,-131','none',C.paper,10,'opacity=".95"');s+=G(x,y,1.12,0,g)}
 return s},
function(a,b,t){let s='';const u=io(b),ar=archP(520,540);let g=`<rect x="-300" y="-300" width="600" height="620" fill="${u<.5?hex(C.green2,C.lilac,u*2):hex(C.lilac,C.peachL,(u-.5)*2)}"/>`;
 for(let i=0;i<14;i++)g+=O(rnd(i)*460-230,rnd(i+20)*300-260,2+rnd(i+5)*4,C.paper,`opacity="${f(out(a)*(1-u))}"`);
 g+=G(L(110,190,u),L(-150,130,u),1,0,O(0,0,48,C.lilacL)+O(20,-12,42,u<.5?hex(C.green2,C.lilac,u*2):C.lilac),1-seg(u,.5,.9));
 g+=O(-40,L(260,-20,u),L(70,98,u),C.peachD)+O(-40,L(260,-20,u),L(90,132,u),C.peachD,'opacity=".22"');
 [[60,'#7D9A86',C.lilac],[110,C.sageD,C.sage],[165,'#3F6B57',C.sageD]].forEach((h,i)=>g+=P(`M-300,${h[0]}Q${-150+i*60},${h[0]-80+i*20} 0,${h[0]-10}T300,${h[0]-30+i*10}V330H-300Z`,hex(i==0?'#4B7564':i==1?'#3B6555':'#2F5748',h[2],u)));
 [-1,1].forEach((z,i)=>g+=E(z*(60+u*300)+Math.sin(t*.6+i)*20,95+i*45,250,30,C.paper,`opacity="${f(.42*(1-u))}"`));
 s+=P(lin(archP(568,592)),C.paper,'none',0,`transform="translate(0 0) scale(${f(back(seg(a,0,.5))*100/100)})" `)+G(0,4,back(seg(a,0,.5)),0,clip(lin(ar),g)+P('M0,-265V268M-258,20H258','none',C.paper,9,`opacity="${1}"`));
 s+=G(0,284,out(seg(a,.1,.5)),0,`<rect x="-345" y="-14" width="690" height="34" rx="10" fill="${C.peach}"/>`);
 const cup=P('M-74,-96H74C74,-30 46,0 0,0S-74,-30 -74,-96Z',C.lilacD)+P('M72,-78C116,-84 112,-28 56,-34','none',C.lilacD,14)+E(0,-96,74,13,C.lilacL)+E(0,-95,62,9,C.peachD)+P('M-62,-52Q0,-30 62,-52','none',C.paper,5);
 s+=G(-30,270,back(seg(a,.3,.65))*1.05,0,cup);
 const Q=[],S=[];for(let i=0;i<=20;i++){const v=i/20;let x,y;if(v<.3){x=0;y=L(0,-66,v/.3)}else{const w=(v-.3)/.7;const an=L(pi*.5,-pi*1.05,w);const r=62;x=Math.cos(an)*r*(w<.12?w/.12:1);y=-138+Math.sin(an)*r+(w<.12?(1-w/.12)*8:0)}Q.push([x,y]);S.push([Math.sin(v*7-t*1.6)*(8+30*v),-v*265])}
 const pt=mix(Q,S,u);s+=G(-30,L(96,150,u),1,0,draw(poly(pt,0),u<.5?C.peach:C.paper,L(26,15,u),io(seg(a,.5,1)))+O(0,42,18*back(seg(a,.85,1))*(1-seg(u,0,.4)),C.peach));
 if(u>0)[-1,1].forEach((z,j)=>s+=draw(poly(S.map((p,i)=>[p[0]*.8+z*34,p[1]*.72+Math.sin(i+j)*3]),0),C.paper,10,seg(u,.3,1),'opacity=".75"','')
   .replace('<path','<path transform="translate(-30 160)"'));
 return s}
];
const PC={sage:C.sage,paper:C.peachL,lilac:C.lilac,cream:C.cream,peach:C.peach,green2:C.green2,none:null};
function panel(i,a,b){const s=SC[i];if(!PC[s.pc])return'';const forms=[[blob(1,400,250),archP(760,540)],[scal(8,390,262,.03),blob(2.5,415,262,.06)],[archP(700,540),blob(4,415,255,.07)],[blob(3,410,250),scal(12,400,266,.04)],[blob(5,400,240),scal(10,390,268,.05)],0,[archP(740,560),archP(860,560)],[scal(6,400,255,.04),archP(860,560)],[blob(.5,360,230,.05),scal(9,420,262,.045)],[archP(640,540),scal(4,420,265,.05)],[blob(2,400,250,.05),scal(8,415,268,.05)]][i];
 return G(0,0,back(seg(a,0,.6)),0,P(lin(mix(forms[0],forms[1],io(seg(b,0,.7)))),PC[s.pc]))}
// ---------- прогресс: 12 жапырақты өркен
function vine(i,p,th){const x=k=>92+k*62,y=k=>286+Math.sin(k*.95)*9;let s='';const pts=[...Array(25)].map((_,j)=>[x(j/2-.4),y(j/2-.4)]);const d=poly(pts,0);
 s+=P(d,'none',TH[th].ink,3,'opacity=".22"');s+=draw(d,TH[th].ink,5,(i+p+.35)/12);
 for(let k=0;k<12;k++){const up=k%2?1:-1,r=up<0?-52:52;const on=k<i?1:k==i?back(p):0,pv=k==i-1?1-io(p):0,gc=th=='dark'?C.sage:C.sageD;s+=G(x(k),y(k),1,r,P(leafD(36,12),'none',TH[th].ink,2.5,'opacity=".35"'));if(on>0)s+=G(x(k),y(k),on*(k==i?1.28:1+.28*pv),r,P(leafD(36,12),k==i?C.peachD:hex(gc,C.peachD,pv)))}
 return s}
const words=(txt,p,cls='')=>{const w=txt.split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.4));return`<span class="w ${cls}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*34)}px) rotate(${f((1-q)*3)}deg)">${x}</span>`}).join(' ')};
const verseHTML=(v,p)=>{let note=false;const w=('«'+v+'»').split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.35));let c='';if(x[0]=='/'&&!note){note=true;c='nt'}else if(note){c='nt';if(x[0]=='/'){note=false}}return`<span class="w ${c}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*18)}px)">${x}</span>`}).join(' ')};
const svg=c=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">${c}</svg>`;
function scene(i,t){const s=SC[i],th=TH[s.th],a=seg(t,.05,1.1),b=seg(t,s.tB,s.tB+1.9),m=io(seg(t,s.tB,s.tB+.65));
 const L1=s.lay==1;const iy=L(1060,L1?810:570,m),is=L(1.0,.86,m),qy=L1?L(385,352,m):(m<.5?L(385,350,m*2):L(880,846,m*2-1)),qs=L1?L(1.36,1,m):(m<.5?1.36:1),qo=L1?1:(m<.5?1-seg(m,0,.3):seg(m,.7,1));
 const big=String(i+1).padStart(2,'0');
 let v=svg((s.pc!='none'?'':'')+G(505,iy,is,0,panel(i,a,b)+IL[i](a,b,t),seg(t,0,.22))+`<g opacity="${i==0?seg(t,0,.4):1}">`+vine(i,seg(t,.1,.7),s.th)+'</g>');
 v+=`<div class="num" style="left:${L(700,730,m)}px;top:${qy-22}px;color:${s.th=='dark'?C.sage:C.green};opacity:${(.9*seg(m,.7,1)).toFixed(2)}">${big}</div>`;
 v+=`<div class="q" style="opacity:${qo.toFixed(2)};top:${qy}px;color:${th.ink};transform:scale(${qs.toFixed(3)});${s.fs?`font-size:${s.fs}px;width:665px;`:""}">${words('«'+s.q+'»',seg(t,.1,.75))}</div>`;
 const cp=back(seg(t,s.tV-.1,s.tV+.5)),vp=seg(t,s.tV+.05,s.tV+.85),kp=seg(t,s.tK,s.tK+.6);
 v+=`<div class="col"><div class="card" style="opacity:${seg(t,s.tV-.1,s.tV+.2)};clip-path:inset(0 ${f((1-cl(cp))*100)}% 0 0 round 34px);background:${th.card}"><div class="v">${verseHTML(s.v,vp)}</div><div class="src" style="opacity:${seg(vp,.7,1)}"><b>${s.s}</b>${s.x?'<i>үзінді</i>':''}</div></div>`;
 v+=`<div class="tip" style="color:${th.ink}"><svg width="66" height="66" viewBox="-33 -33 66 66">${O(0,0,33*back(seg(kp,0,.4)),C.peachD)}${G(-13,12,back(seg(kp,.2,.6)),-45,P(leafD(38,13),C.paper))}</svg><div>${words(s.k,kp)}</div></div></div>`;
 return{bg:th.bg,h:v}}
// ---------- 12 терезе (бастапқы / соңғы)
function windows(op,cx,cy,sc,t,qm=1){let s='';for(let k=0;k<12;k++){const c=k%4,r=Math.floor(k/4),o=io(cl(op(k))),ar=lin(archP(176,206)),col=[C.sage,C.peach,C.lilac,C.sageL,C.peach,C.sageL,C.green2,C.lilac,C.sage,C.peachL,C.lilac,C.peach][k];
 let g=P(lin(archP(196,226)),C.green)+clip(ar,`<rect x="-100" y="-110" width="200" height="220" fill="${col}"/>`+(o>0?G(0,14,[.235,.2,.235,.235,.235,.235,.235,.185,.165,.185,.225,.235][k]*back(o),0,IL[k](1,1,t)):''));
 [-1,1].forEach(z=>{const w=1-o*.86;g+=clip(ar,`<g transform="translate(${z*88} 0) scale(${w.toFixed(3)} 1)"><rect x="${z>0?-88:0}" y="-110" width="88" height="220" fill="${C.sageD}"/><rect x="${z>0?-74:14}" y="-30" width="60" height="118" rx="6" fill="none" stroke="${C.sage}" stroke-width="4"/><path d="M${z>0?-88:88},-110V110" stroke="${C.green}" stroke-width="4"/></g>`)});
 if(qm&&o<.5)g+=`<text y="30" text-anchor="middle" font-family="Lora" font-weight="700" font-size="104" fill="${C.cream}" opacity="${1-o*2}">?</text>`;
 s+=G((c-1.5)*214,(r-1)*246,back(cl(op(k,1))),0,g)}return G(cx,cy,sc,0,s)}
const TITLE=['Сен уайымдап жүрген,','бірақ Алла жауабын','әлдеқашан берген'];
function titleH(p,top,size=66){const n=back(seg(p,.6,1));return`<div class="ti" style="top:${top}px;font-size:${size}px">${TITLE.map((l,i)=>`<div class="${i==0?'':'it'}">${words(l,seg(p,i*.2,i*.2+.4))}</div>`).join('')}<div class="tw" style="opacity:${seg(p,.6,.75)};transform:scale(${n.toFixed(3)})"><b>12</b> нәрсе</div></div>`}
function intro(t){const z=io(seg(t,INTRO-.7,INTRO));let s=svg(windows((k,b)=>b?seg(t,k*.03,.45+k*.03):seg(t,1.3+k*.1,1.9+k*.1),505,1150,.92,t));
 return{bg:C.cream,h:`<div style="position:absolute;inset:0;transform-origin:211px 924px;transform:scale(${L(1,9,z*z)})">${s}</div>`+`<div style="opacity:${1-seg(z,0,.3)}">${titleH(seg(t,.05,1.1),300)}</div>`}}
function outro(t){const m=io(seg(t,3,3.9)),lines=['Әрекет ет.','Дұға жаса.','Аллаға тәуекел ет'];
 const bm=(()=>{const A=archP(560,760);const Bk=A.map(([x,y])=>{let yy=y>=379?380-(1-Math.abs(x)/280)*130:y;const hw=280;if(y<-60){return[x,y]}return[x,yy]});return mix(A,Bk,seg(m,.4,1))})();
 let s='';if(m<1)s+=G(0,0,1,0,windows((k,b)=>b?seg(t,.05+k*.03,.6+k*.03):1,505,L(1150,900,m),L(.92,.25,m),t,0),1-seg(m,.5,.9));
 if(m>0)s+=G(505,890,back(seg(m,.35,1)),0,P(lin(bm),C.peachD)+G(0,-40,.62,0,(()=>{let g='';for(let i=0;i<12;i++){const q=st(seg(t,3.5,4.6),i,12,.4),an=i*30-90;g+=leaf(Math.cos(an*pi/180)*120,Math.sin(an*pi/180)*120,an,118,36,i%2?C.paper:C.peachL,q,C.peachD)}return g})()));
 let h=svg(s);h+=`<div class="ti" style="top:345px;font-size:92px;opacity:${1-seg(m,0,.4)}">${lines.map((l,i)=>`<div class="${i==2?'it':''}" style="font-size:${i==2?84:92}px;white-space:nowrap">${words((i==0?'«':'')+l+(i==2?'»':''),seg(t,.2+i*.55,.7+i*.55))}</div>`).join('')}</div>`;
 h+=`<div class="ti" style="top:1300px;font-size:54px;text-align:center">${m>.4?words('«Уайымдаған сәттеріңде қайта көру үшін сақтап қой»',seg(t,3.6,4.4)):''}</div>`;
 return{bg:m>.5?C.sageL:C.cream,h}}
// ---------- ауысулар: келесі кадрдың түсі нақты пішінмен ашылады
function trans(type,p,col){const q=io(p);const full=(d,x,y,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P(d,col)}</g>`;
 switch(type){case'grain':{let s='';for(let i=0;i<40;i++)s+=E(rnd(i)*1080,rnd(i+9)*1920,q*260,q*150,col,`transform="rotate(${rnd(i)*180} ${rnd(i)*1080} ${rnd(i+9)*1920})"`);return s}
 case'ring':return O(505,570,q*1650,col);case'ripple':return O(505,810,q*1600,col)+O(505,810,q*1600+60,'none',`stroke="${col}" stroke-width="22" opacity=".6"`);case'lens':return O(522,800,q*1600,col,`stroke="${C.green}" stroke-width="26"`);
 case'up':return P(`M-20,${f(L(1960,-200,q))}Q540,${f(L(1960,-200,q)-260*Math.sin(p*pi))} 1100,${f(L(1960,-200,q))}V2000H-20Z`,col);
 case'wave':return P(`M-20,${f(L(1980,-120,q))}q140,-90 280,0t280,0t280,0t280,0V2100H-20Z`,col);
 case'leaf':return full(leafD(400,150),-200+0,1960,L(0,9,q),-60);
 case'star':return full('M0,-24Q4,-4 24,0Q4,4 0,24Q-4,4 -24,0Q-4,-4 0,-24Z',505,560,q*220,q*45);
 case'petal':{let s='';for(let j=0;j<8;j++)s+=full('M0,0C-26,-30 -22,-74 0,-92C22,-74 26,-30 0,0Z',505,430,q*24,j*45);return s}
 case'split':return P(`M${f(540-q*640)},-10H${f(540+q*640)}L${f(540+q*700)},640L${f(540+q*620)},1280L${f(540+q*660)},1930H${f(540-q*620)}L${f(540-q*700)},1280L${f(540-q*620)},640Z`,col);
 case'tilt':return full('M-2400,0H2400V3000H-2400Z',540,L(2300,-700,q),1,-17*(1-q));
 case'arch':return full(lin(archP(520,540)),505,570,q*8)}return''}
let grain='';
function frame(k,t){uid=0;let r,tr='',at=k!='cover'&&k>0&&k<13?SC[k-1].th:'cream',ao=1;if(k=='cover')r={bg:C.cream,h:svg(windows((i,b)=>1,540,1185,.92,1,0))+titleH(1,330,72)};
 else if(k==0){r=intro(t);ao=t<1?seg(t,.2,.6):1-seg(t,INTRO-.8,INTRO-.6);if(t>INTRO-.45)tr=svg(G(211,924,16*io((t-INTRO+.45)/.42),0,P(lin(archP(176,206)),C.cream)))}else if(k==13)r=outro(t);else{const s=SC[k-1];r=scene(k-1,t);if(t>s.tE){const nx=k<12?TH[SC[k].th].bg:C.cream;const p=(t-s.tE)/(s.dur-s.tE),hf=p>.45&&k<12?SC[k].th:s.th;at=p>.45?(k<12?SC[k].th:'cream'):s.th;tr=svg(trans(s.tr,p,nx)+`<g opacity="${k==12?1-seg(p,0,.6):1}">`+vine(k-1,1,hf)+'</g>')}}
 const F=document.getElementById('f');F.style.background=r.bg;F.innerHTML=r.h+tr+`<div class="at" style="${k=='cover'?'width:1080px;top:1570px;':''}color:${TH[at].sub};opacity:${k==1?seg(t,0,.4):ao}">@nurlanqyzy_nesibeli</div>`+'<div class="gr"></div>'+(window.SAFE?'<div class="safe"></div>':'')}

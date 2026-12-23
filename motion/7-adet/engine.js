const C={cream:'#F7EFE1',paper:'#FFFBF3',beige:'#E6D6BC',beigeD:'#CDB693',beigeL:'#F0E5D2',gold:'#C99F45',goldL:'#E6C87E',goldP:'#F2E2B6',goldD:'#8A651B',green:'#1F4438',green2:'#2D5A4A',green3:'#4F7A66',ink:'#1B352C'};
const TH={cream:{bg:C.cream,ink:C.ink,card:C.paper,sub:'#5E7168',num:C.goldD,off:'#B9A987'},beige:{bg:'#E9DBC4',ink:C.ink,card:C.paper,sub:'#5B6256',num:C.goldD,off:'#B39F7A'},dark:{bg:C.green,ink:'#FBF3E6',card:'#FBF3E6',sub:'#C6CFBB',num:C.goldL,off:'#6E8C7C'}};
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
const NP=96;
const polar=fn=>[...Array(NP)].map((_,i)=>{const a=i/NP*2*pi-pi/2,r=fn(a);return[Math.cos(a)*r[0],Math.sin(a)*r[1]]});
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

const STAR='M0,-24Q4,-4 24,0Q4,4 0,24Q-4,4 -24,0Q-4,-4 0,-24Z';
const star8=(R,c)=>`<rect x="${-R}" y="${-R}" width="${2*R}" height="${2*R}" rx="${R*.08}" fill="${c}"/><rect x="${-R}" y="${-R}" width="${2*R}" height="${2*R}" rx="${R*.08}" fill="${c}" transform="rotate(45)"/>`;
const star5=(R)=>{const p=[];for(let i=0;i<10;i++){const a=i*pi/5-pi/2,r=i%2?R*.5:R;p.push([Math.cos(a)*r,Math.sin(a)*r])}return lin(p)};
const glow=(x,y,r,o=1,c=C.goldL)=>{const i='g'+(uid++);return`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${(.55*o).toFixed(3)}"/><stop offset=".45" stop-color="${c}" stop-opacity="${(.2*o).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0,r))}" fill="url(#${i})"/>`};
const cres=(x,y,R,k,c,rot=-28)=>{ // k: 0 жіңішке → 1 толық орақ ай
 const i='k'+(uid++),d=L(.1,.46,k)*R,rr=L(.985,.84,k)*R;return R<=0?'':G(x,y,1,rot,`<mask id="${i}"><rect x="${-R*1.2}" y="${-R*1.2}" width="${R*2.4}" height="${R*2.4}" fill="#fff"/><circle cx="${f(d)}" cy="0" r="${f(rr)}" fill="#000"/></mask><circle r="${f(R)}" fill="${c}" mask="url(#${i})"/>`)};
const RR=(x,y,w,h,r,c,e='')=>w<=0||h<=0?'':`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" ${e}/>`;
const rrP=(w,h,r)=>{const o=[];for(let i=0;i<NP;i++){const a=i/NP*2*pi-pi/2,c=Math.cos(a),s=Math.sin(a),n=7;const q=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n);o.push([c*q*w/2,s*q*h/2])}return o};
const twk=(n,sd,x0,x1,y0,y1,p,t,cols,no)=>{let s='';for(let i=0;i<n;i++){const X=L(x0,x1,rnd(i+sd)),Y=L(y0,y1,rnd(i*3+sd+5));if(no&&no.some(q=>X>q[0]&&X<q[1]&&Y>q[2]&&Y<q[3]))continue;const k=back(st(p,i,n,.4));if(k>0)s+=G(L(x0,x1,rnd(i+sd)),L(y0,y1,rnd(i*3+sd+5)),k*(.22+rnd(i+sd*2)*.5)*(1+.18*Math.sin(t*2.6+i*1.7)),0,P(STAR,cols[i%cols.length]))}return s};
const clockF=(r,h,m,lit,q)=>{let g=O(0,0,r,C.green)+O(0,0,r*.89,C.paper);for(let i=0;i<12;i++){const a=i*30;g+=G(0,0,1,a,RR(-2.5,-r*.8,5,r*(i%3?.06:.12),2,C.green3))}
 for(let i=0;i<5;i++){const a=(-160+i*80)*pi/180,o=lit(i);g+=G(Math.sin(a)*r*.6,-Math.cos(a)*r*.6,.42+.35*back(o),0,P(STAR,o>0?C.gold:C.beigeD))}
 return g+G(0,0,1,h,RR(-6,-r*.42,12,r*.48,6,C.green))+G(0,0,1,m,RR(-4,-r*.66,8,r*.74,4,C.goldD))+O(0,0,r*.07,C.gold)};
const hand1='<g>'+P('M6,214C-10,176 -8,150 6,116C22,76 58,50 84,6C94,-12 118,-4 114,18C112,34 104,46 98,58C116,30 130,2 146,-28C156,-46 180,-36 174,-14C168,8 156,30 146,52C160,30 172,10 184,-8C196,-24 218,-12 210,8C200,34 186,56 174,78C184,66 192,54 202,46C216,36 232,50 222,66C200,106 172,152 134,180C112,196 100,206 96,240L20,240Z','#E3C29C')+P('M98,58Q84,82 66,96M146,52Q128,86 104,108M174,78Q154,104 130,124','none','#BF9566',5)+P('M20,238H98V300H20Z',C.green2)+P('M14,238H104','none',C.goldL,9)+'</g>';
// ---------- 7 иллюстрация: a — құралу, b — мағыналық өзгеріс, t — секунд
const IL=[
function(a,b,t){let s='';const q=back(seg(a,0,.6)),u=io(seg(b,.12,.85));
 s+=twk(9,3,-390,390,-250,-120,a,t,[C.gold,C.goldL,C.paper]);
 const lit=i=>seg(b,.08+i*.15,.2+i*.15);
 s+=G(-205,-5,q,0,clockF(168,L(-60,-60+30*(a*3),1)*1+io(b)*320,-200+a*380+io(b)*1440,lit));
 for(let i=0;i<5;i++){const r=lit(i),an=(-160+i*80)*pi/180;if(r>0&&r<1)s+=O(-205+Math.sin(an)*101,-5-Math.cos(an)*101,12+r*34,'none',`stroke="${C.gold}" stroke-width="4" opacity="${f(1-r)}"`)}
 // жайнамаз: жоғарыдан төмен жайылады
 const W=250,H=440,y0=-215,x0=75,hh=L(46,H,u),ro=out(seg(a,.35,.9));
 let g=RR(x0,y0,W,H,10,C.green2)+RR(x0+14,y0+14,W-28,H-28,6,'none',`stroke="${C.goldL}" stroke-width="5"`)+RR(x0+30,y0+30,W-60,H-60,4,C.green3);
 g+=G(x0+W/2,y0+225,1,0,P(lin(archP(150,310)),C.beigeL)+P(lin(archP(120,270)),C.green)+P('M0,-134V-96','none',C.goldL,4)+G(0,-72,.62,0,star8(30,C.goldL)+star8(17,C.green)));
 for(let i=0;i<6;i++)g+=G(x0+45+i*32,y0+408,.5,0,P(STAR,C.goldL));
 g+=G(x0+W/2,y0+340,.9,0,P('M-62,0Q0,-26 62,0Q0,26 -62,0Z',C.goldL)+P('M-36,0Q0,-14 36,0Q0,14 -36,0Z',C.green2));
 let r='';for(let i=0;i<17;i++)r+=P(`M${x0+7+i*14.7},${y0}v-15`,'none',C.goldL,4);
 if(ro>0){const bot=y0+hh,R=L(30,0,seg(u,.55,1))+(u<1?6:0);
  s+=`<g opacity="${ro}">`+r+clip(`M${x0-4},${y0-2}h${W+8}V${f(bot)}h${-W-8}Z`,g)+(u<1?E(x0+W/2,bot+R*.9,W/2+4,9,C.green,'opacity=".18"')+RR(x0-7,bot-R,W+14,R*2,R,C.green)+RR(x0-7,bot-R*.45,W+14,R*.35,3,C.goldL,'opacity=".85"'):'')+`<g opacity="${seg(u,.9,1)}">${G(0,0,1,0,[...Array(17)].map((_,i)=>P(`M${x0+7+i*14.7},${y0+H}v15`,'none',C.goldL,4)).join(''))}</g></g>`}
 return s},
function(a,b,t){let s='';const u=io(seg(b,0,.55)),q=back(seg(a,.2,.8));
 s+=glow(0,-20,L(150,400,u),out(a)*L(.4,1,u));
 for(let i=0;i<14;i++){const k=((t*.16+i/14)%1);s+=G(Math.sin(i*2.4)*L(40,260,k),L(20,-250,k),(.25+rnd(i)*.4)*Math.sin(k*pi)*u,t*20+i*30,P(STAR,i%3?C.goldL:C.paper))}
 // рехал
 const re=out(seg(a,0,.5));s+=G(0,0,1,0,draw('M-190,212L150,70',C.beigeD,26,re)+draw('M190,212L-150,70',C.beige,26,re)+G(0,137,back(seg(a,.3,.6)),0,O(0,0,15,C.gold)));
 // кітап
 const cx=L(-92,0,u);let g='';
 const cover=(z)=>P(`M0,-128Q${z*95},-158 ${z*200},-138V96Q${z*95},76 0,108Z`,C.green3);
 const pageS=(z,k,c)=>P(`M0,${-122+k*3}Q${z*92},${-154+k*3} ${z*(188-k*3)},${-132+k*3}V${84}Q${z*92},64 0,96Z`,c);
 const lines=(z,o)=>[...Array(6)].map((_,i)=>P(`M${z*24},${-92+i*28}Q${z*92},${-116+i*28} ${z*(i==5?110:164)},${-102+i*28}`,'none',C.beigeD,6,`opacity="${o}"`)).join('');
 const orn=G(98,-24,1,0,`<g transform="skewY(-3)">`+RR(-78,-96,156,192,6,'none',`stroke="${C.goldL}" stroke-width="5"`)+G(0,0,1,0,star8(38,C.goldL)+star8(24,C.green3)+star8(11,C.goldL))+'</g>');
 g+=cover(1)+pageS(1,1,C.beige)+pageS(1,0,C.paper)+lines(1,.9);
 const sx=Math.cos(pi*u); // мұқаба оңнан солға ашылады
 if(u>=.5)g+=`<g transform="scale(${Math.abs(sx).toFixed(3)} 1)">`+cover(-1)+pageS(-1,1,C.beige)+pageS(-1,0,C.paper)+lines(-1,.9)+'</g>';
 if(u>.6)for(let i=0;i<3;i++){const p=io(seg(b,.5+i*.16,.95+i*.02+i*.02));const tt=i==2?io(((t*.22)%1)*1.6):p;if(tt>0&&tt<1){const c=Math.cos(pi*tt),z=c>0?1:-1,m=Math.max(.02,Math.abs(c)),lf=Math.sin(pi*tt)*26;g+=`<g transform="translate(0 ${f(-lf*.3)}) scale(${m.toFixed(3)} 1) skewY(${f(-z*lf*.45)})">`+pageS(z,0,hex(C.paper,C.beige,Math.sin(pi*tt)*.7))+lines(z,.6)+'</g>'}}
 if(u<.5)g+=`<g transform="scale(${Math.abs(sx).toFixed(3)} 1)">`+cover(1)+orn+'</g>';
 g+=P('M0,-124V104','none',C.beigeD,4,`opacity="${u}"`);
 s+=G(cx,L(120,4,q),q*L(.92,1.12,u),0,g);
 return s},
function(a,b,t){let s='';const u=io(seg(b,.12,.7)),D=['Дс','Сс','Ср','Бс','Жм','Сб','Жс'];
 // аспан: күн батып, орақ ай туады
 const sky=hex(C.goldP,C.green2,io(seg(b,.2,.85)));let g=`<rect x="-440" y="-300" width="880" height="620" fill="${sky}"/>`;
 g+=glow(0,L(-20,150,u),300,.9*(1-u*.5))+O(0,L(-30,215,u),L(74,96,u),C.gold);
 g+=twk(14,11,-330,330,-85,50,seg(b,.55,1),t,[C.goldL,C.paper]);
 g+=G(255,-30,back(seg(b,.65,.95)),0,cres(0,0,46,1,C.goldL));
 g+=P('M-440,90Q-240,30 -20,84T440,60V320H-440Z',hex(C.beigeD,C.green3,u))+P('M-440,130Q-160,92 90,134T440,120V320H-440Z',C.green);
 s+=clip(lin(archP(L(700,780,io(b)),540)),g);
 const lift=io(seg(b,0,.45));
 D.forEach((d,i)=>{const p=back(st(a,i,7,.5)),on=i==0||i==3,m=on?out(seg(a,i?.8:.68,i?1:.88)):0;const x=(i-3)*104;
  let c=RR(-46,-58,92,116,16,C.green,'opacity=".14" transform="translate(0 7)"')+RR(-46,-58,92,116,16,C.paper)+P('M-46,-26V-42a16,16 0 0,1 16,-16H30a16,16 0 0,1 16,16V-26Z',on&&m>0?C.gold:C.green3)+`<text y="26" text-anchor="middle" font-family="Onest" font-weight="700" font-size="36" fill="${C.ink}">${d}</text>`;
  if(on)c+=draw('M-34,14C-40,-22 34,-28 38,8C42,46 -26,54 -36,22C-40,6 -20,-14 6,-16',C.gold,6,m);
  const y=L(20,-150,lift);s+=G(x*L(1,.8,lift),y+(on?Math.sin(lift*pi)*-18:0),p*L(1,on?.95:.7,lift),0,c,on?1:L(1,.55,lift))});
 // құрма мен су
 const e1=back(seg(b,.45,.8)),e2=back(seg(b,.55,.9));
 let pl=E(0,46,168,24,C.beigeD)+E(0,38,168,22,C.paper)+E(0,37,120,13,C.beige);
 [[-78,12,-14],[-26,16,8],[30,14,-8],[82,14,12],[-50,-16,4],[4,-18,-10],[56,-15,8],[-22,-44,-6],[30,-44,10]].forEach((d,i)=>{const k=back(st(seg(b,.55,.95),i,9,.4));pl+=G(d[0],L(-150,d[1],out(st(seg(b,.55,.95),i,9,.4))),k,d[2],E(0,0,33,19,i%2?'#6E4A25':'#825A30')+P('M-18,-7Q0,-13 16,-7','none',C.goldL,4,'opacity=".8"')+P('M30,0l7,-3','none',C.goldD,5))});
 s+=G(-80,176,e1,0,pl);
 const wl=io(seg(b,.7,1));s+=G(180,150,e2,0,P('M-52,-92H52L42,72Q0,82 -42,72Z',C.paper,'none',0,'opacity=".55"')+clip('M-46,-88H46L37,66Q0,74 -37,66Z',P(`M-60,${f(L(80,-52,wl))}q30,${f(Math.sin(t*4)*6)} 60,0t60,0V90H-60Z`,'#BFD6C8'))+P('M-52,-92H52L42,72Q0,82 -42,72Z','none',C.paper,6)+P('M-32,-60L-26,36','none',C.paper,6,'opacity=".9"'));
 return s},
function(a,b,t){let s='';const gr=io(seg(b,.12,.75));
 s+=twk(8,21,-340,340,-250,-150,a,t,[C.goldL,C.paper]);
 s+=glow(0,-60,L(0,300,gr),gr*.9);
 s+=P('M-360,214Q-180,150 0,176T360,196Q340,262 0,264T-360,214Z',C.green,'none',0,`transform="translate(0 ${f(L(60,0,out(a)))})" opacity="${out(seg(a,0,.4))}"`)+P('M-300,226Q-100,196 60,214','none',C.green2,8,`opacity="${out(a)}"`);
 // алақан дәнді тастайды да, кетеді
 const hi=back(seg(a,.15,.75)),ho=io(seg(b,.1,.45));if(ho<1)s+=G(L(420,168,hi)+ho*330,L(-250,-150,hi)-ho*90,.8,L(-100,-112,seg(a,.6,1)),`<g transform="translate(-105 -90)">${hand1}</g>`,1-seg(ho,.6,1));
 const fd=seg(a,.72,1),fy=L(-100,176,fd*fd);if(fd>0&&gr<.3)s+=G(4,b>0?L(176,196,seg(b,0,.12)):fy,1.25*(1-seg(b,.1,.2)),40+fd*200,E(0,0,16,9,C.gold)+P('M-10,0H10','none',C.goldD,3));
 if(b>0&&b<.2)s+=E(4,180,b*400,b*70,'none',`stroke="${C.goldL}" stroke-width="5" opacity="${1-b*5}"`);
 // бір сабақ — жеті масақ
 if(gr>0){s+=draw('M0,184C-6,110 6,60 0,-40',C.green3,13,seg(gr,0,.5));
  [[-3,-292,-28],[-2,-205,-108],[-1,-108,-160],[0,0,-190],[1,108,-160],[2,205,-108],[3,292,-28]].forEach((m,i)=>{const p=io(seg(gr,.28+Math.abs(m[0])*.06,.72+Math.abs(m[0])*.05)),x=m[1],y=m[2]+20;if(p<=0)return;const y0=70-Math.abs(m[0])*-12;
   s+=draw(`M0,${y0+20}C${x*.25},${y0-60} ${x*.85},${y+110} ${x},${y+34}`,C.green3,8,p);const r=m[0]*9+Math.sin(t*1.4+i)*2.2;
   let e='';for(let j=0;j<5;j++){const k=back(st(seg(b,.45+Math.abs(m[0])*.05,.9+Math.abs(m[0])*.03),j,6,.4)),yy=26-j*21;[-1,1].forEach(z=>e+=G(z*3,yy,k,z>0?-50:-130,E(17,0,19,9,j%2?C.gold:C.goldL)))+0;}
   const kt=back(seg(b,.8,1));e+=G(0,-76,kt,-90,E(12,0,18,8,C.gold))+[-1,0,1].map(z=>draw(`M${z*8},-84L${z*20},-126`,C.goldL,3,kt)).join('');s+=G(x,y+8,1.02,r,e)});
  s+=leaf(0,150,-28,92,18,C.green3,seg(gr,.3,.6))+leaf(0,130,-155,84,17,C.green2,seg(gr,.38,.68))}
 return s},
function(a,b,t){let s='';const u=io(seg(b,.28,.72)),q=back(seg(a,0,.5));
 s+=glow(0,0,L(170,390,u),out(a)*L(.35,.9,u));
 s+=twk(12,31,-380,380,-250,200,seg(b,.6,1),t,[C.goldL,C.paper,C.gold]);
 // телефон пішіні ашық кітапқа айналады
 const ph=rrP(236,440),bk=(()=>{const o=[];for(let i=0;i<NP;i++){const an=i/NP*2*pi-pi/2,c=Math.cos(an),sn=Math.sin(an);let k=1/Math.max(Math.abs(c)/250,Math.abs(sn)/125);let x=c*k,y=sn*k;y+=-26*Math.sin(Math.min(1,Math.abs(x)/250)*pi)+(Math.abs(x)<14?14:0);o.push([x,y+95])}return o})();
 const sh=mix(ph,bk,u),wob=b<=.25?Math.sin(t*34)*1.6*(1-seg(b,0,.2))*seg(a,.6,.8):0;
 let g=P(lin(sh.map(p=>[p[0]*1.06,p[1]*(u>.5?1:1.03)+u*9])),hex('#0F2A22',C.gold,u))+P(lin(sh),hex(C.beigeL,C.paper,u));
 g+=`<g opacity="${f(1-seg(b,.2,.4))}">`+RR(-34,-206,68,13,7,C.green)+[...Array(12)].map((_,i)=>RR(-88+i%3*62,-150+Math.floor(i/3)*66,52,52,14,[C.green3,C.gold,C.beigeD,C.goldL,C.green2][i%5])).join('')+'</g>';
 if(u>.6){const o=seg(u,.6,1);g+=P('M0,-16V214','none',C.beigeD,5,`opacity="${o}"`);for(let i=0;i<5;i++)[-1,1].forEach(z=>g+=draw(`M${z*26},${28+i*30}Q${z*110},${-2+i*30} ${z*(i==4?160:216)},${22+i*30}`,C.beigeD,6,st(seg(b,.68,.95),i,5,.5)))}
 s+=G(wob,0,q,wob*.4,g);
 // хабарламалар шығып, кейін шаң болып тарайды
 [[-265,-170,0],[250,-185,1],[-300,-40,2],[285,-45,0],[-255,95,1],[262,100,2]].forEach((n,i)=>{const p=back(st(seg(a,.35,1),i,6,.4)),d=io(st(seg(b,0,.4),i,6,.5));const by=Math.sin(t*2+i)*5;
  if(d<1){let c=RR(-88,-36,176,72,24,C.paper)+O(-54,0,20,[C.gold,C.green3,C.beigeD][n[2]])+RR(-22,-16,86,11,5,C.beigeD)+RR(-22,6,56,11,5,C.beige);c+=O(80,-32,17,'#B4532F')+P('M80,-40v10M80,-24v.5','none',C.paper,5);s+=G(n[0]*(1-d*.15),n[1]+by-d*30,p*(1-d*.75),(i%2?1:-1)*(3+d*24),c,1-seg(d,.35,1))}
  if(d>0&&d<1)for(let j=0;j<7;j++){const an=j*.9+i;s+=O(n[0]+Math.cos(an)*d*90,n[1]+Math.sin(an)*d*70-d*40,(1-d)*8,j%2?C.goldL:C.paper)}});
 const c=back(seg(b,.6,.95));if(c>0)s+=G(0,-135,c*.72,0,clockF(140,300+t*6,-60+t*70,()=>0));
 return s},
function(a,b,t){let s='';const u=io(b);
 s+=twk(8,41,-380,380,-240,230,seg(b,.6,1),t,[C.gold,C.paper]);
 const B=[[-225,-105,1.12,1],[95,-150,1.02,-1],[300,-10,.88,-1],[-40,70,1.18,1],[-300,125,.8,1],[215,165,.86,-1]];
 B.forEach((m,i)=>{const p=back(st(a,i,6,.45)),k=st(seg(b,0,.95),i,6,.5),mo=io(seg(k,.12,.7));
  if(mo>.4)s+=leaf(m[0]+10,m[1]+20,36+i*14,88*m[2],20,C.green3,seg(k,.55,1))+leaf(m[0]-10,m[1]+20,150-i*9,80*m[2],18,C.green2,seg(k,.6,1));
  const bb=rrP(216,128).map(([x,y])=>{if(y>50&&Math.abs(x-m[3]*-46)<26)return[x-m[3]*18,y+42*(1-Math.abs(x+m[3]*46)/26)];return[x,y]}),fl=scal(6,84,84,.24);
  const jit=(k>0&&k<.14)?Math.sin(t*70)*5:Math.sin(t*2+i)*2;const n=[C.gold,C.paper,C.goldL,C.gold,C.paper,C.goldL][i];
  let g=P(poly(mix(bb,fl,mo)),hex(C.green,n,mo));const z=1-seg(k,.05,.35);
  // мағынасыз, өткір сызықтар — жағымсыз сөз
  if(z>0)g+=`<g opacity="${z}">`+draw('M-74,-18L-56,10L-40,-24L-22,12L-6,-20L12,10L28,-22L46,10L66,-16',i%2?C.goldL:'#D08A5E',8,seg(p,.4,1))+draw('M-50,34H34',C.green3,8,seg(p,.5,1))+'</g>';
  if(mo>.45){const o=back(seg(k,.55,1));for(let j=0;j<6;j++)g+=G(0,0,o,j*60+30,E(0,-34,9,24,i%3==1?C.beige:C.goldP,'opacity=".85"'));g+=O(0,0,19*o,i%3==1?C.gold:C.green)}
  s+=G(m[0]+jit,m[1],p*m[2],mo*30+Math.sin(t+i)*3*mo,g);
  const sp=seg(k,.1,.8);if(sp>0&&sp<1)for(let j=0;j<9;j++){const an=j*.7+i;s+=G(m[0]+Math.cos(an)*(70+sp*95),m[1]+Math.sin(an)*(50+sp*85)+sp*sp*30,(1-sp)*.9,j*40+sp*260,P('M-13,-8L12,-10L4,13Z',C.green))}});
 return s},
function(a,b,t){let s='';const u=io(b),n=33;
 s+=glow(0,-20,L(120,430,u),out(a)*L(.25,1.1,u)*(1+.06*Math.sin(t*2)));
 for(let i=0;i<4;i++){const k=((t*.24+i/4)%1);s+=O(0,-30,120+k*270,'none',`stroke="${C.goldL}" stroke-width="3" opacity="${f(u*.42*(1-k))}"`)}
 s+=twk(18,51,-380,380,-250,230,seg(b,.25,1),t,[C.goldL,C.paper,C.gold]);
 s+=G(0,-30,back(seg(b,.2,.7)),t*4,star8(56,C.green3)+star8(38,C.goldL)+star8(23,C.green)+star8(10,C.goldL));
 const pt=v=>{const an=(v-.25)*2*pi+pi;const x=Math.cos(an)*210,y=Math.sin(an)*165;return[x*(1+.05*Math.sin(an*2)),y-35]};// түйін астында (v=0)
 const lp=[...Array(NP)].map((_,i)=>{const p=pt(i/NP);return p});s+=draw(poly(lp),C.beigeD,4,out(seg(a,0,.5)));
 const mv=(t*.16)*(b>0?1:.35);
 for(let i=0;i<n;i++){const p=back(st(a,i,n,.25));if(p<=0)continue;const v=((i+.5)/n+mv/ n*6)%1,q=pt(v),near=Math.max(0,1-Math.abs(v-.5)*7),big=i%11==0,lt=u*(.5+.5*Math.sin(t*2.4-i*.55));
  s+=G(q[0],q[1],p*(1+near*.2*u),0,O(0,0,big?21:17,hex(big?C.gold:C.beigeD,C.goldL,lt*.9))+O(-5,-6,5,C.paper,'opacity=".85"'))}
 const sw=Math.sin(t*1.6)*4,e=back(seg(a,.6,1));const k0=pt(0);s+=G(k0[0],k0[1]+8,e,sw,RR(-11,0,22,46,10,C.gold)+O(0,56,14,C.goldL)+[...Array(7)].map((_,i)=>P(`M${(i-3)*3},68Q${(i-3)*6},100 ${(i-3)*8},128`,'none',i%2?C.gold:C.goldL,5)).join(''));
 return s}
];
const PC=[C.beige,null,null,C.beige,C.green2,C.beigeL,C.green2];
function panel(i,a,b){if(!PC[i])return'';const F=[[archP(700,540),archP(820,540)],0,0,[archP(620,540),blob(2,410,265,.06)],[blob(3,390,255),archP(800,560)],[blob(1,410,255),scal(12,410,268,.035)],[archP(660,560),scal(8,410,275,.04)]][i];return G(0,0,back(seg(a,0,.6)),0,P(lin(mix(F[0],F[1],io(seg(b,0,.7)))),PC[i]))}
// ---------- прогресс: біртіндеп жанатын жеті жұлдыз
const sx=k=>112+k*112,sy=k=>268+Math.sin(k/6*pi)*22;
function stars(i,p,th,o=1){let s='';const d=poly([...Array(13)].map((_,j)=>[sx(j/2),sy(j/2)]),0),T=TH[th];
 s+=P(d,'none',T.off,2.5,'opacity=".6" stroke-dasharray="1 9"')+draw(d,C.gold,3.5,cl((i-1+io(p))/6));
 for(let k=0;k<7;k++){const on=k<i?1:k==i?p:0,cur=k==i;if(on>0)s+=glow(sx(k),sy(k),cur?58*back(on):36,th=='dark'?1:.9,C.goldL);
  s+=G(sx(k),sy(k),1,0,P(star5(19),'none',T.off,3))+(on>0?G(sx(k),sy(k),back(on)*(cur?1.38:L(1.38,1,k==i-1?io(p):1)),(1-on)*-140,P(star5(21),th=='dark'?C.goldL:C.gold,th=='dark'?C.goldL:C.gold,4)):'')}
 return`<g opacity="${o}">${s}</g>`}
const words=(txt,p)=>{const w=txt.split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.4));return`<span class="w" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*34)}px) rotate(${f((1-q)*3)}deg)">${x}</span>`}).join(' ')};
const verseHTML=(v,p)=>{let note=false;const w=('«'+v+'»').split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.35));let c='';if(x[0]=='/'&&!note){note=true;c='nt'}else if(note){c='nt';if(x[0]=='/')note=false}return`<span class="w ${c}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*18)}px)">${x}</span>`}).join(' ')};
const svg=c=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">${c}</svg>`;
// фон: әр кадрда нәзік түнгі белгілер
const bgd=(i,t)=>{const d=SC[i].th=='dark';return`<g opacity="${d?.55:.4}">`+twk(34,60+i*7,30,1050,50,1870,1,t,d?[C.goldL,C.green3]:[C.gold,C.beigeD],[[55,965,215,1600]])+'</g>'};
function scene(i,t){const s=SC[i],th=TH[s.th],a=seg(t,0,1.15),b=seg(t,s.tB,s.tB+2.3),m=io(seg(t,s.tB,s.tB+.65)),L1=s.lay==1;
 const iy=L(1030,L1?800:570,m),is=L(1,.86,m),qy=L1?L(385,350,m):(m<.5?L(385,350,m*2):L(872,840,m*2-1)),qs=L1?L(1.36,1,m):(m<.5?1.36:1),qo=L1?1:(m<.5?1-seg(m,0,.3):seg(m,.7,1));
 let v=svg(`<g opacity="${seg(t,0,.3)}">${bgd(i,t)}</g>`+G(505,iy,is,0,panel(i,a,b)+IL[i](a,b,t),seg(t,0,.12))+stars(i,seg(t,.1,.7),s.th,i==0?seg(t,0,.35):1));
 v+=`<div class="num" style="left:730px;top:${qy-22}px;color:${th.num};opacity:${seg(m,.7,1).toFixed(2)}">${String(i+1).padStart(2,'0')}</div>`;
 v+=`<div class="q" style="opacity:${qo.toFixed(2)};top:${qy}px;color:${th.ink};transform:scale(${qs.toFixed(3)})">${words(s.q,seg(t,.02,.6))}</div>`;
 const cp=out(seg(t,s.tV-.1,s.tV+.4)),vp=seg(t,s.tV+.05,s.tV+.95),kp=seg(t,s.tK,s.tK+.7);
 v+=`<div class="col"><div class="tip" style="color:${th.ink}"><svg width="66" height="66" viewBox="-33 -33 66 66">${O(0,0,33*back(seg(kp,0,.4)),C.gold)}${G(0,1,back(seg(kp,.2,.6)),0,P(star5(15),C.paper,C.paper,3))}</svg><div>${words(s.k,kp)}</div></div>`;
 v+=`<div class="card" style="opacity:${seg(t,s.tV-.1,s.tV+.15)};clip-path:inset(0 ${f((1-cp)*100)}% 0 0 round 34px);background:${th.card}"><div class="v"${s.vs?` style="font-size:${s.vs}px"`:""}>${verseHTML(s.v,vp)}</div><div class="src" style="opacity:${seg(vp,.7,1)}"><b>${s.s}</b>${s.x?'<i>үзінді</i>':''}</div></div></div>`;
 return{bg:th.bg,h:v}}
// ---------- түнгі көрініс (бастапқы / соңғы / обложка)
const ridge=(p)=>P('M-20,1700Q160,1610 330,1668T700,1640T1100,1680V1940H-20Z',C.green2,'none',0,`transform="translate(0 ${f((1-p)*330)})"`)+`<g transform="translate(60 ${f(135+(1-p)*400)})">`+P('M620,1800V1668Q620,1656 632,1656H660Q664,1574 745,1536Q826,1574 830,1656H858Q870,1656 870,1668V1800Z','#17362C')+P('M745,1536V1506','none',C.gold,5)+cres(745,1488,15,.9,C.gold,-60)+[-1,1].map(z=>P(`M${745+z*170-17},1800V1548L${745+z*170},1508L${745+z*170+17},1548V1800Z`,'#17362C')).join('')+P('M-120,1770Q250,1700 520,1756T1100,1740V1940H-120Z','#17362C')+'</g>';
const HP=[[165,300],[295,455],[420,255],[560,395],[690,262],[815,430],[930,300]];
function intro(t){const z=seg(t,INTRO-.15,INTRO+.45);let s=glow(505,980,L(100,520,out(seg(t,.2,1.4))),.55)+`<g opacity=".7">${twk(40,5,20,1060,40,1560,seg(t,0,1.6),t,[C.goldL,C.green3,C.paper],[[60,800,290,770],[230,780,860,1600]])}</g>`+ridge(out(seg(t,.1,1)));
 // ай әлі тумаған: үзік контур, оның бойында жеті өшулі жұлдыз; біртіндеп жанады
 s+=O(505,1130,250*back(seg(t,.1,.8)),'none',`stroke="${C.green3}" stroke-width="4" stroke-dasharray="2 16" stroke-linecap="round"`)+cres(505,1130,206*back(seg(t,.3,1)),.0+.12*io(seg(t,1.4,3.6)),C.goldL);
 for(let k=0;k<7;k++){const an=(k*360/7-90+t*5)*pi/180,x=505+Math.cos(an)*250,y=1130+Math.sin(an)*250,o=seg(t,1.5+k*.2,1.9+k*.2),q=back(seg(t,.35+k*.06,.8+k*.06));if(o>0)s+=glow(x,y,90*back(o));s+=G(x,y,q,0,P(star5(30),C.green,C.green3,4))+(o>0?G(x,y,back(o)*1.15,(1-o)*-120,P(star5(31),C.goldL,C.goldL,5)):'')}
 return{bg:C.green,h:svg(s)+`<div class="ti" style="top:315px;font-size:72px;color:#FBF3E6;opacity:${1-seg(z,0,.5)}">${titleL(seg(t,.05,1.3))}</div>`}}
const titleL=p=>`<div>${words('Рамазанға дейін',seg(p,0,.35))}</div><div class="it">${words('қалыптастырып',seg(p,.2,.5))}</div><div class="it">${words('үлгеретін',seg(p,.35,.6))}</div><div class="tw" style="opacity:${seg(p,.55,.7)};transform:scale(${back(seg(p,.55,1)).toFixed(3)})"><b>7</b> әдет</div>`;
function moon(t,p,cx,cy,R){let s=glow(cx,cy,R*2.3*out(p),1.1)+[0,1].map(i=>O(cx,cy,R*(1.35+i*.32)*out(seg(p,.2,1)),'none',`stroke="${C.goldL}" stroke-width="2.5" opacity="${.3-i*.12}" stroke-dasharray="2 14" stroke-linecap="round"`)).join('');s+=cres(cx,cy,R*back(seg(p,0,.5)),io(seg(p,.15,1)),C.goldL);
 for(let k=0;k<7;k++){const an=(-78+k*26)*pi/180,q=st(seg(p,.25,1),k,7,.5),x=L(sx(k),cx+R*.1+Math.cos(an)*R*1.3,io(q)),y=L(sy(k),cy+Math.sin(an)*R*1.2,io(q))-Math.sin(q*pi)*60;s+=glow(x,y,60,1)+G(x,y,L(1,1.25,q)*(1+.07*Math.sin(t*3+k)),q*144,P(star5(21),C.goldL,C.goldL,4))}return s}
function outro(t){let s=`<g opacity=".8">${twk(60,5,20,1060,40,1500,seg(t,0,1.5),t,[C.goldL,C.green3,C.paper],[[60,960,920,1600],[250,800,370,820]])}</g>`+ridge(out(seg(t,.1,1.1)))+moon(t,seg(t,.1,2),470,590,205);
 const x=words('«Рамазанға дайындық айды күтуден емес, өзіңді өзгертуден басталады»',seg(t,.85,2.5)),y=words('«Сақтап қой. Бүгіннен баста»',seg(t,4.1,4.9));
 return{bg:C.green,h:svg(s)+`<div class="ti" style="top:955px;font-size:62px;line-height:1.2;color:#FBF3E6">${x}</div><div class="ti" style="top:1345px;font-size:53px;color:${C.goldL}">${y}</div>`}}
function cover(){let s=`<g opacity=".8">${twk(60,5,20,1060,40,1500,1,1,[C.goldL,C.green3,C.paper],[[60,880,300,830],[250,860,880,1640]])}</g>`+ridge(1)+moon(1,1,500,1130,235);return{bg:C.green,h:svg(s)+`<div class="ti" style="top:330px;font-size:80px;color:#FBF3E6">${titleL(1)}</div>`}}
// ---------- ауысулар
// PRE: келесі кадр ауысу аяқталғанша осынша секунд бұрын қозғала бастайды
const PRE=.4;let MK=false;const dc=c=>MK?'#000':c;
function trans(type,p,col){const q=io(p);switch(type){
 case'star':return G(505,1130,q*125,q*36,P(star5(24),col,col,4));
 case'rug':{const y=L(-80,2000,q);return RR(-10,-20,1100,y+20,0,col)+RR(-20,y-34,1120,68,34,dc(C.green2))+RR(-20,y-12,1120,10,4,dc(C.goldL))}
 case'page':{const x=L(1180,-260,q),k=Math.sin(p*pi)*170;return P(`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930H1100V-10Z`,col)+P(`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930L${f(x+k*.8)},1930Q${f(x-k*.1)},960 ${f(x+k*.8)},-10Z`,dc(C.beige))}
 case'sun':return O(505,L(980,960,q),q*1250,dc(C.gold))+O(505,960,io(seg(p,.25,1))*1250,col);
 case'grain':{let s=[[0,0],[1080,0],[0,1920],[1080,1920],[0,960],[1080,960]].map(c=>O(c[0],c[1],io(seg(p,.35,1))*620,col)).join('');for(let i=0;i<40;i++)s+=E(rnd(i)*1080,rnd(i+9)*1920,q*430,q*300,col,`transform="rotate(${rnd(i)*180} ${rnd(i)*1080} ${rnd(i+9)*1920})"`);return s}
 case'clock':{const an=q*2*pi-pi/2,R=1700,x=505+Math.cos(an)*R,y=800+Math.sin(an)*R;return q>=.999?RR(-10,-10,1100,1940,0,col):P(`M505,800V${800-R}A${R},${R} 0 ${q>.5?1:0},1 ${f(x)},${f(y)}Z`,col)+P(`M505,800L${f(x)},${f(y)}`,'none',dc(C.goldL),12*(1-seg(p,.7,.93)))}
 case'petal':{let s='';for(let j=0;j<8;j++)s+=G(505,570,q*46,j*45,P('M0,0C-26,-30 -22,-74 0,-92C22,-74 26,-30 0,0Z',col));return s}
 case'glow':return O(505,780,q*1500,dc(C.goldL),'opacity=".5"')+O(505,780,io(seg(p,.12,1))*1500,col)}return''}
function frame(k,t){uid=0;const N=SC.length;let r,tr='',at='dark',ao=1;
 const next=(type,p,left)=>{ // left: кадр аяғына дейінгі уақыт
  const nt=k<N?SC[k].th:'dark',u=PRE-left;let h=svg(trans(type,p,TH[nt].bg));if(u<0)return h+(k>0?svg(stars(k-1,1,p>.5?nt:SC[k-1].th)):'');
  MK=true;const m=trans(type,p,'#fff');MK=false;const nx=k<N?scene(k,u):outro(u);
  return h+(k>0?svg(stars(k-1,1,SC[k-1].th)).replace('<svg ','<svg data-o="1" '):'')+svg(`<mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">${m}</mask>`)+`<div style="position:absolute;inset:0;mask:url(#mk);-webkit-mask:url(#mk);background:${nx.bg}">${nx.h}</div>`};
 if(k=='cover')r=cover();else if(k==0){r=intro(t+.45);const z=t-INTRO+.6;ao=t>INTRO-PRE?seg(t-INTRO+PRE,.1,.35):1-seg(z,0,.2);if(z>0){tr=next('star',cl(z/.6),INTRO-t);if(t>INTRO-PRE)at=SC[0].th}}
 else if(k==N+1)r=outro(t+PRE);
 else{const s=SC[k-1];r=scene(k-1,t+PRE);at=s.th;if(t>s.tE){const p=(t-s.tE)/(s.dur-s.tE);at=p>.5?(k<N?SC[k].th:'dark'):s.th;tr=next(s.tr,p,s.dur-t)}}
 const F=document.getElementById('f');F.style.background=r.bg;F.innerHTML=r.h+tr+`<div class="at" style="${k=='cover'?'width:1080px;':''}color:${TH[at].sub};opacity:${ao}">@nurlanqyzy_nesibeli</div><div class="gr"></div>`+(window.SAFE?'<div class="safe"></div>':'')}

const C={cream:'#F7EFE1',paper:'#FFFBF3',sage:'#A9BD9D',sageD:'#6F8E6B',sageL:'#D5DFCB',peach:'#F5C6A9',peachD:'#E58F69',peachL:'#FBE3D3',lilac:'#CBBDE4',lilacD:'#9380BF',lilacL:'#E6DEF3',green:'#1F4438',green2:'#2D5A4A',green3:'#3E6E5B',ink:'#1B352C',blot:'#17302A',goldL:'#F5C6A9'};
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
const heartP=R=>[...Array(NP)].map((_,i)=>{const t=i/NP*2*pi;return[16*Math.pow(Math.sin(t),3)*R/16,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.5)*R/16]});
const blotP=(sd,r,k=.16)=>polar(a=>{const m=1+k*.75*Math.sin(3*a+sd)+k*.5*Math.sin(5*a+sd*2.1);return[r*m,r*m]});
const spikeP=(rx,ry,n=11,k=.2)=>[...Array(NP)].map((_,i)=>{const a=i/NP*2*pi-pi/2,z=((i/NP*n)%1),m=1-k+2*k*Math.abs(z-.5)*1.6;return[Math.cos(a)*rx*m,Math.sin(a)*ry*m]});
const bub=(w,h,z)=>rrP(w,h).map(([x,y])=>y>h/2-14&&Math.abs(x+z*w*.24)<w*.12?[x-z*w*.06,y+h*.32*(1-Math.abs(x+z*w*.24)/(w*.12))]:[x,y]);
const flower=(r,c,cc,o=1,n=6)=>[...Array(n)].map((_,j)=>G(0,0,back(st(o,j,n,.6)),j*360/n,P('M0,0C-26,-30 -22,-74 0,-92C22,-74 26,-30 0,0Z',c,'none',0,`transform="scale(${(r/92).toFixed(3)})"`))).join('')+O(0,0,r*.24*back(seg(o,.4,1)),cc);
const lns=(w,n,c,p=1,z=0)=>[...Array(n)].map((_,i)=>{const l=w*(i==n-1?.6:1);return draw(`M${-w/2},${(i-(n-1)/2)*24}h${l}`,c,9,st(p,i,n,.6))}).join('');
const CR='M-6,-92L18,-52L-16,-14L20,24L-8,60L8,104';
const vase=(crack,t)=>{const d='M-36,-150H36C36,-112 24,-104 24,-86C92,-58 104,10 78,70C66,100 48,112 40,122H-40C-48,112 -66,100 -78,70C-104,10 -92,-58 -24,-86C-24,-104 -36,-112 -36,-150Z';
 return P(d,C.lilacD)+clip(d,P('M-120,-20Q-60,-52 0,-20T120,-20V26Q60,-6 0,26T-120,26Z',C.peach)+P('M-120,62Q0,96 120,62','none',C.peachL,8)+[-60,-20,20,60].map(x=>O(x,46,7,C.cream)).join('')+P('M-70,-40Q-84,10 -62,66','none',C.lilacL,10,'opacity=".6"'))+P('M-40,-150H40','none',C.green,12)+(crack>0?draw('M52,-66L22,-34L46,-2L8,34L26,66L-4,110',C.blot,9,crack)+draw('M46,-2L82,10',C.blot,6,seg(crack,.4,.8))+draw('M8,34L-34,40',C.blot,6,seg(crack,.6,1)):'')};
// ---------- 7 иллюстрация: a — құралу, b — мағыналық өзгеріс, t — секунд
const IL=[
// 01 чат: көпіршіктер көбейеді → қара дақ
function(a,b,t){let s='';const q=back(seg(a,0,.5)),u=io(seg(b,.45,1));
 s+=G(0,0,q,0,RR(-142,-262,284,524,40,C.green)+RR(-126,-246,252,492,28,C.paper)+RR(-34,-236,68,14,7,C.green)+O(-86,-196,22,C.lilacD)+RR(-52,-206,112,20,10,C.sageL)+P('M-126,-160H126','none',C.sageL,4));
 const M=[[-40,-112,150,58,1,0],[46,-36,140,58,-1,1],[-36,42,160,58,1,2],[40,122,150,58,-1,0],[-34,198,150,54,1,1],[-268,-178,170,72,1,2],[270,-140,170,72,-1,0],[-290,-26,180,76,1,1],[284,22,180,76,-1,2],[-262,126,160,70,1,0],[258,172,150,66,-1,1]];
 M.forEach((m,i)=>{const p=i<3?back(st(seg(a,.35,1),i,3,.5)):back(st(seg(b,0,.5),i-3,8,.35));if(p<=0)return;const z=io(st(seg(b,.38,1),(i*5)%11,11,.4)),R=i<5?56:[74,70,78,76,68,62][i-5];
  const c=i>4&&m[5]==0?C.paper:[C.lilac,C.peach,C.sage][m[5]],sh=mix(bub(m[2],m[3],m[4]),blotP(i*1.7+Math.sin(t*.9+i)*.12,R),z);
  if(z>.55&&i!=4&&i<9)s+=[0,1].map(j=>{const k=seg(z,.6,1),x=m[0]+(j-.5)*R*.9,l=k*(14+rnd(i*2+j)*34);return P(`M${f(x)},${f(m[1]+R*.4)}v${f(l+R*.3)}`,'none',C.blot,11-j*3)}).join('');
  s+=G(m[0],m[1]+Math.sin(t*1.8+i)*4*(1-z),p*(1+.12*Math.sin(z*pi)),0,P(lin(sh),hex(c,C.blot,seg(z,.1,.7)))+(z<.6?`<g opacity="${f(1-z*1.7)}">${lns(m[2]*.62,2,C.green,seg(p,.4,1))}</g>`:''));
  if(z>.1&&z<1)for(let j=0;j<6;j++){const an=j*1.05+i;s+=O(m[0]+Math.cos(an)*(R*.7+z*58),m[1]+Math.sin(an)*(R*.7+z*52),(1-z)*11,C.blot)}});
 return s},
// 02 пікір: жүрекке тиіп, жарықшақ түседі
function(a,b,t){let s='';const hits=[.1,.27,.44,.6],n=hits.filter(h=>b>h).length,lh=n?b-hits[n-1]:1,sh=lh<.09?Math.sin(t*75)*11*(1-lh/.09):0;
 const beat=1+.025*Math.sin(t*5)*(1-b*.7),R=182;
 const cr=['M-150,-92L-104,-62L-112,-20L-58,-2L-66,34','M146,-104L102,-60L118,-26L66,4L74,40','M8,-104L-14,-54L22,-20L-10,24L18,62L2,120','M-92,72L-54,58L-34,90M96,70L58,64L40,100'];
 let g=P(poly(heartP(R)),hex(C.peachD,'#C97B5C',b))+clip(poly(heartP(R)),P('M-140,-40Q-150,-110 -88,-122','none',C.peachL,16,'opacity=".75"')+cr.map((d,i)=>draw(d,C.cream,15,seg(b,hits[i],hits[i]+.16))+draw(d,C.blot,6,seg(b,hits[i],hits[i]+.16))).join(''));
 s+=G(sh,10,back(seg(a,.05,.65))*beat,sh*.3,g);
 [[-1,-130,.9,'M-26,0L-8,-16L8,8L26,-8'],[1,-140,1,'M-26,8L-10,-12L8,10L26,-12'],[-1,120,1,''],[1,128,.85,'']].forEach((m,i)=>{const p=back(st(seg(a,.35,1),i,4,.5)),h=seg(b,hits[i]-.1,hits[i]),k=h*h,x=L(m[0]*322,m[0]*(168-i*12),k),y=L(m[1],[-86,-96,30,50][i],k),r=seg(b,hits[i],hits[i]+.2),o=out(r);
  const X=x+m[0]*o*152,Y=y+(m[1]-y)*o*1.05;
  s+=G(X,Y+Math.sin(t*2+i)*5,p*m[2]*(1-.12*r),m[0]*(-6+o*16),P(lin(mix(bub(176,104,-m[0]),spikeP(108,72,11,.17),io(seg(a,.75,1)))),[C.green,C.lilacD,C.lilacD,C.green][i])+draw('M-54,-6L-34,-26L-14,2L6,-24L26,2L48,-20',C.peachL,9,seg(p,.5,1))+draw('M-40,24H34',C.peachL,8,seg(p,.6,1),'opacity=".6"'));
  if(r>0&&r<1)for(let j=0;j<6;j++){const an=j*1.1+i*2;s+=G(m[0]*130+Math.cos(an)*o*90,[-86,-96,30,60][i]+Math.sin(an)*o*80+r*r*40,(1-r)*1.1,j*50+r*200,P('M-11,-8L12,-9L3,12Z',C.peachD))}});
 s+=[0,1,2,3].map(i=>{const k=seg(b,.55+i*.06,.95);return k<=0?'':G([-46,34,96,-104][i],L(110,[214,226,204,208][i],k*k),1,k*120+i*40,P('M-15,-10L16,-12L5,16Z',i%2?C.peachD:'#C97B5C'))}).join('');
 return s},
// 03 домино: бір хабарлама бәрін құлатады
function(a,b,t){let s='';const n=7,w=70,H=196,gap=99,by=190,x0=-384;
 s+=draw(`M-400,${by+5}H400`,C.sage,7,out(seg(a,0,.5)));
 const fall=i=>{const p=seg(b,.24+i*.085,.24+i*.085+.24);return p*p*(i==n-1?84:66.5+0*i)};
 // хабарламаның толқыны
 for(let i=n-1;i>=0;i--){const p=back(st(seg(a,.1,.9),i,n,.4)),an=fall(i),x=x0+i*gap,lit=seg(b,.2+i*.085,.26+i*.085);
  s+=`<g transform="translate(${x+w/2} ${by}) rotate(${an.toFixed(2)}) scale(${p.toFixed(3)})">`+RR(-w,-H,w,H,15,C.paper)+RR(-w+7,-H+9,w-14,H-18,10,hex(C.green3,C.peachD,lit))+RR(-w/2-11,-H+15,22,6,3,C.paper)+`<g transform="translate(${-w/2} ${-H*.56})">`+(lit>0?G(0,0,back(lit),0,P(lin(bub(48,40,1)),C.paper)+P('M0,-10V2M0,10v.5','none',C.peachD,6)):lns(36,3,C.sage,p))+'</g></g>'}
 // ұшып келген хабарлама
 const p=back(seg(a,.5,1)),k=seg(b,0,.22),x=L(-250,x0-10,k*k),y=L(-190,-60,k*k);
 s+=draw('M-392,-120C-360,-230 -270,-250 -240,-190',C.sage,4,seg(a,.45,.9),'opacity=".35"');
 if(k<1)s+=G(x,y+Math.sin(t*3)*5,p*(1-k*.45),k*-18,P(lin(bub(150,92,1)),C.peach)+P('M0,-22V6M0,24v.5','none',C.green,11));
 // көшірмелері жан-жаққа тарайды
 [[-140,-236],[-20,-160],[96,-250],[210,-170],[318,-236]].forEach((c,i)=>{const q=back(seg(b,.34+i*.1,.52+i*.1));if(q>0)s+=draw(`M${x0+i*gap+40},${-20}Q${c[0]-60},${c[1]+40} ${c[0]},${c[1]}`,C.peach,4,seg(b,.3+i*.1,.48+i*.1),'opacity=".45"')+G(c[0],c[1]+Math.sin(t*2+i)*5,q*.62,0,P(lin(bub(150,92,i%2?-1:1)),i%2?C.lilac:C.peach)+P('M0,-22V6M0,24v.5','none',C.green,11))});
 return s},
// 04 эмодзи артынан маска
function(a,b,t){let s='';const u=io(seg(b,.08,.7)),q=back(seg(a,0,.6)),lg=Math.sin(t*9)*(1-u);
 // бетперде
 const mx=L(0,150,u),my=L(40,-6,u);
 if(u>0){const D='M-128,-138Q0,-96 128,-138C146,-40 128,92 0,168C-128,92 -146,-40 -128,-138Z';
  s+=draw(`M${mx-122},${my-96}C${mx-210},${my-150} ${mx-250},${my-60} ${mx-300},${my-180}`,C.peachD,10,seg(b,.55,.95))+draw(`M${mx+122},${my-70}C${mx+190},${my-150} ${mx+150},${my+30} ${mx+232},${my+110+Math.sin(t*2)*10}`,C.peachD,10,seg(b,.55,.95));
  s+=G(mx,my,L(.7,1.18,u),L(0,9,u)+Math.sin(t*1.5)*1.5*u,P(D,C.green)+clip(D,RR(0,-170,160,360,0,C.green2))+P('M-90,-36Q-56,-84 -20,-34Q-56,-50 -90,-36Z',C.lilacL)+P('M90,-36Q56,-84 20,-34Q56,-50 90,-36Z',C.lilacL)+P('M-98,-84Q-60,-108 -26,-76M98,-84Q60,-108 26,-76','none',C.peachD,8)+P('M0,-30L-15,26H9','none',C.sage,7)+draw('M-66,54Q0,122 70,40',C.peachD,13,seg(b,.4,.75))+draw('M70,40q14,-6 16,-20',C.peachD,9,seg(b,.7,.8)))}
 // эмодзи алға шығып, ығысады; күлкісі солады
 const ex=L(0,-172,u),ey=L(0,26,u),R=182;
 const mo=L(1,-.12,io(seg(b,.35,.85)));
 let g=O(0,8,R+3,C.peachD,'opacity=".5"')+O(0,0,R,C.peach)+O(-104,40,30,C.peachD,'opacity=".45"')+O(104,40,30,C.peachD,'opacity=".45"');
 const ey1=1-io(seg(b,.4,.8));
 g+=[-1,1].map(z=>P(`M${z*96},${f(-28-4*ey1)}Q${z*62},${f(-28-58*ey1)} ${z*28},${f(-28-4*ey1)}`,'none',C.green,16)).join('');
 if(mo>.15)g+=P(`M-88,34Q0,${f(34+22*mo)} 88,34Q${f(70)},${f(34+118*mo)} 0,${f(34+120*mo)}Q-70,${f(34+118*mo)} -88,34Z`,C.green)+(mo>.5?clip(`M-88,34Q0,${f(34+22*mo)} 88,34Q70,${f(34+118*mo)} 0,${f(34+120*mo)}Q-70,${f(34+118*mo)} -88,34Z`,E(0,34+128*mo,54,36,C.peachD)):'');
 else g+=P(`M-62,62Q0,${f(62-20*seg(b,.7,.9))} 62,62`,'none',C.green,15);
 if(u<1)g+=[-1,1].map(z=>G(z*142,-8+((t*70)%36)*(1-u),(1-u)*seg(a,.6,.9),z*-20,P('M0,-26C16,0 20,12 0,22C-20,12 -16,0 0,-26Z',C.lilacD))).join('');
 s+=G(ex,ey+lg*7,q*L(1,.92,u),L(0,-13,u)+lg*2.5,g);
 if(u<.5)[[-300,-150],[300,-170],[-330,60],[325,80]].forEach((c,i)=>s+=G(c[0],c[1],back(st(seg(a,.5,1),i,4,.5))*(1-u*2),(i%2?1:-1)*12+Math.sin(t*6+i)*6,P('M-26,14Q0,34 26,14M-20,-12v.5M20,-12v.5','none',[C.lilacD,C.peachD,C.peachD,C.lilacD][i],11)));
 return s},
// 05 уәде: күндер өтіп, екі жіп үзіледі
function(a,b,t){let s='';const q=back(seg(a,0,.55)),br=.68,sn=seg(b,br,1),so=out(sn);
 let g=RR(-232,-206,464,300,28,C.green,'opacity=".14" transform="translate(0 12)"')+RR(-232,-212,464,300,28,C.paper)+P('M-232,-150V-184a28,28 0 0,1 28,-28H204a28,28 0 0,1 28,28V-150Z',C.green)+[-130,0,130].map(x=>RR(x-7,-238,14,48,7,C.lilacD)).join('');
 for(let r=0;r<4;r++)for(let c=0;c<7;c++){const i=r*7+c,x=-180+c*60,y=-118+r*54,p=st(seg(a,.35,.9),i,28,.25),pd=i==17;g+=G(x,y,back(p),0,O(0,0,17,pd?C.peachD:C.sageL)+(pd?P('M-7,0l5,6l10,-12','none',C.paper,5):''));
  const k=st(seg(b,0,.6),i,28,.12);if(k>0&&!pd)g+=draw(`M${x-13},${y-13}L${x+13},${y+13}`,C.lilacD,6,k*2)+draw(`M${x+13},${y-13}L${x-13},${y+13}`,C.lilacD,6,k*2-1);
  if(pd){g+=draw(`M${x-27},${y}a27,27 0 1,1 54,0a27,27 0 1,1 -54,0`,C.peachD,6,seg(a,.75,1));if(k>.5)g+=O(x,y,17*back(k*2-1),C.lilacD)+P(`M${x-7},${y-7}l14,14m0,-14l-14,14`,'none',C.paper,5,`opacity="${seg(k,.7,1)}"`)}}
 s+=G(0,-24,q,0,g);
 // екі жіп: түйінмен жалғасқан → керіліп → үзіледі
 const y=182,te=seg(b,.2,br),jit=te>0&&sn==0?Math.sin(t*60)*3*te:0,A=out(seg(a,.3,.9));
 const wav=(1-te)*26;
 if(sn==0){s+=draw(`M-400,${y}C-300,${f(y-wav*1.6)} -160,${f(y+wav*2)} -4,${f(y+jit)}`,C.peachD,15,A)+draw(`M400,${y}C300,${f(y+wav*1.6)} 160,${f(y-wav*2)} 4,${f(y+jit)}`,C.green2,15,A);
  s+=G(0,y+jit,back(seg(a,.75,1))*L(1,.72,te),jit,P('M-34,0C-34,-34 6,-34 12,0C16,26 -14,28 -14,4','none',C.peachD,14)+P('M34,0C34,34 -6,34 -12,0C-16,-26 14,-28 14,-4','none',C.green2,14));
  for(let j=0;j<4;j++)if(te>.4+j*.13)s+=P(`M${(j-1.5)*26},${y-10}q${(j-1.5)*7},-16 ${(j-1.5)*13},-${22+j%2*8}`,'none',j%2?C.green2:C.peachD,4)}
 else{const w=Math.sin(sn*16)*(1-sn)*34;[-1,1].forEach((z,i)=>{const c=i?C.green2:C.peachD,ex=z*L(10,128,so),ey=y+L(0,46,so)+w;s+=P(`M${z*400},${y}C${z*320},${f(y-30*so)} ${f(ex+z*90)},${f(y-46*so+w)} ${f(ex)},${f(ey)}`,'none',c,15);[-1,0,1].forEach(j=>s+=P(`M${f(ex)},${f(ey)}q${f(-z*12)},${f(8+j*3)} ${f(-z*(18+j*4)+j*9)},${f(26+j*2)}`,'none',c,5))});
  if(sn<.6)for(let j=0;j<8;j++){const an=j*.8;s+=O(Math.cos(an)*so*110,y+Math.sin(an)*so*80,(1-sn/.6)*8,j%2?C.peachD:C.green2)}}
 return s},
// 06 дүкен: әдемі ыдыстың жарығы, таразы ауады
function(a,b,t){let s='';const q=back(seg(a,0,.55)),pe=io(seg(b,.05,.42)),cr=seg(b,.3,.65),ti=(()=>{const p=seg(b,.5,1);return p<=0?0:17*(1-Math.exp(-p*5)*Math.cos(p*11))})();
 // дүкен карточкасы
 let g=RR(-172,-250,344,500,34,C.green,'opacity=".13" transform="translate(0 12)"')+RR(-172,-250,344,500,34,C.paper)+RR(-150,-228,300,330,22,C.lilacL)+[0,1,2,3,4].map(i=>G(-118+i*38,136,back(st(seg(a,.5,1),i,5,.5)),0,P(star5(16),C.peachD,C.peachD,3))).join('')+RR(-132,170,130,16,8,C.sageL)+RR(-132,198,90,16,8,C.sageL)+G(82,186,back(seg(a,.7,1)),0,RR(-60,-28,120,56,28,C.green)+P('M-20,-10h8l7,22h22l6,-15H-6','none',C.paper,5)+O(-3,18,4,C.paper)+O(16,18,4,C.paper));
 g+=G(0,-52,.98*back(seg(a,.2,.7)),Math.sin(t*1.3)*1.2*(1-pe),vase(cr));
 // ақауды жасырған жапсырма ашылады
 const st0=back(seg(a,.55,.9));if(st0>0&&pe<1)g+=G(L(28,150,pe),L(-34,60,pe)+pe*pe*90,st0*(1-pe*.25),L(-8,58,pe),RR(-62,-34,124,68,16,C.peachD)+P('M-28,0l18,18l36,-36','none',C.paper,11),1-seg(pe,.7,1));
 s+=G(-208,0,q,0,g);
 if(cr>0)s+=G(-180,-84,back(seg(b,.45,.75)),0,O(0,0,92,'none',`stroke="${C.peachD}" stroke-width="8" stroke-dasharray="16 13" transform="rotate(${f(t*12)})"`));
 // таразы
 const X=205,T=-150,W=158,e=back(seg(a,.25,.8)),an=ti*pi/180;
 let z=draw(`M0,214V${T+6}`,C.green,15,out(seg(a,.2,.6)))+G(0,218,e,0,P('M-84,0Q0,-44 84,0Z',C.green));
 z+=G(0,T,e,ti,RR(-W-6,-8,2*W+12,16,8,C.green))+O(0,T,19*e,C.peachD);
 [-1,1].forEach((d,i)=>{const px=d*W*Math.cos(an),py=T+d*W*Math.sin(an);z+=G(px,py,e,Math.sin(t*1.5)*1.5+(b>.5?Math.sin(t*5)*3*(1-seg(b,.6,1)):0),P('M0,0L-62,150M0,0L62,150','none',C.green,4)+P('M-76,150H76Q58,196 0,196T-76,150Z',C.sageD)+(i?[[-26,138],[26,138],[0,138],[-14,122],[14,122],[0,106]].map((c,j)=>G(c[0],c[1]-(1-out(st(seg(b,.42,.8),j,6,.4)))*(j<3?0:200),j<3?1:back(st(seg(b,.42,.8),j,6,.4)),0,E(0,0,28,11,C.green)+E(0,-5,28,11,C.peach)+E(0,-5,17,6,C.peachD))).join(''):G(0,126,.62,0,G(0,0,1,0,P(poly(heartP(48)),C.lilacD)+P('M-18,-8l12,14l24,-26','none',C.paper,9)))))});
 return s+G(X,0,1,0,z)},
// 07 ана хабарламасы: өткір сөз → жүрек қайта бүтінделеді
function(a,b,t){let s='';const sp=back(seg(b,.02,.16)),cr=seg(b,.14,.34),he=io(seg(b,.5,.88)),mo=io(seg(b,.42,.74)),hit=b>.13&&b<.26?Math.sin(t*70)*8*(1-seg(b,.13,.26)):0;
 s+=glow(-40,-10,L(0,430,he),he*1.1,C.peach);
 s+=G(-205,0,back(seg(a,0,.5)),-4,RR(-128,-236,256,472,38,C.sage)+RR(-113,-221,226,442,26,C.paper)+RR(-30,-212,60,12,6,C.sage)+O(0,-112,58,C.lilac)+clip(cdisc(0,-112,58),P('M-46,-40C-52,-130 -36,-166 0,-166S52,-130 46,-40Z',C.lilacD)+E(0,-116,25,30,'#F0C6A4')+P('M-60,-40Q0,-104 60,-40V-30H-60Z',C.lilacD)+P('M-11,-119q5,-5 9,0M3,-119q5,-5 9,0M-8,-103q8,7 16,0','none',C.green,3.2))+`<text y="-22" text-anchor="middle" font-family="Onest" font-weight="700" font-size="34" fill="${C.ink}">Анам</text>`+[0,1].map(i=>G(0,38+i*78,back(st(seg(a,.45,1),i,2,.6)),0,P(lin(bub(168,58,1)),i?C.peachL:C.lilacL)+lns(104,2,C.green3,seg(a,.6,1)))).join(''));
 // жүрек
 const R=128*(1+.035*Math.sin(t*4.5)*(cr>0&&he<.5?0:1))*L(1,.94,cr*(1-he)),hx=108,hy=72,c=hex(hex(C.peachD,'#A98B80',cr),C.peachD,he),D=poly(heartP(R)),gp=cr*(1-he)*13;
 const half=z=>`<clipPath id="hh${z>0?1:0}${uid++}"><path d="M${z*300},-300H0L-6,-92L18,-52L-16,-14L20,24L-8,60L8,104V300H${z*300}Z"/></clipPath>`;
 [-1,1].forEach(z=>{const d=half(z),id=d.match(/id="([^"]+)"/)[1];s+=G(hx+hit+z*gp,hy,back(seg(a,.4,.95)),z*gp*.45,d+`<g clip-path="url(#${id})">${P(D,c)}</g>`+(z<0?clip(D,P(`M${-R*.72},${-R*.2}Q${-R*.78},${-R*.62} ${-R*.44},${-R*.66}`,'none',C.peachL,11,`opacity="${.75*(1-cr*(1-he))}"`)):''))});
 if(cr>0&&he<1)s+=G(hx+hit,hy,1,0,draw(CR,C.green,10*(1-he),cr));
 // тігіс жарықты жабады
 if(he>0)s+=[[-2,-68,25],[2,-32,-30],[4,8,30],[6,42,-28],[0,78,20]].map((k,i)=>G(hx+k[0],hy+k[1],back(st(seg(b,.5,.85),i,5,.4)),k[2],P('M-15,0H15','none',C.paper,8))).join('');
 // өткір сөз → гүл
 if(sp>0){const x=L(330,L(222,232,mo),seg(b,.02,.14)),y=L(-230,L(-128,-150,mo),seg(b,.02,.14));if(mo>.3)s+=leaf(x-14,y+44,118,92,20,C.sageD,seg(mo,.4,1))+leaf(x+36,y+34,48,80,18,C.sage,seg(mo,.5,1));
  s+=G(x+hit,y,sp,mo*20+Math.sin(t*2)*2,P(lin(mix(spikeP(142,104,12,.19),scal(8,92,92,.12),mo)),hex(C.lilacD,C.peach,mo))+(mo<.5?`<g opacity="${f(1-mo*2)}">`+draw('M-62,-2L-40,-28L-16,8L8,-26L30,8L56,-20',C.paper,11,seg(b,.06,.2))+draw('M-40,34H40',C.paper,9,seg(b,.1,.22))+'</g>':'')+(mo>.4?flower(78,C.paper,C.peachD,seg(mo,.4,1),8):''))}
 for(let i=0;i<12;i++){const k=((t*.2+i/12)%1);if(he>0)s+=G(hx+Math.sin(i*2.4)*L(90,220,k),L(150,-190,k),(.25+rnd(i)*.35)*Math.sin(k*pi)*he,t*20+i*30,P(STAR,i%2?C.peachL:C.lilac))}
 return s}
];
const PC=[C.lilac,C.cream,C.green2,C.lilacL,C.peach,C.cream,C.green2];
function panel(i,a,b){const F=[[archP(720,540),blob(2.2,425,270,.07)],[blob(1,400,255),scal(9,415,268,.045)],[blob(.5,400,240,.05),archP(860,560)],[scal(10,390,262,.03),blob(3.4,425,262,.07)],[archP(700,560),archP(840,560)],[archP(860,560),scal(6,430,276,.035)],[blob(2,400,250,.06),scal(8,425,274,.04)]][i];return G(0,0,back(seg(a,0,.6)),0,P(lin(mix(F[0],F[1],io(seg(b,0,.7)))),PC[i]))}
// ---------- прогресс: сия дағы гүлге айналатын жеті белгі
const sx=k=>112+k*112,sy=k=>272+Math.sin(k*1.05)*10;
function prog(i,p,th,o=1){let s='';const T=TH[th],dk=th=='dark',d=poly([...Array(25)].map((_,j)=>[sx(j/4),sy(j/4)]),0);
 s+=P(d,'none',T.ink,3,'opacity=".28" stroke-dasharray="1 9"')+draw(d,T.ink,4,cl((i-1+io(p))/6));
 for(let k=0;k<7;k++){const on=k<i?1:k==i?p:0;s+=G(sx(k),sy(k),1,0,O(0,0,13,T.bg,`stroke="${T.ink}" stroke-width="3" stroke-opacity=".4"`));
  if(on>0){if(k==i)s+=G(sx(k),sy(k),back(on),0,P(lin(blotP(k*1.9,23,.13)),dk?C.peach:C.blot)+O(-6,-7,4,T.bg,'opacity=".8"'));else{const q=k==i-1?io(p):1;const pc=th=='peach'?C.lilacD:C.peachD;s+=G(sx(k),sy(k),1,0,q<1?P(lin(blotP(k*1.9,23*(1-q),.13)),dk?C.peach:C.blot):'')+G(sx(k),sy(k),1,k*20,O(0,0,q*17,T.bg)+[0,1,2,3,4].map(j=>G(0,0,back(st(q,j,5,.6)),j*72,O(0,-13,10.5,pc))).join('')+O(0,0,7*q,dk?C.green:C.paper))}}}
 return`<g opacity="${o}">${s}</g>`}
const words=(txt,p)=>{const w=txt.split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.4));return`<span class="w" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*34)}px) rotate(${f((1-q)*3)}deg)">${x}</span>`}).join(' ')};
const svg=c=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">${c}</svg>`;
function scene(i,t){const s=SC[i],th=TH[s.th],a=seg(t,0,1.15),b=seg(t,s.tB,s.tB+s.bl),m=io(seg(t,s.tB,s.tB+.65)),L1=s.lay==1;
 const iy=L(1030,L1?800:570,m),is=L(1,.86,m),qy=L1?L(385,350,m):(m<.5?L(385,350,m*2):L(862,838,m*2-1)),qs=L1?L(1.3,1,m):(m<.5?1.3:1),qo=L1?1:(m<.5?1-seg(m,0,.3):seg(m,.7,1));
 let v=svg(G(505,iy,is,0,panel(i,a,b)+IL[i](a,b,t),seg(t,0,.12))+prog(i,seg(t,.1,.7),s.th,i==0?seg(t,0,.35):1));
 v+=`<div class="num" style="left:730px;top:${qy-22}px;color:${s.th=='dark'?C.sage:C.green};opacity:${(.9*seg(m,.7,1)).toFixed(2)}">${String(i+1).padStart(2,'0')}</div>`;
 v+=`<div class="q" style="opacity:${qo.toFixed(2)};top:${qy}px;color:${th.ink};transform:scale(${qs.toFixed(3)})">${words(s.q,seg(t,.02,.6))}</div>`;
 const cp=out(seg(t,s.tV-.1,s.tV+.4)),vp=seg(t,s.tV+.05,s.tV+.95),kp=seg(t,s.tK,s.tK+.7);
 v+=`<div class="col"><div class="card" style="opacity:${seg(t,s.tV-.1,s.tV+.15)};clip-path:inset(0 ${f((1-cp)*100)}% 0 0 round 34px);background:${th.card}"><div class="v">${words('«'+s.v+'»',vp)}</div><div class="src" style="opacity:${seg(vp,.7,1)}"><b>${s.s}</b>${s.x?'<i>үзінді</i>':''}</div></div>`;
 v+=`<div class="tip" style="color:${th.ink}"><svg width="66" height="66" viewBox="-33 -33 66 66">${O(0,0,33*back(seg(kp,0,.4)),C.peachD)}${G(0,0,back(seg(kp,.2,.6)),0,flower(22,C.paper,C.peachD,1,6))}</svg><div>${words(s.k,kp)}</div></div></div>`;
 return{bg:th.bg,h:v}}
// ---------- жүрек пен жеті дақ (бастапқы / соңғы / обложка)
const SP=[[-150,-96,46],[122,-116,52],[-34,-28,40],[-120,40,36],[62,30,50],[178,-14,34],[2,134,42]];
function bigHeart(cx,cy,sc,t,p,dots,fl){const R=300,D=poly(heartP(R));let g=P(D,C.green,'none',0,'opacity=".1" transform="translate(0 16)"')+P(D,hex(C.peach,'#F3B794',.4))+clip(D,P('M-232,-50Q-250,-176 -140,-196','none',C.peachL,24,'opacity=".9"'));
 g+=clip(D,SP.map((m,k)=>{const o=out(dots(k)),q=fl(k);return o<=0||q>=1?'':G(m[0],m[1],1,0,P(lin(blotP(k*1.9+t*.25,m[2]*1.18*o*(1-io(q)),.14)),C.blot))}).join(''));
 SP.forEach((m,k)=>{const o=dots(k);if(o<=0){return}});
 SP.forEach((m,k)=>{const q=fl(k);if(q>0)g+=G(m[0],m[1],1,k*17+(1-q)*-60+Math.sin(t*1.5+k)*3,flower(m[2]*1.5,[C.lilacD,C.paper,C.green2,C.paper,C.lilacD,C.paper,C.lilac][k],[C.paper,C.peachD,C.peach,C.lilacD,C.peachL,C.green2,C.green][k],q,[8,6,8,6,8,6,8][k]))});
 return G(cx,cy,sc*back(p)*(1+.012*Math.sin(t*4)),0,g)}
const drops=(cx,cy,sc,p)=>SP.map((m,k)=>{const q=p(k);if(q<=0||q>=1)return'';const y=L(cy-335,cy+m[1]*sc,q*q);return G(cx+m[0]*sc,y,sc*(.6+m[2]/90)*back(seg(q,0,.35)),0,P('M0,-44C20,-6 26,6 26,18A26,26 0 0,1 -26,18C-26,6 -20,-6 0,-44Z',C.blot))}).join('');
const TITLE=['Қалыпты болып кеткен,','бірақ күнә саналатын'];
const titleH=(p,top,size)=>`<div class="ti" style="top:${top}px;font-size:${size}px">${TITLE.map((l,i)=>`<div class="${i?'it':''}">${words(l,seg(p,i*.22,i*.22+.42))}</div>`).join('')}<div class="tw" style="opacity:${seg(p,.55,.7)};transform:scale(${back(seg(p,.55,1)).toFixed(3)})"><b>7</b> әрекет</div></div>`;
const spk=t=>twk(16,3,40,1040,860,1520,seg(t,.2,1.4),t,[C.sage,C.lilac,C.peachD],[[170,840,830,1480]]);
function intro(t){const z=seg(t,INTRO-.15,INTRO+.4);
 return{bg:C.cream,h:svg(spk(t)+bigHeart(505,1130,.98,t,seg(t,.05,.7),k=>seg(t,1.35+k*.3,1.8+k*.3),()=>0)+drops(505,1130,.98,k=>seg(t,.95+k*.3,1.36+k*.3)))+`<div style="opacity:${1-seg(z,0,.5)}">${titleH(seg(t,.05,1.25),318,66)}</div>`}}
function outro(t){const y=505;
 const x1=words('Бәріміз қателесеміз.',seg(t,.7,1.3)),x2=words('Маңыздысы — қателігімізді түсініп, түзелуге ұмтылу.',seg(t,1.9,3.2)),x3=words('Өзіңе ескерту ретінде сақтап қой',seg(t,4.7,5.5));
 return{bg:C.cream,h:svg(glow(505,600,L(0,560,out(seg(t,1.6,3.6))),1,C.peach)+twk(22,9,40,1040,280,900,seg(t,1.8,3.8),t,[C.sage,C.lilac,C.peachD],[[210,800,320,880]])+bigHeart(505,600,.86,t,seg(t,0,.5),()=>1,k=>seg(t,1.5+k*.24,2.3+k*.24)))+`<div class="ti" style="top:955px;font-size:66px">${x1}</div><div class="ti it" style="top:1046px;font-size:58px;line-height:1.2">${x2}</div>`+(t>4.5?`<div class="ti" style="top:1345px;height:120px;font:650 41px/1.2 Onest;letter-spacing:0;color:${C.cream};display:flex;align-items:center;gap:22px"><div style="position:absolute;inset:0;background:${C.green};border-radius:60px;transform-origin:0 50%;transform:scaleX(${out(seg(t,4.5,5)).toFixed(3)})"></div><svg style="position:relative;margin-left:38px;flex:none;transform:scale(${back(seg(t,4.8,5.3)).toFixed(3)})" width="40" height="52" viewBox="0 0 40 52"><path d="M4,4H36V48L20,35L4,48Z" fill="${C.peachD}" stroke="${C.peachD}" stroke-width="4" stroke-linejoin="round"/></svg><div style="position:relative">${x3}</div></div>`:'')}}
function cover(){return{bg:C.cream,h:svg(spk(9)+bigHeart(505,1150,1,1,1,()=>1,k=>k==1||k==3?1:0))+titleH(1,325,67)}}
// ---------- ауысулар. PRE: келесі кадр ауысу бітпей-ақ қозғала бастайды
const PRE=.4;let MK=false;const dc=c=>MK?'#000':c;
function trans(type,p,col){const q=io(p);const full=(d,x,y,s,r=0)=>`<g transform="translate(${x} ${f(y)}) rotate(${f(r)}) scale(${(+s).toFixed(3)})">${P(d,col)}</g>`;switch(type){
 case'ink':{let s='';SP.forEach((m,k)=>s+=G(505+m[0],1130+m[1],1,0,P(lin(blotP(k*1.9,io(seg(p,k*.03,.9+k*.015))*1500,.1)),col)));return s}
 case'blots':{let s='';for(let i=0;i<18;i++)s+=G((i%3)*430+110+rnd(i)*60,Math.floor(i/3)*360+60+rnd(i+4)*60,1,i*30,P(lin(blotP(i,io(st(p,(i*7)%18,18,.6))*430,.13)),col));return s}
 case'split':return P(`M${f(540-q*640)},-10H${f(540+q*640)}L${f(540+q*760)},380L${f(540+q*600)},760L${f(540+q*770)},1140L${f(540+q*600)},1520L${f(540+q*660)},1930H${f(540-q*600)}L${f(540-q*760)},1520L${f(540-q*600)},1140L${f(540-q*770)},760L${f(540-q*600)},380Z`,col);
 case'tilt':return full('M0,0H2600V-2600H0Z',-40,1960,1,L(-92,0,q)).replace('M0,0H2600V-2600H0Z','M0,0V-2700H-2700V0Z').replace(/rotate\([^)]*\)/,`rotate(${f(L(0,92,q))})`);
 case'ring':return O(L(355,505,q),L(600,900,q),q*1500,col);
 case'page':{const x=L(1180,-260,q),k=Math.sin(p*pi)*170;return P(`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930H1100V-10Z`,col)+P(`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930L${f(x+k*.8)},1930Q${f(x-k*.1)},960 ${f(x+k*.8)},-10Z`,dc(C.lilacL))}
 case'drop':{const y=L(-120,2060,q);return P(`M-20,-20H1100V${f(y-150*Math.sin(p*pi))}Q820,${f(y-60)} 720,${f(y-40)}T505,${f(y+130*Math.sin(p*pi))}T290,${f(y-40)}T-20,${f(y-150*Math.sin(p*pi))}Z`,col)}
 case'heart':return G(613,862,1,0,P(poly(heartP(q*2600)),col))}return''}
function frame(k,t){uid=0;const N=SC.length;let r,tr='',at='cream',ao=1;
 const next=(type,p,left)=>{const nt=k<N?SC[k].th:'cream',u=PRE-left;let h=svg(trans(type,p,TH[nt].bg));if(u<0)return h+(k>0?svg(prog(k-1,1,p>.5?nt:SC[k-1].th)):'');
  MK=true;const m=trans(type,p,'#fff');MK=false;const nx=k<N?scene(k,u):outro(u);
  return h+(k>0&&k<N?svg(prog(k-1,1,SC[k-1].th)):'')+svg(`<mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">${m}</mask>`)+`<div style="position:absolute;inset:0;mask:url(#mk);-webkit-mask:url(#mk);background:${nx.bg}">${nx.h}</div>`};
 if(k=='cover')r=cover();else if(k==0){r=intro(t+.3);const z=t-INTRO+.6;if(z>0)tr=next('ink',cl(z/.6),INTRO-t)}
 else if(k==N+1)r=outro(t+PRE);
 else{const s=SC[k-1];r=scene(k-1,t+PRE);at=s.th;if(t>s.tE){const p=(t-s.tE)/(s.dur-s.tE);at=p>.5?(k<N?SC[k].th:'cream'):s.th;tr=next(s.tr,p,s.dur-t)}}
 const F=document.getElementById('f');F.style.background=r.bg;F.innerHTML=r.h+tr+`<div class="at" style="color:${TH[at].sub};opacity:${ao}">@nurlanqyzy_nesibeli</div><div class="gr"></div>`+(window.SAFE?'<div class="safe"></div>':'')}

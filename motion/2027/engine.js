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
// ---------- ортақ заттар
const SK='#F0C6A4',SK2='#E0AC86';
const T=(x,y,s,z,c,an='middle',fo='Onest',w=700,e='')=>`<text x="${f(x)}" y="${f(y)}" font-size="${z}" font-family="${fo}" font-weight="${w}" fill="${c}" text-anchor="${an}" ${e}>${s}</text>`;
const rp=(x,y,w,h,r)=>`M${f(x+r)},${f(y)}h${f(w-2*r)}a${r},${r} 0 0,1 ${r},${r}v${f(h-2*r)}a${r},${r} 0 0,1 ${-r},${r}h${f(-w+2*r)}a${r},${r} 0 0,1 ${-r},${-r}v${f(-h+2*r)}a${r},${r} 0 0,1 ${r},${-r}Z`;
const sh=(w,h,y=0)=>E(0,y,w,h,C.green,'opacity=".13"');
const phone=(w,h,c,fr=C.green,bg=C.paper)=>RR(-w/2-13,-h/2-1,w+26,h+22,42,C.green,'opacity=".14"')+RR(-w/2-13,-h/2-13,w+26,h+26,42,fr)+clip(rp(-w/2,-h/2,w,h,30),RR(-w/2,-h/2,w,h,0,bg)+c)+RR(-34,-h/2+9,68,13,7,fr);
const steam=(x,y,t,o=1,c=C.paper)=>[-1,0,1].map(i=>{const w=Math.sin(t*2.2+i)*9;return P(`M${x+i*20},${y}q${f(-14+w)},-22 0,-44t0,-44`,'none',c,7,`opacity="${f(o*(.75+.25*Math.sin(t*2+i*2)))}"`)}).join('');
const pen=(x,y,r=34,s=1)=>G(x,y,s,r,P('M0,0L-11,-30H11Z',C.paper)+P('M0,0L-4,-11H4Z',C.green)+RR(-12,-172,24,144,4,C.lilacD)+RR(-12,-186,24,22,8,C.green)+RR(-12,-44,24,9,0,C.peach)+P('M5,-160V-60','none',C.lilacL,4));
const tickM=(x,y,s,c,p,w=9)=>G(x,y,s,0,draw('M-13,1L-4,11L15,-12',c,w,p));
const bz=(p,n=14)=>{const o=[];for(let i=0;i<p.length;i++){const[q0,q1,q2,q3]=p[i];for(let j=i?1:0;j<=n;j++){const t=j/n,u=1-t;o.push([0,1].map(k=>u*u*u*q0[k]+3*u*u*t*q1[k]+3*u*t*t*q2[k]+t*t*t*q3[k]))}}return o};
const DG={2:bz([[[4,26],[2,-8],[54,-8],[54,26]],[[54,26],[54,52],[8,70],[2,98]],[[2,98],[20,92],[38,100],[60,94]]]),0:bz([[[30,0],[-8,2],[-6,98],[28,98]],[[28,98],[66,98],[64,-2],[30,0]]]),7:bz([[[2,4],[20,8],[40,4],[58,2]],[[58,2],[40,36],[28,62],[22,98]]])};
// қолмен жазылған 2027; p — 0..1, қайтарады [svg, қалам ұшы]
const hand27=(x,y,s,p,c=C.peachD)=>{let o='',tip=null;'2027'.split('').forEach((d,i)=>{const q=cl(p*4-i),pt=DG[d].map(z=>[x+(i*76+z[0])*s,y+z[1]*s]),n=q*(pt.length-1),m=Math.floor(n);if(q<=0)return;const a=pt.slice(0,m+1);if(m<pt.length-1)a.push([L(pt[m][0],pt[m+1][0],n-m),L(pt[m][1],pt[m+1][1],n-m)]);tip=a[a.length-1];o+=P('M'+a.map(z=>f(z[0])+','+f(z[1])).join('L'),'none',c,13*s)});return[o,tip]};
const cupTop=t=>G(0,0,1,0,O(6,10,92,C.green,'opacity=".13"')+O(0,0,92,C.lilacL)+O(0,0,78,C.lilac,'opacity=".55"')+P('M52,-14h38a22,22 0 0,1 0,44h-40','none',C.paper,17)+O(0,0,59,C.paper)+O(0,0,49,'#B57A56')+P(lin(heartP(23)),C.peachL));
const rug=(W,H,u,ro)=>{const y0=-H/2,hh=L(40,H,u);let g=RR(-W/2,y0,W,H,10,C.lilacD)+RR(-W/2+13,y0+13,W-26,H-26,6,'none',`stroke="${C.peach}" stroke-width="6"`)+RR(-W/2+29,y0+29,W-58,H-58,4,C.green2);
 g+=G(0,y0+H*.5,W/250,0,P(lin(archP(152,290)),C.sageL)+P(lin(archP(122,254)),C.green)+P('M0,-126V-92','none',C.peach,4)+G(0,-70,.6,0,star8(30,C.peach)+star8(17,C.green)))+[-2,-1,0,1,2].map(i=>G(i*W*.14,y0+H-52,.55,0,P(STAR,C.peach))).join('');
 const fr=y=>[...Array(15)].map((_,i)=>P(`M${f(-W/2+7+i*(W-14)/14)},${f(y)}v15`,'none',C.peach,5)).join('');
 const bot=y0+hh,R=L(30,0,seg(u,.6,1))+(u<1?6:0);return`<g opacity="${ro}">`+fr(y0-15)+clip(`M${-W/2-4},${y0-2}h${W+8}V${f(bot)}h${-W-8}Z`,g)+(u<1?E(0,bot+R,W/2+4,10,C.green,'opacity=".18"')+RR(-W/2-7,bot-R,W+14,R*2,R,C.lilacD)+RR(-W/2-7,bot-R*.4,W+14,R*.32,3,C.peach):`<g>${fr(y0+H)}</g>`)+'</g>'};
// Құран: u — ашылуы, fl(i) — парақ аударылуы, bm — бетбелгі орны 0..1
function quran(u,t,q,bm,flips=3){let s='';const cx=L(-92,0,u);
 const re=q;s+=draw('M-190,212L150,70','#D9A27E',26,re)+draw('M190,212L-150,70',C.peach,26,re)+O(0,137,15*re,C.peachD);
 const cover=z=>P(`M0,-128Q${z*95},-158 ${z*200},-138V96Q${z*95},76 0,108Z`,C.green2),pg=(z,k,c)=>P(`M0,${-122+k*3}Q${z*92},${-154+k*3} ${z*(188-k*3)},${-132+k*3}V84Q${z*92},64 0,96Z`,c);
 const ln=(z,o)=>[...Array(6)].map((_,i)=>P(`M${z*24},${-92+i*28}Q${z*92},${-116+i*28} ${z*(i==5?110:164)},${-102+i*28}`,'none',C.sage,6,`opacity="${o}"`)).join('');
 const orn=G(98,-24,1,0,`<g transform="skewY(-3)">`+RR(-78,-96,156,192,6,'none',`stroke="${C.peach}" stroke-width="5"`)+star8(38,C.peach)+star8(24,C.green2)+star8(11,C.peach)+'</g>');
 let g=cover(1)+pg(1,1,C.peachL)+pg(1,0,C.paper)+ln(1,.9);const k=Math.cos(pi*u);
 if(u>=.5)g+=`<g transform="scale(${Math.abs(k).toFixed(3)} 1)">`+cover(-1)+pg(-1,1,C.peachL)+pg(-1,0,C.paper)+ln(-1,.9)+'</g>';
 if(u>=1)for(let i=0;i<flips;i++){const w=((t*.55+i/flips)%1),tt=io(w*1.5);if(tt>0&&tt<1){const c=Math.cos(pi*tt),z=c>0?1:-1,lf=Math.sin(pi*tt)*26;g+=`<g transform="translate(0 ${f(-lf*.3)}) scale(${Math.max(.02,Math.abs(c)).toFixed(3)} 1) skewY(${f(-z*lf*.45)})">`+pg(z,0,hex(C.paper,C.peachL,Math.sin(pi*tt)*.8))+ln(z,.6)+'</g>'}}
 if(u<.5)g+=`<g transform="scale(${Math.abs(k).toFixed(3)} 1)">`+cover(1)+orn+'</g>';else g+=P('M0,-124V104','none',C.sage,4,`opacity="${u}"`);
 if(bm>=0){const x=L(-165,165,bm),y=-128-24*Math.sin(Math.abs(x)/190*pi)+8;g+=P(`M${f(x-13)},${f(y)}h26v${L(70,176,.5+.5*Math.sin(bm*pi)).toFixed(0)}l-13,-15l-13,15Z`,C.peachD)}
 return s+G(cx,L(120,4,q),q,0,g)}
const tasbih=(R,t,p,n=27)=>{let s='';const pt=v=>{const a=(v-.25)*2*pi+pi;return[Math.cos(a)*R,Math.sin(a)*R*.72]};s+=draw(poly([...Array(40)].map((_,i)=>pt(i/40))),C.sage,4,out(p));for(let i=0;i<n;i++){const q=back(st(p,i,n,.3)),z=pt(((i+.5)/n+t*.03)%1);if(q>0)s+=G(z[0],z[1],q,0,O(0,0,i%9==0?17:13,i%9==0?C.peachD:C.lilacD)+O(-4,-5,4,C.paper,'opacity=".8"'))}const k=pt(0),e=back(seg(p,.7,1));return s+G(k[0],k[1]+4,e,Math.sin(t*1.5)*4,RR(-8,0,16,34,8,C.peachD)+[-2,-1,0,1,2].map(i=>P(`M${i*3},36Q${i*5},58 ${i*8},84`,'none',i%2?C.peachD:C.peach,5)).join(''))};
const gbox=(w,h,o,c='#DDA77F')=>RR(-w/2,-h,w,h,6,c)+RR(-w/2,-h,w,h*.17,4,'#C98D64')+RR(-w*.1,-h,w*.2,h,0,C.peachL,'opacity=".8"')+(o>0?P(`M${-w/2},${-h}L${f(-w/2-w*.34*o)},${f(-h-h*.28*Math.sin(o*pi*.6))}L${f(-w*.34*o)},${f(-h-h*.1*o)}L${-w*.06},${-h}Z`,'#E9BC97')+P(`M${w/2},${-h}L${f(w/2+w*.34*o)},${f(-h-h*.28*Math.sin(o*pi*.6))}L${f(w*.34*o)},${f(-h-h*.1*o)}L${w*.06},${-h}Z`,'#E9BC97'):'')+G(w*.28,-h*.32,h/150,0,P('M-14,10V-10M-20,-4l6,-7l6,7M8,10V-10M2,-4l6,-7l6,7','none',C.green,4,'opacity=".6"'));
const man=(cl_,hr,old,t)=>P('M-92,150C-96,70 -58,44 0,44S96,70 92,150Z',cl_)+RR(-19,18,38,40,14,SK2)+E(0,-14,46,52,SK)+(old?P('M-48,-22C-50,-84 50,-84 48,-22Q0,-40 -48,-22Z',C.green)+P('M-40,-34l10,-12l10,12l10,-12l10,12l10,-12l10,12l10,-12l10,12','none',C.peach,4)+P('M-22,12Q0,-2 22,12Q0,20 -22,12Z','#8B7468'):P('M-49,-14C-58,-84 58,-84 49,-14C44,-44 20,-46 -10,-48C-34,-46 -44,-36 -49,-14Z',hr))+P('M-26,-13q8,-8 16,0M10,-13q8,-8 16,0','none',C.green,5)+P(old?'M-9,24q9,6 18,0':'M-14,12q14,14 28,0','none',C.green,4.5)+E(-31,4,9,6,C.peachD,'opacity=".35"')+E(31,4,9,6,C.peachD,'opacity=".35"');
const woman=(cl_,sc)=>P('M-92,150C-96,70 -58,44 0,44S96,70 92,150Z',cl_)+P('M-62,34C-74,-92 74,-92 62,34C70,70 40,84 0,84S-70,70 -62,34Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+P('M-24,-10q7,-8 15,0M9,-10q7,-8 15,0','none',C.green,5)+P('M-13,13q13,13 26,0','none',C.green,4.5)+E(-27,5,8,6,C.peachD,'opacity=".4"')+E(27,5,8,6,C.peachD,'opacity=".4"');
const momFace=(s)=>G(0,0,s,0,O(0,0,92,C.lilac)+clip(cdisc(0,0,92),G(0,22,1.05,0,woman(C.lilacD,C.peachD))));
const plane=(s,r)=>G(0,0,s,r,P('M-62,0C-50,-14 40,-16 62,-2C66,4 40,14 -50,10Z',C.paper)+P('M-6,2L-34,48H-14L26,4ZM-4,-8L-26,-44H-10L22,-10Z',C.peachD)+P('M-56,2L-72,-26H-56L-36,-4Z',C.peachD)+[8,22,36].map(x=>O(x,-4,4,C.green)).join(''));
const pin=(x,y,p,c)=>p<=0?'':G(x,y-(1-out(p))*60,back(p),0,P('M0,0C-34,-40 -34,-84 0,-84S34,-40 0,0Z',c)+O(0,-52,13,C.paper));
const car=(t,mv)=>{const w=(x)=>G(x,0,1,mv,O(0,0,42,C.green)+O(0,0,21,C.sageL)+P('M0,-19V19M-19,0H19','none',C.green,6));return sh(230,14,40)+P('M-206,8C-212,-46 -196,-60 -140,-66C-104,-122 -84,-134 -10,-134C62,-134 88,-116 126,-66C188,-58 212,-46 208,8Z',C.peachD)+P('M-112,-68C-90,-104 -76,-114 -20,-114V-68ZM0,-114C54,-114 72,-102 98,-68H0Z',C.lilacL)+P('M-206,8H208','none',C.green,10)+RR(-26,-50,38,9,4,C.paper)+E(196,-34,13,12,C.peachL)+E(-198,-34,9,13,C.lilacD)+w(-122)+w(124)};
const book=(w,h,c,c2)=>RR(-w/2,-h,w,h,9,c)+RR(-w/2+20,-h+9,14,h-18,3,c2)+RR(w/2-34,-h+9,14,h-18,3,c2);
// үстел үстіндегі ашық дәптер. op: 0 жабық → 1 ашық
const sheet=(z,W,H)=>P(z>0?rp(0,-H/2,W,H,16):rp(-W,-H/2,W,H,16),C.paper)+[...Array(Math.floor((H-70)/46))].map((_,i)=>P(`M${z>0?26:-W+26},${-H/2+58+i*46}h${W-52}`,'none',C.sageL,3)).join('');
const spine=H=>[...Array(8)].map((_,i)=>RR(-15,-H/2+26+i*(H-64)/7,30,11,5,C.green)).join('');
function notebook(op,W,H,rt,lt=''){let s=RR(-W*(op>.5?1:0)-6,-H/2+8,W*(op>.5?2:1)+14,H+10,20,C.green,'opacity=".15"');const k=Math.cos(pi*op);
 s+=RR(-4,-H/2-9,W+13,H+18,18,C.lilacD)+sheet(1,W,H)+rt;
 if(op>=.5)s+=`<g transform="scale(${Math.abs(k).toFixed(3)} 1)">`+RR(-W-9,-H/2-9,W+13,H+18,18,C.lilacD)+sheet(-1,W,H)+lt+'</g>';
 else s+=`<g transform="scale(${Math.abs(k).toFixed(3)} 1)">`+RR(-4,-H/2-9,W+13,H+18,18,C.lilacD)+RR(W*.2,-H*.24,W*.6,H*.26,12,C.lilacL)+G(W*.5,-H*.11,1,-30,P(leafD(80,26),C.sageD))+RR(W*.86,-H/2-9,20,H+18,0,C.peach)+'</g>';
 return s+spine(H)}
// ---------- суреттер: a — құралу, b — оқиға, t — секунд
const IL={
1(a,b,t){let s='';const q=back(seg(a,0,.6)),v=io(seg(b,.02,.85)),n=Math.round(L(180,1250,v))*1000;
 s+=twk(8,3,-400,400,-380,-280,a,t,[C.peachD,C.lilac,C.paper]);
 let g=RR(-318,-300,636,420,26,C.green)+RR(-296,-278,592,376,12,C.paper);
 g+=RR(-268,-250,320,84,18,C.lilacL)+T(-248,-193,'₸ '+String(n).replace(/\B(?=(\d{3})+$)/g,' '),46,C.ink,'start')+G(166,-208,back(seg(b,.55,.8)),0,RR(-84,-30,168,60,30,C.sageD)+P('M-54,12L-36,-12L-18,12Z',C.paper)+T(24,12,'+24%',30,C.paper));
 const h=[52,74,64,100,120,148,184];h.forEach((z,i)=>{const p=out(st(seg(b,0,.75),i,7,.4)),hh=z*L(.22,1,p)*seg(a,.5,.8);g+=RR(-262+i*76,82-hh,50,hh,10,[C.lilac,C.sage,C.peach][i%3])});
 const pt=h.map((z,i)=>[-237+i*76,52-z]);g+=draw(poly(pt,0),C.green,9,seg(b,.15,.8));h.forEach((z,i)=>g+=O(pt[i][0],pt[i][1],11*back(seg(b,.15+i*.1,.25+i*.1)),C.peachD));
 g+=G(pt[6][0]+8,pt[6][1]-10,back(seg(b,.78,.95)),0,P('M-20,-4L6,-30L26,2',"none",C.green,9));
 s+=G(0,20,q,0,g+P('M-318,120H318L392,196Q394,212 376,212H-376Q-394,212 -392,196Z',C.sage)+P('M-90,120H90L78,146H-78Z',C.sageD));
 // тиындар
 [[-330,300,6],[-210,300,4],[330,300,9],[215,300,6]].forEach((c,j)=>{for(let i=0;i<c[2];i++){const p=st(seg(b,.05+j*.05,.9),i,c[2],.35);if(p>0)s+=G(c[0],L(-420,c[1]-i*22,p*p),1,0,E(0,4,56,19,C.peachD)+E(0,-5,56,19,C.peach)+E(0,-5,36,11,C.peachL))}});
 for(let i=0;i<5;i++){const k=st(seg(b,.2,1),i,5,.4);if(k>0&&k<1)s+=T(-240+i*120,L(-300,-400,k),'₸',46,C.peachD,'middle','Onest',700,`opacity="${f(Math.sin(k*pi))}"`)}
 return s},
2(a,b,t){let s='';const q=back(seg(a,0,.6));
 // интернет-дүкен витринасы
 let g=RR(-320,-300,640,392,24,C.green,'opacity=".13" transform="translate(0 12)"')+RR(-320,-300,640,392,24,C.paper);
 const it=[G(0,14,.62,0,vase(0,0)),G(0,0,1,0,RR(-44,-26,88,72,18,C.peachD)+P('M44,-8h14a18,18 0 0,1 0,38h-14','none',C.peachD,11)+steam(0,-36,t,.8,C.sage)),G(0,4,1,0,P('M-52,-28H52L62,62H-62Z',C.sageD)+P('M-24,-26v-14a24,24 0 0,1 48,0v14','none',C.green,8)+G(0,18,1,-30,P(leafD(44,16),C.sageL)))];
 it.forEach((o,i)=>{const p=back(st(seg(a,.35,1),i,3,.5));g+=G(-200+i*200,-46,p,0,RR(-86,-92,172,184,20,[C.lilacL,C.peachL,C.sageL][i])+o)+RR(-262+i*200,60,L(0,124,p),14,7,C.sageL)});
 for(let i=0;i<8;i++){const p=out(st(seg(a,.1,.8),i,8,.5));g+=P(`M${-340+i*85},-312h85v${f(74*p)}a42.5,42.5 0 0,1 -85,0Z`,i%2?C.paper:C.peachD)}
 g+=RR(-346,-330,692,26,10,C.green);s+=G(0,-10,q,0,g);
 // тапсырыстар
 [[-345,-215,1],[345,-215,2],[-352,-60,3],[352,-40,4]].forEach((c,i)=>{const p=back(st(seg(b,.02,.6),i,4,.35));if(p>0){const w=st(seg(b,.02,.6),i,4,.35);s+=G(c[0]*.95,c[1]-(1-w)*30,p,Math.sin(w*20)*(1-w)*18,O(0,0,48,C.lilacD)+P('M-20,14C-14,4 -18,-22 0,-24S14,4 20,14Z',C.paper)+O(0,20,7,C.paper)+O(34,-34,24,C.peachD)+T(34,-24,'+'+c[2],27,C.paper))}});
 // конвейер мен қораптар
 s+=RR(-420,316,840,34,17,C.green)+[...Array(9)].map((_,i)=>G(-384+i*96,333,1,t*160,O(0,0,11,C.sage)+P('M-7,0H7','none',C.green,4))).join('');
 for(let i=0;i<4;i++){const x=-560+((b*730+i*0)-i*0)+[-0,-250,-500,-750][i]+560*seg(b,0,.55)*.55,X=Math.min(x,300-i*212),cz=1-io(seg(X,-330,-120));if(X>-520)s+=clip('M-430,-400H430V400H-430Z',G(X,316,1,0,(cz>.05?G(0,-150-90*seg(cz,.3,1),.42,0,it[i%3]):'')+gbox(172,150,cz)+(cz<.05?RR(-86,-150,172*seg(X,-120,-40),22,0,C.lilacD):'')))}
 return s},
3(a,b,t){let s='';const ky=io(seg(a,.35,1)),tu=io(seg(b,.02,.14)),op=io(seg(b,.14,.34)),ex=io(seg(b,.44,.62));
 // үй есігі
 if(ex<1){let g=P(lin(archP(620,740)),C.lilacL)+[...Array(7)].map((_,i)=>P(`M${-250+(i%2)*130+Math.floor(i/2)*110-60},${-90+i*62}h54`,'none',C.lilac,9)).join('');
  g+=P(lin(archP(392,620)),C.green)+`<g transform="translate(0 30)">`+P(lin(archP(332,560)),C.peachL)+glow(0,30,320,op,C.peach);
  const w=1-op*.82;g+=`<g transform="translate(-166 0) scale(${w.toFixed(3)} 1) translate(166 0)">`+P(lin(archP(332,560)),C.sageD)+RR(-112,-140,100,150,14,'none',`stroke="${C.sage}" stroke-width="7"`)+RR(12,-140,100,150,14,'none',`stroke="${C.sage}" stroke-width="7"`)+RR(-112,46,224,170,14,'none',`stroke="${C.sage}" stroke-width="7"`)+O(124,30,22,C.peach)+O(124,30,7,C.green)+'</g></g>'+RR(-250,340,500,30,8,C.green2);
  s+=G(0,-10,back(seg(a,0,.6)),0,g);
  const kx=L(560,146,ky);if(op<.4)s+=G(kx,50,1,0,`<g transform="scale(1 ${Math.cos(tu*pi*.5)<.25?.25:f(Math.cos(tu*pi*.5))})">`+RR(0,-11,170,22,9,C.peachD)+P('M22,8v30h20v-16h14v16h20v-30Z',C.peachD)+O(214,0,58,C.peachD)+O(214,0,28,C.lilacL)+'</g>'+G(262,30,1,Math.sin(t*5)*10,P('M0,0q10,26 0,46','none',C.green,6)+P('M-28,46h56v44h-56Z',C.paper)+P('M-38,52L0,18L38,52Z',C.lilacD)+RR(-9,62,18,28,2,C.lilacD)),1-seg(op,.1,.4))}
 // есіктен шыққан жарық жаңа көрініске айналады
 if(ex>0){const D=lin(archP(L(332,860,ex),L(560,800,ex)).map(z=>[z[0],z[1]+L(20,0,ex)])),dr=out(seg(b,.54,.98)),X=L(-760,20,dr);
  let g=`<rect x="-440" y="-420" width="880" height="860" fill="${C.sageL}"/>`+O(250,-230,L(0,74,ex),C.peach)+cloud(-240+t*9,-250,1,C.paper)+cloud(70+t*6,-180,.7,C.paper);
  g+=P(`M-460,130Q-240,-30 -20,80T460,40V440H-460Z`,C.sage,'none',0,`transform="translate(${f(dr*-34)} 0)"`);
  g+=G(-190-dr*20,120,back(seg(b,.5,.72)),0,RR(-120,-150,240,190,6,C.paper)+P('M-152,-146L0,-268L152,-146Z',C.peachD)+RR(-26,-64,56,104,28,C.sageD)+RR(-96,-104,52,52,8,C.lilac)+RR(52,-104,52,52,8,C.lilac)+RR(66,-252,30,64,3,C.green));
  g+=leaf(210-dr*20,166,-90,150,44,C.sageD,seg(b,.5,.75))+leaf(300-dr*20,166,-84,110,34,C.green2,seg(b,.55,.8));
  g+=`<rect x="-460" y="160" width="920" height="300" fill="${C.green2}"/>`+[...Array(8)].map((_,i)=>RR(-560+i*160-((1-dr)*-900)%160,300,84,12,6,C.sage)).join('');
  g+=[0,1,2].map(i=>P(`M${f(X-260-i*30)},${120+i*44}h${-120*(1-dr)*2}`,'none',C.paper,8,`opacity="${f(1-dr)}"`)).join('');
  g+=G(X,226+Math.sin(t*22)*2*(1-dr),1.12,(1-dr)*0-Math.sin(seg(b,.86,1)*pi*2)*1.5,car(t,X*1.36));
  s+=clip(D,g)}
 return s},
4(a,b,t){let s='';const q=back(seg(a,0,.6)),fl=io(seg(b,.12,.95));
 let g=RR(-410,-320,820,470,34,C.green,'opacity=".12" transform="translate(0 12)"')+clip(rp(-410,-320,820,470,34),RR(-410,-320,820,470,0,C.lilacL)+[...Array(6)].map((_,i)=>P(`M-410,${-250+i*78}H410`,'none',C.lilac,3,'opacity=".6"')+P(`M${-330+i*132},-320V150`,'none',C.lilac,3,'opacity=".6"')).join('')+`<g transform="translate(${f(-t*5)} 0)">`+G(-250,-160,1,0,P(poly([[-120,-60],[-20,-96],[90,-60],[70,0],[10,30],[30,90],[-20,150],[-60,70],[-110,30]]),C.sage))+G(60,-170,1,0,P(poly([[-70,-60],[20,-90],[150,-80],[260,-50],[280,20],[190,60],[140,120],[80,60],[10,80],[-50,30]]),C.peach))+G(30,30,1,0,P(poly([[-60,-50],[30,-60],[70,0],[20,90],[-20,80]]),C.sageD,'none',0,'opacity=".8"'))+G(310,70,1,0,P(poly([[-60,-30],[20,-46],[60,0],[10,40],[-50,24]]),C.sage))+'</g>');
 const Q=[[-300,70],[-215,-150],[-20,-40],[90,-210],[300,-80]],pts=bz([[Q[0],[-330,-60],[-290,-170],Q[1]],[Q[1],[-140,-130],[-90,-20],Q[2]],[Q[2],[40,-60],[20,-190],Q[3]],[Q[3],[170,-230],[250,-180],Q[4]]],20),n=fl*(pts.length-1),m=Math.min(pts.length-2,Math.floor(n)),X=L(pts[m][0],pts[m+1][0],n-m),Y=L(pts[m][1],pts[m+1][1],n-m),an=Math.atan2(pts[m+1][1]-pts[m][1],pts[m+1][0]-pts[m][0])*180/pi;
 if(fl>0)g+=P('M'+pts.slice(0,m+1).concat([[X,Y]]).map(z=>f(z[0])+','+f(z[1])).join('L'),'none',C.green,7,'stroke-dasharray="3 17"');
 Q.forEach((z,i)=>g+=pin(z[0],z[1],i==0?seg(a,.6,1):seg(fl,i/4-.04,i/4+.1),[C.lilacD,C.peachD,C.green,C.peachD,C.lilacD][i]));
 s+=G(0,-20,q,0,g);
 if(a>.6)s+=G(X,Y-20-Math.sin(fl*pi)*14,back(seg(a,.6,1)),0,G(16,44,1,an*.6,E(0,0,46,9,C.green,'opacity=".14"'))+plane(1.12,an*.75));
 // паспорт ашылып, билет шығады
 const pq=back(seg(a,.3,.9)),po=io(seg(b,.02,.3)),tk=out(seg(b,.2,.5));
 s+=G(L(-60,170,tk),L(320,262,tk),pq,L(-6,7,tk),RR(-170,-66,340,140,16,C.green,'opacity=".12"')+RR(-170,-74,340,140,16,C.peachD)+RR(76,-74,94,140,16,C.peach)+P('M76,-70V62','none',C.paper,5,'stroke-dasharray="2 13"')+G(-86,-22,.74,0,plane(1,0))+T(-90,42,'ALA → …',28,C.paper).replace('ALA → …','2027')+[...Array(9)].map((_,i)=>RR(94+i*7,-44,3+i%3,80,0,C.green)).join(''),tk>0?1:0);
 let pp=RR(0,-120,176,240,14,C.sageD)+RR(0,-112,166,224,8,C.paper);
 [[52,-52,C.lilacD,-14],[112,20,C.peachD,12],[54,62,C.sageD,8]].forEach((z,i)=>{const k=st(seg(b,.4,.85),i,3,.4);if(k>0)pp+=G(z[0],z[1],L(1.9,1,out(k)),z[3],O(0,0,35,'none',`stroke="${z[2]}" stroke-width="6" opacity="${f(k)}"`)+P(STAR,z[2],'none',0,`opacity="${f(k)}"`))});
 const kk=Math.cos(pi*po);pp+=`<g transform="scale(${Math.abs(kk).toFixed(3)} 1)">`+(po<.5?RR(0,-120,176,240,14,C.green2)+O(88,-20,44,'none',`stroke="${C.peach}" stroke-width="7"`)+P('M44,-20H132M88,-64Q58,-20 88,24Q118,-20 88,-64','none',C.peach,5)+RR(44,62,88,12,6,C.peach):RR(-176,-120,176,240,14,C.sageD)+RR(-166,-112,166,224,8,C.paper)+G(-84,-34,.62,0,O(0,0,72,C.lilacL)+clip(cdisc(0,0,72),G(0,18,.8,0,woman(C.peach,C.sageD))))+RR(-138,38,110,12,6,C.sage)+RR(-138,64,76,12,6,C.sageL))+'</g>';
 s+=G(-205,L(480,248,pq),1,-5,G(0,10,1,0,E(0,122,180,12,C.green,'opacity=".12"'))+pp);
 return s},
5(a,b,t){let s='';
 s+=twk(10,8,-400,400,-390,-250,seg(b,.4,1),t,[C.peachD,C.lilacD,C.paper]);
 // әдет трекері
 let g=RR(-150,-190,300,380,26,C.green,'opacity=".13" transform="translate(0 10)"')+RR(-150,-190,300,380,26,C.paper)+RR(-120,-164,150,18,9,C.sage);
 for(let r=0;r<5;r++){g+=G(-104,-106+r*62,1,0,O(0,0,20,[C.lilac,C.peach,C.sage,C.lilac,C.peach][r])+G(0,0,.5,0,[P('M0,-22C16,4 20,12 20,18A20,20 0 0,1 -20,18C-20,12 -16,4 0,-22Z',C.green),P(lin(heartP(26)),C.green),P(STAR,C.green),P('M-20,-16V18Q-8,10 0,18Q8,10 20,18V-16Q8,-24 0,-16Q-8,-24 -20,-16Z',C.green),P(cdisc(0,0,18),C.green)][r]));for(let c=0;c<4;c++){const k=st(seg(b,0,.8),r*4+c,20,.12);g+=RR(-66+c*48,-124+r*62,36,36,10,C.sageL)+(k>0?G(-48+c*48,-106+r*62,back(k),0,RR(-18,-18,36,36,10,C.sageD)+tickM(0,0,.72,C.paper,k,9)):'')}}
 s+=G(L(-520,-238,back(seg(a,.05,.7))),-60,1,-5,g);
 // күнтізбе
 let c=RR(-140,-150,280,300,24,C.green,'opacity=".13" transform="translate(0 10)"')+RR(-140,-150,280,300,24,C.paper)+P('M-140,-90V-126a24,24 0 0,1 24,-24H116a24,24 0 0,1 24,24V-90Z',C.lilacD)+T(0,-104,'2027',40,C.paper)+[-80,80].map(x=>RR(x-6,-172,12,40,6,C.green)).join('');
 for(let i=0;i<20;i++){const x=-100+i%5*50,y=-52+Math.floor(i/5)*50,k=st(seg(b,.1,.9),i,20,.12);c+=O(x,y,15,C.lilacL)+(k>0?O(x,y,17*back(k),i%4==3?C.peachD:C.sageD)+tickM(x,y,.56,C.paper,k,10):'')}
 s+=G(L(540,252,back(seg(a,.15,.8))),-110,1,5,c);
 // кітаптар мен өсіп шыққан гүл
 [[330,58,C.green2,C.peach],[290,50,C.peachD,C.peachL],[318,54,C.lilacD,C.lilacL],[262,48,C.sageD,C.sageL]].forEach((z,i)=>{const p=st(seg(a,.2,1),i,4,.45);if(p>0)s+=G([0,12,-8,6][i],L(-420,368-[0,58,108,162][i],p*p)+0,1,[0,-1.5,1,-2][i]*p,book(...z))});
 const gr=io(seg(b,.12,.8)),top=L(156,-150,gr);s+=draw(`M6,158C-10,90 20,0 6,-150`,C.sageD,13,gr)+leaf(4,70,-28,100*1,28,C.sageD,seg(gr,.35,.7))+leaf(4,30,-152,92,26,C.sage,seg(gr,.45,.8));
 s+=G(6,top,gr>.02?L(.25,1,gr):0,Math.sin(t*1.3)*4,flower(118,C.peachD,C.green,seg(b,.55,.95),9)+G(0,0,1,20,flower(76,C.paper,C.lilacD,seg(b,.68,1),8))+(b<.6?P('M-26,10Q-24,-34 0,-40Q24,-34 26,10Q0,28 -26,10Z',C.sageD,'none',0,`opacity="${f(1-seg(b,.5,.6))}"`):''));
 return s},
7(a,b,t){let s='';const mv=io(seg(b,.12,.42)),un=io(seg(b,.28,.85)),su=io(seg(b,.2,1));
 let g=RR(-430,-400,860,800,40,C.sageL)+P('M-430,190H430V360a40,40 0 0,1 -40,40H-390a40,40 0 0,1 -40,-40Z','#C9D3BE');
 // терезе
 const w=G(-190,-170,1,0,P(lin(archP(300,390)),C.paper)+clip(lin(archP(258,348)),RR(-140,-190,280,380,0,hex(C.lilacL,C.peachL,su))+glow(40,-60,L(80,210,su),1.3,C.peach)+O(40,-60,L(30,46,su),C.peach)+P('M-140,90Q-40,30 40,80T160,60V200H-140Z',C.sage)+cloud(-60+t*7,-90,.5,C.paper))+P('M0,-172V172M-126,30H126','none',C.paper,11)+RR(-172,186,344,22,8,C.peach));
 g+=w;g+=G(300,-120,back(seg(a,.4,.9)),0,RR(-70,0,140,14,5,C.peachD)+G(26,0,1,0,P('M-26,0L-20,-44H20L26,0Z',C.lilacD)+leaf(0,-40,-120,70,20,C.sageD,1)+leaf(0,-40,-62,74,20,C.green2,1)+leaf(0,-40,-92,84,20,C.sageD,1)));
 g+=G(150,L(70,176,1),1,0,sh(150*un,16,210))+G(130,128,1,0,rug(270,470,un,seg(b,.2,.3)));
 // күн сәулесі
 g+=`<g opacity="${f(.62*su)}">`+P('M-300,-330L-80,-330L330,400H-60Z',C.peachL,'none',0,'opacity=".6"')+P('M-190,-330L-90,-330L300,400H130Z',C.paper,'none',0,'opacity=".5"')+'</g>'+twk(12,14,-120,240,-150,330,su,t,[C.paper,C.peach]);
 s+=G(0,0,L(.92,1,out(seg(a,0,.7))),0,clip(rp(-430,-400,860,800,40),g),seg(a,0,.35));
 // телефон: намаз уақыты → шетке қойылады
 const pc=RR(-140,-250,280,500,0,C.green2)+G(0,30,1,0,P('M-140,220V120H-84V70Q-84,8 0,-38Q84,8 84,70V120H140V220Z',C.green)+P('M0,-38V-62','none',C.peach,5)+cres(0,-78,15,.9,C.peach,-60)+P('M-120,120V20l12,-26l12,26V120ZM96,120V20l12,-26l12,26V120Z',C.green))+T(0,-130,'Бесін',44,C.peachL,'middle','Lora')+T(0,-76,'13:05',62,C.paper)+[0,1].map(i=>{const k=(t*.8+i*.5)%1;return O(0,-196,18+k*30,'none',`stroke="${C.peach}" stroke-width="4" opacity="${f((1-k)*(1-mv))}"`)}).join('')+P('M-13,-188C-9,-194 -12,-212 0,-213S9,-194 13,-188Z',C.peach);
 s+=G(L(0,-288,mv),L(L(520,20,back(seg(a,.25,.9))),268,mv),L(1.18,.5,mv),L(Math.sin(t*26)*1.6*seg(a,.9,1)*(1-seg(b,0,.12)),-82,mv),phone(280,500,pc,C.green));
 return s},
8(a,b,t){let s='';const M=['Қаңтар','Ақпан','Наурыз','Сәуір','Мамыр','Маусым','Шілде','Тамыз','Қыркүйек','Қазан','Қараша','Желтоқсан'],q=back(seg(a,0,.6)),pr=io(seg(b,.1,1))*11,mi=Math.min(11,Math.floor(pr+.0001)),fr=pr-mi,u=io(seg(a,.5,1)*.35+seg(b,0,.14)*.65);
 s+=glow(0,170,L(150,430,u),u,C.peachL);
 // айлар ауысатын күнтізбе
 const cb=(i,o=1)=>T(0,20,M[i],i==8||i==11?50:58,i==1?C.peachD:C.ink,'middle','Lora')+[...Array(12)].map((_,j)=>O(-165+j*30,62,j<=i?9:6,j<=i?(j==1?C.peachD:C.sageD):C.sageL)).join('');
 const top=clip('M-230,-120H230V-6H-230Z',RR(-215,-90,430,190,24,C.paper)),half=(i,lo)=>clip(lo?'M-230,-1H230V120H-230Z':'M-230,-120H230V0H-230Z',RR(-215,-90,430,190,24,C.paper)+cb(i));
 let c=RR(-215,-82,430,196,24,C.green,'opacity=".14"');const nx=Math.min(11,mi+1),fp=io(seg(fr,.35,1));
 c+=half(nx,0)+half(mi,1);if(fp<.5)c+=`<g transform="scale(1 ${(1-fp*2).toFixed(3)})">${half(mi,0)}</g>`;else c+=`<g transform="scale(1 ${(fp*2-1).toFixed(3)})">${half(nx,1)}</g>`;
 c+=P('M-215,0h34M181,0h34','none',C.sage,5)+RR(-215,-128,430,52,20,C.lilacD)+T(0,-92,'2027',34,C.paper)+[-130,130].map(x=>RR(x-7,-150,14,46,7,C.green)).join('');
 s+=G(0,-232,q,0,c);
 s+=G(0,166,1.24,0,quran(u,t,back(seg(a,.1,.8)),b>.12?io(seg(b,.14,1)):-1,3));
 for(let i=0;i<12;i++){const k=((t*.17+i/12)%1);s+=G(Math.sin(i*2.4)*L(60,330,k),L(80,-110,k),(.3+rnd(i)*.5)*Math.sin(k*pi)*u,t*20+i*30,P(STAR,i%2?C.paper:C.peach))}
 return s},
9(a,b,t){let s='';const mv=io(seg(b,.38,.62)),sp=1-seg(b,.26,.4),sc=(t<2.4?t*620:1488)*1,hr=L(6,2,io(seg(b,.3,.8)));
 // телефон: тоқтаусыз скролл
 let c=RR(-150,-280,300,560,0,C.lilacL);const H=250,off=(t*560*1)*(sp>0?1:0)+(sp<=0?0:0);
 for(let i=-1;i<4;i++){const y=-230+i*H-(sp>0?(t*760)%H:90),id=Math.floor((sp>0?t*760:0)/H)+i;c+=G(0,y,1,0,RR(-130,0,260,226,22,C.paper)+O(-98,32,18,[C.peach,C.lilac,C.sage][((id%3)+3)%3])+RR(-68,24,110,14,7,C.sageL)+RR(-112,62,224,112,14,[C.sage,C.peachD,C.lilacD,C.peach][((id%4)+4)%4])+G(-94,198,.5,0,P(lin(heartP(26)),C.peachD))+RR(-66,192,80,12,6,C.sageL))}
 c+=`<rect x="-150" y="-280" width="300" height="560" fill="${C.green}" opacity="${f(.72*mv)}"/>`;
 if(sp>.0&&b<.38)c+=G(96,L(150,-70,(t*3.04)%1),1,0,O(0,0,30,C.green,`opacity="${f(.32*Math.sin(((t*3.04)%1)*pi))}"`));
 const X=L(-130,-292,mv);
 // экран уақыты
 const gx=L(252,-60,mv),gy=L(-150,-250,mv),R=112,fr=hr/6,ar=2*pi*fr*.999;
 s+=G(gx,gy,back(seg(a,.35,.9)),0,O(0,8,R+24,C.green,'opacity=".12"')+O(0,0,R+24,C.paper)+O(0,0,R,'none',`stroke="${C.sageL}" stroke-width="22"`)+P(`M0,${-R}A${R},${R} 0 ${fr>.5?1:0},1 ${f(Math.sin(ar)*R)},${f(-Math.cos(ar)*R)}`,'none',hex(C.sageD,C.peachD,fr),22)+T(0,14,Math.round(hr)+' сағ',50,C.ink)+T(0,-34,'Экран',26,C.sageD,'middle','Onest',600));
 s+=G(L(-600,X,back(seg(a,0,.6))),L(30,60,mv),L(1.08,.6,mv),L(-3,-16,mv),phone(300,560,c));
 // орнына Құран мен тасбих
 const kq=seg(b,.5,1);if(kq>0)s+=glow(130,130,360*out(kq),1.1,C.peachL)+G(130,140,1.02,0,quran(io(seg(b,.62,.88)),0,back(seg(b,.5,.7)),-1,0))+G(150,330,back(seg(b,.6,.8)),0,'')+G(300,-190,.92,8,tasbih(104,t,seg(b,.66,1)));
 return s},
10(a,b,t){let s='';const pr=seg(b,.16,.24),ex=io(seg(b,.22,.46));
 if(ex<1){const rg=[0,1,2].map(i=>{const k=(t*.75+i/3)%1;return O(0,-90,96+k*110,'none',`stroke="${C.peachD}" stroke-width="6" opacity="${f((1-k)*.7*(1-ex))}"`)}).join('');
  const c=RR(-180,-330,360,660,0,C.peachL)+rg+G(0,-90,1,0,momFace(1.05))+T(0,72,'Анашым',56,C.ink,'middle','Lora')+[0,1,2].map(i=>O(-24+i*24,108,6+3*Math.sin(t*6-i),C.sageD)).join('')+G(-88,232,1,0,O(0,0,48,C.peachD)+G(0,0,1,135,P('M-24,-12C-16,-24 -8,-14 -8,-6C-8,0 -14,2 -10,8C-4,18 2,20 8,16C14,12 24,18 20,24C6,40 -40,2 -24,-12Z',C.paper)))+G(88,232,(1+.07*Math.sin(t*9))*(1-.18*Math.sin(pr*pi)),0,O(0,0,48,C.sageD)+G(0,0,1,0,P('M-24,-12C-16,-24 -8,-14 -8,-6C-8,0 -14,2 -10,8C-4,18 2,20 8,16C14,12 24,18 20,24C6,40 -40,2 -24,-12Z',C.paper)));
  s+=G(0,L(560,0,back(seg(a,0,.7))),1.06,Math.sin(t*34)*1.7*(b<.16?seg(a,.8,1):0),phone(360,660,c))}
 // дастарқан басы
 if(ex>0){const e=i=>back(seg(b,.34+i*.06,.56+i*.06)),bo=i=>Math.sin(t*1.7+i*1.4)*3,po=io(seg(b,.6,.75))-io(seg(b,.92,1));
  let g=RR(-440,-420,880,860,0,C.cream)+P('M-440,-420H440V-200Q0,-150 -440,-200Z',C.peachL)+G(0,-300,1,Math.sin(t*.9)*1.5,P('M0,-130V-40','none',C.green,6)+P('M-96,20C-90,-44 -40,-50 0,-50S90,-44 96,20Z',C.peachD)+glow(0,40,240,.9,C.peach));
  g+=G(-300,-190,1,0,RR(-66,-74,132,148,10,C.sageD)+RR(-52,-60,104,120,4,C.sageL)+G(0,40,1,0,leaf(0,0,-90,78,20,C.sageD,1)+leaf(0,0,-50,60,16,C.green2,1)+leaf(0,0,-130,60,16,C.green2,1)))+G(300,-190,1,0,RR(-66,-74,132,148,10,C.lilacD)+RR(-52,-60,104,120,4,C.lilacL)+star8(30,C.lilacD)+star8(17,C.peach));
  [[-292,40,1.02,()=>man(C.green2,'',1)],[-100,8,1.02,()=>woman(C.lilacD,C.peachD)],[98,14,.98,()=>woman(C.sageD,C.lilac)],[290,44,1,()=>man(C.peachD,'#5B4436',0)]].forEach((z,i)=>g+=G(z[0],L(300,z[1]+bo(i),e(i)),z[2],Math.sin(t*1.1+i*2)*1.6,z[3]()));
  const te=back(seg(b,.38,.6));g+=G(0,L(520,0,te),1,0,E(0,226,424,88,C.green,'opacity=".12"')+E(0,206,424,86,C.lilacD)+E(0,196,424,84,C.paper)+E(0,196,372,66,'none',`stroke="${C.peach}" stroke-width="6" stroke-dasharray="2 16"`)+P('M-424,200V440H424V200Q0,360 -424,200Z',C.lilac,'none',0,'opacity=".9"')+[...Array(11)].map((_,i)=>{const x=-360+i*72;return G(x,274+58*Math.sqrt(1-(x/440)**2)-30,.8,0,P(STAR,C.paper))}).join(''));
  const it=(i,x,y,c)=>G(x,y,back(seg(b,.5+i*.05,.64+i*.05)),0,c);const kese=E(0,20,40,9,C.green,'opacity=".15"')+P('M-36,-16H36Q34,20 0,20T-36,-16Z',C.lilacL)+E(0,-16,36,10,C.paper)+E(0,-15,29,7,'#C98D64');
  g+=it(0,-250,190,kese)+it(1,-126,226,kese)+it(2,262,192,kese)+it(3,148,228,kese)+steam(-250,158,t,.7*seg(b,.7,.9),C.sage)+steam(262,160,t+1,.7*seg(b,.7,.9),C.sage);
  g+=it(2,-10,236,E(0,14,92,20,C.peachD)+E(0,8,92,19,C.peachL)+[[-44,0],[-14,4],[18,2],[48,0],[-30,-20],[4,-22],[34,-20],[2,-40]].map(z=>E(z[0],z[1],22,15,'#D9995F')+E(z[0]-4,z[1]-5,10,4,'#EDBE8C')).join(''));
  g+=G(L(44,96,po),L(150,112,po),back(seg(b,.52,.68)),L(0,26,po),P('M-46,40C-66,-6 -44,-38 0,-38S66,-6 46,40Z',C.peachD)+P('M44,-2C74,-8 66,-34 88,-38L92,-28C78,-20 84,14 48,20Z',C.peachD)+P('M-46,-14C-92,-26 -88,30 -48,24','none',C.peachD,11)+E(0,-39,26,7,C.green)+O(0,-52,9,C.green)+G(0,6,.6,0,star8(20,C.peachL)));
  if(po>.7)g+=P('M196,122Q212,160 206,212','none','#C98D64',7);
  s+=clip(L(0,1,ex)>=1?rp(-430,-410,860,820,40):cdisc(L(93,0,ex),L(246,0,ex),L(50,640,ex)),clip(rp(-430,-410,860,820,40),g))}
 return s},
11(a,b,t){let s='';const tx='Мені кешірші',ty=seg(b,.04,.36),n=Math.floor(ty*tx.length+.001),sd=io(seg(b,.4,.52)),he=io(seg(b,.58,.86)),R=128*(1+.03*Math.sin(t*4.5)*he);
 const c=RR(-190,-340,380,680,0,C.lilacL)+RR(-190,-340,380,104,0,C.paper)+O(-132,-272,30,C.peach)+O(-132,-280,11,C.paper)+P('M-154,-252Q-132,-276 -110,-252Z',C.paper)+RR(-86,-290,130,15,7,C.sage)+RR(-86,-264,80,12,6,C.sageL)+G(-52,-178,1,0,P(lin(bub(200,62,1)),C.paper)+lns(130,2,C.sage))+G(52,-88,1,0,P(lin(bub(190,58,-1)),C.sage)+lns(110,2,C.green2));
 // хат жолы, пернетақта
 let k=RR(-190,150,380,190,0,'#D8D1E8');const ks=10;for(let r=0;r<3;r++)for(let i=0;i<9-r;i++){const id=r*10+i,on=ty>0&&ty<1&&Math.floor(rnd(n*3+1)*24)==(r*9+i);k+=RR(-176+r*20+i*39.5,164+r*56,32,44,8,on?C.peach:C.paper)}
 k+=RR(-172,82,290,56,28,C.paper)+(sd<=0?T(-148,120,tx.slice(0,n),32,C.ink,'start','Onest',600)+(Math.sin(t*9)>0||ty<1&&ty>0?RR(-146+n*20.4,94,4,32,2,C.peachD):''):'')+G(152,110,1-.2*Math.sin(seg(b,.37,.43)*pi),0,O(0,0,28,ty>=1?C.peachD:C.lilac)+P('M-11,-11L15,0L-11,11L-6,0Z',C.paper));
 const bb=sd>0?G(L(-20,28,sd),L(110,12,sd),L(.8,1,sd),0,P(lin(bub(286,76,-1)),C.peachD)+T(-10,13,tx,34,C.paper,'middle','Onest',650)+(b>.54?tickM(114,12,.5,C.paper,seg(b,.54,.58),8)+tickM(126,12,.5,C.paper,seg(b,.58,.62),8):'')):'';
 s+=glow(265,-20,L(0,330,he),he*1.1,C.peach);
 s+=G(L(-640,-165,back(seg(a,0,.65))),0,1.04,-3,phone(380,680,c+k+bb));
 // жүрек
 const hx=272,hy=-10,D=poly(heartP(R)),cc=hex('#B99A8D',C.peachD,he),gp=(1-he)*14,q=back(seg(a,.4,1));
 if(sd>0&&he<=0||b>.5&&b<.62)for(let i=0;i<7;i++){const w=seg(b,.5+i*.008,.6+i*.008);if(w>0&&w<1)s+=G(L(-20,hx,w),L(0,hy,w)-Math.sin(w*pi)*110,.7*Math.sin(w*pi),w*200,P(leafD(40,14),i%2?C.peachD:C.sageD))}
 [-1,1].forEach(z=>{const id='hz'+(uid++);s+=G(hx+z*gp,hy,q,z*gp*.5,`<clipPath id="${id}"><path d="M${z*300},-300H0L-6,-92L18,-52L-16,-14L20,24L-8,60L8,104V300H${z*300}Z"/></clipPath><g clip-path="url(#${id})">${P(D,cc)}</g>`+(z<0?clip(D,P(`M${-R*.72},${-R*.2}Q${-R*.78},${-R*.62} ${-R*.44},${-R*.66}`,'none',C.peachL,11,`opacity="${f(.2+.6*he)}"`)):''))});
 if(he<1&&q>.5)s+=G(hx,hy,1,0,P(CR,'none',C.green,9*(1-he)));
 if(he>0)s+=[[-2,-68,25],[2,-32,-30],[4,8,30],[6,42,-28],[0,78,20]].map((z,i)=>G(hx+z[0],hy+z[1],back(st(seg(b,.58,.86),i,5,.4)),z[2],P('M-15,0H15','none',C.paper,8))).join('');
 [[150,-190,.7],[380,-160,.9],[392,110,.7],[180,160,.8],[300,190,1]].forEach((z,i)=>s+=G(z[0],z[1]+Math.sin(t*2+i)*4,z[2]*back(st(seg(b,.72,1),i,5,.5)),i*30+t*6,flower(38,i%2?C.lilac:C.paper,C.peachD,1,6)));
 return s},
12(a,b,t){let s='';const tg=io(seg(b,.1,.18)),pr=seg(b,.24,.3),ok=seg(b,.3,.4),ex=io(seg(b,.42,.6));
 if(ex<1){const c=RR(-180,-330,360,660,0,C.lilacL)+G(0,-196,1,0,O(0,0,70,hex(C.peach,C.lilacD,tg))+(tg<.5?G(0,0,1-tg*2,0,O(0,-14,24,C.paper)+P('M-42,44C-38,14 38,14 42,44Z',C.paper)):G(0,0,tg*2-1,-45,G(-46,0,1,0,P(leafD(92,34),C.sageL)+P('M12,0H76','none',C.sageD,5)))))+T(0,-68,Math.round(10*io(seg(a,.5,1)))+(a>.5?' 000 ₸':' ₸'),62,C.ink)
   +G(0,34,1,0,RR(-140,-40,280,80,24,C.paper)+T(-116,12,'Жасырын',33,C.ink,'start','Onest',600)+RR(48,-23,76,46,23,hex(C.sageL,C.sageD,tg))+O(L(71,101,tg),0,18,C.paper))
   +(ok<=0?G(0,164,1-.1*Math.sin(pr*pi),0,RR(-140,-42,280,84,42,C.peachD)+P('M-34,0H26M6,-20L28,0L6,20','none',C.paper,10)):G(0,164,1,0,RR(L(-140,-54,io(ok)),-54,L(280,108,io(ok)),108,54,C.sageD)+tickM(0,0,1.7,C.paper,seg(ok,.4,1),8)));
  s+=G(0,L(620,0,back(seg(a,0,.7))),1.06,0,phone(360,660,c,C.sage))+(ok>0?[...Array(8)].map((_,i)=>{const n=i*pi/4,r=out(ok)*300;return G(Math.cos(n)*r,170+Math.sin(n)*r*.7,(1-ok)*1.2,n*57,P(leafD(44,14),i%2?C.peach:C.sage))}).join(''):'')}
 // кешкі есік алды
 if(ex>0){const dl=io(seg(b,.84,1)),bx=out(seg(b,.58,.76));
  let g=RR(-440,-420,880,860,0,'#2A4F5A').replace('#2A4F5A','#3B3F63')+twk(24,60,-420,420,-400,-150,1,t,[C.paper,C.peachL,C.lilac])+cres(-300,-300,46,1,C.peachL)+cloud(250-t*6,-330,.8,'#565A85');
  g+=RR(-250,-270,680,560,0,C.lilacD)+P('M-290,-262L90,-430H470V-262Z',C.sageD)+[...Array(6)].map((_,i)=>P(`M${-190+(i*137)%560},${-190+i*74}h58`,'none','#7F6BB0',9)).join('');
  // есік пен терезе
  g+=RR(-66,-190,250,480,20,C.green)+RR(-46,-170,210,460,10,C.peachL)+glow(60,60,360,dl*1.2,C.peach);
  g+=`<g transform="translate(-46 0) scale(${(1-dl*.42).toFixed(3)} 1) translate(46 0)">`+RR(-46,-170,210,460,10,C.sageD)+RR(-18,-138,154,150,10,C.sage)+P('M59,-138V12M-18,-64H136','none',C.sageD,8)+O(134,72,14,C.peach)+'</g>';
  g+=G(316,-40,1,0,RR(-76,-92,152,184,12,C.green)+RR(-62,-78,124,156,6,hex('#F0B98E',C.peachL,dl))+P('M0,-78V78M-62,0H62','none',C.green,8));
  g+=P('M-440,290H440V440H-440Z','#4B4F78')+RR(-110,276,340,30,8,C.sage)+(dl>0?P(`M${f(164-88*dl)},290H164L${f(210)},440H${f(70-150*dl)}Z`,C.peachL,'none',0,`opacity="${f(.5*dl)}"`):'');
  // азық-түлік қорабы
  const items=G(-58,-128,1,-8,P('M-18,40C-26,-30 -14,-74 0,-78S26,-30 18,40Z','#D9995F')+P('M-12,-36l22,-10M-14,-10l28,-12M-14,14l28,-12','none',C.peachL,5))+G(-6,-140,1,0,RR(-26,-46,52,96,6,C.paper)+P('M-26,-46L-14,-72H14L26,-46Z',C.sageL)+RR(-26,-10,52,22,0,C.lilac))+G(52,-126,1,6,leaf(0,30,-100,96,20,C.sageD,1,C.green)+leaf(0,30,-76,92,18,C.sage,1)+leaf(0,30,-124,80,18,C.sage,1))+O(28,-112,24,C.peachD)+P('M28,-134q4,-12 12,-14','none',C.green,5)+O(76,-106,21,C.peachD);
  g+=G(L(-560,-150,bx),392,1.12,0,E(0,2,130,14,C.green,'opacity=".3"')+items+RR(-104,-104,208,104,8,'#DDA77F')+RR(-104,-104,208,20,6,'#C98D64')+P(lin(heartP(24)),C.peachD,'none',0,'transform="translate(0 -42)"'));
  if(bx>.9)g+=twk(8,71,-270,-30,150,260,seg(b,.76,1),t,[C.paper,C.peach]);
  s+=clip(rp(-430,-410,860,820,40),G(0,0,L(1.12,1,ex),0,clip(cdisc(0,L(164,0,ex),L(54,760,ex)),g)))}
 return s},
13(a,b,t){let s='';const d=io(seg(b,0,1)),h=out(seg(a,.3,1));
 let g=RR(-430,-400,860,800,40,'#8F7FB8').replace('#8F7FB8',hex('#A294C8','#E9D9E6',d));
 const sk=clip(lin(archP(560,640)),RR(-300,-340,600,680,0,hex('#5C5590','#F8CDB2',d))+P('M-300,-60Q0,-150 300,-60V340H-300Z',hex('#8574B4','#FBE3D3',d))+twk(22,33,-270,270,-300,-60,1-seg(d,.3,.85),t,[C.paper,C.lilacL])+glow(0,L(210,20,d),L(180,430,d),1.5,C.peach)+O(0,L(210,20,d),72,hex(C.peachD,'#FBE3D3',d))+cloud(-170+t*7,-90,.8,C.paper,.75)+cloud(190-t*6,-170,.6,C.paper,.6)+P('M-300,170Q-160,70 -20,140T300,110V340H-300Z',hex('#4C5A78',C.sage,d))+P('M-300,230Q-60,150 120,210T300,190V340H-300Z',hex('#37506A',C.sageD,d)));
 g+=G(0,-60,1,0,P(lin(archP(620,700)),C.paper)+sk+P('M0,-318V318M-278,70H278','none',C.paper,10)+RR(-340,340,680,26,8,C.peach));
 [-1,1].forEach(z=>g+=P(`M${z*430},-400H${z*220}Q${f(z*(250+Math.sin(t*1.1)*10))},-60 ${f(z*(340+Math.sin(t*1.1+1)*12))},310H${z*430}Z`,C.lilac,'none',0,'opacity=".92"')+[270,320,375].map((x,i)=>P(`M${z*x},-390Q${f(z*(x+18+Math.sin(t*1.1)*8))},-60 ${f(z*(x+50))},300`,'none',C.lilacD,4,'opacity=".4"')).join(''));
 g+=`<g opacity="${f(.55*d)}">`+P('M-110,-240H110L300,400H-300Z',C.peachL,'none',0,'opacity=".55"')+'</g>';
 g+=G(0,400,1,0,`<g transform="scale(1.9 .5)">${rug(300,340,1,1)}</g>`);
 // алақан
 const hy=L(420,62,h)+Math.sin(t*1.3)*5,hd='<g>'+P('M6,214C-10,176 -8,150 6,116C22,76 58,50 84,6C94,-12 118,-4 114,18C112,34 104,46 98,58C116,30 130,2 146,-28C156,-46 180,-36 174,-14C168,8 156,30 146,52C160,30 172,10 184,-8C196,-24 218,-12 210,8C200,34 186,56 174,78C184,66 192,54 202,46C216,36 232,50 222,66C200,106 172,152 134,180C112,196 100,206 96,240L20,240Z',C.peach)+P('M98,58Q84,82 66,96M146,52Q128,86 104,108M174,78Q154,104 130,124','none',C.peachD,5)+P('M8,236H108L130,440H-10Z',C.green2)+P('M8,238H108','none',C.paper,10)+'</g>';
 g+=glow(0,hy+30,L(60,300,d),1.2*d,C.paper);
 for(let i=0;i<16;i++){const k=((t*.16+i/16)%1);g+=G(Math.sin(i*2.1+k*3)*L(30,200,k),L(hy+60,hy-330,k),(.35+rnd(i)*.6)*Math.sin(k*pi)*seg(b,.1,.6),i*25+t*15,P(STAR,i%3?C.paper:C.peachL))}
 g+=`<g transform="translate(8 ${f(hy)}) scale(1.04)">${hd}</g><g transform="translate(-8 ${f(hy)}) scale(-1.04 1.04)">${hd}</g>`;
 return G(0,0,L(.94,1.0,out(a))+.03*d,0,clip(rp(-430,-400,860,800,40),g),seg(a,0,.35))}
};
const PC={1:C.cream,2:C.lilacL,3:0,4:C.cream,5:C.cream,8:C.cream,9:C.lilacL,10:C.cream,11:C.peach,12:C.green2};
function panel(k,a,b){if(!PC[k])return'';const F={1:[blob(1,420,370,.05),archP(850,790)],2:[scal(10,400,360,.03),blob(2.2,425,385,.05)],4:[archP(760,740),blob(3,425,385,.05)],5:[blob(2,410,360,.06),scal(12,425,385,.03)],8:[archP(700,760),archP(850,800)],9:[blob(.5,420,370,.05),archP(850,790)],10:[blob(1.4,420,370,.06),scal(9,425,380,.03)],11:[blob(2.6,410,360,.06),blob(.6,425,385,.05)],12:[archP(720,740),blob(2,425,385,.05)]}[k];return G(0,0,back(seg(a,0,.6)),0,P(lin(mix(F[0],F[1],io(seg(b,0,.7)))),PC[k]))}
function vine(i,p,th){const x=k=>92+k*62,y=k=>286+Math.sin(k*.95)*9;let s='';const pts=[...Array(25)].map((_,j)=>[x(j/2-.4),y(j/2-.4)]);const d=poly(pts,0);
 s+=P(d,'none',TH[th].ink,3,'opacity=".22"');s+=draw(d,TH[th].ink,5,(i+p+.35)/12);
 for(let k=0;k<12;k++){const up=k%2?1:-1,r=up<0?-52:52;const on=k<i?1:k==i?back(p):0,pv=k==i-1?1-io(p):0,gc=th=='dark'?C.sage:C.sageD;s+=G(x(k),y(k),1,r,P(leafD(36,12),'none',TH[th].ink,2.5,'opacity=".35"'));if(on>0)s+=G(x(k),y(k),on*(k==i?1.28:1+.28*pv),r,P(leafD(36,12),k==i?C.peachD:hex(gc,C.peachD,pv)))}
 return s}
const words=(txt,p,c='')=>{const w=txt.split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.4));return`<span class="w ${c}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*30)}px) rotate(${f((1-q)*2)}deg)">${x}</span>`}).join(' ')};
const svg=c=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">${c}</svg>`;
// қаламмен жазылған сөйлем: әріп-әріп шығады, соңғы әріпте қалам
const written=(txt,p)=>{const n=txt.replace(/ /g,'').length;let i=0;const m=p*n;return txt.split(' ').map(w=>`<span class="w">${[...w].map(ch=>{const o=cl(m-i++),cur=p>0&&p<1&&m-i+1>=0&&m-i<0;return`<span${cur?` class="cur"`:''} style="opacity:${o.toFixed(2)}">${ch}</span>`}).join('')}</span>`).join(' ')};
const gi=k=>k<=5?k-1:k-2; // өркендегі жапырақ нөмірі
function goal(k,t){const s=SC[k],th=TH[s.th],a=seg(t,0,1),b=seg(t,s.tB,s.tB+s.bl),L1=s.lay==1,n=s.q.replace(/ /g,'').length,wt=Math.min(1.5,n*.05),p=seg(t,.12,.12+wt),cm=1+.035*io(seg(t,0,s.dur)),px=Math.sin(t*.8+k)*5;
 const lf=back(seg(t,.12+wt+.05,.12+wt+.5));
 let v=svg(G(505+px,L1?1015:748,cm*.98,0,G(-px*1.6,0,1,0,panel(k,a,b))+IL[k](a,b,t),seg(t,0,.1))+vine(gi(k),seg(t,.1,.7),s.th));
 v+=`<div class="goal" style="${L1?'top:345px':'top:1196px'};transform:translateY(${f((1-out(seg(t,0,.35)))*(L1?-40:40))}px);opacity:${seg(t,0,.2)}"><svg width="74" height="74" viewBox="-37 -37 74 74">${RR(-31,-31,62,62,16,'none',`stroke="${C.green}" stroke-width="6"`)}${lf>0?G(-20,18,lf,-45,P(leafD(66,23),C.peachD)+P('M8,0H52','none',C.paper,4)):''}</svg><div class="gt">${written(s.q,p)}</div></div>`;
 return{bg:th.bg,h:v}}
const desk=(t,p,cam)=>{ // үстел: жоғарыдан қарағанда
 const q=(i)=>back(seg(p,i*.11,i*.11+.45));let s=P(lin(blob(1,470,440,.035)),C.peach,'none',0,`transform="scale(${f(1)} 1)"`)+[...Array(5)].map((_,i)=>P(`M${-420+i*30},${-250+i*130}q200,${i%2?24:-24} ${800-i*50},0`,'none','#EDB593',4,'opacity=".6"')).join('');
 let lp=RR(-240,-150,480,300,22,C.green,'opacity=".14" transform="translate(0 12)"')+RR(-240,-150,480,300,22,C.sage)+RR(-240,-168,480,30,12,C.green);for(let r=0;r<4;r++)for(let i=0;i<10;i++)lp+=RR(-208+i*42,-112+r*38,35,30,6,Math.sin(t*9+i*3+r*7)>.93?C.peachL:C.paper);lp+=RR(-62,50,124,76,12,C.sageL);
 s+=G(-150,L(-620,-292,q(0)),1,-4,lp);
 s+=G(L(620,292,q(1)),-272,1,0,cupTop(t)+steam(0,-20,t,.8));
 s+=G(L(640,352,q(2)),60,1,9,phone(136,264,RR(-68,-132,136,264,0,C.lilacL)+T(0,-56,'09:00',38,C.ink)+RR(-50,-20,100,34,10,C.paper)+RR(-50,24,100,34,10,C.peachL)));
 return s};
function intro(t){const op=io(seg(t,.9,1.6)),wr=seg(t,1.7,3.5),nq=back(seg(t,.35,.9)),z=io(seg(t,4.35,5.4)),pi_=seg(t,.7,1.1);
 const[d,tip]=hand27(36,-66,.86,wr);const W=300,H=420;
 let nb=notebook(op,W,H,d+(wr>=1?draw('M40,54Q150,38 268,52',C.lilacD,8,seg(t,3.5,3.8)):''),[0,1,2].map(i=>G(-W+50,-96+i*92,back(seg(t,2+i*.35,2.4+i*.35)),0,RR(-16,-16,32,32,8,'none',`stroke="${C.sageD}" stroke-width="5"`)+draw('M36,4H196',C.sage,8,seg(t,2.1+i*.35,2.6+i*.35)))).join(''));
 const px=tip&&wr<1?tip:[lerp(300,190,seg(t,1.4,1.7)),lerp(150,-60,seg(t,1.4,1.7))];
 const pn=wr>=1?pen(L(tip[0],330,io(seg(t,3.6,4.1))),L(tip[1],190,io(seg(t,3.6,4.1))),L(34,64,io(seg(t,3.6,4.1))),1.15):t<1.4?G(L(620,330,back(pi_)),200,1,0,pen(0,0,64,1.15)):pen(px[0],px[1],L(64,34,seg(t,1.4,1.7)),1.15);
 const s=desk(t,seg(t,-.3,1.3))+G(L(-150,-14,op),150,nq*1.06,-2,nb+pn);
 return{bg:C.cream,h:svg(G(505-z*250,1072-z*190,L(.84,.88,seg(t,0,4))*(1+z*1.7),0,s))+`<div class="ti" style="top:318px;font-size:74px;opacity:${1-seg(z,0,.06)}">${words('2027 жылға',seg(t,.05,.6),'pe')}<br>${words('мақсаттарыңды жазып қойдың ба?',seg(t,.35,1.3))}</div>`}}
const lerp=L;
const page=(o=1)=>`<g opacity="${o}">`+[...Array(23)].map((_,i)=>P(`M0,${250+i*74}H1080`,'none',C.sageL,3)).join('')+P('M52,0V1920','none',C.peach,4)+'</g>';
function pause(t){let h='';const fz=seg(t,0,.7),tn=io(seg(t,.75,1.75)),x=L(1200,-300,tn),k=Math.sin(tn*pi)*150;
 // алдыңғы көрініс қатып қалады да, солғындайды
 if(tn<1){const g=goal(5,SC[5].dur+PRE);h+=`<div style="position:absolute;inset:0;background:${g.bg};filter:saturate(${f(1-fz*.85)})">${g.h}</div>`+svg(`<rect width="1080" height="1920" fill="${C.cream}" opacity="${f(fz*.45)}"/>`)}
 const nx=svg(`<rect width="1080" height="1920" fill="${C.paper}"/>`+page()+glow(505,900,L(200,760,seg(t,1.6,4.5)),.9,C.peachL)+[0,1,2].map(i=>{const y=((t*70+i*620)%1900)-60;return G(L(900,820,i/2)-i*300+Math.sin(t*1.1+i*2)*60,y,1,t*30+i*80,P(leafD(56,18),[C.sage,C.peach,C.lilac][i]),.75)}).join(''))
  +`<div class="ti" style="top:640px;font-size:114px;line-height:1.14">${words('Ал рухани',seg(t,1.75,2.4))}<br>${words('мақсаттарың',seg(t,2.2,2.8),'it')}<br>${words('ше?',seg(t,2.7,3.2),'pe')}</div>`;
 const D=`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930H1100V-10Z`;
 h+=tn>=1?nx:tn>0?svg(`<clipPath id="pz"><path d="${D}"/></clipPath>`)+`<div style="position:absolute;inset:0;clip-path:path('${D}')">${nx}</div>`+svg(P(`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930L${f(x+k*.9)},1930Q${f(x-k*.1)},960 ${f(x+k*.9)},-10Z`,C.sageL)):'';
 return{bg:C.paper,h}}
function ayah(t){const g=io(seg(t,.2,5.2)),s=SC[14];let c=clip(lin(archP(820,640)),RR(-440,-340,880,700,0,hex(C.green2,'#4E7A66',g))+glow(0,L(210,-20,g),L(160,460,g),1.5,C.peach)+O(0,L(210,-20,g),84,C.peach)+twk(18,9,-380,380,-280,-60,1-seg(g,.4,1),t,[C.paper,C.lilac])+cloud(-240+t*6,-120,.8,C.sage,.4)+P('M-440,170Q-200,90 0,150T440,120V360H-440Z',C.sageD)+P('M-440,226Q-120,160 120,210T440,196V360H-440Z',C.green));
 // бүгін егілген көшет — ертеңгі ағаш
 const y=216;c+=E(0,y+6,L(40,130,g),14,C.ink,'opacity=".35"')+draw(`M0,${y}C-10,${y-90} 12,${y-170} 0,${y-L(70,300,g)}`,'#C98D64',L(9,22,g),seg(t,.2,2));
 const top=y-L(70,300,g);if(g>.2)[[-1,.45,120],[1,.55,130],[-1,.75,90],[1,.8,80]].forEach((z,i)=>{const p=seg(g,.2+i*.08,.7+i*.06),yy=L(y,top,z[1]);c+=draw(`M0,${f(yy)}Q${z[0]*z[2]*.5},${f(yy-10)} ${z[0]*z[2]},${f(yy-70)}`,'#C98D64',9,p)});
 for(let i=0;i<90;i++){const an=i*2.4,r=Math.sqrt(i/90)*L(60,190,g),p=i<2?seg(t,.5,1.3):seg(g,.12+i*.0078,.32+i*.0078);if(p>0)c+=leaf(Math.cos(an)*r*1.12,top-12+Math.sin(an)*r*.72+Math.sin(t*1.2+i)*2,an*57+Math.sin(t+i)*5,L(40,66,g),18,[C.sage,C.sageL,C.peach,C.sage,C.lilac][i%5],p,C.green2)}
 const cp=out(seg(t,.7,1.3)),vp=seg(t,1,3.4);
 return{bg:C.green,h:svg(G(505,675,back(seg(t,0,.7))*L(1,1.03,g),0,c+RR(-450,314,900,12,0,C.green))+vine(11,1,'dark'))+`<div class="card" style="position:absolute;left:80px;width:850px;top:1046px;background:#FBF3E6;clip-path:inset(0 ${f((1-cp)*100)}% 0 0 round 34px)"><div class="v" style="font-size:57px;line-height:1.26">${words('«'+s.v+'».',vp)}</div><div class="src" style="font-size:33px;opacity:${seg(t,3.2,3.7)}"><b>${s.s}</b><i>үзінді</i></div></div>`}}
const ICO=[()=>T(0,15,'₸',42,C.paper),()=>G(0,17,1,0,gbox(40,34,0,C.peachL)),()=>P('M-22,2L0,-20L22,2V22H-22Z',C.paper),()=>plane(.42,-20),()=>flower(24,C.paper,C.green,1,6),
 ()=>P(lin(archP(28,42)),C.paper),()=>P('M-22,-14Q-10,-20 0,-13Q10,-20 22,-14V14Q10,8 0,15Q-10,8 -22,14Z',C.paper),()=>O(0,0,16,'none',`stroke="${C.paper}" stroke-width="7" stroke-dasharray="3 9" stroke-linecap="round"`),()=>P('M-17,-9H15Q14,16 -1,16T-17,-9ZM15,-5q12,0 4,12','none',C.paper,6),()=>P(lin(heartP(21)),C.paper),()=>P('M-17,-3H17V17H-17ZM-21,-13H21V-3H-21ZM0,-13V17','none',C.paper,6),()=>P(STAR,C.paper)];
function finalS(t){const s=SC[15],op=1,mg=io(seg(t,3.6,5.6)),W=392,H=600,cam=L(1.1,.93,io(seg(t,0,8.5))),e=back(seg(t,0,.6));
 const LX=-W+70,RX=74,ly=i=>-196+i*98,ry=i=>-226+i*75;let rows='';
 const row=(i,x,y,c)=>{const p=st(seg(t,.35,2.6),i,12,.3),o=1-seg(mg,.0,.4);return G(x+50,y,1,0,draw(`M0,-7H${i%3==1?170:210}`,C.sage,10,p,`opacity="${o}"`)+draw(`M0,16H${i%2?120:150}`,C.sageL,9,p,`opacity="${o}"`))};
 const col=[C.peachD,C.lilacD,C.sageD,C.peachD,C.lilacD,C.sageD,C.green2,C.lilacD,C.peachD,C.peachD,C.green2,C.lilacD];
 for(let i=0;i<12;i++){const lf=i<5;rows+=row(i,lf?LX:RX,lf?ly(i):ry(i-5))}
 // 12 мақсат 12 жапыраққа айналып, бір шеңберге бірігеді
 let fl='';for(let i=0;i<12;i++){const lf=i<5,x0=lf?LX:RX,y0=lf?ly(i):ry(i-5),p=back(st(seg(t,.3,2.4),i,12,.3)),q=io(st(mg,i,12,.55)),an=(i*30-90)*pi/180,x=L(x0,Math.cos(an)*150,q),y=L(y0,Math.sin(an)*150,q)-Math.sin(q*pi)*46;
  if(p>0)fl+=G(x,y,p,0,(q<.5?G(0,0,1-q*2,0,O(0,0,lf?36:32,col[i])+G(0,0,lf?.92:.8,0,ICO[i]())):'')+(q>.35?G(0,0,1,L(-90,an*180/pi,q)+Math.sin(t*1.5+i)*2,G(0,0,seg(q,.35,1),0,P(leafD(142,42),i<5?[C.peachD,C.lilacD,C.peach][i%3]:[C.sageD,C.green2,C.sage][i%3])+P('M16,0H112','none',C.paper,4,'opacity=".7"'))):''))}
 const both=mg>0?`<g opacity="${f(seg(mg,.1,.6))}">`+RR(-W,-H/2,2*W,H,16,C.paper)+glow(0,0,L(0,390,mg),1.5,C.peach)+O(0,0,L(0,44,seg(mg,.6,1)),C.peach)+O(0,0,L(0,70,seg(mg,.5,1))+Math.sin(t*2)*3,'none',`stroke="${C.peach}" stroke-width="4" opacity=".7"`)+'</g>':'';
 const lp=notebook(1,W,H,'').replace(spine(H),'')+rows+both+`<g opacity="${f(1-seg(mg,.1,.6))}">${spine(H)}</g>`+fl;
 const obj=(x,y,g)=>G(x,y,1,0,g);
 const c=P(lin(blob(1,560,470,.03)),C.peach)+obj(436,-392,G(0,0,.92,0,cupTop(t)+steam(0,-20,t,.8)))+obj(-452,-330,G(0,0,1.1,0,leaf(0,0,40,120,34,C.sageD,1)+leaf(0,0,90,120,34,C.sage,1)+leaf(0,0,-10,110,30,C.green2,1)))+obj(470,330,pen(0,60,-14,1.2))+G(0,0,1,0,lp);
 const ray=`<g opacity="${f(.5*seg(t,3.4,6))}">`+P('M-100,-40L330,-40L1950,1960H1000Z',C.paper,'none',0,'opacity=".55"')+P('M420,-40L560,-40L2300,1960H1800Z',C.peachL,'none',0,'opacity=".6"')+'</g>';
 const f1=1-seg(t,5.2,5.6),f2=seg(t,5.6,5.7);
 return{bg:C.cream,h:svg(G(505,650,cam*e*.98,0,c)+ray)+(f1>0?`<div class="ti" style="top:1108px;font-size:58px;opacity:${f(f1)};transform:translateY(${f(-(1-f1)*24)}px)">${words('Дүниелік армандарыңнан бас тартпа.',seg(t,.6,1.6))}<br>${words('Бірақ мәңгілік өміріңді',seg(t,1.9,2.6),'it')}<br>${words('де ұмытпа.',seg(t,2.6,3),'it')}</div>`:'')
  +(f2>0?`<div class="ti" style="top:1096px;font-size:58px">${words('2027 жылғы ең маңызды мақсатың —',seg(t,5.6,6.6))} ${words('Аллаға жақындау болсын.',seg(t,6.6,7.5),'pe')}</div>`:'')
  +(t>8.4?`<div class="pill" style="transform:scaleX(1)"><div style="position:absolute;inset:0;background:${C.green};border-radius:60px;transform:scaleX(${out(seg(t,8.4,8.9)).toFixed(3)})"></div><svg style="position:relative;transform:scale(${back(seg(t,8.7,9.2)).toFixed(3)})" width="40" height="52" viewBox="0 0 40 52"><path d="M4,4H36V48L20,35L4,48Z" fill="${C.peachD}" stroke="${C.peachD}" stroke-width="4" stroke-linejoin="round"/></svg><div style="position:relative">${words(s.q3,seg(t,8.6,9.1))}</div></div>`:'')}}
function cover(){const[d]=hand27(36,-66,.86,1);const s=desk(1,1)+G(-14,150,1.06,-2,notebook(1,300,420,d+draw('M40,54Q150,38 268,52',C.lilacD,8,1),[0,1,2].map(i=>G(-250,-96+i*92,1,0,RR(-16,-16,32,32,8,'none',`stroke="${C.sageD}" stroke-width="5"`)+(i==0?G(-12,10,.6,-45,P(leafD(66,23),C.peachD)):'')+draw('M36,4H196',C.sage,8,1))).join(''))+pen(330,190,64,1.15));
 return{bg:C.cream,h:svg(G(505,1075,.88,0,s))+`<div class="ti" style="top:318px;font-size:67px"><span class="pe">2027 жылға</span><br>мақсаттарыңды жазып қойдың ба?</div>`}}
const shot=(k,t)=>{const y=SC[k].type;return y=='intro'?intro(t):y=='goal'?goal(k,t):y=='pause'?pause(t):y=='ayah'?ayah(t):finalS(t)};
// ---------- ауысулар. PRE: келесі кадр ауысу бітпей-ақ қозғала бастайды
const PRE=.4;let MK=false;const dc=c=>MK?'#000':c;
function trans(type,p,col){const q=io(p),bx=(x,y,w,h,r)=>{const X=L(x,-20,q),Y=L(y,-20,q),W=L(w,1120,q),H=L(h,1960,q);return RR(X,Y,W,H,L(r,0,q),col)};switch(type){
 case'note':return q<=0?'':G(560,1000,1,L(-2,0,q),RR(-L(20,900,q),-L(30,1300,q),L(40,1800,q),L(60,2600,q),L(16,0,q),col));
 case'screen':return G(505,960,1,0,RR(-L(10,760,q),-L(7,1200,q),L(20,1520,q),L(14,2400,q),L(14,0,q),dc(C.green))+(MK?'':'')+(q>.08?RR(-L(0,740,seg(q,.08,1)),-L(0,1180,seg(q,.08,1)),L(0,1480,seg(q,.08,1)),L(0,2360,seg(q,.08,1)),12,col):''));
 case'box':return G(505,1040,1,q*45,RR(-L(0,1600,q),-L(0,1600,q),L(0,3200,q),L(0,3200,q),20,dc('#DDA77F'))+RR(-L(0,1540,seg(q,.1,1)),-L(0,1540,seg(q,.1,1)),L(0,3080,seg(q,.1,1)),L(0,3080,seg(q,.1,1)),20,col));
 case'road':{const x=L(-420,1500,q);return P(`M-20,-20H${f(x)}L${f(x+220)},960L${f(x)},1940H-20Z`,dc(C.green2))+P(`M-20,-20H${f(x-120)}L${f(x+100)},960L${f(x-120)},1940H-20Z`,dc(C.peach))+P(`M-20,-20H${f(x-200)}L${f(x+20)},960L${f(x-200)},1940H-20Z`,col)}
 case'plane':{const x=L(-900,1900,q);return P(`M-900,2100L${f(x-900)},2100Q${f(x+120)},900 ${f(x+420)},-100L-900,-100Z`,col)+(MK?'':G(L(-160,1240,q),L(1500,300,q),2.1,-42,plane(1,0)))}
 case'sun':return O(300,880,q*1750,dc(C.peach))+O(300,880,io(seg(p,.12,1))*1750,col);
 case'rug':{const y=L(-80,2010,q);return RR(-10,-20,1100,y+20,0,col)+RR(-20,y-34,1120,68,34,dc(C.lilacD))+RR(-20,y-12,1120,10,4,dc(C.peach))}
 case'page':{const x=L(1220,-300,q),k=Math.sin(p*pi)*170;return P(`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930H1100V-10Z`,col)+P(`M${f(x)},-10Q${f(x-k)},960 ${f(x)},1930L${f(x+k*.8)},1930Q${f(x-k*.1)},960 ${f(x+k*.8)},-10Z`,dc(C.peachL))}
 case'ring':{let s=O(790,840,q*1700,col);if(!MK)for(let i=0;i<26;i++){const a=i/26*2*pi+q;s+=O(790+Math.cos(a)*q*1700,840+Math.sin(a)*q*1700,22+q*30,i%6?C.lilacD:C.peachD)}return s}
 case'steam':{const y=L(2100,-200,q);return P(`M-20,${f(y)}q90,-130 180,0t180,0t180,0t180,0t180,0t180,0V2300H-20Z`,col)}
 case'heart':return G(770,1010,1,0,P(poly(heartP(q*3000)),col));
 case'dawn':{const y=L(2050,-160,q),w=Math.sin(p*pi)*200;return P(`M-20,${f(y+60)}Q540,${f(y+60-w)} 1100,${f(y+60)}V2200H-20Z`,col)+(MK?'':P(`M-20,${f(y)}Q540,${f(y-w)} 1100,${f(y)}V${f(y+66)}Q540,${f(y+66-w)} -20,${f(y+66)}Z`,C.peach))}
 case'arch':return G(505,960,1,0,P(lin(archP(q*2700,q*3600+.1)),dc(C.peach))+P(lin(archP(Math.max(0,q*2700-50),Math.max(.1,q*3600-50))),col))}return''}
function frame(k,t){uid=0;const N=SC.length;let r,tr='',at='cream',ao=1;
 if(k=='cover')r=cover();else{const s=SC[k],pre=k==0||SC[k-1].tr=='none'?0:PRE,tt=k==0?t+.3:t+pre;r=shot(k,tt);at=s.th;
  if(s.type=='pause')at=tt<1.3?'peach':'cream';if(k==0)ao=1;
  if(s.tl&&t>s.tE){const p=(t-s.tE)/s.tl,u=PRE-(s.dur-t),nt=SC[k+1].type=='pause'?'cream':SC[k+1].th;tr=svg(trans(s.tr,p,TH[nt].bg));if(p>.5)at=nt;
   if(u>=0){MK=true;const m=trans(s.tr,p,'#fff');MK=false;const nx=shot(k+1,u);tr+=svg(`<mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">${m}</mask>`)+`<div style="position:absolute;inset:0;mask:url(#mk);-webkit-mask:url(#mk);background:${nx.bg}">${nx.h}</div>`}}}
 const F=document.getElementById('f');F.style.background=r.bg;F.innerHTML=r.h+tr+`<div class="at" style="color:${TH[at].sub};opacity:${ao}">@nurlanqyzy_nesibeli</div><div class="gr"></div>`+(window.SAFE?'<div class="safe"></div>':'');
 // қаламды жазылып жатқан әріпке қою
 F.querySelectorAll('.cur').forEach(c=>{const g=c.closest('.goal');let x=0,y=0,e=c;while(e&&e!==g){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}const d=document.createElement('div');d.style.cssText=`position:absolute;left:0;top:0;width:0;height:0;overflow:visible`;d.innerHTML=`<svg width="400" height="400" viewBox="-200 -300 400 400" style="position:absolute;left:${x+c.offsetWidth-200}px;top:${y+c.offsetHeight*.76-300}px">${pen(0,0,34,.8)}</svg>`;g.appendChild(d)})}

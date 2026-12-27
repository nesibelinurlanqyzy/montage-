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

// ---------- «шекара» әлемі: шеңбер = жеке кеңістік
const ring=(x,y,r,p,c=C.lilacD,o=.35,w=7)=>p<=0||r<=0?'':O(x,y,r*out(p),c,`opacity="${f(o*.6)}"`.replace(/"0\.(\d)"/,'"0.$1"'))+G(x,y,1,-90,draw(`M${f(r)},0A${f(r)},${f(r)} 0 1,1 ${f(-r)},0A${f(r)},${f(r)} 0 1,1 ${f(r)},0`,c,w,p));
// мимика: m 1 күлкі … -1 мұң
const face=(m,sk=SK)=>P(`M-24,${f(-10+(1-m)*1.5)}q7,${f(-8*Math.max(.15,Math.abs(m)))} 15,0M9,${f(-10+(1-m)*1.5)}q7,${f(-8*Math.max(.15,Math.abs(m)))} 15,0`,'none',C.green,5)+P(`M-12,${f(17-m*3)}q12,${f(m*13)} 24,0`,'none',C.green,4.5)+E(-28,6,8,6,C.peachD,'opacity=".38"')+E(28,6,8,6,C.peachD,'opacity=".38"');
const bodyP='M-92,150C-96,70 -58,44 0,44S96,70 92,150Z';
const gal=(cl_,sc,m=1)=>P(bodyP,cl_)+P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+face(m);
const guy=(cl_,hr,m=1,old=0)=>P(bodyP,cl_)+RR(-19,18,38,40,14,SK2)+E(0,-14,46,52,SK)+(old?P('M-48,-22C-50,-84 50,-84 48,-22Q0,-40 -48,-22Z',C.green)+P('M-40,-34l10,-12l10,12l10,-12l10,12l10,-12l10,12l10,-12l10,12','none',C.peach,4):P('M-49,-14C-58,-84 58,-84 49,-14C44,-44 20,-46 -10,-48C-34,-46 -44,-36 -49,-14Z',hr))+face(m)+(old?P('M-22,14Q0,0 22,14Q0,22 -22,14Z','#8B7468'):'');
const sil=(c,h)=>P(bodyP,c)+(h?P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',c):RR(-19,18,38,40,14,c)+E(0,-14,48,56,c));
const lockI=(s,u,c,k=C.paper)=>G(0,0,s,0,P(`M-26,${f(-6-u*16)}V-30${''}`.replace('-30',f(-30-u*16))+`a26,26 0 0,1 52,0V${f(-6-u*16-(u>.05?6:0))}`,'none',c,12)+RR(-44,-10,88,68,16,c)+O(0,17,9,k)+RR(-4,18,8,22,4,k));
const envl=(s)=>G(0,0,s,0,RR(-80,-54,160,108,14,C.paper)+P('M-74,-46L0,14L74,-46','none',C.sage,7)+P('M-74,48L-22,0M74,48L22,0','none',C.sageL,6));
const hand=(sl=C.lilacD)=>RR(190,-58,900,132,26,sl)+RR(176,-64,34,144,16,C.paper)+RR(84,-34,120,96,36,SK)+G(116,-28,1,-24,RR(-46,-15,92,32,16,SK))+RR(0,-16,130,34,17,SK)+RR(62,18,86,30,15,SK2)+RR(74,42,78,26,13,SK2)+RR(3,-11,20,18,9,C.peachL);
const cam=(g,t,x=0,y=0)=>{const k=1+.075*io(seg(t,2,11))+.004*Math.sin(t*1.6);return G(x,y,k,0,G(-x,-y,1,0,g))};
const pulse=(x,y,r,t,q,c)=>q<=0?'':[0,.5].map(o=>{const p=(t/2.6+o)%1;return O(x,y,r+p*70,'none',`stroke="${c}" stroke-width="${f(7*(1-p))}" opacity="${f(.75*(1-p)*q)}"`)}).join('');
const cardR=()=>rp(-430,-275,860,550,40);
// толық тұлға (еден y=0)
const fig=(cl_,top,arm='')=>E(0,2,84,11,C.green,'opacity=".18"')+RR(-40,-16,34,18,9,C.green)+RR(6,-16,34,18,9,C.green)+P('M-54,-212C-50,-240 -30,-250 0,-250S50,-240 54,-212L72,-14H-72Z',cl_)+arm+G(0,-302,.92,0,top);
const headG=(sc,m)=>P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+face(m);
const headM=(hr,m)=>RR(-19,18,38,44,14,SK2)+E(0,-14,46,52,SK)+P('M-49,-14C-58,-84 58,-84 49,-14C44,-44 20,-46 -10,-48C-34,-46 -44,-36 -49,-14Z',hr)+face(m);
const qb=(w,h,z,c,ls,col,fs=31)=>P(lin(bub(w,h,z)),c)+ls.map((l,i)=>T(0,(i-(ls.length-1)/2)*fs*1.18+fs*.34,l,fs,col,'middle','Onest',650)).join('');
const plant=(x,y,s=1)=>G(x,y,s,0,P('M-40,0L-30,-70H30L40,0Z'.replace('M-40,0L-30,-70H30L40,0Z','M-30,0L-40,-70H40L30,0Z'),C.peachD)+leaf(0,-68,-125,96,26,C.sageD,1)+leaf(0,-68,-58,100,26,C.sageD,1)+leaf(0,-68,-92,120,28,C.green2,1));
// ---------- суреттер. a — құралу, b — оқиға, t — секунд. Өрісі ±430 × ±275

// ---------- ризық әлемі: заттар
const coin=(x,y,s,r=0,sq=1)=>G(x,y,s,r,`<g transform="scale(${sq} 1)">`+O(0,0,30,C.peachD)+O(0,0,23,C.peach)+P('M0,-12V12M-10,-12H10M-10,-4H10','none',C.peachD,5)+'</g>');
const apple=(c)=>P('M0,-22C-34,-40 -46,18 -14,34C-6,38 6,38 14,34C46,18 34,-40 0,-22Z',c)+P('M0,-22Q2,-36 10,-42','none',C.green,5)+leaf(3,-30,-20,28,9,C.sageD,1);
const bread=()=>P('M-46,16C-60,-26 60,-26 46,16Q0,30 -46,16Z','#D9995F')+P('M-22,-8l8,16M0,-12l8,18M22,-10l6,15','none','#F2CFA2',5);
const hut=(c,rf)=>RR(-26,-14,52,44,4,c)+P('M-38,-10L0,-44L38,-10Z',rf)+RR(-9,6,18,24,4,C.green);
const hrt=(R,c)=>P(lin(heartP(R)),c);
const basket=(c1,c2)=>P('M-104,0H104L84,92Q82,104 68,104H-68Q-82,104 -84,92Z',c1)+clip('M-104,0H104L84,92Q82,104 68,104H-68Q-82,104 -84,92Z',[...Array(4)].map((_,j)=>[...Array(8)].map((_,i)=>(i+j)%2?RR(-108+i*28,16+j*24,26,20,6,c2):'').join('')).join(''))+RR(-114,-12,228,26,13,c2);
const cartI=()=>P('M-190,-120H-150L-116,70H110L142,-70H-140','none',C.green,13)+P('M-134,-24H132M-126,22H122M-70,-68L-54,68M0,-68V68M72,-68L60,68','none',C.sageD,6)+[[-86,106],[84,106]].map(z=>O(z[0],z[1],20,C.green)+O(z[0],z[1],8,C.sageL)).join('');
const good=(k)=>[()=>RR(-34,-24,68,58,10,C.lilacD)+P('M-16,-24V-34a16,16 0 0,1 32,0V-24','none',C.lilacD,7)+O(0,4,8,C.lilacL),()=>P('M-46,20C-48,-4 -40,-22 -30,-24C-20,-10 0,-6 14,-2C36,4 48,8 48,24V30H-46Z',C.peachD)+RR(-48,24,98,10,5,C.paper),()=>bread(),()=>RR(-22,-38,44,76,8,C.green2)+RR(-15,-28,30,50,3,C.sageL),()=>P('M-34,-30L-14,-38Q0,-26 14,-38L34,-30L48,-6L30,4L28,36H-28L-30,4L-48,-6Z',C.lilac)+O(0,6,9,C.lilacD),()=>apple(C.peachD),()=>RR(-34,-34,68,68,10,C.peach)+RR(-6,-34,12,68,0,C.peachD)+RR(-34,-6,68,12,0,C.peachD)][k%7]();
const wallet=(k)=>RR(-80,-46,160,104,16,C.green2)+RR(-80,-46,160,24,12,C.green)+RR(34,-8,54,36,12,C.peach)+O(56,10,8,C.green)+(k>0?'':'' );
const scaleB=(T,W,ti,A,B,e=1,t=0,h=214)=>{const an=ti*pi/180;let z=P(`M0,${h}V${T+6}`,'none',C.green,15)+G(0,h+4,1,0,P('M-84,0Q0,-44 84,0Z',C.green))+G(0,T,1,ti,RR(-W-6,-8,2*W+12,16,8,C.green))+O(0,T,19,C.peachD);[-1,1].forEach((d,i)=>{z+=G(d*W*Math.cos(an),T+d*W*Math.sin(an),1,Math.sin(t*1.7+i)*2,P('M0,0L-62,140M0,0L62,140','none',C.green,4)+(i?B:A)+P('M-78,140H78Q60,186 0,186T-78,140Z',C.sageD))});return G(0,0,e,0,z)};
const pile=(n,y=132)=>[...Array(n)].map((_,j)=>{const r=j<3?0:j<5?1:2,k=j<3?j-1:j<5?j-3.5:0;return E(k*40,y-r*17,25,10,C.green)+E(k*40,y-5-r*17,25,10,C.peach)+E(k*40,y-5-r*17,14,5,C.peachD)}).join('');
const bird=(s,fl,c=C.lilacD,o=0)=>G(0,0,s,0,P('M-52,6L-100,-8L-88,8L-98,24Z',c==C.lilacD?C.green2:c)+P('M-60,8C-50,-30 -6,-44 30,-34C58,-26 60,2 40,22C14,46 -40,40 -60,8Z',c)+P('M-14,34C6,14 44,8 48,2C46,30 14,44 -14,34Z',C.lilacL)+O(38,-24,25,c)+P('M60,-28L88,-18L60,-10Z',C.peachD)+O(44,-28,5,C.green)+(o?G(92,-16,.5,0,wheatG()):'')+G(-8,-8,1,fl,P('M22,0C10,-34 -40,-62 -78,-52C-70,-18 -34,14 6,14Z',C.green2)+P('M-52,-40Q-30,-8 4,4M-36,-44Q-16,-18 10,-4','none',C.lilac,4)));
const wheatG=()=>P('M0,16C-14,4 -12,-14 0,-24C12,-14 14,4 0,16Z',C.peachD)+P('M0,10V-14','none',C.peach,3);
const wheat=(x,y,h,p,t,s=1)=>{if(p<=0)return'';const sw=Math.sin(t*1.5+x)*8,H=h*out(p),tx=x+sw*p;let g=draw(`M${x},${y}Q${x},${y-H*.5} ${f(tx)},${f(y-H)}`,C.sageD,11*s,1)+leaf(x,y-H*.28,-150,110*s,20*s,C.sageD,seg(p,.3,.65))+leaf(x,y-H*.42,-32,120*s,20*s,C.sage,seg(p,.4,.75));for(let i=0;i<9;i++){const q=back(st(seg(p,.55,1),i,9,.4)),z=i==8?0:i%2?1:-1,r=Math.floor(i/2);if(q>0)g+=G(tx+z*17*s,y-H-r*32*s-(i==8?16*s:0),q*1.25*s,z*24,wheatG())}return g+(p>.8?P(`M${f(tx-14*s)},${f(y-H-150*s)}l${-12*s},${-44*s}M${f(tx)},${f(y-H-156*s)}v${-54*s}M${f(tx+14*s)},${f(y-H-150*s)}l${12*s},${-44*s}`,'none',C.peachD,4,`opacity="${seg(p,.8,1)}"`):'')};
const sprout=(x,y,h,p,t,c=C.peachD,cc=C.paper)=>{if(p<=0)return'';const sw=Math.sin(t*1.8)*7*p,H=h*out(p);return P(`M${x},${y}Q${x-10},${f(y-H*.5)} ${f(x+sw)},${f(y-H)}`,'none',C.sageD,11)+leaf(x-3,y-H*.35,-152,h*.42,h*.13,C.sageD,seg(p,.25,.6))+leaf(x-3,y-H*.55,-30,h*.46,h*.13,C.sage,seg(p,.4,.75))+(c?G(x+sw,y-H,1,Math.sin(t)*6,flower(h*.27,c,cc,seg(p,.55,1),6)):'')};
const wrap=(a,g,t,x=0,y=0)=>G(0,0,L(.92,1,out(seg(a,0,.6))),0,clip(cardR(),cam(g,t,x,y)),seg(a,0,.3));
const lookG=(cl_,sc,m,dx,dy=0)=>P(bodyP,cl_)+P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+G(dx,dy,1,0,O(-16,-8,5.5,C.green)+O(16,-8,5.5,C.green)+P(`M-12,${f(17-m*3)}q12,${f(m*13)} 24,0`,'none',C.green,4.5))+E(-28,6,8,6,C.peachD,'opacity=".38"')+E(28,6,8,6,C.peachD,'opacity=".38"');
// ---------- суреттер: a — құралу, b — өзгеріс, t — секунд. Өрісі ±430 × ±275
const IL=[
// 01 өз себеті сұр, көзі өзгенікінде → назар өз себетіне ауысады
function(a,b,t){const u=io(seg(b,.05,.4)),gl=seg(b,.3,.75);let g=RR(-430,-275,860,550,0,C.sageL)+O(L(250,-250,u),-150,L(66,74,u),C.peach)+cloud(-40,-205,.7,C.paper,.8)+cloud(330,-90,.5,C.paper,.7)+P('M-430,90Q-200,20 60,96T430,70V275H-430Z',C.sage)+P('M-430,170Q-100,110 430,180V275H-430Z',C.sageD);
 const it=(k,p,mute)=>[[-62,-34,.95,()=>apple(mute?C.sage:C.peachD)],[60,-40,1.0,()=>hut(mute?C.sageL:C.paper,mute?C.sage:C.lilacD)],[-2,-58,1.05,()=>hrt(34,mute?C.sage:C.peachD)],[-22,-18,.95,()=>mute?P('M-46,16C-60,-26 60,-26 46,16Q0,30 -46,16Z',C.sage):bread()],[36,-14,.8,()=>apple(mute?C.sage:C.lilac)]].map((z,i)=>G(z[0],z[1]+Math.sin(t*2+i)*2.5,z[2]*back(st(p,i,5,.5)),Math.sin(t*1.4+i)*4,z[3]())).join('');
 // көрші себеті
 g+=G(272,104,.98*back(seg(a,.3,.85)),0,E(0,108,112,14,C.green,'opacity=".18"')+it(1,seg(a,.4,1),0)+basket('#D9A27E','#E9BC97'))+twk(9,4,150,400,-130,40,seg(t,.9,1.6)*(1-u),t,[C.paper,C.peachD]);
 // қыз
 const gx=-20;g+=G(gx,L(330,70,back(seg(a,.1,.7)))+Math.sin(t*2)*2,1.5,L(3,-3,u),lookG(C.lilacD,C.peachD,L(-.55,1,u),L(9,-9,u),L(0,5,u)));
 g+=P(`M${gx+70},40Q150,-60 236,20`,'none',C.peachD,6,`stroke-dasharray="3 17" stroke-dashoffset="${f(-t*40)}" opacity="${f(seg(t,.9,1.4)*(1-seg(b,0,.2)))}"`)+P(`M${gx-70},44Q-170,-50 -240,20`,'none',C.peachD,6,`stroke-dasharray="3 17" stroke-dashoffset="${f(-t*40)}" opacity="${f(seg(b,.2,.4))}"`);
 // өз себеті: сұр → түрлі-түсті
 g+=glow(-272,40,260,gl,C.peach)+pulse(-272,60,120,t,seg(b,.75,1),C.paper)+G(-272,120,1.02*back(seg(a,.2,.75))*(1+.06*Math.sin(gl*pi)),0,E(0,108,112,14,C.green,'opacity=".18"')+G(0,0,1,0,it(0,seg(a,.35,.9),1)+basket('#B9BFA9','#CBD0BB'),1)+(gl>0?it(0,gl,0)+G(0,0,1,0,basket('#D9A27E','#E9BC97'),gl):''))+twk(12,31,-420,-130,-150,60,gl,t,[C.paper,C.peachD,C.lilacD]);
 return wrap(a,g,t)},
// 02 себет толады, әмиян босайды → артық зат кері шығады
function(a,b,t){let g=RR(-430,-275,860,550,0,C.peachL)+O(150,-20,250,C.paper,'opacity=".55"')+RR(-430,196,860,90,0,C.peach);
 let c=RR(-105,-215,210,430,0,C.lilacL)+RR(-105,-215,210,56,0,C.paper);for(let i=0;i<8;i++){const x=i%2?50:-50,y=((Math.floor(i/2)*112-120-t*26*(1-seg(b,0,.2)))%448+448)%448-170;c+=RR(x-44,y-46,88,96,14,C.paper)+G(x,y-6,.62,0,good(i))+RR(x-26,y+32,52,9,4,C.sageL)}
 g+=G(L(-640,-282,back(seg(a,0,.6))),-4,1,-4,phone(210,430,c));
 const e=back(seg(a,.2,.8)),sh_=b<=0?Math.sin(t*13)*1.6*seg(t,1,1.4):0;let inn='',fly='';const n=11;
 for(let i=0;i<n;i++){const q=io(seg(t,.9+i*.2,1.45+i*.2)),keep=i==2||i==5,o=keep?0:io(st(b,i,n,.45)),tx=130+[-70,-14,46,-44,20,72,-60,2,54,-24,34][i],ty=[30,34,28,-26,-22,-30,-76,-80,-72,-124,-122][i]+(keep?0:0)+(keep?L(0,i==5?58:0,seg(b,.5,.8)):0);if(q<=0||o>=1)continue;
  const x0=-230,y0=-60,x=o>0?L(tx,-260,o):L(x0,tx,q),y=(o>0?L(ty,-40+(i%3)*50,o)-Math.sin(o*pi)*150:L(y0,ty,q)-Math.sin(q*pi)*130);const z=G(x,y,(o>0?1-o*.55:L(.5,1,q))*.92,q<1?q*200-200:Math.sin(i*3)*9+o*-160,good(i),o>.85?(1-o)/.15:1);q<1||o>0?fly+=z:inn+=z}
 g+=G(0,0,1,sh_,G(130,60,e,0,E(0,130,170,14,C.green,'opacity=".15"')))+inn+G(130,60,e,sh_,cartI())+fly;
 // әмиян
 const lo=seg(t,1.1,3.2)*(1-io(seg(b,.45,.95))),cn=Math.round(6*(1-lo));g+=G(330,L(420,196,back(seg(a,.4,1))),.92,Math.sin(t*2)*2*lo,[...Array(6)].map((_,i)=>{const s0=back(cl(6*(1-lo)-i));return s0>0?coin(-46+i%3*44,-58-Math.floor(i/3)*30,.85*Math.min(1,s0),0):''}).join('')+wallet(0));
 [0,1,2,3].forEach(i=>{const p=(t*.9+i/4)%1;if(lo>.05&&lo<.99&&b<=0)g+=coin(330+Math.sin(i*2)*40-p*60,110-p*190,.7*(1-p*.5),p*180,Math.abs(Math.cos(p*9))*.8+.2)});
 g+=twk(8,12,20,400,-250,-120,seg(b,.75,1),t,[C.peachD,C.lilacD,C.sageD]);
 return wrap(a,g,t)},
// 03 отбасы ағашы: бұтақтар ажырайды → хат келіп, қайта жалғасады
function(a,b,t){const br=io(seg(t,1.0,2.3))*(1-io(seg(b,.22,.62))),jo=seg(b,.55,1),pale=br;let g=RR(-430,-275,860,550,0,hex(C.cream,'#E4E2D6',pale))+O(0,-60,300,C.paper,'opacity=".6"')+P('M-430,214Q0,150 430,214V275H-430Z',C.sage);
 g+=P(`M-34,226C-14,120 -20,60 -12,0H16C20,70 14,120 40,226Z`,'#A9775A')+P('M-34,226q-40,2 -62,16M40,226q40,2 60,16','none','#A9775A',14);
 const B=[[-1,-10,66,-292,40,-26,()=>guy(C.green2,'',1-2*br*.75,1)],[1,14,66,292,40,26,()=>gal(C.peachD,C.lilacD,1-2*br*.75)],[-1,-8,16,-176,-150,-16,()=>gal(C.lilacD,C.peachD,1-2*br*.75)],[1,14,16,176,-150,16,()=>guy(C.sageD,'#5B4436',1-2*br*.75)]];
 B.forEach((z,i)=>{const e=out(st(seg(a,.15,1),i,4,.6)),ox=z[0]*br*46,oy=br*(i<2?26:-14),rr=z[5]*br*.55+Math.sin(t*1.3+i)*1.2;
  const mx=(z[1]+z[3])/2,my=(z[2]+z[4])/2+(i<2?34:10);let h=draw(`M${z[1]},${z[2]}Q${f(mx)},${f(my)} ${z[3]},${z[4]}`,hex('#A9775A','#B8A595',pale),20,e);
  for(let j=0;j<5;j++){const u=.25+j*.13,x=(1-u)*(1-u)*z[1]+2*u*(1-u)*mx+u*u*z[3],y=(1-u)*(1-u)*z[2]+2*u*(1-u)*my+u*u*z[4],fa=seg(t,1.3+j*.12+i*.08,2.6+j*.12+i*.08)*(b<=0?1:1);const d=j%2?70:-100;if(b<=0||jo<=0){if(fa<1)h+=G(x+Math.sin(fa*7)*22*fa,y+fa*fa*190,1,d+fa*140,P(leafD(46,15),j%2?C.sageD:C.sage),1-seg(fa,.75,1))}if(jo>0)h+=leaf(x,y,z[0]<0?180-d*.8:d*.8,50,16,[C.sageD,C.sage,C.peachD][j%3],st(jo,j,5,.5))}
  h+=G(z[3],z[4],back(st(seg(a,.4,1.2),i,4,.6)),-rr,O(0,0,82,hex(C.paper,'#DEDCD0',pale))+clip(cdisc(0,0,74),O(0,0,74,[C.sageL,C.lilacL,C.peachL,C.sageL][i])+G(0,20,.86,Math.sin(t*1.8+i)*3,z[6]()))+O(0,0,78,'none',`stroke="${[C.sageD,C.lilacD,C.peachD,C.sageD][i]}" stroke-width="7"`));
  g+=G(z[1]+ox,z[2]+oy,1,rr,G(-z[1],-z[2],1,0,h))});
 // жылы хабарлама ұшады
 const m=seg(b,0,.5);if(m>0){const q=io(m),x=L(-292,292,q),y=40-Math.sin(q*pi)*150;g+=draw(`M-292,40Q0,-260 292,40`,C.peachD,5,q,'opacity=".0"')+[0,1,2,3].map(i=>{const v=q-.05*(i+1);return v>0&&q<1?O(L(-292,292,v),40-Math.sin(v*pi)*150,9-i*2,C.peachD):''}).join('')+G(x,y,back(seg(m,0,.15))*(1-seg(b,.5,.62)),Math.sin(m*12)*8,P(lin(bub(120,84,1)),C.peachD)+hrt(24,C.paper))}
 g+=G(2,40,back(seg(b,.6,.8))*(1+.08*Math.sin(t*4)),0,O(0,0,30,C.paper)+hrt(17,C.peachD));
 return wrap(a,g,t)},
// 04 дүкен: жейденің тесігі → шынайы мәлімет, таразы теңеседі
function(a,b,t){const pe=io(seg(t,1.5,2.2)),ho=seg(t,1.8,2.3),inf=seg(b,.05,.55),ti=15*pe*(1-out(seg(t,1.7,3))*.0)*(1-io(seg(b,.4,.8)))+Math.sin(t*5)*2*seg(b,.7,.8)*(1-seg(b,.8,1));let g=RR(-430,-275,860,550,0,C.lilacL)+[...Array(8)].map((_,i)=>P(`M${-430+i*124},-275v46a62,40 0 0,0 124,0v-46Z`,i%2?C.paper:C.peachD)).join('')+RR(-430,214,860,70,0,C.lilac);
 let c=RR(-150,-190,300,392,26,C.green,'opacity=".13" transform="translate(0 12)"')+RR(-150,-190,300,392,26,C.paper)+RR(-134,-174,268,238,18,C.sageL);
 const sw=Math.sin(t*1.5)*2;c+=G(0,-58,1.42*back(seg(a,.2,.7)),sw,P('M0,-52V-66a8,8 0 1,1 8,-8','none',C.green,5)+P('M-28,-44L-14,-50Q0,-36 14,-50L28,-44L70,-20L56,14L36,4V62H-36V4L-56,14L-70,-20Z',C.lilacD)+P('M-14,-50Q0,-36 14,-50','none',C.lilac,6)+(ho>0?G(14,30,back(ho),0,P(lin(spikeP(17,14,9,.22)),C.green)+P('M-20,-12l-9,-7M20,10l9,8M16,-14l8,-9','none',C.green,3)):''));
 const s0=back(seg(a,.5,.9));if(s0>0&&pe<1)c+=G(L(20,120,pe),L(-16,40,pe)+pe*pe*70,s0,L(-10,60,pe),P(lin(spikeP(46,46,12,.13)),C.peachD)+P('M-17,0l12,13l24,-26','none',C.paper,9),1-seg(pe,.7,1));
 if(inf>0)c+=O(20,-15,L(20,46,out(inf)),'none',`stroke="${C.peachD}" stroke-width="7" stroke-dasharray="12 10" transform="rotate(${f(t*14)} 20 -15)"`)+draw('M56,20L78,82',C.peachD,6,inf);
 c+=[0,1,2].map(i=>G(-112,94+i*36,1,0,O(0,0,13,i==0?C.peachD:C.sageD,`opacity="${f(st(inf,i,3,.5))}"`)+(i==0?T(0,8,'!',22,C.paper,'middle','Onest',800,`opacity="${f(inf)}"`):tickM(0,0,.55,C.paper,st(inf,i,3,.5),11))+draw(`M26,0h${[176,140,160][i]}`,hex(C.sageL,C.sageD,st(inf,i,3,.5)),12,st(seg(a,.5,1),i,3,.6)))).join('');
 g+=G(-228,L(520,14,back(seg(a,0,.6))),1,0,c);
 g+=G(172,18,1,0,scaleB(-160,128,ti,G(0,110,1,0,G(0,0,L(.5,1,io(inf)),0,O(0,0,34,C.sageD)+tickM(0,0,1.2,C.paper,Math.max(.001,seg(b,.3,.55)),9))),pile(6),back(seg(a,.25,.8)),t));
 g+=twk(9,44,40,400,-230,-110,seg(b,.75,1),t,[C.peachD,C.paper,C.lilacD]);
 return wrap(a,g,t)},
// 05 пайыз бен график үгітіледі → өскін
function(a,b,t){const cr=seg(b,0,.55),gr=seg(b,.35,1);let g=RR(-430,-275,860,550,0,C.green2)+glow(0,40,420,gr,C.peach)+O(-260,-60,240,C.green,'opacity=".25"')+O(280,-90,260,C.green,'opacity=".25"');
 const X=[-290,-150,-10,130,270],H=[90,140,200,270,350];
 X.forEach((x,i)=>{const h=H[i]*out(seg(t,.35+i*.22,1.1+i*.22)),k=st(cr,4-i,5,.55),R=8,W=4,cw=100/W;if(k<=0)g+=RR(x-50,196-h,100,h,12,[C.lilac,C.lilacD,C.peach,C.peachD,C.peachD][i]);else if(k<1)for(let r=0;r<R;r++)for(let c=0;c<W;c++){const q=cl(k*1.9-(R-1-r)/R*0-r/R*.9+rnd(i*50+r*7+c)*.0),z=rnd(i*37+r*11+c*3),yy=196-h+(r+.5)*h/R;if(q<1)g+=G(x-50+(c+.5)*cw+(z-.5)*90*q,L(yy,204,q*q),1-q*.75,q*z*260,RR(-cw/2-.5,-h/R/2-.5,cw+1,h/R+1,3+q*10,[C.lilac,C.lilacD,C.peach,C.peachD,C.peachD][i]),1-seg(q,.7,1))}});
 const lp=seg(t,1.2,2.2)*(1-seg(cr,0,.3));g+=draw('M-300,60L-160,14L-20,-46L120,-116L250,-214',C.paper,8,lp)+(lp>.98?G(250,-214,1,-40,P('M-16,-16L6,0L-16,16','none',C.paper,8)):'');
 const pc=back(seg(t,.9,1.4)),px=seg(b,.05,.4);g+=G(-270,-140+Math.sin(t*2)*6,pc*(1-io(px)),px*40+Math.sin(t*1.6)*5,O(0,0,84,C.peachD)+O(0,0,70,C.peach)+T(0,34,'%',96,C.green,'middle','Lora',700));
 g+=P('M-430,204Q0,176 430,204V275H-430Z',hex('#6E5445','#4F7A57',gr))+E(0,206,L(0,190,gr),L(0,20,gr),'#7A5B48');
 g+=sprout(0,204,300,gr,t,C.peachD,C.paper)+sprout(-230,212,110,seg(b,.6,1),t+1,C.lilac,C.peachD)+sprout(230,212,130,seg(b,.65,1),t+2,C.peach,C.peachD)+sprout(-120,214,70,seg(b,.7,1),t+3,null)+sprout(130,214,80,seg(b,.72,1),t+.5,null);
 g+=twk(14,8,-400,400,-250,60,seg(b,.7,1),t,[C.peach,C.paper,C.lilac],[[-120,120,-140,260]]);
 return wrap(a,g,t,0,60)},
// 06 тең таразы → біреудің ақысы ауысады → иесіне қайтады
function(a,b,t){const tk=n=>io(seg(t,1.1+n*.28,1.9+n*.28)),rt=n=>io(seg(b,.05+n*.12,.45+n*.12)),net=[0,1,2].reduce((q,n)=>q+tk(n)*(1-rt(n)),0)/3,ti=net*15+Math.sin(t*5)*2*seg(b,.7,.78)*(1-seg(b,.78,1));let g=RR(-430,-275,860,550,0,C.peachL)+O(0,-20,270,C.paper,'opacity=".7"')+P('M-430,214H430V275H-430Z',C.peach);
 const md=L(1,-.9,net);g+=G(-330,L(420,120,back(seg(a,.1,.7)))+Math.sin(t*2)*2,1.28,0,guy(C.sageD,'#5B4436',md)+P('M-50,-26C-56,-86 56,-86 50,-26Z',C.peachD)+RR(-66,-32,132,14,7,C.peachD));
 g+=G(330,L(420,120,back(seg(a,.2,.8)))+Math.sin(t*2+1)*2,1.28,0,guy(C.lilacD,'#3C3230',L(.4,1,seg(b,.6,.9)))+P('M0,52L-12,70L0,116L12,70Z',C.green));
 g+=G(0,14,1,0,scaleB(-170,150,ti,pile(3),pile(3),back(seg(a,.2,.8)),t));
 const an=ti*pi/180,py=14-170+150*Math.sin(an);for(let n=0;n<3;n++){const k=tk(n),r=rt(n),ax=-330,ay=205;const bx=150*Math.cos(an)+(n-1)*32,by=py+88-(n==1?14:0);if(k<=0)continue;let x=L(ax,bx,k),y=L(ay,by,k)-Math.sin(k*pi)*60;if(r>0){x=L(bx,ax-30+n*30,r);y=L(by,ay+(n==1?-14:0),r)-Math.sin(r*pi)*120}g+=coin(x,y,.95,k*360-r*360,k>0&&k<1||r>0&&r<1?.35+.65*Math.abs(Math.cos((k+r)*8)):1)}
 g+=G(-215,-160,back(seg(b,.6,.8))*(1+.07*Math.sin(t*4)),0,O(0,0,36,C.paper)+hrt(20,C.peachD))+twk(10,63,-420,420,-250,-120,seg(b,.7,1),t,[C.peachD,C.lilacD,C.sageD],[[-280,-150,-230,-90]]);
 return wrap(a,g,t)},
// 07 жұмылған алақан ашылады, дән гүлге айналады
function(a,b,t){const o=io(seg(b,0,.42)),q=1-o,tr=b<=0?Math.sin(t*22)*2*seg(t,1.2,1.6):0;let g=RR(-430,-275,860,550,0,C.lilacL)+[...Array(12)].map((_,i)=>G(0,20,1,i*30+t*4,P('M0,0L-46,-620H46Z',C.paper,'none',0,`opacity="${f(.55*o)}"`))).join('')+O(0,10,L(120,250,o),C.lilac,'opacity=".55"');
 // алдында сұрап тұрған алақан белгілері: жүректер кері қайтады
 [-1,1].forEach((z,i)=>{const p=(t*.45+i*.5)%1,k=Math.sin(p*pi);if(b<=0)g+=G(z*(330-k*90),-40+Math.sin(t+i)*10,.9*seg(t,.7,1.1),z*8,hrt(30,C.peachD))});
 const y0=L(480,150,back(seg(a,0,.7)));let h=RR(-62,60,124,330,30,SK2)+RR(-84,120,168,300,24,C.green2)+RR(-92,112,184,34,17,C.paper)+P('M-98,-20C-104,40 -86,96 -56,104H56C86,96 104,40 98,-20C80,-58 -80,-58 -98,-20Z',SK);
 const F=[[-70,-14,-17,104,34],[-24,-32,-6,124,36],[24,-32,5,120,36],[70,-16,16,96,33]];const fing=(z,s0)=>`<g transform="translate(${z[0]} ${z[1]}) rotate(${f(z[2]*o)}) scale(1 ${s0.toFixed(3)})">`+RR(-z[4]/2-2,-z[3],z[4]+4,z[3]+22,z[4]/2,s0<0?SK2:SK)+RR(-9,-z[3]+8,18,20,8,C.peachL,`opacity="${s0<0?.9:.0}"`)+'</g>';
 const sc_=L(-.72,1,o);if(sc_>=0)h=F.map(z=>fing(z,sc_)).join('')+h;else h+=F.map(z=>fing(z,sc_)).join('');
 const th_=L(62,-38,o);h+=`<g transform="translate(${f(L(84,-88,1))} 50) rotate(${f(th_)})">`+RR(-19,-92,38,110,19,SK)+'</g>';
 g+=G(tr,y0-40,1.12,Math.sin(t*1.3)*1.5*o,h);
 const sd=seg(b,.35,.5),fl=seg(b,.5,1);if(sd>0)g+=glow(0,110,200,sd,C.peach)+G(0,L(80,112,sd),back(sd)*(1-seg(fl,.2,.6)*.4),0,E(0,0,17,12,'#A9775A'))+sprout(0,110,250,fl,t,C.peachD,C.paper);
 g+=twk(16,19,-410,410,-240,180,seg(b,.65,1),t,[C.peachD,C.paper,C.sageD],[[-170,170,-275,275]]);if(b>.9)g+=[0,1,2,3,4].map(i=>{const p=(t*.22+i/5)%1;return leaf((i%2?1:-1)*(190+i*34)+Math.sin(p*6+i)*24,240-p*480,p*200,30,11,[C.peachD,C.sageD,C.peach][i%3],Math.sin(p*pi)*seg(b,.9,1))}).join('');
 return wrap(a,g,t)},
// 08 құрғақ жер → жаңбыр → жасыл бақ
function(a,b,t){const cl_=io(seg(b,0,.25)),rn=seg(b,.15,.4)*(1-.6*seg(b,.9,1)),gr=io(seg(b,.35,.95));let g=RR(-430,-275,860,550,0,hex('#F3DDBF',C.sageL,gr))+O(L(170,250,cl_),-150,70,hex(C.peachD,C.peach,cl_))+(cl_<1?[...Array(8)].map((_,i)=>G(170,-150,1-cl_,i*45+t*12,RR(-5,-116,10,28,5,C.peachD))).join(''):'')+P('M-430,40Q-250,-30 -60,40T430,10V275H-430Z',hex('#E3BE95',C.sage,gr));
 g+=P('M-430,96Q-120,50 120,96T430,80V275H-430Z',hex('#C99A73','#7F9F76',gr));
 const ck=(1-gr)*seg(a,.3,1);if(ck>0)g+=G(0,0,1,0,['M-330,150l50,20l-14,44l60,20M-280,170l66,-22','M-60,130l40,34l-20,40l54,34M-20,164l70,-10l40,26','M200,140l44,26l-12,40l66,24M244,166l70,-22'].map((d,i)=>draw(d,'#9A6C4C',7,st(seg(a,.3,1),i,3,.6))).join(''),ck);
 [-300,-110,110,310].forEach((x,i)=>{const y=[140,158,150,146][i];if(gr<1)g+=G(x,y,back(st(seg(a,.3,1),i,4,.5)),0,P(`M0,0Q-6,-50 ${24+Math.sin(t*1.5+i)*3},-64`,'none','#A98462',8)+G(24+Math.sin(t*1.5+i)*3,-64,1,120,P(leafD(34,11),'#B99572'))+G(4,-34,1,150,P(leafD(28,9),'#B99572')),1-gr);g+=sprout(x,y+10,[150,190,170,140][i],st(gr,i,4,.6),t+i,[C.peachD,C.lilacD,C.paper,C.peachD][i],[C.paper,C.peach,C.peachD,C.paper][i])});
 [-380,-215,-20,30,210,390].forEach((x,i)=>g+=sprout(x,218+i%3*14,64+i%3*18,st(seg(b,.55,1),i,6,.5),t+i*2,i%2?C.peach:null,C.peachD));
 if(rn>0)for(let i=0;i<46;i++){const p=(t*1.25+rnd(i))%1,x=-420+rnd(i+9)*840,y=L(-170,210,p);g+=P(`M${f(x)},${f(y)}l-5,26`,'none',C.lilacD,5,`opacity="${f(rn*.75)}"`)+(p>.93?E(x-5,214,16*(p-.93)/.07,4,C.paper,`opacity="${f(rn*.7)}"`):'')}
 [[-250,-178,1.15,C.lilac],[250,-190,1.05,C.lilac],[0,-196,1.4,C.lilacL]].forEach((c,i)=>{const e=io(st(seg(b,0,.3),i,3,.6));if(e>0)g+=cloud(L(c[0]<0?-640:640,c[0],e)+Math.sin(t*.9+i)*10,c[1],c[2],c[3])});
 return wrap(a,g,t,0,40)},
// 09 жұмыс, график, жылдам сағат → жайнамаз
function(a,b,t){const o=io(seg(b,.0,.38)),ru=io(seg(b,.22,.8));let g=RR(-430,-275,860,550,0,'#E9BC97')+[...Array(6)].map((_,i)=>RR(-430,-275+i*92,860,4,0,'#D9A27E')).join('');
 g+=P(`M430,-275L${f(L(430,-170,ru))},275H${f(L(430,190,ru))}L430,-60Z`,C.peachL,'none',0,`opacity="${f(.6*ru)}"`);
 if(ru>0)g+=G(0,4,1,0,rug(270,470,ru,seg(b,.22,.3)));
 // ноутбук
 if(o<1){let sc_=RR(-150,-104,300,196,8,C.green)+[...Array(6)].map((_,i)=>{const h=(34+i*18)*(.75+.25*Math.sin(t*6+i*1.3))*seg(t,.5+i*.08,.9+i*.08);return RR(-128+i*32,74-h,22,h,5,i%2?C.lilac:C.peach)}).join('')+draw('M-120,20L-80,2L-46,10L-6,-26L36,-50L70,-76',C.paper,6,(t*.6)%1.25)+RR(82,-84,50,150,8,C.green2)+[0,1,2,3].map(i=>RR(90,-74+i*34,34*(.5+.5*Math.abs(Math.sin(t*3+i))),12,5,C.sage)).join('');
  g+=G(0,L(500,-22,back(seg(a,0,.6)))+o*620,1,o*7,RR(-168,-122,336,226,18,C.green,'opacity=".16" transform="translate(0 16)"')+RR(-164,-118,328,222,16,C.paper)+sc_+P('M-164,104H164L206,190Q208,204 192,204H-192Q-208,204 -206,190Z',C.sageL)+[0,1,2].map(r=>[...Array(11)].map((_,i)=>RR(-152+i*28-r*3,116+r*20,22,14,3,Math.floor(t*11)%11==(i*3+r*4)%11?C.peachD:C.paper)).join('')).join('')+RR(-46,178,92,18,6,C.sage))}
 // телефон: хабарламалар
 if(o<1)g+=G(L(640,316,back(seg(a,.15,.75)))+o*420,40+Math.sin(t*34)*1.6*(1-o),1,8+o*30,phone(130,250,RR(-65,-125,130,250,0,C.lilacL)+[...Array(5)].map((_,i)=>{const y=((i*54-t*50)%270+270)%270-110;return RR(-54,y,108,42,12,C.paper)+coin(-34,y+21,.42)+RR(-12,y+11,54,8,4,C.sageD)+RR(-12,y+24,36,7,3,C.sageL)}).join('')));
 // сағат: жылдам → баяу
 const T0=SC[8].tB,an=b<=0?t*520:T0*520+seg(b,0,.35)*(1-seg(b,0,.35)*.5)*500+(t-T0)*8;g+=G(L(-640,-306,back(seg(a,.2,.8))),L(-20,-60,o),L(1,1.12,o),0,E(6,14,96,96,C.green,'opacity=".14"')+O(0,0,94,C.lilacD)+O(0,0,78,C.paper)+[...Array(12)].map((_,i)=>G(0,0,1,i*30,RR(-3,-70,6,i%3?8:15,3,C.green))).join('')+G(0,0,1,an/12,RR(-5,-42,10,50,5,C.green))+G(0,0,1,an,RR(-4,-62,8,72,4,C.peachD))+O(0,0,9,C.green));
 if(b<=0)g+=[0,1].map(i=>P(`M${-306+(i?1:-1)*112},${-64+i*0}a118,118 0 0,${i?1:0} 0,88`,'none',C.peachD,7,`opacity="${f(.4+.4*Math.sin(t*12))}"`)).join('');
 g+=G(300,120,back(seg(b,.6,.85)),0,tasbih(66,t,seg(b,.6,1),21))+glow(230,-220,300,ru,C.peach)+twk(9,17,170,410,-230,0,seg(b,.7,1),t,[C.paper,C.lilacD]);
 return wrap(a,g,t)},
// 10 құс ұядан шығып, қорек тауып оралады
function(a,b,t){const dy=io(seg(b,.1,.95)),NX=-262,NY=30;let g=RR(-430,-275,860,550,0,hex(C.peachL,'#C9B8E2',dy))+O(L(120,330,dy),L(-60,120,dy),L(70,84,dy),hex(C.peach,C.peachD,dy))+cloud(L(-40,60,dy)+t*4,-190,.8,C.paper,.85)+cloud(300-t*5,-120,.6,C.paper,.7)+P('M-430,150Q-160,70 90,150T430,120V275H-430Z',hex(C.sage,C.sageD,dy*.6))+P('M-430,218Q0,170 430,222V275H-430Z',hex(C.sageD,C.green3,dy));
 [130,176,222,268,314].forEach((x,i)=>g+=wheat(x,232+i%2*8,96+i%3*18,seg(a,.3,1),t+i,.42));
 // бұтақ, ұя
 g+=P('M-430,84Q-330,96 -150,70','none','#A9775A',24)+P('M-230,78Q-180,40 -150,-6','none','#A9775A',12)+[[-150,70,-20],[-170,72,40],[-150,-6,-60],[-164,14,-140],[-390,84,-70],[-360,88,60]].map((l,i)=>leaf(l[0],l[1],l[2]+Math.sin(t*1.6+i)*4,56,18,i%2?C.sageD:C.sage,seg(a,.4+i*.06,.8+i*.06))).join('');
 const hp=seg(b,.72,.95),ch=(x,k)=>G(x,NY-34+Math.abs(Math.sin(t*(hp>0?7:3)+k*2))*-6,.95,0,O(0,0,24,C.peach)+P('M-7,2L0,14L7,2Z',C.peachD)+(Math.sin(t*6+k)>0||hp<=0?P(`M-9,-2L0,${f(-16-4*Math.sin(t*6+k))}L9,-2Z`,C.peachD):'')+O(-9,-7,3.5,C.green)+O(9,-7,3.5,C.green));
 const nest=P('M-92,-8Q-86,54 0,56T92,-8Q0,22 -92,-8Z','#B98563')+[...Array(9)].map((_,i)=>P(`M${-80+i*18},${4+Math.abs(i-4)*-2}l${26},${16-i}`,'none',i%2?'#D9A27E':'#8F644B',5)).join('');
 // ұшу жолы
 const K=[[NX+6,NY-74],[-120,-170],[120,-120],[250,20],[226,140],[226,140],[150,-60],[-40,-190],[NX+110,-110],[NX+146,NY-44]],W=[0,.12,.24,.36,.46,.56,.68,.8,.9,1];
 const lv=SC[9].tB-.9,fp=seg(t,lv,SC[9].tB+2.8);let j=0;while(j<8&&fp>W[j+1])j++;const u=(fp-W[j])/(W[j+1]-W[j]),p0=K[Math.max(0,j-1)],p1=K[j],p2=K[j+1],p3=K[Math.min(9,j+2)],cr=i=>.5*(2*p1[i]+(p2[i]-p0[i])*u+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*u*u+(3*p1[i]-p0[i]-3*p2[i]+p3[i])*u*u*u);
 const x=fp<=0?K[0][0]:cr(0),y=(fp<=0?K[0][1]:cr(1))+(fp<=0?Math.sin(t*2)*2:0),gd=fp>.45&&fp<.57,fly=fp>0&&fp<1&&!gd,dir=fp>.57&&fp<1?-1:1;
 if(fp<=0)g+=[0,1,2].map(i=>O(NX+70+i*26,-120+Math.sin(t*5-i)*5,8,C.lilacD,`opacity="${f(seg(t,1,1.4))}"`)).join('');
 const bd=`<g transform="translate(${f(x)} ${f(y)}) scale(${dir} 1) rotate(${f(gd?18+Math.sin(t*14)*14:fly?-8:0)})">`+bird(fp>=1?1.0:.95,fly?Math.sin(t*22)*52+20:-8+Math.sin(t*2)*3,C.lilacD,fp>.5&&fp<1)+'</g>';
 if(fp<=0)g+=bd;g+=ch(NX-34,0)+ch(NX+30,1)+G(NX,NY,back(seg(a,.2,.7)),0,nest);if(fp>0)g+=bd;
 g+=G(NX,NY-108,back(hp)*(1+.1*Math.sin(t*4)),0,hrt(22,C.peachD))+twk(9,26,-120,400,-250,-60,seg(b,.8,1),t,[C.paper,C.peach]);
 return wrap(a,g,t)}];
// ---------- прогресс: он жапырақ
function vine(i,p,th){const x=k=>92+k*62,y=k=>286+Math.sin(k*.95)*9;let s='';const pts=[...Array(21)].map((_,j)=>[x(j/2-.4),y(j/2-.4)]);const d=poly(pts,0);
 s+=P(d,'none',TH[th].ink,3,'opacity=".22"');s+=draw(d,TH[th].ink,5,(i+p+.35)/10);
 for(let k=0;k<10;k++){const up=k%2?1:-1,r=up<0?-52:52;const on=k<i?1:k==i?back(p):0,pv=k==i-1?1-io(p):0,gc=th=='dark'?C.sage:C.sageD;s+=G(x(k),y(k),1,r,P(leafD(36,12),'none',TH[th].ink,2.5,'opacity=".35"'));if(on>0)s+=G(x(k),y(k),on*(k==i?1.28:1+.28*pv),r,P(leafD(36,12),k==i?C.peachD:hex(gc,C.peachD,pv)))}
 return s}

const prog=(i,p,th,o=1)=>`<g opacity="${o}">${vine(i,p,th)}</g>`;
const words=(txt,p,c='')=>{const w=txt.split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.4));return`<span class="w ${c}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*30)}px) rotate(${f((1-q)*2)}deg)">${x}</span>`}).join(' ')};
const svg=c=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">${c}</svg>`;
function scene(i,t){const s=SC[i],th=TH[s.th],a=seg(t,0,1.15),b=seg(t,s.tB,s.tB+s.bl),m=io(seg(t,s.tB,s.tB+.65)),L1=s.lay==1;
 const iy=L(960,L1?772:580,m),is=L(1,L1?.985:.95,m),qy=L1?L(385,350,m):(m<.5?L(385,350,m*2):L(884,866,m*2-1)),qs=L1?L(1.3,1,m):(m<.5?1.3:1),qo=L1?1:(m<.5?1-seg(m,0,.3):seg(m,.7,1));
 let v=svg(G(505,iy,is,0,IL[i](a,b,t),seg(t,0,.12))+prog(i,seg(t,.1,.7),s.th,i==0?seg(t,0,.35):1));
 v+=`<div class="num" style="left:730px;top:${qy-22}px;color:${s.th=='dark'?C.sage:C.green};opacity:${(.9*seg(m,.7,1)).toFixed(2)}">${String(i+1).padStart(2,'0')}</div>`;
 v+=`<div class="q" style="opacity:${qo.toFixed(2)};top:${qy}px;${s.fs?`font-size:${s.fs}px;`:''}color:${th.ink};transform:scale(${qs.toFixed(3)})">${words(s.q,seg(t,.02,.6))}</div>`;
 v+=`<div class="ds" style="color:${th.ink};opacity:${(1-seg(m,0,.35)).toFixed(2)};transform:translateY(${f(-m*60)}px)">${words(s.d,seg(t,.45,1.35))}</div>`;
 const cp=out(seg(t,s.tV-.1,s.tV+.4)),vp=seg(t,s.tV+.05,s.tV+.95),kp=seg(t,s.tK,s.tK+.7);
 v+=`<div class="col"><div class="card" style="opacity:${seg(t,s.tV-.1,s.tV+.15)};clip-path:inset(0 ${f((1-cp)*100)}% 0 0 round 34px);background:${th.card}"><div class="v"${s.vf?` style="font-size:${s.vf}px"`:''}>${words('«'+s.v+'»',vp)}</div><div class="src" style="opacity:${seg(vp,.7,1)}"><b>${s.s}</b>${s.x?'<i>үзінді</i>':''}</div></div>`;
 v+=!s.k?'</div>':`<div class="tip" style="color:${th.ink}"><svg width="66" height="66" viewBox="-33 -33 66 66">${O(0,0,33*back(seg(kp,0,.4)),C.peachD)}${G(0,0,back(seg(kp,.2,.6)),0,flower(22,C.paper,C.peachD,1,6))}</svg><div>${words(s.k,kp)}</div></div></div>`;
 return{bg:th.bg,h:v}}

// ---------- бастапқы / соңғы / обложка
const fam=()=>clip(cdisc(0,0,78),G(-28,24,.72,0,guy(C.green2,'#5B4436',1))+G(30,28,.72,0,gal(C.lilacD,C.peachD,1))+G(2,64,.46,0,guy(C.peachD,'#5B4436',1)));
const AR=[[-292,-250,C.peachL,t=>[2,1,0].map(i=>E(0,30-i*19,42,15,C.green)+E(0,25-i*19,42,15,C.peach)+E(0,25-i*19,26,8,C.peachD)).join('')],[292,-250,C.lilacL,t=>G(0,8,1.35,0,hut(C.paper,C.lilacD))],[-316,-20,C.sageL,t=>fam()],[316,-20,C.peachL,t=>G(0,3,1+.07*Math.sin(t*5),0,hrt(42,C.peachD)+P('M-36,0H-14L-5,-17L6,15L14,0H36','none',C.paper,6))]];
function hero(t,p){const X=505,Y=1380;let s=O(X,1080,330*out(seg(t,.1,1)),C.peachL,'opacity=".8"')+P(`M80,${Y+66}Q${X},${Y-66} 930,${Y+66}Q${X},${Y+118} 80,${Y+66}Z`,C.sage)+E(X,Y+10,130*out(seg(t,.3,.9)),24,'#A9775A');
 const dr=seg(t,.15,.75),gw=seg(t,.75,2.3);if(gw<.25)s+=G(X,L(620,Y,dr*dr),1.5,dr*300,wheatG());s+=wheat(X,Y+6,350,gw,t,1.25);
 s+=wheat(X-108,Y+20,170,seg(t,1.2,2.4),t+1,.62)+wheat(X+108,Y+20,180,seg(t,1.3,2.5),t+2,.62);
 AR.forEach((o,i)=>{const q=seg(t,1.7+i*.28,2.3+i*.28),fl=Math.sin(t*1.7+i*1.4)*7;if(q>0)s+=draw(`M${X+o[0]*.2},1200Q${X+o[0]*.6},${1090+o[1]*.2} ${X+o[0]*.78},${1090+o[1]*.92}`,C.sage,5,q,'opacity=".9"')+G(X+o[0],1090+o[1]+fl,back(q),0,O(0,0,90,C.paper)+O(0,0,80,o[2])+o[3](t)+O(0,0,84,'none',`stroke="${[C.peachD,C.lilacD,C.sageD,C.peachD][i]}" stroke-width="7"`))});
 return s+twk(12,6,90,920,800,1300,seg(t,2.4,3.4),t,[C.peachD,C.lilacD,C.sageD],[[190,820,740,1420],[60,340,740,1200],[670,950,740,1200]])}
const ttl=(p,top,z)=>`<div class="ti" style="top:${top}px;font-size:${z}px">${words('Ризығыңның',seg(p,0,.3),'pe')}<br>${words('берекесіне кедергі',seg(p,.2,.6))}<br>${words('болатын 10 әдет',seg(p,.5,.95))}</div>`;
function intro(t){const z=seg(t,INTRO-.2,INTRO+.4);return{bg:C.cream,h:svg(hero(t))+`<div style="opacity:${1-seg(z,0,.5)}">${ttl(seg(t,.05,1.3),290,86)}</div>`}}
function cover(){return{bg:C.cream,h:svg(hero(9))+ttl(1,290,88)}}
// он бөлімнің белгісі
const MI=[()=>G(0,-8,.46,0,G(-30,-34,1,0,apple(C.peachD))+G(30,-38,.9,0,hrt(34,C.lilacD))+basket('#D9A27E','#E9BC97')),()=>G(4,-2,.3,0,cartI()),()=>G(0,-2,1,0,hrt(30,C.peachD)+hrt(13,C.paper)),()=>G(0,-6,.36,0,P('M-28,-44L-14,-50Q0,-36 14,-50L28,-44L70,-20L56,14L36,4V62H-36V4L-56,14L-70,-20Z',C.lilacD,'none',0,'transform="scale(1.5)"')),()=>sprout(0,38,56,1,0,null),()=>G(0,-2,.23,0,scaleB(-140,150,0,'','',1,0,170)),()=>G(0,2,1,0,flower(38,C.peachD,C.paper,1,6)),()=>G(0,-8,.4,0,cloud(0,0,1,C.lilac)+P('M-40,50l-8,34M4,50l-8,34M48,50l-8,34','none',C.lilacD,11)),()=>G(0,0,.17,0,rug(270,400,1,1)),()=>G(0,2,.52,0,bird(1,10))];
function outro(t){const X=505,Y=852,tr_=out(seg(t,0,1));let g=O(X,585,L(0,390,out(seg(t,.1,1.3))),C.sageL,'opacity=".75"')+P(`M150,${Y}Q${X},${Y-54} 860,${Y}Q${X},${Y+30} 150,${Y}Z`,C.sage);
 g+=draw(`M${X},${Y-8}C${X-14},770 ${X+10},700 ${X},560`,'#A9775A',40,tr_)+[[-250,560],[250,560],[-160,440],[160,440],[0,390]].map((z,i)=>draw(`M${X},${[710,700,640,630,600][i]}Q${X+z[0]*.5},${z[1]+70} ${X+z[0]},${z[1]}`,'#A9775A',[17,17,14,14,16][i],seg(t,.5+i*.08,1.2+i*.08))).join('');
 const PZ=[[-300,640],[-312,495],[-168,600],[-215,362],[-78,474],[0,328],[92,484],[215,362],[312,495],[300,640]];
 for(let i=0;i<34;i++){const an=rnd(i)*360,r=i%2?1:.8,k=PZ[i%10],q=st(seg(t,1.7,3.2),i,34,.35),a2=i*137.5;g+=leaf(X+k[0]+Math.cos(a2*pi/180)*52,k[1]+Math.sin(a2*pi/180)*52,a2+Math.sin(t*1.7+i)*7,54*r,18*r,[C.sageD,C.sage,C.green2,C.peachD,C.sageD][i%5],q)}
 PZ.forEach((z,i)=>{const q=io(st(seg(t,.3,2.2),i,10,.45)),sx=i%2?1180:-100,sy=300+i*70;if(q>0)g+=G(L(sx,X+z[0],q),L(sy,z[1],q)-Math.sin(q*pi)*90+Math.sin(t*1.8+i)*5*q,L(.6,1,q)*(1+.0*i),(1-q)*(i%2?90:-90)+Math.sin(t*1.5+i)*3,O(0,0,58,C.paper)+O(0,0,51,[C.peachL,C.peachL,C.sageL,C.lilacL,C.sageL,C.peachL,C.lilacL,C.sageL,C.peachL,C.lilacL][i])+MI[i]())});
 if(t>3)g+=[0,1,2,3,4].map(i=>{const p=((t-3)*.2+i/5)%1;return leaf(X-360+i*170+Math.sin(p*7+i)*30,430+p*400,p*260,28,10,[C.peachD,C.sageD,C.lilacD][i%3],Math.sin(p*pi)*seg(t,3,3.6))}).join('');
 g+=twk(12,5,80,930,270,820,seg(t,2.4,3.6),t,[C.peachD,C.lilacD,C.paper],[[150,860,290,700]]);
 return{bg:C.cream,h:svg(g)+`<div class="ti" style="top:894px;font-size:66px">${words('Ризық — тек ақша емес.',seg(t,1.2,2),'pe')}</div><div class="ti" style="top:984px;font:550 42px/1.27 Onest;letter-spacing:0;text-wrap:balance">${words('Денсаулық, отбасы, тыныштық және қолыңдағының берекесі де нығмет.',seg(t,2.5,3.8))}</div><div class="ti" style="top:1168px;font-size:58px;line-height:1.2">${words('Шүкір ет. Адал еңбек ет.',seg(t,5,5.8))}<br>${words('Аллаға тәуекел ет.',seg(t,5.8,6.5),'pe')}</div>`+(t>7?`<div class="pill"><div style="position:absolute;inset:0;background:${C.green};border-radius:60px;transform:scaleX(${out(seg(t,7,7.5)).toFixed(3)})"></div><svg style="position:relative;flex:none;transform:scale(${back(seg(t,7.3,7.8)).toFixed(3)})" width="40" height="52" viewBox="0 0 40 52"><path d="M4,4H36V48L20,35L4,48Z" fill="${C.peachD}" stroke="${C.peachD}" stroke-width="4" stroke-linejoin="round"/></svg><div style="position:relative">${words('Өзіңе ескерту ретінде сақтап қой',seg(t,7.2,8))}</div></div>`:'')}}
// ---------- ауысулар
const PRE=.4;let MK=false;const dc=c=>MK?'#000':c;
function trans(type,p,col){const q=io(p);switch(type){
 case'seed':return G(505,1100,1,L(-30,0,q),P(`M0,${f(q*2100)}C${f(-q*2000)},${f(q*600)} ${f(-q*1700)},${f(-q*900)} 0,${f(-q*2300)}C${f(q*1700)},${f(-q*900)} ${f(q*2000)},${f(q*600)} 0,${f(q*2100)}Z`,col));
 case'leaf':return G(-260,1500,1,-52,P(leafD(L(1,3600,q),L(1,2300,q)),dc(C.sageD)))+G(-260,1500,1,-52,P(leafD(L(1,3560,cl(q*1.25-.25)),L(1,2300,cl(q*1.25-.25))),col))+(p>=.97?RR(-10,-10,1100,1940,0,col):'');
 case'coin':return O(812,880,q*1500,dc(C.peachD))+O(812,880,Math.max(0,q*1560-70),col);
 case'heart':return G(505,800,1,0,P(lin(heartP(L(1,2100,q))),col))+(p>=.97?RR(-10,-10,1100,1940,0,col):'');
 case'tag':return G(L(-300,505,q),L(300,900,q),1,L(-70,-14,q),P(lin(scal(12,q*1900,q*1900,.07)),col));
 case'hill':{const y=L(2100,-420,q),c=360*Math.sin(p*pi);return P(`M-20,${f(y+c)}Q540,${f(y-c)} 1100,${f(y+c)}V1960H-20Z`,col)}
 case'pans':{const x=L(-420,560,q);return P(`M-20,-20H${f(x)}Q${f(x+260*Math.sin(p*pi))},960 ${f(x)},1940H-20Z`,col)+P(`M1100,-20H${f(1080-x)}Q${f(1080-x-260*Math.sin(p*pi))},960 ${f(1080-x)},1940H1100Z`,col)}
 case'flower':return G(505,640,1,q*50,[...Array(8)].map((_,i)=>G(0,0,1,i*45,E(0,-q*760,q*760,q*1000,col))).join('')+O(0,0,q*900,col));
 case'rain':return[...Array(9)].map((_,i)=>{const h=L(-200,2200,io(cl(p*1.45-rnd(i*5+2)*.45)));return RR(i*122-14,-220,126,h+200,62,col)}).join('');
 case'rug':{const y=L(-80,2010,q);return RR(-20,-20,1120,y+20,0,col)+(MK||p>=1?'':RR(-20,y-34,1120,68,34,C.lilacD)+RR(-20,y-9,1120,18,0,C.peach))}
 case'cloud':return[...Array(7)].map((_,i)=>O(i*180,L(2300,1500-(i%2)*120,q),q*620,col)).join('')+RR(-20,L(2300,1400,q),1120,1000,0,col)+[...Array(7)].map((_,i)=>O(i*180,L(-420,300+(i%2)*160,q),q*700,col)).join('')+(p>=.97?RR(-10,-10,1100,1940,0,col):'')}return''}
function frame(k,t){uid=0;const N=SC.length;let r,tr='',at='cream',ao=1;
 const next=(type,p,left)=>{const nt=k<N?SC[k].th:'cream',u=PRE-left;let h=svg(trans(type,p,TH[nt].bg));if(u<0)return h+(k>0?svg(prog(k-1,1,p>.5?nt:SC[k-1].th)):'');
  MK=true;const m=trans(type,p,'#fff');MK=false;const nx=k<N?scene(k,u):outro(u);
  return h+(k>0&&k<N?svg(prog(k-1,1,SC[k-1].th)):'')+svg(`<mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">${m}</mask>`)+`<div style="position:absolute;inset:0;mask:url(#mk);-webkit-mask:url(#mk);background:${nx.bg}">${nx.h}</div>`};
 if(k=='cover')r=cover();else if(k==0){r=intro(t+.3);const z=t-INTRO+.6;if(z>0)tr=next('seed',cl(z/.6),INTRO-t)}
 else if(k==N+1)r=outro(t+PRE);
 else{const s=SC[k-1];r=scene(k-1,t+PRE);at=s.th;if(t>s.tE){const p=(t-s.tE)/(s.dur-s.tE);at=p>.5?(k<N?SC[k].th:'cream'):s.th;tr=next(s.tr,p,s.dur-t)}}
 const F=document.getElementById('f');F.style.background=r.bg;F.innerHTML=r.h+tr+`<div class="at" style="color:${TH[at].sub};opacity:${ao}">@nurlanqyzy_nesibeli</div><div class="gr"></div>`+(window.SAFE?'<div class="safe"></div>':'')}

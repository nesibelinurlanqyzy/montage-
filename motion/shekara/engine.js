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
const IL=[
// 01 дастарқан: сұрақтар көбейеді → тынышталады
function(a,b,t){let s='';const d=io(seg(b,0,.55)),cal=io(seg(b,.35,1)),hit=j=>seg(t,.55+j*.62,1.0+j*.62),n=[0,1,2].reduce((q,j)=>q+hit(j),0)/3,md=L(1,-.4,n)*(1-cal)+cal;
 let g=RR(-430,-275,860,550,0,hex(C.peachL,C.sageL,cal*.8))+[...Array(9)].map((_,i)=>RR(-430+i*108,-275,46,550,0,C.paper,'opacity=".22"')).join('');
 const R=[[-330,58,.92,m=>guy(C.green2,'',m,1),0],[-168,34,.92,m=>gal(C.peachD,C.sage,m),1],[168,34,.92,m=>gal(C.sageD,C.peach,m),2],[330,58,.92,m=>guy(C.peachD,'#5B4436',m),3]];
 g+=ring(0,34,L(60,150,io(seg(b,.2,.75))),seg(b,.2,.75),C.lilacD,.5,8);
 g+=pulse(0,34,150,t,seg(b,.8,1),C.lilacD);
 R.forEach((r,i)=>{const e=back(seg(a,i*.08,.5+i*.08)),talk=(1-d)*Math.sin(t*9+i*2)*2.5;g+=G(r[0]+(r[0]<0?1:-1)*n*14*(1-cal),L(330,r[1]+talk+cal*Math.sin(t*2.4+i*1.7)*5,e),r[2],(r[0]<0?1:-1)*n*5*(1-cal)+cal*Math.sin(t*1.7+i*2)*3.5,r[3](1))});
 g+=G(0,L(330,46,back(seg(a,.1,.6)))+n*8*(1-cal)+Math.sin(t*2)*(2+3*cal),1-.05*n*(1-cal),cal*Math.sin(t*1.4)*3,gal(C.lilacD,C.lilac,md));
 // үстел
 g+=E(0,236,470,92,C.green,'opacity=".12"')+E(0,226,470,92,C.paper)+E(0,226,420,74,'none',`stroke="${C.peach}" stroke-width="6" stroke-dasharray="2 16"`);
 const ks=E(0,20,40,9,C.green,'opacity=".15"')+P('M-36,-16H36Q34,20 0,20T-36,-16Z',C.lilacL)+E(0,-16,36,10,C.paper)+E(0,-15,29,7,'#C98D64');
 [[-290,214],[-150,240],[150,240],[290,214]].forEach((p,i)=>{g+=G(p[0],p[1],back(seg(a,.35+i*.06,.8+i*.06)),0,ks);g+=steam(p[0],p[1]-30,t+i,.75*cal,C.paper)});
 g+=G(0,226,back(seg(a,.4,.9)),0,E(0,14,92,20,C.peachD)+E(0,8,92,19,C.peachL)+[[-44,0],[-14,4],[18,2],[48,0],[-30,-20],[4,-22],[34,-20],[2,-40]].map(z=>E(z[0],z[1],22,15,'#D9995F')+E(z[0]-4,z[1]-5,10,4,'#EDBE8C')).join(''));
 s+=G(0,0,L(.92,1,out(seg(a,0,.6))),0,clip(cardR(),cam(g,t,0,30)),seg(a,0,.3));
 // үш сұрақ, артынан ұсақ «?» көпіршіктер
 const Q=[[-268,-186,300,-1,C.green,C.paper,['Қашан тұрмысқа','шығасың?']],[18,-206,244,-1,C.peachD,C.paper,['Қашан балалы','боласың?']],[290,-182,222,1,C.lilacD,C.paper,['Айлығың','қанша?']]];
 for(let i=0;i<8;i++){const p=back(seg(t,1.9+i*.11,2.3+i*.11)),o=io(st(d,i,8,.4)),x=[-400,-132,150,400,-215,222,-60,70][i],y=[-86,-108,-104,-80,-74,-72,-92,-96][i];if(p>0&&o<1)s+=G(x,y-o*80,p*(1-o)*.8,Math.sin(t*5+i)*6,P(lin(bub(76,62,i%2?1:-1)),[C.sageD,C.peach,C.lilac][i%3])+T(0,17,'?',46,i%3?C.green:C.paper))}
 Q.forEach((q,j)=>{const h=hit(j),o=io(seg(d,j*.16,.6+j*.16));if(h>0&&o<1)s+=G(q[0]+Math.sin(t*2+j)*4,q[1]-o*50,back(h)*(1-o*.6),Math.sin(h*18)*(1-h)*8,qb(q[2],104,q[3],q[4],q[6],q[5]),1-o);
  if(o>0)for(let i=0;i<7;i++){const w=seg(d,j*.16+i*.02,.75+j*.12+i*.03);if(w>0&&w<1)s+=G(q[0]+(i-3)*34+Math.sin(w*6+i)*18,q[1]-w*70+(i%2)*30,Math.sin(w*pi)*.8,w*160+i*40,P(leafD(42,15),[q[4],C.sage,C.peach][i%3]))}});
 s+=twk(7,21,-200,200,-240,-90,seg(b,.6,1),t,[C.paper,C.lilacD,C.peachD]);
 return s},
// 02 үстелдегі телефон: қол созылады → құлып → қол тартылады
function(a,b,t){let s='';const nt=back(seg(t,.75,1.15)),re=io(seg(b,.0,.36)),lk=seg(b,.36,.56),rt=io(seg(b,.56,.9)),sh_=Math.sin(seg(b,.4,.62)*22)*(1-seg(b,.4,.62))*7;
 let g=RR(-430,-275,860,550,0,'#E9BC97')+[...Array(6)].map((_,i)=>RR(-430,-275+i*92,860,4,0,'#D9A27E')+P(`M${-400+i*70},${-236+i*92}q180,${i%2?18:-18} 420,0`,'none','#DDAB86',4)).join('');
 g+=G(-300,-120,back(seg(a,.1,.6)),0,G(0,0,.98,0,cupTop(t)))+steam(-300,-140,t,.6);
 g+=G(-292,150,back(seg(a,.2,.7)),-12,RR(-92,-62,184,132,12,C.green,'opacity=".14"')+RR(-92,-70,184,132,12,C.green2)+RR(-92,-70,26,132,8,C.lilacD)+G(16,-4,1,0,star8(26,C.peach)+star8(15,C.green2)));
 g+=ring(-10,0,L(120,262,io(seg(b,.36,.75))),seg(b,.36,.72),C.lilacD,.7,9)+pulse(-10,0,262,t,seg(b,.7,.9),C.lilacD);
 // телефон
 const wake=seg(t,.55,.8);let c=RR(-105,-205,210,410,0,hex(C.green,C.lilac,wake*(1-0)))+P('M-105,90Q0,20 105,100V205H-105Z',C.lilacD,'none',0,`opacity="${f(.7*wake)}"`)+T(0,-108,'21:40',54,C.paper,'middle','Onest',700,`opacity="${f(wake)}"`);
 c+=lk>0?'':'';c+=G(0,L(-150,-26,cl(nt)),cl(nt,0,1.1),0,RR(-92,-44,184,88,20,C.paper)+O(-58,0,22,C.peach)+P('M-68,10v-18a10,10 0 0,1 20,0v18z'.replace(/v-18.*/,'q10,-26 20,0z'),C.paper)+RR(-26,-20,92,13,6,C.sageD)+RR(-26,6,70,12,6,C.sageL),cl(nt)*(1-seg(b,.34,.42)));
 if(lk>0)c+=`<rect x="-105" y="-205" width="210" height="410" fill="${C.green}" opacity="${f(.55*seg(lk,0,.4))}"/>`+G(0,34,back(seg(lk,.05,.5))*(1.25+.06*seg(b,.8,1)*Math.sin(t*2.4)),sh_,lockI(1,1-io(seg(lk,.45,.75)),C.peachL,C.green));
 g+=G(-10,L(420,0,back(seg(a,0,.6))),1,-5+seg(b,.8,1)*Math.sin(t*1.5)*2.2+sh_*.4+(t>.75&&t<1.2?Math.sin(t*60)*1.4:0),phone(210,410,c));
 // қол
 const hx=L(620,84,re)+(lk>0?Math.sin(seg(b,.38,.6)*20)*(1-seg(b,.38,.6))*10:0)+rt*330,hy=L(170,40,re)+rt*70;g+=G(hx+10,hy+14,1,10,RR(0,-16,1100,110,30,C.green,'opacity=".12"'))+G(hx,hy,1,10,hand(C.sageD));
 s+=G(0,0,L(.92,1,out(seg(a,0,.6))),0,clip(cardR(),cam(g,t,-10,0)),seg(a,0,.3));return s},
// 03 жеке хат: скриншот → жіберіле жаздайды → құлып
function(a,b,t){let s='';const sn=seg(b,.0,.1),th=io(seg(b,.08,.3)),fg=io(seg(b,.28,.46)),st_=seg(b,.46,.56),bk=io(seg(b,.58,.78)),lk=seg(b,.74,.92);
 let g=RR(-430,-275,860,550,0,C.green2)+O(-250,40,300,C.green,'opacity=".25"')+O(290,-60,260,C.green,'opacity=".25"');
 // оң: топ чаты
 let c2=RR(-125,-235,250,470,0,C.sageL)+RR(-125,-235,250,92,0,C.paper)+[C.peach,C.lilac,C.sage].map((c,i)=>O(-88+i*30,-180,23,c,`stroke="${C.paper}" stroke-width="5"`)).join('')+T(22,-170,'Топ',30,C.ink,'start')+G(-34,-104,1,0,P(lin(bub(150,48,-1)),C.paper)+lns(100,2,C.sage))+G(34,-34,1,0,P(lin(bub(150,48,1)),C.sageD)+lns(100,2,C.sageL))+RR(-125,34,250,201,0,C.paper)+RR(-108,50,154,160,16,C.sageL)+G(86,176,1+(fg>.9&&st_<1?.06*Math.sin(t*12):0),0,O(0,0,31,hex(C.peachD,C.sage,bk))+P('M-12,-12L17,0L-12,12L-7,0Z',C.paper));
 g+=G(L(640,262,back(seg(a,.15,.75))),6,1,3,phone(250,470,c2));
 g+=[0,1,2,3,4,5].map(i=>{const p=(t*.16+i/6)%1;return leaf(-60+Math.sin(i*2.4+p*5)*60+i*14,270-p*560,-90+Math.sin(t*2+i)*40,34,11,[C.sage,C.peach,C.lilac][i%3],seg(b,.8,1)*Math.sin(p*pi))}).join('');
 // сол: жеке хат
 const msg=[[-22,-108,170,-1,C.paper,C.sage],[22,-26,170,1,C.lilacD,C.lilacL],[-14,56,186,-1,C.paper,C.sage],[30,134,150,1,C.lilacD,C.lilacL]];
 const chat=(p)=>RR(-140,-245,280,490,0,C.lilacL)+RR(-140,-245,280,92,0,C.paper)+G(-96,-190,.33,0,O(0,0,92,C.lilac)+clip(cdisc(0,0,92),G(0,22,1.05,0,gal(C.green2,C.peachD))))+T(-52,-180,'Жеке хат',29,C.ink,'start')+msg.map((m,i)=>{const q=back(st(p,i,4,.5));return q>0?G(m[0],m[1],q,0,P(lin(bub(m[2],58,m[3])),m[4])+lns(m[2]-54,2,m[5])):''}).join('')+G(0,205,1,0,RR(-118,-20,236,40,20,C.paper));
 const full=chat(seg(t,.4,1.35));let c1=full+(lk>0?`<rect x="-140" y="-245" width="280" height="490" fill="${C.green}" opacity="${f(.5*seg(lk,0,.5))}"/>`:'')+(sn>0&&sn<1?`<rect x="-140" y="-245" width="280" height="490" fill="#fff" opacity="${f(Math.sin(sn*pi)*.95)}"/>`:'');
 g+=ring(-215,4,L(180,290,io(seg(b,.74,1))),seg(b,.72,.95),C.peachD,.35,8)+pulse(-215,4,200,t,seg(b,.92,1),C.peach);
 g+=G(L(-660,-215,back(seg(a,0,.6))),4,1,-3,phone(280,490,c1)+(lk>0?G(0,10,back(seg(lk,0,.6))*(1+.05*seg(b,.9,1)*Math.sin(t*2.4)),seg(b,.9,1)*Math.sin(t*1.8)*4,O(0,6,92,C.paper)+G(0,-14,1.35,0,lockI(1,1-io(seg(lk,.5,.9)),C.peachD))):''));
 // скриншот ұшып барады да, қайтады
 if(sn>.4&&bk<1){const u=th*(1-bk),x=L(-215,232,u),y=L(4,136,u)-Math.sin(u*pi)*120,k=L(.92,.31,Math.min(1,u*1.3)),sk=st_>0&&st_<1?Math.sin(st_*20)*5*(1-st_):0;g+=G(x+sk,y,k,L(-3,3,u)+Math.sin(u*pi)*10,RR(-152,-257,304,514,26,C.paper)+clip(rp(-140,-245,280,490,16),chat(1))+RR(-152,-257,304,514,26,'none',`stroke="${C.peach}" stroke-width="12"`),1-seg(bk,.85,1))}
 // саусақ: басылмай тоқтайды
 if(fg>0){const y=L(420,206,fg)+bk*260,x=L(430,356,fg)+bk*90;g+=G(x,y,.62,68,hand(C.peachD));if(st_>0&&st_<1)g+=[0,1].map(i=>O(346,182,40+st_*50+i*24,'none',`stroke="${C.peach}" stroke-width="6" opacity="${f(1-st_)}"`)).join('')}
 s+=G(0,0,L(.92,1,out(seg(a,0,.6))),0,clip(cardR(),cam(g,t,-215,4)),seg(a,0,.3));return s},
// 04 есік: қағады → күтеді → рұқсат → ашылады
function(a,b,t){let s='';const kn=[.02,.09,.16],wt=seg(b,.24,.44),ok=back(seg(b,.46,.56)),op=io(seg(b,.6,.84)),k=kn.reduce((q,p)=>q+Math.sin(seg(b,p,p+.06)*pi),0);
 let g=RR(-430,-275,860,550,0,'#EFE6F6')+RR(-430,-275,860,360,0,C.lilacL)+[...Array(9)].map((_,i)=>RR(-430+i*100,-275,4,470,0,C.lilac,'opacity=".6"')).join('')+RR(-430,186,860,100,0,'#C9B9A6')+RR(-430,180,860,12,0,C.paper);
 // бра, нөмір, қоңырау
 g+=glow(-20,-170,190,.7+.3*op,C.peach)+P('M-50,-150L-34,-196H-6L10,-150Z',C.peachD)+RR(-26,-206,12,14,4,C.green);
 // есік ойығы
 const dx=150,dw=236,dh=406,top=-220;g+=RR(dx-dw/2-22,top-22,dw+44,dh+22,14,C.green)+clip(rp(dx-dw/2,top,dw,dh,6),RR(dx-dw/2,top,dw,dh,0,C.peachL)+glow(dx,0,300,op,C.peach)+RR(dx-dw/2,top,dw,84,0,C.peach,'opacity=".5"')+RR(dx+14,-140,76,96,8,C.paper)+G(dx+52,-92,1,0,flower(26,C.lilacD,C.peachD,1,6))+RR(dx-dw/2,150,dw,40,0,'#D9A27E')+G(dx+26,L(196,182,op),.93,0,fig(C.green2,G(0,0,1,Math.sin(t*2.6)*5,headG(C.peachD,1)),G(0,0,1,0,P('M-46,-206Q-92,-150 -30,-128','none',C.green2,28)+O(-26,-126,15,SK))),seg(op,.02,.3)));
 const w=1-op*.8;g+=`<g transform="translate(${dx+dw/2} 0) scale(${w.toFixed(3)} 1)">`+RR(-dw,top,dw,dh,6,C.sageD)+RR(-dw+28,top+30,dw-56,150,10,C.sage)+RR(-dw+28,top+206,dw-56,170,10,C.sage)+O(-dw+30,top+246,14,C.peach)+RR(-dw+24,top+240,52,12,6,C.peach)+O(-dw/2,top+64,12,C.green)+O(-dw/2,top+64,6,C.lilacL)+'</g>';
 g+=RR(dx+dw/2+38,-60,40,56,10,C.paper)+O(dx+dw/2+58,-32,11,C.peachD);
 if(op>0)g+=P(`M${f(dx-dw/2)},186H${f(dx+dw/2*(op*2-1))}L${f(dx+dw/2*(op*2-1)+30)},286H${f(dx-dw/2-90)}Z`,C.peachL,'none',0,`opacity="${f(.65*op)}"`);
 g+=RR(dx-110,196,220,26,10,C.green2)+RR(dx-96,203,192,5,2,C.sage)+G(372,200,1,Math.sin(t*1.3)*2.5,plant(0,0,1))+[0,1,2,3,4,5,6].map(i=>{const p=(t*.2+i/7)%1;return O(60+i*34+Math.sin(p*6+i)*26,180-p*330,5+i%3*2,C.peach,`opacity="${f(.9*op*Math.sin(p*pi))}"`)}).join('');
 // қонақ, гүл ұстаған
 const gx=L(-560,-66,back(seg(a,.15,.95))),stp=(1-seg(a,.15,.95))*Math.sin(t*16)*6,ax=94+k*16,ay=-282-k*3,rest=io(seg(b,.24,.32));
 g+=G(gx,234+stp,1.02,0,fig(C.lilacD,G(0,0,1,op*Math.sin(t*2.6+1.6)*5,headM('#5B4436',L(.5,1,cl(ok)))),P(`M44,-206Q${f(L(92,70,rest))},${f(L(-186,-150,rest))} ${f(L(ax,34,rest))},${f(L(ay,-122,rest))}`,'none',C.lilacD,28)+O(L(ax,34,rest),L(ay,-122,rest),16,SK))+G(-34,-120,1,-14,P('M-30,60L-46,-34H46L30,60Q0,72 -30,60Z',C.paper)+[[-26,-46,0],[8,-62,1],[36,-40,2],[-2,-32,3]].map(z=>G(z[0],z[1],.9,z[2]*20,flower(26,[C.peachD,C.peach,C.lilac,C.paper][z[2]],C.green,1,6))).join(''))+P('M-46,-206Q-86,-150 -40,-104','none',C.lilacD,28)+O(-36,-100,16,SK));
 kn.forEach((p,i)=>{const q=seg(b,p,p+.12);if(q>0&&q<1)g+=[-1,0,1].map(j=>G(56,-56,1,j*38,P(`M${f(16+q*22)},0h${f(22*(1-q))}`,'none',C.peachD,8))).join('')});
 // күту нүктелері → рұқсат
 if(wt>0&&ok<=.02)g+=G(-20,-236+20,back(seg(wt,0,.3)),0,'')+G(-262,-190,back(seg(wt,0,.3)),0,P(lin(bub(150,76,1)),C.paper)+[0,1,2].map(i=>O(-34+i*34,Math.sin(t*7-i)*6,9,C.lilacD)).join(''));
 if(ok>0&&op<.9)g+=G(150,-120,ok*(1-seg(op,.6,.9)),0,O(0,0,58,C.paper)+tickM(0,2,1.7,C.sageD,seg(b,.49,.58),8));
 s+=G(0,0,L(.92,1,out(seg(a,0,.6))),0,clip(cardR(),cam(g,t,150,0)),seg(a,0,.3));return s},
// 05 «бүгін емес» → күн ауысады, жылылық сақталады
function(a,b,t){let s='';const m1=seg(t,.75,1.5),m2=seg(t,2.35,3.05),dt=seg(t,1.75,2.35),mv=io(seg(b,.1,.55)),wm=io(seg(b,.4,1)),Mm=SC[4].m;
 let g=RR(-430,-275,860,550,0,C.cream)+O(-318,20,190,C.sageL,'opacity=".7"')+O(318,20,190,C.peachL,'opacity=".8"');
 g+=draw('M-318,150C-250,300 250,300 318,150',C.peachD,9,wm);
 g+=O(-318,30,L(0,106,out(seg(a,.2,.9))),C.paper)+O(318,30,L(0,106,out(seg(a,.3,1))),C.paper)+ring(-318,30,L(60,106,out(seg(a,.2,.9))),seg(a,.2,1),C.sageD,.6,8)+ring(318,30,L(60,106,out(seg(a,.3,1))),seg(a,.3,1),C.lilacD,.6,8);
 const sad=seg(t,1.3,1.7)*(1-seg(t,2.5,3));
 g+=clip(cdisc(-318,30,104),G(-318,L(260,50,back(seg(a,.2,.8))),.92,Math.sin(t*1.8)*4,gal(C.green2,C.peachD,1-sad*.8)))+clip(cdisc(318,30,104),G(318,L(260,50,back(seg(a,.3,.9))),.92,-Math.sin(t*1.7)*4,gal(C.sageD,C.lilacD,L(.3,1,seg(t,2.9,3.4)))));
 // телефон
 const ln=(x,l,p,c)=>l.map((z,i)=>T(x,i*36,z.slice(0,Math.round(cl(p*l.join('').length-(i?l[0].length:0),0,z.length))),29,c,'start','Onest',600)).join('');
 let c=RR(-190,-262,380,524,0,C.lilacL)+RR(-190,-262,380,44,0,C.paper);
 const q1=back(seg(t,.6,.95)),q2=back(seg(t,2.2,2.55));
 if(q1>0)c+=G(3,-150,q1,0,P(lin(bub(350,104,1)),C.lilacD)+G(-150,-8,1,0,ln(0,['Бүгін қонақ','қабылдай алмаймын.'],m1,C.paper)));
 if(dt>0&&dt<1)c+=G(-120,-40,1,0,P(lin(bub(110,56,-1)),C.paper)+[0,1,2].map(i=>O(-24+i*24,Math.sin(t*9-i)*5,7,C.sageD)).join(''));
 if(q2>0)c+=G(-3,-22,q2,0,P(lin(bub(350,104,-1)),C.paper)+G(-150,-8,1,0,ln(0,['Жарайды, басқа','күні кездесерміз.'],m2,C.ink)));
 // күнтізбе
 const cq=back(seg(b,0,.18));if(cq>0){let k=RR(-160,-78,320,168,20,C.paper)+P('M-160,-44V-58a20,20 0 0,1 20,-20H140a20,20 0 0,1 20,20V-44Z',C.sageD);for(let i=0;i<14;i++)k+=O(-126+i%7*42,-10+Math.floor(i/7)*56,13,C.sageL);
  const x=L(-126+2*42,-126+5*42,mv),y=L(-10,46,mv)-Math.sin(mv*pi)*46;k+=mv>.02?O(-42,-10,18,'none',`stroke="${C.peach}" stroke-width="5" stroke-dasharray="6 8"`):'';k+=G(x,y,1.0+.25*Math.sin(mv*pi),0,O(0,0,22,C.peachD)+P(lin(heartP(12)),C.paper));if(mv>=1)k+=O(84,46,22+30*seg(b,.55,.8),'none',`stroke="${C.peachD}" stroke-width="5" opacity="${f(1-seg(b,.55,.8))}"`);c+=G(0,146,cq,0,k)}
 g+=G(0,L(640,14,back(seg(a,0,.6))),1,0,phone(380,524,c));
 if(wm>0){g+=[0,1,2].map(i=>{const p=(t*.28+i/3)%1,u=1-p,x=u*u*u*-318+3*u*u*p*-250+3*u*p*p*250+p*p*p*318,y=u*u*u*150+3*u*u*p*300+3*u*p*p*300+p*p*p*150;return Math.abs(x)<206?'':G(x,y-26,1,0,P(lin(heartP(13)),C.lilacD),wm)}).join('');[-250,250].forEach((x,i)=>g+=G(x,196+Math.sin(t*2.2+i*2)*6,back(seg(b,.6+i*.12,.85+i*.12))*1.0,0,P(lin(heartP(26*(1+.06*Math.sin(t*5)))),C.peachD)));g+=twk(10,50,-420,420,-250,-110,seg(b,.6,1),t,[C.peachD,C.lilacD,C.sageD],[[-215,215,-280,280]])}
 s+=G(0,0,L(.92,1,out(seg(a,0,.6))),0,clip(cardR(),cam(g,t,0,14)),seg(a,0,.3));return s}];
// ---------- прогресс: бес шеңбер, бірте-бірте тұйықталады
function prog(i,p,th,o=1){const dk=th=='dark',ln=dk?C.sage:C.green,PC2=[C.peachD,C.lilacD,C.sageD,C.peachD,C.lilacD];let s='';for(let k=0;k<5;k++){const x=112+k*76,q=k<i?1:k==i?io(p):0,c=dk&&k==2?C.sageL:PC2[k];s+=O(x,276,24,'none',`stroke="${ln}" stroke-width="3" opacity=".3"`);if(q>0)s+=O(x,276,24*q,c,'opacity=".3"')+G(x,276,1,-90,draw('M24,0A24,24 0 1,1 -24,0A24,24 0 1,1 24,0',c,7,q))+O(x,276,8*back(seg(q,.6,1)),c)}return`<g opacity="${o}">${s}</g>`}
const words=(txt,p,c='')=>{const w=txt.split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.4));return`<span class="w ${c}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*30)}px) rotate(${f((1-q)*2)}deg)">${x}</span>`}).join(' ')};
const svg=c=>`<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">${c}</svg>`;
function scene(i,t){const s=SC[i],th=TH[s.th],a=seg(t,0,1.15),b=seg(t,s.tB,s.tB+s.bl),m=io(seg(t,s.tB,s.tB+.65)),L1=s.lay==1;
 const iy=L(960,L1?772:580,m),is=L(1,L1?.985:.95,m),qy=L1?L(385,350,m):(m<.5?L(385,350,m*2):L(884,866,m*2-1)),qs=L1?L(1.3,1,m):(m<.5?1.3:1),qo=L1?1:(m<.5?1-seg(m,0,.3):seg(m,.7,1));
 let v=svg(G(505,iy,is,0,IL[i](a,b,t),seg(t,0,.12))+prog(i,seg(t,.1,.7),s.th,i==0?seg(t,0,.35):1));
 v+=`<div class="num" style="left:730px;top:${qy-22}px;color:${s.th=='dark'?C.sage:C.green};opacity:${(.9*seg(m,.7,1)).toFixed(2)}">${String(i+1).padStart(2,'0')}</div>`;
 v+=`<div class="q" style="opacity:${qo.toFixed(2)};top:${qy}px;color:${th.ink};transform:scale(${qs.toFixed(3)})">${words(s.q,seg(t,.02,.6))}</div>`;
 const cp=out(seg(t,s.tV-.1,s.tV+.4)),vp=seg(t,s.tV+.05,s.tV+.95),kp=seg(t,s.tK,s.tK+.7);
 v+=`<div class="col"><div class="card" style="opacity:${seg(t,s.tV-.1,s.tV+.15)};clip-path:inset(0 ${f((1-cp)*100)}% 0 0 round 34px);background:${th.card}"><div class="v">${words('«'+s.v+'»',vp)}</div><div class="src" style="opacity:${seg(vp,.7,1)}"><b>${s.s}</b>${s.x?'<i>үзінді</i>':''}</div></div>`;
 v+=!s.k?'</div>':`<div class="tip" style="color:${th.ink}"><svg width="66" height="66" viewBox="-33 -33 66 66">${O(0,0,33*back(seg(kp,0,.4)),C.peachD)}${G(0,0,back(seg(kp,.2,.6)),0,flower(22,C.paper,C.peachD,1,6))}</svg><div>${words(s.k,kp)}</div></div></div>`;
 return{bg:th.bg,h:v}}

// ---------- бастапқы / соңғы / обложка
const APP=[ // бұрыш, радиусқа қосымша, келу уақыты, сурет
 [-150,92,.95,t=>G(0,0,.62,-12,phone(130,220,RR(-65,-110,130,220,0,C.lilacL)+[0,1,2].map(i=>G(0,-50+i*52,1,0,RR(-50,-18,100,36,12,[C.peachD,C.paper,C.peachD][i]))).join('')))],
 [-38,86,1.25,t=>G(0,0,1,6,P(lin(bub(140,104,-1)),C.peachD)+T(0,28,'?',78,C.paper))],
 [-93,66,1.6,t=>G(0,0,1,-4,P(lin(bub(168,78,1)),C.green2)+lns(110,2,C.sage))],
 [158,104,1.9,t=>G(0,0,.98,4,sil(C.sage,0))],
 [22,104,2.15,t=>G(0,0,.98,-4,sil(C.sage,1))],
 [-172,96,2.5,t=>G(0,0,.7,8,P(lin(bub(140,104,1)),C.lilac)+T(0,28,'?',78,C.green))],
 [-8,92,2.7,t=>G(0,0,1,0,O(0,0,40,C.lilacD)+G(0,0,1.3,0,P('M-20,14C-14,4 -18,-22 0,-24S14,4 20,14Z',C.paper)+O(0,20,7,C.paper)))]];
function hero(cx,cy,R,t,p,fr){let s='';const hit=APP.reduce((q,o)=>q+Math.sin(seg(t,o[2]+.55,o[2]+1.0)*pi)*.5,0),r=R*(1+.012*Math.sin(t*2.2));
 s+=O(cx,cy,r*1.0*out(seg(p,0,.6)),C.lilacL)+[1,2].map(i=>O(cx,cy,r+i*18+Math.sin(t*2+i)*4,'none',`stroke="${C.lilac}" stroke-width="4" opacity="${f(.5/i*seg(p,.6,1)+.2*Math.min(1,hit))}"`)).join('');
 s+=clip(cdisc(cx,cy,r),G(cx,L(cy+420,cy+36,back(seg(p,0,.55))),1.62,Math.sin(t*1.4)*1.2,gal(C.green2,C.peachD,1)));
 s+=ring(cx,cy,r,seg(p,.35,1),C.lilacD,0,11);
 APP.forEach((o,i)=>{const q=seg(t,o[2]-.25,o[2]+.6),k=seg(t,o[2]+.6,o[2]+1.3),an=o[0]*pi/180,d=L(i==2?R+4:700,R+o[1]-26,io(q))+(fr?26:26*out(k)+Math.sin(k*pi)*14);if(q>0||fr)s+=G(cx+Math.cos(an)*(fr?R+o[1]:d),cy+Math.sin(an)*(fr?R+o[1]:d)*1.06,i==2&&!fr?back(q):1,0,o[3](t));
  if(q>=1&&k<1&&!fr)s+=G(cx,cy,1,o[0],P(`M${f(Math.cos(.34)*r)},${f(-Math.sin(.34)*r)}A${f(r)},${f(r)} 0 0,1 ${f(Math.cos(.34)*r)},${f(Math.sin(.34)*r)}`,'none',C.peachD,14*(1-k)))});
 return s}
const ttl=(p,top,size)=>`<div class="ti" style="top:${top}px;font-size:${size}px">${words('Исламда',seg(p,0,.3))}<br>${words('жеке шекара',seg(p,.2,.6),'pe')}<br>${words('деген бар ма?',seg(p,.5,.9))}</div>`;
function intro(t){const z=seg(t,INTRO-.2,INTRO+.4);return{bg:C.cream,h:svg(hero(505,1090,232,t,seg(t,.1,1.3)))+`<div style="opacity:${1-seg(z,0,.5)}">${ttl(seg(t,.05,1.3),300,84)}</div>`}}
function cover(){return{bg:C.cream,h:svg(hero(505,1090,232,9,1,1))+ttl(1,300,86)}}
function outro(t){const ap=io(seg(t,.2,2.2)),dx=L(420,196,ap),R=186,y=560,by=t>2.2?Math.sin(seg(t,2.2,3)*pi*2)*6*(1-seg(t,2.2,3)):0,br=Math.sin(t*1.6)*2;let g=O(505,y,L(0,430,out(seg(t,.2,2.4))),C.peachL,'opacity=".75"');
 [-1,1].forEach((z,i)=>{const x=505+z*(dx+by),c=i?C.lilacD:C.sageD;g+=O(x,y,R+br,i?C.lilacL:C.sageL)+clip(cdisc(x,y,R),G(x,y+44+Math.sin(t*2+i)*4,1.4,z*-2+Math.sin(t*1.6+i*1.5)*3.5,i?gal(C.sageD,C.lilacD,1):gal(C.green2,C.peachD,1)))+G(x,y,1,-90,draw(`M${R+br},0A${R+br},${R+br} 0 1,1 ${-R-br},0A${R+br},${R+br} 0 1,1 ${R+br},0`,c,11,seg(t,0,1)))});
 // түйіскен жерінен жапырақ өседі
 const q=seg(t,2.1,3.4);g+=[-1,1].map(z=>[[ -90,1.0],[-52,.8],[-24,.62]].map((l,i)=>leaf(505,y+z*8,z>0?90+(l[0]+90)*1:l[0]-(0),96*l[1],27*l[1],[C.green2,C.sageD,C.peachD][i],seg(q,i*.15,.5+i*.15))+(i?leaf(505,y+z*8,z>0?90-(l[0]+90):-180-l[0],96*l[1],27*l[1],[C.green2,C.sageD,C.peachD][i],seg(q,i*.15,.5+i*.15)):'')).join('')).join('')+G(505,y,back(seg(q,.5,1))*(1+.09*Math.sin(t*4.2)),0,O(0,0,34,C.paper)+P(lin(heartP(17)),C.peachD));
 g+=twk(16,9,70,940,290,860,seg(t,2.4,3.8),t,[C.sage,C.lilac,C.peachD],[[150,860,360,760]]);
 return{bg:C.cream,h:svg(g)+`<div class="ti" style="top:880px;font-size:62px;line-height:1.2">${words('Жеке шекараны сақтау —',seg(t,1.0,1.8))}<br>${words('бір-біріңнен алыстау емес,',seg(t,2.0,2.8))}<br>${words('бір-біріңді құрметтеу.',seg(t,3.2,4),'pe')}</div>`+(t>4.9?`<div class="pill"><div style="position:absolute;inset:0;background:${C.green};border-radius:60px;transform:scaleX(${out(seg(t,4.9,5.4)).toFixed(3)})"></div><svg style="position:relative;flex:none;transform:scale(${back(seg(t,5.2,5.7)).toFixed(3)})" width="40" height="52" viewBox="0 0 40 52"><path d="M4,4H36V48L20,35L4,48Z" fill="${C.peachD}" stroke="${C.peachD}" stroke-width="4" stroke-linejoin="round"/></svg><div style="position:relative">${words('Өзіңе ескерту ретінде сақтап қой',seg(t,5.1,5.9))}</div></div>`:'')}}
// ---------- ауысулар
const PRE=.4;let MK=false;const dc=c=>MK?'#000':c;
function trans(type,p,col){const q=io(p);switch(type){
 case'ring0':return O(505,1090,q*1500,dc(C.lilacD))+O(505,1090,Math.max(0,q*1500-60),col);
 case'bubble':return G(505,780,1,L(-10,0,q),P(lin(bub(L(1,3400,q),L(1,3600,q),-1)),col));
 case'lock':return G(495,600,1,0,O(0,0,q*1700,col)+P(`M${f(-q*300)},0L${f(-q*700)},${f(q*2600)}H${f(q*700)}L${f(q*300)},0Z`,col));
 case'door':{const x=L(-60,1160,q),k=Math.sin(p*pi)*120;return P(`M-20,-20H${f(x)}L${f(x+60)},${f(-20-k*0)}V${f(1940)}L${f(x)},1940H-20Z`,dc(C.sageD))+RR(-20,-20,x+20,1980,0,col)+(MK?'':O(x+34,980,15,C.peach))}
 case'beam':{const w=q*2300;return P(`M655,${f(L(400,-200,q))}L${f(655-w)},2000H${f(655+w)}Z`,col)+O(655,L(500,900,q),q*1600,col)}
 case'link':return O(L(187,300,q),L(770,960,q),q*1350,col)+O(L(823,780,q),L(770,960,q),q*1350,col)}return''}
function frame(k,t){uid=0;const N=SC.length;let r,tr='',at='cream',ao=1;
 const next=(type,p,left)=>{const nt=k<N?SC[k].th:'cream',u=PRE-left;let h=svg(trans(type,p,TH[nt].bg));if(u<0)return h+(k>0?svg(prog(k-1,1,p>.5?nt:SC[k-1].th)):'');
  MK=true;const m=trans(type,p,'#fff');MK=false;const nx=k<N?scene(k,u):outro(u);
  return h+(k>0&&k<N?svg(prog(k-1,1,SC[k-1].th)):'')+svg(`<mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">${m}</mask>`)+`<div style="position:absolute;inset:0;mask:url(#mk);-webkit-mask:url(#mk);background:${nx.bg}">${nx.h}</div>`};
 if(k=='cover')r=cover();else if(k==0){r=intro(t+.3);const z=t-INTRO+.6;if(z>0)tr=next('ring0',cl(z/.6),INTRO-t)}
 else if(k==N+1)r=outro(t+PRE);
 else{const s=SC[k-1];r=scene(k-1,t+PRE);at=s.th;if(t>s.tE){const p=(t-s.tE)/(s.dur-s.tE);at=p>.5?(k<N?SC[k].th:'cream'):s.th;tr=next(s.tr,p,s.dur-t)}}
 const F=document.getElementById('f');F.style.background=r.bg;F.innerHTML=r.h+tr+`<div class="at" style="color:${TH[at].sub};opacity:${ao}">@nurlanqyzy_nesibeli</div><div class="gr"></div>`+(window.SAFE?'<div class="safe"></div>':'')}

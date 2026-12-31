// Фирмалық құралдар: «12 уайым» жобасынан бері қолданылып келе жатқан түстер, пішіндер, заттар
export const C={cream:'#F5EDDF',paper:'#FFFBF3',sage:'#A7BA96',sageD:'#6F8E6B',sageL:'#D5DFCB',peach:'#F5C6A9',peachD:'#E98D5E',peachL:'#FBE3D3',lilac:'#CABDDA',lilacD:'#9380BF',lilacL:'#E6DEF3',green:'#163D31',green2:'#2D5A4A',green3:'#3E6E5B',ink:'#1B352C',blot:'#17302A',goldL:'#F5C6A9'};
export const TH={cream:{bg:C.cream,ink:C.ink,card:C.paper,sub:'#5E7168'},peach:{bg:'#F8D3BC',ink:C.ink,card:C.paper,sub:'#5E5F55'},sage:{bg:'#BCCCB1',ink:C.ink,card:C.paper,sub:'#475E50'},lilac:{bg:'#D8CCEB',ink:C.ink,card:C.paper,sub:'#575670'},dark:{bg:C.green,ink:'#FBF3E6',card:'#FBF3E6',sub:'#C3D2BE'}};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),L=(a,b,t)=>a+(b-a)*t;
export const io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},out=t=>1-Math.pow(1-cl(t),3);
export const back=t=>{t=cl(t);const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
export const seg=(p,a,b)=>cl((p-a)/(b-a)),st=(p,i,n,w=.45)=>cl((p-(1-w)*i/Math.max(1,n-1))/w);
export const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
export const f=x=>x.toFixed(1),pi=Math.PI;
export const G=(x,y,s,r,c,o=1)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r||0)}) scale(${(+s).toFixed(3)})" opacity="${o.toFixed(2)}">${c}</g>`;
export const P=(d,fill='none',str='none',w=0,x='')=>`<path d="${d}" fill="${fill}" stroke="${str}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const draw=(d,str,w,p,x='')=>p<=0?'':P(d,'none',str,w,`pathLength="1" stroke-dasharray="${cl(p).toFixed(3)} 2" ${x}`);
export const O=(x,y,r,fill,x2='')=>r<=0?'':`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${x2}/>`;
export const E=(x,y,rx,ry,fill,x2='')=>rx<=0||ry<=0?'':`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${x2}/>`;
export const poly=(a,cls=1)=>{let d=`M${f(a[0][0])},${f(a[0][1])}`,n=a.length;for(let i=0;i<(cls?n:n-1);i++){const g=k=>cls?a[(k+n)%n]:a[cl(k,0,n-1)];const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);d+=`C${f(p1[0]+(p2[0]-p0[0])/6)},${f(p1[1]+(p2[1]-p0[1])/6)} ${f(p2[0]-(p3[0]-p1[0])/6)},${f(p2[1]-(p3[1]-p1[1])/6)} ${f(p2[0])},${f(p2[1])}`}return d+(cls?'Z':'')};
export const mix=(a,b,t)=>a.map((p,i)=>[L(p[0],b[i][0],t),L(p[1],b[i][1],t)]);
export const hex=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(L(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
export const NP=96;
export const polar=fn=>[...Array(NP)].map((_,i)=>{const a=i/NP*2*pi-pi/2,r=fn(a);return[Math.cos(a)*r[0],Math.sin(a)*r[1]]});
export const blob=(sd,rx,ry,k=.09)=>polar(a=>{const m=1+k*Math.sin(2*a+sd)+k*.7*Math.sin(3*a+sd*2.3);return[rx*m,ry*m]});
export const scal=(n,rx,ry,k=.06)=>polar(a=>{const m=1+k*Math.cos(n*(a+pi/2));return[rx*m,ry*m]});
export const archP=(w,h)=>{ // үшкір күмбезді арка
 const pts=[],hw=w/2,sp=-h/2+hw*1.05;const seq=[];for(let i=0;i<=24;i++){const t=i/24;seq.push([hw*Math.sin(t*pi/2)*(1),L(-h/2,sp,1-Math.cos(t*pi/2)*1)])}
 for(let i=1;i<=16;i++)seq.push([hw,L(sp,h/2,i/16)]);for(let i=1;i<=8;i++)seq.push([L(hw,0,i/8),h/2]);
 const all=seq.concat(seq.slice(1,-1).reverse().map(p=>[-p[0],p[1]]));return all};
export const lin=a=>'M'+a.map(p=>f(p[0])+','+f(p[1])).join('L')+'Z';
export const leafD=(l,w)=>`M0,0C${f(l*.25)},${f(-w)} ${f(l*.75)},${f(-w)} ${f(l)},0C${f(l*.75)},${f(w)} ${f(l*.25)},${f(w)} 0,0Z`;
export const leaf=(x,y,r,l,w,c,p=1,rib=C.green)=>p<=0?'':G(x,y,back(p),r,P(leafD(l,w),c)+draw(`M${l*.1},0L${l*.85},0`,rib,Math.max(1.5,l*.03),p,'opacity=".45"'));
export let uid=0;
export const clip=(d,c)=>{const i='c'+(uid++);return`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${c}</g>`};
export const cdisc=(x,y,r)=>`M${f(x-r)},${f(y)}a${f(r)},${f(r)} 0 1,0 ${f(2*r)},0a${f(r)},${f(r)} 0 1,0 ${f(-2*r)},0Z`;
export const cloud=(x,y,s,c,o=1)=>G(x,y,s,0,P('M-90,30a34,34 0 0,1 8,-66a50,50 0 0,1 92,-14a40,40 0 0,1 72,30a27,27 0 0,1 6,50Z',c),o);

export const STAR='M0,-24Q4,-4 24,0Q4,4 0,24Q-4,4 -24,0Q-4,-4 0,-24Z';
export const star8=(R,c)=>`<rect x="${-R}" y="${-R}" width="${2*R}" height="${2*R}" rx="${R*.08}" fill="${c}"/><rect x="${-R}" y="${-R}" width="${2*R}" height="${2*R}" rx="${R*.08}" fill="${c}" transform="rotate(45)"/>`;
export const star5=(R)=>{const p=[];for(let i=0;i<10;i++){const a=i*pi/5-pi/2,r=i%2?R*.5:R;p.push([Math.cos(a)*r,Math.sin(a)*r])}return lin(p)};
export const glow=(x,y,r,o=1,c=C.goldL)=>{const i='g'+(uid++);return`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${(.55*o).toFixed(3)}"/><stop offset=".45" stop-color="${c}" stop-opacity="${(.2*o).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0,r))}" fill="url(#${i})"/>`};
export const cres=(x,y,R,k,c,rot=-28)=>{ // k: 0 жіңішке → 1 толық орақ ай
 const i='k'+(uid++),d=L(.1,.46,k)*R,rr=L(.985,.84,k)*R;return R<=0?'':G(x,y,1,rot,`<mask id="${i}"><rect x="${-R*1.2}" y="${-R*1.2}" width="${R*2.4}" height="${R*2.4}" fill="#fff"/><circle cx="${f(d)}" cy="0" r="${f(rr)}" fill="#000"/></mask><circle r="${f(R)}" fill="${c}" mask="url(#${i})"/>`)};
export const RR=(x,y,w,h,r,c,e='')=>w<=0||h<=0?'':`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" ${e}/>`;
export const rrP=(w,h,r=0)=>{const o=[];for(let i=0;i<NP;i++){const a=i/NP*2*pi-pi/2,c=Math.cos(a),s=Math.sin(a),n=7;const q=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n);o.push([c*q*w/2,s*q*h/2])}return o};
export const twk=(n,sd,x0,x1,y0,y1,p,t,cols,no=null)=>{let s='';for(let i=0;i<n;i++){const X=L(x0,x1,rnd(i+sd)),Y=L(y0,y1,rnd(i*3+sd+5));if(no&&no.some(q=>X>q[0]&&X<q[1]&&Y>q[2]&&Y<q[3]))continue;const k=back(st(p,i,n,.4));if(k>0)s+=G(L(x0,x1,rnd(i+sd)),L(y0,y1,rnd(i*3+sd+5)),k*(.22+rnd(i+sd*2)*.5)*(1+.18*Math.sin(t*2.6+i*1.7)),0,P(STAR,cols[i%cols.length]))}return s};
export const heartP=R=>[...Array(NP)].map((_,i)=>{const t=i/NP*2*pi;return[16*Math.pow(Math.sin(t),3)*R/16,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.5)*R/16]});
export const blotP=(sd,r,k=.16)=>polar(a=>{const m=1+k*.75*Math.sin(3*a+sd)+k*.5*Math.sin(5*a+sd*2.1);return[r*m,r*m]});
export const spikeP=(rx,ry,n=11,k=.2)=>[...Array(NP)].map((_,i)=>{const a=i/NP*2*pi-pi/2,z=((i/NP*n)%1),m=1-k+2*k*Math.abs(z-.5)*1.6;return[Math.cos(a)*rx*m,Math.sin(a)*ry*m]});
export const bub=(w,h,z)=>rrP(w,h).map(([x,y])=>y>h/2-14&&Math.abs(x+z*w*.24)<w*.12?[x-z*w*.06,y+h*.32*(1-Math.abs(x+z*w*.24)/(w*.12))]:[x,y]);
export const flower=(r,c,cc,o=1,n=6)=>[...Array(n)].map((_,j)=>G(0,0,back(st(o,j,n,.6)),j*360/n,P('M0,0C-26,-30 -22,-74 0,-92C22,-74 26,-30 0,0Z',c,'none',0,`transform="scale(${(r/92).toFixed(3)})"`))).join('')+O(0,0,r*.24*back(seg(o,.4,1)),cc);
export const lns=(w,n,c,p=1,z=0)=>[...Array(n)].map((_,i)=>{const l=w*(i==n-1?.6:1);return draw(`M${-w/2},${(i-(n-1)/2)*24}h${l}`,c,9,st(p,i,n,.6))}).join('');
export const CR='M-6,-92L18,-52L-16,-14L20,24L-8,60L8,104';
export const vase=(crack,t)=>{const d='M-36,-150H36C36,-112 24,-104 24,-86C92,-58 104,10 78,70C66,100 48,112 40,122H-40C-48,112 -66,100 -78,70C-104,10 -92,-58 -24,-86C-24,-104 -36,-112 -36,-150Z';
 return P(d,C.lilacD)+clip(d,P('M-120,-20Q-60,-52 0,-20T120,-20V26Q60,-6 0,26T-120,26Z',C.peach)+P('M-120,62Q0,96 120,62','none',C.peachL,8)+[-60,-20,20,60].map(x=>O(x,46,7,C.cream)).join('')+P('M-70,-40Q-84,10 -62,66','none',C.lilacL,10,'opacity=".6"'))+P('M-40,-150H40','none',C.green,12)+(crack>0?draw('M52,-66L22,-34L46,-2L8,34L26,66L-4,110',C.blot,9,crack)+draw('M46,-2L82,10',C.blot,6,seg(crack,.4,.8))+draw('M8,34L-34,40',C.blot,6,seg(crack,.6,1)):'')};
// ---------- ортақ заттар
export const SK='#F0C6A4',SK2='#E0AC86';
export const T=(x,y,s,z,c,an='middle',fo='Onest',w=700,e='')=>`<text x="${f(x)}" y="${f(y)}" font-size="${z}" font-family="${fo}" font-weight="${w}" fill="${c}" text-anchor="${an}" ${e}>${s}</text>`;
export const rp=(x,y,w,h,r)=>`M${f(x+r)},${f(y)}h${f(w-2*r)}a${r},${r} 0 0,1 ${r},${r}v${f(h-2*r)}a${r},${r} 0 0,1 ${-r},${r}h${f(-w+2*r)}a${r},${r} 0 0,1 ${-r},${-r}v${f(-h+2*r)}a${r},${r} 0 0,1 ${r},${-r}Z`;
export const sh=(w,h,y=0)=>E(0,y,w,h,C.green,'opacity=".13"');
export const phone=(w,h,c,fr=C.green,bg=C.paper)=>RR(-w/2-13,-h/2-1,w+26,h+22,42,C.green,'opacity=".14"')+RR(-w/2-13,-h/2-13,w+26,h+26,42,fr)+clip(rp(-w/2,-h/2,w,h,30),RR(-w/2,-h/2,w,h,0,bg)+c)+RR(-34,-h/2+9,68,13,7,fr);
export const steam=(x,y,t,o=1,c=C.paper)=>[-1,0,1].map(i=>{const w=Math.sin(t*2.2+i)*9;return P(`M${x+i*20},${y}q${f(-14+w)},-22 0,-44t0,-44`,'none',c,7,`opacity="${f(o*(.75+.25*Math.sin(t*2+i*2)))}"`)}).join('');
export const pen=(x,y,r=34,s=1)=>G(x,y,s,r,P('M0,0L-11,-30H11Z',C.paper)+P('M0,0L-4,-11H4Z',C.green)+RR(-12,-172,24,144,4,C.lilacD)+RR(-12,-186,24,22,8,C.green)+RR(-12,-44,24,9,0,C.peach)+P('M5,-160V-60','none',C.lilacL,4));
export const tickM=(x,y,s,c,p,w=9)=>G(x,y,s,0,draw('M-13,1L-4,11L15,-12',c,w,p));
export const bz=(p,n=14)=>{const o=[];for(let i=0;i<p.length;i++){const[q0,q1,q2,q3]=p[i];for(let j=i?1:0;j<=n;j++){const t=j/n,u=1-t;o.push([0,1].map(k=>u*u*u*q0[k]+3*u*u*t*q1[k]+3*u*t*t*q2[k]+t*t*t*q3[k]))}}return o};
export const DG={2:bz([[[4,26],[2,-8],[54,-8],[54,26]],[[54,26],[54,52],[8,70],[2,98]],[[2,98],[20,92],[38,100],[60,94]]]),0:bz([[[30,0],[-8,2],[-6,98],[28,98]],[[28,98],[66,98],[64,-2],[30,0]]]),7:bz([[[2,4],[20,8],[40,4],[58,2]],[[58,2],[40,36],[28,62],[22,98]]])};
// қолмен жазылған 2027; p — 0..1, қайтарады [svg, қалам ұшы]
export const hand27=(x,y,s,p,c=C.peachD)=>{let o='',tip=null;'2027'.split('').forEach((d,i)=>{const q=cl(p*4-i),pt=DG[d].map(z=>[x+(i*76+z[0])*s,y+z[1]*s]),n=q*(pt.length-1),m=Math.floor(n);if(q<=0)return;const a=pt.slice(0,m+1);if(m<pt.length-1)a.push([L(pt[m][0],pt[m+1][0],n-m),L(pt[m][1],pt[m+1][1],n-m)]);tip=a[a.length-1];o+=P('M'+a.map(z=>f(z[0])+','+f(z[1])).join('L'),'none',c,13*s)});return[o,tip]};
export const cupTop=t=>G(0,0,1,0,O(6,10,92,C.green,'opacity=".13"')+O(0,0,92,C.lilacL)+O(0,0,78,C.lilac,'opacity=".55"')+P('M52,-14h38a22,22 0 0,1 0,44h-40','none',C.paper,17)+O(0,0,59,C.paper)+O(0,0,49,'#B57A56')+P(lin(heartP(23)),C.peachL));
export const rug=(W,H,u,ro)=>{const y0=-H/2,hh=L(40,H,u);let g=RR(-W/2,y0,W,H,10,C.lilacD)+RR(-W/2+13,y0+13,W-26,H-26,6,'none',`stroke="${C.peach}" stroke-width="6"`)+RR(-W/2+29,y0+29,W-58,H-58,4,C.green2);
 g+=G(0,y0+H*.5,W/250,0,P(lin(archP(152,290)),C.sageL)+P(lin(archP(122,254)),C.green)+P('M0,-126V-92','none',C.peach,4)+G(0,-70,.6,0,star8(30,C.peach)+star8(17,C.green)))+[-2,-1,0,1,2].map(i=>G(i*W*.14,y0+H-52,.55,0,P(STAR,C.peach))).join('');
 const fr=y=>[...Array(15)].map((_,i)=>P(`M${f(-W/2+7+i*(W-14)/14)},${f(y)}v15`,'none',C.peach,5)).join('');
 const bot=y0+hh,R=L(30,0,seg(u,.6,1))+(u<1?6:0);return`<g opacity="${ro}">`+fr(y0-15)+clip(`M${-W/2-4},${y0-2}h${W+8}V${f(bot)}h${-W-8}Z`,g)+(u<1?E(0,bot+R,W/2+4,10,C.green,'opacity=".18"')+RR(-W/2-7,bot-R,W+14,R*2,R,C.lilacD)+RR(-W/2-7,bot-R*.4,W+14,R*.32,3,C.peach):`<g>${fr(y0+H)}</g>`)+'</g>'};
// Құран: u — ашылуы, fl(i) — парақ аударылуы, bm — бетбелгі орны 0..1
export function quran(u,t,q,bm,flips=3){let s='';const cx=L(-92,0,u);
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
export const tasbih=(R,t,p,n=27)=>{let s='';const pt=v=>{const a=(v-.25)*2*pi+pi;return[Math.cos(a)*R,Math.sin(a)*R*.72]};s+=draw(poly([...Array(40)].map((_,i)=>pt(i/40))),C.sage,4,out(p));for(let i=0;i<n;i++){const q=back(st(p,i,n,.3)),z=pt(((i+.5)/n+t*.03)%1);if(q>0)s+=G(z[0],z[1],q,0,O(0,0,i%9==0?17:13,i%9==0?C.peachD:C.lilacD)+O(-4,-5,4,C.paper,'opacity=".8"'))}const k=pt(0),e=back(seg(p,.7,1));return s+G(k[0],k[1]+4,e,Math.sin(t*1.5)*4,RR(-8,0,16,34,8,C.peachD)+[-2,-1,0,1,2].map(i=>P(`M${i*3},36Q${i*5},58 ${i*8},84`,'none',i%2?C.peachD:C.peach,5)).join(''))};
export const gbox=(w,h,o,c='#DDA77F')=>RR(-w/2,-h,w,h,6,c)+RR(-w/2,-h,w,h*.17,4,'#C98D64')+RR(-w*.1,-h,w*.2,h,0,C.peachL,'opacity=".8"')+(o>0?P(`M${-w/2},${-h}L${f(-w/2-w*.34*o)},${f(-h-h*.28*Math.sin(o*pi*.6))}L${f(-w*.34*o)},${f(-h-h*.1*o)}L${-w*.06},${-h}Z`,'#E9BC97')+P(`M${w/2},${-h}L${f(w/2+w*.34*o)},${f(-h-h*.28*Math.sin(o*pi*.6))}L${f(w*.34*o)},${f(-h-h*.1*o)}L${w*.06},${-h}Z`,'#E9BC97'):'')+G(w*.28,-h*.32,h/150,0,P('M-14,10V-10M-20,-4l6,-7l6,7M8,10V-10M2,-4l6,-7l6,7','none',C.green,4,'opacity=".6"'));
export const man=(cl_,hr,old,t)=>P('M-92,150C-96,70 -58,44 0,44S96,70 92,150Z',cl_)+RR(-19,18,38,40,14,SK2)+E(0,-14,46,52,SK)+(old?P('M-48,-22C-50,-84 50,-84 48,-22Q0,-40 -48,-22Z',C.green)+P('M-40,-34l10,-12l10,12l10,-12l10,12l10,-12l10,12l10,-12l10,12','none',C.peach,4)+P('M-22,12Q0,-2 22,12Q0,20 -22,12Z','#8B7468'):P('M-49,-14C-58,-84 58,-84 49,-14C44,-44 20,-46 -10,-48C-34,-46 -44,-36 -49,-14Z',hr))+P('M-26,-13q8,-8 16,0M10,-13q8,-8 16,0','none',C.green,5)+P(old?'M-9,24q9,6 18,0':'M-14,12q14,14 28,0','none',C.green,4.5)+E(-31,4,9,6,C.peachD,'opacity=".35"')+E(31,4,9,6,C.peachD,'opacity=".35"');
export const woman=(cl_,sc)=>P('M-92,150C-96,70 -58,44 0,44S96,70 92,150Z',cl_)+P('M-62,34C-74,-92 74,-92 62,34C70,70 40,84 0,84S-70,70 -62,34Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+P('M-24,-10q7,-8 15,0M9,-10q7,-8 15,0','none',C.green,5)+P('M-13,13q13,13 26,0','none',C.green,4.5)+E(-27,5,8,6,C.peachD,'opacity=".4"')+E(27,5,8,6,C.peachD,'opacity=".4"');
export const momFace=(s)=>G(0,0,s,0,O(0,0,92,C.lilac)+clip(cdisc(0,0,92),G(0,22,1.05,0,woman(C.lilacD,C.peachD))));
export const plane=(s,r)=>G(0,0,s,r,P('M-62,0C-50,-14 40,-16 62,-2C66,4 40,14 -50,10Z',C.paper)+P('M-6,2L-34,48H-14L26,4ZM-4,-8L-26,-44H-10L22,-10Z',C.peachD)+P('M-56,2L-72,-26H-56L-36,-4Z',C.peachD)+[8,22,36].map(x=>O(x,-4,4,C.green)).join(''));
export const pin=(x,y,p,c)=>p<=0?'':G(x,y-(1-out(p))*60,back(p),0,P('M0,0C-34,-40 -34,-84 0,-84S34,-40 0,0Z',c)+O(0,-52,13,C.paper));
export const car=(t,mv)=>{const w=(x)=>G(x,0,1,mv,O(0,0,42,C.green)+O(0,0,21,C.sageL)+P('M0,-19V19M-19,0H19','none',C.green,6));return sh(230,14,40)+P('M-206,8C-212,-46 -196,-60 -140,-66C-104,-122 -84,-134 -10,-134C62,-134 88,-116 126,-66C188,-58 212,-46 208,8Z',C.peachD)+P('M-112,-68C-90,-104 -76,-114 -20,-114V-68ZM0,-114C54,-114 72,-102 98,-68H0Z',C.lilacL)+P('M-206,8H208','none',C.green,10)+RR(-26,-50,38,9,4,C.paper)+E(196,-34,13,12,C.peachL)+E(-198,-34,9,13,C.lilacD)+w(-122)+w(124)};
export const book=(w,h,c,c2)=>RR(-w/2,-h,w,h,9,c)+RR(-w/2+20,-h+9,14,h-18,3,c2)+RR(w/2-34,-h+9,14,h-18,3,c2);
// үстел үстіндегі ашық дәптер. op: 0 жабық → 1 ашық
export const sheet=(z,W,H)=>P(z>0?rp(0,-H/2,W,H,16):rp(-W,-H/2,W,H,16),C.paper)+[...Array(Math.floor((H-70)/46))].map((_,i)=>P(`M${z>0?26:-W+26},${-H/2+58+i*46}h${W-52}`,'none',C.sageL,3)).join('');
export const spine=H=>[...Array(8)].map((_,i)=>RR(-15,-H/2+26+i*(H-64)/7,30,11,5,C.green)).join('');
export function notebook(op,W,H,rt,lt=''){let s=RR(-W*(op>.5?1:0)-6,-H/2+8,W*(op>.5?2:1)+14,H+10,20,C.green,'opacity=".15"');const k=Math.cos(pi*op);
 s+=RR(-4,-H/2-9,W+13,H+18,18,C.lilacD)+sheet(1,W,H)+rt;
 if(op>=.5)s+=`<g transform="scale(${Math.abs(k).toFixed(3)} 1)">`+RR(-W-9,-H/2-9,W+13,H+18,18,C.lilacD)+sheet(-1,W,H)+lt+'</g>';
 else s+=`<g transform="scale(${Math.abs(k).toFixed(3)} 1)">`+RR(-4,-H/2-9,W+13,H+18,18,C.lilacD)+RR(W*.2,-H*.24,W*.6,H*.26,12,C.lilacL)+G(W*.5,-H*.11,1,-30,P(leafD(80,26),C.sageD))+RR(W*.86,-H/2-9,20,H+18,0,C.peach)+'</g>';
 return s+spine(H)}

// ---------- «шекара» әлемі: шеңбер = жеке кеңістік
export const ring=(x,y,r,p,c=C.lilacD,o=.35,w=7)=>p<=0||r<=0?'':O(x,y,r*out(p),c,`opacity="${f(o*.6)}"`.replace(/"0\.(\d)"/,'"0.$1"'))+G(x,y,1,-90,draw(`M${f(r)},0A${f(r)},${f(r)} 0 1,1 ${f(-r)},0A${f(r)},${f(r)} 0 1,1 ${f(r)},0`,c,w,p));
// мимика: m 1 күлкі … -1 мұң
export const face=(m,sk=SK)=>P(`M-24,${f(-10+(1-m)*1.5)}q7,${f(-8*Math.max(.15,Math.abs(m)))} 15,0M9,${f(-10+(1-m)*1.5)}q7,${f(-8*Math.max(.15,Math.abs(m)))} 15,0`,'none',C.green,5)+P(`M-12,${f(17-m*3)}q12,${f(m*13)} 24,0`,'none',C.green,4.5)+E(-28,6,8,6,C.peachD,'opacity=".38"')+E(28,6,8,6,C.peachD,'opacity=".38"');
export const bodyP='M-92,150C-96,70 -58,44 0,44S96,70 92,150Z';
export const gal=(cl_,sc,m=1)=>P(bodyP,cl_)+P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+face(m);
export const guy=(cl_,hr,m=1,old=0)=>P(bodyP,cl_)+RR(-19,18,38,40,14,SK2)+E(0,-14,46,52,SK)+(old?P('M-48,-22C-50,-84 50,-84 48,-22Q0,-40 -48,-22Z',C.green)+P('M-40,-34l10,-12l10,12l10,-12l10,12l10,-12l10,12l10,-12l10,12','none',C.peach,4):P('M-49,-14C-58,-84 58,-84 49,-14C44,-44 20,-46 -10,-48C-34,-46 -44,-36 -49,-14Z',hr))+face(m)+(old?P('M-22,14Q0,0 22,14Q0,22 -22,14Z','#8B7468'):'');
export const sil=(c,h)=>P(bodyP,c)+(h?P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',c):RR(-19,18,38,40,14,c)+E(0,-14,48,56,c));
export const lockI=(s,u,c,k=C.paper)=>G(0,0,s,0,P(`M-26,${f(-6-u*16)}V-30${''}`.replace('-30',f(-30-u*16))+`a26,26 0 0,1 52,0V${f(-6-u*16-(u>.05?6:0))}`,'none',c,12)+RR(-44,-10,88,68,16,c)+O(0,17,9,k)+RR(-4,18,8,22,4,k));
export const envl=(s)=>G(0,0,s,0,RR(-80,-54,160,108,14,C.paper)+P('M-74,-46L0,14L74,-46','none',C.sage,7)+P('M-74,48L-22,0M74,48L22,0','none',C.sageL,6));
export const hand=(sl=C.lilacD)=>RR(190,-58,900,132,26,sl)+RR(176,-64,34,144,16,C.paper)+RR(84,-34,120,96,36,SK)+G(116,-28,1,-24,RR(-46,-15,92,32,16,SK))+RR(0,-16,130,34,17,SK)+RR(62,18,86,30,15,SK2)+RR(74,42,78,26,13,SK2)+RR(3,-11,20,18,9,C.peachL);
export const cam=(g,t,x=0,y=0)=>{const k=1+.075*io(seg(t,2,11))+.004*Math.sin(t*1.6);return G(x,y,k,0,G(-x,-y,1,0,g))};
export const pulse=(x,y,r,t,q,c)=>q<=0?'':[0,.5].map(o=>{const p=(t/2.6+o)%1;return O(x,y,r+p*70,'none',`stroke="${c}" stroke-width="${f(7*(1-p))}" opacity="${f(.75*(1-p)*q)}"`)}).join('');
export const cardR=()=>rp(-430,-275,860,550,40);
// толық тұлға (еден y=0)
export const fig=(cl_,top,arm='')=>E(0,2,84,11,C.green,'opacity=".18"')+RR(-40,-16,34,18,9,C.green)+RR(6,-16,34,18,9,C.green)+P('M-54,-212C-50,-240 -30,-250 0,-250S50,-240 54,-212L72,-14H-72Z',cl_)+arm+G(0,-302,.92,0,top);
export const headG=(sc,m)=>P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+face(m);
export const headM=(hr,m)=>RR(-19,18,38,44,14,SK2)+E(0,-14,46,52,SK)+P('M-49,-14C-58,-84 58,-84 49,-14C44,-44 20,-46 -10,-48C-34,-46 -44,-36 -49,-14Z',hr)+face(m);
export const qb=(w,h,z,c,ls,col,fs=31)=>P(lin(bub(w,h,z)),c)+ls.map((l,i)=>T(0,(i-(ls.length-1)/2)*fs*1.18+fs*.34,l,fs,col,'middle','Onest',650)).join('');
export const plant=(x,y,s=1)=>G(x,y,s,0,P('M-40,0L-30,-70H30L40,0Z'.replace('M-40,0L-30,-70H30L40,0Z','M-30,0L-40,-70H40L30,0Z'),C.peachD)+leaf(0,-68,-125,96,26,C.sageD,1)+leaf(0,-68,-58,100,26,C.sageD,1)+leaf(0,-68,-92,120,28,C.green2,1));
// ---------- суреттер. a — құралу, b — оқиға, t — секунд. Өрісі ±430 × ±275

// ---------- ризық әлемі: заттар
export const coin=(x,y,s,r=0,sq=1)=>G(x,y,s,r,`<g transform="scale(${sq} 1)">`+O(0,0,30,C.peachD)+O(0,0,23,C.peach)+P('M0,-12V12M-10,-12H10M-10,-4H10','none',C.peachD,5)+'</g>');
export const apple=(c)=>P('M0,-22C-34,-40 -46,18 -14,34C-6,38 6,38 14,34C46,18 34,-40 0,-22Z',c)+P('M0,-22Q2,-36 10,-42','none',C.green,5)+leaf(3,-30,-20,28,9,C.sageD,1);
export const bread=()=>P('M-46,16C-60,-26 60,-26 46,16Q0,30 -46,16Z','#D9995F')+P('M-22,-8l8,16M0,-12l8,18M22,-10l6,15','none','#F2CFA2',5);
export const hut=(c,rf)=>RR(-26,-14,52,44,4,c)+P('M-38,-10L0,-44L38,-10Z',rf)+RR(-9,6,18,24,4,C.green);
export const hrt=(R,c)=>P(lin(heartP(R)),c);
export const basket=(c1,c2)=>P('M-104,0H104L84,92Q82,104 68,104H-68Q-82,104 -84,92Z',c1)+clip('M-104,0H104L84,92Q82,104 68,104H-68Q-82,104 -84,92Z',[...Array(4)].map((_,j)=>[...Array(8)].map((_,i)=>(i+j)%2?RR(-108+i*28,16+j*24,26,20,6,c2):'').join('')).join(''))+RR(-114,-12,228,26,13,c2);
export const cartI=()=>P('M-190,-120H-150L-116,70H110L142,-70H-140','none',C.green,13)+P('M-134,-24H132M-126,22H122M-70,-68L-54,68M0,-68V68M72,-68L60,68','none',C.sageD,6)+[[-86,106],[84,106]].map(z=>O(z[0],z[1],20,C.green)+O(z[0],z[1],8,C.sageL)).join('');
export const good=(k)=>[()=>RR(-34,-24,68,58,10,C.lilacD)+P('M-16,-24V-34a16,16 0 0,1 32,0V-24','none',C.lilacD,7)+O(0,4,8,C.lilacL),()=>P('M-46,20C-48,-4 -40,-22 -30,-24C-20,-10 0,-6 14,-2C36,4 48,8 48,24V30H-46Z',C.peachD)+RR(-48,24,98,10,5,C.paper),()=>bread(),()=>RR(-22,-38,44,76,8,C.green2)+RR(-15,-28,30,50,3,C.sageL),()=>P('M-34,-30L-14,-38Q0,-26 14,-38L34,-30L48,-6L30,4L28,36H-28L-30,4L-48,-6Z',C.lilac)+O(0,6,9,C.lilacD),()=>apple(C.peachD),()=>RR(-34,-34,68,68,10,C.peach)+RR(-6,-34,12,68,0,C.peachD)+RR(-34,-6,68,12,0,C.peachD)][k%7]();
export const wallet=(k)=>RR(-80,-46,160,104,16,C.green2)+RR(-80,-46,160,24,12,C.green)+RR(34,-8,54,36,12,C.peach)+O(56,10,8,C.green)+(k>0?'':'' );
export const scaleB=(T,W,ti,A,B,e=1,t=0,h=214)=>{const an=ti*pi/180;let z=P(`M0,${h}V${T+6}`,'none',C.green,15)+G(0,h+4,1,0,P('M-84,0Q0,-44 84,0Z',C.green))+G(0,T,1,ti,RR(-W-6,-8,2*W+12,16,8,C.green))+O(0,T,19,C.peachD);[-1,1].forEach((d,i)=>{z+=G(d*W*Math.cos(an),T+d*W*Math.sin(an),1,Math.sin(t*1.7+i)*2,P('M0,0L-62,140M0,0L62,140','none',C.green,4)+(i?B:A)+P('M-78,140H78Q60,186 0,186T-78,140Z',C.sageD))});return G(0,0,e,0,z)};
export const pile=(n,y=132)=>[...Array(n)].map((_,j)=>{const r=j<3?0:j<5?1:2,k=j<3?j-1:j<5?j-3.5:0;return E(k*40,y-r*17,25,10,C.green)+E(k*40,y-5-r*17,25,10,C.peach)+E(k*40,y-5-r*17,14,5,C.peachD)}).join('');
export const bird=(s,fl,c=C.lilacD,o=0)=>G(0,0,s,0,P('M-52,6L-100,-8L-88,8L-98,24Z',c==C.lilacD?C.green2:c)+P('M-60,8C-50,-30 -6,-44 30,-34C58,-26 60,2 40,22C14,46 -40,40 -60,8Z',c)+P('M-14,34C6,14 44,8 48,2C46,30 14,44 -14,34Z',C.lilacL)+O(38,-24,25,c)+P('M60,-28L88,-18L60,-10Z',C.peachD)+O(44,-28,5,C.green)+(o?G(92,-16,.5,0,wheatG()):'')+G(-8,-8,1,fl,P('M22,0C10,-34 -40,-62 -78,-52C-70,-18 -34,14 6,14Z',C.green2)+P('M-52,-40Q-30,-8 4,4M-36,-44Q-16,-18 10,-4','none',C.lilac,4)));
export const wheatG=()=>P('M0,16C-14,4 -12,-14 0,-24C12,-14 14,4 0,16Z',C.peachD)+P('M0,10V-14','none',C.peach,3);
export const wheat=(x,y,h,p,t,s=1)=>{if(p<=0)return'';const sw=Math.sin(t*1.5+x)*8,H=h*out(p),tx=x+sw*p;let g=draw(`M${x},${y}Q${x},${y-H*.5} ${f(tx)},${f(y-H)}`,C.sageD,11*s,1)+leaf(x,y-H*.28,-150,110*s,20*s,C.sageD,seg(p,.3,.65))+leaf(x,y-H*.42,-32,120*s,20*s,C.sage,seg(p,.4,.75));for(let i=0;i<9;i++){const q=back(st(seg(p,.55,1),i,9,.4)),z=i==8?0:i%2?1:-1,r=Math.floor(i/2);if(q>0)g+=G(tx+z*17*s,y-H-r*32*s-(i==8?16*s:0),q*1.25*s,z*24,wheatG())}return g+(p>.8?P(`M${f(tx-14*s)},${f(y-H-150*s)}l${-12*s},${-44*s}M${f(tx)},${f(y-H-156*s)}v${-54*s}M${f(tx+14*s)},${f(y-H-150*s)}l${12*s},${-44*s}`,'none',C.peachD,4,`opacity="${seg(p,.8,1)}"`):'')};
export const sprout=(x,y,h,p,t,c=C.peachD,cc=C.paper)=>{if(p<=0)return'';const sw=Math.sin(t*1.8)*7*p,H=h*out(p);return P(`M${x},${y}Q${x-10},${f(y-H*.5)} ${f(x+sw)},${f(y-H)}`,'none',C.sageD,11)+leaf(x-3,y-H*.35,-152,h*.42,h*.13,C.sageD,seg(p,.25,.6))+leaf(x-3,y-H*.55,-30,h*.46,h*.13,C.sage,seg(p,.4,.75))+(c?G(x+sw,y-H,1,Math.sin(t)*6,flower(h*.27,c,cc,seg(p,.55,1),6)):'')};
export const wrap=(a,g,t,x=0,y=0)=>G(0,0,L(.92,1,out(seg(a,0,.6))),0,clip(cardR(),cam(g,t,x,y)),seg(a,0,.3));
export const lookG=(cl_,sc,m,dx,dy=0)=>P(bodyP,cl_)+P('M-51,4C-62,-88 62,-88 51,4C49,28 37,38 35,48C32,64 -32,64 -35,48C-37,38 -49,28 -51,4Z',sc)+E(0,-10,40,46,SK)+P('M-42,-22C-34,-58 34,-58 42,-22C20,-44 -20,-44 -42,-22Z',sc)+G(dx,dy,1,0,O(-16,-8,5.5,C.green)+O(16,-8,5.5,C.green)+P(`M-12,${f(17-m*3)}q12,${f(m*13)} 24,0`,'none',C.green,4.5))+E(-28,6,8,6,C.peachD,'opacity=".38"')+E(28,6,8,6,C.peachD,'opacity=".38"');

export const words=(txt,p,cls='')=>{const w=txt.split(' ');return w.map((x,i)=>{const q=out(st(p,i,w.length,.4));return`<span class="w ${cls}" style="opacity:${q.toFixed(2)};transform:translateY(${f((1-q)*34)}px) rotate(${f((1-q)*3)}deg)">${x}</span>`}).join(' ')};

import {C,G,P,O,E,RR,L,cl,io,out,back,seg,st,rnd,f,pi,draw,lin,poly,mix,hex,blob,scal,archP,leafD,leaf,clip,cloud,glow,twk,flower,steam,gal,guy,headG,headM,fig,T,rp,sprout,cdisc,notebook,sheet,rug,quran,gbox,STAR,star8} from '../kit';
import {ph,sp,S,bgF,CX,teaBowl,pour,bowlB,tree,walker,wind,hrtS,rays,rain} from './base';
// ---- 04 жоғарыдан қараған дастарқан → отбасы жиналады
export function s4(v,t){const ti=ph(v,1.45,2.35),PV=[[2.5,'ata'],[2.85,'apa'],[3.2,'dad'],[3.5,'mom'],[3.8,'girl'],[4.1,'boy']],warm=PV.reduce((a,p)=>a+seg(v,(p[0] as number)+.1,(p[0] as number)+.6),0)/6;
 let g=bgF(hex('#CFC6DC','#FBD9BC',warm));
 // еден, қабырға: еңкейгенде пайда болады
 g+=glow(CX,760,760,warm*1.25,'#FFD9A0');
 g+=G(0,L(700,0,ti),1,0,P('M-20,1040Q505,1010 1100,1040V1500H-20Z',hex('#B9AECB','#EDB994',warm)));
 // шам
 g+=G(628,L(-300,560,ti),1,Math.sin(t*1.4)*2.5,P('M0,-600V-34','none',C.green,6)+glow(0,46,230,.4+warm*1.2,'#FFD08A')+P('M-88,16C-84,-58 84,-58 88,16Z',C.green2)+E(0,16,88,12,hex(C.lilacL,'#FFE6B8',warm)));
 // терезе
 g+=G(168,760,sp(v,2),0,RR(-76,-96,152,192,14,C.paper)+RR(-62,-82,124,164,8,hex('#6C6796','#E9A98B',warm))+O(20,-34,22,'#FFE6B8')+P('M0,-82V82M-62,0H62','none',C.paper,8));
 g+=G(850,770,sp(v,2.1),Math.sin(t)*.6,S(RR(-70,-80,140,160,12,C.paper))+RR(-56,-66,112,132,6,C.sageL)+G(0,14,1,0,P('M0,46V-6','none',C.sageD,7)+flower(40,C.peachD,C.paper))) ;
 // адамдар
 const F={ata:[338,980,1.12,()=>guy(C.green2,'#8B7468',1,1)],apa:[470,984,1.06,()=>gal(C.lilacD,C.paper,1)],dad:[212,1010,1.12,()=>guy(C.sageD,'#4B3A30',1)],mom:[610,1000,1.06,()=>gal(C.peachD,C.lilacL,1)],girl:[738,1026,.92,()=>gal(C.lilac,C.peachD,1)],boy:[836,1050,.76,()=>guy(C.green3,'#6B4A38',1)]} as any;
 PV.slice().sort((a,b)=>F[a[1]][1]-F[b[1]][1]).forEach(p=>{const [x,y,s,fn]=F[p[1]],q=sp(v,p[0],13,95),i=PV.indexOf(p);if(q>0)g+=G(x+(x<CX?-1:1)*(1-q)*360,y-86+Math.sin(t*1.9+i*1.3)*4-Math.sin(cl(q)*pi)*26,s,Math.sin(t*1.3+i)*1.8,fn())});
 // дастарқан: дөңгелек → эллипс
 const cy=L(880,1130,ti),ky=L(1,.36,ti),R=L(L(0,312,sp(v,0,14,110)),400,ti),u=ph(v,.55,1.4);
 g+=G(CX,cy,1,0,E(0,R*ky+L(10,26,ti),R*.98,R*ky*.4,C.green,'opacity=".14"')+`<g transform="scale(1 ${ky.toFixed(3)})">`+O(0,L(0,60,ti),R,'#8A5E45')+O(0,0,R,'#B57F5C')+O(0,0,R*.93,'#C99470')+
  (u>0?`<g transform="rotate(${f((1-u)*-60)})">`+clip(`M${f(-R*1.1*u)},${f(-R*1.1)}H${f(R*1.1*u)}V${f(R*1.1)}H${f(-R*1.1*u)}Z`,P(lin(scal(18,R*.95,R*.95,.022)),C.paper)+O(0,0,R*.82,'none',`stroke="${C.peachD}" stroke-width="7"`)+[...Array(18)].map((_,i)=>G(Math.cos(i/18*2*pi)*R*.71,Math.sin(i/18*2*pi)*R*.71,1,i*20+90,P('M-22,12Q-22,-14 0,-14T22,12M-10,12Q-10,0 0,0T10,12','none',C.sage,6))).join('')+O(0,0,R*.56,'none',`stroke="${C.lilac}" stroke-width="5"`)+(1-ti>.02?flower(R*.42,C.peach,C.peachD,1,8):flower(R*.42,C.peachL,C.peach,1,8)))+(u<1?[-1,1].map(z=>E(z*R*1.02*u,0,13,R*Math.sqrt(Math.max(0,1-u*u*.98))*.95,C.peachD)).join(''):'')+'</g>':'')+'</g>');
 // ыдыс-аяқ
 const it=(x,y,s,a,c)=>{const q=sp(v,a,10,120);return q>0?G(x,y-(1-cl(q))*60,s*q,0,c):''};
 g+=it(CX-62,1080,.95,2.4,bowlB())+it(300,1100,.66,2.75,teaBowl())+it(700,1092,.66,2.95,teaBowl())+it(208,1138,.7,3.15,teaBowl())+it(806,1140,.7,3.35,teaBowl())+it(388,1190,.8,3.5,G(0,0,1,0,E(0,16,80,18,C.lilacD)+E(0,10,80,17,C.lilacL)+E(-20,2,26,17,'#D9995F')+E(24,2,26,17,'#D9995F')+E(2,-12,26,17,'#E3AB74')));
 const pr=ph(v,4.8,5.2)*(1-ph(v,6.1,6.6)),pt=sp(v,3);g+=it(686,1184,.84,3.2,teaBowl(L(.35,1,seg(v,5.1,6))));if(pt>0)g+=pour(546,L(1400,L(1150,1080,ph(v,4.6,5)*(1-ph(v,6.2,6.8))),pt),.94,pr,1176,t);
 // бу → жүрек
 const hs=seg(v,5.3,6.6);if(hs>0){const m=ph(v,5.7,6.6),y=L(1130,690,out(hs)),W=[...Array(96)].map((_,i)=>{const z=i/95,s=i<48?1:-1,k=(i<48?z*2:(1-z)*2);return[Math.sin(k*7+t*3)*16+s*9*Math.sin(k*pi),L(70,-70,k)]}),Hh=[...Array(96)].map((_,i)=>{const a=pi+i/96*2*pi;return[16*Math.pow(Math.sin(a),3)*3.9,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2.5)*3.9]});g+=glow(L(686,CX+72,out(hs)),y,130,m,'#FFF1DC')+G(L(686,CX+72,out(hs)),y,1+.05*Math.sin(t*4)*m,Math.sin(t*2)*5,P(lin(mix(W,Hh,m)),C.paper,C.paper,3),.94)}
 return g+twk(12,8,120,900,600,820,seg(v,4.4,5.6),t,[C.paper,C.peachD],[[90,250,650,870],[770,930,680,860],[420,600,470,700]])}
// ---- 05 ескі дәптер → таспих, таза парақ
const scr=(y,w,sd)=>poly([...Array(14)].map((_,i)=>[36+i*w/13,y+(i%2?-11:9)*(.5+rnd(i+sd)*.7)]),0);
export function s5(v,t){const lt=ph(v,4.2,5.8),cz=ph(v,1.9,2.9),mvv=ph(v,2.7,3.5),W=300,H=440;
 let g=bgF(hex('#E9DFD6','#F5EDDF',lt))+P('M-20,560C240,470 420,640 700,560S1100,560 1100,560V1500H-20Z',hex('#DDD2DA','#F9E2CF',lt))+E(CX,1190,560,150,hex('#CFC3D2','#F3CFB4',lt));
 if(lt>0)g+=`<g opacity="${(lt*.75).toFixed(2)}">`+P(`M${f(L(700,820,lt))},480L1100,480L${f(760)},1300L${f(L(420,150,lt))},1300Z`,'#FFF3DB')+'</g>';
 // ескі дәптер
 const op=cl(1-cz),fl=seg(v,.25,1.6);
 const lt_=[0,1,2,3,4].map(i=>draw(scr(-150+i*66,[210,160,230,190,120][i],i),C.sageD,5,seg(v,.1+i*.08,.5+i*.08),'opacity=".7"')+draw(`M28,${-150+i*66}h${[220,170,240,200,130][i]}`,C.peachD,8,seg(v,.5+i*.18,.75+i*.18))).join('');
 const tg=poly([...Array(70)].map((_,i)=>{const a=i*.62,R=50+34*Math.sin(i*.37);return[152+Math.cos(a)*R*1.3,-70+Math.sin(a*1.13)*R]}),0);
 const rt_=draw(tg,C.lilacD,5,seg(v,.7,1.8))+[0,1,2].map(i=>RR(34,60+i*46,24,24,6,'none',`stroke="${C.sage}" stroke-width="4"`)+P(`M74,${72+i*46}h${[120,60,24][i]}`,'none',C.sage,6)).join('');
 let nb=notebook(op,W,H,rt_,G(-W,0,1,0,lt_));
 for(let i=0;i<2;i++){const p=io(seg(v,.2+i*.45,.8+i*.45));if(p>0&&p<1){const c=Math.cos(pi*p);nb+=`<g transform="scale(${(Math.abs(c)<.02?.02:c).toFixed(3)} 1) skewY(${f(-Math.sin(pi*p)*9)})">`+RR(0,-H/2,W,H,14,hex(C.paper,C.peachL,Math.sin(pi*p)))+P(scr(-120,200,i)+scr(-40,160,i+4)+scr(40,210,i+9),'none',C.sage,5)+'</g>'}}
 const e=sp(v,0,13,110);
 // таза парақ
 const pg=sp(v,2.9,14,85);if(pg>0){let p=S(RR(-250,-270,500,540,18,C.paper))+(lt>0?P('M60,-270H250V120L-60,270H-250V240Z','#FFF0D2','none',0,`opacity="${(lt*.75).toFixed(2)}"`):'');
  const wr=seg(v,3.9,5.1);p+=clip(`M-250,-160H${f(L(-230,240,wr))}V-10H-250Z`,T(0,-62,'Астағфируллаһ',55,C.green2,'middle','Lora',600,'font-style="italic"'))+draw('M-150,-20Q0,2 150,-22',C.peachD,5,seg(v,5,5.5));
  if(wr>0&&wr<1)p+=G(L(-215,212,wr),-66+Math.sin(v*34)*10,.86,32,P('M0,0L-10,-30H10Z','#F0C6A4')+P('M0,0L-4,-12H4Z',C.green)+RR(-10,-172,20,144,3,C.peachD)+RR(-10,-188,20,18,6,C.lilacD));
  // өскін
  const s=seg(v,5.1,6.6);p+=s>0?E(0,216,L(0,84,seg(s,0,.3)),13,'#A9775A')+sprout(0,214,150,s,t,null as any)+leaf(4,72+142*(1-out(s)),-92,64,17,C.sage,seg(s,.6,1)):'';
  g+=G(L(1500,560,pg),900,1,L(26,3,pg)+Math.sin(t*.9)*.7,p)}
 g+=G(L(CX,168,mvv),L(L(1700,890,e),1130,mvv),L(1,.44,mvv),L(-3,-17,mvv)+Math.sin(t*1.1)*.8,S(G(-W/2*cz,0,1,0,nb)));
 // таспих: моншақтар кезекпен
 const tb=sp(v,3.2,13,90);if(tb>0){const stp=.42,n=Math.floor(cl((v-3.6)/stp,0,20)),fr=io(cl(((v-3.6)/stp-n)/.55)),off=v<3.6?0:n+fr,cv=u=>[CX+36+u*58,1196-u*u*1.15+Math.sin(t*1.3+u*.4)*3];
  let b=P('M'+[...Array(31)].map((_,i)=>{const p=cv(i/2-7.5);return f(p[0])+','+f(p[1])}).join('L'),'none',C.green,4);const gap=u=>u>0?u+.6*(1-Math.exp(-u*3)):u;
  for(let i=-10;i<24;i++){const u=i-off+1;if(u<-7||u>7)continue;const p=cv(gap(u)-.3),bg=((i%11)+11)%11==0,nr=Math.exp(-Math.pow(u-.4,2)*1.5);b+=G(p[0],p[1],1+.14*nr,u*30,O(0,0,bg?31:26,bg?C.peachD:C.lilacD)+O(-8,-9,8,bg?C.peach:C.lilacL,'opacity=".85"')+P('M-13,15Q0,22 13,15','none',bg?'#C46F4B':'#74619F',4))}
  g+=G(0,L(300,0,tb),1,0,S(b))}
 return g+(lt>0?twk(12,22,560,920,600,1120,seg(v,5,6.4),t,[C.peachD,C.paper],[[0,835,600,1200]]):'')}
// ---- 06 жолдар → қайырлы достар
const RD=[[[505,1330],[500,1180],[380,1040],[180,940],[-40,860]],[[505,1330],[500,1180],[430,980],[330,800],[250,640]],[[505,1330],[500,1180],[590,1020],[690,900],[640,740]],[[505,1330],[500,1180],[680,1080],[880,1010],[1120,960]]];
const crv=(p,n=14)=>{const o=[];for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++){const u=j/n,g=k=>p[cl(k,0,p.length-1)],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];o.push([0,1].map(z=>.5*((2*b[z])+(c[z]-a[z])*u+(2*a[z]-5*b[z]+4*c[z]-d[z])*u*u+(3*b[z]-a[z]-3*c[z]+d[z])*u*u*u)))}o.push(p[p.length-1]);return o};
const RK=RD.map(r=>crv(r)),dK=K=>'M'+K.map(a=>f(a[0])+','+f(a[1])).join('L'),atK=(K,p)=>{const n=cl(p)*(K.length-1),i=Math.min(K.length-2,Math.floor(n));return[0,1].map(z=>L(K[i][z],K[i+1][z],n-i))};
const bookO=(t)=>P('M0,10Q-50,-14 -96,2V-58Q-50,-74 0,-50Q50,-74 96,-58V2Q50,-14 0,10Z',C.green2)+P('M0,2Q-46,-20 -88,-6V-62Q-46,-78 0,-54Z',C.paper)+P('M0,2Q46,-20 88,-6V-62Q46,-78 0,-54Z',C.paper)+[0,1,2].map(i=>P(`M-74,${-50+i*14}Q-40,${-60+i*14} -14,${-44+i*14}M74,${-50+i*14}Q40,${-60+i*14} 14,${-44+i*14}`,'none',C.sage,4)).join('')+(()=>{const p=(t*.45)%1,c=Math.cos(pi*io(p));return`<g transform="scale(${(Math.abs(c)<.03?.03:c).toFixed(3)} 1) skewY(${f(-Math.sin(pi*p)*14)})">`+P('M0,2Q46,-20 88,-6V-62Q46,-78 0,-54Z',C.peachL)+'</g>'})();
export function s6(v,t){const pk=seg(v,1.3,2.1),wk=ph(v,1.5,2.9),mv=ph(v,2.8,3.6),br=seg(v,4.7,6.1);
 let g=bgF(hex('#C6D3B8','#D3DDC6',mv));
 let w=P('M-200,700Q200,560 560,660T1300,600V2100H-200Z','#B7C8A7')+P('M-200,900Q300,800 700,880T1300,840V2100H-200Z','#AEC19D');
 w+=glow(650,800,330,pk*1.3,'#FFE2B4');
 RK.forEach((K,i)=>{const ch=i==2,o=ch?1:1-pk*.82,p=out(seg(v,i*.12,1.1+i*.12));w+=`<g opacity="${o.toFixed(2)}">`+draw(dK(K),'#93A986',ch?92:82,p)+draw(dK(K),ch?hex(C.cream,'#FFF3DC',pk):C.cream,ch?76:66,p)+(p>.98?P(dK(K),'none',ch?C.peachD:C.peach,6,'stroke-dasharray="16 24"'):'')+'</g>'});
 w+=[[90,1090,1.5],[250,1000,1],[60,760,1.1],[420,760,1.2],[800,1090,1.3],[940,900,1.5],[850,760,1],[520,700,.8],[940,1190,1.2]].map((a,i)=>tree(a[0],a[1],a[2]*sp(v,.1+i*.06),t,i)).join('');
 w+=[[420,1110],[740,980],[560,860],[760,800],[880,1160],[300,1140]].map(([x,y],i)=>sprout(x,y,64,seg(v,(i==1||i==2||i==3?1.6:.5)+i*.08,2.6+i*.08),t+i,[C.peachD,C.paper,C.lilacD][i%3],[C.paper,C.peachD,C.paper][i%3])).join('');
 g+=G(L(0,-135,mv),L(0,462,mv),1,0,w);
 const M=[L(640,CX,mv),L(740,1240,mv)],FS=L(.42,.6,mv),far=1-ph(v,2.6,3.1);
 // достар
 [[-150,C.peachD,C.paper],[150,C.green2,C.lilacL],[-292,C.lilac,C.green3]].forEach(([dx,a,b]:any,i)=>{const q=sp(v,1.7+i*.18);if(q>0)g+=G(M[0]+dx*FS*1.15,M[1]-(i==2?16:4)*FS+Math.sin(t*2+i)*2,FS*q*(i==2?.94:1),Math.sin(t*1.7+i)*1.5,fig(a,headG(b,1)))});
 const p0=atK(RK[2],L(.12,1,wk)),wx=p0[0]+L(0,-135,mv),wy=p0[1]+L(0,462,mv);
 const pp=mv>0?M:[wx,wy],ap=sp(v,0,13,110);g+=walker(pp[0]+(mv>0?0:0),L(1500,pp[1]+L(6,4,mv),ap),mv>0?FS:L(.66,.42,wk),C.lilacD,C.peachD,L(.1,1,seg(v,1.6,2.4)),wk>0&&wk<1,t);
 // үш шағын көрініс
 const VG=[[214,806,3.3],[505,752,3.75],[796,806,4.2]] as any;
 VG.forEach(([x,y,a],i)=>{const q=sp(v,a,12,100);if(q<=0)return;const sh=lin(mix(blob(i*2+1,30,30,.2),[()=>blob(1.2,134,128,.04),()=>scal(9,132,130,.03),()=>blob(4.1,134,128,.04)][i](),cl(q,0,1.04)));
  const b=Math.sin(t*2.2+i)*2;const inn=[()=>RR(-170,-170,340,340,0,C.lilacL)+O(60,-70,60,C.paper,'opacity=".7"')+G(-54,24+b,.74,5,gal(C.lilacD,C.peachD,1))+G(58,26-b,.74,-5,gal(C.peachD,C.paper,1))+G(2,118,.92,0,bookO(t)),
   ()=>RR(-170,-170,340,340,0,C.peachL)+O(-60,-60,64,C.paper,'opacity=".7"')+G(-58,14+b,.74,3,gal(C.green2,C.lilacL,1))+G(60,16-b,.74,-3,gal(C.lilacD,C.peachD,1))+RR(-170,92,340,90,0,C.paper)+P('M-150,112l20,12l20,-12l20,12l20,-12l20,12l20,-12l20,12l20,-12l20,12l20,-12l20,12l20,-12l20,12l20,-12l20,12','none',C.peachD,5)+G(-52,74,.52,0,teaBowl())+G(54,74,.52,0,teaBowl())+G(0,56,.42,0,steam(-124,0,t,.8)+steam(128,0,t+1,.8)),
   ()=>{const lf=Math.sin(t*2.4)*7;return RR(-170,-170,340,340,0,'#DCE8E4')+P('M-170,110Q0,70 170,110V170H-170Z',C.sage)+G(-78,96,.52,3,fig(C.peachD,headG(C.lilacL,1)))+G(78,96,.52,-3,fig(C.lilacD,headG(C.peachD,1)))+G(0,64+lf,.62,lf*.2,gbox(136,92,0))+P(`M-62,${f(4)}L-34,${f(40+lf)}M62,${f(4)}L34,${f(40+lf)}`,'none',C.peachD,0)+E(-40,34+lf,11,9,'#F0C6A4')+E(40,34+lf,11,9,'#F0C6A4')}][i]();
  g+=G(x,y+Math.sin(t*1.5+i)*5,1,0,`<g filter="url(#soft)">${P(sh,C.paper,C.paper,14)}</g>`+clip(sh,inn))});
 // арадағы сызық → гүлді бұтақ
 const BP=[[84,985],[230,1012],[370,960],[505,935],[640,960],[790,1012],[926,985]],bc=crv(BP),thin=seg(v,4.3,4.9);if(thin>0)g+=draw(dK(bc),C.paper,5,thin)+draw(dK(bc),C.green3,12,io(br));
 [.06,.13,.21,.29,.38,.46,.55,.63,.71,.79,.87,.94].forEach((q,i)=>{const o=sp(v,4.8+q*1.3,10,110),p=atK(bc,q);if(o>0)g+=G(p[0],p[1],o,(i%2?48:-132)+Math.sin(t*1.7+i)*6,P(leafD(52,15),i%4==3?C.peachD:C.sageD)+P('M6,0H42','none',C.sageL,3))});
 [[.17,C.peachD,C.paper,34],[.5,C.lilacD,C.paper,40],[.83,C.peachD,C.paper,34],[.34,C.paper,C.peachD,26],[.67,C.paper,C.peachD,26]].forEach(([q,a,b,r]:any,i)=>{const p=atK(bc,q),o=sp(v,5.3+i*.16,9,90);if(o>0)g+=G(p[0],p[1],o,Math.sin(t*1.4+i)*8,flower(r,a,b,1,7))});
 return g+wind(t,seg(v,3.4,4.2),650,1200,6,9)}
// ---- 07 екі күй → бір терезе → жайнамаз
export function s7(v,t){const r=ph(v,2.35,3.4),m=ph(v,3.5,4.7),un=ph(v,4,5.4),W=L(560,272,r),H=L(980,206,r),cy=L(960,806,r),k=L(1,.6,r),lc=L(880,806,r);
 let g=bgF('#F6E3D0')+[...Array(8)].map((_,i)=>RR(30+i*136,0,60,1150,0,C.paper,'opacity=".35"')).join('');
 g+=glow(CX,806,640,m*1.1,C.peach);
 // еден
 g+=RR(0,1096,1080,400,0,'#DDB08C')+[0,1,2,3].map(i=>P(`M0,${1122+i*38}H1080`,'none','#B98A66',3,'opacity=".4"')).join('')+RR(0,1082,1080,16,0,C.paper);
 const gl=hex('#B4AFC9','#FBDCC0',m),gy=hex('#8F96A6',C.sage,m),gz=hex('#6F7F7C',C.sageD,m);
 const Lh=RR(-700,-1200,1400,2400,0,gl)+cloud(-260+t*8,-190,1.5,hex('#8D89A8',C.paper,m),.95)+cloud(-70-t*6,-250,1.1,hex('#9C98B5',C.paper,m),.9)+P('M-700,150Q-300,70 0,140T700,110V1400H-700Z',gy)+P('M-700,250Q-200,190 700,250V1400H-700Z',gz)+
  G(-250,250,1.12,0,E(0,64,180,14,C.green,'opacity=".18"')+RR(-150,-86,300,22,8,hex('#7A5F57','#B57F5C',m))+RR(-150,-52,300,22,8,hex('#7A5F57','#B57F5C',m))+RR(-164,-8,328,20,8,hex('#6B5049','#9A6A4C',m))+P('M-124,10V62M124,10V62M-124,-90V0M124,-90V0','none',C.green,13))+
  G(-262,-20,1.05*sp(v,.5),-7+Math.sin(t*1.5)*3,S(RR(-82,-104,164,208,12,C.paper))+[0,1,2].map(i=>RR(-60,-74+i*54,28,28,7,'none',`stroke="${C.lilacD}" stroke-width="5"`)+draw(`M-18,${-60+i*54}h${[66,40,16][i]}`,C.lilac,8,seg(v,.8+i*.3,1.3+i*.3))).join('')+draw('M22,38l18,14l-14,18l24,14',C.lilacD,5,seg(v,1.6,2)),1-m)+
  rain(t,1-m,-700,120,-560,420,70,'#E4E5F2');
 const Rh=RR(-700,-1200,1400,2400,0,'#FBDCC0')+O(250,-190,L(40,92,sp(v,.2)),C.peach)+rays(250,-190,118,164,t,seg(v,.4,1),C.paper)+P('M-700,150Q-300,70 0,140T700,110V1400H-700Z',C.sage)+P('M-700,250Q-200,190 700,250V1400H-700Z',C.sageD)+
  [[70,300,150],[150,320,110],[230,296,170],[320,318,130],[400,300,160]].map(([x,y,h],i)=>sprout(x,y,h,seg(v,.3+i*.16,1.7+i*.16),t+i,[C.peachD,C.paper,C.lilacD][i%3],[C.paper,C.peachD,C.paper][i%3])).join('')+
  G(238,10,1.05*sp(v,.6),6+Math.sin(t*1.5+1)*3,S(RR(-82,-104,164,208,12,C.paper))+[0,1,2].map(i=>RR(-60,-74+i*54,28,28,7,C.sageL,`stroke="${C.sage}" stroke-width="4"`)+RR(-18,-64+i*54,[66,50,60][i],9,4,C.sage)+draw(`M-54,${-60+i*54}l8,9l17,-20`,C.peachD,7,seg(v,1+i*.35,1.3+i*.35))).join(''),1-m);
 const sl=L(70,0,r),clipR=r<1?rp(CX-W,cy-H,2*W,2*H,Math.round(L(0,10,r))):rp(CX-W,cy-H,2*W,2*H,10);
 if(r>0)g+=S(RR(CX-W-26,cy-H-26,2*W+52,2*H+52,L(0,22,r),C.paper));
 g+=clip(clipR,G(CX,lc,k,0,Lh)+clip(`M${CX+sl*2},-100L${CX-sl*2.2},2000H1200V-100Z`,G(CX,lc,k,0,Rh))+P(`M${CX+sl*2},-100L${CX-sl*2.2},2000`,'none',C.paper,14));
 if(r>.7)g+=RR(CX-W,cy-60,2*W,12,0,C.paper,`opacity="${seg(r,.7,1)}"`)+RR(CX-W-54,cy+H+20,2*W+108,22,9,C.cream,`opacity="${seg(r,.7,1)}"`);
 const cu=sp(v,3.2,14,90),s=Math.sin(t*1.5)*15;if(cu>0){[-1,1].forEach(z=>{g+=G(CX,806,1,0,`<g transform="translate(${f(z*(1-cu)*500)} 0) scale(${z} 1)">`+P(`M382,-262H232C${f(240+s*.3)},-90 ${f(272+s)},60 ${f(262+s*1.6)},270Q330,${f(284+s*.3)} 388,270Z`,C.lilac)+P(`M286,-262C${f(290+s*.3)},-90 ${f(312+s*.8)},60 ${f(306+s*1.3)},274M338,-262C340,-90 ${f(350+s*.4)},60 ${f(346+s*.6)},276`,'none',C.lilacD,5,'opacity=".45"')+'</g>')});g+=RR(CX-400*cu,528,800*cu,17,8,C.green)}
 if(m>0)g+=`<g opacity="${(m*.34).toFixed(2)}">`+P('M330,620L690,620L860,1290L170,1290Z','#FFF0CF')+'</g>';
 // жайнамаз
 if(un>0)g+=`<g transform="translate(445 1162) matrix(1 0 -.18 .37 0 0)">`+S(rug(330,400,un,1))+'</g>';
 // Құран (жабық, рехалда)
 const qn=sp(v,4.7,12,100);if(qn>0)g+=G(800,1088,.62*qn,0,E(0,210,200,20,C.green,'opacity=".18"')+[[-1,'#C98D64'],[1,'#E0AC7E']].map(([z,c]:any)=>P(`M${z*92},96L${-z*96},214`,'none',c,30)+P(`M${z*92},96L${-z*96},214`,'none','#B57F5C',4,'stroke-dasharray="2 16"')).join('')+O(0,155,9,C.green)+clip('M-300,-300H300V112H-300Z',quran(0,t,1,-1)));
 return g+(m>.5?twk(12,52,140,880,620,1110,seg(v,4.8,6),t,[C.paper,C.peachD],[[690,910,960,1240]]):'')}

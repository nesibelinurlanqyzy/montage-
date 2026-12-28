// 01–05. v — көріністің шартты уақыты 0..7, t — нақты секунд (тербеліс үшін). Өрісі ±430 × ±280
import {C,G,P,O,E,RR,L,cl,io,out,back,seg,st,rnd,f,pi,draw,lin,poly,mix,hex,polar,blob,scal,leaf,leafD,clip,cloud,glow,twk,flower,steam,phone,plant,gal,guy,headG,headM,fig,hut,bread,T,rrP,wheat,sprout,wheatG,sh,hrt,cdisc,coin,STAR} from '../kit';
import {spring} from 'remotion';
export const ph=(v,a,b)=>io(seg(v,a,b));
// Табиғи серпіліс: Remotion spring
export const sp=(v,a,d=12,k=130)=>v<=a?0:spring({frame:(v-a)*30,fps:30,config:{damping:d,stiffness:k,mass:.8}});
export const S=(c)=>`<g filter="url(#soft)">${c}</g>`;
const circ=r=>blob(0,r,r,0), grainP=r=>polar(a=>{const s=Math.sin(a),c=Math.cos(a);return[r*.6*(1-.28*Math.max(0,-s)),r]}) ;
const loafP=(w,h)=>polar(a=>{const s=Math.sin(a),c=Math.cos(a),n=2.6,q=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n);return[q*w,q*(s<0?h:h*.42)]});
const bg=c=>RR(-470,-320,940,640,0,c);
export const bowl=(w,c,c2)=>P(`M${-w},0H${w}C${w},${w*.62} ${w*.5},${w*.78} ${w*.34},${w*.8}H${-w*.34}C${-w*.5},${w*.78} ${-w},${w*.62} ${-w},0Z`,c)+[...Array(11)].map((_,i)=>{const x=(i-5)*w*.16;return O(x,w*.34-x*x/w*.16,w*.024,c2)}).join('')+P(`M${-w*.93},${w*.17}Q0,${w*.36} ${w*.93},${w*.17}`,'none',c2,w*.02,'opacity=".7"')+RR(-w-6,-w*.055,2*w+12,w*.11,w*.055,C.ink);
export const teaBowl=(s=1)=>G(0,0,s,0,E(0,64,92,13,C.green,'opacity=".16"')+E(0,59,78,13,C.lilacD)+E(0,56,62,9,C.lilacL)+P('M-62,-6H62C60,34 34,54 22,56H-22C-34,54 -60,34 -62,-6Z',C.peach)+P('M-50,18q12,-14 25,0t25,0t25,0t25,0','none',C.paper,6)+E(0,-6,62,13,C.peachL)+E(0,-5,53,9,'#B9764B'));
// ---- 01 әмиян → тиын → дән → масақ → нан
export function s1(v,t){const cloth=ph(v,4.7,5.6);let g=bg(hex('#C9D6BD',C.peachL,cloth))+O(-250,-120,L(0,78,sp(v,0)),C.peach)+cloud(180+t*5,-190,.75,C.paper,.75)+P('M-470,70Q-250,-20 0,60T470,30V320H-470Z',C.sage)+P('M-470,110Q-120,40 160,104T470,80V320H-470Z',hex(C.sageD,'#8FA886',cloth));
 g+=wheat(-345,150,120,seg(v,3.4,4.8),t,.62)+wheat(345,150,140,seg(v,3.6,5),t+2,.62)+wheat(-285,160,90,seg(v,3.7,5),t+1,.5)+wheat(290,160,96,seg(v,3.8,5.1),t+3,.5);
 g+=P('M-470,150Q0,96 470,150V320H-470Z',hex('#A9775A',C.paper,cloth))+(cloth<1?[...Array(9)].map((_,i)=>E(-380+i*94,200+rnd(i)*50,16,5,'#8E6047',`opacity="${f(1-cloth)}"`)).join(''):'');
 g+=draw([...Array(25)].map((_,i)=>`${i?'L':'M'}${-460+i*38.4},${(i%2?222:246)+0}`).join(''),C.peachD,7,ph(v,5,6))+draw('M-470,266H470',C.lilacD,6,ph(v,5.2,6.2));
 // әмиян
 const wo=sp(v,.45,11,110),wy=L(420,60,sp(v,0,13,120))+ph(v,2,2.9)*460;
 const wb=S(RR(-170,-70,340,190,26,C.green2))+RR(-150,-58,300,120,16,C.peach)+RR(-138,-44,276,100,12,C.peachL)+G(0,-62,1,0,`<g transform="scale(1 ${L(-1,1,wo).toFixed(3)})">`+P('M-170,8V-60Q-170,-92 -138,-92H138Q170,-92 170,-60V8Z',wo>.5?C.green3:C.green)+(wo>.5?P('M-146,-4V-56Q-146,-70 -132,-70H132Q146,-70 146,-56V-4','none',C.sageD,4,'stroke-dasharray="12 10"'):'')+'</g>');
 const wf=P('M-170,10H170V94Q170,122 142,122H-142Q-170,122 -170,94Z',C.green)+P('M-156,26H156V92Q156,108 140,108H-140Q-156,108 -156,92Z','none',C.sageD,4,'stroke-dasharray="12 10"')+RR(-34,-6,68,44,16,C.peachD)+O(0,16,9,C.green);
 const up=ph(v,1.05,1.9),m=ph(v,2.05,2.6),fl=cl((v-2.62)/.42),cy=v<2.6?L(56,-165,up)+Math.sin(t*6)*9*seg(v,.3,.8):L(-165,150,fl*fl),sq=v<1.1?1:v<2.05?Math.cos((v-1.1)/.95*3*pi*1.3333):1;
 const th=v>.6&&v<3.05?G(0,cy,L(1,1.7,m),L(0,24,m)+Math.sin(t*7)*14*m+fl*120,`<g transform="scale(${(Math.abs(sq)<.08?.08:sq).toFixed(3)} 1)">`+P(lin(mix(circ(46),grainP(34),m)),hex(C.peachD,'#D08A4E',m))+P(lin(mix(circ(35),grainP(22),m)),hex(C.peach,'#E8B27E',m))+(m<.9?`<g opacity="${f(1-m)}">`+P('M0,-18V18M-15,-18H15M-15,-6H15','none',C.peachD,7)+'</g>':P('M0,-18V20','none','#B87440',4))+'</g>'):'';
 if(v<2.95)g+=G(0,wy,1,0,wb)+(up<.3?th:'')+G(0,wy,1,0,wf)+(up>=.3?th:'');else g+=th;
 if(v>3.02&&v<5.4)g+=[-1,1].map(d=>G(d*70*out(seg(v,3.02,3.4)),146-60*Math.sin(pi*seg(v,3.02,3.4)),1-seg(v,3.2,3.5),0,O(0,0,9,'#8E6047'))).join('')+E(0,152,L(0,70,sp(v,3.05))*(1-cloth),12,'#8E6047');
 // масақтар бірігіп нанға айналады
 const q=ph(v,4.9,5.7),X=[-150,-78,0,78,150],Hh=[150,205,235,205,150];
 if(q<1)g+=X.map((x,i)=>G(0,100*q,1,0,wheat(x*(1-q*.9),156,Hh[i]*(1-q*.75),seg(v,3.15+Math.abs(i-2)*.16,4.6+Math.abs(i-2)*.1),t+i*.7,.86*(1-q*.6)),1-seg(q,.65,1))).join('');
 if(q>.35){const z=sp(v,5.15,11,120);g+=G(0,136,z,0,S(RR(-190,28,380,28,14,'#B57A56')+RR(-218,34,60,16,8,'#B57A56'))+P(lin(loafP(158,122)),'#D9995F')+clip(lin(loafP(158,122)),P('M-170,-10Q0,-70 170,-10V80H-170Z','#C98548','none',0,'opacity=".5"')+E(-40,-88,90,26,'#EDBE8B','opacity=".7"'))+[-74,0,74].map((x,i)=>draw(`M${x-22},${-78+Math.abs(x)*.26}q26,26 30,72`,'#F6DDB9',13,seg(v,5.6+i*.12,6.1+i*.12))).join(''))+(z>.9?steam(0,0,t,.9*seg(v,5.8,6.4)):'')+G(250,170,sp(v,5.6),0,teaBowl(.95))+G(-262,186,sp(v,5.75),-8,S(P('M-50,18C-62,-34 56,-46 58,14Z','#F2CFA2')+P('M-50,18C-62,-34 56,-46 58,14','none','#C98548',9)))}
 return g}
// ---- 02 банк қосымшасы → шиеленіс → көкжиек
const TN=260;const tang=[...Array(TN)].map((_,i)=>{const a=i/TN*2*pi*11,R=120+52*Math.sin(i*.31)+18*Math.sin(i*.9);return[Math.cos(a)*R*1.12,Math.sin(a*1.18+.6)*R]});
const hori=[...Array(TN)].map((_,i)=>{const x=-460+920*i/(TN-1);return[x,72+34*Math.sin(x/120)-20*Math.cos(x/60)*.4]});
const bills=[t=>P('M-56,-78H56V70L42,58L28,70L14,58L0,70L-14,58L-28,70L-42,58L-56,70Z',C.paper)+[0,1,2,3].map(i=>P(`M-36,${-48+i*24}H${i==3?0:36}`,'none',i==0?C.peachD:C.sage,8)).join(''),
 t=>RR(-62,-56,124,122,16,C.paper)+RR(-62,-56,124,34,14,C.peachD)+[0,1,2,3,4,5,6,7].map(i=>RR(-48+(i%4)*26,-8+Math.floor(i/4)*30,17,17,5,i==5?C.peachD:C.sageL)).join('')+O(-28,-60,6,C.green)+O(28,-60,6,C.green),
 t=>RR(-78,-50,156,100,16,C.green2)+RR(-78,-24,156,20,0,C.ink)+RR(-60,14,56,14,6,C.peach)+O(46,20,14,C.peachD)+O(30,20,14,C.peach,'opacity=".85"'),
 t=>RR(-52,-68,104,136,14,C.paper)+P('M0,-44C-34,-4 -26,28 0,28S34,-4 0,-44Z',C.lilacD)+P('M-10,8q2,10 12,10','none',C.lilacL,6)+RR(-32,42,64,10,5,C.sage),
 t=>RR(-52,-68,104,136,14,C.paper)+P('M8,-46L-24,2H-2L-8,34L26,-12H4Z',C.peachD)+RR(-32,46,64,10,5,C.sage)];
export function s2(v,t){const un=ph(v,3.9,5.3),sk=ph(v,4.2,5.4);let g=bg(hex(C.lilacL,'#E9E3EE',sk))+O(230,L(160,-110,ph(v,4.3,5.7)),84*sk,C.peach)+cloud(-210+t*6,-170,.95*sk,C.paper,.9*sk)+cloud(60-t*4,-215,.6*sk,C.paper,.8*sk);
 g+=O(0,0,250*out(seg(v,0,.8))*(1-sk),C.paper,'opacity=".55"');
 if(sk>0){g+=`<g opacity="${f(sk)}">`+P('M-470,60Q-220,-60 0,40T470,-10V320H-470Z',C.lilac)+'</g>'}
 if(un>.55){const p=mix(tang,hori,un);g+=`<g opacity="${f(seg(un,.6,1))}">`+P('M'+p.map(a=>f(a[0])+','+f(a[1])).join('L')+'V320H-460Z',C.sage)+P(`M-470,${L(330,190,sk)}Q-100,${L(320,110,sk)} 470,${L(330,206,sk)}V320H-470Z`,C.sageD)+'</g>'}
 // телефон
 const sh_=1-ph(v,2.6,3.4),spin=t*300,pull=(v*1.5)%1;
 if(sh_>0){const c=RR(-120,-225,240,170,0,C.green2)+T(0,-150,'Баланс',30,C.sageL,'middle','Onest',600)+T(0,-95,['12 400','12 400','9 150','6 300','3 700'][Math.min(4,Math.floor(v*1.6))]+' ₸',42,C.paper)+G(0,-26,1,spin,draw('M22,0A22,22 0 1,1 7,-21',C.peachD,7,1)+P('M0,-30L16,-20L1,-10Z',C.peachD))+[0,1,2].map(i=>G(0,38+i*58+Math.sin(pull*pi)*8,1,0,RR(-100,-22,200,46,12,C.sageL)+O(-76,1,13,[C.peachD,C.lilacD,C.sageD][i])+RR(-52,-6,L(0,80,st(seg(v,.3,1),i,3)),12,6,C.sage)+RR(52,-6,34,12,6,C.peachD))).join('');
  g+=G(0,L(520,0,sp(v,0,13,110))+Math.sin(v*22)*2.5*seg(v,.8,2.4),sh_,-3+Math.sin(t*2)*2,S(phone(240,440,c)))}
 const co=ph(v,2.5,3.4),BP=[[-275,-120],[272,-140],[-292,96],[300,70],[-150,-220]];
 g+=BP.map((p,i)=>{const q=sp(v,.7+i*.28,10,120)*(1-co*.95),an=t*.5+i;return q<=.03?'':G(L(p[0],0,co)+Math.sin(an*2)*8,L(p[1],0,co)+Math.cos(an*2.3)*10,q*(i==4?.8:1.12),(i%2?9:-9)+Math.sin(an*3)*5+co*200,S(bills[i](t)))}).join('');
 // жіп
 const dr=seg(v,1.7,3.4);if(dr>0){const wob=1-un,pts=mix(tang.map((p,i)=>[p[0]*(1+.03*Math.sin(t*3+i*.2)),p[1]*(1+.03*Math.cos(t*2.6+i*.17))]),hori,un);g+=draw('M'+pts.map(a=>f(a[0])+','+f(a[1])).join('L'),hex(C.lilacD,C.green3,un),L(8,9,un),dr)}
 if(sk>.4){const q=seg(v,5,6.2);g+=sprout(-300,126,96,q,t,C.peachD,C.paper)+sprout(-236,140,70,seg(v,5.2,6.3),t+1,C.paper,C.peachD)+sprout(330,150,84,seg(v,5.3,6.4),t+2,C.lilacD,C.paper);
  g+=G(-60,122,sp(v,4.9,11,90),0,P('M-9,0C-5,-50 -7,-80 -2,-110H8C8,-70 8,-40 14,0Z','#A9775A')+G(0,-150,1,Math.sin(t*1.3)*2,P(lin(scal(9,92,78,.06)),C.sageD)+P(lin(scal(8,58,46,.07)),C.sage,'none',0,'transform="translate(-18 -16)"')));
  g+=[0,1,2].map(i=>{const x=20+i*56+(t-4)*46,y=-60-i*26+Math.sin(t*2+i)*16,w=12+13*Math.sin(t*7+i*2);return P(`M${f(x-22)},${f(y-w)}Q${f(x-8)},${f(y-6)} ${f(x)},${f(y+5)}Q${f(x+8)},${f(y-6)} ${f(x+22)},${f(y-w)}`,'none',C.green,5,`opacity="${f(q)}"`)}).join('')}
 return g}
// ---- 03 сторис → өз дастарқаны
const st1=t=>bg(C.lilac)+O(70,-120,52,C.peachL)+P('M-200,70H200V260H-200Z',C.lilacD)+G(L(-190,0,out(seg(t,0,.6))),76,.56,0,P('M-206,8C-212,-46 -196,-60 -140,-66C-104,-122 -84,-134 -10,-134C62,-134 88,-116 126,-66C188,-58 212,-46 208,8Z',C.peachD)+P('M-108,-66C-84,-104 -70,-112 -16,-112V-66ZM0,-112C52,-112 70,-100 96,-66H0Z',C.lilacL)+[-116,118].map(x=>O(x,10,40,C.ink)+O(x,10,18,C.sageL)).join('')+P('M-200,-20H200','none',C.paper,7))+G(0,-64,1,Math.sin(t*4)*3,P('M0,0C-34,-34 -66,-22 -52,0C-66,22 -34,30 0,4C34,30 66,22 52,0C66,-22 34,-34 0,0Z',C.paper));
const st2=t=>bg(C.sageL)+P('M-200,96H200V260H-200Z',C.sageD)+RR(-86,-46,172,146,6,C.paper)+P('M-112,-40L0,-140L112,-40Z',C.peachD)+RR(-28,18,56,82,8,C.green)+RR(-68,-18,34,36,6,C.lilac)+RR(34,-18,34,36,6,C.lilac)+G(L(150,64,out(seg(t,0,.7))),142,1,Math.sin(t*5)*8,O(0,0,17,'none',`stroke="${C.peach}" stroke-width="9"`)+P('M17,0H66M50,0V14M64,0V16','none',C.peach,9));
const st3=t=>bg('#CFE0DE')+O(-70,-120,44,C.peach)+cloud(70,-60,.6,C.paper)+P('M-200,130Q-60,86 60,130T200,120V260H-200Z',C.lilacD)+P('M-130,140L-66,20L0,140Z',C.sageD)+P('M-84,54L-66,20L-47,54L-66,64Z',C.paper)+G(L(-140,46,out(seg(t,0,.9))),L(60,-10,out(seg(t,0,.9))),.85,-16,P('M-62,0C-50,-14 40,-16 62,-2C66,4 40,14 -50,10Z',C.paper)+P('M-6,2L-34,48H-14L26,4ZM-4,-8L-26,-44H-10L22,-10Z',C.peachD)+P('M-56,2L-72,-26H-56L-36,-4Z',C.peachD));
export function s3(v,t){const lo=ph(v,3.45,4.5),cur=Math.sin(t*1.5)*17;let g=bg('#F3D9C6')+[...Array(9)].map((_,i)=>RR(-450+i*110,-320,46,520,0,'#F6E1D1')).join('');
 // терезе мен перде
 g+=G(-230,-60,1,0,RR(-122,-162,244,276,14,C.paper)+RR(-106,-146,212,244,8,'#CFE0DE')+clip('M-106,-146H106V98H-106Z',O(46,-60,40,C.peach)+P('M-110,60Q-30,10 30,50T110,40V110H-110Z',C.sage)+cloud(-40+t*4,-90,.5,C.paper))+P('M0,-146V98M-106,-26H106','none',C.paper,10)+P(`M-134,-168H-60Q${f(-58+cur)},-40 ${f(-96+cur)},118H-134Z`,C.lilac)+P(`M134,-168H60Q${f(58+cur)},-40 ${f(96+cur)},118H134Z`,C.lilac)+RR(-146,-178,292,16,8,C.green));
 g+=G(250,-320,1,Math.sin(t*1.5)*4,G(0,260,1,0,P('M0,-260V-120','none',C.green,6)+glow(0,-70,150+Math.sin(t*2)*6,L(.4,1.3,lo),C.peachD)+P('M-62,-66C-60,-130 60,-130 62,-66Z',C.peachD)+E(0,-66,62,9,C.peachL)));
 g+=G(-20,-22+Math.sin(t*1.7)*2,1.5,0,gal(C.lilacD,C.peachD,L(-.8,1,ph(v,4.1,4.8))));
 // дастарқан
 g+=P('M-470,170Q0,130 470,170V320H-470Z',C.paper)+P([...Array(26)].map((_,i)=>`${i?'L':'M'}${-470+i*38},${i%2?250:272}`).join(''),'none',C.peachD,6)+P('M-470,232H470','none',C.sageD,5);
 const nz=i=>1+.1*Math.sin(pi*seg(v,4.7+i*.4,5.3+i*.4));
 g+=G(96,186,nz(0),0,teaBowl(1.1)+steam(6,-24,t,1,'#FFFFFF'));
 g+=G(-268,172,nz(1),0,E(0,52,100,12,C.green,'opacity=".14"')+P('M-70,-24C-84,30 -50,52 0,52S84,30 70,-24C50,-54 -50,-54 -70,-24Z',C.green2)+P('M66,-14C104,-26 96,-60 122,-66','none',C.green2,17)+P('M-68,-12C-118,-24 -112,38 -62,28','none',C.green2,12)+RR(-34,-54,68,14,7,C.green)+O(0,-62,10,C.peachD)+G(0,4,.42,0,flower(76,C.peach,C.peachD)));
 g+=G(290,176,nz(2),0,E(0,50,112,12,C.green,'opacity=".14"')+[[-48,-22],[0,-26],[46,-20],[-24,-50],[24,-52]].map((p,i)=>G(p[0],p[1],1,i*17-30,E(0,0,30,22,'#D9995F')+E(-6,-7,15,7,'#EDBE8B'))).join('')+P('M-96,-10H96C92,34 52,46 30,48H-30C-52,46 -92,34 -96,-10Z',C.lilacD)+P('M-80,12Q0,32 80,12','none',C.lilacL,6));
 g+=twk(8,31,-330,330,-40,130,seg(v,4.8,6),t,[C.peachD,C.paper,C.lilacD],[[-150,120,-160,190]]);
 // телефон
 const dim=1-lo;if(dim>0)g+=RR(-470,-320,940,640,0,C.green,`opacity="${f(dim*.62)}"`);
 if(lo<1){const k=Math.min(2,Math.floor(Math.max(0,v-.25)/1.05)),lt=v-.25-k*1.05,sl=k?io(seg(lt,0,.28)):1,F=[st1,st2,st3];const cur_=x=>`<g transform="translate(${f(x)} 0)">`;
  const c=(k?cur_(-300*sl)+clip('M-150,-240H150V240H-150Z',F[k-1](1.4))+'</g>':'')+cur_(300*(1-sl))+clip('M-150,-240H150V240H-150Z',F[k](lt))+'</g>'+[0,1,2].map(i=>RR(-134+i*92,-208,84,8,4,C.paper,'opacity=".45"')+RR(-134+i*92,-208,84*(i<k?1:i==k?cl(lt/1.05):0),8,4,C.paper)).join('')+O(-112,-172,20,[C.peachD,C.green,C.lilacD][k])+RR(-82,-179,90,14,7,C.paper,'opacity=".85"')+hrtBtn(v);
  g+=G(0,L(L(560,0,sp(v,0,13,110)),620,lo),1.02,L(-2,16,lo),S(phone(300,484,c)))}
 return g}
const hrtBtn=v=>G(110,196,1+.2*Math.sin(v*6),0,hrt(22,C.paper));
// ---- 04 тостағандағы дән → гүлденген өсімдік
export function s4(v,t){let g=bg(C.sageL)+glow(0,-60,380,.5+.8*seg(v,3,6),C.peach)+O(0,-40,L(120,262,ph(v,.6,5)),C.paper,'opacity=".6"');
 g+=P('M-470,214Q0,170 470,214V320H-470Z',C.sageD);
 const N=60,H=286*out(seg(v,1.35,4.1)),w=Math.sin(t*1.3)*7,stem=q=>[26*Math.sin(q*3.1)*(1)+w*q*q,96-H*q];
 // айналадағы гүлдер
 g+=[[-370,236,120,4.2,C.lilacD,C.paper],[-300,250,84,4.5,C.peachD,C.paper],[-236,240,60,4.8,C.paper,C.peachD],[370,238,128,4.3,C.peachD,C.paper],[300,252,80,4.6,C.lilacD,C.peach],[240,242,58,4.9,C.paper,C.peachD]].map((a,i)=>sprout(a[0] as number,a[1] as number,a[2] as number,seg(v,a[3] as number,(a[3] as number)+1.3),t+i,a[4] as string,a[5] as string)).join('');
 // дән
 const fq=cl((v-.35)/.65),bounce=v>1&&v<1.35?Math.sin(seg(v,1,1.35)*pi)*22:0;
 const back_=E(0,96,150,24,'#7A5540')+E(0,92,132,17,'#96694F');
 let plantS='';if(H>4){plantS+=P(poly([...Array(13)].map((_,i)=>stem(i/12)),0),'none',C.green3,L(8,15,seg(v,1.4,3.5)));
  const LV=[[.2,-1,150],[.3,1,158],[.42,-1,140],[.52,1,142],[.64,-1,112],[.73,1,108],[.83,-1,78],[.89,1,72]];
  plantS+=LV.map(([q,d,l],i)=>{const o=sp(v,1.95+i*.26,9,90);if(o<=.01)return'';const p=stem(q),an=-90+d*L(8,L(66,48,q),o)+Math.sin(t*1.5+i*1.3)*3.5;return G(p[0],p[1],Math.min(1.1,o),an,P(leafD(l,l*.24),[C.sageD,C.green3][i%2])+P(`M${l*.06},0L${l*.88},0`,'none',C.sageL,3.5,'opacity=".8"')+[.3,.48,.66].map(z=>P(`M${l*z},0l${l*.12},${-l*.1}M${l*z},0l${l*.12},${l*.1}`,'none',C.sageL,2.5,'opacity=".6"')).join(''))}).join('');
  const tp=stem(1);[[-1,.78,-128,3.7],[1,.7,132,3.9],[-1,.58,-196,4.1],[1,.5,200,4.3]].forEach(([d,q,dx,s],i)=>{const o=sp(v,s,11,80);if(o<=0)return;const p=stem(q),ex=p[0]+dx*o+Math.sin(t*1.6+i)*5,ey=p[1]-(96-i*8)*o;plantS+=P(`M${f(p[0])},${f(p[1])}Q${f(p[0]+dx*.55)},${f(p[1]-6)} ${f(ex)},${f(ey)}`,'none',C.sageD,7);for(let k=0;k<7;k++){const z=k==6?0:k%2?1:-1,r=Math.floor(k/2),e=sp(v,s+.25+k*.06);if(e>0)plantS+=G(ex+z*13,ey-r*24-(k==6?10:0),e*.95,z*24+d*6,wheatG())}});
  plantS+=G(tp[0],tp[1],1,Math.sin(t)*5,flower(70*Math.min(1,sp(v,4,10,70)),C.peachD,C.paper,seg(v,4,5.3),8)+(v>4.4?flower(37*sp(v,4.5,10,80),C.peach,C.lilacD,seg(v,4.5,5.4),8):''));}
 g+=G(0,L(300,0,sp(v,0,13,120)),1,0,E(0,232,190,20,C.green,'opacity=".18"')+back_+plantS+(v>.35&&v<1.6?G(0,L(-330,84,fq*fq)-bounce,1.1*(1-seg(v,1.35,1.6)),fq*200,P(lin(grainP(24)),'#D08A4E')+P('M0,-13V14','none','#F2CFA2',4)):'')+G(0,100,1,0,clip('M-190,-4H190V200H-190Z',bowl(166,C.green2,C.peach))));
 const bf=(x,y,c,i)=>{const a=.35+.65*Math.abs(Math.sin(t*7+i));return G(x+Math.sin(t*1.2+i)*26,y+Math.cos(t*1.7+i)*18,sp(v,5+i*.3),14*(i?-1:1),`<g transform="scale(${a.toFixed(3)} 1)">`+P('M0,0C-30,-40 -56,-20 -34,4C-52,24 -22,36 0,6C22,36 52,24 34,4C56,-20 30,-40 0,0Z',c)+'</g>'+P('M0,-10V16','none',C.green,6))};
 return g+bf(-230,-120,C.lilacD,0)+bf(316,-40,C.lilacD,1)}
// ---- 05 жол, кедергі, басқа жол
const R1=[[-520,250],[-380,196],[-250,170],[-130,120],[-30,40],[30,-50],[110,-140],[250,-200],[470,-250]],R2=[[-130,120],[-40,176],[80,206],[200,176],[262,96],[300,20],[330,-30]];
const curve=(p,n=16)=>{const o=[];for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++){const u=j/n,g=k=>p[cl(k,0,p.length-1)],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];o.push([0,1].map(z=>.5*((2*b[z])+(c[z]-a[z])*u+(2*a[z]-5*b[z]+4*c[z]-d[z])*u*u+(3*b[z]-a[z]-3*c[z]+d[z])*u*u*u)))}o.push(p[p.length-1]);return o};
const K1=curve(R1),K2=curve(R2),at=(K,p)=>{const n=cl(p)*(K.length-1),i=Math.min(K.length-2,Math.floor(n));return[0,1].map(z=>L(K[i][z],K[i+1][z],n-i))},dk=K=>'M'+K.map(a=>f(a[0])+','+f(a[1])).join('L');
export function s5(v,t){const z=L(1.5,1,ph(v,3,4.2)),wk=ph(v,.5,2.1)*.44,w2=ph(v,4.6,6.5);let g=RR(-900,-700,1800,1400,0,'#CBD9BF');
 g+=E(-260,-140,300,150,C.sageL)+E(330,60,240,190,C.sageL)+E(60,300,340,80,C.sage)+P('M-470,-230Q-300,-290 -120,-236T260,-262T520,-240V-420H-520Z',C.lilacL)+P('M-60,-236L40,-316L140,-240Z',C.lilac)+P('M-200,-232L-100,-306L-10,-236Z',C.lilacD,'none',0,'opacity=".7"');
 const road=(K,p,o=1)=>p<=0?'':`<g opacity="${o}">`+draw(dk(K).replace(/M/,'M'),'#A8BC9B',86,p)+draw(dk(K),C.cream,70,p)+(p>.97?P(dk(K),'none',C.peach,5,'stroke-dasharray="18 20"'):draw(dk(K),C.peach,0,0))+'</g>';
 g+=road(K2,ph(v,3.6,5))+road(K1,ph(v,0,1.3));
 // гүлді алқап
 const FL=[[250,-70],[312,-104],[380,-66],[410,10],[232,-10],[366,-6],[396,-130]];g+=G(330,-28,sp(v,4.7,13,90),0,E(0,0,130,96,C.sage));g+=G(236,-66,sp(v,4.9,11,90),0,P('M-9,0C-5,-40 -7,-60 -2,-84H8C8,-56 8,-30 14,0Z','#A9775A')+G(0,-116,1,Math.sin(t*1.3)*2,P(lin(scal(9,76,64,.06)),C.peachD)+P(lin(scal(8,48,38,.07)),C.peach,'none',0,'transform="translate(-14 -14)"')));
 g+=FL.slice(0,6).map((p,i)=>sprout(p[0]-10,p[1]+56,56,seg(v,4.9+i*.15,6+i*.15),t+i,[C.lilacD,C.peachD,C.paper][i%3],[C.paper,C.paper,C.peachD][i%3])).join('');
 // ағаштар
 g+=[[-330,60,1],[-400,20,.8],[-200,-60,.85],[120,60,.7],[-60,262,.8]].map((a,i)=>G(a[0],a[1],a[2]*sp(v,.2+i*.12,12,110),Math.sin(t*1.2+i)*1.5,E(0,2,40,9,C.green,'opacity=".16"')+RR(-5,-34,10,36,3,'#A9775A')+P('M0,-128C40,-92 42,-30 0,-28S-40,-92 0,-128Z',i%2?C.sageD:C.green3)+P('M0,-104V-40','none',C.sageL,3,'opacity=".5"'))).join('');
 // тас
 const bf=cl((v-1.55)/.3),bq=v>1.85?Math.sin(seg(v,1.85,2.15)*pi)*.12:0;
 if(v>1.55)g+=G(-6,L(-420,62,bf*bf),1,0,E(0,20,98*bf,18,C.green,'opacity=".2"')+`<g transform="translate(0 22) scale(${(1+bq).toFixed(3)} ${(1-bq).toFixed(3)}) translate(0 -22)">`+P('M-88,18C-104,-30 -70,-92 -18,-104C40,-112 92,-70 90,-16C90,8 84,22 70,24H-70C-80,24 -86,22 -88,18Z','#8C84A6')+P('M-18,-104C40,-112 92,-70 90,-16C60,-34 30,-40 14,-66C4,-82 -6,-92 -18,-104Z','#A79FC0')+P('M-50,-30l22,14l-8,22M30,-10l16,14','none','#6F6889',6)+'</g>')+[-1,1].map(d=>[0,1].map(j=>G(-6+d*(96+j*34)*out(seg(v,1.85,2.4)),74-j*14,1-seg(v,2,2.5),0,O(0,0,18-j*4,C.cream))).join('')).join('');
 // іздер мен жолаушы
 for(let i=1;i<=9;i++){const s=i/10*.44;if(wk>s){const p=at(K1,s),q=at(K1,s+.01),a=Math.atan2(q[1]-p[1],q[0]-p[0]);g+=G(p[0]-Math.sin(a)*(i%2?11:-11),p[1]+Math.cos(a)*(i%2?11:-11),1,a*57.3,E(0,0,9,5,'#D9A27E'))}}
 const pos=w2>0?(w2<.0001?at(K1,.44):at(K2,Math.max(.0,w2))):at(K1,wk),pp=w2>0?[L(at(K1,.44)[0],pos[0],seg(w2,0,.12)),L(at(K1,.44)[1],pos[1],seg(w2,0,.12))]:pos,mv=(v>.5&&v<2.05)||(v>4.6&&v<6.4);
 for(let i=1;i<=10;i++){const s=i/10*.94;if(w2>s){const p=at(K2,s),q=at(K2,s+.01),a=Math.atan2(q[1]-p[1],q[0]-p[0]);g+=G(p[0]-Math.sin(a)*(i%2?11:-11),p[1]+Math.cos(a)*(i%2?11:-11),1,a*57.3,E(0,0,9,5,'#D9A27E'))}}
 const stp=mv?Math.sin(t*11):0;g+=G(pp[0],pp[1]+8-Math.abs(stp)*7,.5,stp*3,fig(C.peachD,headG(C.lilacD,L(L(.8,-.9,ph(v,1.9,2.3)),1,ph(v,4,4.6)))));
 return G(-(-120)*0,0,1,0,G(L(70,-46,ph(v,3,4.2)),L(-60,0,ph(v,3,4.2)),z,0,g))}

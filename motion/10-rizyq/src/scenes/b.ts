// 06–10. v — шартты уақыт 0..7, t — нақты секунд
import {C,G,P,O,E,RR,L,cl,io,out,back,seg,st,rnd,f,pi,draw,lin,poly,mix,hex,polar,blob,scal,archP,leaf,leafD,clip,cloud,glow,twk,flower,steam,phone,gal,guy,bread,T,rp,wheat,sprout,wheatG,hrt,cdisc,apple,rug,STAR,star8} from '../kit';
import {ph,sp,S,teaBowl} from './a';
const bg=c=>RR(-470,-320,940,640,0,c);
// ---- 06 таспих → тамшы → көк
export function s6(v,t){const heal=ph(v,2.2,5.6),stp=.78;let g=bg(hex('#EAD9CC','#D9E3DF',heal))+O(0,-120,250,C.paper,'opacity=".4"')+cloud(-270+t*5,-150,.9*sp(v,.5),C.paper,.85)+cloud(270-t*5,-120,.8*sp(v,.7),C.paper,.85);
 g+=P('M-470,40Q-240,-30 0,50T470,20V320H-470Z',hex('#DDB996',C.sageL,heal))+P('M-470,130Q0,76 470,130V320H-470Z',hex('#C39468','#B3C6A7',heal));
 // жарықтар
 const CK=['M-340,180l50,-22l34,30l56,-14M-290,158l-10,-34M-256,188l12,42','M-70,150l40,26l56,-16l38,34M26,160l14,-30M-30,176l-20,46','M170,176l48,-28l46,30l60,-16M264,178l-8,46M218,148l8,-28','M-190,246l44,-18l52,24M90,246l40,-14l56,20'];
 g+=CK.map((d,i)=>{const h=cl(heal*1.5-i*.13);return h>=1?'':P(d,'none','#7F5A3E',7*(1-h),`pathLength="1" stroke-dasharray="${f(1-h)} 2"`)}).join('');
 // таспих доғасы: моншақтар бір-бірлеп жылжиды
 const n=Math.floor(cl((v-.6)/stp,0,20)),fr=io(cl(((v-.6)/stp-n)/.42)),off=v<.6?0:n+fr,cv=u=>[u*62,-206+ -(u*u)*2.4+58+Math.sin(t*1.2+u*.3)*2];
 const dy=L(-260,0,sp(v,0,13,100));let b='';b+=P('M'+[...Array(31)].map((_,i)=>{const p=cv(i/2-7.5);return f(p[0])+','+f(p[1])}).join('L'),'none',C.green,4);
 const gap=u=>u>.0?u+.55*(1-Math.exp(-Math.max(0,u)*3)):u;
 for(let i=-10;i<22;i++){const u=i-off+1.0;if(u<-8||u>8)continue;const p=cv(gap(u)-.3),big=((i%11)+11)%11==0,near=Math.exp(-Math.pow(u-.4,2)*1.5);b+=G(p[0],p[1],1+.12*near,u*30,O(0,0,big?33:28,big?C.peachD:C.lilacD)+O(-9,-10,8,big?C.peach:C.lilacL,'opacity=".85"')+P('M-14,16Q0,24 14,16','none',big?'#C46F4B':'#74619F',4))}
 g+=G(0,dy,1,0,S(b));
 // тамшылар
 const LX=[0,-210,190,-330,320,90,-100],LY=[176,196,190,220,214,226,232];
 for(let k=0;k<7;k++){const s=.6+k*stp+.3,x=LX[k],y0=-120,fq=(v-s-.18)/.5;if(v>s&&fq<1){const pr=seg(v,s,s+.18),yy=fq<=0?y0+pr*14:L(y0+14,LY[k],fq*fq),str=fq>0?1+fq*.7:pr;const xx=L(0,x,fq>0?1:1)*1;g+=G(xx,yy,1.15,0,`<g transform="scale(${(1/Math.sqrt(Math.max(.3,str))).toFixed(3)} ${str.toFixed(3)})">`+P('M0,-26C-6,-10 -16,0 -16,12A16,16 0 0,0 16,12C16,0 6,-10 0,-26Z','#8FB4BD')+P('M-7,10q0,8 7,10','none',C.paper,4)+'</g>')}
  const im=s+.68,a=seg(v,im,im+.7);if(a>0&&a<1)g+=E(x,LY[k],90*out(a),20*out(a),'none',`stroke="#8FB4BD" stroke-width="${f(7*(1-a))}"`)+E(x,LY[k],50*out(a),11*out(a),'none',`stroke="${C.paper}" stroke-width="${f(5*(1-a))}"`)+[-2,-1,1,2].map(d=>{const z=a*1.1;return O(x+d*34*z,LY[k]-Math.abs(3-Math.abs(d))*70*z*(1-z)-2,7*(1-a),'#8FB4BD')}).join('');
  if(v>im)g+=E(x,LY[k]+3,64*out(seg(v,im,im+.8)),12*out(seg(v,im,im+.8)),'#7A5540',`opacity="${f(.45*(1-heal))}"`);
  const gp=seg(v,im+.15,im+1.5),HT=[118,96,104,120,112,66,70][k];g+=sprout(x,LY[k]+4,HT,gp,t+k,[C.peachD,C.paper,C.lilacD,C.peachD,C.paper,null,null][k],[C.paper,C.peachD,C.paper,C.peach,C.lilacD,null,null][k])+(gp>0?sprout(x+40,LY[k]+10,HT*.5,seg(v,im+.4,im+1.6),t+k+2,null):'')}
 // нәзік жаңбыр
 const rn=seg(v,3.2,4.2);if(rn>0)for(let i=0;i<26;i++){const p=(t*.9+rnd(i)*1)%1,x=L(-440,440,rnd(i+7));g+=P(`M${f(x-p*14)},${f(-110+p*330)}l-3,24`,'none','#8FB4BD',4,`opacity="${f(rn*.55*Math.sin(p*pi))}"`)}
 return g}
// ---- 07 чат → екі үйді бұтақ жалғайды
const house=(w,rf,d,lit,t)=>E(0,4,130,14,C.green,'opacity=".18"')+RR(48,-236,30,70,4,'#B57A56')+(lit>.3?[0,1,2].map(i=>{const p=(t*.35+i/3)%1;return O(63+Math.sin(p*5+i)*10,-244-p*70,8+p*14,C.paper,`opacity="${f(.6*(1-p)*lit)}"`)}).join(''):'')+RR(-98,-142,196,146,6,w)+P('M-122,-134L0,-240L122,-134Z',rf)+P('M-104,-134H104','none',C.green,0)+RR(-26,-86,52,90,8,d)+O(14,-40,5,C.peach)+[-64,64].map(x=>G(x,-84,1,0,(lit>0?glow(0,0,70*lit,lit*1.3,C.peach):'')+RR(-23,-26,46,52,6,C.paper)+RR(-17,-20,34,40,3,hex('#7F8FA0','#FFD9A0',lit))+P('M0,-20V20M-17,0H17','none',C.paper,5))).join('')+O(0,-178,15,C.paper)+O(0,-178,10,hex('#7F8FA0','#FFD9A0',lit));
export function s7(v,t){const go=ph(v,3.9,4.7),br=seg(v,4.4,5.8),lt=seg(v,5.2,5.9);let g=bg(hex('#C6CDD6',C.peachL,lt))+O(L(-60,0,lt),L(-30,-90,lt),L(60,88,lt),hex(C.paper,C.peach,lt))+cloud(-250+t*4,-210,.8,C.paper,.8)+cloud(230-t*4,-190,.7,C.paper,.8);
 g+=P('M-470,120Q-220,60 -40,190Q0,214 40,190Q220,60 470,120V320H-470Z',hex('#9BAA9B',C.sage,lt))+P('M-470,190Q-240,150 -60,250Q0,280 60,250Q240,150 470,190V320H-470Z',hex('#71826F',C.sageD,lt));
 const lh=back(seg(v,.1,.7));g+=G(-280,150,1.05*lh,0,house(C.paper,C.peachD,C.green2,Math.max(lt),t))+G(280,150,1.05*lh,0,house(C.cream,C.lilacD,C.green2,seg(v,5.5,6.2),t+1));
 // бұтақ
 const Bp=[[-186,122],[-130,40],[-50,-6],[40,-4],[128,40],[186,122]];g+=draw(poly(Bp,0),C.green3,13,io(br));
 const cq=(q)=>{const n=q*5,i=Math.min(4,Math.floor(n)),u=n-i,k=j=>Bp[cl(j,0,5)],[a,b,c,d]=[k(i-1),k(i),k(i+1),k(i+2)];return[0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*u+(2*a[z]-5*b[z]+4*c[z]-d[z])*u*u+(3*b[z]-a[z]-3*c[z]+d[z])*u*u*u))};
 [.1,.2,.3,.4,.6,.7,.8,.9].forEach((q,i)=>{const o=sp(v,4.45+q*1.35,10,110),p=cq(q);if(o>0)g+=G(p[0],p[1],o,(i%2?55:-125)+q*60-20+Math.sin(t*1.7+i)*5,P(leafD(58,17),i%3==2?C.peachD:C.sageD)+P('M6,0H48','none',C.sageL,3))});
 if(v>5.1)g+=G(-5,-12,sp(v,5.15,9,90),Math.sin(t*1.4)*6,flower(50,C.peachD,C.paper,1,7))+twk(8,12,-150,150,-150,-50,seg(v,5.6,6.6),t,[C.peachD,C.paper,C.lilacD]);
 // телефон
 const tx='Қалайсың? Үйдегілер аман ба?',nn=Math.floor(cl((v-.7)/1.15)*tx.length),sent=ph(v,1.95,2.2),ty=seg(v,2.4,2.5)*(1-seg(v,3.05,3.1)),rp_=sp(v,3.1),cr=v<1.95&&Math.floor(t*3)%2==0?'|':'';
 const typed=tx.slice(0,nn),l1=typed.slice(0,9),l2=typed.slice(10);
 const bubO=(y)=>RR(-128,y,300,132,28,C.sageD)+T(-104,y+46,l1,32,C.paper,'start','Onest',600)+T(-104,y+86,l2,28,C.paper,'start','Onest',600);
 if(go<1){let c=RR(-200,-260,400,96,0,C.green2)+O(-140,-200,28,C.lilac)+clip(cdisc(-140,-200,28),G(-140,-192,.36,0,gal(C.lilacD,C.peachD,1)))+T(-98,-189,'Нағашым',32,C.paper,'start','Onest',650);
  c+=v<1.95?RR(-180,60,360,116,26,C.paper,`stroke="${C.sage}" stroke-width="4"`)+(nn>0?T(-156,106,l1+(nn<=9?cr:''),32,C.ink,'start','Onest',600)+T(-156,148,l2+(nn>9?cr:''),28,C.ink,'start','Onest',600):P('M-156,84v32','none',C.sageD,cr?4:0))+G(150,118,1+.0*v,0,O(0,0,20,C.peachD)+P('M-7,-8L10,0L-7,8Z',C.paper)):'';
  if(v>=1.95)c+=G(0,L(56,-140,sent),1,0,bubO(0))+(v>2.25?tick2(142,-24):'');
  if(ty>0)c+=RR(-176,14,120,64,28,C.lilacL,`opacity="${f(ty)}"`)+[0,1,2].map(i=>O(-146+i*30,46-Math.max(0,Math.sin(t*9-i*.9))*10,8,C.lilacD,`opacity="${f(ty)}"`)).join('');
  if(rp_>0)c+=G(-176,14,Math.min(1.03,rp_),0,RR(0,0,300,76,28,C.lilacL)+T(26,49,'Аманбыз, шүкір!',31,C.ink,'start','Onest',600));
  const vb=v>3.1&&v<3.4?Math.sin(v*90)*4:0;
  g+=G(vb,L(L(560,0,sp(v,.1,13,110)),0,go)+go*-0,L(1,.02,go),0,S(phone(384,500,c)),1-seg(go,.7,1))}
 return g}
const tick2=(x,y)=>draw(`M${x-16},${y}l8,8l16,-18M${x},${y+4}l5,4l16,-18`,C.paper,4,1);
// ---- 08 садақа жәшігі → басқа адамға жеткен көмек
const bagS=()=>P('M-52,-40H52L60,58Q60,66 52,66H-52Q-60,66 -60,58Z','#D9A27E')+P('M-52,-40L-40,-54L-26,-40L-12,-54L0,-40L14,-54L28,-40L42,-54L52,-40Z','#C98D64')+hrt(20,C.paper);
const groc=()=>G(-22,-60,.9,-16,bread())+G(24,-66,.95,0,apple(C.peachD))+G(4,-84,.8,0,P('M-14,30V-14L-8,-26H8L14,-14V30Z',C.paper)+RR(-14,-2,28,16,0,C.lilacD))+bagS();
export function s8(v,t){const got=seg(v,5.2,5.9);let g=bg('#F7E3D3')+O(-190,-20,210,C.paper,'opacity=".6"')+P('M-470,170H470V320H-470Z',C.peach)+RR(-470,166,940,9,0,'#E3A883');
 // екінші адамның есігі
 g+=G(262,0,1,0,P(lin(archP(270,450).map(p=>[p[0],p[1]-54])),C.green)+P(lin(archP(238,420).map(p=>[p[0],p[1]-44])),hex(C.sage,'#FBE2B8',got))+glow(0,-60,200,got*1.3,C.peach));
 g+=clip(rp(127,-300,290,470,0),G(238,L(330,16,sp(v,.4,13,90))+Math.sin(t*1.8)*2,1.12,0,gal(C.sageD,C.lilacD,L(-.7,1,got)))+G(330,L(330,84,sp(v,.6,13,90))+Math.sin(t*1.8+1)*2,.82,0,guy(C.peachD,'#5B4436',L(-.6,1,got))));
 // жәшік
 const hit=v>2.25?Math.sin(cl((v-2.25)/.35)*pi)*.05:0,ent=sp(v,0,12,110);
 g+=G(-240,L(420,170,ent),1,0,E(0,2,150,16,C.green,'opacity=".18"')+`<g transform="scale(${(1+hit).toFixed(3)} ${(1-hit*1.5).toFixed(3)})">`+S(RR(-124,-196,248,196,20,C.green2))+RR(-140,-214,280,42,18,C.green)+RR(-44,-203,88,14,7,C.ink)+RR(-100,-150,200,126,12,'none',`stroke="${C.sage}" stroke-width="4" stroke-dasharray="12 10"`)+G(0,-86,1+.06*Math.sin(t*3),0,hrt(40,C.peachD)+hrt(17,C.paper))+'</g>');
 // тиын: кідіреді → түседі
 if(v<2.32){const h=v<1.75,y=h?-126+Math.sin(v*5)*16-(v>1.45?26*Math.sin(seg(v,1.45,1.75)*pi*.5):0):L(-152,10,Math.pow(seg(v,1.75,2.28),2)),x=-240+(h?Math.sin(v*17)*5*seg(v,.6,1):0),sq=h?1:Math.cos(seg(v,1.75,2.25)*pi*2.5);
  g+=clip('M-470,-320H470V-38H-470Z',G(x,y,L(0,1,sp(v,.3)),h?Math.sin(v*17)*7:0,`<g transform="scale(${(Math.abs(sq)<.1?.1:sq).toFixed(3)} 1)">`+S(O(0,0,50,C.peachD))+O(0,0,38,C.peach)+P('M0,-20V20M-16,-20H16M-16,-7H16','none',C.peachD,8)+'</g>'))}
 // толқын: пішіні нанға, азыққа айналады
 for(let i=0;i<4;i++){const a=seg(v,2.3+i*.3,3.7+i*.3);if(a>0&&a<1)g+=O(-240,-60,60+a*330,'none',`stroke="${i%2?C.peachD:C.lilacD}" stroke-width="${f(9*(1-a))}" opacity="${f(.8*(1-a))}"`)}
 const ar=draw('M-240,-120C-160,-270 60,-290 170,-60',C.peachD,6,0);g+=ar;
 [[2.7,0],[3.4,1],[4.1,2]].forEach(([s,k])=>{const m=ph(v,s,s+.6),q=ph(v,s+.45,s+1.5);if(m<=0)return;const u=1-q,X=u*u*u*-200+3*u*u*q*-110+3*u*q*q*0+q*q*q*[-18,72,166][k],Y=u*u*u*-190+3*u*u*q*-165+3*u*q*q*-120+q*q*q*[164,152,158][k];const it=[()=>bread(),()=>groc(),()=>G(0,0,.9,0,teaBowl(.8))][k]();
  g+=G(X,Y,L(1.35,k==1?.92:1.05,q)*L(.4,1,m),Math.sin(q*pi)*(k-1)*14,O(0,0,64*(1-q),C.paper,`opacity="${f(.9*(1-q))}"`)+`<g opacity="${f(seg(m,.3,.9))}">`+it+'</g>'+O(0,0,64*(1-m*.2),'none',`stroke="${C.peachD}" stroke-width="7" opacity="${f(1-m)}"`))});
 if(got>0)for(let i=0;i<4;i++){const p=(t*.42+i/4)%1;g+=G(170+i*46+Math.sin(p*6+i)*10,-60-p*190,.9*Math.sin(p*pi)*got,Math.sin(t*3+i)*12,hrt(13,[C.peachD,C.lilacD,C.paper,C.peachD][i]))}
 if(got>0)g+=G(238,-120,sp(v,5.4,9,100),Math.sin(t*2)*6,hrt(24,C.peachD))+twk(8,18,150,370,-200,-100,got,t,[C.paper,C.peachD]);
 return g}
// ---- 09 жұмыс үстелі → жайнамаз
export function s9(v,t){const cl_=ph(v,2.7,3.3),aw=ph(v,3.4,4.3),un=ph(v,4,5.6),su=seg(v,3.8,5.4),sw=Math.sin(t*1.5)*17;let g=bg(hex('#D9CBB9','#F2DDC4',su))+[...Array(8)].map((_,i)=>RR(-450+i*124,-320,54,480,0,C.paper,'opacity=".18"')).join('');
 g+=P('M-470,96H470V320H-470Z',hex('#A98468','#D3A27C',su))+[0,1,2,3].map(i=>P(`M-470,${124+i*46+i*i*4}H470`,'none','#8E6B50',3,'opacity=".35"')).join('')+RR(-470,86,940,14,0,C.paper);
 // терезе
 g+=G(-215,-104,1,0,RR(-134,-160,268,284,12,C.paper)+clip('M-116,-142H116V106H-116Z',RR(-120,-150,240,270,0,hex('#B9C4D6','#FBE2B8',su))+O(L(-30,20,su),L(60,-40,su),46,hex(C.lilacL,C.peachD,su))+P('M-120,60Q-40,10 40,56T120,40V110H-120Z',hex(C.lilacD,C.sageD,su))+cloud(-40+t*5,-90,.5,C.paper,.9))+P('M0,-142V106M-116,-20H116','none',C.paper,10)+RR(-150,118,300,16,8,C.paper));
 const sun=su>0?`<g opacity="${(su*.34).toFixed(2)}">`+P(`M-320,-240L-110,-240L330,320L-60,320Z`,'#FFE9C4')+'</g>':'';
 g+=G(-215,-104,1,0,P(`M-160,-172H-62C${f(-70+sw*.4)},-90 ${f(-86+sw)},20 ${f(-78+sw*1.6)},196Q-120,${f(206+sw*.4)} -160,196Z`,C.lilac)+P(`M-138,-172C${f(-136+sw*.4)},-60 ${f(-134+sw)},60 ${f(-134+sw*1.2)},198M-104,-172C${f(-106+sw*.4)},-60 ${f(-112+sw)},60 ${f(-106+sw*1.5)},200`,'none',C.lilacD,4,'opacity=".5"')+P(`M160,-172H62C${f(70+sw*.4)},-90 ${f(86+sw)},20 ${f(94+sw*1.6)},196Q130,${f(206+sw*.4)} 160,196Z`,C.lilac)+P(`M120,-172C${f(122+sw*.4)},-60 ${f(128+sw)},60 ${f(128+sw*1.4)},199`,'none',C.lilacD,4,'opacity=".5"')+RR(-176,-182,352,14,7,C.green));
 // сағат
 const sp_=v<2.7?t*620:0,ck=G(186,-164,1,0,S(O(0,0,82,C.green))+O(0,0,68,C.paper)+[...Array(12)].map((_,i)=>G(0,0,1,i*30,RR(-3,-62,6,i%3?9:15,3,C.green))).join('')+G(0,0,1,L(200,304,seg(v,0,2.7)),RR(-5,-36,10,44,5,C.green))+G(0,0,1,v<2.7?v*560:v*560*0+72+Math.sin(t*0)*0,RR(-4,-54,8,62,4,C.peachD))+O(0,0,8,C.ink));g+=ck;
 // жайнамаз (перспектива)
 if(un>0)g+=`<g transform="translate(96 182) matrix(1 0 -.3 .43 0 0)">`+rug(290,400,un,1)+'</g>';
 g+=sun;
 if(un>.95)g+=G(330,206,sp(v,5.7),0,P(poly([...Array(12)].map((_,i)=>{const a=i/12*2*pi;return[Math.cos(a)*52,Math.sin(a)*22]})),'none',C.green,3)+[...Array(20)].map((_,i)=>{const a=i/20*2*pi+t*.05;return O(Math.cos(a)*52,Math.sin(a)*22,8.5,i%7?C.lilacD:C.peachD)}).join('')+P('M52,4q18,10 14,34','none',C.peachD,7));
 // үстел
 if(aw<1){const D=aw*560;let d=RR(-430,60,860,30,10,'#8E5F43')+RR(-380,88,26,200,4,'#7A5038')+RR(354,88,26,200,4,'#7A5038')+RR(-340,88,680,50,6,'#9C6C4E');
  // қағаздар
  d+=[[-330,0,-7],[-300,1,4],[-318,2,-2]].map(([x,i,r])=>{const o=sp(v,.4+i*.35);return o<=0?'':G(x,60-i*9-(1-o)*90,1,r,RR(-60,-12,120,12,3,[C.paper,C.sageL,C.paper][i])+P('M-44,-6h70','none',C.sage,3))}).join('');
  d+=[0,1,2].map(i=>G(-352+i*0+ (i-1)*0+i*60-20,-60-(i%2)*34,sp(v,.7+i*.3)*(1-cl_),i*8-8,RR(-34,-34,68,68,6,[C.peach,C.lilacL,C.sageL][i])+P('M-18,-10h36M-18,4h24','none',C.green,5)+RR(-18,14,14,14,3,'none',`stroke="${C.peachD}" stroke-width="4"`))).join('');
  // ноутбук
  const an=1-cl_;d+=G(-20,60,1,0,`<g transform="scale(1 ${Math.max(.03,an).toFixed(3)})">`+S(RR(-160,-226,320,214,16,C.green))+RR(-146,-212,292,186,6,C.paper)+clip(rp(-146,-212,292,186,6),[0,1,2,3,4].map(i=>RR(-120+i*40,-50-30-(50+30*Math.sin(v*2.2+i*1.3)+i*8)*.8,28,200,5,[C.lilac,C.lilacD,C.peach,C.peachD,C.peachD][i])).join('')+RR(-146,-44,292,30,0,C.paper)+[0,1,2,3].map(i=>RR(92,-196+i*34,44,10,5,i<Math.floor(v*1.6)%4?C.sageD:C.sageL)+RR(92,-180+i*34,30,6,3,C.sageL)).join('')+RR(-120,-36,L(0,200,(v*.9)%1),8,4,C.sageD))+'</g>'+P('M-186,-14H186L200,0H-200Z','#C9CFC2')+RR(-200,-2,400,9,4,C.sageD));
  // телефон: намаз уақыты
  const nt=sp(v,1.25,11,140),off=seg(v,2.2,2.5),vb=v>1.25&&v<1.7?Math.sin(v*80)*4:0;d+=G(278+vb,-54,1.02,6,S(phone(140,226,RR(-90,-130,180,260,0,hex(C.lilacL,'#20382F',off))+(nt>0&&off<1?G(0,-22,nt*(1-off),0,RR(-62,-46,124,96,16,C.green2)+P(lin(archP(34,40).map(p=>[p[0],p[1]-14])),C.peach)):''))));
  g+=G(0,D,1,0,d,1-seg(aw,.8,1));
 // анық оқылатын хабарлама
  const bn=sp(v,1.35,11,130)*(1-ph(v,2.35,2.75));if(bn>.02)g+=G(150,-222,bn,0,S(RR(-172,-42,344,84,24,C.green2))+P(lin(archP(42,50).map(p=>[p[0]-126,p[1]])),C.peach)+T(-90,13,'Намаз уақыты',36,C.paper,'start','Onest',650))}
 return g+(su>.6?twk(9,52,-120,380,-120,130,seg(su,.6,1),t,[C.paper,C.peachD]):'')}
// ---- 10 құс: таң → ұшу → дән → ұя
const chick=(x,y,op,t)=>G(x,y+Math.sin(t*7+x)*3*op,1,0,E(0,10,24,22,'#F2C98F')+O(0,-14,19,'#F2C98F')+O(-7,-17,3.4,C.green)+O(7,-17,3.4,C.green)+(op>.3?P('M-9,-9L0,6L9,-9L0,-16Z',C.peachD)+P('M-5,-9L0,0L5,-9Z','#9B4A2F'):P('M-6,-9L0,-1L6,-9Z',C.peachD)));
const wing=(fl,c,c2)=>{const k=fl;return P(`M26,2C10,${f(-46*k)} -44,${f(-104*k)} -104,${f(-96*k)}C-96,${f(-70*k)} -92,${f(-58*k)} -100,${f(-46*k)}C-80,${f(-40*k)} -78,${f(-26*k)} -84,${f(-14*k)}C-56,${f(-10*k)} -34,14 4,18Z`,c)+P(`M-72,${f(-70*k)}Q-34,${f(-24*k)} 10,2M-62,${f(-32*k)}Q-30,${f(-8*k)} 6,8`,'none',c2,4)};
export const birdB=(s,fl,face,grain=0,tilt=0)=>`<g transform="scale(${face} 1)">`+G(0,0,s,tilt,G(-6,-10,1,8,wing(fl*.92,C.green3,C.sage))+P('M-50,4L-118,-10L-98,6L-122,22L-50,20Z',C.green2)+P('M-62,8C-52,-32 -8,-46 30,-36C62,-26 62,4 40,24C12,48 -42,40 -62,8Z',C.lilacD)+P('M-20,34C4,16 42,10 50,2C50,32 14,46 -20,34Z',C.peachL)+O(42,-26,27,C.lilacD)+E(48,-14,14,9,C.peach,'opacity=".7"')+P('M65,-32L96,-20L64,-12Z',C.peachD)+O(50,-31,6,C.green)+O(52,-33,2,C.paper)+(grain?G(98,-14,.62,20,wheatG()):'')+G(-4,-8,1,0,wing(fl,C.green2,C.lilac)))+'</g>';
export function s10(v,t){const su=ph(v,0,2.2),ev=ph(v,4.4,6.4);let g=bg(hex(hex('#D3C4E2','#DDE7E1',su),'#F6C6A2',ev));g+=glow(L(60,250,ev),L(120,-110,su)+ev*170,L(160,320,su),1.2,C.peach)+O(L(60,250,ev),L(150,-110,su)+ev*170,L(52,72,su),hex(C.peach,C.peachD,ev));
 g+=cloud(-60+t*7,-206,.85,C.paper,.85)+cloud(300-t*6,-170,.65,C.paper,.75)+P('M-470,70Q-260,-10 -60,60T300,30T470,60V320H-470Z',hex(C.lilac,C.sageL,su))+P('M-470,150Q-150,70 120,150T470,130V320H-470Z',C.sage)+P('M-470,220Q-60,150 470,216V320H-470Z',C.sageD);
 // бидай алқабы, тас, бұта
 g+=[260,300,340,384,420].map((x,i)=>wheat(x,214,86+rnd(i)*30,1,t+i*.6,.56)).join('')+G(20,196,1,0,P('M-60,14C-64,-20 -30,-38 0,-34C40,-34 62,-12 58,14Z','#8C84A6')+P('M0,-34C40,-34 62,-12 58,14C40,0 14,-6 0,-34Z','#A79FC0'));
 // ағаш, ұя
 const lw=Math.sin(t*1.2)*2;g+=P('M-470,60C-400,40 -330,70 -200,26','none','#A9775A',26)+P('M-300,54C-270,20 -240,0 -196,-14','none','#A9775A',13)+P('M-440,54C-400,0 -390,-60 -400,-130','none','#A9775A',20);
 g+=[[-400,-130,-60,96],[-404,-100,-150,90],[-398,-70,-10,92],[-420,-140,-110,92],[-380,-120,-20,80],[-200,-14,-30,64],[-200,-10,30,58],[-202,26,10,62],[-250,38,70,52],[-396,-40,-168,76],[-350,56,80,54]].map((a,i)=>leaf(a[0],a[1],a[2]+lw*2+Math.sin(t*1.9+i*1.7)*6,a[3],a[3]*.26,[C.sageD,C.green3,C.sage][i%3],1,C.sageL)).join('');
 const NX=-300,NY=10,home=seg(v,6,6.4),wait=v<1.9;
 g+=chick(NX-34,NY-14,Math.max(home,wait?.0:.4),t)+chick(NX+22,NY-12,Math.max(home,wait?.0:.4),t+1);
 const bx=(K,q)=>{const n=cl(q)*(K.length-1),i=Math.min(K.length-2,Math.floor(n)),u=n-i,k=j=>K[cl(j,0,K.length-1)],[a,b,c,d]=[k(i-1),k(i),k(i+1),k(i+2)];return[0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*u+(2*a[z]-5*b[z]+4*c[z]-d[z])*u*u+(3*b[z]-a[z]-3*c[z]+d[z])*u*u*u))};
 const H0=[NX+70,NY-62],K1=[H0,[-150,-150],[-40,-60],[14,118]],K2=[[14,118],[90,-20],[190,-60],[238,134]],K3=[[238,134],[190,-70],[20,-190],[-140,-150],H0];
 const a1=ph(v,1.9,3),a2=ph(v,3.35,4.2),a3=ph(v,4.75,6.1);let K=K1,q=a1;if(a2>0){K=K2;q=a2}if(a3>0){K=K3;q=a3}
 const p=bx(K,q),fly=(q>.01&&q<.985),dx=bx(K,q+.02)[0]-bx(K,q-.02)[0],dy=bx(K,q+.02)[1]-bx(K,q-.02)[1],fc=a3>.02&&a3<.97?-1:1,peck=(v>3.05&&v<3.35)||(v>4.25&&v<4.7)?Math.abs(Math.sin((v)*13))*26:v>6.25?Math.abs(Math.sin((v-6.25)*7))*16:0,open=wait?ph(v,1.45,1.8):0,fl=fly?Math.sin(t*17)*.85+.15:wait?L(.08,1,open)*(1-.0):.08,tl=fly?cl(dy*fc*fc*.5,-24,24)*1:peck;
 // ұшу ізі
 if(fly){let tr='';for(let i=1;i<14;i++){const z=bx(K,q-i*.022);if(q-i*.022>0)tr+=O(z[0],z[1],3.4,C.paper,`opacity="${f(.9-i*.06)}"`)}g+=tr}
 g+=G(p[0],p[1]+(wait?Math.sin(t*2.4)*2-open*8:0),1,0,birdB(.96,fl===0?.05:fl,fc,v>4.5&&v<6.35?1:0,tl));
 g+=E(NX,NY+34,100,34,'#8E6047')+P(`M${NX-108},${NY+4}Q${NX},${NY+34} ${NX+108},${NY+4}Q${NX+96},${NY+74} ${NX},${NY+76}Q${NX-96},${NY+74} ${NX-108},${NY+4}Z`,'#B07C55')+[...Array(13)].map((_,i)=>{const x=NX-92+i*15;return P(`M${x},${NY+14+Math.abs(6-i)*-1.6+8}l${i%2?26:-20},${22+i%3*8}`,'none',i%2?'#8E6047':'#D9A878',5)}).join('')+leaf(NX-96,NY+16,-160,44,12,C.sageD,1)+leaf(NX+98,NY+14,-24,44,12,C.sage,1);
 if(home>0)g+=G(NX,NY-104,sp(v,6.2,9,100),Math.sin(t*2)*6,hrt(18,C.peachD));
 return g}

import {C,G,P,O,E,RR,L,cl,io,out,back,seg,st,rnd,f,pi,draw,lin,poly,mix,hex,blob,scal,leafD,clip,cloud,glow,twk,flower,steam,phone,plane,gal,guy,headG,headM,fig,T,rp,wheat,sprout,heartP,coin,apple,cdisc} from '../kit';
import {ph,sp,S,bgF,CX,teaBowl,teapot,pour,bowlB,loafP,grainP,tree,walker,wind,hrtS,rays,rain} from './base';
// ---- 01 түнгі бөлме: шиеленіс → жүрек
const TN=300,tang=[...Array(TN)].map((_,i)=>{const a=i/TN*2*pi*11,R=140+58*Math.sin(i*.31)+20*Math.sin(i*.9);return[Math.cos(a)*R*1.18,Math.sin(a*1.18+.6)*R]});
const hp=(a,R)=>[16*Math.pow(Math.sin(a),3)*R/16,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2.5)*R/16];
const hearts=[...Array(TN)].map((_,i)=>{const k=i/TN*3,R=158-Math.floor(k)*3;return hp((k%1)*2*pi+pi,R)});
export function s1(v,t){const d=ph(v,3.6,5.3),dr=seg(v,1.45,2.9),hm=ph(v,3.1,4.4),dn=ph(v,2.7,3.3),W=300,H=252;
 let g=bgF(hex(C.green,'#2A5B4B',d))+[...Array(10)].map((_,i)=>RR(20+i*112,0,44,1920,0,C.paper,'opacity=".028"')).join('');
 g+=glow(CX,850,620,d*1.1,C.peach);
 let w=RR(-W,-H,2*W,2*H,0,hex('#4E4A74','#FBDCC0',d))+O(-150,L(330,-20,d),86,hex(C.lilac,C.peach,d))+rays(-150,L(330,-20,d),110,150,t,d*.9,C.paper);
 w+=G(0,0,1,0,cloud(-130+t*7,-170,1.25,hex('#7D78A3',C.paper,d),.95)+cloud(170-t*6,-190,1,hex('#6B6692',C.paper,d),.9));
 w+=P(`M${-W},110Q-150,20 10,100T${W},70V${H}H${-W}Z`,hex('#3B4A5C',C.sage,d))+P(`M${-W},180Q0,100 ${W},176V${H}H${-W}Z`,hex('#2B3F47',C.sageD,d));
 w+=rain(t,1-seg(v,3.3,4.7),-W,W+60,-H-40,H,46,'#C9CDE6');
 w+=[...Array(9)].map((_,i)=>{const p=(t*(.1+.07*rnd(i))+rnd(i*2))%1,x=L(-W+30,W-30,rnd(i+31));return G(x,L(-H,H,p*p),1,0,P('M0,-16C-4,-6 -9,0 -9,7A9,9 0 0,0 9,7C9,0 4,-6 0,-16Z','#D9DCF0'),.75*(1-seg(v,3.6,4.9)))}).join('');
 g+=G(CX,850,1,0,S(RR(-W-26,-H-26,2*W+52,2*H+52,22,C.paper))+clip(rp(-W,-H,2*W,2*H,8),w)+P(`M0,${-H}V${H}M${-W},-70H${W}`,'none',C.paper,14)+RR(-W-56,H+18,2*W+112,26,10,C.cream));
 const s=Math.sin(t*1.3)*14*(1+d*.6);
 [-1,1].forEach(z=>{g+=G(CX,850,1,0,`<g transform="scale(${z} 1)">`+P(`M${W+76},-300H${W-70}C${f(W-60+s*.3)},-120 ${f(W-20+s)},60 ${f(W-30+s*1.6)},262Q${W+30},${f(276+s*.3)} ${W+82},262Z`,hex('#9C8FB8',C.lilac,d))+P(`M${W-22},-300C${f(W-16+s*.3)},-120 ${f(W+12+s*.8)},60 ${f(W+8+s*1.3)},266M${W+34},-300C${W+36},-120 ${f(W+46+s*.4)},60 ${f(W+42+s*.6)},268`,'none',C.lilacD,5,'opacity=".45"')+'</g>')});
 g+=G(CX,850,1,0,RR(-W-110,-314,2*W+220,18,9,C.peachD)+O(-W-112,-305,16,C.peachD)+O(W+112,-305,16,C.peachD));
 if(d>0)g+=`<g opacity="${(d*.24).toFixed(2)}">`+P('M300,610L700,610L980,1262L190,1262Z','#FFE9C4')+'</g>';
 // үстел
 g+=RR(0,1168,1080,34,0,hex('#8A5E45','#B57F5C',d))+RR(0,1202,1080,200,0,hex('#6E4936','#9A6A4C',d));
 // аяқталмаған жұмыстар
 g+=[[-6,0],[4,1],[-2,2],[7,3]].map(([r,i])=>G(738,1156-i*13,1,r*.6,RR(-104,-7,208,13,3,[C.paper,C.sageL,C.paper,C.peachL][i])+P('M-84,0h110','none',C.sage,3))).join('')+G(700,1102,1,78,RR(-6,-70,12,122,3,C.lilacD)+P('M-6,52L0,72L6,52Z',C.peachL));
 // сағат
 g+=G(866,1096,1,0,S(O(0,0,64,C.peachD))+O(0,0,51,C.paper)+[...Array(12)].map((_,i)=>G(0,0,1,i*30,RR(-2.5,-47,5,i%3?6:11,2,C.green))).join('')+G(0,0,1,200+v*9,RR(-4,-28,8,34,4,C.green))+G(0,0,1,Math.floor(t*2)*6*5+Math.min(1,(t*2%1)*5)*30-30,RR(-3,-42,6,48,3,C.peachD))+O(0,0,6,C.ink)+P('M-38,52L-50,70M38,52L50,70','none',C.peachD,10));
 // шай
 g+=G(168,1108,1.02,0,teaBowl())+steam(168,1088,t,.9);
 // телефон
 const vb=[.8,1.35,1.9].reduce((a,z)=>a+(v>z&&v<z+.28?Math.sin(v*95)*5:0),0);
 g+=G(CX+vb-L(0,70,dn),L(L(1500,1030,sp(v,0,13,110)),1160,dn),1,L(-3,0,dn),`<g transform="scale(${L(1,1.15,dn).toFixed(3)} ${Math.max(.05,1-dn).toFixed(3)})">`+S(phone(168,256,RR(-90,-140,180,280,0,hex(C.lilacL,'#20382F',seg(v,2.4,2.8)))+[0,1,2].map(i=>{const q=sp(v,.8+i*.55);return q>0?G(0,-68+i*62,q*(1-seg(v,2.4,2.8)),0,RR(-72,-24,144,50,14,C.paper)+O(-50,1,13,[C.peachD,C.lilacD,C.sageD][i])+RR(-28,-9,78,8,4,C.sage)+RR(-28,6,50,7,3,C.sageL)):''}).join('')))+'</g>');
 [[-196,-150,0],[204,-176,1],[-214,24,2]].forEach(([x,y,i])=>{const q=sp(v,.95+i*.55,10,130),k=ph(v,2.3,3.1);if(q>0&&k<1)g+=G(CX+x*(1-k*.9)+Math.sin(t*2+i)*6,950+y+Math.cos(t*2.3+i)*8-k*40,q*(1-k),(i%2?5:-5)+k*120,S(RR(-94,-38,188,76,22,C.paper))+O(-58,0,20,[C.peachD,C.lilacD,C.sageD][i])+RR(-26,-16,96,11,5,C.sage)+RR(-26,6,62,10,5,C.sageL))});
 // шиеленіс → жүрек
 if(dr>0){const bt=1+.03*Math.sin(t*4.2)*seg(v,4.6,5),cy=L(912,858,hm),pts=mix(tang.map((p,i)=>[p[0]*(1+.035*Math.sin(t*3+i*.2)),p[1]*(1+.035*Math.cos(t*2.6+i*.17))]),hearts,hm),lf=v>4.4;
  if(lf)g+=[...Array(14)].map((_,i)=>{const q=sp(v,4.4+(i%7)*.13,9,95),a=(i+.5)/14*2*pi,b=hp(a,150),r=Math.atan2(b[1]+10,b[0])*57.3;return q<=0?'':G(CX+b[0]*bt,cy+b[1]*bt,q,r+Math.sin(t*1.7+i)*6,P(leafD(78,20),i%3==1?C.sageL:C.sage)+P('M8,0H62','none',C.green3,3,'opacity=".6"'))}).join('');
  if(hm>.6)g+=G(CX,cy,bt,0,S(P(lin([...Array(96)].map((_,i)=>hp(i/96*2*pi,156))),C.peachD)),seg(hm,.6,1))+G(CX-62,cy-62,bt,-32,E(0,0,34,17,C.peach,'opacity=".75"'),seg(hm,.8,1));
  g+=G(CX,cy,bt,0,draw('M'+pts.map(a=>f(a[0])+','+f(a[1])).join('L'),hex(C.lilac,C.peachD,seg(hm,.4,1)),L(7,6,hm),dr))}
 return g+(d>.6?twk(12,31,120,900,600,1120,seg(d,.6,1),t,[C.paper,C.peach],[[330,690,690,1060]]):'')}
// ---- 02 тиын → дән → масақ → нан → дастарқан
export const bill=(k)=>P('M-70,-104H70V92L52,78L35,92L17,78L0,92L-17,78L-35,92L-52,78L-70,92Z',C.paper)+RR(-46,-80,[70,56,80][k],12,6,C.peachD)+[0,1,2,3].map(i=>RR(-46,-48+i*28,[52,40,60,34][(i+k)%4],9,4,C.sage)+RR(24,-48+i*28,24,9,4,C.lilac)).join('');
export function s2(v,t){const so=ph(v,2,2.8),cloth=ph(v,4.75,5.6);let g=bgF(hex('#F8D7BF','#FBE3D0',cloth));
 g+=O(CX,L(1130,880,sp(v,0,15,90)),L(200,318,ph(v,0,3)),hex(C.peachL,'#FDEEDF',cloth))+glow(CX,880,520,.7,C.peach)+cloud(170+t*7,690,1.05,C.paper,.9)+cloud(860-t*6,640,.85,C.paper,.85);
 // төбелер, топырақ
 g+=G(0,L(420,0,so),1,0,P('M-20,1070Q220,960 505,1050T1100,1000V1500H-20Z',C.sage)+wheat(70,1130,120,seg(v,3.2,4.6),t,.7)+wheat(150,1140,90,seg(v,3.5,4.8),t+1,.6)+wheat(960,1130,130,seg(v,3.3,4.7),t+2,.7)+wheat(880,1140,92,seg(v,3.6,4.9),t+3,.6)+P('M-20,1130Q505,1060 1100,1130V1500H-20Z','#A9775A')+[...Array(12)].map((_,i)=>E(40+i*92,1150+rnd(i)*70,18,5,'#8E6047')).join(''));
 // үстел, әмиян, төлемдер
 const dn=ph(v,1.95,2.8)*620;
 if(dn<615){let d=RR(-20,1150,1120,30,0,'#B57F5C')+RR(-20,1180,1120,400,0,'#96684B');
  d+=[[222,0,-8],[330,1,5],[800,2,7]].map(([x,k,r],i)=>{const q=sp(v,.15+i*.22,11,110);return G(x,L(1500,1052,q),1.02,r+Math.sin(t*1.6+i)*1.5,S(bill(k)))}).join('');
  d+=[[430,1136],[640,1138],[690,1138]].map(([x,y],i)=>{const q=seg(v,.4+i*.18,.9+i*.18),b=Math.abs(Math.cos(q*pi*2.5))*(1-q);return q>0?E(x,y+8,34,11,C.peachD)+G(x,y-b*200,1,0,E(0,0,34,11,C.peach)+E(0,0,18,5,C.peachD)):''}).join('');
  g+=G(0,dn,1,0,d)}
 const wo=sp(v,.35,11,110),wy=L(1560,1040,sp(v,0,13,120))+dn;
 const wb=S(RR(-180,-74,360,200,28,C.green2))+RR(-158,-62,316,126,16,C.peach)+RR(-146,-48,292,106,12,C.peachL)+G(0,-66,1,0,`<g transform="scale(1 ${L(-1,1,wo).toFixed(3)})">`+P('M-180,8V-64Q-180,-98 -146,-98H146Q180,-98 180,-64V8Z',wo>.5?C.green3:C.green)+'</g>');
 const wf=P('M-180,10H180V98Q180,128 150,128H-150Q-180,128 -180,98Z',C.green)+P('M-164,28H164V96Q164,112 148,112H-148Q-164,112 -164,96Z','none',C.sageD,4,'stroke-dasharray="12 10"')+RR(-36,-6,72,46,16,C.peachD)+O(0,17,9,C.green);
 const up=ph(v,.95,1.75),m=ph(v,1.9,2.5),fl=cl((v-2.55)/.42),cy=v<2.55?L(1036,800,up)+Math.sin(t*5)*8*up:L(800,1118,fl*fl),sq=v<1?1:v<1.9?Math.cos((v-1)/.9*4*pi):1;
 const th=v>.5&&v<3?G(CX,cy,L(1.15,1.7,m),L(0,24,m)+Math.sin(t*6)*10*m+fl*140,`<g transform="scale(${(Math.abs(sq)<.08?.08:sq).toFixed(3)} 1)">`+P(lin(mix(blob(0,46,46,0),grainP(34),m)),hex(C.peachD,'#D08A4E',m))+P(lin(mix(blob(0,35,35,0),grainP(22),m)),hex(C.peach,'#E8B27E',m))+(m<.9?`<g opacity="${f(1-m)}">`+P('M0,-18V18M-15,-18H15M-15,-6H15','none',C.peachD,7)+'</g>':P('M0,-18V20','none','#B87440',4))+'</g>'):'';
 g+=G(CX,wy,1,0,wb)+(up<.3?th:'')+G(CX,wy,1,0,wf)+(up>=.3?th:'');
 if(v>2.95&&v<4)g+=[-2,-1,1,2].map(z=>G(CX+z*56*out(seg(v,2.95,3.4)),1112-(90-Math.abs(z)*20)*Math.sin(pi*seg(v,2.95,3.4)),1-seg(v,3.2,3.6),0,O(0,0,11,'#8E6047'))).join('');
 // дастарқан
 if(cloth>0)g+=G(0,L(330,0,cloth),1,0,P('M-20,1120Q505,1068 1100,1120V1500H-20Z',C.paper)+P(poly([...Array(30)].map((_,i)=>[-20+i*39,1236+(i%2?14:-14)-10*Math.sin(i/29*pi)]),0),'none',C.peachD,7)+P('M-20,1196Q505,1150 1100,1196','none',C.lilacD,5));
 const q=ph(v,4.75,5.5);
 if(q<1)g+=[-262,-132,0,132,262].map((x,i)=>G(CX,0,1,0,wheat(x*(1-q*.92),1122-Math.abs(i-2)*-4,[190,240,276,240,190][i]*(1-q*.75),seg(v,3+Math.abs(i-2)*.16,4.5+Math.abs(i-2)*.1),t+i*.7,1.05*(1-q*.6)),1-seg(q,.65,1))).join('');
 if(q>.35){const z=sp(v,5,11,120);g+=G(CX+20,1070,z*1.12,0,S(RR(-200,26,400,28,14,'#B57A56')+P(lin(loafP(166,128)),'#D9995F'))+clip(lin(loafP(166,128)),P('M-180,-10Q0,-74 180,-10V80H-180Z','#C98548','none',0,'opacity=".5"')+E(-44,-92,94,27,'#EDBE8B','opacity=".7"'))+[-78,0,78].map((x,i)=>draw(`M${x-22},${-82+Math.abs(x)*.26}q26,28 30,76`,'#F6DDB9',13,seg(v,5.4+i*.12,5.9+i*.12))).join(''))+(z>.9?steam(CX+20,920,t,.9*seg(v,5.6,6.2)):'');
  g+=G(800,1112,sp(v,5.3)*1.05,0,bowlB())+G(700,1172,sp(v,5.45),0,E(0,30,40,8,C.green,'opacity=".15"')+apple(C.peachD))+G(348,1150,sp(v,5.35)*.92,0,teaBowl(seg(v,6,6.5)));const pt=sp(v,5.4,12,110);if(pt>0)g+=pour(192,L(1400,1010,pt),1.02,ph(v,5.75,6.1)*(1-ph(v,6.8,7.2)),1142,t)+steam(348,1128,t,seg(v,6.3,6.8))}
 return g+wind(t,seg(v,2.2,2.8)*(1-cloth*.6),660,1050,7,2)}
// ---- 03 таңғы терезе: дәптердегі мақсаттар бір саяхатқа айналады
export function s3(v,t){const op=sp(v,.35,14,60),c1=ph(v,2.75,3.7),c2=ph(v,4.35,5.3),cam=(c1+c2)*720+t*5,mv=(v>1.1&&v<2.3)||(c1>0&&c1<1)||(c2>0&&c2<1),fin=ph(v,5.6,6.5),W=332,H=268;
 let g=bgF('#D9E3CF')+[...Array(9)].map((_,i)=>P(`M${60+i*120},0V1920`,'none',C.paper,34,'opacity=".28"')).join('')+glow(CX,850,640,.5+fin*.7,C.peach);
 let w=RR(-W,-H,2*W,2*H,0,hex('#CFE0DE','#FCE3C6',fin))+O(140,L(-40,-150,ph(v,.4,2.5)),L(48,74,fin),C.peach)+rays(140,L(-40,-150,ph(v,.4,2.5)),L(66,94,fin),L(80,150,fin),t,.4+.6*fin,C.paper);
 w+=[[-200,-190,.9],[260,-120,.7],[640,-200,1],[1100,-180,.8]].map(([x,y,s])=>cloud(x-cam*.25,y,s,C.paper,.92)).join('');
 // тау (алыс қабат)
 w+=G(-cam*.5,0,1,0,[[-240,150,120],[60,190,150],[330,330,250],[560,390,290],[800,280,210],[1100,190,160]].map(([x,h,b],i)=>P(`M${x-b},130L${x},${130-h}L${x+b},130Z`,[C.lilac,C.lilacD][i%2],'none',0,'opacity=".8"')+(h>260?P(`M${x-b*.2},${130-h*.8}L${x},${130-h}L${x+b*.2},${130-h*.8}L${x+b*.06},${130-h*.74}L${x-b*.06},${130-h*.8}Z`,C.paper):'')).join(''));
 w+=G(-cam*.75,0,1,0,P('M-500,110Q-260,40 0,104T520,84T1040,100T1700,80V320H-500Z',C.sage));
 let n=P('M-500,176Q-200,120 100,170T700,166T1300,170T2100,160V320H-500Z',C.sageD)+P('M-500,232Q0,206 600,230T2100,226V262Q1300,250 600,262T-500,264Z',C.cream);
 n+=[[-280,186,1.35],[-190,176,1],[170,180,1.45],[265,186,1.1],[390,178,.8],[1130,180,1.2],[1740,184,1.4],[1660,176,1]].map((a,i)=>tree(a[0],a[1],a[2],t,i)).join('');
 n+=[[60,200],[330,204],[1240,204],[1300,200],[1640,206],[1200,200]].map(([x,y],i)=>sprout(x,y,54,seg(v,.6+i*.1,1.8+i*.1),t+i,[C.peachD,C.paper,C.lilacD][i%3],[C.paper,C.peachD,C.paper][i%3])).join('');
 // саяхат: белгі
 n+=G(880,206,1.1,0,RR(-6,-150,12,152,4,'#A9775A')+P('M-60,-146H52L74,-126L52,-106H-60Z',C.peachD)+P('M60,-96H-52L-74,-76L-52,-56H60Z',C.paper)+P('M-34,-126H34M-34,-76H34','none',C.green,6,'opacity=".55"'));
 // отбасы
 const arr=seg(v,5,5.4);n+=G(1506,232,.76,Math.sin(t*2)*1.2,fig(C.green2,headM('#5B4436',1)))+G(1606,236,.72,Math.sin(t*2+1)*1.2,fig(C.peachD,headG(C.lilacL,1)))+G(1414,246-Math.abs(Math.sin(t*6))*18*arr,.48,0,fig(C.lilacD,headM('#7A5540',1)));
 w+=G(-cam,0,1,0,n);
 // ұшақ
 const pf=seg(v,3.1,4.9);if(pf>0&&pf<1){const px=L(-420,430,pf),py=L(-20,-170,pf);w+=P(`M-420,-20Q${f(L(-420,px,.5))},${f(L(-20,py,.5)+14)} ${f(px-60)},${f(py+10)}`,'none',C.paper,6,'stroke-dasharray="4 18"')+G(px,py,1,0,plane(.95,-10))}
 w+=[0,1,2].map(i=>{const x=((t*70+i*70)%900)-450,y=-130-i*24+Math.sin(t*2+i)*14,z=11+11*Math.sin(t*8+i*2);return P(`M${f(x-20)},${f(y-z)}Q${f(x-7)},${f(y-5)} ${f(x)},${f(y+4)}Q${f(x+7)},${f(y-5)} ${f(x+20)},${f(y-z)}`,'none',C.green,5,`opacity="${1-c1}"`)}).join('');
 // кейіпкер, чемодан
 const gx=L(L(-440,-60,ph(v,.9,2.3)),-128,c2),sc=c1>0?sp(v,2.9):0;w+=walker(gx,240,.74,C.lilacD,C.peachD,1,mv,t)+(sc>0?G(gx-74,240,.8*sc*(1-ph(v,5.2,5.6)),mv?Math.sin(t*10)*3:0,P('M-14,-86V-118H14V-86','none',C.green,7)+RR(-34,-88,68,82,12,C.peach)+P('M-14,-84V-12M14,-84V-12','none',C.peachD,6)+O(-20,-3,7,C.green)+O(20,-3,7,C.green)):'');
 if(fin>0)w+=G(-10,-90,sp(v,5.7,9,90),Math.sin(t*2)*6,hrtS(26,C.peachD));
 g+=G(CX,850,1,0,S(RR(-W-28,-H-28,2*W+56,2*H+56,24,C.paper))+clip(rp(-W,-H,2*W,2*H,8),w));
 // терезе жақтаулары ашылады
 [-1,1].forEach(z=>{const k=L(1,.13,cl(op,0,1.04));g+=G(CX+z*W,850,1,0,`<g transform="scale(${(z*k).toFixed(3)} 1) skewY(${f(-(1-k)*9)})">`+RR(-W,-H,W,2*H,6,'#E4EFEA','opacity="'+(.5).toFixed(2)+'"')+RR(-W+9,-H+9,W-18,2*H-18,6,'none',`stroke="${C.paper}" stroke-width="20"`)+P(`M${-W},0H0`,'none',C.paper,14)+'</g>')});
 const s=Math.sin(t*1.6)*(10+30*cl(op))+12*cl(op);
 [-1,1].forEach(z=>{g+=G(CX,850,1,0,`<g transform="scale(${z} 1)">`+P(`M${W+84},-316H${W-46}C${f(W-40+s*.3)},-120 ${f(W-6+s*.9)},60 ${f(W-16+s*1.5)},292Q${W+36},${f(306+s*.3)} ${W+90},292Z`,C.peach)+P(`M${W},-316C${W+4},-120 ${f(W+30+s*.8)},60 ${f(W+22+s*1.2)},296M${W+46},-316C${W+46},-120 ${f(W+58+s*.4)},60 ${f(W+54+s*.6)},297`,'none',C.peachD,5,'opacity=".4"')+'</g>')});
 g+=G(CX,850,1,0,RR(-W-104,-330,2*W+208,18,9,C.green)+O(-W-106,-321,16,C.green)+O(W+106,-321,16,C.green));
 // терезе алды: су, кітап, дәптер
 g+=RR(-20,1186,1120,26,0,C.paper)+RR(-20,1212,1120,300,0,'#C9D6BD');
 const wt=ph(v,.7,1.8);g+=G(170,1186,1.02,0,clip('M-44,-128H44L34,0H-34Z',RR(-50,-128,100,130,0,'#EAF2EF','opacity=".85"')+P(`M-50,${f(-104*wt+Math.sin(t*5)*3)}Q0,${f(-104*wt-Math.sin(t*5)*4)} 50,${f(-104*wt+Math.sin(t*5)*2)}V4H-50Z`,'#A9CDD3'))+P('M-44,-128L-34,0H34L44,-128','none',C.paper,7)+P('M-26,-96L-20,-30','none',C.paper,6,'opacity=".8"'));
 {const j=sp(v,.1,13,120)*(1-ph(v,2.1,2.6)),tl=-58*ph(v,.45,.8)*(1-ph(v,1.8,2.1));if(j>.02){if(tl<-50)g+=P(`M178,1010V${f(1186-104*wt)}`,'none','#A9CDD3',10);g+=G(262,1000,j,tl,S(P('M-46,-76L-66,-88L-60,-60C-74,-10 -70,60 -52,78H52C70,60 74,-10 46,-76Z',C.lilacD))+P('M50,-52C104,-60 104,40 56,40','none',C.lilacD,13)+P('M-62,10Q0,36 62,10','none',C.lilacL,7))}}
 g+=G(320,1186,1,0,RR(-92,-30,184,30,6,C.lilacD)+RR(-82,-24,170,18,3,C.paper)+RR(-84,-58,168,28,6,C.peachD)+RR(-74,-52,154,16,3,C.paper));
 const nb=sp(v,.2,12,110);g+=G(792,1194,nb*.98,3,S(RR(-128,-206,256,206,16,C.lilacD))+RR(-112,-194,232,182,10,C.paper)+[0,1,2,3,4,5].map(i=>RR(-94+i*36,-214,10,26,5,C.green)).join('')+['Серуендеу','Саяхаттау','Жақындарым'].map((x,i)=>{const p=seg(v,[1.5,3,4.7][i],[1.9,3.4,5.1][i]);return RR(-96,-166+i*52,30,30,7,p>0?C.sageL:C.paper,`stroke="${C.sage}" stroke-width="4"`)+draw(`M-89,${-150+i*52}l8,8l16,-18`,C.peachD,6,p)+T(-54,-142+i*52,x,26,C.ink,'start','Onest',600)}).join(''));
 return g+wind(t,seg(v,.8,1.6),640,1120,6,5)}

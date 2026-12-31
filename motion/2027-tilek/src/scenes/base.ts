// Ортақ: толық экрандық көріністер. Координаттар 1080×1920, орта x=505. v — көріністің шартты уақыты 0..7, t — секунд
import {C,G,P,O,E,RR,L,cl,io,seg,f,pi,lin,poly,hex,rnd,polar,clip,steam,flower,heartP,leafD,gal,guy,headG,headM,fig,SK} from '../kit';
import {spring} from 'remotion';
export const ph=(v,a,b)=>io(seg(v,a,b));
export const sp=(v,a,d=12,k=130)=>v<=a?0:spring({frame:(v-a)*30,fps:30,config:{damping:d,stiffness:k,mass:.8}});
export const S=c=>`<g filter="url(#soft)">${c}</g>`;
export const bgF=c=>RR(0,0,1080,1920,0,c);
export const CX=505;
export const teaBowl=(tea=1)=>E(0,64,92,13,C.green,'opacity=".16"')+E(0,59,78,13,C.lilacD)+E(0,56,62,9,C.lilacL)+P('M-62,-6H62C60,34 34,54 22,56H-22C-34,54 -60,34 -62,-6Z',C.peach)+P('M-50,18q12,-14 25,0t25,0t25,0t25,0','none',C.paper,6)+E(0,-6,62,13,C.peachL)+E(0,-5,53*tea,9*tea,'#B9764B');
export const teapot=()=>P('M66,-14C104,-26 96,-60 122,-66','none',C.green2,17)+P('M-68,-12C-118,-24 -112,38 -62,28','none',C.green2,12)+P('M-70,-24C-84,30 -50,52 0,52S84,30 70,-24C50,-54 -50,-54 -70,-24Z',C.green2)+RR(-34,-54,68,14,7,C.green)+O(0,-62,10,C.peachD)+G(0,4,.42,0,flower(76,C.peach,C.peachD));
// шәйнек еңкейіп, кесеге шай құяды. pr 0..1
export const pour=(x,y,s,pr,by,t)=>{const r=30*pr,a=r*pi/180,sx=x+s*(122*Math.cos(a)+66*Math.sin(a)),sy=y+s*(122*Math.sin(a)-66*Math.cos(a));return (pr>.8?P(`M${f(sx)},${f(sy)}q${f(5+Math.sin(t*9)*2)},${f((by-sy)*.3)} ${f(6)},${f(by-sy)}`,'none','#B9764B',8*seg(pr,.8,1)):'')+G(x,y,s,r,S(teapot()))};
export const bowlB=()=>E(0,50,112,12,C.green,'opacity=".14"')+[[-48,-22],[0,-26],[46,-20],[-24,-50],[24,-52]].map((p,i)=>G(p[0],p[1],1,i*17-30,E(0,0,30,22,'#D9995F')+E(-6,-7,15,7,'#EDBE8B'))).join('')+P('M-96,-10H96C92,34 52,46 30,48H-30C-52,46 -92,34 -96,-10Z',C.lilacD)+P('M-80,12Q0,32 80,12','none',C.lilacL,6);
export const loafP=(w,h)=>polar(a=>{const s=Math.sin(a),c=Math.cos(a),n=2.6,q=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n);return[q*w,q*(s<0?h:h*.42)]});
export const grainP=r=>polar(a=>{const s=Math.sin(a);return[r*.6*(1-.28*Math.max(0,-s)),r]});
export const tree=(x,y,s,t,i=0)=>G(x,y,s,Math.sin(t*1.2+i)*1.6,E(0,2,40,9,C.green,'opacity=".16"')+RR(-5,-34,10,36,3,'#A9775A')+P('M0,-128C40,-92 42,-30 0,-28S-40,-92 0,-128Z',i%2?C.sageD:C.green3)+P('M0,-104V-40','none',C.sageL,3,'opacity=".5"'));
export const walker=(x,y,s,cl_,sc,m,mv,t,o=1)=>{const w=mv?Math.sin(t*10):0;return G(x,y-Math.abs(w)*8*s,s,w*2.5,fig(cl_,headG(sc,m)),o)};
export const wind=(t,o,y0,y1,n=8,sd=0)=>{let s='';if(o>0)for(let k=0;k<n;k++){const p=(t*(.16+.05*rnd(k+3))+rnd(k*5+sd))%1,x=L(-40,1100,p),y=L(y0,y1,rnd(k*3+sd))+Math.sin(p*9+k)*46;s+=G(x,y,1,t*110+k*60,P(leafD(30+rnd(k)*12,10),[C.peachD,C.sageD,C.paper,C.lilacD][k%4]),o*Math.sin(p*pi))}return s};
export const hrtS=(R,c)=>P(lin(heartP(R)),c);
export const rays=(x,y,r0,r1,t,o,c=C.paper)=>o<=0?'':`<g opacity="${o.toFixed(2)}">`+[...Array(12)].map((_,i)=>{const a=i/12*2*pi+t*.12,k=1+.12*Math.sin(t*2+i*2);return P(`M${f(x+Math.cos(a)*r0)},${f(y+Math.sin(a)*r0)}L${f(x+Math.cos(a)*r1*k)},${f(y+Math.sin(a)*r1*k)}`,'none',c,9)}).join('')+'</g>';
export const rain=(t,o,x0,x1,y0,y1,n,c,sl=.12)=>{if(o<=0)return'';let s='';for(let i=0;i<n;i++){const p=(t*(1.05+.3*rnd(i))+rnd(i*3))%1,x=L(x0,x1,rnd(i+7)),l=26+14*rnd(i);s+=P(`M${f(x-p*(y1-y0)*sl)},${f(L(y0,y1,p))}l${f(-l*sl)},${f(l)}`,'none',c,4.5,`opacity="${(o*(.45+.4*rnd(i+2))).toFixed(2)}"`)}return s};

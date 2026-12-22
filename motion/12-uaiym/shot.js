// node shot.js <outdir> [safe]  — раскадровка кадрлары
const {chromium}=require('playwright'),{SC,INTRO,OUTRO}=require('./data.js'),fs=require('fs');
(async()=>{const o=process.argv[2];fs.mkdirSync(o,{recursive:true});const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>Promise.all(['700 50px Lora','italic 600 50px Lora','500 40px Lora','600 30px Onest'].map(f=>document.fonts.load(f,'Аә'))));
if(process.argv[3])await p.evaluate(()=>{window.SAFE=1});
const J=[['cover','c',0]];[.95,2.15,3.25,3.6].forEach((t,i)=>J.push([0,'abcd'[i],t]));SC.forEach((s,i)=>[s.tB-.05,s.tB+.85,s.tE-.02,s.tE+({grain:.25,ring:.22,ripple:.2,lens:.2,arch:.25,star:.17,up:.28,leaf:.25,split:.25}[s.tr]||.28)].forEach((t,j)=>J.push([i+1,'abcd'[j],t])));[.95,2.9,3.65,6.8].forEach((t,i)=>J.push([13,'abcd'[i],t]));
for(const[k,l,t]of J){await p.evaluate(([k,t])=>frame(k,t),[k,t]);const r=await p.evaluate(()=>{const c=document.querySelector('.col'),v=document.querySelector('.q'),x=document.querySelector('.card');return c?[c.getBoundingClientRect().bottom|0,v.getBoundingClientRect().bottom|0,v.getBoundingClientRect().right|0,x.scrollWidth>x.clientWidth]:0});if(l=='c'&&r)console.log(k,'төменгі',r[0],'сұрақ',r[1]);
await p.screenshot({path:`${o}/${String(k).padStart(2,'0')}${l}.png`})}
await b.close();let T=INTRO+OUTRO+SC.reduce((a,s)=>a+s.dur,0);console.log('ұзақтығы',T,SC.map(s=>s.dur).join(' '))})();

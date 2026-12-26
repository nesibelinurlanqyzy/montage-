// node shot.js <outdir> <w> <n> [safe]
const {chromium}=require('playwright'),{SC,INTRO,OUTRO}=require('./data.js'),fs=require('fs');
(async()=>{const[,,o,w,n,safe]=process.argv;fs.mkdirSync(o,{recursive:true});const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>Promise.all(['700 50px Lora','italic 600 50px Lora','500 40px Lora','600 30px Onest'].map(f=>document.fonts.load(f,'Аә'))));await p.waitForTimeout(300);
if(safe)await p.evaluate(()=>{window.SAFE=1});
const J=[['cover','c',0]],MID=[.3,.42,.44,.11,-.1];[.7,1.9,4,INTRO-.27].forEach((t,j)=>J.push([0,'abcd'[j],t]));
SC.forEach((s,i)=>{[i==0?2.1:i==4?1.7:s.tB-.4,s.tB-.4+s.bl*MID[i],s.tE-.05,s.tE+.27].forEach((t,j)=>J.push([i+1,'abcd'[j],t]))});
[.4,1.9,4.2,OUTRO-.1].forEach((t,j)=>J.push([SC.length+1,'abcd'[j],t]));
for(let i=+w;i<J.length;i+=+n){const[k,l,t]=J[i];try{await p.evaluate(([k,t])=>frame(k,t),[k,t])}catch(e){console.log('ERR',k,l,e.message.slice(0,300));continue}
if(l=='c')console.log(k,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.q,.card,.tip,.ti,.pill')].map(e=>{const r=e.getBoundingClientRect();return[r.top|0,r.bottom|0]}))));
await p.screenshot({path:`${o}/${String(k).padStart(2,'0')}${l}.jpg`,type:'jpeg',quality:90})}
await b.close()})();

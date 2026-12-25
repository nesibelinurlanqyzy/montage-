// node shot.js <outdir> <w> <n> [safe]
const {chromium}=require('playwright'),{SC}=require('./data.js'),fs=require('fs');
(async()=>{const[,,o,w,n,safe]=process.argv;fs.mkdirSync(o,{recursive:true});const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>Promise.all(['700 50px Lora','italic 600 50px Lora','500 40px Lora','600 30px Onest'].map(f=>document.fonts.load(f,'Аә'))));await p.waitForTimeout(300);
if(safe)await p.evaluate(()=>{window.SAFE=1});
const J=[['cover','c',0]];SC.forEach((s,k)=>{const T=s.type=='intro'?[.6,2.2,3.95,4.78]:s.type=='goal'?[s.tB-.35,s.tB-.4+s.bl*.42,s.tE-.03||s.dur-.05,s.tl?s.tE+s.tl*.5:s.dur-.02]:s.type=='pause'?[.55,1.15,4.6,s.tE+.33]:s.type=='ayah'?[.8,2.2,6.2,s.tE+.33]:[3.1,4.4,7.6,s.dur-.1];T.forEach((t,j)=>J.push([k,'abcd'[j],t]))});
for(let i=+w;i<J.length;i+=+n){const[k,l,t]=J[i];try{await p.evaluate(([k,t])=>frame(k,t),[k,t])}catch(e){console.log('ERR',k,l,e.message.slice(0,200));continue}
if(l=='c'){const r=await p.evaluate(()=>{const c=[...document.querySelectorAll('.goal,.card,.ti,.pill')].map(e=>{const r=e.getBoundingClientRect();return[r.top|0,r.bottom|0]});return c});console.log(k,JSON.stringify(r))}
await p.screenshot({path:`${o}/${String(k).padStart(2,'0')}${l}.jpg`,type:'jpeg',quality:90})}
await b.close()})();

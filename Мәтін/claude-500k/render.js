// node render.js frames "t1,t2" outdir | node render.js video  (jpeg stream -> stdout)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{
 const [,,mode,arg,out]=process.argv; const data=JSON.parse(fs.readFileSync(path.join(__dirname,'data.json'),'utf8'));
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('pageerror',e=>process.stderr.write('ERR '+e+'\n'));
 await p.goto('file://'+path.join(__dirname,'page.html'));
 await p.evaluate(async()=>{await document.fonts.load('700 50px R','әғқңөұүһі₸');await document.fonts.load('700 50px H','әғқң');await document.fonts.ready;});
 await p.evaluate(d=>{d.speaking=t=>d.segs.some(([a,b])=>t>=a&&t<=b);window.setup(d)},data);
 await p.waitForTimeout(400);
 if(mode==='frames'){ let i=0; for(const t of arg.split(',').map(Number)){ await p.evaluate(t=>window.draw(t),t);
   await p.screenshot({path:path.join(out,`f${String(i++).padStart(2,'0')}.jpg`),type:'jpeg',quality:90}); } }
 else { const n=Math.ceil(data.dur*data.fps);
   for(let i=0;i<n;i++){ await p.evaluate(t=>window.draw(t),i/data.fps); const buf=await p.screenshot({type:'jpeg',quality:94});
     if(!process.stdout.write(buf)) await new Promise(r=>process.stdout.once('drain',r));
     if(i%150===0) process.stderr.write(`кадр ${i}/${n}\n`); } }
 await b.close();
})();

// node render.js frames "t1,t2" outdir [debug]   |  node render.js video start end out.mp4
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const root=__dirname; const types={'.js':'text/javascript','.html':'text/html','.otf':'font/otf','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});});
(async()=>{
 await new Promise(r=>srv.listen(0,r)); const port=srv.address().port;
 const [,,mode,a,b,c]=process.argv;
 const br=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 const p=await br.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')process.stderr.write('[page] '+m.text()+'\n')}); p.on('pageerror',e=>process.stderr.write('[pageerror] '+e.message+'\n'));
 await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForFunction(()=>window.ready&&window.setup);
 await p.evaluate(async()=>{for(const w of [600,700,800,900]) await document.fonts.load(`${w} 40px Inter`,'Әғқңөұүһі₸Claude'); await document.fonts.ready;});
 const dbg = mode==='frames' && c==='debug';
 await p.evaluate(d=>window.setup({debug:d}),dbg);
 if(mode==='frames'){ const ts=a.split(',').map(Number); fs.mkdirSync(b,{recursive:true});
   for(const t of ts){ const t0=Date.now(); await p.evaluate(t=>window.draw(t),t); if(process.env.DBG) console.log(JSON.stringify(await p.evaluate(()=>window.dbgInfo()))); await p.screenshot({path:path.join(b,`t${t.toFixed(2).padStart(6,'0')}.jpg`),type:'jpeg',quality:90}); process.stderr.write(`t=${t} ${Date.now()-t0}ms\n`);} }
 else { const fps=30, s=+a, e=+b; const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',c],{stdio:['pipe','inherit','inherit']});
   const T=Date.now();
   for(let i=s;i<e;i++){ await p.evaluate(t=>window.draw(t),i/fps); const buf=await p.screenshot({type:'jpeg',quality:94});
     if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
     if((i-s)%30===0) process.stderr.write(`[${s}-${e}] кадр ${i} ${((Date.now()-T)/(i-s+1)).toFixed(0)}ms/f\n`); }
   ff.stdin.end(); await new Promise(r=>ff.on('close',r)); }
 await br.close(); srv.close();
})();

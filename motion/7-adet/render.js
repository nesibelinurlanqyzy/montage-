// node render.js <outdir> <worker> <n>  — n бөліктің бірін рендерлейді
const {chromium}=require('playwright'),{SC,INTRO,OUTRO}=require('./data.js'),{spawn}=require('child_process');
const[,,o,w,n]=process.argv,D=[INTRO,...SC.map(s=>s.dur),OUTRO],FPS=30,tot=Math.round(D.reduce((a,b)=>a+b,0)*FPS);
const at=f=>{let t=f/FPS;for(let k=0;k<D.length;k++){if(t<D[k]-1e-6||k==D.length-1)return[k,Math.max(0,t)];t-=D[k]}};
(async()=>{const a=Math.round(tot*w/n),z=Math.round(tot*(+w+1)/n),b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>Promise.all(['700 50px Lora','italic 600 50px Lora','500 40px Lora','600 30px Onest'].map(f=>document.fonts.load(f,'Аә'))));
await p.evaluate(async()=>{const i=new Image();i.src='grain.png';await i.decode();frame(1,1)});await p.screenshot();
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-threads','1','-preset','fast','-crf','15','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',`${o}/s${String(w).padStart(2,'0')}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let f=a;f<z;f++){const[k,t]=at(f);await p.evaluate(([k,t])=>frame(k,t),[k,t]);const s=await p.screenshot({type:'jpeg',quality:96});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r));if((f-a)%100==0)console.log(w,f-a,z-a)}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log(w,'done')})();

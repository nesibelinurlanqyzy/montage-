// node render.mjs <outDir> <from> <to> <step> <samples> <scale> — PNG/JPG frames (resumable, parallel-safe)
import {bundle} from '@remotion/bundler';import {selectComposition,openBrowser,renderStill,renderFrames} from '@remotion/renderer';import fs from 'fs';import path from 'path';
const [out='out/frames',from=0,to=900,step=1,samples=10,scale=1,list]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const serveUrl=process.env.BUNDLE||await bundle({entryPoint:path.resolve('src/Video.jsx'),publicDir:path.resolve('public')});if(from==='bundle'){console.log(serveUrl);process.exit(0);}
const chromiumOptions={gl:'swangle',enableMultiProcessOnLinux:true};const browserExecutable='/opt/pw-browsers/chromium_headless_shell';
const exe=fs.existsSync(browserExecutable)?browserExecutable:undefined;const browser=await openBrowser('chrome',{browserExecutable:exe||process.env.CHROME,chromiumOptions});
const inputProps={samples:+samples};const composition=await selectComposition({serveUrl,id:'ClaudeCourse',inputProps,puppeteerInstance:browser});composition.width=Math.round(1080*scale/2)*2;composition.height=Math.round(1920*scale/2)*2;
const fr=list?list.split(',').map(Number):[];
if(!list){ // sequence mode: 30-frame chunks, one persistent page, skips chunks that already exist
 const st=+step;for(let a=+from;a<+to;a+=30*st){const b=Math.min(a+30*st,+to)-1;const done=`${out}/.done_${a}`;if(fs.existsSync(done))continue;const s=Date.now();const tmp=`${out}/tmp_${a}`;fs.mkdirSync(tmp,{recursive:true});
  await renderFrames({serveUrl,composition,inputProps,frameRange:[a,b],everyNthFrame:st,outputDir:tmp,imageFormat:'jpeg',jpegQuality:97,concurrency:1,puppeteerInstance:browser,chromiumOptions,timeoutInMilliseconds:900000,muted:true,onStart:()=>{},onFrameUpdate:()=>{}});
  const L=fs.readdirSync(tmp).filter(x=>x.endsWith('.jpeg')).sort((x,y)=>parseInt(x.match(/(\d+)\.jpeg/)[1])-parseInt(y.match(/(\d+)\.jpeg/)[1]));L.forEach((n,i)=>fs.renameSync(`${tmp}/${n}`,`${out}/${String(a+i*st).padStart(4,'0')}.jpg`));fs.rmSync(tmp,{recursive:true});fs.writeFileSync(done,'');console.log(`chunk ${a}-${b}: ${L.length} frames ${((Date.now()-s)/1000).toFixed(0)}s`);}}
for(const f of fr){const o=`${out}/${String(f).padStart(4,'0')}.jpg`;if(fs.existsSync(o)&&!process.env.FORCE)continue;const s=Date.now();await renderStill({serveUrl,composition,inputProps,frame:f,output:o+'.tmp.jpg',imageFormat:'jpeg',jpegQuality:97,puppeteerInstance:browser,chromiumOptions,timeoutInMilliseconds:900000,overwrite:true,onBrowserLog:l=>{if(l.type==='error'||(l.type==='warning'&&/THREE/.test(l.text)))console.log(l.type,l.text.slice(0,600));}});fs.renameSync(o+'.tmp.jpg',o);console.log(f,((Date.now()-s)/1000).toFixed(1)+'s');}
await browser.close({silent:true});process.exit(0);

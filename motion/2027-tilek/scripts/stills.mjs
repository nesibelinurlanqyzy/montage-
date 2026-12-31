// node scripts/stills.mjs <out> <safe 0|1> <аты=секунд> ...   (аты cover=0 → мұқаба)
import {bundle} from '@remotion/bundler';import {openBrowser,renderStill,selectComposition} from '@remotion/renderer';import path from 'path';import fs from 'fs';
const [out,safe,...jobs]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index.tsx')});
const browserExecutable='/opt/pw-browsers/chromium_headless_shell';
const br=await openBrowser('chrome',{browserExecutable});const inputProps={safe:safe==='1'};
const V=await selectComposition({serveUrl,id:'Tilek',inputProps,puppeteerInstance:br,browserExecutable}),K=await selectComposition({serveUrl,id:'Cover',puppeteerInstance:br,browserExecutable});
const q=[...jobs];await Promise.all([0,1,2,3].map(async()=>{while(q.length){const [n,s]=q.shift().split('=');await renderStill({serveUrl,composition:n==='cover'?K:V,frame:n==='cover'?0:Math.round(+s*30),output:`${out}/${n}.${process.env.PNG?'png':'jpg'}`,imageFormat:process.env.PNG?'png':'jpeg',...(process.env.PNG?{}:{jpegQuality:88}),inputProps,puppeteerInstance:br,browserExecutable,onBrowserLog:l=>l.type==='error'&&console.log(n,l.text)})}}));
await br.close({silent:true});

// Бір рет bundle жасап, бірнеше кадрды PNG ретінде шығарады.
// node tools/stills.mjs out/sb 12.5 30.1 ...   (секундпен)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [outDir, ...secs] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id: 'Safiya', browserExecutable: '/opt/pw-browsers/chromium'});
let i = 0;
for (const s of secs) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(parseFloat(s) * 30));
  await renderStill({composition: comp, serveUrl, output: `${outDir}/${String(i++).padStart(2, '0')}.png`, frame, browserExecutable: '/opt/pw-browsers/chromium'});
}
console.log('ok', i);

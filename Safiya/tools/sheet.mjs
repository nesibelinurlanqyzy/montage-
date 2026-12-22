// node tools/sheet.mjs outDir compId sec1 sec2 ...  — кадрларды 4 бетте қатар шығарады
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs'; import path from 'path';
const [outDir, id, ...secs] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const scale = parseFloat(process.env.SCALE || '0.4');
const q = secs.map((s, i) => [i, s]);
await Promise.all(Array.from({length: 4}).map(async () => {
  const b = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium'});
  const comp = await selectComposition({serveUrl, id, puppeteerInstance: b});
  while (q.length) { const [i, s] = q.shift();
    await renderStill({composition: comp, serveUrl, output: `${outDir}/${String(i).padStart(3, '0')}.png`, frame: Math.min(comp.durationInFrames - 1, Math.round(s * 30)), puppeteerInstance: b, scale}); }
  await b.close({silent: true});
}));

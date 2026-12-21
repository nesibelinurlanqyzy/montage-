// Берілген кадрларды бір браузерде, бірінен соң бірі PNG етіп шығарады.
// node tools/frames.mjs outDir frames.json
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
const [outDir, list] = process.argv.slice(2);
const frames = JSON.parse(fs.readFileSync(list, 'utf8'));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium'});
const comp = await selectComposition({serveUrl, id: 'Safiya', puppeteerInstance: browser});
for (const f of frames) {
  await renderStill({composition: comp, serveUrl, output: `${outDir}/${String(f).padStart(5, '0')}.png`, frame: f, puppeteerInstance: browser});
}
await browser.close({silent: true});
console.log('ok', frames.length);

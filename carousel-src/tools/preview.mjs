// node tools/preview.mjs 1:0,30,105 2:60 [--notext]
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition, openBrowser} from '@remotion/renderer'; import fs from 'fs'; import path from 'path';
const exe = '/opt/pw-browsers/chromium', chromiumOptions = {gl: 'swangle'}, out = process.env.OUT || '/tmp/prev';
fs.mkdirSync(out, {recursive: true});
const args = process.argv.slice(2), notext = args.includes('--notext');
const serveUrl = await bundle({entryPoint: path.resolve('src/index.jsx')});
await Promise.all(args.filter((a) => a.includes(':')).map(async (a) => {
  const [n, fr] = a.split(':'), inputProps = {n: +n, notext};
  const br = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions, chromeMode: 'chrome-for-testing'});
  const composition = await selectComposition({serveUrl, id: `slide-${n}`, inputProps, puppeteerInstance: br, chromeMode: 'chrome-for-testing'});
  for (const f of fr.split(',')) { const s = Date.now(); await renderStill({composition, serveUrl, frame: +f, output: `${out}/s${n}_${f.padStart(3, '0')}.png`, inputProps, puppeteerInstance: br, chromiumOptions, timeoutInMilliseconds: 240000, chromeMode: 'chrome-for-testing', onBrowserLog: (l) => l.type === 'error' && !/404/.test(l.text) && console.log(n, f, l.text.slice(0, 600))}); console.log(n, f, Date.now() - s, 'ms'); }
  await br.close({silent: true});
}));
process.exit(0);

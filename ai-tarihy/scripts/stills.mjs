// Бір bundle → көп кадр (раскадровка превьюлері үшін)
// node scripts/stills.mjs out/dir 12.5,20,33 [--guides] [--clean]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [dir, list, ...flags] = process.argv.slice(2);
const inputProps = {guides: flags.includes('--guides'), clean: flags.includes('--clean')};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = {browserExecutable: '/opt/pw-browsers/chromium_headless_shell', chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition({serveUrl, id: 'Main', inputProps, ...opts});
for (const s of list.split(',')) {
  const frame = Math.round(parseFloat(s) * 30);
  const out = path.join(dir, `t${String(s).replace('.', '_')}.jpg`);
  await renderStill({serveUrl, composition, frame, output: out, imageFormat: 'jpeg', jpegQuality: 90, inputProps, ...opts});
  console.log('ok', s, out);
}

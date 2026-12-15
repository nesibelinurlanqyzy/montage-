import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {clean: true};
const opts = {browserExecutable: '/opt/pw-browsers/chromium_headless_shell', chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition({serveUrl, id: 'Main', inputProps, ...opts});
for (const s of ['2.0','6.5','67.5']) {
  await renderStill({serveUrl, composition, frame: Math.round(parseFloat(s)*30), output: `public/cover/bg${s.replace('.','_')}.jpg`, imageFormat: 'jpeg', jpegQuality: 95, scale: 2, inputProps, ...opts});
  console.log('ok', s);
}

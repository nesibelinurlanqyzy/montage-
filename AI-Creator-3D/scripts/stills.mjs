// Render preview stills (half size) for a list of frames:  node scripts/stills.mjs 0 60 120 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const frames = process.argv.slice(2).map(Number);
const outDir = process.env.OUT_DIR || 'out/stills';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = process.env.DEBUG ? {debug: process.env.DEBUG} : {};
const opts = {serveUrl, id: 'AICreator', inputProps, chromiumOptions: {gl: 'swangle'}, browserExecutable: process.env.CHROME_PATH || null};
const composition = await selectComposition(opts);
for (const f of frames) {
  await renderStill({...opts, composition, frame: f, output: `${outDir}/f${String(f).padStart(3, '0')}${process.env.DEBUG || ''}.png`, scale: 0.5, timeoutInMilliseconds: 120000});
  console.log('frame', f);
}

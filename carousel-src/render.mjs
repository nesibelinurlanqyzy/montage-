// node render.mjs 1 2 3  -> silent H.264 masters in $OUT, one process per slide keeps every core busy
import {bundle} from '@remotion/bundler'; import {renderMedia, selectComposition} from '@remotion/renderer'; import fs from 'fs'; import path from 'path';
const out = process.env.OUT, o = {browserExecutable: '/opt/pw-browsers/chromium', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 240000};
fs.mkdirSync(out, {recursive: true}); const serveUrl = await bundle({entryPoint: path.resolve('src/index.jsx')});
for (const n of process.argv.slice(2)) { const s = Date.now(), inputProps = {n: +n, notext: false}, composition = await selectComposition({serveUrl, id: `slide-${n}`, inputProps, ...o});
  await renderMedia({composition, serveUrl, inputProps, codec: 'h264', crf: 14, x264Preset: 'slow', pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 98, muted: true, concurrency: +(process.env.CONC || 2), outputLocation: `${out}/${n}.mp4`, ...o}); console.log('slide', n, composition.durationInFrames, 'frames', ((Date.now() - s) / 1000).toFixed(0), 's'); }
process.exit(0);

// node tools/stills.mjs <outDir> <scale> <blur> t1 t2 …  — берілген секундтардың кадрлары
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer"; import path from "path";
const [dir, scale, blur, ...ts] = process.argv.slice(2);
const browserExecutable = process.env.CHROME; const chromiumOptions = { gl: "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const inputProps = { blur: +blur, cover: !!process.env.COVER }, composition = await selectComposition({ serveUrl, id: "AENewYear", inputProps, browserExecutable, chromiumOptions });
const q = [...ts];
await Promise.all([0, 1, 2].map(async () => { const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromiumOptions });
  while (q.length) { const t = +q.shift(), s = Date.now(); await renderStill({ serveUrl, composition, inputProps, frame: Math.min(749, Math.round(t * 30)), output: `${dir}/${t.toFixed(2).padStart(5, "0")}.png`, scale: +scale, puppeteerInstance, chromiumOptions, timeoutInMilliseconds: 240000, onBrowserLog: (l) => l.type === "error" && console.log(l.text.slice(0, 600)) }); console.log(t, ((Date.now() - s) / 1000).toFixed(1) + "s"); }
  await puppeteerInstance.close({ silent: true }); }));

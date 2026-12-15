// usage: node render.js stills <outdir> <dsf> t1 t2 ...   |  node render.js video <out.mp4> <dsf> <fps> <t0> <t1> [quality]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  const [mode, out, dsfS, ...rest] = process.argv.slice(2); const dsf = parseFloat(dsfS);
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: dsf });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('[page]', m.text()); });
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  if (process.env.SAFE) await page.addInitScript(() => { window.__safe = true; });
  if (process.env.NOOV) await page.addInitScript(() => { window.__noov = true; });
  await page.goto(`http://localhost:${port}/index.html`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  let t0 = Date.now(); await page.evaluate(() => window.__prepare()); console.error('prepare', (Date.now() - t0) / 1000, 's');
  const el = await page.$('#wrap');
  if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const ts of rest) { const t = parseFloat(ts); t0 = Date.now(); await page.evaluate(t => window.__render(t), t);
      await el.screenshot({ path: path.join(out, `t${t.toFixed(2).padStart(6, '0')}.png`) }); console.error('frame', t, (Date.now() - t0) / 1000, 's'); }
  } else if (mode === 'frames') {
    // node render.js frames <dir> <dsf> <fps> <nTotal> <k> <K>  -> renders frames n%K==k, skipping existing
    const fps = parseFloat(rest[0]), nT = parseInt(rest[1]), k = parseInt(rest[2]), K = parseInt(rest[3]); fs.mkdirSync(out, { recursive: true });
    let done = 0; const st = Date.now();
    for (let n = k; n < nT; n += K) {
      const f = path.join(out, `f${String(n).padStart(5, '0')}.jpg`); if (fs.existsSync(f)) continue;
      await page.evaluate(t => window.__render(t), n / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: 1080, height: 1920 }, timeout: 600000 });
      const tmpf = f + '.' + process.pid + '.tmp'; fs.writeFileSync(tmpf, buf); fs.renameSync(tmpf, f); done++;
      if (done % 20 === 0) console.error(`k${k} n=${n} ${((Date.now() - st) / 1000 / done).toFixed(2)}s/f`);
    }
    console.error('KDONE', k);
  } else {
    const fps = parseFloat(rest[0]), ta = parseFloat(rest[1]), tb = parseFloat(rest[2]), q = parseInt(rest[3] || '92');
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', process.env.CRF || '14', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n0 = Math.round(ta * fps), n1 = Math.round(tb * fps); const st = Date.now();
    for (let n = n0; n < n1; n++) {
      await page.evaluate(t => window.__render(t), n / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: q, clip: { x: 0, y: 0, width: 1080, height: 1920 }, timeout: 300000, animations: 'disabled', caret: 'initial' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((n - n0) % 30 === 0) console.error(`frame ${n}/${n1} ${((Date.now() - st) / 1000 / (n - n0 + 1)).toFixed(2)}s/f`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });

// Кадры:  node render.js stills <папка> <t1> <t2> ...
// Видео:  node render.js video <out.mp4> <первый_кадр> <последний_кадр>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json' };
(async () => {
  const [mode, out, ...rest] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  // файлы проекта отдаются прямо с диска (без веб-сервера)
  await p.route('http://local.app/**', r => { const f = path.join(__dirname, decodeURIComponent(new URL(r.request().url()).pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404 }); r.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  p.on('console', m => { if (m.type() === 'error') console.error('PAGE', m.text()); });
  p.on('pageerror', e => console.error('PAGEERR', e.message));
  await p.goto('http://local.app/index.html' + (process.env.SAFE ? '?safe' : ''));
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const t of rest) {
      await p.evaluate(t => window.renderAt(t), parseFloat(t));
      await p.screenshot({ path: `${out}/t${String(parseFloat(t).toFixed(2)).padStart(5, '0')}.png` });
    }
  } else {
    const fps = 30, s = parseInt(rest[0]), e = parseInt(rest[1]);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = s; f < e; f++) {
      await p.evaluate(t => window.renderAt(t), f / fps);
      const buf = await p.screenshot({ type: 'jpeg', quality: 97 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - s) % 60 === 0) console.log(out, f, ((Date.now() - t0) / (f - s + 1)).toFixed(0) + 'ms/frame');
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();

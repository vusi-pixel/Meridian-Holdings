// One clean picture from a film: node film/photo.mjs <film> <width> <height> <samples> <seconds> <out.webp> [<seconds> <out.webp> ...]
import pp from 'puppeteer-core';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
const chrome = process.env.CHROME ?? { win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ?? '/usr/bin/google-chrome';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), [film, w, h, samples, ...shots] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const srv = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', types[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const br = await pp.launch({ executablePath: chrome, headless: true, protocolTimeout: 600000, args: [...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
try {
  const p = await br.newPage(); p.on('pageerror', e => console.log(e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/film/index.html?film=${film}&w=${w}&h=${h}&flip=0&corners=0`); await p.waitForFunction('window.ready', { timeout: 60000 });
  for (let i = 0; i < shots.length; i += 2) {
    const u = await p.evaluate((t, s) => window.still(t, s), +shots[i], +samples), img = sharp(Buffer.from(u.split(',')[1], 'base64')).removeAlpha();
    await (shots[i + 1].endsWith('.webp') ? img.webp({ quality: 86, smartSubsample: true }) : img).toFile(shots[i + 1]); console.log(shots[i + 1], shots[i] + 's', (fs.statSync(shots[i + 1]).size >> 10) + ' KB');
  }
} finally { await br.close(); srv.close(); }

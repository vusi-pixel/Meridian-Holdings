// Looks:  node film/render.mjs sheet <film> <width> <height> <samples> <columns> <out.jpg> <seconds,seconds,...> [picture width]
// Videos: node film/render.mjs movie <film> <width> <height> <samples> <out, without .mp4> [first-last frame]   (make.mjs calls this; FPS=30 for 30 a second)
import pp from 'puppeteer-core';
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
const chrome = process.env.CHROME ?? { win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ?? '/usr/bin/google-chrome';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [mode, film, W, H, S, ...rest] = process.argv.slice(2), w = +W, h = +H, samples = +S;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
let onFrame;
const srv = http.createServer((req, res) => {
  if (req.method === 'POST') { const c = []; req.on('data', d => c.push(d)); req.on('end', async () => { try { await onFrame(Buffer.concat(c)); res.end('ok'); } catch (e) { res.statusCode = 500; res.end(String(e)); } }); return; }
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', types[path.extname(f)] ?? 'application/octet-stream'); res.setHeader('cache-control', 'no-store'); fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const br = await pp.launch({ executablePath: chrome, headless: true, protocolTimeout: 3600000, args: [...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
const done = async code => { await br.close().catch(() => {}); srv.close(); process.exit(code); };
try {
  const p = await br.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => (m.type() === 'error' || m.type() === 'warn') && errs.push(m.text().slice(0, 900)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/film/index.html?film=${film}&w=${w}&h=${h}&flip=${mode === "movie" ? 1 : 0}&corners=${process.env.CORNERS ?? 1}`);
  await p.waitForFunction('window.ready', { timeout: 30000 }).catch(() => {});
  if (errs.length) console.log([...new Set(errs)].slice(0, 6).join('\n'));
  if (!(await p.evaluate('!!window.ready'))) await done(1);
  if (mode === 'sheet') {
    const [cols, out, list, tw = 640] = rest, ts = list.split(',').map(Number), n = +cols, cw = Math.min(w, +tw), ch = Math.round(cw * h / w), cells = [];
    const t0 = Date.now();
    for (const [i, t] of ts.entries()) {
      const u = await p.evaluate((t, s) => window.still(t, s), t, samples);
      const img = sharp(Buffer.from(u.split(',')[1], 'base64')).removeAlpha().resize(cw, ch);
      const tag = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="20"><rect width="64" height="20" fill="#000" opacity=".55"/><text x="5" y="15" font-family="Arial" font-size="13" fill="#fff">${t.toFixed(2)}s</text></svg>`);
      cells.push({ input: await img.composite([{ input: tag, left: 0, top: 0 }]).png().toBuffer(), left: (i % n) * (cw + 3), top: Math.floor(i / n) * (ch + 3) });
    }
    await sharp({ create: { width: n * (cw + 3) - 3, height: Math.ceil(ts.length / n) * (ch + 3) - 3, channels: 3, background: '#f0f' } }).composite(cells).jpeg({ quality: 90 }).toFile(out);
    console.log(out, ts.length, 'frames', ((Date.now() - t0) / ts.length).toFixed(0) + 'ms each');
  } else {
    const [base, only] = rest, fps = +(process.env.FPS ?? 60), dur = await p.evaluate('film.duration'), total = Math.round(dur * fps), [from, to] = only ? only.split('-').map(Number) : [0, total];
    const raw = ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(fps), '-i', '-'];
    const col = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart'];
    const conv = s => `${s}scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p`;
    const out = ['-vf', conv(''), '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-profile:v', 'high', '-x264-params', 'aq-mode=3:aq-strength=1.0:deblock=-1,-1', ...col, `${base}.mp4`];
    const ff = spawn(ffmpeg, [...raw, ...out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise(r => ff.on('close', r));
    // A frame that is black all over means the graphics chip dropped out: stop, so make.mjs renders the piece again. Only a film's first moments may be that dark
    const black = b => { for (let k = 0; k < b.length; k += 388) if (b[k] > 12 || b[k + 1] > 12 || b[k + 2] > 12) return false; return true; };
    let n = 0; const t0 = Date.now();
    onFrame = b => new Promise((res, rej) => { if (ff.exitCode !== null) return rej(new Error('encoder stopped')); if (from + n > 12 && black(b)) return rej(new Error('black frame ' + (from + n))); n++; if (n % 60 === 0) console.log(`${film} ${n}/${to - from} ${((Date.now() - t0) / n).toFixed(0)}ms per frame`); ff.stdin.write(b) ? res() : ff.stdin.once('drain', res); });
    await p.evaluate(o => window.run(o), { from, to, fps, samples });
    ff.stdin.end(); const code = await closed;
    console.log(`${base}.mp4`, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's', (fs.statSync(`${base}.mp4`).size / 1e6).toFixed(1) + 'MB', 'encoder exit', code);
  }
  if (errs.length) console.log('page messages:', [...new Set(errs)].slice(0, 6).join('\n'));
  await done(0);
} catch (e) { console.log('FAILED', e.message.slice(0, 600)); await done(1); }

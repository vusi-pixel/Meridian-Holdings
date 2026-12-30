// Prepares the real footage of Neon's film.   node film/footage-neon.mjs <folder with the clips> <cut|follow|all> [stretch,stretch]
// Every clip is NASA's own (images.nasa.gov, addresses and seconds in brand/source/README.md): <folder>/<name>/clip.mp4.
// "cut" writes each stretch as pictures into pieces/neon-real/<stretch>; "follow" finds what the film needs to know in them and writes where.json:
// where the flame stands in each picture, the circle the Earth's edge lies on, and one clean picture of the blue plume.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';

const here = path.dirname(path.dirname(fileURLToPath(import.meta.url))), out = path.join(here, 'pieces/neon-real'), [clips, mode = 'all', only] = process.argv.slice(2);
const run = args => new Promise((ok, no) => spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' }).on('close', c => (c ? no(new Error('ffmpeg ' + c)) : ok())));
// stretch, clip, from second, seconds, filters. As the dust thickens over the Moon its video breaks into squares, so from picture 70 on it is smoothed inside its edges. The two ignition halves are one stretch: a high-speed camera filmed it, ten of its pictures make one of ours, which gives the blur a film camera would show
const every = n => `tmix=frames=${n},select='eq(mod(n\\,${n})\\,${n - 1})'`;
const CUTS = [
  ['fire', 'artemis', 2, 43, every(10), 1], ['fire', 'artemis', 45, 43, every(10), 130],
  ['heavy', 'ucs7', 12.1, 4.3, 'hqdn3d=1:1:3:3', 1],
  ['clouds', 'crew2clouds', 15.6, 5.4, 'hqdn3d=1.5:1.5:4:4', 1],
  ['moon', 'moon', 5, 19, 'crop=508:380:514:2,deblock=filter=strong:block=8:alpha=.12:beta=.09:gamma=.09:delta=.09,hqdn3d=6:5:8:8,scale=1524:-2:flags=lanczos,gblur=sigma=1.1,unsharp=7:7:.7,format=gbrp,split[a][b];[b]bilateral=sigmaS=16:sigmaR=.11:planes=7,gblur=sigma=5[c];[a][c]blend=all_expr=A+(B-A)*clip((N-70)/26\\,0\\,1),format=yuvj444p', 1],
  ['plume', 'crew2plume', 9, 5, 'scale=1920:-2:flags=area', 1],
  ['earth', 'earth', 8.2, 10.6, 'hqdn3d=1:1:3:3', 1],
];
if (mode !== 'follow') await Promise.all(CUTS.filter(c => !only || only.split(',').includes(c[0])).map(([to, clip, from, long, filters, first]) => {
  fs.mkdirSync(path.join(out, to), { recursive: true });
  return run(['-ss', String(from), '-t', String(long), '-i', path.join(clips, clip, 'clip.mp4'), '-vf', filters, '-fps_mode', 'passthrough', '-start_number', String(first), '-q:v', '2', path.join(out, to, '%04d.jpg')]).then(() => console.log(to, first, 'done'));
}));
if (mode !== 'follow' && (!only || only.includes('heavy'))) await plain();
if (mode !== 'follow' && (!only || only.includes('moon'))) await whole();

// A few pictures from the Moon lost a strip on their way to Earth: a flat grey band. Each is replaced by the good one before it
async function whole() {
  const { default: sharp } = await import('sharp'), dir = path.join(out, 'moon'), files = fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).sort(); let last = null;
  for (const f of files) { const { channels: [c] } = await sharp(await sharp(path.join(dir, f)).extract({ left: 800, top: 6, width: 700, height: 110 }).greyscale().toBuffer()).stats(); if (c.stdev < 4 && c.mean > 90 && last) { fs.copyFileSync(path.join(dir, last), path.join(dir, f)); console.log('replaced', f, 'by', last); } else last = f; }
}

// The payload's emblem on the nose of the Falcon Heavy is painted over with the plain white of the nose around it: the film shows no agency's mark
async function plain() {
  const { default: sharp } = await import('sharp'), dir = path.join(out, 'heavy'), files = fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).sort(); let done = 0;
  const one = async f => {
    const file = path.join(dir, f), { data: d, info: { width: W, height: H } } = await sharp(fs.readFileSync(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true }), warm = (x, y) => { const o = (y * W + x) * 3; return d[o] - d[o + 2] > 14 && d[o] > 120; };
    let nose = -1, mid = 0, wide = 0;
    for (let y = 2; y < H * .5 && nose < 0; y++) { let n = 0; for (let x = W * .47 | 0; x < W * .53; x++) if (warm(x, y) && warm(x, y + 6)) n++; if (n >= 8) nose = y; }
    if (nose < 6) return;   // the nose stands above the picture
    { let n = 0, X = 0; for (let x = W * .46 | 0; x < W * .54; x++) if (warm(x, nose + 66)) { n++; X += x; } mid = X / n; wide = n; }
    if (wide < 60 || wide > 110) return console.log('no nose in', f, nose, wide);
    const s = wide / 84, y0 = Math.round(nose + 74 * s), y1 = Math.round(nose + 167 * s), half = 31 * s, row = (y, x, k) => { let v = 0; for (let j = -2; j <= 2; j++) v += d[((y + j) * W + x) * 3 + k]; return v / 5; };
    for (let x = Math.round(mid - half - 6); x <= mid + half + 6; x++) for (let k = 0; k < 3; k++) { const a = row(y0 - 3, x, k), b = row(y1 + 1, x, k), side = Math.max(0, Math.min(1, (half + 6 - Math.abs(x - mid)) / 6)); for (let y = y0; y <= y1; y++) { const p = (y - y0) / (y1 - y0), o = (y * W + x) * 3 + k; d[o] = Math.max(0, Math.min(255, Math.round(d[o] * (1 - side) + side * (a + (Math.min(b, a * 1.06) * .5 + a * .5 - a) * p + (Math.random() - .5) * 2)))); } }
    await sharp(d, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 95, chromaSubsampling: '4:4:4' }).toFile(file + '.tmp'); fs.renameSync(file + '.tmp', file); done++;
  };
  for (let i = 0; i < files.length; i += 8) await Promise.all(files.slice(i, i + 8).map(one)); console.log('nose made plain in', done, 'of', files.length);
}

// ---------- what the film needs to know ----------
if (mode !== 'cut') {
  const { default: sharp } = await import('sharp'), list = d => fs.readdirSync(path.join(out, d)).filter(f => f.endsWith('.jpg')).sort().map(f => path.join(out, d, f));
  const all = async (d, fn) => { const f = list(d), r = []; for (let i = 0; i < f.length; i += 12) r.push(...await Promise.all(f.slice(i, i + 12).map(fn))); return r; }, W = 960, H = 540;
  const grey = p => sharp(p).resize(W, H, { fit: 'fill' }).greyscale().raw().toBuffer();
  const calm = (p, r) => p.map((_, i) => p[0].map((_, k) => { let s = 0, n = 0; for (let j = -r; j <= r; j++) { const q = p[Math.min(p.length - 1, Math.max(0, i + j))], g = 1 - Math.abs(j) / (r + 1); s += q[k] * g; n += g; } return +(s / n).toFixed(5); }));
  // Falcon Heavy: the top of its white flame, and how high the rocket's nose stands above it
  const heavy = (await all('heavy', grey)).map(im => { const rows = []; for (let y = 0; y < H; y++) { let n = 0, X = 0; for (let x = W * .38 | 0; x < W * .62; x++) if (im[y * W + x] > 246) { n++; X += x; } rows.push([n, X / (n || 1)]); } const wide = Math.max(...rows.map(r => r[0])), y = rows.findIndex((r, i) => r[0] > wide * .6 && rows[i + 6]?.[0] > wide * .6); return [rows[Math.min(H - 1, y + 14)][1] / W, y / H]; });
  // Falcon 9 in the clouds: the middle of its flame
  const clouds = (await all('clouds', grey)).map(im => { let n = 0, X = 0, Y = 0, top = H, low = 0; for (let y = H * .2 | 0; y < H * .85; y++) for (let x = W * .4 | 0; x < W * .65; x++) if (im[y * W + x] > 249) { n++; X += x; Y += y; top = Math.min(top, y); low = Math.max(low, y); } return n ? [X / n / W, Y / n / H, top / H, low / H] : null; });
  clouds.forEach((q, i) => { if (!q) clouds[i] = clouds[i - 1] ?? clouds.find(Boolean); });
  // the edge of the Earth: the middle of the white band in each column of the last pictures, and the circle through it (in picture heights, upwards)
  const last = list('earth').at(-1), { width: ew, height: eh } = await sharp(last).metadata(), eg = await sharp(last).greyscale().raw().toBuffer(), pts = [];
  for (let x = 40; x < ew; x += 40) { let s = 0, Y = 0; for (let y = Math.round(eh * .6); y < eh; y++) { const v = Math.max(0, eg[y * ew + x] - 215); s += v; Y += v * y; } if (s > 2000) pts.push([x / eh, 1 - Y / s / eh]); }
  let sx = 0, sy = 0; for (const [x, y] of pts) { sx += x / pts.length; sy += y / pts.length; } let a = 0, b = 0, c = 0, d = 0, e = 0; for (const [x0, y0] of pts) { const x = x0 - sx, y = y0 - sy, z = x * x + y * y; a += x * x; b += x * y; c += y * y; d += x * z; e += y * z; }
  const det = 2 * (a * c - b * b), ux = (d * c - e * b) / det, uy = (e * a - d * b) / det; let R = 0; for (const [x, y] of pts) R += Math.hypot(x - sx - ux, y - sy - uy) / pts.length; const cx = sx + ux, cy = sy + uy, off = pts.map(([x, y]) => [Math.atan2(x - cx, cy - y), Math.hypot(x - cx, y - cy) - R]), arc = [Math.asin(-cx / R), Math.asin((ew / eh - cx) / R)];
  // how far the edge strays from that circle, as a cubic of the angle: with it the film lays the edge exactly on a circle
  const A = Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 }, (_, j) => off.reduce((t, [f, o]) => t + (f * 5) ** i * (j < 4 ? (f * 5) ** j : o), 0))); for (let i = 0; i < 4; i++) { const m = A[i][i]; for (let j = i; j < 5; j++) A[i][j] /= m; for (let r = 0; r < 4; r++) if (r !== i) { const q = A[r][i]; for (let j = i; j < 5; j++) A[r][j] -= q * A[i][j]; } }
  const bend = A.map(r => +r[4].toFixed(6)), worst = Math.max(...off.map(([f, o]) => Math.abs(o - bend.reduce((t, b, i) => t + b * (f * 5) ** i, 0))));
  // the blue plume: every picture laid on its bright point, and the mean of them all: one clean fan without the steps of a dark video
  const pw = 1920, ph = 1080, OX = 960, OY = 860, sum = new Float64Array(pw * ph * 3), hits = new Uint32Array(pw * ph); let point = [0, 0];
  for (const p of list('plume')) { const im = await sharp(p).removeAlpha().raw().toBuffer(); let m = 0, X = 0, Y = 0; for (let i = 0; i < pw * ph; i++) { const v = Math.max(0, im[i * 3] + im[i * 3 + 1] + im[i * 3 + 2] - 600); m += v; X += v * (i % pw); Y += v * Math.floor(i / pw); } if (!m) continue; const dx = Math.round(X / m) - OX, dy = Math.round(Y / m) - OY; point = [dx + OX, dy + OY];
    for (let y = 0; y < ph; y++) { const q = y + dy; if (q < 0 || q >= ph) continue; for (let x = 0; x < pw; x++) { const o = x + dx; if (o < 0 || o >= pw) continue; const i = (y * pw + x), j = (q * pw + o) * 3; sum[i * 3] += im[j]; sum[i * 3 + 1] += im[j + 1]; sum[i * 3 + 2] += im[j + 2]; hits[i]++; } } }
  const px = Buffer.alloc(pw * ph * 3); for (let i = 0; i < pw * ph; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = Math.max(0, Math.min(255, Math.floor(hits[i] ? sum[i * 3 + k] / hits[i] * 2.2 + Math.random() : 0)));   // 2.2: lifted, so that its faint outer parts keep their shades; the dither hides the last steps
  await sharp(px, { raw: { width: pw, height: ph, channels: 3 } }).png().toFile(path.join(out, 'plume.png'));
  const n = Object.fromEntries(['fire', 'heavy', 'clouds', 'moon', 'earth'].map(d => [d, list(d).length]));
  fs.writeFileSync(path.join(out, 'where.json'), JSON.stringify({ n, heavy: calm(heavy, 7), clouds: calm(clouds, 9), rim: [cx, cy, R, ew / eh].map(v => +v.toFixed(5)), arc: arc.map(v => +v.toFixed(5)), bend, plume: [OX / pw, 1 - OY / ph] }));
  const show = (name, p, step) => console.log(name, p.length, p.filter((_, i) => i % step === 0).map(q => q.map(v => v.toFixed(3)).join(',')).join('  '));
  show('heavy', heavy, 24); show('clouds', clouds, 24); console.log('rim', cx, cy, R, 'arc', arc, 'left over', worst, pts.length, 'plume last', point, n);
}

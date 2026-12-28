// Prepares the real footage of Straton's film.   node film/footage.mjs <folder with the clips> [follow]
// The clips are public domain (dvidshub.net, addresses in brand/source/README.md): 952445.mp4, 849966.mp4 and 857533.mp4.
// Each stretch is smoothed to 60 pictures a second into pieces/straton-real/<over|pair|climb>; then what the film needs to know is followed
// through them, picture by picture, into where.json: the sun in the canopy, the two aircraft, and the burner with its angle.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

const here = path.dirname(path.dirname(fileURLToPath(import.meta.url))), out = path.join(here, 'pieces/straton-real'), [clips, only] = process.argv.slice(2);
const run = args => new Promise((ok, no) => spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' }).on('close', c => (c ? no(new Error('ffmpeg ' + c)) : ok())));
const SMOOTH = 'minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:vsbmc=1:scd=none';
if (only !== 'follow') await Promise.all([['over', '952445', 8.4, 3.2, 'scale=2400:-2:flags=lanczos,'], ['pair', '849966', 62.6, 4.1, 'scale=2560:-2:flags=lanczos,'], ['climb', '857533', 67.4, 1.85, 'hqdn3d=2:2:5:5,']].map(([to, clip, from, long, first]) => {
  fs.mkdirSync(path.join(out, to), { recursive: true }); return run(['-ss', String(from), '-t', String(long), '-i', path.join(clips, clip + '.mp4'), '-vf', first + SMOOTH, '-q:v', '2', path.join(out, to, '%04d.jpg')]);
}));

const list = d => fs.readdirSync(path.join(out, d)).filter(f => f.endsWith('.jpg')).sort().map(f => path.join(out, d, f)), W = 1280, H = 720;
const all = async (d, grey) => { const f = list(d), r = []; for (let i = 0; i < f.length; i += 16) r.push(...await Promise.all(f.slice(i, i + 16).map(p => { const s = sharp(p).resize(W, H, { fit: 'fill' }); return (grey ? s.greyscale() : s.removeAlpha()).raw().toBuffer(); }))); return r; };
const cut = (im, x, y, w, h) => { const o = new Float32Array((2 * w + 1) * (2 * h + 1)); let k = 0, m = 0; for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) { const v = im[Math.min(H - 1, Math.max(0, y + j)) * W + Math.min(W - 1, Math.max(0, x + i))]; o[k++] = v; m += v; } m /= k; let s = 0; for (let i = 0; i < k; i++) { o[i] -= m; s += o[i] * o[i]; } s = Math.sqrt(s) || 1; return o.map(v => v / s); };
const like = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
function follow(ims, x, y, w, h, reach, until = ims.length) {   // where a patch of the first picture has gone in each of the next
  let t = cut(ims[0], x, y, w, h); const p = [];
  ims.forEach((im, n) => { if (n < until) { let best = [-2, 0, 0]; for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) { const v = like(t, cut(im, x + dx, y + dy, w, h)); if (v > best[0]) best = [v, dx, dy]; } x += best[1]; y += best[2]; const now = cut(im, x, y, w, h), m = t.map((v, i) => v * .8 + now[i] * .2), s = Math.sqrt(like(m, m)); t = m.map(v => v / s); } p.push([x / W, y / H]); });
  return p;
}
const calm = (p, r) => p.map((_, i) => p[0].map((_, k) => { let s = 0, n = 0; for (let j = -r; j <= r; j++) { const q = p[Math.min(p.length - 1, Math.max(0, i + j))], g = 1 - Math.abs(j) / (r + 1); s += q[k] * g; n += g; } return +(s / n).toFixed(5); }));

const [over, pair, climb] = await Promise.all([all('over', true), all('pair', true), all('climb', false)]);
// the sun in the canopy: the middle of the brightest spot near where it was a moment ago
let sx = .483, sy = .345; const sun = over.map(im => { let s = 0, X = 0, Y = 0; for (let j = Math.round((sy - .10) * H); j < (sy + .10) * H; j++) for (let i = Math.round((sx - .035) * W); i < (sx + .035) * W; i++) { const v = Math.max(0, im[j * W + i] - 200) ** 2; s += v; X += v * i; Y += v * j; } if (s > 0) { sx = X / s / W; sy = Y / s / H; } return [sx, sy]; });
// the original jumps to a wider picture after its first second; the film begins behind that jump, so the two are followed from there
const FROM = 66, BREAK = 128 - FROM, late = pair.slice(FROM), a = follow(late, Math.round(.4175 * W), Math.round(.540 * H), 46, 24, 6, BREAK), b = follow(late, Math.round(.638 * W), Math.round(.377 * H), 30, 18, 6, BREAK), both = pair.map((_, i) => [...a[Math.max(0, i - FROM)], ...b[Math.max(0, i - FROM)]]);
// the burner: the middle of the warm, bright pixels and the line they lie along
const fire = climb.map(im => { let s = 0, X = 0, Y = 0, xx = 0, yy = 0, xy = 0; const px = []; for (let j = 0; j < H; j++) for (let i = 0; i < W * .55; i++) { const o = (j * W + i) * 3, r = im[o], g = im[o + 1], c = im[o + 2]; if (r > 120 && r > g * 1.03 && g > c * 1.12 && j > H * .4 && j < H * .82) px.push([i, j, r - 90]); }
  for (const [i, j, v] of px) { s += v; X += v * i; Y += v * j; } X /= s; Y /= s; for (const [i, j, v] of px) { const p = i - X, q = Y - j; xx += v * p * p; yy += v * q * q; xy += v * p * q; } return [X / W, Y / H, .5 * Math.atan2(2 * xy, xx - yy)]; });
fs.writeFileSync(path.join(out, 'where.json'), JSON.stringify({ over: over.length, sun: calm(sun, 5), pair: calm(both, 4), climb: calm(fire, 6), rawClimb: fire.map(f => f.map(v => +v.toFixed(3))) }));
const show = (n, p, step) => console.log(n, p.length, p.filter((_, i) => i % step === 0).map(q => q.map(v => v.toFixed(3)).join(',')).join('  '));
show('sun', sun, 16); show('pair', both, 16); show('climb', fire, 8);

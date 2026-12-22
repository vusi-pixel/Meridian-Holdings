// node film/points.mjs : spreads the sub-frames of one frame over the lens and the shutter so that a blurred edge stays smooth in every direction.
// A point is (lens x, lens y, moment). Seen from any side, the points should be as evenly spread as the lens and the shutter themselves:
// pick a side, sort the points as seen from there, nudge each one towards its ideal place, repeat (sliced optimal transport).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const BINS = 64, FINE = 64, MOST = 72;
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
// ideal places across a round lens
const lens = Array.from({ length: FINE }, (_, k) => { const p = (k + .5) / FINE; let a = -1, b = 1; for (let i = 0; i < 40; i++) { const x = (a + b) / 2; if (.5 + (x * Math.sqrt(1 - x * x) + Math.asin(x)) / Math.PI < p) a = x; else b = x; } return (a + b) / 2; });
// the same for lens and shutter seen together, at 64 angles between the two
const ideal = Array.from({ length: BINS }, (_, k) => { const f = k / (BINS - 1) * Math.PI / 2, c = Math.cos(f), s = Math.sin(f), v = []; for (const x of lens) for (let j = 0; j < FINE; j++) v.push(x * c + ((j + .5) / FINE * 2 - 1) * s); return Float64Array.from(v).sort(); });
const at = (bin, p) => { const v = ideal[bin], x = p * v.length - .5, i = Math.max(0, Math.min(v.length - 2, Math.floor(x))); return v[i] + (v[i + 1] - v[i]) * (x - i); };

export function spread(n, rounds = 700) {
  const P = Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + .5) / n), a = i * 2.399963; return [Math.cos(a) * r, Math.sin(a) * r, ((i * .7548776662 + .5) % 1) * 2 - 1]; });
  for (let q = 0; q < rounds; q++) {
    const move = P.map(() => [0, 0, 0]), sides = 12, pace = 1 - .9 * q / rounds;
    for (let d = 0; d < sides; d++) {
      const bin = Math.round(Math.asin((d + rnd()) / sides) / (Math.PI / 2) * (BINS - 1)), f = bin / (BINS - 1) * Math.PI / 2, a = rnd() * Math.PI * 2, w = [Math.cos(a) * Math.cos(f), Math.sin(a) * Math.cos(f), Math.sin(f)];
      P.map((p, i) => [p[0] * w[0] + p[1] * w[1] + p[2] * w[2], i]).sort((x, y) => x[0] - y[0]).forEach(([v, i], k) => { const o = (at(bin, (k + .5) / n) - v) * 3 / sides * pace; for (let j = 0; j < 3; j++) move[i][j] += o * w[j]; });
    }
    P.forEach((p, i) => { p[0] += move[i][0]; p[1] += move[i][1]; p[2] = Math.max(-1, Math.min(1, p[2] + move[i][2])); const r = Math.hypot(p[0], p[1]); if (r > 1) { p[0] /= r; p[1] /= r; } });
  }
  P.sort((a, b) => a[2] - b[2]).forEach((p, i) => { p[2] = (i + .5) / n; });   // moments exactly even
  return P;
}
// largest step of a blurred edge, seen from many sides, compared with a perfectly even one (1 = perfect)
export function worst(P, sides = 360) {
  let sum = 0, top = 0, c = 0;
  for (let d = 0; d < sides; d++) for (const bin of [0, 12, 25, 40, 55]) {
    const f = bin / (BINS - 1) * Math.PI / 2, a = d / sides * Math.PI, w = [Math.cos(a) * Math.cos(f), Math.sin(a) * Math.cos(f), Math.sin(f)], v = P.map(p => p[0] * w[0] + p[1] * w[1] + (p[2] * 2 - 1) * w[2]).sort((x, y) => x - y);
    let off = 0; v.forEach((x, k) => { off = Math.max(off, Math.abs(x - at(bin, (k + .5) / P.length))); }); sum += off; top = Math.max(top, off); c++;
  }
  return [sum / c, top].map(x => +x.toFixed(4));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = Date.now(), out = {}; for (let n = 6; n <= MOST; n++) out[n] = spread(n).flat().map(x => +x.toFixed(4));
  fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'points.json'), JSON.stringify(out));
  const old = n => { const step = [1, 3, 5, 7, 11, 13, 17, 19, 23].findLast(p => n % p && p < n) ?? 1; return Array.from({ length: n }, (_, i) => { const j = (i * step) % n, r = Math.sqrt((j + .5) / n), a = j * 2.399963; return [Math.cos(a) * r, Math.sin(a) * r, (i + .5) / n]; }); };
  for (const n of [38, 47, 68]) console.log(n, 'points: distance from ideal, average and largest. before', worst(old(n)).join(' '), ' now', worst(spread(n)).join(' '));
  console.log(((Date.now() - t0) / 1000).toFixed(1) + 's');
}

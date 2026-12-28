// Fills what a part in front had covered with pieces of the same part, so that a painted pattern, a seam or a row of hinges carries on (PatchMatch:
// Barnes et al., 2009). c: colours, already filled in smoothly; hole: what to fill; can: what may be copied; mend: the smooth fill; R: half the size of a piece
export function match(c, hole, can, w, h, mend, R = 4) {
  const levels = [{ c, hole, can, w, h }]; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  while (levels.length < 5 && Math.min(levels.at(-1).w, levels.at(-1).h) > 60) {   // smaller and smaller pictures: first where the big shapes go, then the detail
    const a = levels.at(-1), W = a.w >> 1, H = a.h >> 1, b = { c: new Float32Array(W * H * 3), hole: new Uint8Array(W * H), can: new Uint8Array(W * H), w: W, h: H };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x, four = [0, 1, a.w, a.w + 1].map(d => y * 2 * a.w + x * 2 + d); b.hole[j] = four.some(i => a.hole[i]) ? 1 : 0; b.can[j] = four.every(i => a.can[i]) ? 1 : 0; for (let q = 0; q < 3; q++) b.c[j * 3 + q] = four.reduce((s, i) => s + a.c[i * 3 + q], 0) / 4; }
    levels.push(b);
  }
  let last = null;
  for (let l = levels.length - 1; l >= 0; l--) {
    const { c: C, hole: X, can: K, w: W, h: H } = levels[l], ok = new Uint8Array(W * H), goal = [], from = [];
    for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) { let near = false, clean = true; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const i = (y + b) * W + x + a; if (X[i]) near = true; if (!K[i]) clean = false; } const i = y * W + x; if (clean) { ok[i] = 1; from.push(i); } if (near) goal.push(i); }
    if (!from.length) continue; const best = new Int32Array(W * H).fill(-1), cost = new Float32Array(W * H);
    const apart = (t, s, most) => { let d = 0; for (let b = -R; b <= R; b++) { let i = (t + b * W - R) * 3, j = (s + b * W - R) * 3; for (let a = 0; a < (2 * R + 1) * 3; a++, i++, j++) { const e = C[i] - C[j]; d += e * e; } if (d > most) return d; } return d; };
    for (const t of goal) { let s = from[(rnd() * from.length) | 0]; if (last) { const x = t % W, y = (t / W) | 0, i = Math.min(last.h - 1, y >> 1) * last.w + Math.min(last.w - 1, x >> 1), g = last.best[i]; if (g >= 0) { const k = ((g / last.w | 0) * 2 + (y & 1)) * W + (g % last.w) * 2 + (x & 1); if (ok[k]) s = k; } } best[t] = s; }
    for (let round = 0; round < (l ? 5 : 3); round++) {
      for (const t of goal) cost[t] = apart(t, best[t], Infinity);
      for (let pass = 0; pass < 4; pass++) { const way = pass % 2 ? -1 : 1; for (let n = 0; n < goal.length; n++) {
        const t = goal[way > 0 ? n : goal.length - 1 - n]; let b = best[t], d = cost[t]; const go = s => { if (s < 0 || s >= W * H || !ok[s] || s === b) return; const e = apart(t, s, d); if (e < d) { d = e; b = s; } };
        for (const step of [way, way * W]) { const g = best[t - step]; if (g >= 0) go(g + step); }
        for (let r = Math.max(W, H); r >= 1; r >>= 1) { const x = (b % W) + Math.round((rnd() * 2 - 1) * r), y = ((b / W) | 0) + Math.round((rnd() * 2 - 1) * r); if (x >= R && x < W - R && y >= R && y < H - R) go(y * W + x); }
        best[t] = b; cost[t] = d;
      } }
      const sum = new Float32Array(W * H * 3), weight = new Float32Array(W * H), all = [...goal].map(t => cost[t]).sort((a, b) => a - b), usual = Math.max(60, all[(all.length * .6) | 0]);   // every piece says what it would put there; the ones that fit well count for more
      for (const t of goal) { const k = Math.exp(-cost[t] / usual * 2.2) + 1e-6, s = best[t]; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const i = t + b * W + a, j = s + b * W + a, m = k * (1.2 - Math.hypot(a, b) / (R * 1.5)); weight[i] += m; for (let q = 0; q < 3; q++) sum[i * 3 + q] += C[j * 3 + q] * m; } }
      // round the hole the pieces and the picture both know the colour: what they differ by there is spread smoothly over the hole, so that no edge is left
      const off = new Float32Array(W * H * 3), sure = new Float32Array(W * H); if (!l && round === 2) { for (let i = 0; i < W * H; i++) if (!X[i] && K[i] && weight[i] > 0) { sure[i] = 1; for (let q = 0; q < 3; q++) off[i * 3 + q] = C[i * 3 + q] - sum[i * 3 + q] / weight[i]; } }
      const even = !l && round === 2 ? mend(off, sure, W, H) : off; for (let i = 0; i < W * H; i++) if (X[i] && weight[i] > 0) for (let q = 0; q < 3; q++) C[i * 3 + q] = sum[i * 3 + q] / weight[i] + even[i * 3 + q];
    }
    if (l) { const b = levels[l - 1]; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x; if (!b.hole[i]) continue; const j = Math.min(H - 1, y >> 1) * W + Math.min(W - 1, x >> 1); for (let q = 0; q < 3; q++) b.c[i * 3 + q] = C[j * 3 + q]; } }
    last = { best, w: W, h: H };
  }
  return c;
}

// Paths for a camera and for single values.
// A row: scroll position, angle round the subject (0 is in front of it, 90 its right side),
// height angle, distance, the point it looks at, and how far the picture is pushed aside to leave room for the words.
// Two rows close together hold a view and let it drift; the curve between rows never overshoots.
// Distance is handled as a ratio, so moving in from far away feels even all the way.
export function path(list) {
  const rows = list.map(r => r.map((v, i) => (i === 3 ? Math.log(v) : v)));
  const n = rows.length, d = rows[0].length - 1, at = rows.map(r => r[0]), out = new Array(d);
  const slope = Array.from({ length: d }, (_, k) => {
    const step = []; for (let i = 0; i < n - 1; i++) step.push((rows[i + 1][k + 1] - rows[i][k + 1]) / (at[i + 1] - at[i]));
    return rows.map((_, i) => {
      if (i === 0 || i === n - 1) return 0;
      const a = step[i - 1], b = step[i]; if (a * b <= 0) return 0;
      const h0 = at[i] - at[i - 1], h1 = at[i + 1] - at[i], w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
      return (w0 + w1) / (w0 / a + w1 / b);
    });
  });
  return q => {
    let i = 0; while (i < n - 2 && q > at[i + 1]) i++;
    const h = at[i + 1] - at[i], t = Math.min(1, Math.max(0, (q - at[i]) / h)), t2 = t * t, t3 = t2 * t;
    for (let k = 0; k < d; k++) out[k] = (2 * t3 - 3 * t2 + 1) * rows[i][k + 1] + (t3 - 2 * t2 + t) * h * slope[k][i] + (3 * t2 - 2 * t3) * rows[i + 1][k + 1] + (t3 - t2) * h * slope[k][i + 1];
    out[2] = Math.exp(out[2]); return out;
  };
}

/** The same kind of curve through single values: [[place, value], ...] */
export function curve(keys) {
  const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]), d = x.slice(1).map((b, i) => (y[i + 1] - y[i]) / (b - x[i]));
  const m = y.map((_, i) => { if (!i || i === n - 1 || d[i - 1] * d[i] <= 0) return 0; const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i], a = 2 * h1 + h0, b = h1 + 2 * h0; return (a + b) / (a / d[i - 1] + b / d[i]); });
  return q => {
    if (q <= x[0]) return y[0]; if (q >= x[n - 1]) return y[n - 1]; let i = 0; while (q > x[i + 1]) i++;
    const h = x[i + 1] - x[i], u = (q - x[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}

/** Straton Core: along the lines as they join, out with the futures as they open, and round to the mark they become */
export const CORE = path([
  [0, 90, 4, 19, -5, 0, 0, .06], [140, 82, 5, 17, -4, 0, 0, .1], [225, 74, 6, 14, -1.5, 0, 0, .1],
  [305, 98, 7, 17, 4.6, 0, 0, .08], [390, 92, 4, 16.5, 5.4, 0, 0, .08], [446, 78, 3, 14, 13, 0, 0, .2], [480, 90, 2, 13.2, 13, 0, 0, .2]]);

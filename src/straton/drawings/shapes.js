// Shapes the drawings share. Plain numbers only, because the tool that cuts the photographs (brand/source/parts/cut.mjs) reads them as well.
// Places are pixels of the photograph (right, down). Directions are [right, up, towards the camera].
//
// What the entries of a drawing mean:
//   photo              the piece of the photograph it is cut from; work: the size the tool works at, for a very large one
//   far, centre        how far away the camera stood, and the middle of its picture
//   solids             the surfaces the parts lie on: a slope, a box or a round body
//   whole, open        framing on wide screens, closed and apart: pixels across the screen, and the one in the middle
//   roll, tall         upright screens: the picture turned by so many degrees, and its pixels across, closed and apart
//   notes, sides       what the three notes point at, and where that stands on the screen (1 right, -1 left; then how low)
//   dims               dimension lines, only for sizes that have been published
//   insides            what is drawn inside a part; clean: lettering and badges to paint out
// and of a part:
//   on, order          its surface, and its place in the pile from back to front
//   line, extra, holes its outline, more pieces of it, and gaps in it
//   move, when, pins   where it goes, during which part of the opening, and the points its dashed lines start from
//   tell               which note is about it
//   under, grow        what covers it in the photograph, and how far beyond its outline that reaches; match, from: how the gap is filled
//   socket             it leaves a dark, hatched place behind; with the name of a surface, one that lies on that
//   ribs, spars, frames, draw, disc    what is drawn on it, and on the cut it shows once its neighbour has left

/** A ring round a body as the photograph shows it: from the top over the side we see to the bottom (0 to 180 degrees), or any other stretch of it */
export const ring = ([u, v], up, out, { U, L }, from = 0, to = 180, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (from + (to - from) * i / n) * Math.PI / 180, c = Math.cos(a) * up, s = Math.sin(a) * out; return [+(u + c * U[0] + s * L[0]).toFixed(1), +(v - c * U[1] - s * L[1]).toFixed(1)];
});
export const back = list => [...list].reverse();
/** The stretch of an outline between two places across the picture */
export const between = (list, a, b) => list.filter(([u]) => u > Math.min(a, b) && u < Math.max(a, b));
/** A straight pole from one place to another, w pixels wide */
export const bar = ([a, b], [c, d], w = 6) => { const l = Math.hypot(c - a, d - b), x = -(d - b) / l * w / 2, y = (c - a) / l * w / 2; return [[a + x, b + y], [c + x, d + y], [c - x, d - y], [a - x, b - y]].map(p => p.map(n => +n.toFixed(1))); };

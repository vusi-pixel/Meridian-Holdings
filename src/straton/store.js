// What the page's scroll tells the 3D stage, and what the stage tells the page. Plain values, changed in place: nothing here
// makes React render, so both sides can use it sixty times a second.
export const store = {
  want: 'open', chapter: 'open',   // the scene the scroll asks for, and the one being drawn (they differ during the short fade between two)
  hero: 0, idea: 0, core: 0, close: 0,
  scene: 'open',                   // the scene the visitor is looking at, films included (the stage draws only some of them)
  q: { apart: 0, high: 0, team: 0, post: 0, sea: 0, deep: 0 }, flight: 0,   // the aircraft that comes apart, 0 to 800; each system's timeline (plan.js); the flight line's, 0 to 640
  mouse: [0, 0], w: 1, h: 1, upright: false, small: false,
  rows: [.4, .2, 0, -.2, -.4], rowL: -.9, rowR: .9,     // where the five layer lines come to rest, in screen units (-1 to 1)
  hold: false,                     // while true, the stage puts off preparing what has arrived: the opening is moving, or the visitor is scrolling through it
  ready: {}, busy: false,          // whose drawing can be shown; while busy, there is something new for the stage to prepare
  now: () => true,                 // may it prepare this machine now?
  anchors: {}, notes: {},          // the points the notes on the aircraft speak about, in space, and where they are on the screen in pixels
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (q, a, b) => clamp((q - a) / (b - a));
export const soft = (q, a, b) => { const t = span(q, a, b); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
/** The climb back at the end: how high the picture has come (0: the sea floor's machine, 30 for every layer above it) */
export const climb = () => mix(-4, 144, soft(store.close, 40, 250));

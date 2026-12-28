// A real machine turned into a drawing that comes apart as you scroll. Each machine is one photograph (drawings/<name>.js), cut into its parts
// by brand/source/parts/cut.mjs. Every part lies on a simple surface at its place in space and is seen through a camera like the one that took
// the picture: at rest the parts are the photograph itself, and when they move they move in depth. A part is first a drawing: blue paper, the
// lines found in the photograph, frames and ribs. A gold edge then crosses it and leaves the real thing behind. What no photograph shows, the
// insides, stays drawn.
import { BufferGeometry, CustomBlending, DoubleSide, Float32BufferAttribute, Group, ImageBitmapLoader, LinearFilter, LinearMipmapLinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, Quaternion, RedFormat, ShaderMaterial, Texture, Vector2, Vector3 } from 'three';
import { path } from './shots.js';
import { store, clamp, span, soft, mix } from './store.js';
import { SCAN, OPEN, STOPS, STAY, ALL, SHUT } from './plan.js';
import { ring } from './drawings/shapes.js';
import team from './drawings/team.js';
import teamSheet from './drawings/team.sheet.js';
import high from './drawings/high.js';
import highSheet from './drawings/high.sheet.js';
import deep from './drawings/deep.js';
import deepSheet from './drawings/deep.sheet.js';
import sea from './drawings/sea.js';
import seaSheet from './drawings/sea.sheet.js';
import post from './drawings/post.js';
import postSheet from './drawings/post.sheet.js';

const DRAWINGS = { high: [high, highSheet], team: [team, teamSheet], post: [post, postSheet], sea: [sea, seaSheet], deep: [deep, deepSheet] };
const K = .01, SLANT = 10 / 14, RAD = Math.PI / 180;   // K: a hundred pixels of the photograph are one unit of space
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const within = (line, u, v) => { let c = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const [a, b] = line[i], [d, e] = line[j]; if ((b > v) !== (e > v) && u < (d - a) * (v - b) / (e - b) + a) c = !c; } return c; };

// ---------- how things look ----------
// What differs from one machine to the next is a value, never the text of a shader: the first machine prepares them for all
const blend = { transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor };
export const PAPER = 'vec3 paper(float l) { return mix(vec3(.022, .072, .150), vec3(.105, .262, .455), smoothstep(.04, .86, l)); }';
const surface = 'attribute float aRun; varying vec2 vUv; varying float vRun; void main() { vUv = uv; vRun = aRun; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
// uReal: how much of the part has turned from a drawing into the photograph
const skinOf = (map, ink, tone) => new ShaderMaterial({ ...blend, side: DoubleSide, uniforms: { uMap: { value: map }, uInk: { value: ink }, uTone: { value: new Vector2(...tone) }, uReal: { value: 0 }, uShow: { value: 1 } }, vertexShader: surface,
  fragmentShader: `uniform sampler2D uMap, uInk; uniform vec2 uTone; uniform float uReal, uShow; varying vec2 vUv; varying float vRun; ${PAPER}
    void main() { vec4 t = texture2D(uMap, vUv); if (t.a < .004) discard; vec3 c = t.rgb / t.a; float l = dot(c, vec3(.299, .587, .114));
      vec3 real = mix(vec3(l) * vec3(.975, .995, 1.03), c, uTone.x) * uTone.y; real = mix(real, real * real * (3. - 2. * real), .35);
      vec3 plan = paper(l) + vec3(.52, .74, .96) * texture2D(uInk, vUv).r * .9;
      float s = vRun - mix(-.16, 1.16, uReal), k = smoothstep(.018, -.018, s), on = step(.0005, uReal) * step(uReal, .9995);
      vec3 col = mix(plan, real, k) + on * (vec3(1., .80, .46) * exp(-s * s * 5200.) + vec3(.52, .37, .17) * exp(-s * s * 210.)); float a = t.a * mix(.94, 1., k) * uShow;
      gl_FragColor = vec4(col * a, a); }` });
// where a part was: a dark place in the drawing, hatched along its rim
const socketOf = map => new ShaderMaterial({ ...blend, side: DoubleSide, uniforms: { uMap: { value: map }, uShow: { value: 0 } }, vertexShader: surface,
  fragmentShader: `uniform sampler2D uMap; uniform float uShow; varying vec2 vUv; void main() { float t = texture2D(uMap, vUv).a, deep = texture2D(uMap, vUv, 5.).a; if (t < .01) discard; float rim = smoothstep(.98, .72, deep), h = smoothstep(.30, .42, abs(fract((gl_FragCoord.x + gl_FragCoord.y) / 11.) - .5));
    vec3 c = mix(vec3(.012, .042, .092), vec3(.030, .095, .185), rim) + vec3(.22, .36, .52) * h * rim * .30; float a = t * uShow * .97; gl_FragColor = vec4(c * a, a); }` });
// a cut through the body: its frame, the stringers round it, and what runs through the middle
const discOf = kind => new ShaderMaterial({ ...blend, side: DoubleSide, uniforms: { uShow: { value: 0 }, uDuct: { value: kind === 'duct' ? 1 : 0 } }, vertexShader: surface,
  fragmentShader: `uniform float uShow, uDuct; varying vec2 vUv; void main() { vec2 p = vUv; float r = length(p), w = fwidth(r) * 1.1, a = atan(p.y, p.x), l = 0.;
    #define RING(R) (1. - smoothstep(w, w * 2., abs(r - R)))
    l += RING(.985) + RING(.86) * .8 + step(.86, r) * step(r, .985) * smoothstep(.36, .46, abs(fract(a / 6.28318 * 36.) - .5)) * .5;
    l += mix(RING(.30) * .7 + step(.30, r) * step(r, .86) * smoothstep(1. - fwidth(a * 1.2732) * 2.2, 1., 1. - abs(fract(a * 1.2732 + .5) - .5)) * .55, RING(.62) + RING(.56) * .6 + RING(.18) + step(.18, r) * step(r, .56) * smoothstep(.40, .5, abs(fract(a / 6.28318 * 24. + r * .6) - .5)) * .55, uDuct);
    vec2 d = fwidth(p); l += (1. - smoothstep(d.x, d.x * 2., abs(p.x))) * step(.35, fract(p.y * 5.)) * .35 + (1. - smoothstep(d.y, d.y * 2., abs(p.y))) * step(.35, fract(p.x * 5.)) * .35;
    float o = (1. - smoothstep(1. - w, 1., r)) * uShow; vec3 c = mix(vec3(.014, .05, .11), vec3(.04, .12, .23), r * r) + vec3(.50, .72, .94) * min(l, 1.) * .8; gl_FragColor = vec4(c * o, o); }` });

// Lines of one width on the screen, whatever their distance. A line knows where it lies along its part (vRun), so it can be drawn from one end to the other
const LINE = `attribute vec3 aTo; attribute vec4 aSet; attribute vec3 aAt; uniform vec2 uView; uniform float uWide; varying vec4 vS; varying float vLong;
  void main() { vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.), q = projectionMatrix * modelViewMatrix * vec4(aTo, 1.); vec2 d = (q.xy / q.w - p.xy / p.w) * uView; d = length(d) > .0001 ? normalize(d) : vec2(1., 0.);
    vec4 e = aSet.y < .5 ? p : q; e.xy += (vec2(-d.y, d.x) * aSet.x + d * (aSet.y * 2. - 1.) * .3) * uWide * aSet.z / uView * e.w; vS = vec4(aSet.x, aSet.w, aAt.x, aAt.z); vLong = aAt.y; gl_Position = e; }`;
const inkOf = (colour, stays = false) => new ShaderMaterial({ ...blend, side: DoubleSide, uniforms: { uTint: { value: new Vector3(...colour) }, uGoes: { value: stays ? 0 : 1 }, uView: { value: new Vector2(1, 1) }, uWide: { value: 2 }, uDraw: { value: 1 }, uReal: { value: 0 }, uShow: { value: 1 }, uWarm: { value: 0 } }, vertexShader: LINE,
  fragmentShader: `uniform vec3 uTint; uniform float uGoes, uDraw, uReal, uShow, uWarm; varying vec4 vS; varying float vLong;
    void main() { float a = (1. - smoothstep(.35, 1., abs(vS.x))) * vS.w * uShow; if (vS.y > .5 && fract(vLong / 17.) > .56) discard;
      a *= smoothstep(vS.z - .001, vS.z + .05, uDraw * 1.06); float s = vS.z - mix(-.16, 1.16, uReal), k = smoothstep(.02, -.02, s) * uGoes;
      vec3 c = mix(uTint, vec3(1., .82, .48), max(uWarm, exp(-s * s * 420.) * step(.0005, uReal) * step(uReal, .9995))); a *= 1. - k; gl_FragColor = vec4(c * a, a * .6); }` });
function pen() {
  const p = [], to = [], set = [], at = [], f = []; let n = 0;
  return {
    // points in space; run(i): how far along the part a point lies, 0 to 1; w: how wide; alpha; dash
    line(pts, run, { w = 1, alpha = 1, dash = false } = {}) { let long = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], next = long + Math.hypot(...a.map((v, k) => v - b[k])) / K; for (const [side, end] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(...a); to.push(...b); set.push(side, end, w, dash ? 1 : 0); at.push(run(i - 1 + end), end ? next : long, alpha); } f.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; long = next; } },
    done() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aTo', new Float32BufferAttribute(to, 3)); g.setAttribute('aSet', new Float32BufferAttribute(set, 4)); g.setAttribute('aAt', new Float32BufferAttribute(at, 3)); g.setIndex(f); return g; },
    get empty() { return !n; },
  };
}

// The sheet of paper behind it all: a fine grid that comes closer and moves with the picture, a little behind it
export function sheet() {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new Mesh(g, new ShaderMaterial({ ...blend, uniforms: { uSize: { value: new Vector2(1, 1) }, uAt: { value: new Vector2() }, uZoom: { value: 1 }, uRatio: { value: 1 }, uShow: { value: 1 } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform vec2 uSize, uAt; uniform float uZoom, uRatio, uShow;
      float rule(vec2 p, float step, float k) { vec2 d = abs(fract(p / step - .5) - .5) * step * k; return max(1. - smoothstep(.45, 1.1, d.x), 1. - smoothstep(.45, 1.1, d.y)); }
      void main() { vec2 s = gl_FragCoord.xy / uRatio - uSize * .5; vec2 p = (s + uAt * .9) / uZoom; float far = length(s / uSize.y * vec2(.72, 1.));
        vec3 col = mix(vec3(.046, .125, .232), vec3(.014, .042, .088), smoothstep(.05, .95, far)); float fine = rule(p, 50., uZoom) * smoothstep(7., 16., 50. * uZoom), wide = rule(p, 250., uZoom);
        col += vec3(.30, .50, .72) * (fine * .075 + wide * .15) * smoothstep(1.15, .15, far); col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .008; gl_FragColor = vec4(col * uShow, uShow); }` }));
  m.frustumCulled = false; m.renderOrder = 1; m.visible = false; return m;
}

// ---------- one machine ----------
function build(def, sheetOf, [map, ink]) {
  const { centre: [CU, CV], far: FAR, axes } = def, U = axes.U, L = axes.L;
  const place = (u, v, z) => { const f = 1 - z / FAR; return [(u - CU) * f * K, (CV - v) * f * K, z * K]; };   // the point on a pixel's line of sight at the depth z
  const seenAt = ([x, y, z]) => { const f = 1 - z / K / FAR; return [CU + x / K / f, CV - y / K / f]; };
  const solids = Object.fromEntries(Object.entries(def.solids).map(([id, s]) => {
    const [u0, v0, z0] = s.at, faces = s.box ?? [s.slope ?? [0, 0]], flat = (u, v) => { const g = Math.min(...faces.map(([x, y]) => x * (u - u0) + y * (v - v0))); return z0 + g / (1 + g / FAR); }; if (!s.round) return [id, { flat, z: flat, fine: !!s.box }];   // a box shows the nearest of its three faces
    // a round body: across its axis the outline gives its height, and it swells towards the camera like the side of a barrel
    const [a, b] = unit(s.lie ?? [1, 0]), st = s.line.map(([u, v]) => [(u - u0) * a + (v - v0) * b, -(u - u0) * b + (v - v0) * a]), from = Math.min(...st.map(p => p[0])), to = Math.max(...st.map(p => p[0])), N = 160, rows = [];
    for (let i = 0; i <= N; i++) { const at = mix(from + .5, to - .5, i / N); let lo = 1e9, hi = -1e9; st.forEach((p, k) => { const q = st[(k + 1) % st.length]; if ((p[0] > at) === (q[0] > at)) return; const t = p[1] + (q[1] - p[1]) * (at - p[0]) / (q[0] - p[0]); lo = Math.min(lo, t); hi = Math.max(hi, t); }); rows.push(lo > hi ? rows.at(-1) ?? [0, 0] : [lo, hi]); }
    const across = x => { const f = clamp((x - from) / (to - from)) * N, i = Math.min(N - 1, Math.floor(f)); return [0, 1].map(k => mix(rows[i][k], rows[i + 1][k], f - i)); };
    const swell = (u, v) => { const x = (u - u0) * a + (v - v0) * b, t = -(u - u0) * b + (v - v0) * a, [lo, hi] = across(x), h = (hi - lo) / 2, r = (t - (lo + hi) / 2) / (h || 1); return Math.abs(r) < 1 ? s.round * h * Math.sqrt(1 - r * r) : 0; };
    return [id, { flat, z: (u, v) => flat(u, v) + swell(u, v), span: [from, to], mid: x => { const [lo, hi] = across(x), t = (lo + hi) / 2; return [u0 + x * a - t * b, v0 + x * b + t * a, (hi - lo) / 2]; } }];
  }));
  const root = new Group(), parts = {}, lines = [], uniformsOf = [];
  const put = (group, geometry, material, order) => { const m = new Mesh(geometry, material); m.renderOrder = order; m.frustumCulled = false; group.add(m); return m; };
  const inked = (group, p, material, order) => { if (p.empty) return null; uniformsOf.push(material.uniforms); return put(group, p.done(), material, order); };
  const vector = list => list.reduce((s, [axis, far]) => add(s, axes[axis], far * K), [0, 0, 0]);
  // a turned body along an axis: rings, and lines from one to the next
  const lathe = (p, { at: [u, v, z], along = 'F', sections, lines: count = 10, dash = false, w = .8, alpha = .95 }, zAt = 0) => {
    const o = place(u, v, z + zAt), d = axes[along], [a, b] = along === 'F' ? [U, L] : along === 'U' ? [axes.F, L] : (p => [p, cross(d, p)])(unit(cross(d, L))), from = sections[0][0], to = sections.at(-1)[0], run = s => (s - from) / (to - from || 1);
    const on = (s, r, t) => add(add(add(o, d, s * K), a, Math.cos(t) * r * K), b, Math.sin(t) * r * K);
    sections.forEach(([s, r]) => p.line(Array.from({ length: 41 }, (_, i) => on(s, r, i / 40 * Math.PI * 2)), () => run(s), { w, dash, alpha }));
    for (let i = 0; i < count; i++) p.line(sections.map(([s, r]) => on(s, r, i / count * Math.PI * 2)), k => run(sections[k][0]), { w: w * .75, dash, alpha: alpha * .55 });
  };

  def.parts.forEach((p, i) => {
    const s = solids[p.on], [x, y, k, u0, v0, w, h] = sheetOf.at[p.id], group = new Group(), skin = skinOf(map, ink, def.tone ?? [.6, 1.1]), cell = def.cell ?? 1, nx = Math.max(1, Math.round(w / (s.fine ? 22 : 50) / cell)), ny = Math.max(1, Math.round(h / (s.fine ? 22 : 36) / cell)), pos = [], uv = [], along = [], f = [], run = (u, v) => (u - u0 + (v - v0) * SLANT) / (w + h * SLANT);
    for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) { const u = u0 + a / nx * w, v = v0 + b / ny * h; pos.push(...place(u, v, s.z(u, v))); uv.push((x + a / nx * w * k) / sheetOf.w, (y + b / ny * h * k) / sheetOf.h); along.push(run(u, v)); if (a && b) { const q = b * (nx + 1) + a; f.push(q - nx - 2, q - 1, q - nx - 1, q - nx - 1, q - 1, q); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aRun', new Float32BufferAttribute(along, 1)); g.setIndex(f);
    const me = parts[p.id] = { p, group, skin, go: vector(p.move ?? []), at: new Vector3(), real: 0, discs: [], inside: [], i }; root.add(group); put(group, g, skin, p.order);
    if (p.socket) {   // the place it leaves: where it stood, or, with the name of a surface, on what it had covered there
      me.socket = socketOf(map); let place0 = g; if (p.socket !== true) { const on = solids[p.socket], q = []; for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) { const u = u0 + a / nx * w, v = v0 + b / ny * h; q.push(...place(u, v, on.z(u, v) + 2)); } place0 = new BufferGeometry(); place0.setAttribute('position', new Float32BufferAttribute(q, 3)); for (const n of ['uv', 'aRun']) place0.setAttribute(n, g.attributes[n]); place0.setIndex(f); }
      put(root, place0, me.socket, p.into ?? 32);
    }
    // its outline, frames, ribs and spars
    const d = pen(), on = ([u, v]) => place(u, v, s.z(u, v) + 1), trace = (pts, o) => d.line(pts.map(on), i => run(...pts[Math.min(i, pts.length - 1)]), o), finer = (pts, step) => pts.flatMap((a, i) => { const b = pts[i + 1]; if (!b) return [a]; const n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / step)); return Array.from({ length: n }, (_, j) => [mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); });
    const clipped = (pts, o) => { let keep = []; pts.forEach(q => { if (within(p.line, ...q)) keep.push(q); else { if (keep.length > 1) trace(keep, o); keep = []; } }); if (keep.length > 1) trace(keep, o); };
    [p.line, ...(p.extra ?? [])].forEach(l => trace(finer([...l, l[0]], 70), { w: 1.15, alpha: .95 }));
    if (p.frames && s.mid) { const us = p.line.map(q => q[0]), a = Math.min(...us), b = Math.max(...us); for (let k = 0; k < p.frames; k++) { const [cu, cv, r] = s.mid(mix(a, b, (k + .5) / p.frames) - def.solids[p.on].at[0]); clipped(ring([cu, cv], r, r * (p.deep ?? def.deep ?? 1), axes, 0, 180, 30), { w: .7, alpha: .42 }); } }
    for (const [list, o] of [[p.ribs, { w: .7, alpha: .5, dash: true }], [p.spars, { w: .7, alpha: .6 }]]) if (list) { const [[a, b], [c, e], n] = list; for (let k = 1; k <= n; k++) { const t = k / (n + 1), from = [mix(a[0], b[0], t), mix(a[1], b[1], t)], to = [mix(c[0], e[0], t), mix(c[1], e[1], t)]; clipped(finer([from, to], 14), o); } }
    p.draw?.forEach(l => trace(finer(l, 40), { w: .9, alpha: .8 }));
    me.ink = inkOf([.66, .84, 1]); inked(group, d, me.ink, p.order + .5);
    // the cut surfaces it shows once its neighbour has left
    for (const [u, v, up, out, kind] of p.disc ? [p.disc] : []) {
      const z = s.flat(u, v), c = place(u, v, z), dp = [0, 0, 0], du = [0, 0], df = [], n = 56; dp.splice(0, 3, ...c); for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; dp.push(...add(add(c, U, Math.cos(a) * up * K), L, Math.sin(a) * out * K)); du.push(Math.sin(a), Math.cos(a)); if (k) df.push(0, k, k + 1); }
      const dg = new BufferGeometry(); dg.setAttribute('position', new Float32BufferAttribute(dp, 3)); dg.setAttribute('uv', new Float32BufferAttribute(du, 2)); dg.setAttribute('aRun', new Float32BufferAttribute(new Array(dp.length / 3).fill(0), 1)); dg.setIndex(df); const m = discOf(kind); me.discs.push(m); put(group, dg, m, p.order - .5);
    }
  });
  (def.insides ?? []).forEach(n => { const me = parts[n.of], d = pen(), s = solids[me.p.on]; if (n.lathe) lathe(d, n.lathe, s.flat(...n.lathe.at)); n.wires?.forEach(({ pts, close, ...o }) => { const q = pts.map(([u, v, z = 0]) => place(u, v, s.flat(u, v) + z)); d.line(close ? [...q, q[0]] : q, i => i / q.length, o); }); const m = inkOf([.80, .92, 1], true); inked(me.group, d, m, n.order); me.inside.push([m, n.tell, n.show]); });

  // dashed lines from the place of a part to the part
  const ways = pen(), pins = []; def.parts.forEach(p => { if (!p.move) return; const s = solids[p.on], go = parts[p.id].go; (p.pins ?? []).forEach(([u, v]) => { const a = place(u, v, s.z(u, v)); pins.push(p.id); ways.line([a, add(a, go)], i => i, { w: .75, alpha: .75, dash: true }); }); });
  const wayInk = inkOf([.62, .78, .95], true), wayMesh = inked(root, ways, wayInk, 9), wayHome = wayMesh?.geometry.attributes.position.array.slice();
  // dimension lines, only for sizes that have been published
  const dims = pen(), dimAt = []; (def.dims ?? []).forEach(({ from, to, off }) => { const z = 0, a = place(...from, z), b = place(...to, z), o = [off[0] * K, -off[1] * K, 0], c = add(a, o), e = add(b, o), over = unit(o).map(v => v * .28), d = unit(add(e, c, -1)), tick = add([d[1] * .16, -d[0] * .16, 0], d, .11); dims.line([add(a, o, .12), add(c, over)], () => 0, { w: .7, alpha: .7 }); dims.line([add(b, o, .12), add(e, over)], () => 0, { w: .7, alpha: .7 }); dims.line([c, e], i => i, { w: .85, alpha: .95 }); for (const q of [c, e]) dims.line([add(q, tick), add(q, tick, -1)], () => .02, { w: 1.7 }); dimAt.push(new Vector3(...add(c, add(e, c, -1), .5))); });
  const dimInk = inkOf([.74, .88, 1], true), dimMesh = inked(root, dims, dimInk, 8);

  // ---------- where the camera goes ----------
  const middle = id => { const { p } = parts[id], [, , , u, v, w, h] = sheetOf.at[id]; return p.tag ?? [u + w / 2, v + h / 2]; }, pivot = new Vector3(...place(...def.pivot)), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
  const moved = (id, u, v, yaw, pitch) => { const s = solids[parts[id].p.on], p = new Vector3(...add(place(u, v, s.z(u, v)), parts[id].go)).sub(pivot).applyAxisAngle(Y, -yaw * RAD).applyAxisAngle(X, -pitch * RAD).add(pivot); return seenAt(p.toArray()); };   // where it stands on the picture once it has moved and the camera has turned
  const route = upright => {
    const [w0, cu, cv] = def.whole, [w1, ou, ov] = def.open, [t0, t1] = def.tall ?? [w0 * .55, w1 * .62], near = upright ? t0 : w0, far = upright ? t1 : w1, y = def.yaw ?? [-7, 6], [x0, x1] = def.pitch ?? [2.4, -1.5], rows = [[190, 0, 0, near * 1.10, cu, cv], [262, 0, 0, near, cu, cv], [288, y[0] * .2, 0, near * .99, cu, cv], [348, y[0], x0, far, ou, ov]];
    def.notes.forEach(([id, u, v, close = def.close ?? .56], i) => { const t = STOPS[i], turn = mix(y[0], y[1], (i + 1) / 4), lift = mix(x0, x1, (i + 1) / 4), [a, b] = moved(id, u, v, turn, lift), across = far * close, [side, low] = def.sides?.[i] ?? [[1, -.02], [-1, .06], [1, .02]][i]; for (const [q, z] of [[t + 6, 1], [t + STAY - 3, .975]]) rows.push([q, turn, lift, across * z, upright ? a : a - side * across * .17, upright ? b : b + low * across]); });
    rows.push([514, y[1], x1, far * 1.02, ou, ov], [SHUT[0] + 4, y[1] * .92, x1 * .95, far, ou, ov], [SHUT[1] + 2, 0, 0, near * 1.02, cu, cv], [620, 0, 0, near * 1.02, cu, cv]); return path(rows);
  };
  const wide = route(false), tall = route(true), turn = new Quaternion(), tilt = new Quaternion(), roll = new Quaternion(), view = { at: [0, 0], zoom: 1 };

  const anchors = { notes: def.notes.map(([id, u, v]) => ({ id, home: new Vector3(...place(u, v, solids[parts[id].p.on].z(u, v))) })), tags: def.parts.map(p => { const [u, v] = middle(p.id); return { id: p.id, home: new Vector3(...place(u, v, solids[p.on].z(u, v))) }; }), dims: dimAt }, spot = new Vector3();
  const told = def.parts.map(p => (p.tell === undefined ? null : [STOPS[p.tell] + 3, STOPS[p.tell] + 27]));
  return { id: def.id, root, view,
    look(camera, q, mx, my) {
      const [yaw, pitch, across, cu, cv] = (store.upright ? tall : wide)(q), k = store.w / across, r = store.upright ? (def.roll ?? 0) * RAD : 0, loose = soft(q, 268, 300) * (1 - soft(q, 540, 566));
      turn.setFromAxisAngle(Y, (yaw + mx * 1.6 * loose) * RAD); tilt.setFromAxisAngle(X, (pitch + my * 1.1 * loose) * RAD); turn.multiply(tilt); roll.setFromAxisAngle(Z, -r);
      camera.position.set(0, 0, FAR * K).sub(pivot).applyQuaternion(turn).add(pivot); camera.quaternion.copy(turn).multiply(roll);
      const dx = (cu - CU) * k, dy = (cv - CV) * k, c = Math.cos(r), s = Math.sin(r), up = store.upright ? .12 * store.h : 0;   // the words stand in the lower part of an upright screen
      camera.fov = 2 * Math.atan(store.h / 2 / (FAR * k)) / RAD; const x = dx * c + dy * s, y = dy * c - dx * s + up; camera.setViewOffset(store.w, store.h, x, y, store.w, store.h); view.at = [x, -y]; view.zoom = k;
    },
    frame(q) {
      const o = q < 440 ? span(q, ...OPEN) : 1 - span(q, ...SHUT), drawn = soft(q, SCAN[0] + 6, 286), size = store.small ? 1.35 : 1.6, back = q >= 440;
      for (const me of Object.values(parts)) {
        const [a, b] = me.p.when ?? [0, 1], t = soft(o, a, b), way = told[me.i]; me.at.fromArray(me.go).multiplyScalar(t); me.group.position.copy(me.at); me.open = t;
        me.real = way ? soft(q, ...way) : soft(q, ALL[0] + me.i * 1.2, ALL[1] - 4 + me.i * 1.2); me.skin.uniforms.uReal.value = me.ink.uniforms.uReal.value = me.real; me.ink.uniforms.uDraw.value = drawn;
        if (me.socket) me.socket.uniforms.uShow.value = soft(t, .01, .10);
      }
      for (const me of Object.values(parts)) { const gone = Math.max(...def.parts.filter(p => p.move).map(p => parts[p.id].open)); me.discs.forEach(m => { m.uniforms.uShow.value = soft(gone, .002, .05); }); me.inside.forEach(([m, tell, show]) => { const at = tell === undefined ? 0 : soft(q, STOPS[tell] - 4, STOPS[tell] + 14) * (1 - soft(q, STOPS[tell] + STAY, STOPS[tell] + STAY + 12)); m.uniforms.uShow.value = soft(gone, .1, .5) * mix(show ?? .62, 1, at); m.uniforms.uDraw.value = 1; m.uniforms.uWarm.value = at * .9; }); }
      if (wayMesh) { const pos = wayMesh.geometry.attributes.position, to = wayMesh.geometry.attributes.aTo; pins.forEach((id, i) => { const { at } = parts[id]; for (let c = 0; c < 4; c++) { const n = i * 4 + c, x = wayHome[n * 3], y = wayHome[n * 3 + 1], z = wayHome[n * 3 + 2]; to.setXYZ(n, x + at.x, y + at.y, z + at.z); } }); to.needsUpdate = true; wayInk.uniforms.uShow.value = soft(o, .02, .12); wayMesh.visible = o > .015; }
      if (dimMesh) { dimInk.uniforms.uDraw.value = soft(q, 246, 280); dimInk.uniforms.uShow.value = 1 - soft(q, OPEN[0] - 2, OPEN[0] + 12); dimMesh.visible = q < OPEN[0] + 12; }
      uniformsOf.forEach(u => { u.uView.value.set(store.w / 2, store.h / 2); u.uWide.value = size; });
    },
    // where everything the words speak about is on the screen now
    point(camera, to) {
      const see = (p, x) => { spot.project(camera); p.x = (spot.x + 1) / 2 * store.w; p.y = (1 - spot.y) / 2 * store.h; p.ok = spot.z < 1; return p; };
      to.notes ??= []; to.tags ??= []; to.dims ??= []; anchors.notes.forEach((a, i) => { spot.copy(a.home).add(parts[a.id].at); see(to.notes[i] ??= { id: a.id }); }); anchors.tags.forEach((a, i) => { spot.copy(a.home).add(parts[a.id].at); const p = see(to.tags[i] ??= { id: a.id }); p.real = parts[a.id].real; p.open = parts[a.id].open; }); anchors.dims.forEach((a, i) => { spot.copy(a); see(to.dims[i] ??= {}); });
    },
  };
}

const bitmap = (url, colour) => new Promise((done, fail) => new ImageBitmapLoader().setOptions({ premultiplyAlpha: colour ? 'premultiply' : 'none', colorSpaceConversion: 'none' }).load(url, done, undefined, fail));
const texture = async (name, colour) => { const t = new Texture(await bitmap(`/media/straton/parts/${name}${store.small ? '-small' : ''}.webp`, colour)); if (!colour) t.format = RedFormat; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
const asked = {}; export const machines = {};
/** Fetches one machine's pictures and builds it. From then on it is in `machines` */
export const fetchMachine = id => (asked[id] ??= DRAWINGS[id] ? Promise.all([texture(id, true), texture(`${id}-lines`, false)]).then(t => { machines[id] = build(...DRAWINGS[id], t); return machines[id]; }) : Promise.reject(new Error(`no drawing of ${id}`)));

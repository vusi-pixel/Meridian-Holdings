// A real F-35 comes apart as you scroll, and goes back together. The aircraft is one photograph (apart-parts.js): every part is cut from it
// along the aircraft's own panel lines, laid on a simple surface at its true place in space, and seen through the photograph's own camera.
// While everything is in place the result is the photograph itself; when a part moves, it moves in depth, as it would in front of a lens.
// What the gaps show are photographs too: the real engine, wing skin, frames, pipes and radar of the same type (credits in brand/source/README.md).
// Before it opens, a gold edge turns its skin into a drawing on blue paper, like the machines of the five systems (blueprint.js). What a note speaks
// about is real again, and a second edge brings back the rest.
import { use } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Float32BufferAttribute, FrontSide, Group, ImageBitmapLoader, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, Quaternion, RedFormat, ShaderMaterial, ShapeUtils, Texture, Vector2, Vector3, Vector4 } from 'three';
import { ARCH, BAY, BODY, BOXES, CAMERA, CANOPY, ENGINE, GLASS, PARTS, PHOTO, TILES, WALLS, WING_SKIN } from './apart-parts.js';
import { sheet as grid, PAPER } from './blueprint.js';
import { path, curve } from './shots.js';
import { store, clamp, span, soft, mix } from './store.js';

// ---------- from the photograph into space ----------
const R = CAMERA.turn, E = CAMERA.eye, MX = PHOTO.w / 2, MY = PHOTO.h / 2, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ray = (u, v) => { const a = (u - MX) / CAMERA.f, b = (MY - v) / CAMERA.f; return [0, 1, 2].map(i => R[0][i] * a + R[1][i] * b - R[2][i]); };
const along = (d, t) => [E[0] + d[0] * t, E[1] + d[1] * t, E[2] + d[2] * t];
const flat = (n, p) => { const far = dot(n, p) - dot(n, E); return (u, v) => { const d = ray(u, v); return along(d, far / dot(n, d)); }; };
const through = (a, b, c) => { const p = b.map((x, i) => x - a[i]), q = c.map((x, i) => x - a[i]); return flat([p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], a); };
const section = s => { let i = 0; while (i < BODY.length - 2 && s > BODY[i + 1][0]) i++; const a = BODY[i], b = BODY[i + 1], t = clamp((s - a[0]) / (b[0] - a[0])); return [1, 2, 3, 4].map(k => a[k] + (b[k] - a[k]) * t); };
const LAST = BODY.at(-1)[0];
const depthIn = ([x, y, z]) => { const s = -x, [w, top, low, n] = section(clamp(s, .02, LAST)), h = (top - low) / 2; return Math.abs(z / w) ** n + Math.abs((y - (top + low) / 2) / h) ** n - 1 + (s < 0 ? -s * 3 : s > LAST ? (s - LAST) * 2 : 0); };
// The nearest point of the body on the line of sight; beside the body, the point where the line passes closest to it
function onBody(u, v) {
  const d = ray(u, v), g = t => depthIn(along(d, t)); let low = 9e9, at = 0;
  for (let t = 42; t < 62; t += .2) {
    const f = g(t); if (f < 0) { let a = t - .2, b = t; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (g(m) < 0) b = m; else a = m; } return along(d, b); }
    if (f < low) { low = f; at = t; }
  }
  let a = at - .2, b = at + .2; for (let k = 0; k < 12; k++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (g(p) < g(q)) b = q; else a = p; } return along(d, (a + b) / 2);
}
const FIN = [[-13.332, 2.299, -2.2], [-14.594, 2.299, -2.2], [-11.263, .333, -1.478]];
const ON = { body: onBody, wing: flat([0, 1, 0], [0, .025, 0]), tail: flat([0, 1, 0], [0, .312, 0]), finN: through(...FIN), finF: through(...FIN.map(([x, y, z]) => [x, y, -z])), chin: flat(R[2], [-1.95, -.62, -.1]) };
// How far along the aircraft a point of the photograph lies: 0 at the nose, 1 at the end of the tail. Both gold edges travel this way
const seenAt = ([x, y, z]) => { const d = [x - E[0], y - E[1], z - E[2]], k = -CAMERA.f / dot(R[2], d); return [MX + dot(R[0], d) * k, MY - dot(R[1], d) * k]; };
const NOSE = seenAt([0, 0, 0]), TAIL = seenAt([-15.2, 0, 0]), DU = TAIL[0] - NOSE[0], DV = TAIL[1] - NOSE[1], LONG = DU * DU + DV * DV, run = (u, v) => ((u - NOSE[0]) * DU + (v - NOSE[1]) * DV) / LONG;
const UV = (u, v) => [(u - PHOTO.left) / PHOTO.cw, (v - PHOTO.top) / PHOTO.ch];

// A shape drawn on the photograph, cut into small triangles so that it can follow a curved surface. Two triangles that share an edge split it alike, so no gaps
function mesh(line, holes, step, surface) {
  const pts = [line, ...holes].flat().map(p => [...p]); let faces = ShapeUtils.triangulateShape(line.map(p => new Vector2(...p)), holes.map(h => h.map(p => new Vector2(...p))));
  for (let round = 0; round < 12; round++) {
    const cut = new Map(), key = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a), half = (a, b) => { const k = key(a, b); if (!cut.has(k)) { const p = pts[a], q = pts[b]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) <= step) cut.set(k, -1); else { cut.set(k, pts.length); pts.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); } } return cut.get(k); };
    const next = []; let split = false;
    for (const [a, b, c] of faces) {
      const x = half(a, b), y = half(b, c), z = half(c, a), n = (x >= 0) + (y >= 0) + (z >= 0); if (n) split = true;
      if (!n) next.push([a, b, c]); else if (n === 3) next.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]);
      else { const [p, q, r, h1, h2] = n === 1 ? (x >= 0 ? [a, b, c, x] : y >= 0 ? [b, c, a, y] : [c, a, b, z]) : z < 0 ? [a, b, c, x, y] : x < 0 ? [b, c, a, y, z] : [c, a, b, z, x]; if (n === 1) next.push([p, h1, r], [h1, q, r]); else next.push([h1, q, h2], [p, h1, h2], [p, h2, r]); }
    }
    faces = next; if (!split) break;
  }
  return shape(pts.map(p => surface(...p)), pts.map(p => UV(...p)), faces);
}
function shape(points, uvs, faces, dark) {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(points.flat(), 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs.flat(), 2)); g.setAttribute('aDark', new Float32BufferAttribute(dark ?? points.map(() => 0), 1));
  g.setIndex(new BufferAttribute(new Uint16Array(faces.flat()), 1)); return g;
}
const strip = (n, per = 2) => { const f = []; for (let i = 0; i < n - 1; i++) { const a = i * per; f.push([a, a + 1, a + per], [a + 1, a + per + 1, a + per]); } return f; };
const sheet = (x, y) => [x / 2048, y / 2048];
const middle = line => { const n = line.length; return [line.reduce((s, p) => s + p[0], 0) / n, line.reduce((s, p) => s + p[1], 0) / n]; };

// ---------- how things look ----------
const blend = { transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor };
const vertex = 'attribute float aDark; varying vec2 vUv; varying float vDark; varying vec3 vP; void main() { vUv = uv; vDark = aDark; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
// The photographs were taken in different light. This brings them together: less colour, blue taken out of the shadows, brights held down
const tone = `vec3 tone(vec3 c, float keep) { float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l) * vec3(.965, .99, 1.035), c, keep); c = mix(c, c * c * (3. - 2. * c), .42); return c * mix(vec3(.90, .93, .98), vec3(.80, .805, .82), l); }`;
const paint = (map, keep, extra = '') => new ShaderMaterial({ ...blend, side: DoubleSide, uniforms: { uMap: { value: map }, uShow: { value: 1 }, uLit: { value: 1 }, uClear: { value: 0 } }, vertexShader: vertex,
  fragmentShader: `uniform sampler2D uMap; uniform float uShow, uLit, uClear; varying vec2 vUv; varying float vDark; varying vec3 vP; ${tone}
    void main() { vec4 t = texture2D(uMap, vUv); vec3 c = tone(t.rgb / max(t.a, .002), ${keep}) * uLit; float a = t.a * uShow; ${extra} gl_FragColor = vec4(c * a, a); }` });

// The skin: the photograph, or the drawing made from it. uGo and uBack: how far the two gold edges have come. uSpot: a round place that is real already (where, how far, how bright its rim)
const skinned = (map, ink, edge, extra = '') => {
  const m = paint(map, '.33', `float s = dot(vec3(vUv, 1.), vec3(${[PHOTO.cw * DU / LONG, PHOTO.ch * DV / LONG, run(PHOTO.left, PHOTO.top)].map(n => n.toFixed(5))})), e = s - uGo, g = s - uBack, plan = smoothstep(.014, -.014, e) * smoothstep(-.014, .014, g), warm = 0.;
      vec2 at = vUv * vec2(${(PHOTO.cw / 1000).toFixed(3)}, ${(PHOTO.ch / 1000).toFixed(3)}); float d = length(at - uSpot.xy) - uSpot.z; plan *= smoothstep(-.012, .012, d); warm += exp(-d * d * 2600.) * uSpot.w;
      vec3 raw = t.rgb / max(t.a, .002); c = mix(c, paper(dot(raw, vec3(.299, .587, .114)) * 1.12) + vec3(.52, .74, .96) * texture2D(uInk, vUv).r * .9, plan);
      warm += exp(-e * e * 5200.) + exp(-g * g * 5200.); c += (vec3(1., .80, .46) * warm + vec3(.52, .37, .17) * (exp(-e * e * 210.) + exp(-g * g * 210.))) * .9; ${extra}`);
  m.fragmentShader = `uniform sampler2D uInk; uniform float uGo, uBack; uniform vec4 uSpot; ${PAPER}\n` + m.fragmentShader; Object.assign(m.uniforms, edge, { uInk: { value: ink } }); return m;
};

const sided = (m, side) => { const n = new ShaderMaterial({ ...blend, side, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader }); n.uniforms = m.uniforms; return n; };

// Lines of one width on the screen, whatever their distance. kind 0: a panel line that travels with its part; 1: dashes from a part's place to the part; 2: from a sensor to the pilot
const LINES = `attribute vec3 aTo; attribute vec4 aSet; attribute vec3 aRun; uniform vec3 uMove[${PARTS.length + 3}]; uniform vec2 uView; uniform float uWide; varying float vSide, vAt, vKind;
  void main() { int k = int(aSet.x + .5); vKind = aSet.y; vSide = aSet.z; vAt = mix(aRun.x, aRun.y, aSet.w); vec3 m = uMove[k], a = position, b = aTo;
    if (vKind < .5) { a += m; b += m; } else if (vKind < 1.5) { b = a + m * aRun.y; a += m * aRun.x; }
    vec4 p = projectionMatrix * modelViewMatrix * vec4(a, 1.), q = projectionMatrix * modelViewMatrix * vec4(b, 1.); vec2 d = (q.xy / q.w - p.xy / p.w) * uView; d = length(d) > .0001 ? normalize(d) : vec2(1., 0.);
    float w = uWide * (vKind < .5 ? 1. : vKind < 1.5 ? .42 : 1.25); vec4 e = aSet.w < .5 ? p : q; e.xy += (vec2(-d.y, d.x) * aSet.z + d * (aSet.w * 2. - 1.) * (vKind > .5 && vKind < 1.5 ? 0. : .35)) * w / uView * e.w; gl_Position = e; }`;
const ruled = () => new ShaderMaterial({ ...blend, side: DoubleSide, uniforms: { uMove: { value: [...PARTS, 0, 0, 0].map(() => new Vector3()) }, uView: { value: new Vector2(1, 1) }, uWide: { value: 2 }, uSweep: { value: -1 }, uBack: { value: -1 }, uDash: { value: 0 }, uTime: { value: 0 }, uJoin: { value: 0 } }, vertexShader: LINES,
  fragmentShader: `uniform float uSweep, uBack, uDash, uTime, uJoin; varying float vSide, vAt, vKind;
    void main() { float a, edge = 1. - smoothstep(.35, 1., abs(vSide)); vec3 c = vec3(.95, .76, .40);
      if (vKind < .5) { float d = vAt - uSweep, b = vAt - uBack, w = max(exp(-d * d * 190.), exp(-b * b * 190.)); a = max(w, step(d, 0.) * step(0., b) * .86) * edge; c = mix(vec3(.64, .82, 1.), mix(c, vec3(1., .93, .75), w * w), w); }
      else if (vKind < 1.5) { a = uDash * edge * .62; c = vec3(.68, .72, .78); }
      else { float k = fract(vAt * 1.1 - uTime * .42 + aSeed()); a = step(1. - uJoin, 1. - vAt * .999) * (.42 + .6 * exp(-pow((k - .5) * 7., 2.))) * edge; c = mix(vec3(.90, .70, .36), vec3(1., .95, .82), exp(-pow((k - .5) * 9., 2.))); }
      gl_FragColor = vec4(c * a, a * .55); }`.replace(' + aSeed()', '') });
function rules(segments) {   // [from, to, part, kind, run from, run to]
  const p = [], to = [], set = [], run = [], f = []; segments.forEach(([a, b, part, kind, s, e], i) => { for (const [side, end] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(...a); to.push(...b); set.push(part, kind, side, end); run.push(s, e, 0); } const n = i * 4; f.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aTo', new Float32BufferAttribute(to, 3)); g.setAttribute('aSet', new Float32BufferAttribute(set, 4)); g.setAttribute('aRun', new Float32BufferAttribute(run, 3)); g.setIndex(f); return g;
}

const bitmap = name => new Promise((done, fail) => new ImageBitmapLoader().setOptions({ premultiplyAlpha: name === 'lines' ? 'none' : 'premultiply', colorSpaceConversion: 'none' }).load(`/media/straton/apart/${name}${store.small && name !== 'radar' ? '-small' : ''}.webp`, done, undefined, fail));
const texture = async name => { const t = new Texture(await bitmap(name)); if (name === 'lines') t.format = RedFormat; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };

// ---------- the scene ----------
const HELMET = onBody(1345, 1478), AXLE = -8.4, PIVOT = new Vector3(-8, .2, 0);
const base = new Quaternion().setFromRotationMatrix(new Matrix4().set(R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, 0, 0, 0, 1));

function build([skin, under, inside, radar, lined]) {
  const root = new Group(), index = Object.fromEntries(PARTS.map((p, i) => [p.id, i])), parts = {}, add = (geometry, material, order, of = null, side) => { const m = new Mesh(geometry, side === undefined ? material : sided(material, side)); m.renderOrder = order; m.frustumCulled = false; root.add(m); (parts[of] ??= []).push(m); return m; };
  const ORDER = { tailF: 10, finF: 12, aftF: 16, skinF: 19, flapF: 18, hull: 34, tailN: 40, finN: 42, aftN: 46, skinN: 49, flapN: 48, eye: 54, nose: 60, coverUp: 56, coverLow: 57, canopy: 64 };
  const place = (u, v) => ({ value: new Vector4((u - PHOTO.left) / 1000, (v - PHOTO.top) / 1000, -1, 0) }), edge = { uGo: { value: -1 }, uBack: { value: -1 }, uSpot: place(1330, 1540) }, eyeEdge = { ...edge, uSpot: place(955, 2130) }, leaf = grid(); leaf.renderOrder = 1.5; root.add(leaf);   // the round places: the cockpit on the aircraft, and all of the infrared eye
  const photo = skinned(skin, lined, edge), eyed = skinned(skin, lined, eyeEdge), below = skinned(under, lined, edge), insides = extra => paint(inside, '.62', extra), sheets = [];

  const pool = new ShaderMaterial({ ...blend, uniforms: { uAt: { value: new Vector2() }, uFar: { value: 1.7 } }, vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform vec2 uAt; uniform float uFar; varying vec2 vP; void main() { vec2 d = (vP - uAt) * vec2(uFar, 1.); float g = exp(-dot(d, d) * .62), n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; gl_FragColor = vec4(max(vec3(0.), vec3(.092, .108, .132) * g + n * .008), 0.); }' });
  const backing = add(shape([[-1, -1, 0], [3, -1, 0], [-1, 3, 0]], [[0, 0], [0, 0], [0, 0]], [[0, 1, 2]]), pool, 1);

  // the photograph in one piece, for as long as everything is in its place
  const whole = add(mesh([[560, 220], [4000, 220], [4000, 2280], [560, 2280]], [], 4000, flat(R[2], [-8, .2, 0])), photo, 8, 'whole');
  PARTS.forEach(p => { if (p.line && p.id !== 'canopy') p.mesh = add(mesh(p.line, p.holes ?? [], p.step ?? 300, ON[p.on]), p.map === 'under' ? below : p.id === 'eye' ? eyed : photo, ORDER[p.id], p.id); });

  // the canopy: its frame and arch stay solid, its glass turns into real glass as it lifts, and the cockpit it covered stays where it was
  add(mesh(CANOPY, [GLASS], 48, onBody), photo, 65, 'canopy'); add(mesh(ARCH, [], 48, onBody), photo, 66, 'canopy');
  const glass = skinned(skin, lined, edge, 'float f = vUv.x * 3.1 + vUv.y * 4.4, h = exp(-pow((fract(f * 1.7) - .5) * 5., 2.)); vec3 tint = mix(vec3(.30, .27, .20), vec3(.78, .84, .92), h * .8); a = mix(a, t.a * (.13 + h * .30), uClear); c = mix(c, tint, uClear);');
  add(mesh(GLASS, [], 48, onBody), glass, 64, 'canopy'); add(mesh(CANOPY.map(([u, v]) => { const [cu, cv] = [1330, 1570]; return [cu + (u - cu) * 1.012, cv + (v - cv) * 1.012]; }), [], 48, onBody), below, 33, 'still');

  // walls: real structure, running down (or in) from a cut and darker the deeper it goes
  const deep = insides('c *= mix(1.02, .16, pow(vDark, .8));'); sheets.push(deep);
  const wall = (line, on, drop, [x, y, w, h], times, dir = [0, -1, 0]) => {
    const at = line.map(p => ON[on](...p)), len = [0]; at.forEach((p, i) => { if (i) len.push(len[i - 1] + Math.hypot(...p.map((c, k) => c - at[i - 1][k]))); });
    const whole = len.at(-1), n = times * 6, pts = [], uvs = [], dark = [], faces = [];
    for (let k = 0; k <= n; k++) {
      const s = k / n, d = s * whole; let i = 0; while (i < len.length - 2 && d > len[i + 1]) i++; const t = (d - len[i]) / (len[i + 1] - len[i]), p = at[i].map((c, j) => c + (at[i + 1][j] - c) * t), go = mix(drop[0], drop[1], s), turn = Math.floor(Math.min(s * times, times - 1e-6)), f = s * times - turn, u = x + w * (turn % 2 ? 1 - f : f);
      for (const [q, dk] of [[0, 0], [.5, .4], [1, 1]]) { pts.push(p.map((c, j) => c + dir[j] * go * q)); uvs.push(sheet(u, y + h * q)); dark.push(dk); }
      if (k) { const a = (k - 1) * 3; for (const o of [0, 1]) faces.push([a + o, a + o + 1, a + o + 3], [a + o + 1, a + o + 4, a + o + 3]); }
    }
    return shape(pts, uvs, faces, dark);
  };
  WALLS.forEach(w => add(wall(w.line, w.on, w.deep, TILES[w.tile], w.times), deep, w.of ? (w.of.endsWith('N') ? 45 : 15) : 35, w.of ?? 'still'));
  // the opening in the back: pipes on its floor, frames round its rim
  const down = p => { const q = onBody(...p); return [q[0], q[1] - .62, q[2] * .9]; }, floor = mesh(BAY, [], 120, onBody); { const p = floor.attributes.position, u = floor.attributes.uv, [x, y, w, h] = TILES.pipes; for (let i = 0; i < p.count; i++) { const a = (p.getX(i) + 13) / 5.4, b = (p.getZ(i) + 1.7) / 2.7; p.setY(i, p.getY(i) - .62); p.setZ(i, p.getZ(i) * .9); u.setXY(i, ...sheet(x + clamp(1 - a) * w, y + clamp(1 - b) * h)); } }
  const gloom = insides('c *= .44;'); sheets.push(gloom); add(floor, gloom, 20, 'still');
  const rim = [], ruv = [], rd = []; [...BAY, BAY[0]].forEach((p, i) => { const a = onBody(...p), b = down(p), [x, y, w, h] = TILES.ribs, u = x + w * Math.abs((i * .23) % 2 - 1); rim.push(a, b); ruv.push(sheet(u, y + h * .55), sheet(u, y + h * .8)); rd.push(.12, 1); }); add(shape(rim, ruv, strip(BAY.length + 1), rd), deep, 32, 'still', BackSide);
  // the wing under its grey skin is the real one, still in the green it is built in. Four corners of each picture say how one lies on the other
  const lay = (from, to) => { const m = [], r = []; from.forEach(([x, y], i) => { const [u, v] = to[i]; m.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); r.push(u, v); }); for (let i = 0; i < 8; i++) { let p = i; for (let j = i; j < 8; j++) if (Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j; [m[i], m[p]] = [m[p], m[i]]; [r[i], r[p]] = [r[p], r[i]]; for (let j = 0; j < 8; j++) if (j !== i) { const f = m[j][i] / m[i][i]; for (let k = i; k < 8; k++) m[j][k] -= f * m[i][k]; r[j] -= f * r[i]; } } const h = r.map((v, i) => v / m[i][i]); return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; }; };
  const green = insides('c *= vec3(.86, .94, .90) * .88;'); sheets.push(green);
  BOXES.forEach(b => { const g = mesh(b.line, [], 160, ON.wing), u = g.attributes.uv, k = lay(b.line, WING_SKIN), [x, y, w, h] = TILES.wing; for (let i = 0; i < u.count; i++) { const [a, c] = k(u.getX(i) * PHOTO.cw + PHOTO.left, u.getY(i) * PHOTO.ch + PHOTO.top); u.setXY(i, ...sheet(x + (a - 100) / 1300 * w, y + c / 1270 * h)); } add(g, green, b.of.endsWith('N') ? 44.5 : 14.5, b.of); });

  // the radar behind the nose, and the frame it stands in front of
  const disc = (x, r, y, map) => { const pts = [[x, y, 0]], uvs = [[.5, .5]], f = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; pts.push([x, y + Math.sin(a) * r, Math.cos(a) * r]); uvs.push([.5 + Math.cos(a) * .5, .5 + Math.sin(a) * .5]); if (i) f.push([0, i, i + 1]); } return shape(pts, uvs.map(map ?? (u => u)), f); };
  const plate = insides('float r = length(vP.yz - vec2(.05, 0.)) / .52; c *= .55 * smoothstep(1., .75, r) + .28; a *= smoothstep(1., .985, r);'); sheets.push(plate); add(disc(-1.42, .53, .05, ([u, v]) => { const [x, y, w, h] = TILES.frame; return sheet(x + w * u, y + h * (1 - v)); }), plate, 50, 'still');
  const face = paint(radar, '.9', 'float r = length(vUv - .5) * 2.; c = mix(c * 1.1, vec3(.80, .81, .83) * (.50 - .34 * (vUv.y - .5) * 2.), smoothstep(.93, .945, r)); a = smoothstep(1., .985, r) * uShow;');
  add(disc(-1.3, .43, .04, ([u, v]) => [u, 1 - v]), face, 53, 'radar'); { const ring = []; const uvs = [], dk = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; for (const x of [-1.3, -1.52]) { ring.push([x, .04 + Math.sin(a) * .43, Math.cos(a) * .43]); uvs.push(sheet(TILES.plate[0] + 200 + 80 * Math.sin(a), TILES.plate[1] + 60)); dk.push(x > -1.4 ? .1 : .62); } } add(shape(ring, uvs, strip(49), dk), deep, 52, 'radar', BackSide); }

  // the engine, from a photograph of the real one, bent round into a body
  const steel = insides('c *= vDark; '); sheets.push(steel); const T = TILES.engine, mid = ENGINE.mid, round = (from, to, order) => {
    const pts = [], uvs = [], dk = [], n = 40; for (let i = from; i <= to; i++) for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, s = Math.sin(a), up = mid - ENGINE.top[i], lo = ENGINE.low[i] - mid, r = s >= 0 ? up : lo, side = Math.min(up, lo * 1.02); pts.push([AXLE - (ENGINE.x[i] - ENGINE.front) / ENGINE.perMetre, .02 + r * s / ENGINE.perMetre, -side * Math.cos(a) / ENGINE.perMetre]);
      uvs.push(sheet(T[0] + (ENGINE.x[i] - ENGINE.left) / ENGINE.w * T[2], T[1] + (mid - r * s * .965 - ENGINE.topAt) / ENGINE.h * T[3])); dk.push(.72 + .42 * Math.max(0, s) - .22 * Math.max(0, -s)); }
    const f = [], w = n + 1; for (let i = 0; i < to - from; i++) for (let k = 0; k < n; k++) { const a = i * w + k; f.push([a, a + w, a + 1], [a + 1, a + w, a + w + 1]); } add(shape(pts, uvs, f, dk), steel, order, 'engine', FrontSide); };
  round(4, ENGINE.x.length - 1, 22);
  const fan = paint(null, '1.', ''); fan.fragmentShader = `uniform float uShow, uLit, uClear; varying vec2 vUv; void main() { vec2 p = (vUv - .5) * 2.; float r = length(p), a = atan(p.y, p.x) + r * .55 + uClear; float b = fract(a / 6.28318 * 28.), l = .5 + .5 * dot(normalize(p + .001), vec2(-.55, .8));
    vec3 c = vec3(.17, .18, .20) + vec3(.62, .63, .64) * pow(1. - b, 1.5) * (.28 + .72 * l) * smoothstep(.18, .5, r); c *= smoothstep(1.04, .55, r) * .75 + .25; c = mix(c, vec3(.74, .75, .76) * (.45 + .6 * l), smoothstep(.93, .95, r)); c = mix(c, vec3(.10, .11, .12), smoothstep(.30, .285, r) * .85); float o = smoothstep(1., .985, r) * uShow; gl_FragColor = vec4(c * uLit * o, o); }`;
  add(disc(AXLE - .04, .585, -.02), fan, 23, 'engine'); { const pts = [[AXLE + .26, .0, 0]], uvs = [sheet(30, 250)], dk = [1.15], f = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2; pts.push([AXLE - .02, Math.sin(a) * .15, -Math.cos(a) * .15]); uvs.push(sheet(40, 230 - 30 * Math.sin(a))); dk.push(.55 + .55 * Math.max(0, Math.sin(a) * .8 + Math.cos(a) * .4)); if (i) f.push([0, i, i + 1]); } const cone = insides('c = vec3(.66, .67, .69) * vDark; a = 1. * uShow;'); sheets.push(cone); add(shape(pts, uvs, f, dk), cone, 24, 'engine', FrontSide); }

  // lines: panel lines, the way each part has come, and later what each sensor hands to the pilot
  const seams = [], dashes = []; PARTS.forEach((p, i) => { if (!p.line || p.id === 'hull') return; const on = ON[p.on], l = p.seam ?? p.line; for (let k = 0; k < l.length - (p.seam ? 1 : 0); k++) { const a = l[k], b = l[(k + 1) % l.length], n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 90)); for (let j = 0; j < n; j++) { const q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s = q(j / n), e = q((j + 1) / n); seams.push([on(...s), on(...e), i, 0, run(...s), run(...e)]); } } });
  GLASS.forEach((a, k) => { const b = GLASS[(k + 1) % GLASS.length]; seams.push([onBody(...a), onBody(...b), index.canopy, 0, run(...a), run(...b)]); });
  const EXTRA = { radar: PARTS.length, engine: PARTS.length + 1 }, dash = (from, part) => { for (let k = 0; k < 22; k++) dashes.push([from, from, part, 1, k / 26, (k + .5) / 26]); };
  ['tailF', 'finF', 'skinF', 'flapF', 'coverUp', 'coverLow', 'tailN', 'finN', 'skinN', 'flapN', 'aftN', 'aftF', 'eye', 'canopy'].forEach(id => { const p = PARTS[index[id]]; dash(ON[p.on](...middle(p.line)), index[id]); }); dash([-.6, .02, 0], index.nose); dash([AXLE - .1, .02, 0], EXTRA.engine);
  const line = ruled(), lines = add(rules(seams), line, 70), ways = add(rules(dashes), line, 52.5);
  const JOIN = 5, STEPS = 30, joined = add(rules(Array.from({ length: JOIN * STEPS }, (_, i) => [[0, 0, 0], [0, 0, 0], PARTS.length + 2, 2, (i % STEPS) / STEPS, (i % STEPS + 1) / STEPS])), line, 72);
  const glow = new ShaderMaterial({ ...blend, uniforms: { uOn: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uOn; varying vec2 vUv; void main() { float r = length(vUv - .5) * 2.; float a = uOn * (exp(-r * r * 9.) * .85 + exp(-r * r * 90.)); gl_FragColor = vec4(vec3(1., .82, .5) * a, a * .3); }' }), light = add(shape([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 1, 2], [0, 2, 3]]), glow, 71); light.quaternion.copy(base); light.position.set(...HELMET);

  // where each part is, for a given opening between 0 and 1
  const extra = [{ id: 'radar', move: [.85, 0, 0], when: [.08, .22] }, { id: 'engine', move: [-7.1, .75, 0], when: [.52, .76] }], every = [...PARTS, ...extra], byId = Object.fromEntries(every.map(p => [p.id, { ...p, at: new Vector3() }]));
  const settle = open => { for (const p of Object.values(byId)) { p.at.set(0, 0, 0); if (p.move) p.at.fromArray(p.move).multiplyScalar(soft(open, ...p.when)); } for (const p of Object.values(byId)) if (p.with) p.at.add(byId[p.with].at); };
  const from = [[-1.25, .04, 0, 'radar'], [...ON.chin(955, 2136), 'eye'], [...onBody(1028, 1787), null], [...onBody(2210, 1500), null], [...onBody(2900, 1250), null]], hold = new Vector3();
  return { root, byId,
    frame(q, time, ratio) {
      const open = OPEN(q), rest = open < .0005; settle(open);
      whole.visible = rest; for (const [id, list] of Object.entries(parts)) if (id !== 'whole' && id !== 'null') list.forEach(m => { m.visible = !rest; if (byId[id]) m.position.copy(byId[id].at); });
      root.position.set(FLY(q), Math.sin(time * .6) * .05 * (1 - soft(open, 0, .1)), 0);
      glass.uniforms.uClear.value = soft(open, .25, .29); fan.uniforms.uClear.value = -time * .5;
      const u = line.uniforms; every.forEach((p, i) => u.uMove.value[i].copy(byId[p.id].at)); u.uView.value.set(store.w / 2, store.h / 2); u.uWide.value = store.small ? 1.5 : 1.9; u.uTime.value = time;
      const sweep = span(q, 118, 178); u.uSweep.value = edge.uGo.value = mix(-.2, 1.55, sweep); u.uBack.value = edge.uBack.value = mix(-.2, 1.55, span(q, 462, 514)); u.uDash.value = soft(open, .02, .12); u.uJoin.value = soft(q, 505, 552) * (1 - soft(q, 604, 628)); lines.visible = q > 112 && q < 518; ways.visible = open > .02; pool.uniforms.uFar.value = Math.max(1, store.w / store.h); pool.uniforms.uAt.value.set(store.upright ? 0 : .12, store.upright ? .25 : .05); joined.visible = light.visible = u.uJoin.value > .001; glow.uniforms.uOn.value = u.uJoin.value * (.8 + .2 * Math.sin(time * 2.4));
      [[eyeEdge, 262, .24], [edge, 324, .40]].forEach(([e, from, far]) => { const g = soft(q, from, from + 24), at = e.uSpot.value; at.z = g > 0 ? far * g : -1; at.w = Math.sin(Math.PI * g); });   // it turns real while its note arrives
      { const p = leaf.material.uniforms; p.uShow.value = soft(q, 118, 176) * (1 - soft(q, 612, 676)); leaf.visible = p.uShow.value > .002; p.uSize.value.set(store.w, store.h); p.uAt.value.set(...VIEW.at); p.uZoom.value = VIEW.zoom; p.uRatio.value = ratio; }
      if (joined.visible) {   // from each sensor, wherever it now is, over the aircraft to the pilot's helmet
        const p = joined.geometry.attributes.position, to = joined.geometry.attributes.aTo; let n = 0;
        from.forEach(([x, y, z, of]) => { hold.set(x, y, z); if (of) hold.add(byId[of].at); const far = hold.distanceTo(v.set(...HELMET)), rise = .22 * far + .2, at = s => [mix(hold.x, HELMET[0], s), mix(hold.y, HELMET[1], s) + Math.sin(Math.PI * s) * rise, mix(hold.z, HELMET[2], s)]; for (let k = 0; k < STEPS; k++) { const a = at(k / STEPS), b = at((k + 1) / STEPS); for (let c = 0; c < 4; c++) { p.setXYZ(n, ...a); to.setXYZ(n, ...b); n++; } } }); p.needsUpdate = to.needsUpdate = true;
      }
    },
  };
}
const v = new Vector3(), VIEW = { at: [0, 0], zoom: 1 };
const OPEN = curve([[176, 0], [226, .17], [272, .245], [330, .42], [372, .52], [424, .745], [500, 1], [596, 1], [640, .6], [684, 0]]), COME = curve([[0, -44], [52, -11], [104, 0]]), GO = curve([[688, 0], [712, 5], [740, 46]]), FLY = q => (q < 300 ? COME(q) : GO(q));

let kit; export const fetchApart = () => (kit ??= Promise.all(['skin', 'under', 'inside', 'radar', 'lines'].map(texture)).then(build));
export function Apart() {
  const k = use(fetchApart());
  useFrame(({ clock, gl }) => { if (!(k.root.visible = store.chapter === 'apart')) return; k.frame(store.q.apart, clock.elapsedTime, gl.getPixelRatio()); const a = store.anchors.apart; if (a) SPOTS.forEach(([x, y, z, of], i) => { const p = a[i]; if (p) { p.x = k.root.position.x + x + (of ? k.byId[of].at.x : 0); p.y = k.root.position.y + y + (of ? k.byId[of].at.y : 0); p.z = z + (of ? k.byId[of].at.z : 0); } }); });
  return <primitive object={k.root} />;
}
// what the notes point at: the radar, the infrared eye, the helmet, the engine
const SPOTS = [[-1.28, .12, -.2, 'radar'], [...ON.chin(955, 2130), 'eye'], [...HELMET, null], [AXLE - 1.6, .2, -.4, 'engine']];

// ---------- the camera: always the photograph's own, moved across the picture, closer or further, and a few degrees round the aircraft ----------
// scroll position, point of the photograph in the middle of the screen, how many of its pixels span the screen, turn, tilt
const wide = path([[0, 0, 0, 5600, 1400, 1480], [104, 0, 0, 5400, 1340, 1490], [178, 0, 0, 5300, 1370, 1500], [226, 1.5, -.5, 2500, 1080, 1800], [256, 2, -.6, 2400, 1080, 1800], [284, 2.4, -1, 2300, 960, 2050], [304, 2.4, -1, 2350, 980, 2030], [340, 0, .6, 2600, 1300, 1330], [366, -.4, .8, 2650, 1330, 1310], [424, -2, 1, 5200, 2900, 1080], [452, -2.4, 1.2, 5300, 2920, 1080], [508, -4, 2, 6700, 3080, 1520], [600, 4, 1, 6500, 3060, 1520], [684, 0, 0, 5000, 2100, 1400], [740, 0, 0, 4700, 2000, 1450]].map(([q, yaw, pitch, across, cu, cv]) => [q, yaw, pitch, across, cu, cv]));
const tall = path([[0, 0, 0, 3000, 2200, 1500], [104, 0, 0, 2900, 2200, 1500], [178, 0, 0, 2800, 2200, 1480], [226, 1.5, -.5, 1300, 900, 1950], [256, 2, -.6, 1250, 900, 1950], [288, 2.4, -1, 1200, 880, 2080], [306, 2.4, -1, 1250, 900, 2060], [342, 0, .6, 1350, 1330, 1560], [366, -.4, .8, 1400, 1350, 1540], [424, -2, 1, 2300, 3100, 900], [452, -2.4, 1.2, 2350, 3150, 900], [508, -4, 2, 3800, 2450, 1330], [600, 4, 1, 3700, 2450, 1330], [684, 0, 0, 2900, 2200, 1450], [740, 0, 0, 2800, 2100, 1500]]);
const turn = new Quaternion(), tilt = new Quaternion(), roll = new Quaternion(), Y = new Vector3(0, 1, 0), X = new Vector3(), Z = new Vector3(0, 0, 1);
export function look(camera, q, mx, my) {
  const [yaw, pitch, across, cu, cv] = (store.upright ? tall : wide)(q), loose = soft(q, 186, 214) * (1 - soft(q, 660, 684)), rad = Math.PI / 180, k = store.w / across, r = store.upright ? 62 * rad : 0;   // upright screens: the picture is turned, so the aircraft stands along the screen
  X.set(R[0][0], 0, R[0][2]).normalize(); turn.setFromAxisAngle(Y, (yaw * loose + mx * 1.2 * loose) * rad); tilt.setFromAxisAngle(X, (pitch * loose + my * .8 * loose) * rad); turn.multiply(tilt); roll.setFromAxisAngle(Z, -r);
  camera.position.set(...E).sub(PIVOT).applyQuaternion(turn).add(PIVOT); camera.quaternion.copy(turn).multiply(base).multiply(roll);
  const dx = (cu - MX) * k, dy = -(cv - MY) * k, c = Math.cos(-r), s = Math.sin(-r), up = store.upright ? .13 * store.h : 0;   // the words stand in the lower part of an upright screen
  camera.fov = 2 * Math.atan(store.h / 2 / (CAMERA.f * k)) / rad; const x = dx * c + dy * s, y = dx * s - dy * c + up; camera.setViewOffset(store.w, store.h, x, y, store.w, store.h); VIEW.at = [x, -y]; VIEW.zoom = k;
}

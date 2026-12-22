/*
 * VXCapital: "Unfold"
 * Small blocks travel along a ledger grid into a folded crystal. The crystal opens facet by facet along the
 * logo's own fold lines and settles on the table as the mark; the name is laid down beside it.
 * World units: 100 px of the 3840x2160 artwork = 1. Origin = centre of the mark. The table is the z = -D plane.
 */
import { THREE, bezier, clamp, lerp, span, smooth, E, track, rgb, solid, glass, setLights, studio } from './engine.js';
import { RAD, V, bounds, adder, ink, tagline, cornerMarks } from './kit.js';

const C = [1288, 1015], D = .17, at = (x, y) => [(x - C[0]) / 100, (C[1] - y) / 100], GRID = 2.16, GX = 6.32;
const COLOR = { left: '#4a4bde', mid: '#3936a6', dark: '#262a73', right: '#393bac', x: '#3d3cc3', v: '#0e1a2c', bottom: '#0e1a2c' };
// what each glass lets through: violet for the indigo facets, smoke for the navy ones
const TINT = { left: V(.235, .225, .93), mid: V(.135, .12, .74), dark: V(.085, .085, .56), right: V(.15, .145, .80), x: V(.165, .15, .84), v: V(.040, .062, .185), bottom: V(.040, .062, .185) };
const INK = rgb('#0e1a2c'), SLATE = rgb('#4b5a6c');
const poly = p => 'M' + p.map(q => q.join(' ')).join('L') + 'Z';

const tip = [1281.6, 712.6], hub = [1202.9, 882.93], foot = [1271.95, 1317.3], k1 = [1319.76, 803.5], k2 = [1308.12, 1241.9], low = [1202.93, 1020.5];
const X1 = [1398.5, 961.6], X2 = [1398.5, 1069.4], V1 = [1202.93, 1069.4], V2 = [1202.93, 1196.25];
const PARTS = {
  x: { d: poly([tip, k1, X1, X2, k2, foot, [1227, 1238.3], [1364.1, 1015.5], [1237.06, 809]]), c: 'x' },
  arm: { d: poly([X1, [1450.7, 877.85], [1523.4, 877.85], [1436.15, 1015.5], [1523.4, 1153.15], [1450.7, 1153.15], X2]), c: 'x', on: 'x', hinge: [X1, X2] },
  right: { d: poly([tip, [1494.2, 860.1], [1433.6, 860.1], [1398.96, 914.99], k1]), c: 'right', on: 'x', hinge: [tip, k1] },
  left: { d: poly([tip, [1052.65, 905.5], [1140.12, 905.5], hub]), c: 'left', on: 'x', hinge: [hub, tip] },
  mid: { d: poly([[1140.12, 905.5], hub, low]), c: 'mid', on: 'left', hinge: [[1140.12, 905.5], hub] },
  dark: { d: poly([hub, [1225.51, 834], [1267.3, 902.96], low]), c: 'dark', on: 'mid', hinge: [hub, low] },
  bottom: { d: poly([[1398.68, 1115.17], [1433.45, 1171.1], [1493.8, 1171.1], foot, k2]), c: 'bottom', on: 'x', hinge: [k2, foot] },
  v1: { d: poly([[1052.75, 924.2], [1123.2, 924.2], V1, V2]), c: 'v', on: 'v', hinge: [V1, V2] },
  v2: { d: poly([V1, [1281.7, 926.2], [1318.95, 986.1], V2]), c: 'v', on: 'v', hinge: [V1, V2] },
};

const LAY = bezier(.34, .08, .08, 1);   // falls promptly, then settles slowly

export default function ({ w, h, logo, type }) {
  const tall = h > w, scene = new THREE.Scene(), corners = new URLSearchParams(location.search).get('corners') !== '0', add = adder(scene);
  const L = tall
    ? { mark: 1.16, word: { s: .8, x: 0, y: -5.55 }, tag: { s: .92, x: 0, y: -7.75, rows: [[0, 1], [2]] }, view: { x: 0, y: -2.35, h: 21.6 } }
    : { mark: 1, word: null, tag: { s: 1, x: 6.32, y: -3.67 }, view: { x: 6.32, y: -.33, h: 21.6 } };
  const END = L.view, HALF = END.h * w / h / 2;

  // ---------- table ----------
  const table = add(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: { uC: { value: new THREE.Vector2(END.x, END.y) }, uGrid: { value: 1 }, uGlow: { value: 1 }, uMask: { value: new THREE.Vector4(END.x, END.y, 9.6, 4.3) }, uMaskOn: { value: 0 }, uFar: { value: new THREE.Vector2(30, 120) }, uG0: { value: new THREE.Vector2(GX, 0) }, uPulse: { value: 0 }, uFog: { value: V(.982, .985, .995) } },
    vertexShader: 'varying vec3 vW; void main() { vec4 p = modelMatrix * vec4(position, 1.); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `precision highp float; varying vec3 vW; uniform vec2 uC, uFar, uG0; uniform float uGrid, uGlow, uMaskOn, uPulse; uniform vec4 uMask; uniform vec3 uFog;
      float line(float x, float s, float hw) { float d = abs(fract(x / s + .5) - .5) * s, f = fwidth(x); return clamp((hw + f * .5 - d) / f, 0., 1.) * min(1., hw * 2. / f + .35); }
      void main() {
        vec2 p = vW.xy; float r = length((p - uC) * vec2(.82, 1.)), far = smoothstep(uFar.x, uFar.y, distance(cameraPosition, vW));
        vec3 c = mix(vec3(.982, .985, .995), vec3(.835, .828, .968), exp(-r * r / 62.) * uGlow * .92);
        c = mix(c, vec3(.955, .955, .992), exp(-r * r / 7.) * uGlow * .55);
        vec2 m = abs(p - uMask.xy) / uMask.zw; float clear = mix(1., smoothstep(.82, 1.35, max(m.x, m.y)), uMaskOn);
        vec2 g = p - uG0; float a = max(line(g.x, ${GRID}, .0095), line(g.y, ${GRID}, .0095));
        c = mix(c, vec3(.62, .62, .78), a * uGrid * clear * (1. - far) * .30);
        vec2 q = (fract(g / ${GRID * 2} + .5) - .5) * ${GRID * 2}; float d = length(q), f = fwidth(d) + 1e-4;
        c = mix(c, vec3(.40, .38, .88), (1. - smoothstep(.052 - f, .052 + f, d)) * uGrid * clear * (1. - far) * .42);
        gl_FragColor = vec4(mix(c, uFog, far), 1.);
      }`,
  }), scene, -10);
  table.position.z = -D;

  const sky = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'void main() { gl_Position = vec4(position.xy, .9999, 1.); }', uniforms: { uFog: table.material.uniforms.uFog }, fragmentShader: 'uniform vec3 uFog; void main() { gl_FragColor = vec4(uFog, 1.); }' }), scene, -20);
  void sky;

  // ---------- soft shadows: every sub-frame lights the table from a few other directions ----------
  const RAYS = 4, shared = Array.from({ length: RAYS }, () => ({ uL: { value: V(0, 0, 1) }, uK: { value: 0 } }));
  const shadowMats = [V(.40, .36, .90), V(.34, .36, .52)].map(tint => Array.from({ length: RAYS }, (_, i) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, side: THREE.DoubleSide,
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: i + 1, stencilZPass: THREE.ReplaceStencilOp,
    uniforms: { ...shared[i], uTint: { value: tint } },
    vertexShader: `uniform vec3 uL; void main() { vec4 p = modelMatrix * vec4(position, 1.); p.xy -= uL.xy / uL.z * max(0., p.z + ${D.toFixed(3)}); p.z = ${(-D + .004).toFixed(4)}; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: 'precision highp float; uniform float uK; uniform vec3 uTint; void main() { gl_FragColor = vec4(mix(vec3(1.), uTint, uK), 1.); }',
  })));
  const casters = [];
  const cast = (mesh, tone = 0) => shadowMats[tone].forEach((m, i) => { const s = new THREE.Mesh(mesh.geometry, m); s.frustumCulled = false; s.renderOrder = 3 + i; s.matrixAutoUpdate = false; s.matrixWorldAutoUpdate = false; scene.add(s); casters.push({ s, mesh }); });

  // ---------- the mark ----------
  // glass is drawn twice: what it lets through, then what it reflects
  const pane = (geo, g, parent) => { const m = add(geo, g.mul, parent, 10), r = add(geo, g.add, m, 11); m.userData = { g, r }; return m; };
  const mark = new THREE.Group(), markV = new THREE.Group(); mark.scale.setScalar(L.mark); mark.add(markV); scene.add(mark);
  const flap = {}, seats = { v: markV };
  for (const [id, p] of Object.entries(PARTS)) {
    const seat = new THREE.Group(); (seats[p.on] ?? mark).add(seat); seats[id] = seat; seat.matrixAutoUpdate = false;
    const mesh = pane(solid(p.d, { map: at, depth: D, bevel: .024 }), glass({ color: rgb(COLOR[p.c]), tint: TINT[p.c] }), seat); cast(mesh, p.c === 'v' || p.c === 'bottom' ? 1 : 0);
    let turn = () => {};
    if (p.hinge) {
      const A = V(...at(...p.hinge[0])), B = V(...at(...p.hinge[1])), ax = B.clone().sub(A).normalize();
      const n = p.d.match(/-?\d*\.?\d+/g).map(Number); let mx = 0, my = 0; for (let i = 0; i < n.length; i += 2) { mx += n[i]; my += n[i + 1]; }
      const mid = V(...at(mx / (n.length / 2), my / (n.length / 2))).sub(A); if (ax.x * mid.y - ax.y * mid.x < 0) ax.negate();
      turn = a => { seat.matrix.makeTranslation(A.x, A.y, A.z).multiply(new THREE.Matrix4().makeRotationAxis(ax, a)).multiply(new THREE.Matrix4().makeTranslation(-A.x, -A.y, -A.z)); };
    }
    flap[id] = { seat, mesh, turn };
  }

  // ---------- blocks travelling on the grid ----------
  const gx = k => GX + GRID * k, gy = k => GRID * k, home = [gx(-3), gy(0)];
  const routes = [
    { at: .02, p: [[gx(-14), gy(0)], home] },
    { at: .10, p: [[gx(8), gy(-4)], [gx(2), gy(-4)], [gx(2), gy(-1)], [gx(-3), gy(-1)], home] },
    { at: .16, p: [[gx(6), gy(5)], [gx(0), gy(5)], [gx(0), gy(1)], [gx(-3), gy(1)], home] },
    { at: .24, p: [[gx(-9), gy(-6)], [gx(-5), gy(-6)], [gx(-5), gy(-2)], [gx(-3), gy(-2)], home] },
    { at: .30, p: [[gx(-11), gy(6)], [gx(-6), gy(6)], [gx(-6), gy(2)], [gx(-4), gy(2)], [gx(-4), gy(0)], home] },
  ];
  const sq = .19, boxD = `M${C[0] - sq * 100} ${C[1] - sq * 100}L${C[0] + sq * 100} ${C[1] - sq * 100}L${C[0] + sq * 100} ${C[1] + sq * 100}L${C[0] - sq * 100} ${C[1] + sq * 100}Z`;
  const boxGeo = solid(boxD, { map: at, depth: .38, bevel: .03 }); boxGeo.translate(0, 0, .38 - D);
  const blocks = routes.map((r, i) => {
    const mesh = pane(boxGeo, glass({ color: rgb('#3d3cc3'), tint: [TINT.left, TINT.x, TINT.left, TINT.right, TINT.x][i] })); cast(mesh);
    const len = [0]; for (let k = 1; k < r.p.length; k++) len.push(len[k - 1] + Math.hypot(r.p[k][0] - r.p[k - 1][0], r.p[k][1] - r.p[k - 1][1]));
    const pos = [], q = [], ix = [], W = .0165;
    r.p.slice(1).forEach((b, k) => {
      const a = r.p[k], dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), n = pos.length / 3;
      const s = (P, e, o) => pos.push(P[0] + dx * e - dy * o, P[1] + dy * e + dx * o, 0);
      s(a, -W, -W); s(a, -W, W); s(b, W, W); s(b, W, -W); q.push(len[k] - W, 0, len[k] - W, 0, len[k + 1] + W, 0, len[k + 1] + W, 0); ix.push(n, n + 1, n + 2, n, n + 2, n + 3);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(ix);
    const trail = add(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uLen: { value: 0 }, uA: { value: 1 }, uTail: { value: 9 } },
      vertexShader: 'attribute vec2 q; varying float vQ; void main() { vQ = q.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'precision highp float; varying float vQ; uniform float uLen, uA, uTail; void main() { float d = uLen - vQ; if (d < 0.) discard; gl_FragColor = vec4(.085, .078, .62, uA * exp(-d / uTail)); }',
    }), scene, 2);
    trail.position.z = -D + .006;
    const total = len.at(-1);
    return { ...r, mesh, trail, total, where: s => { let k = 1; while (k < len.length - 1 && s > len[k]) k++; const u = clamp((s - len[k - 1]) / (len[k] - len[k - 1])); return [lerp(r.p[k - 1][0], r.p[k][0], u), lerp(r.p[k - 1][1], r.p[k][1], u)]; } };
  });

  // ---------- the name ----------
  const word = new THREE.Group(); scene.add(word);
  const cen = [(2196.2 - C[0]) / 100, 0];
  if (L.word) { word.scale.setScalar(L.word.s); word.position.set(L.word.x - cen[0] * L.word.s, L.word.y, 0); }
  const base = at(0, 1107.4)[1], TH = .09;
  const letters = logo.word.map((l, i) => {
    const seat = new THREE.Group(); seat.matrixAutoUpdate = false; word.add(seat);
    const mesh = pane(solid(l.d, { map: at, depth: TH, bevel: .01 }), glass({ color: l.c === 'ink' ? INK : SLATE, tint: l.c === 'ink' ? TINT.v : V(.15, .19, .27), edge: .2 }), seat); cast(mesh, 1);
    const b = bounds(l.d); return { seat, mesh, x: at(b.x0, 0)[0], i };
  });
  const tag = tagline({ scene, type, words: type.vxcapital, color: SLATE, dotColor: rgb('#4a4bde'), scale: L.tag.s, x: L.tag.x, y: L.tag.y, rows: L.tag.rows });

  const cmat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.36, .37, .45), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const place = cornerMarks({ scene, material: cmat, half: HALF, height: END.h });

  // ---------- movement ----------
  const T = { open: .78, word: 2.5, tag: 3.4, shine: 4.1 };
  const OPEN = { right: [0, 1.1, 158], arm: [.1, 1.1, 164], left: [.16, 1.15, 166], mid: [.36, 1.05, 150], dark: [.52, 1.0, 148], bottom: [.28, 1.1, 160], v1: [.62, 1.1, 168], v2: [.3, .9, 14] };
  const yaw = track([[0, -46], [.8, -33], [2.45, 0]]), pitch = track([[0, -57], [.8, -52], [2.45, 0]]), roll = track([[0, -12], [.8, -8], [2.4, 0]]);
  const zoom = track([[0, Math.log(tall ? 5.6 : 3.7)], [.8, Math.log(tall ? 7 : 4.9)], [2.45, Math.log(tall ? 14 : 12.4)], [3.6, Math.log(END.h * .988)], [6, Math.log(END.h)]]);
  const fov = track([[0, 34], [1, 33], [2.6, 24]]), lens = track([[0, .026], [.8, .021], [1.8, .006], [2.4, 0]]);

  function pose(t, i = 0, n = 1) {
    const pan = E.glide(span(t, 2.2, 3.55)), H = Math.exp(zoom(t)), f = fov(t), dist = H / 2 / Math.tan(f * RAD / 2);
    const lift = 1 - smooth(span(t, .6, 2.3));
    const look = V(lerp(.05 * lift, END.x, pan), lerp(.02 * lift, END.y, pan), .12 * lift), ya = yaw(t) * RAD, pi = pitch(t) * RAD;
    const eye = look.clone().add(V(Math.sin(ya) * Math.cos(pi), Math.sin(pi), Math.cos(ya) * Math.cos(pi)).multiplyScalar(dist)), ro = roll(t) * RAD;
    const camera = { eye, look, fov: f, up: V(Math.sin(ro), Math.cos(ro), 0), focus: dist, aperture: dist * lens(t), near: dist * .12, far: dist * 12 };

    // facets open along their fold lines
    for (const [id, [d, len, a]] of Object.entries(OPEN)) flap[id].turn(a * RAD * (1 - E.glide(span(t, T.open + d, T.open + d + len))));
    const vp = E.glide(span(t, T.open + .22, T.open + 1.5));
    markV.position.set((1 - vp) * 1.28, (1 - vp) * .1, (1 - vp) * .02);

    // blocks
    blocks.forEach(b => {
      const p = smooth(span(t, b.at - .75, b.at + .95)), s = p * b.total, [x, y] = b.where(s), gone = 1 - smooth(span(t, b.at + .78, b.at + .95));
      b.mesh.position.set(x, y, 0); b.mesh.scale.setScalar(Math.max(gone, 1e-3)); b.mesh.visible = gone > 0;
      b.trail.material.uniforms.uLen.value = s; b.trail.material.uniforms.uA.value = .8 * (1 - smooth(span(t, b.at + .9, b.at + 1.8))); b.trail.visible = t < b.at + 1.8;
    });

    // the name is laid down letter by letter
    letters.forEach(({ seat, mesh, x, i: k }) => {
      const a = T.word + k * .06, p = LAY(span(t, a, a + 1.1)), grow = smooth(span(t, a - .02, a + .16)), ang = 94 * RAD * (1 - p);
      mesh.userData.g.u.uShow.value = smooth(span(t, a, a + .2));
      seat.matrix.makeTranslation(0, base, TH - D).multiply(new THREE.Matrix4().makeRotationX(ang)).multiply(new THREE.Matrix4().makeScale(1, Math.max(grow, 1e-3), 1)).multiply(new THREE.Matrix4().makeTranslation(0, -base, 0));
      mesh.visible = grow > 0;
    });
    tag(t, T.tag);

    // light
    const calm = smooth(span(t, 2.75, 3.75)), pass = lerp(-9, 9, smooth(span(t, 0, 2.6)));
    const front = lerp(-4.6, 9, smooth(span(t, 2.0, 3.45)));
    for (const id in flap) flap[id].mesh.userData.g.u.uFill.value.set(.55, -.835, front, 1.5);
    letters.forEach(({ mesh, i: k }) => { mesh.userData.g.u.uFill.value.set(0, 1, lerp(-99, 99, 0) + (t > T.word + k * .06 + .35 ? lerp(-13, 13, smooth(span(t, T.word + k * .06 + .35, T.word + k * .06 + 1.25))) + 99 : 0), 4.5); });
    studio.uSky.value.set(.84, .86, 1.0); studio.uGround.value.set(.66, .66, .82); studio.uDk.value = .16;
    setLights([
      { at: [pass - 3, 10, 12], look: [0, 0, 0], size: [5, 7], soft: 1.1, color: V(.93, .94, 1), gain: 6.5 },
      { at: [12, 2, 8], look: [0, 0, 0], size: [2.4, 12], soft: .8, color: V(.92, .93, 1), gain: 5 },
      { at: [-13, -3, 7], look: [0, 0, 0], size: [3, 10], soft: .8, color: V(.9, .9, 1), gain: 4 },
      { at: [0, 16, 5], look: [0, 0, 0], size: [16, 3], soft: 1.4, color: V(.90, .91, 1), gain: 1.9 },
    ]);

    // shadows
    scene.updateMatrixWorld(true);
    for (const { s, mesh } of casters) { s.matrixWorld.copy(mesh.matrixWorld); s.visible = mesh.visible && calm < 1; }
    const dark = 1 - smooth(span(t, 3.0, 3.9));
    shared.forEach((u, j) => {
      if (j === 0) { const r = Math.sqrt((i + .5) / n) * .2, g = i * 2.399963; u.uL.value.set(-.46 + r * Math.cos(g), .62 + r * Math.sin(g), 1).normalize(); u.uK.value = .30 * dark; }
      else { const k = i * (RAYS - 1) + j - 1, r = Math.sqrt((k + .5) / (n * (RAYS - 1))) * .93, g = k * 2.399963; u.uL.value.set(r * Math.cos(g), r * Math.sin(g), Math.sqrt(1 - r * r)); u.uK.value = .155 * dark; }
    });

    // a last glint over the facets
    const sh = smooth(span(t, T.shine, T.shine + 1.3)), sx = lerp(-5, 17, sh), sg = Math.sin(Math.PI * sh);
    for (const id in flap) { const { u } = flap[id].mesh.userData.g; u.uSweep.value.set(.8, -.6, sx * .8, 1.0); u.uSweepGain.value = sg * .55; }

    const tu = table.material.uniforms;
    tu.uMaskOn.value = smooth(span(t, 2.2, 3.5)); tu.uGlow.value = smooth(span(t, .3, 2.6)); tu.uGrid.value = smooth(span(t, 0, .7)); tu.uFar.value.set(dist * 1.35, dist * 4.2);
    tu.uFog.value.set(.80, .79, .955).lerp(V(.982, .985, .995), smooth(span(t, 1.0, 2.6)));
    if (tall) tu.uMask.value.set(0, END.y, 5.6, 7.2);
    cmat.opacity = corners ? .5 * smooth(span(t, 2.2, 3.1)) : 0; place(lerp(0, END.x, pan), lerp(0, END.y, pan), E.glide(span(t, 2.1, 3.6)), corners && t > 2.2, -D + .01);
    return { scene, camera, bloom: 0, fade: 1 - smooth(span(t, 0, .45)), fadeTo: V(.982, .985, .995) };
  }
  return { duration: 6, shutter: .62, knee: 1, pose, quality: track([[0, 4], [1.3, 3.5], [2.4, 2.6], [3.4, 2.4], [4, 1]]) };
}

/*
 * NovAxis Holdings: "The Axis"
 * Two axes of light cross, turn and thicken into the gold X. White plates slide out from under the gold bar.
 * The edge of that bar then passes over the name and uncovers it.
 * World units: 100 px of the 3840x2160 artwork = 1. Origin = the point where the two bars cross.
 */
import { THREE, clamp, lerp, span, smooth, E, track, rgb, solid, flat, surface, setLights, studio } from './engine.js';

const RAD = Math.PI / 180, V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const A_SLASH = 49.34 * RAD, A_BACK = -48.82 * RAD;
const GOLD = rgb('#c5a56c'), GOLD2 = rgb('#bda16d'), WHITE = rgb('#f5f9fc'), TAG = rgb('#94a3b8');

// Thin lines made of light, drawn on top of everything behind them.
// "thin" lines have a soft cross-section and never get narrower than that many picture points (at 1080p):
// far away they grow wider and fainter by the same amount, so they stay smooth instead of breaking up.
// Their lens blur is worked out exactly rather than averaged from many views: every sub-frame sees them from the
// middle of the lens, drawn as wide as the blur makes them. No strands, however wide the blur is.
const VIEW = { value: new THREE.Vector3(1, 1, 1) }, LENS = { value: new THREE.Vector4(0, 1, 0, 0) };   // LENS: radius, focus distance, this sub-frame's place on the lens
function light(color, extra = '', thin = 0) {
  return new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uView: VIEW, uLens: LENS, uColor: { value: color }, uGain: { value: 1 }, uLen: { value: 1 }, uHead: { value: 0 }, uFade: { value: new THREE.Vector4(0, 0, 0, 0) }, uBase: { value: 1 } },
    defines: thin ? { THIN: thin.toFixed(2) } : {},
    vertexShader: `attribute vec2 q; attribute vec4 n, l; varying vec2 vQ, vW, vS; varying vec3 vL; uniform vec3 uView; uniform vec4 uLens;
      vec4 seen(vec3 p) { vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.); c.xy += uLens.zw * (1. - c.w / uLens.y); return c; }
      vec2 dots(vec4 c) { return c.xy / c.w * uView.xy * .5; }
      void main() {
        vQ = q; vS = vec2(0., 1.); vL = vec3(0., 1e4, 1.);
        #ifdef THIN   // n: from the middle of the line to this edge; l: from the middle of a short mark to this end; w: which side
          mat3 mm = mat3(modelMatrix); vec3 c = (modelMatrix * vec4(position - n.xyz - l.xyz, 1.)).xyz, d = mm * n.xyz, t = mm * l.xyz;
          float hl = length(t), step = .004 * distance(c, cameraPosition); bool mark = hl > 0.;
          vec4 a = seen(c), b = seen(c + d), g = seen(c + normalize(mm * vec3(-n.y, n.x, 0.)) * step), z = mark ? seen(c + t) : a;
          vW = c.xy; gl_Position = seen(c + d + t);
          if (min(min(a.w, b.w), min(g.w, z.w)) > .02) {   // all sizes in picture points, square to the line as it is seen
            vec2 o = dots(a), u = dots(g) - o; float one = max(length(u), 1e-6); u /= one; one /= step; vec2 v = vec2(-u.y, u.x);
            float side = dot(v, dots(b) - o), pw = max(abs(side), 1e-5);
            float blur = min(uLens.x * abs(1. / a.w - 1. / uLens.y) * projectionMatrix[1][1] * uView.y * .5, 130. * uView.z);
            float m = max(max(THIN * uView.z, 1.5 * pw), pw + 1.7 * blur), e = max(1.25 * blur, .75 * uView.z);
            vec2 P = dots(z) + v * sign(side) * m; if (mark) P += u * sign(dot(u, dots(z) - o)) * e;
            vS = vec2(n.w, 2. * pw / m); vL = mark ? vec3(l.w * (hl + e / one), hl, e / one) : vec3(0., 1e4, e / one);
            gl_Position = vec4(P / uView.xy * 2. * z.w, z.z, z.w);
          }
        #else
          vec4 p = modelMatrix * vec4(position, 1.); vW = p.xy; gl_Position = projectionMatrix * viewMatrix * p;
        #endif
      }`,
    fragmentShader: `precision highp float; varying vec2 vQ, vW, vS; varying vec3 vL; uniform vec3 uColor; uniform float uGain, uLen, uHead, uBase; uniform vec4 uFade;
      float along(float L) { return smoothstep(-vL.z, vL.z, vL.x + L) - smoothstep(-vL.z, vL.z, vL.x - L); }   // a mark of half length L with its ends blurred
      void main() {
        float k = uGain;
        #ifdef THIN
          float cs = cos(vS.x * 1.5707963); k *= cs * cs * vS.y;
        #endif
        ${extra} gl_FragColor = vec4(uColor * k, 1.);
      }`,
  });
}
// Quads given as [x0, y0, x1, y1, qx0, qx1]; q.x carries a length along the line for the shader
function quads(list, across = 0) {
  const p = [], q = [], i = [], e = [], l = [];
  for (const [x0, y0, x1, y1, a = 0, b = 0, vert] of list) {
    const n = p.length / 3, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2;
    if (across === 1) e.push(0, -hy, 0, -1, 0, -hy, 0, -1, 0, hy, 0, 1, 0, hy, 0, 1); else if (across === 2) e.push(-hx, 0, 0, -1, hx, 0, 0, 1, hx, 0, 0, 1, -hx, 0, 0, -1);
    if (across === 2) l.push(0, -hy, 0, -1, 0, -hy, 0, -1, 0, hy, 0, 1, 0, hy, 0, 1); else l.push(...new Array(16).fill(0));
    p.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0);
    if (vert) q.push(a, -1, a, 1, b, 1, b, -1); else q.push(a, -1, b, -1, b, 1, a, 1);
    i.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(i);
  if (across) { g.setAttribute('n', new THREE.Float32BufferAttribute(e, 4)); g.setAttribute('l', new THREE.Float32BufferAttribute(l, 4)); }
  return g;
}

export default function ({ w, h, logo, type }) {
  const tall = h > w, scene = new THREE.Scene(), corners = new URLSearchParams(location.search).get('corners') !== '0';
  const C = [1346.3, 1016.2], at = (x, y) => [(x - C[0]) / 100, (C[1] - y) / 100];
  const add = (geo, mat, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; parent.add(m); return m; };

  // ---------- layout ----------
  const L = tall
    ? { mark: 1.18, word: { s: .82, x: 0, y: -6.35 }, tag: { s: .9, x: 0, y: -9.15 }, view: { x: 0, y: -2.95, h: 21.6 } }
    : { mark: 1, word: null, tag: { s: 1, x: 5.737, y: -3.66 }, view: { x: 5.737, y: -.318, h: 21.6 } };
  const END = L.view;

  // ---------- background ----------
  const bg = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uC: { value: new THREE.Vector2() }, uR: { value: w / h }, uWarm: { value: 0 }, uCool: { value: 1 }, uS: { value: 1 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vP; uniform vec2 uC; uniform float uR, uWarm, uCool, uS;
      void main() {
        vec2 p = (vP - uC) * vec2(uR, 1.) / min(uR, 1.15); float r = length(p), rf = length(vP * vec2(uR, 1.) / min(uR, 1.15));
        vec3 edge = vec3(.0026, .0037, .0060), navy = vec3(.0046, .0064, .0112), warm = vec3(.0205, .0168, .0118);
        vec3 c = mix(edge, navy, exp(-rf * rf * .55) * uCool) + warm * uWarm * exp(-r * r / (uS * uS) * 2.6);
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  bg.renderOrder = -10;

  // ---------- construction lines that stay behind, very quiet ----------
  const HALF = END.h * w / h / 2, ghost = new THREE.Group(); scene.add(ghost);
  const gmat = light(V(.085, .078, .066), 'vec2 d = abs(vW - uFade.xy) / uFade.zw; k *= smoothstep(1., 1.35, max(d.x, d.y));');
  const ticks = [];
  for (let i = -60; i <= 60; i++) if (i && i % 4 === 0) { const x = i * .3075, t = i % 16 === 0 ? .115 : .05; ticks.push([x - .0085, -t, x + .0085, t, Math.abs(x), Math.abs(x)]); }
  const edgeL = END.x - HALF + 1.9, edgeR = END.x + HALF - 1.9, top = END.y + END.h / 2 - 1.9, bot = END.y - END.h / 2 + 1.9;
  const gl = [[edgeL, -.0075, edgeR, .0075], [-.0075, bot, .0075, top], ...ticks.filter(q => q[0] > edgeL && q[2] < edgeR)];
  add(quads(gl), gmat, ghost);
  if (tall) gmat.uniforms.uFade.value.set(0, END.y, 4.9, 7.6); else gmat.uniforms.uFade.value.set(END.x - .05, -.35, 9.1, 3.75);

  // corner marks
  const cmat = light(V(.07, .075, .085)), corner = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const g = add(quads([[0, -.01, -.48 * sx, .01], [-.01, 0, .01, -.48 * sy]]), cmat); g.userData = { sx, sy }; corner.push(g); }

  // ---------- the light axes ----------
  const beamShader = 'float s = abs(vQ.x) * uBase; if (s > uLen + vL.z) discard; k *= .55 + uHead * exp(-pow((uLen - s) / .55, 2.)) + .9 * exp(-s * 1.1); k *= smoothstep(-vL.z, .16 + s * s * .035 + vL.z, uLen - s) * exp(-s * .055);';
  const LEN = 60, cut = Array.from({ length: 321 }, (_, i) => { const u = i / 160 - 1; return Math.sign(u) * LEN * Math.abs(u) ** 2.4; });
  const beam = () => quads(cut.slice(1).map((x, i) => [cut[i], -1, x, 1, cut[i], x]), 1);
  const bA = add(beam(), light(V(1, .78, .46), beamShader, 2.2)), bB = add(beam(), light(V(1, .78, .46), beamShader, 2.2));
  const fine = [], mid = [];
  for (let i = -70; i <= 70; i++) if (i) { const x = i * .3075; (i % 4 ? fine : mid).push([x - .0045, i % 4 ? -.035 : i % 16 ? -.075 : -.13, x + .0045, i % 4 ? .035 : i % 16 ? .075 : .13, x, x]); }
  const tickShader = 'float s = abs(vQ.x), a = uLen - s; if (a < 0.) discard; k *= along(vL.y * min(1., a / .5)); k *= .42 + uHead * exp(-a * 2.2);';
  const tF = add(quads(fine, 2), light(V(1, .78, .46), tickShader, 2)), tM = add(quads(mid, 2), light(V(1, .78, .46), tickShader, 2));
  const tF2 = add(quads(fine, 2), light(V(1, .78, .46), tickShader, 2)), tM2 = add(quads(mid, 2), light(V(1, .78, .46), tickShader, 2));

  // a fine dial the axes turn against
  const dial = [], R0 = 1.42;
  for (let i = 0; i < 144; i++) { const a = i / 144 * Math.PI * 2, long = i % 12 === 0 ? .15 : i % 4 === 0 ? .085 : .04; dial.push([a, R0, long]); }
  const dg = (() => {
    const p = [], q = [], e = [], l = [], ix = [], put = (a, r0, r1, w) => { const c = Math.cos(a), s = Math.sin(a), n = p.length / 3, hr = (r1 - r0) / 2; for (const [r, o] of [[r0, -w], [r1, -w], [r1, w], [r0, w]]) { p.push(c * r - s * o, s * r + c * o, 0); q.push(a, 0); e.push(-s * o, c * o, 0, Math.sign(o)); const u = r > r0 ? 1 : -1; l.push(c * hr * u, s * hr * u, 0, u); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    dial.forEach(([a, r, l]) => put(a, r, r + l, .0032));
    for (let i = 0; i < 360; i++) { const a0 = i / 360 * Math.PI * 2, a1 = (i + 1) / 360 * Math.PI * 2, n = p.length / 3; for (const [a, r] of [[a0, R0 - .0035], [a0, R0 + .0035], [a1, R0 + .0035], [a1, R0 - .0035]]) { p.push(Math.cos(a) * r, Math.sin(a) * r, 0); q.push(a, 0); e.push(Math.cos(a) * (r - R0), Math.sin(a) * (r - R0), 0, Math.sign(r - R0)); l.push(0, 0, 0, 0); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('n', new THREE.Float32BufferAttribute(e, 4)); g.setAttribute('l', new THREE.Float32BufferAttribute(l, 4)); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(ix); return g;
  })();
  const dialM = add(dg, light(V(1, .78, .46), 'float a = mod(vQ.x, 1.5707963) / 1.5707963, d = uLen - a; if (d < 0.) discard; k *= along(vL.y) * (.5 + uHead * exp(-d * 9.));', 1.4));

  // the first point of light
  const dot = add(quads([[-1, -1, 1, 1, -1, 1]]), light(V(1, .8, .52), 'float r = length(vQ), e = uBase; k *= 1. - smoothstep(1. - e, 1., r);'));

  // ---------- the mark ----------
  const mark = new THREE.Group(); mark.scale.setScalar(L.mark); scene.add(mark);
  const part = id => logo.mark.find(m => m.id === id).d;
  const metal = dir => surface({ color: GOLD, f0: V(.90, .565, .222), metal: 1, rough: .1, grain: .05, grainDir: dir, grainScale: 34 });
  const slash = add(solid(part('slash'), { map: at, depth: .34, bevel: .035 }), metal([Math.cos(A_SLASH), Math.sin(A_SLASH)]), mark);
  const back = add(solid(part('back'), { map: at, depth: .3, bevel: .035 }), metal([Math.cos(A_BACK), Math.sin(A_BACK)]), mark);
  const plates = [['left', -1, 0], ['top', -1, .07], ['bottom', 1, .035], ['right', 1, .105]].map(([id, side, delay]) => {
    const m = add(solid(part(id), { map: at, depth: .2, bevel: .03 }), surface({ color: WHITE, f0: V(.05, .05, .05), metal: 0, rough: .35 }), mark);
    return { m, side, delay };
  });
  // A bar keeps its shape while it turns, stretches along itself and grows in width
  const basis = a => new THREE.Matrix3().set(Math.cos(a), 1, 0, Math.sin(a), 0, 0, 0, 0, 1);
  const bar = (mesh, aEnd) => {
    const B = basis(aEnd), Bi = B.clone().invert(); mesh.matrixAutoUpdate = false;
    return (angle, kl, kw, z) => {
      const S = new THREE.Matrix3().set(kl, 0, 0, 0, kw, 0, 0, 0, kw), M = B.clone().multiply(S).multiply(Bi), r = angle - aEnd, c = Math.cos(r), s = Math.sin(r);
      M.premultiply(new THREE.Matrix3().set(c, -s, 0, s, c, 0, 0, 0, 1));
      const e = M.elements; mesh.matrix.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], z, 0, 0, 0, 1);
    };
  };
  const setSlash = bar(slash, A_SLASH), setBack = bar(back, A_BACK);

  // ---------- the name ----------
  const word = new THREE.Group(), sub = new THREE.Group(); scene.add(word, sub);
  const centre = [(2238.7 - C[0]) / 100, (C[1] - 1050) / 100];
  for (const g of [word, sub]) if (L.word) { g.scale.setScalar(L.word.s); g.position.set(L.word.x - centre[0] * L.word.s, L.word.y - centre[1] * L.word.s, 0); }
  const ink = c => { const m = surface({ color: c }); m.uniforms.uFlat.value = 1; return m; }, tint = new THREE.Vector4(.74, .51, .235, 1);
  const bx = d => { const n = d.match(/-?\d*\.?\d+/g).map(Number); let a = 1e9, b = -1e9; for (let i = 0; i < n.length; i += 2) { a = Math.min(a, n[i]); b = Math.max(b, n[i]); } return [a, b]; };
  const letters = logo.word.map(l => ({ m: add(flat(l.d, { map: at }), ink(WHITE), word), x: at(bx(l.d)[0], 0)[0] }));
  const subs = logo.sub.map(l => add(flat(l.d, { map: at }), ink(GOLD2), sub));
  const base2 = at(0, 1212.75)[1];
  const N = [-Math.sin(A_SLASH), Math.cos(A_SLASH)];                      // points to the left of the moving edge
  const edge = add(quads([[-4.6, -1, 4.6, 1, -1, 1]], 1), light(V(1, .82, .52), 'float a = 1. - abs(vQ.x); k *= smoothstep(0., .75, a);', 1.8));
  edge.rotation.z = A_SLASH;

  for (const { m } of [...plates, ...letters]) m.material.uniforms.uSweepTint.value.copy(tint);

  // ---------- tagline ----------
  const tag = new THREE.Group(); scene.add(tag); tag.scale.setScalar(L.tag.s / 100); tag.position.set(L.tag.x, L.tag.y, 0);
  const gap = 67, words = type.novaxis, total = words.reduce((s, t) => s + t.width, 0) + gap * 2 * (words.length - 1);
  const tagParts = []; let cx = -total / 2;
  words.forEach((t, i) => {
    const mat = surface({ color: TAG, transparent: true, depthWrite: false }); mat.uniforms.uFlat.value = 1;
    const g = new THREE.Group(); g.position.x = cx; tag.add(g);
    t.letters.forEach(l => l.d && add(flat(l.d, { map: (x, y) => [x, -y] }), mat, g));
    tagParts.push({ g, mat, x: cx, d: i * .09 }); cx += t.width + gap;
    if (i < words.length - 1) {
      const dm = surface({ color: GOLD2, transparent: true, depthWrite: false }); dm.uniforms.uFlat.value = 1;
      const dg = new THREE.Group(); dg.position.x = cx; tag.add(dg);
      add(new THREE.CircleGeometry(3.4, 32).translate(0, 12.6, 0).setAttribute('kind', new THREE.Float32BufferAttribute(new Array(34).fill(0), 1)), dm, dg);
      tagParts.push({ g: dg, mat: dm, x: cx, d: i * .09 + .06, dot: true }); cx += gap;
    }
  });

  // ---------- movement ----------
  const T = { run: .2, turn: 1.12, plates: 2.02, move: 2.5, wipe: 2.62, sub: 3.2, tag: 3.5, shine: 4.15 };
  const yaw = track([[0, -64], [1.0, -52], [2.45, 0]]), pitch = track([[0, -20], [1.0, -17], [2.45, 0]]), roll = track([[0, -10], [1.0, -6], [2.4, 0]]);
  const zoom = track([[0, Math.log(tall ? 1.9 : 1.35)], [1.0, Math.log(tall ? 2.8 : 2.1)], [2.4, Math.log(tall ? 15 : 12.5)], [3.65, Math.log(END.h * .988)], [6, Math.log(END.h)]]);
  const fov = track([[0, 42], [1.1, 40], [2.6, 24]]), lens = track([[0, .03], [.5, .022], [1.2, .02], [2.0, .003], [2.4, 0]]);
  const eyeNow = V(0, 0, 0), warmBox = V(1, .93, .82), coolBox = V(.82, .9, 1);

  function pose(t) {
    // camera
    const pan = E.glide(span(t, T.move - .1, T.move + 1.15)), H = Math.exp(zoom(t)), f = fov(t), dist = H / 2 / Math.tan(f * RAD / 2);
    const drift = 1 - smooth(span(t, .2, 2.2));
    const look = V(lerp((tall ? .12 : .55) * drift, END.x, pan), lerp(.08 * drift, END.y, pan), 0), ya = yaw(t) * RAD, pi = pitch(t) * RAD;
    const eye = look.clone().add(V(Math.sin(ya) * Math.cos(pi), Math.sin(pi), Math.cos(ya) * Math.cos(pi)).multiplyScalar(dist));
    const ro = roll(t) * RAD, camera = { eye, look, fov: f, up: V(Math.sin(ro), Math.cos(ro), 0), focus: eye.length() * lerp(1, 1, 0), aperture: dist * lens(t), near: .02, far: 400 };

    // first light, then the axes run outwards
    const born = smooth(span(t, .0, .3)), ig = smooth(span(t, .1, .4)), gone = smooth(span(t, 1.22, 1.5));
    dot.position.set(0, 0, 0); dot.lookAt(eye);
    dot.scale.setScalar(lerp(.034, .016, born)); dot.material.uniforms.uBase.value = 1; dot.material.uniforms.uGain.value = 10 * born * (1 - smooth(span(t, .45, 1)));
    const run = p => 46 * p * p * p + 6 * p;
    const la = run(span(t, T.run, 1.6)), lb = run(span(t, T.run + .12, 1.7)), turn = E.glide(span(t, T.turn, 2.28));
    const aA = lerp(0, A_SLASH, turn), aB = lerp(-Math.PI / 2, A_BACK, turn), hw = .0052 * lerp(1, 1.7, smooth(span(t, 1.1, 1.8)));
    for (const [b, a, l] of [[bA, aA, la], [bB, aB, lb]]) {
      b.rotation.z = a; b.scale.set(1, hw, 1); b.visible = l > 0 && gone < 1;
      const u = b.material.uniforms; u.uLen.value = l; u.uHead.value = 9; u.uGain.value = 2.1 * ig * (1 - gone);
    }
    VIEW.value.set(w, h, Math.min(w, h) / 1080); LENS.value.set(camera.aperture, camera.focus, 0, 0); eyeNow.copy(eye);
    camera.line = [V(Math.cos(aA) * -.2, Math.sin(aA) * -.2), V(Math.cos(aA) * .2, Math.sin(aA) * .2)];
    const tk = 1 - smooth(span(t, 1.15, 1.6));
    for (const [m, l, a] of [[tF, la, aA], [tM, la, aA], [tF2, lb, aB], [tM2, lb, aB]]) { m.rotation.z = a; m.scale.set(1, Math.max(tk, 1e-4), 1); const u = m.material.uniforms; u.uLen.value = l; u.uHead.value = 4; u.uGain.value = 1.5 * tk; }
    tF2.visible = tM2.visible = tF.visible = tM.visible = tk > 0;

    // dial
    const dp = smooth(span(t, .42, 1.12)), dOut = 1 - smooth(span(t, 1.5, 1.95));
    dialM.visible = dp > 0 && dOut > 0; dialM.material.uniforms.uLen.value = dp * 1.6; dialM.material.uniforms.uHead.value = 2.6 * (1 - dp); dialM.material.uniforms.uGain.value = .62 * smooth(span(t, .42, .6)) * dOut;
    dialM.scale.setScalar(lerp(.9, 1, smooth(span(t, .4, 1.6))) * lerp(1, 1.5, smooth(span(t, 1.4, 2.0))));

    // light becomes metal
    const grow = E.soft(span(t, 1.2, 2.15)), kw = lerp(.02, 1, grow), kl = lerp(13, 1, E.settle(span(t, 1.5, 2.75)));
    setSlash(aA, kl, kw, .02); setBack(aB, lerp(13, 1, E.settle(span(t, 1.56, 2.8))), kw, -.06 * kw);
    slash.visible = back.visible = t > 1.2;
    const hot = 1 - smooth(span(t, 1.45, 2.15));
    for (const m of [slash, back]) { m.material.uniforms.uGlow.value.set(1, .74, .4).multiplyScalar(2.2 * hot); m.material.uniforms.uGlowFace.value = 1 - smooth(span(t, 1.22, 1.5)); }

    // plates slide out from under the bar
    for (const { m, side, delay } of plates) {
      const p = E.settle(span(t, T.plates + delay, T.plates + delay + 1.05)), d = (1 - p) * 3.15 * side * -1;
      m.position.set(Math.cos(A_BACK) * d, Math.sin(A_BACK) * d, lerp(-.3, -.04, p)); m.visible = p > 0;
      m.material.uniforms.uClip.value.set(N[0] * -side, N[1] * -side, 0, 0);
    }

    // lights
    const calm = smooth(span(t, 2.75, 3.7)), pass = lerp(-17, 19, smooth(span(t, 1.15, 3.15)));
    for (const m of [slash, back]) m.material.uniforms.uFlat.value = calm;
    for (const { m } of plates) { const u = m.material.uniforms; u.uFlat.value = lerp(.35, 1, smooth(span(t, 2.2, 3.1))); u.uShade.value.set(N[0], N[1], .25, .5); u.uShadeGain.value = .75; }
    studio.uSky.value.set(.15, .13, .11); studio.uGround.value.set(.03, .024, .018);
    setLights([
      { at: [-7, 8, 8], size: [9, 5], soft: 1.2, color: warmBox, gain: 1.9 },
      { at: [11, 3, 4], size: [2, 14], soft: .8, color: warmBox, gain: 2.6 },
      { at: [pass, 1, 11], look: [pass * .35, 0, 0], size: [2.2, 26], soft: .9, roll: A_SLASH - Math.PI / 2, color: warmBox, gain: 1.9 },
      { at: [0, 0, 40], size: [lerp(19, 46, smooth(span(t, 2.1, 2.9))), lerp(17, 34, smooth(span(t, 2.1, 2.9)))], soft: 9, color: V(1, .96, .9), gain: lerp(.3, .66, smooth(span(t, 1.7, 2.35))) },
      { at: [-10, -7, 3], size: [3, 9], soft: 1, color: coolBox, gain: .7 },
    ]);

    // the name is uncovered by the edge of the bar
    const wp = E.soft(span(t, T.wipe, T.wipe + 1.02)), s0 = L.word ? L.word.s : 1;
    const x0 = L.word ? -6.2 : lerp(.2, .9, 0), x1 = L.word ? 6.6 : 16.4, yc = L.word ? L.word.y + .5 : .35, ex = lerp(x0, x1, wp);
    const clipW = -(ex * N[0] + yc * N[1]);
    letters.forEach(({ m, x }, i) => {
      const gx = L.word ? L.word.x + (x - centre[0]) * s0 : x, when = T.wipe + .16 + .56 * clamp((gx - x0) / (x1 - x0)), p = E.settle(span(t, when - .12, when + .95));
      m.position.x = -(1 - p) * 1.15; m.visible = wp > 0;
      const u = m.material.uniforms; u.uClip.value.set(N[0], N[1], 0, clipW);
      const shine = E.soft(span(t, T.shine, T.shine + 1.15));
      u.uSweep.value.set(-N[0], -N[1], lerp(-6, 13, shine), .85); u.uSweepGain.value = 0;
      void i;
    });
    edge.position.set(ex, yc, .01); edge.scale.set(lerp(.7, 1, wp) * s0, .011, 1);
    edge.material.uniforms.uGain.value = 2.6 * smooth(span(wp, .02, .16)) * (1 - smooth(span(wp, .72, .98))); edge.visible = wp > 0 && wp < 1;

    subs.forEach((m, i) => {
      const p = E.settle(span(t, T.sub + i * .038, T.sub + i * .038 + .95));
      m.position.y = -(1 - p) * .86; m.visible = p > 0;
      m.material.uniforms.uClip.value.set(0, 1, 0, -(sub.position.y + (base2 - .03) * sub.scale.y));
    });
    for (const q of tagParts) { const p = E.settle(span(t, T.tag + q.d, T.tag + q.d + 1)); q.mat.uniforms.uAlpha.value = smooth(span(t, T.tag + q.d, T.tag + q.d + .6)); q.g.position.y = -(1 - p) * 20; if (q.dot) q.g.position.y = 0; q.g.visible = p > 0; }

    // one last pass of light over the finished logo
    const sh = smooth(span(t, T.shine, T.shine + 1.35)), sx = lerp(-5, 17, sh), sg = Math.sin(Math.PI * sh);
    for (const m of [slash, back, ...plates.map(p => p.m), ...letters.map(l => l.m)]) { m.material.uniforms.uSweep.value.set(-N[0], -N[1], sx * -N[0], 1.25); m.material.uniforms.uSweepGain.value = sg * (m === slash || m === back ? .55 : .85); }

    // quiet construction lines and corner marks
    const q = smooth(span(t, 2.2, 3.4)); gmat.uniforms.uGain.value = q; ghost.visible = q > 0;
    const out = E.glide(span(t, 1.9, 3.5));
    cmat.uniforms.uGain.value = corners ? smooth(span(t, 2.0, 3.0)) : 0;
    for (const g of corner) { const { sx, sy } = g.userData; g.visible = corners; g.position.set(lerp(0, END.x, pan) + sx * lerp(5.4, HALF - 1.18, out), lerp(0, END.y, pan) + sy * lerp(4.2, END.h / 2 - 1.18, out), 0); }

    const bu = bg.material.uniforms;
    bu.uWarm.value = lerp(.0, 1, smooth(span(t, .25, 2.4))); bu.uCool.value = smooth(span(t, 0, 1.6)); bu.uS.value = lerp(.55, 1, smooth(span(t, .3, 2.6)));
    const glowAt = V(lerp(0, END.x, pan), lerp(0, END.y, pan), 0); bg.userData.c = glowAt;

    return { scene, camera, bloom: lerp(.085, .03, smooth(span(t, 1.6, 2.8))) * (1 - smooth(span(t, 4.9, 5.3)) * .6), cut: lerp(.75, .95, calm), spread: .9, fade: 0 };
  }
  return {
    duration: 6, shutter: .62, even: true, sweep: true, pose,
    quality: track([[0, 2.4], [1.17, 2.4], [1.23, 7.5], [1.72, 7.5], [1.95, 2.4], [2.1, 1.8], [2.55, 1.8], [2.8, 3], [3.2, 2.4], [3.7, 1]]),
    before: (_, cam) => { const p = bg.userData.c.clone().project(cam); bg.material.uniforms.uC.value.set(p.x, p.y);
      const d = cam.position.clone().sub(eyeNow), e = cam.projectionMatrix.elements, side = i => d.dot(V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, i));
      LENS.value.z = side(0) * e[0]; LENS.value.w = side(1) * e[5];
    },
  };
}

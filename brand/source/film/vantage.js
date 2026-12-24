/*
 * Vantage Properties: "Topping out"
 * An architect's elevation of the mark draws itself up from a ground line. The brass V is then built floor by floor
 * under a level line of light, the spire is raised into place last and catches the first sun, and low golden light
 * passes over the facets before the name glides out from behind the divider.
 * World units: 100 px of the 3840-wide artwork = 1. Origin = the middle of the mark.
 */
import { THREE, lerp, span, smooth, E, track, rgb, solid, flat, surface, setLights, studio } from './engine.js';

const RAD = Math.PI / 180, V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

// ---------- thin lines of light (as in the NovAxis film): smooth at any width, lens blur worked out exactly ----------
const VIEW = { value: new THREE.Vector3(1, 1, 1) }, LENS = { value: new THREE.Vector4(0, 1, 0, 0) };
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
        #ifdef THIN
          mat3 mm = mat3(modelMatrix); vec3 c = (modelMatrix * vec4(position - n.xyz - l.xyz, 1.)).xyz, d = mm * n.xyz, t = mm * l.xyz;
          float hl = length(t), step = .004 * distance(c, cameraPosition); bool mark = hl > 0.;
          vec4 a = seen(c), b = seen(c + d), g = seen(c + normalize(mm * vec3(-n.y, n.x, 0.)) * step), z = mark ? seen(c + t) : a;
          vW = c.xy; gl_Position = seen(c + d + t);
          if (min(min(a.w, b.w), min(g.w, z.w)) > .02) {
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
      void main() {
        float k = uGain;
        #ifdef THIN
          float cs = cos(vS.x * 1.5707963); k *= cs * cs * vS.y;
        #endif
        ${extra} gl_FragColor = vec4(uColor * k, 1.);
      }`,
  });
}
// Line segments [x0, y0, x1, y1, clock0, clock1, width]: q.x carries the moment each point is drawn
function segs(list, hw0 = .0045) {
  const p = [], q = [], n = [], l = [], ix = [];
  for (const [x0, y0, x1, y1, c0 = 0, c1 = 0, hw = hw0] of list) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, vx = -dy / len * hw, vy = dx / len * hw, k = p.length / 3;
    for (const [x, y, s, c] of [[x0, y0, -1, c0], [x1, y1, -1, c1], [x1, y1, 1, c1], [x0, y0, 1, c0]]) { p.push(x + vx * s, y + vy * s, 0); q.push(c, s); n.push(vx * s, vy * s, 0, s); l.push(0, 0, 0, 0); }
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2));
  g.setAttribute('n', new THREE.Float32BufferAttribute(n, 4)); g.setAttribute('l', new THREE.Float32BufferAttribute(l, 4)); g.setIndex(ix);
  return g;
}
const square = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('q', new THREE.Float32BufferAttribute([-1, -1, 1, -1, 1, 1, -1, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
// a line is drawn up to the moment uLen; the newest part is brighter, like the tip of a pen
const DRAW = 'float a = uLen - vQ.x; k *= smoothstep(0., .035, a) * (.62 + uHead * exp(-max(a, 0.) * 7.));';

export default function ({ w, h, logo }) {
  const tall = h > w, scene = new THREE.Scene();
  const CX = 583, CY = 532.7, at = (x, y) => [(x - CX) / 100, (CY - y) / 100];
  const add = (geo, mat, parent = scene, order = 0) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; parent.add(m); return m; };
  const col = logo.colours.dark, C = Object.fromEntries(Object.entries(col).map(([k, v]) => [k, rgb(v)]));
  const W = pts => pts.map(([x, y]) => at(x, y));

  // ---------- layout ----------
  const ink = d => { const n = d.match(/-?\d*\.?\d+/g).map(Number); let a = 1e9, b = -1e9; for (let i = 0; i < n.length; i += 2) { a = Math.min(a, n[i]); b = Math.max(b, n[i]); } return [(a - CX) / 100, (b - CX) / 100]; };
  const wordInk = logo.word.map(l => ink(l.d)), subInk = logo.sub.map(l => ink(l.d));
  const wordBase = at(0, logo.type.word.base)[1], subBase = at(0, logo.type.sub.base)[1], cap = logo.type.word.size * .692 / 100, subCap = logo.type.sub.size * .716 / 100;
  const divX = at(logo.divider.x + logo.divider.w / 2, 0)[0], divTop = at(0, logo.divider.y0)[1], divBot = at(0, logo.divider.y1)[1];
  // stacked (phone): measured from the stacked artwork, 1 unit = 50 px there; the ink is centred optically
  const S = tall ? { mark: 1.065, word: { k: 1.188, pos: 1.178, base: -9.33 }, sub: { k: 1.025, base: -11.73 }, rule: { y: -11.44, x0: 5.95, x1: 8.99 } } : null;
  const left = wordInk[0][0], right = wordInk.at(-1)[1];
  // Tall phones crop the sides of an upright film, so the phone framing leaves the name a margin
  const END = tall ? { x: 0, y: -4.2, h: 71 } : { x: (-2.2 + right) / 2, y: 0, h: 31.2 };

  // ---------- background: obsidian, with low golden light rising behind the mark ----------
  const bg = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uC: { value: new THREE.Vector2() }, uR: { value: w / h }, uSun: { value: 0 }, uDusk: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vP; uniform vec2 uC; uniform float uR, uSun, uDusk;
      void main() {
        vec2 a = vP * vec2(uR, 1.) / min(uR, 1.2), p = (vP - uC) * vec2(uR, 1.) / min(uR, 1.2);
        vec3 base = vec3(.0030, .0036, .0050), top = vec3(.0016, .0021, .0034);
        vec3 c = mix(base, top, smoothstep(-.6, 1.1, a.y)) * (1. - .35 * smoothstep(.6, 1.6, length(a * vec2(.8, 1.))));
        float glow = exp(-dot(p * vec2(.55, 1.15), p * vec2(.55, 1.15)) * 1.6);
        c += vec3(.030, .019, .0085) * uSun * glow + vec3(.0045, .0052, .0068) * uDusk * exp(-dot(p, p) * .9);
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  bg.renderOrder = -10;

  // ---------- the drawing: an elevation of the mark, its ground line, centre line and levels ----------
  const markPts = logo.facets.map(f => W(f.pts));
  const yBottom = Math.min(...markPts.flat().map(p => p[1])), yTop = Math.max(...markPts.flat().map(p => p[1]));
  const key = p => p.map(v => v.toFixed(2)).join(','), edges = new Map();
  // an edge used by facets of two different pieces, or by one facet only, is part of the outline; the rest are inner folds
  markPts.forEach((pts, fi) => pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], k = [key(a), key(b)].sort().join('|'); const e = edges.get(k); if (e) e.parts.add(logo.facets[fi].part), e.n++; else edges.set(k, { ab: a[1] <= b[1] ? [a, b] : [b, a], parts: new Set([logo.facets[fi].part]), n: 1 }); }));
  const SPEED = 4.6, OVER = .26, draft = [], folds = [];
  const clock = y => (y - yBottom) / SPEED;
  for (const { ab: [a, b], parts: ps, n } of edges.values()) {   // drawn from the lower end upwards; the pen runs on past the far corner
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, b2 = [b[0] + ux * OVER, b[1] + uy * OVER];
    (n === 1 || ps.size > 1 ? draft : folds).push([...a, ...b2, clock(a[1]), clock(a[1]) + (L + OVER) / SPEED]);
  }
  const dmat = light(V(1, .84, .6), DRAW, 1.6), drawing = add(segs(draft), dmat, scene, 5);
  const fmat = light(V(1, .84, .6), DRAW, 1.3), foldM = add(segs(folds, .0035), fmat, scene, 5);

  // ground line with a scale along it, drawn outwards from the foot of the V
  const groundY = yBottom, HS = 1.15, ground = [[-60, groundY, 0, groundY, 60 / HS, 0], [0, groundY, 60, groundY, 0, 60 / HS]];
  for (let i = -120; i <= 120; i++) { if (!i) continue; const x = i * .25, t = i % 10 === 0 ? .2 : i % 2 === 0 ? .09 : .045; ground.push([x, groundY - t * .25, x, groundY + t, Math.abs(x) / HS, Math.abs(x) / HS + t / 2]); }
  const gmat = light(V(1, .84, .6), DRAW, 1.5), groundM = add(segs(ground), gmat, scene, 5);

  // centre line (dashed), level lines at the head of the arms, the shoulders and the tip of the spire, and two grid bubbles
  const capY = at(0, logo.facets.find(f => f.tone === 'capL').pts[0][1])[1], shoulderY = markPts.find((_, i) => logo.facets[i].part === 'spire')[1][1];
  const guide = [];
  for (let y = yBottom - .5; y < yTop + 1.15; y += .36) guide.push([0, y, 0, y + .22, clock(y), clock(y + .22)]);
  for (const [y, half] of [[capY, 3.6], [shoulderY, 1.6], [yTop, 1.1]]) guide.push([0, y, -half, y, clock(y), clock(y) + half / HS], [0, y, half, y, clock(y), clock(y) + half / HS]);
  const bubble = (cx, cy, r, c0) => { for (let i = 0; i < 40; i++) { const a0 = i / 40 * Math.PI * 2, a1 = (i + 1) / 40 * Math.PI * 2; guide.push([cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, c0 + i / 40 * .25, c0 + (i + 1) / 40 * .25]); } };
  bubble(0, yTop + 1.42, .26, clock(yTop + 1.15)); guide.push([0, yTop + 1.15, 0, yTop + 1.16, clock(yTop + 1.15), clock(yTop + 1.16)]);
  for (const sx of [-1, 1]) { const x = sx * 2.2; for (let y = yBottom; y < capY; y += .36) guide.push([x, y, x, y + .2, clock(y) + .1, clock(y + .2) + .1]); bubble(x, yBottom - .55, .2, .35); guide.push([x, yBottom - .35, x, yBottom - .08, .3, .36]); }
  const umat = light(V(1, .84, .6), DRAW, 1.2), guides = add(segs(guide, .0035), umat, scene, 5);

  // ---------- the mark: brass facets over a solid body ----------
  const mark = new THREE.Group(); scene.add(mark);
  const ms = tall ? S.mark : 1; mark.scale.setScalar(ms);
  const parts = { left: new THREE.Group(), right: new THREE.Group(), spire: new THREE.Group() };
  for (const g of Object.values(parts)) mark.add(g);
  const metals = [];
  const brass = (c, o = {}) => { const f0 = c.clone().multiplyScalar(1.3); const m = surface({ color: c, f0: V(Math.min(f0.x, .98), Math.min(f0.y, .9), Math.min(f0.z, .7)), metal: 1, rough: .13, grain: .05, grainScale: 46, ...o }); metals.push(m); return m; };
  // each facet leans the way the drawing shades it: light faces towards the light on the left, dark faces away
  const lean = { faceL: [-1, .18], faceD: [1, -.1], capL: [-.45, 1], capD: [.4, 1] };
  const outline = {};
  logo.facets.forEach((f, i) => {
    const pts = markPts[i], d = 'M' + f.pts.map(p => p.join(' ')).join('L') + 'Z';
    const g = flat(d, { map: at }), [lx, ly] = lean[f.tone], tilt = (f.tone.startsWith('cap') ? 40 : 34) * RAD, ll = Math.hypot(lx, ly);
    const nx = lx / ll * Math.sin(tilt), ny = ly / ll * Math.sin(tilt), nz = Math.cos(tilt), nor = g.attributes.normal;
    for (let k = 0; k < nor.count; k++) nor.setXYZ(k, nx, ny, nz);
    g.translate(0, 0, .012);
    add(g, brass(C[f.tone]), parts[f.part], 2);
    (outline[f.part] ??= []).push(pts);
  });
  // the solid body under each piece: its outline is the edge of the facets
  const bodyD = (part, pts) => {
    const all = pts.flat(), ks = new Map(); for (const p of pts) p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = [key(a), key(b)].sort().join('|'); ks.set(k, (ks.get(k) ?? 0) + 1); });
    const out = []; for (const p of pts) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (ks.get([key(a), key(b)].sort().join('|')) === 1) out.push([a, b]); });
    const ring = [out[0][0]]; let cur = out[0][1], guard = 0; while (key(cur) !== key(ring[0]) && guard++ < 50) { ring.push(cur); const nx = out.find(([a, b]) => key(a) === key(cur) && key(b) !== key(ring.at(-2))) ?? out.find(([a, b]) => key(b) === key(cur) && key(a) !== key(ring.at(-2))); cur = key(nx[0]) === key(cur) ? nx[1] : nx[0]; }
    void all; void part; return 'M' + ring.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
  };
  for (const [part, pts] of Object.entries(outline)) add(solid(bodyD(part, pts), { map: (x, y) => [x, y], depth: .42, bevel: .014 }), brass(C.faceD, { rough: .2 }), parts[part], 1);

  // ---------- the level line that rises with the building, and the glint on the spire ----------
  const level = add(segs([[-1, 0, 1, 0, -1, 1]], .006), light(V(1, .8, .52), 'k *= exp(-vQ.x * vQ.x * 3.2);', 1.6), scene, 6);
  const glint = add(square(), light(V(1, .9, .72), 'vec2 o = vQ; float r = length(o); k *= exp(-r * r * 90.) * 2.2 + exp(-abs(o.y) * 110.) * exp(-abs(o.x) * 2.6) * .8 + exp(-abs(o.x) * 110.) * exp(-abs(o.y) * 3.2) * .55 + exp(-r * 9.) * .25;'), scene, 7);

  // ---------- the name ----------
  const word = new THREE.Group(), sub = new THREE.Group(); scene.add(word, sub);
  const inkM = (c, o = {}) => { const m = surface({ color: c, ...o }); m.uniforms.uFlat.value = 1; return m; };
  const letters = logo.word.map((l, i) => { const g = new THREE.Group(); word.add(g); add(flat(l.d, { map: at }), inkM(C.word), g, 3); return { g, x: (wordInk[i][0] + wordInk[i][1]) / 2 }; });
  const subs = logo.sub.map((l, i) => { const g = new THREE.Group(); sub.add(g); const m = inkM(C.sub, { transparent: true, depthWrite: false }); add(flat(l.d, { map: at }), m, g, 3); return { g, m, x: (subInk[i][0] + subInk[i][1]) / 2 }; });
  const wordMid = (left + right) / 2, subMid = (subInk[0][0] + subInk.at(-1)[1]) / 2;
  // stacked: each letter scaled on its own centre, spacing stretched to the measured width, then centred
  if (tall) {
    letters.forEach(L => { L.g.children[0].geometry.translate(-L.x, -wordBase, 0); L.g.scale.setScalar(S.word.k); L.home = [(L.x - wordMid) * S.word.pos, S.word.base]; });
    subs.forEach(L => { L.g.children[0].geometry.translate(-L.x, -subBase, 0); L.g.scale.setScalar(S.sub.k); L.home = [(L.x - subMid) * S.sub.k, S.sub.base]; });
  } else { letters.forEach(L => { L.home = [0, 0]; }); subs.forEach(L => { L.home = [0, 0]; }); }
  const divider = add(segs([[0, 0, 0, -1, 0, 1]], .03), light(C.divider.clone().multiplyScalar(.13), 'float a = uLen - vQ.x; k *= smoothstep(0., .02, a);', 1.2), scene, 4);
  const rules = tall ? [-1, 1].map(s => add(segs([[s * S.rule.x0, S.rule.y, s * S.rule.x1, S.rule.y, 0, 1]], .03), light(C.sub.clone().multiplyScalar(.32), 'float a = uLen - vQ.x; k *= smoothstep(0., .02, a);', 1.2), scene, 4)) : [];

  // ---------- timing ----------
  const T = { ground: .06, draw: .26, build: 1.05, buildEnd: 2.5, spire: 2.12, top: 2.92, sun: 2.35, flat: 3.05, pan: 2.75, divider: 3.3, word: 3.58, sub: 3.85, shine: 4.4 };
  const yaw = track([[0, -19], [1.3, -13], [2.9, -4], [4.35, 0]]), pitch = track([[0, -13], [1.3, -10], [2.9, -3.5], [4.35, 0]]), roll = track([[0, 3.5], [2.4, 1], [3.6, 0]]);
  const early = tall ? 2.05 : 1;
  const lookY = track([[0, -2.75], [.9, -2.3], [1.8, -.9], [2.6, .1], [2.9, .25]]);
  const size = track([[0, Math.log(3.6 * early)], [.9, Math.log(5.6 * early)], [1.8, Math.log(9.8 * early)], [2.6, Math.log(12.8 * early)], [2.95, Math.log(13.6 * early)]]);
  const fov = track([[0, 34], [1.6, 30], [3.2, 24]]), lens = track([[0, .03], [1.1, .018], [2.3, .005], [2.9, 0]]);
  const eyeNow = V();
  const warm = V(1, .9, .74), sun = V(1, .78, .5), cool = V(.72, .82, 1);

  function pose(t) {
    // camera: a crane shot rising with the building, then the front elevation, then the whole name
    const pan = E.glide(span(t, T.pan, T.pan + 1.6)), H = Math.exp(lerp(size(t), Math.log(END.h), pan)) * lerp(1, .988, smooth(span(t, 4.3, 6)));
    const f = fov(t), dist = H / 2 / Math.tan(f * RAD / 2);
    const look = V(lerp(0, END.x, pan), lerp(lookY(t), END.y, pan), 0), ya = yaw(t) * RAD, pi = pitch(t) * RAD;
    const eye = look.clone().add(V(Math.sin(ya) * Math.cos(pi), Math.sin(pi), Math.cos(ya) * Math.cos(pi)).multiplyScalar(dist));
    const ro = roll(t) * RAD, focusAt = V(0, lerp(groundY + .6, 0, smooth(span(t, .6, 2.6))), 0);
    const camera = { eye, look, fov: f, up: V(Math.sin(ro), Math.cos(ro), 0), focus: eye.distanceTo(focusAt), aperture: dist * lens(t), near: .05, far: 600 };
    VIEW.value.set(w, h, Math.min(w, h) / 1080); LENS.value.set(camera.aperture, camera.focus, 0, 0); eyeNow.copy(eye);

    // the drawing
    const dt = t - T.draw, fadeDraw = 1 - smooth(span(t, 2.4, 3.3));
    dmat.uniforms.uLen.value = dt; dmat.uniforms.uHead.value = 2.4; dmat.uniforms.uGain.value = 1.2 * smooth(span(t, T.draw, T.draw + .25)) * lerp(1, .5, smooth(span(t, 1.5, 2.4))) * fadeDraw; drawing.visible = dt > 0 && fadeDraw > 0;
    fmat.uniforms.uLen.value = dt; fmat.uniforms.uHead.value = 1.6; fmat.uniforms.uGain.value = .5 * dmat.uniforms.uGain.value; foldM.visible = drawing.visible;
    umat.uniforms.uLen.value = dt; umat.uniforms.uHead.value = 1.6; umat.uniforms.uGain.value = .55 * smooth(span(t, T.draw, T.draw + .3)) * fadeDraw; guides.visible = dt > 0 && fadeDraw > 0;
    const fadeGround = 1 - smooth(span(t, 3.1, 4.15));
    gmat.uniforms.uLen.value = (t - T.ground) * 1.0; gmat.uniforms.uHead.value = 2; gmat.uniforms.uGain.value = .9 * smooth(span(t, T.ground, T.ground + .3)) * fadeGround; groundM.visible = t > T.ground && fadeGround > 0;

    // construction: floor by floor up to the head of the arms
    const floor = .42, raw = lerp(groundY - .05, capY + .45, E.soft(span(t, T.build, T.buildEnd))), k0 = Math.floor((raw - groundY) / floor);
    const stepped = groundY + (k0 + smooth(Math.min(1, ((raw - groundY) / floor - k0) * 1.6))) * floor, hgt = lerp(raw, stepped, .55);
    const building = t > T.build && t < T.buildEnd + .15;
    for (const g of [parts.left, parts.right]) { g.visible = t > T.build; for (const m of g.children) { const u = m.material.uniforms; u.uClip.value.set(0, -1 / ms, 0, t < T.buildEnd + .3 ? hgt / 1 : 99); u.uSweep.value.set(0, 1, hgt * ms, .16); u.uSweepGain.value = building ? .9 : 0; u.uSweepTint.value.set(1.5, .98, .55, .55); } }
    const lg = building ? smooth(span(t, T.build, T.build + .2)) * (1 - smooth(span(t, T.buildEnd - .25, T.buildEnd + .1))) : 0;
    level.visible = lg > 0; level.position.set(0, hgt * ms, .05); level.scale.set(5.5, 1, 1); level.material.uniforms.uGain.value = 1.4 * lg;

    // topping out: the spire is raised through the V into place
    const sp = E.settle(span(t, T.spire, T.spire + 1.05)), rise = (1 - sp) * -2.75;
    parts.spire.visible = t > T.spire; parts.spire.position.set(0, rise, lerp(-.5, 0, smooth(span(t, T.spire + .35, T.spire + 1.0))));
    const notch = at(0, logo.facets.find(f => f.part === 'left' && f.tone === 'faceD').pts[2][1])[1];
    for (const m of parts.spire.children) { const u = m.material.uniforms; u.uClip.value.set(0, 1 / ms, 0, sp < 1 ? -notch * 1 + .02 : 99); u.uSweepGain.value = 0; }
    const gk = smooth(span(t, T.top - .12, T.top + .05)) * (1 - smooth(span(t, T.top + .05, T.top + .75)));
    glint.visible = gk > 0; glint.position.set(0, yTop * ms + .02, .3); glint.lookAt(eye); glint.scale.setScalar(lerp(1.35, 1.9, smooth(span(t, T.top - .1, T.top + .6))) * ms); glint.material.uniforms.uGain.value = 3.2 * gk;

    // light: a warm studio, then the low sun passes from left to right over the facets
    const pass = lerp(-26, 30, E.soft(span(t, T.sun, T.sun + 1.55))), sunK = smooth(span(t, T.sun - .2, T.sun + .4)) * (1 - smooth(span(t, T.sun + 1.3, T.sun + 1.8)));
    studio.uSky.value.set(.11, .095, .08); studio.uGround.value.set(.02, .017, .014);
    setLights([
      { at: [-15, 7, 9], look: [0, 0, 0], size: [12, 10], soft: 1.4, color: warm, gain: 1.35 },
      { at: [0, 16, 6], look: [0, 0, 0], size: [16, 4], soft: 1.2, color: warm, gain: 1.0 },
      { at: [pass, -2, 12], look: [pass * .3, 0, 0], size: [3, 30], soft: 1, color: sun, gain: 2.6 * sunK },
      { at: [14, -3, 6], look: [0, 0, 0], size: [5, 12], soft: 1.5, color: cool, gain: .32 },
      { at: [0, 0, 40], size: [36, 26], soft: 9, color: V(1, .96, .9), gain: .35 },
    ]);
    const flatK = smooth(span(t, T.flat, T.flat + .95));
    for (const m of metals) m.uniforms.uFlat.value = flatK;

    // the divider, then the name
    const dv = E.soft(span(t, T.divider, T.divider + .6));
    divider.visible = !tall && dv > 0; divider.position.set(divX, divTop, 0); divider.scale.set(1, divTop - divBot, 1); divider.material.uniforms.uLen.value = dv;
    letters.forEach((L, i) => {
      if (tall) {
        const order = Math.abs(i - (letters.length - 1) / 2), p = E.settle(span(t, T.word + order * .07, T.word + order * .07 + 1.15));
        L.g.position.set(L.home[0], L.home[1] - (1 - p) * cap * 1.05, 0); L.g.visible = p > 0;
        L.g.children[0].material.uniforms.uClip.value.set(0, 1, 0, -(S.word.base - .03));
      } else {
        // all letters glide out together while the spacing opens from 80 %: they can never cross
        const p = E.settle(span(t, T.word, T.word + 1.45)), sp = lerp(.8, 1, p), x = divX + (L.x - divX) * sp - (1 - p) * 2.6;
        L.g.position.set(x - L.x, 0, 0); L.g.visible = p > 0;
        L.g.children[0].material.uniforms.uClip.value.set(1, 0, 0, -(divX + .16));
      }
    });
    subs.forEach((L, i) => {
      const p = E.settle(span(t, T.sub + i * .035, T.sub + i * .035 + .85)), a = smooth(span(t, T.sub + i * .035, T.sub + i * .035 + .5));
      L.g.position.set(L.home[0], L.home[1] - (1 - p) * .3, 0); L.g.visible = a > 0; L.m.uniforms.uAlpha.value = a;
    });
    rules.forEach(r => { const p = E.soft(span(t, T.sub + .1, T.sub + .85)); r.visible = p > 0; r.material.uniforms.uLen.value = p; });

    // one last pass of light over the finished logo
    const sh = smooth(span(t, T.shine, T.shine + 1.3)), sx = lerp(-8, END.x * 2 + 12, sh), sg = Math.sin(Math.PI * sh);
    const dirX = Math.cos(-62 * RAD), dirY = Math.sin(-62 * RAD);
    for (const m of [...metals, ...letters.map(l => l.g.children[0].material)]) if (t > T.shine) { m.uniforms.uSweep.value.set(dirX, dirY, sx * dirX, 1.1); m.uniforms.uSweepGain.value = sg * .5; m.uniforms.uSweepTint.value.set(1, 1, 1, 0); }

    const bu = bg.material.uniforms; bu.uSun.value = smooth(span(t, .3, 2.4)) * lerp(1, .55, smooth(span(t, 3.6, 5))); bu.uDusk.value = smooth(span(t, 0, 1.5));
    bg.userData.c = V(0, lerp(groundY + 1.2, 0, smooth(span(t, .5, 3))), 0);

    for (const n of (new URLSearchParams(location.search).get('hide') ?? '').split(',').filter(Boolean)) ({ glint, divider, groundM, drawing, foldM, guides, level, word, sub, mark, bg })[n].visible = false;
    return { scene, camera, bloom: lerp(.07, .035, smooth(span(t, 3, 4.2))), cut: .82, spread: .9, fade: 0 };
  }
  return {
    duration: 6, shutter: .6, even: true, pose,
    quality: track([[0, 1.6], [1, 1.6], [1.4, 2.2], [2.4, 2.4], [3, 2], [3.6, 1.6], [4.6, 1.2], [5.2, 1]]),
    before: (_, cam) => {
      const p = bg.userData.c.clone().project(cam); bg.material.uniforms.uC.value.set(p.x, p.y);
      const d = cam.position.clone().sub(eyeNow), e = cam.projectionMatrix.elements, side = i => d.dot(V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, i));
      LENS.value.z = side(0) * e[0]; LENS.value.w = side(1) * e[5];
    },
  };
}

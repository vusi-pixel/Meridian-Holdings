/*
 * Neon: "First light"
 * The sun rises behind a planet. The camera pulls back and rolls until the lit edge of the planet is the circle of
 * the logo; a satellite's light draws the ring, a launch draws the needle, and the name lights up like a neon tube.
 * World units: 100 px of the 3840x2160 artwork = 1. Origin = centre of the planet.
 */
import { THREE, bezier, lerp, span, smooth, E, track, rgb, flat, loops } from './engine.js';
import { RAD, V, adder, ink, tagline, cornerMarks } from './kit.js';

const C = [1391.2, 1029.35], at = (x, y) => [(x - C[0]) / 100, (C[1] - y) / 100], R = 2;
const WHITE = rgb('#f5f9fc'), BLUE = rgb('#34bdf3'), CYAN = rgb('#72fbfd'), TAG = rgb('#94a3b8');

const CLIMB = bezier(.42, 0, .75, .72);

export default function ({ w, h, logo, type }) {
  const tall = h > w, scene = new THREE.Scene(), corners = new URLSearchParams(location.search).get('corners') !== '0', add = adder(scene);
  const L = tall
    ? { mark: 1.2, word: { s: .98, x: 0, y: -5.15 }, tag: { s: 1, x: 0, y: -7.5 }, view: { x: 0, y: -2.2, h: 21.6 } }
    : { mark: 1, word: null, tag: { s: 1, x: 5.288, y: -3.527 }, view: { x: 5.288, y: -.28, h: 21.6 } };
  const END = L.view, HALF = END.h * w / h / 2, M = L.mark;

  // ---------- space, planet, atmosphere, sun ----------
  const u = {
    uView: { value: new THREE.Vector4(0, 0, 1, 0) }, uAsp: { value: w / h }, uPx: { value: 1 / h }, uR: { value: R * M },
    uSun: { value: new THREE.Vector4(0, 0, 0, 0) },   // x,y = position, z = how far above the edge, w = strength
    uSunA: { value: 0 }, uSpread: { value: .3 }, uAir: { value: 1 }, uBody: { value: 1 }, uStars: { value: 1 }, uDeep: { value: 0 }, uC: { value: new THREE.Vector2() }, uStar: { value: new THREE.Vector4(0, 0, 1, 0) },
  };
  const space = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy + vec2(projectionMatrix[2][0], projectionMatrix[2][1]) * 0., .9999, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vP;
      uniform vec4 uView, uSun, uStar; uniform vec2 uC; uniform float uAsp, uPx, uR, uSunA, uSpread, uAir, uBody, uStars, uDeep;
      float h1(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      vec3 h3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
      float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      float fbm(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
      vec3 stars(vec2 p, float cell, float keep, float size, float gain) {
        vec2 g = p / cell, i = floor(g); vec3 r = h3(i + cell * 913.); if (r.z > keep) return vec3(0.);
        vec2 c = (i + .2 + .6 * r.xy) * cell; float s = max(size * (.55 + .9 * fract(r.z * 71.)), uPx * 1.1), d = length(p - c) / s, e = size / s;
        return mix(vec3(.72, .86, 1.), vec3(1., .97, .92), fract(r.z * 37.)) * exp(-d * d) * gain * e * e * (.35 + 1.4 * pow(fract(r.z * 117.), 3.));
      }
      void main() {
        vec2 s = vP * vec2(uAsp, 1.) * .5;                         // screen, in frame heights
        float cr = cos(uView.w), sr = sin(uView.w); mat2 rot = mat2(cr, sr, -sr, cr);
        vec2 P = uView.xy + rot * s * uView.z, q = P / uR; float r = length(q), a = r - 1., ang = atan(q.y, q.x);
        float da = abs(mod(ang - uSunA + 3.14159265, 6.2831853) - 3.14159265), px = uPx * uView.z / uR;
        float disc = smoothstep(px, -px, a) * uBody;

        // deep space
        vec2 fc = (vP - uC) * vec2(uAsp, 1.) / min(uAsp, 1.15); float fr = length(fc);
        vec3 c = mix(vec3(.0012, .0020, .0042), vec3(.0022, .0062, .0118), exp(-dot(vP, vP) * .5)) + vec3(.0036, .0185, .0300) * exp(-fr * fr * 2.1) * uDeep;
        vec2 sp = rot * s * uStar.z + uStar.xy;
        c += (stars(sp, .031, .34, .00075, .50) + stars(sp + 7.3, .083, .40, .00105, 1.1) + stars(sp + 3.1, .24, .40, .0015, 2.4)) * uStars * (1. - .75 * exp(-max(a, 0.) * 9.) * uAir);

        // body of the planet: night side, cloud tops near the edge catch a little of the light
        vec3 n = vec3(q, sqrt(max(0., 1. - r * r)));
        float near = exp(-da * da / (uSpread * uSpread * 2.2));
        if (disc > 0.) {
          float cl = uBody > .01 ? fbm(n * vec3(9., 9., 9.) + vec3(4., 2., 1.)) : .5, cl2 = fbm(n * 34. + cl * 2.); cl = smoothstep(.36, .74, cl * .68 + cl2 * .32);
          vec3 body = vec3(.0008, .0020, .0040) + vec3(.004, .030, .060) * exp(a / .16) * near + (vec3(.02, .15, .27) * exp(a / .05) + vec3(.16, .62, .86) * exp(a / .013)) * (.18 + .95 * cl) * near;
          c = mix(c, body, disc);
        }
        // air: a hard bright line, a cyan band and a wide blue haze
        float o = max(a, 0.), in_ = max(-a, 0.), wide = exp(-da * da / (uSpread * uSpread * 5.));
        vec3 air = vec3(.80, .98, 1.) * 1.9 * exp(-o / .0026) * exp(-in_ / .0018) * near
          + vec3(.10, .60, 1.) * .78 * exp(-o / .0098) * exp(-in_ / .0050) * mix(near, wide, .3)
          + vec3(.020, .17, .46) * .42 * exp(-o / .040) * exp(-in_ / .016) * wide
          + vec3(.004, .035, .11) * .5 * exp(-o / .17) * exp(-in_ / .03) * wide;
        c += air * uAir;

        // sun: hidden by the planet itself, while its glare belongs to the lens
        vec2 e = P - uSun.xy; float d = length(e) / uView.z, k = uSun.w;
        vec2 es = vec2(dot(e, rot * vec2(1., 0.)), dot(e, rot * vec2(0., 1.))) / uView.z;
        c += (1. - disc) * vec3(1., .98, .94) * 40. * exp(-pow(d / .0135, 2.)) * k;
        c += vec3(.72, .93, 1.) * (1.15 / (1. + pow(d / .024, 2.)) + .17 / (1. + pow(d / .13, 2.))) * k;
        float sa = atan(es.y, es.x); c += vec3(.62, .90, 1.) * .5 * pow(abs(cos(sa * 3. + .4)), 60.) / (1. + pow(d / .05, 2.)) * k;
        c += vec3(.36, .80, 1.) * .95 * exp(-abs(es.y) / .0020) / (1. + pow(es.x / .17, 2.)) * k;
        gl_FragColor = vec4(c, 1.);
      }`,
  }), scene, -10);
  void space;

  // ---------- pieces of the mark, drawn by light ----------
  const mark = new THREE.Group(); mark.scale.setScalar(M); scene.add(mark);
  const part = id => logo.mark.find(m => m.id === id).d;
  const traced = o => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uColor: { value: o.color }, uCtr: { value: new THREE.Vector2(...(o.c ?? [0, 0])) }, uFlatten: { value: o.flat ?? 1 }, uA0: { value: o.a0 ?? 0 }, uDir: { value: o.dir ?? 1 }, uHead: { value: 0 }, uMid: { value: o.mid ?? R }, uW: { value: 9 }, uHot: { value: 0 }, uTail: { value: o.tail ?? 3 }, uTip: { value: 1 }, uShow: { value: 1 }, uGlint: { value: new THREE.Vector2(-9, 0) } },
    vertexShader: 'varying vec2 vL; void main() { vL = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vL; uniform vec3 uColor; uniform vec2 uCtr, uGlint; uniform float uFlatten, uA0, uDir, uHead, uMid, uW, uHot, uTail, uTip, uShow;
      void main() {
        vec2 p = (vL - uCtr) * vec2(1., uFlatten); float s = mod(uDir * (atan(p.y, p.x) - uA0), 6.2831853), b = uHead - s; if (b < 0.) discard;
        if (abs(length(p) - uMid) > uW) discard;
        float g = exp(-pow((s - uGlint.x) / .22, 2.)) * uGlint.y;
        gl_FragColor = vec4(uColor * (1. + uHot) + (uColor * .4 + .6) * 5. * uTip * exp(-b * uTail) + (uColor * .3 + .7) * g, uShow);
      }`,
  });
  const ar = (x, y, cx, cy, k = 1) => { const p = at(x, y); return Math.atan2((p[1] - cy) * k, p[0] - cx); };
  const cyC = (C[1] - 1036.5) / 100, rc = [0, (C[1] - 1021.6) / 100], FL = 3.06 / .716;   // centre line of the ring and its flattening
  const cyan = add(flat(part('cyan'), { map: at }), traced({ color: CYAN, c: [0, cyC], mid: 1.9685 }), mark, 4);
  const arcL = add(flat(part('arcL'), { map: at }), traced({ color: WHITE, a0: ar(1172, 1042, 0, 0) + .0, dir: -1, mid: 1.995 }), mark, 4);
  const arcR = add(flat(part('arcR'), { map: at }), traced({ color: WHITE, a0: ar(1610, 1042, 0, 0), dir: 1, mid: 1.995 }), mark, 4);
  const ringA = ar(1161, 974, ...rc, FL);
  const ringL = add(flat(part('ringL'), { map: at }), traced({ color: WHITE, c: rc, flat: FL, a0: ringA - .06, dir: 1, mid: 3.06, tail: 2.6 }), mark, 6);
  const ringR = add(flat(part('ringR'), { map: at }), traced({ color: WHITE, c: rc, flat: FL, a0: ringA - .06, dir: 1, mid: 3.06, tail: 2.6 }), mark, 6);

  const needleMat = c => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uColor: { value: c }, uY: { value: -9 }, uHot: { value: 0 }, uTip: { value: 1 } },
    vertexShader: 'varying vec2 vL; void main() { vL = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; varying vec2 vL; uniform vec3 uColor; uniform float uY, uHot, uTip; void main() { float b = uY - vL.y; if (b < 0.) discard; gl_FragColor = vec4(uColor * (1. + uHot) + (uColor * .5 + .5) * 4. * uTip * exp(-b * 1.3), 1.); }',
  });
  const blue = add(flat(part('blue'), { map: at }), needleMat(BLUE), mark, 8), white = add(flat(part('white'), { map: at }), needleMat(WHITE), mark, 8);

  // ---------- moving lights ----------
  const spark = () => add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uG: { value: 1 }, uK: { value: V(.6, .92, 1) } },
    vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; varying vec2 q; uniform float uG; uniform vec3 uK; void main() { float r = length(q), f = smoothstep(1., .2, r); gl_FragColor = vec4((vec3(1.) * 9. * exp(-r * r * 260.) + uK * .16 / (.02 + r * r * 14.) * f * f) * uG, 1.); }',
  }), scene, 9);
  const sat = spark(), rocket = spark(), far = spark();
  const beam = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uG: { value: 1 } },
    vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; varying vec2 q; uniform float uG; void main() { float y = q.y * .5 + .5, x = abs(q.x); gl_FragColor = vec4((vec3(1.) * exp(-x * x * 90.) * 3. + vec3(.2, .75, 1.) * .35 * exp(-x * 5.) * (1. - x)) * pow(y, 2.2) * smoothstep(1., .985, y) * uG, 1.); }',
  }), scene, 7);

  // ---------- quiet orbit lines behind the finished logo ----------
  const thin = (rx, ry, tilt, hw) => {
    const p = [], q = [], ix = [], n = 720, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, nx = Math.cos(t) * ry, ny = Math.sin(t) * rx, l = Math.hypot(nx, ny); for (const s of [-hw, hw]) { const x = Math.cos(t) * rx + nx / l * s, y = Math.sin(t) * ry + ny / l * s; p.push(x * ct - y * st, x * st + y * ct, 0); q.push(i / n, s); } if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(ix); return g;
  };
  const lineMat = c => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: c }, uLen: { value: 0 }, uG: { value: 1 }, uHead: { value: -1 }, uHg: { value: 0 } },
    vertexShader: 'attribute vec2 q; varying vec2 vQ; void main() { vQ = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; varying vec2 vQ; uniform vec3 uC; uniform float uLen, uG, uHead, uHg; void main() { if (vQ.x > uLen) discard; float d = mod(uHead - vQ.x, 1.); gl_FragColor = vec4(uC * uG + vec3(.45, .85, 1.) * exp(-d * 26.) * uHg, 1.); }',
  });
  const O = tall ? { rx: 5.5, ry: 9.2, tilt: 8 * RAD } : { rx: 14.6, ry: 5.3, tilt: 9 * RAD }, CR = tall ? 8.6 : 10.37;
  const orbit = add(thin(O.rx, O.ry, O.tilt, .0085), lineMat(V(.024, .040, .052)), scene, 1), circle = add(thin(CR, CR, 0, .0085), lineMat(V(.005, .026, .046)), scene, 1);
  orbit.position.set(END.x, END.y, 0); circle.position.set(END.x, END.y, 0);

  // ---------- the name: outlines light up, then fill ----------
  const word = new THREE.Group(); scene.add(word);
  if (L.word) { const cx = (2313.8 - C[0]) / 100, cy = (C[1] - 1015.5) / 100; word.scale.setScalar(L.word.s); word.position.set(L.word.x - cx * L.word.s, L.word.y - cy * L.word.s, 0); }
  const ribbon = (d, hw) => {
    const p = [], q = [], ix = [];
    for (const l of loops(d, at, 1)) {
      const n = l.length, len = [0]; for (let i = 0; i < n; i++) len.push(len[i] + l[i].distanceTo(l[(i + 1) % n]));
      for (let i = 0; i < n; i++) {
        const a = l[i], b = l[(i + 1) % n], dx = (b.x - a.x), dy = (b.y - a.y), m = Math.hypot(dx, dy) || 1, ux = dx / m * hw, uy = dy / m * hw, k = p.length / 3;
        for (const [pt, e, s, t] of [[a, -1, -1, len[i]], [a, -1, 1, len[i]], [b, 1, 1, len[i + 1]], [b, 1, -1, len[i + 1]]]) { p.push(pt.x + ux * e * .6 - uy * s, pt.y + uy * e * .6 + ux * s, 0); q.push(t / len[n], s); }
        ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(ix); return g;
  };
  const tube = () => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uLen: { value: 0 }, uG: { value: 1 } },
    vertexShader: 'attribute vec2 q; varying vec2 vQ; void main() { vQ = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; varying vec2 vQ; uniform float uLen, uG; void main() { float s = min(vQ.x, 1. - vQ.x) * 2.; if (s > uLen) discard; gl_FragColor = vec4((vec3(.42, .93, 1.) + vec3(1.) * 2.2 * exp(-(uLen - s) * 9.)) * uG, 1.); }',
  });
  const letters = logo.word.map(l => ({ line: add(ribbon(l.d, .019), tube(), word, 10), fill: add(flat(l.d, { map: at }), ink(WHITE, { transparent: true, depthWrite: false }), word, 9) }));
  const tag = tagline({ scene, type, words: type.neon, color: TAG, dotColor: TAG, scale: L.tag.s, x: L.tag.x, y: L.tag.y });
  const cmat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.075, .090, .108), side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false });
  const place = cornerMarks({ scene, material: cmat, half: HALF, height: END.h });

  // ---------- movement ----------
  const T = { arcs: 1.62, ring: 1.78, rise: 2.42, word: 3.1, tag: 3.85 };
  const A0 = -56 * RAD;
  const zoom = track([[0, Math.log(tall ? .95 : .62)], [.85, Math.log(tall ? 1.25 : .86)], [2.35, Math.log(tall ? 14.5 : 9.6)], [3.95, Math.log(END.h * .988)], [6.2, Math.log(END.h)]]);
  const roll = track([[0, -122], [.85, -112], [2.45, 0]]);
  const ringAt = s => { const a = ringA - .06 + s; return [(rc[0] + Math.cos(a) * 3.06) * M, (rc[1] + Math.sin(a) * .716) * M]; };

  function pose(t) {
    const H = Math.exp(zoom(t)), ro = roll(t) * RAD, pull = E.glide(span(t, .8, 2.3)), pan = E.glide(span(t, 2.75, 4.0));
    const lx = lerp(Math.cos(A0) * R * M * 1.012, 0, pull), ly = lerp(Math.sin(A0) * R * M * 1.012, 0, pull);
    const look = V(lerp(lx, END.x, pan), lerp(ly, END.y, pan), 0), dist = H / 2 / Math.tan(12 * RAD);
    const camera = { eye: look.clone().setZ(dist), look, fov: 24, up: V(-Math.sin(ro), Math.cos(ro), 0), focus: dist, aperture: 0, near: dist * .2, far: dist * 3 };
    u.uView.value.set(look.x, look.y, H, ro);
    u.uStar.value.set(look.x * .012, look.y * .012, lerp(.86, 1.06, smooth(span(t, 0, 4))), 0);

    // sunrise, then the light settles along the lower edge
    const sunA = lerp(A0, -Math.PI / 2, E.glide(span(t, .95, 2.35))), rise = track([[0, .965], [.5, 1.0], [.95, 1.013], [1.75, .93]])(t), on = smooth(span(t, .2, .75)) * (1 - smooth(span(t, 1.1, 1.75)));
    u.uSunA.value = sunA; u.uSun.value.set(Math.cos(sunA) * R * M * rise, Math.sin(sunA) * R * M * rise, 0, on);
    u.uSpread.value = lerp(lerp(.07, .155, smooth(span(t, 0, .9))), .80, smooth(span(t, .95, 2.2)));
    u.uAir.value = lerp(.35, 1.25, smooth(span(t, .05, .8))) * (1 - smooth(span(t, 2.0, 3.2))); u.uBody.value = 1 - smooth(span(t, 1.9, 2.8));
    u.uStars.value = lerp(.5, 1, smooth(span(t, .0, 1.2))) * lerp(1, .20, smooth(span(t, 2.3, 3.9))); u.uDeep.value = smooth(span(t, 1.8, 3.6));

    // the lit edge thickens into the cyan arc; light climbs both sides of the circle
    const cg = smooth(span(t, 1.45, 2.5)), cu = cyan.material.uniforms;
    cyan.visible = cg > 0; cu.uA0.value = -Math.PI; cu.uHead.value = 7; cu.uW.value = lerp(.004, .21, cg); cu.uHot.value = 2.6 * (1 - smooth(span(t, 1.7, 3.0))); cu.uTip.value = 0; cu.uShow.value = smooth(span(t, 1.45, 1.8));
    for (const m of [arcL, arcR]) { const p = E.soft(span(t, T.arcs, T.arcs + 1.0)), v = m.material.uniforms; m.visible = p > 0; v.uHead.value = p * 1.75; v.uW.value = lerp(.02, .22, smooth(span(t, T.arcs + .1, T.arcs + .95))); v.uTip.value = 1 - smooth(span(t, T.arcs + .55, T.arcs + 1.25)); v.uHot.value = .8 * (1 - smooth(span(t, T.arcs + .4, T.arcs + 1.4))); }

    // a satellite's light draws the ring, passes behind the planet and leaves along the wide orbit
    const rp = E.soft(span(t, T.ring, T.ring + 1.25)), sweep = 5.55 * rp, [sx, sy] = ringAt(sweep), lead = smooth(span(t, T.ring - .25, T.ring));
    for (const m of [ringL, ringR]) { const v = m.material.uniforms; m.visible = rp > 0; v.uHead.value = sweep; v.uTip.value = 1 - smooth(span(t, T.ring + .85, T.ring + 1.6)); v.uHot.value = .9 * (1 - smooth(span(t, T.ring + .6, T.ring + 1.7))); v.uGlint.value.set(lerp(-.6, 6.4, smooth(span(t, 4.35, 5.75))), .95); }
    sat.position.set(sx, sy, 0); sat.scale.setScalar(H * .085); const hid = sy > rc[1] * M && sweep > 3 ? 1 - smooth(span(Math.abs(sx) / M, 1.75, 2.25)) : 0;
    sat.material.uniforms.uG.value = lead * (1 - hid) * (1 - smooth(span(t, T.ring + 1.05, T.ring + 1.35))); sat.visible = sat.material.uniforms.uG.value > 0;

    // launch: a streak climbs the centre line, then the two halves of the needle open from it
    const sky = lerp(-4.6, 15, CLIMB(span(t, T.rise, T.rise + .95))) * M, hy = Math.min(sky, 2.97 * M), open = E.settle(span(t, T.rise + .46, T.rise + 1.4)), openW = E.settle(span(t, T.rise + .52, T.rise + 1.5)), fade = 1 - smooth(span(t, T.rise + .55, T.rise + .95));
    for (const [m, p] of [[blue, open], [white, openW]]) { m.visible = t > T.rise + .04; m.scale.x = lerp(.035, 1, p); const v = m.material.uniforms; v.uY.value = hy / M; v.uTip.value = 1 - smooth(span(t, T.rise + .4, T.rise + 1.2)); v.uHot.value = 1.5 * (1 - smooth(span(t, T.rise + .3, T.rise + 1.25))); }
    beam.visible = t > T.rise && fade > 0; beam.position.set(0, sky - 2.6 * M, 0); beam.scale.set(.34 * M, 2.6 * M, 1); beam.material.uniforms.uG.value = fade * smooth(span(t, T.rise, T.rise + .12));
    rocket.position.set(0, sky, 0); rocket.scale.setScalar(H * .11); rocket.material.uniforms.uG.value = fade * smooth(span(t, T.rise, T.rise + .15)); rocket.visible = t > T.rise && fade > 0;

    // the name
    letters.forEach(({ line, fill }, i) => {
      const a = T.word + i * .11, p = E.soft(span(t, a, a + .85)), f = smooth(span(t, a + .5, a + 1.1));
      line.visible = p > 0 && t < a + 1.9; line.material.uniforms.uLen.value = p * 1.001; line.material.uniforms.uG.value = 1.5 * (1 - smooth(span(t, a + .75, a + 1.5)));
      fill.visible = f > 0; fill.material.uniforms.uAlpha.value = f; fill.material.uniforms.uGlow.value.set(.25, .75, .9).multiplyScalar(.9 * Math.sin(Math.PI * smooth(span(t, a + .45, a + 1.5))));
    });
    tag(t, T.tag);

    // quiet lines and one small light that keeps travelling
    const ol = E.glide(span(t, 3.0, 4.7)), go = lerp(.02, .30, span(t, 3.2, 6.6));
    for (const m of [orbit, circle]) { m.material.uniforms.uLen.value = ol; m.visible = ol > 0; }
    orbit.material.uniforms.uHead.value = go; orbit.material.uniforms.uHg.value = .5 * smooth(span(t, 4.0, 5.0));
    const oa = go * Math.PI * 2, ox = Math.cos(oa) * O.rx, oy = Math.sin(oa) * O.ry; far.position.set(END.x + ox * Math.cos(O.tilt) - oy * Math.sin(O.tilt), END.y + ox * Math.sin(O.tilt) + oy * Math.cos(O.tilt), 0);
    far.scale.setScalar(.42); far.material.uniforms.uG.value = .8 * smooth(span(t, 4.0, 4.9)); far.visible = t > 4.0;
    cmat.opacity = corners ? smooth(span(t, 2.9, 3.8)) : 0; place(lerp(lx, END.x, pan), lerp(ly, END.y, pan), E.glide(span(t, 2.6, 4.0)), corners && t > 2.9);

    const g = V(END.x, END.y - .3, 0); space.userData.g = g;
    return { scene, camera, bloom: lerp(.11, .035, smooth(span(t, 2.6, 4.4))), cut: .85, spread: .92, fade: 1 - smooth(span(t, 0, .5)), fadeTo: V(.0012, .0020, .0042) };
  }
  return {
    duration: 6.2, shutter: .62, pose, quality: track([[0, 1.2], [.8, 1.4], [1.3, 3], [2.3, 3], [2.8, 2], [3.9, 1.6], [4.6, 1]]),
    before: (_, cam) => { const p = space.userData.g.clone().project(cam); u.uC.value.set(p.x, p.y); },
  };
}

/*
 * Neon: "One light"
 * One light, followed from the launch pad to the logo. NASA's engines start in the dark; the fire becomes the flame of a Falcon Heavy, then of a
 * Falcon 9 that lights the clouds from inside, then the light in which a start-up's lander comes down on the Moon. Its dust closes over the camera,
 * and the light returns as a sunrise seen from orbit: the edge of the Earth curls up into the circle of the mark, a launch climbs through it on a
 * fan of blue and hardens into the needle, and the name glides out from behind.
 * All of the footage is NASA's own (see brand/source/README.md), prepared by film/footage-neon.mjs.
 * Units of the mark: 100 px of the 3840x2160 artwork = 1, origin in the middle of its circle.
 */
import { THREE, bezier, clamp, lerp, span, smooth, E, track, rgb, flat } from './engine.js';
import { RAD, V } from './kit.js';

const SET = '/pieces/neon-real/', C = [1391.2, 1029.35], at = (x, y) => [(x - C[0]) / 100, (C[1] - y) / 100], R = 2;
const WHITE = rgb('#f5f9fc'), BLUE = rgb('#34bdf3'), CYAN = rgb('#72fbfd'), GROUND = V(.0012, .0020, .0042);

// ---------- timing: seconds of the film, and which picture of each stretch is shown then ----------
const T = { heavy: [1.32, 1.84], clouds: [2.42, 2.86], moon: [3.34, 3.80], dust: [4.12, 4.66], dawn: [4.34, 4.74], pull: [4.74, 6.12], climb: [5.40, 6.08], arcs: 5.72, ring: 5.78, solid: 6.02, word: 6.44, end: 7.8 };
const fireAt = track([[0, 5], [.4, 24], [.8, 64], [1.2, 118], [1.6, 170], [1.9, 206]]), heavyAt = track([[1.2, 44], [2.0, 128], [2.9, 252]]), cloudsAt = track([[2.4, 78], [2.9, 170], [3.4, 262], [3.85, 318]]);
const moonAt = track([[3.3, 12], [3.7, 44], [4.1, 98], [4.4, 132], [4.75, 150]]), earthAt = track([[4.3, 92], [4.9, 164], [5.5, 242], [6.1, 312]]);

// a stretch of footage: the picture before and the picture after this moment, ready for the graphics chip
function reel(folder, count) {
  const make = () => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; return t; }, r = { a: make(), b: make(), k: 0 }, kept = new Map();
  const get = i => {
    if (!kept.has(i)) kept.set(i, fetch(`${SET}${folder}/${String(i + 1).padStart(4, '0')}.jpg`).then(q => q.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY' })));
    for (const [k, old] of kept) if (kept.size > 5 && Math.abs(k - i) > 1) { kept.delete(k); old.then(m => m.close()); } return kept.get(i);
  };
  r.show = async place => { const p = clamp(place, 0, count - 1.001), i = Math.floor(p); for (const [t, j] of [[r.a, i], [r.b, i + 1]]) { const m = await get(j); if (t.image !== m) { t.dispose(); t.image = m; t.needsUpdate = true; } } r.k = p - i; };
  return r;
}

export default async function ({ w, h, logo }) {
  const tall = h > w, asp = w / h, scene = new THREE.Scene(), where = await fetch(SET + 'where.json').then(r => r.json());
  const reels = Object.fromEntries(Object.entries(where.n).map(([k, n]) => [k, reel(k, n)])), [rx, ry, R0, earthAsp] = where.rim;
  const add = (geo, mat, order = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; parent.add(m); return m; };
  const from = (list, i) => { const p = clamp(i, 0, list.length - 1), a = Math.floor(p), b = Math.min(list.length - 1, a + 1); return list[a].map((v, k) => lerp(v, list[b][k], p - a)); };

  // ---------- the footage ----------
  // Two scenes at a time: the one that is on, and the one that spreads out of its light. A picture is placed by the point of it that stands in the
  // middle of the screen, how many picture heights fill the screen, and its turn
  const ASP = { fire: 2304 / 2152, heavy: 16 / 9, clouds: 16 / 9, moon: 508 / 380, earth: earthAsp }, KIND = { fire: 0, heavy: 1, clouds: 2, moon: 3, earth: 4 };
  const slot = () => ({ a: { value: null }, b: { value: null }, k: { value: 0 }, kind: { value: 0 }, ar: { value: 1 }, at: { value: new THREE.Vector4(.5, .5, 1, 0) }, gain: { value: 1 } }), S = slot(), N = slot();
  const U = { uSa: S.a, uSb: S.b, uSk: S.k, uSn: S.kind, uSr: S.ar, uSp: S.at, uSg: S.gain, uNa: N.a, uNb: N.b, uNk: N.k, uNn: N.kind, uNr: N.ar, uNp: N.at, uNg: N.gain,
    uAsp: { value: asp }, uPx: { value: 1 / h }, uLight: { value: new THREE.Vector2() }, uJoin: { value: 0 }, uHold: { value: 0 }, uSwell: { value: 0 }, uTall: { value: tall ? 1 : 0 },
    uGlobe: { value: new THREE.Vector4(0, 0, 1, 1) }, uArc: { value: new THREE.Vector2(...where.arc) }, uBend: { value: new THREE.Vector4(...where.bend) }, uJit: { value: new THREE.Vector2() }, uRim: { value: new THREE.Vector4(rx, ry, R0, earthAsp) }, uBall: { value: 0 }, uReal: { value: 1 }, uAir: { value: 0 }, uGround: { value: 0 }, uC: { value: new THREE.Vector2() }, uTurn: { value: 0 }, uDust: { value: 0 } };
  add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 vS; void main() { vS = position.xy * .5; gl_Position = vec4(position.xy, .99999, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vS; uniform sampler2D uSa, uSb, uNa, uNb; uniform float uSk, uSn, uSr, uSg, uNk, uNn, uNr, uNg, uAsp, uPx, uJoin, uHold, uSwell, uTall, uBall, uReal, uAir, uGround, uTurn, uDust; uniform vec4 uSp, uNp, uGlobe, uRim; uniform vec4 uBend; uniform vec2 uLight, uC, uArc, uJit;
      const vec3 W = vec3(.2126, .7152, .0722);
      vec2 fold(vec2 v) { v = abs(v); return 1. - abs(1. - v); }
      vec3 two(sampler2D a, sampler2D b, float k, vec2 v) { v = clamp(fold(v), .0015, .9985); return mix(texture2D(a, v).rgb, texture2D(b, v).rgb, k); }
      vec3 tone(vec3 c, float black, float gain, float bite, float sat, vec3 cool, vec3 warm) { c = max(c - black, 0.) * gain; float l = dot(c, W); c = mix(vec3(l), c, sat); c = pow(max(c, 0.), vec3(bite)); return c * mix(cool, warm, smoothstep(.02, .55, l)); }
      vec3 grade(float kind, vec3 c, vec2 v, float g) {
        if (kind < .5) return tone(c, .0006, g, 1.10, .96, vec3(.80, .94, 1.24), vec3(1.04, .93, .92));                                  // NASA's engines: blue-black shadows, fire as the camera saw it
        if (kind < 1.5) { c = tone(c, .012, g, 1.66, .90, vec3(.60, .84, 1.12), vec3(1.10, .90, .82)); return c; }                       // Falcon Heavy: the day falls to dusk around its flame
        if (kind < 2.5) return tone(c, .016, g, 1.34, .80, vec3(.62, .84, 1.22), vec3(1.05, .95, .93));                                   // Falcon 9: night, and cloud lit from inside
        if (kind < 3.5) { c = tone(vec3(dot(c, W)), .0075, g, 1.12, 1., vec3(.72, .90, 1.16), vec3(.96, 1., 1.05)); return c * smoothstep(.15, .20, 1. - v.y + .02 * v.x); }   // the Moon: silver
        return tone(c, .0010, g, 1.06, 1.06, vec3(.80, .98, 1.22), vec3(.96, 1., 1.05));                                                  // the Earth
      }
      vec3 look(float kind, sampler2D a, sampler2D b, float k, float ar, vec4 m, float g, vec2 p) {
        vec2 v; float night = 1.;
        if (kind > 3.5) {   // the Earth: its picture is laid along the edge of a circle, first the true one, then an ever smaller one
          vec2 d = p - uGlobe.xy; float r = length(d), th = atan(d.x, -d.y), z = uGlobe.w, w = uArc.y - uArc.x, f = mod(th * uGlobe.z * z / uRim.z + uTurn - uArc.x, 2. * w); f = uArc.x + (f > w ? 2. * w - f : f); float e = f * 5., q = uRim.z + (r - uGlobe.z) * z + uBend.x + e * (uBend.y + e * (uBend.z + e * uBend.w));
          v = vec2(uRim.x + q * sin(f), uRim.y - q * cos(f)) / vec2(ar, 1.);
          night = smoothstep(0., .07, v.y) * mix(1., smoothstep(1.02, .72, v.y) * smoothstep(2.35, 1.25, abs(th)) * smoothstep(.26, .05, (r - uGlobe.z) * z), uBall);
        } else { float c = cos(m.w), s = sin(m.w); v = m.xy + mat2(c, s, -s, c) * p * m.z / vec2(ar, 1.); }
        return grade(kind, two(a, b, k, v), v, g) * night;
      }
      vec3 h3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
      vec3 stars(vec2 p, float cell, float keep, float size, float gain) { vec2 i = floor(p / cell); vec3 r = h3(i + cell * 913.); if (r.z > keep) return vec3(0.); vec2 c = (i + .2 + .6 * r.xy) * cell; float s = max(size * (.55 + .9 * fract(r.z * 71.)), uPx * 1.1), d = length(p - c) / s, e = size / s; return mix(vec3(.72, .86, 1.), vec3(1., .97, .92), fract(r.z * 37.)) * exp(-d * d) * gain * e * e * (.35 + 1.4 * pow(fract(r.z * 117.), 3.)); }
      void main() {
        vec2 p = vec2(vS.x * uAsp, vS.y) + uJit; vec3 c = look(uSn, uSa, uSb, uSk, uSr, uSp, uSg, p);
        if (uDust > 0.) { vec2 e = p - vec2(-.08, .18); c *= mix(vec3(1.), vec3(.50, .74, 1.10), uDust) * exp(-dot(e, e) * 9. * uDust) * pow(1. - uDust, 1.5); }
        if (uJoin > 0.) {   // the next scene opens out of the light. uHold: how much longer (or, below 0, shorter) the brightest parts of the old one stay
          vec3 d = look(uNn, uNa, uNb, uNk, uNr, uNp, uNg, p); float r = length((p - uLight) * vec2(mix(.82, 1.25, uTall), 1.)), l = min(dot(c, W), 1.), f = uJoin * 2.02 - .5 - r * .92 - uHold * l * sin(3.14159 * uJoin); float m = smoothstep(0., mix(.10, .5, smoothstep(.22, .62, uJoin)), f), go = smoothstep(.45, 1., uJoin); c = uNn > 2.5 ? mix(c, l * vec3(.62, .74, .92), go) : c * mix(vec3(1.), uNn < 1.5 ? vec3(.20, .045, .008) : vec3(.95, .36, .10), max(m, go)); if (uNn < 2.5) d *= mix(vec3(1.10, .62, .34), vec3(1.), smoothstep(0., .7, m)); c = uNn > 3.5 ? c * (1. - smoothstep(.30, 1., uJoin)) + d * m : mix(c, d, m);
        }
        c *= 1. + uSwell; c *= 1. - .46 * smoothstep(.10, .62, dot(vS, vS) * mix(1.25, 1., uTall)) * (1. - uGround);
        c *= uReal;
        // the edge of the Earth as the mark draws it: a hard line of light, a band of cyan and a wide blue haze
        if (uAir > 0.) {
          vec2 d = p - uGlobe.xy; float r = length(d) / uGlobe.z - 1., a = abs(atan(d.x, -d.y)), near = exp(-a * a / 1.5), wide = exp(-a * a / 3.4), o = max(r, 0.), i = max(-r, 0.);
          c += uAir * (vec3(.10, .60, 1.) * .62 * exp(-o / .016) * exp(-i / .010) * mix(near, wide, .3) + vec3(.020, .17, .46) * .40 * exp(-o / .070) * exp(-i / .045) * wide + vec3(.004, .035, .11) * .42 * exp(-o / .30) * exp(-i / .09) * wide);
        }
        if (uGround > 0.) { vec2 e = p - uC; vec3 g = mix(vec3(.0012, .0020, .0042), vec3(.0022, .0062, .0118), exp(-dot(vS, vS) * 2.)) + vec3(.0036, .0185, .0300) * exp(-dot(e, e) * 3.2); g += (stars(p, .031, .34, .00075, .30) + stars(p + 7.3, .083, .40, .00105, .7) + stars(p + 3.1, .24, .40, .0015, 1.5)); c += g * uGround * .72; }
        gl_FragColor = vec4(c, 1.);
      }` }), -10);

  // ---------- the mark and the name, on a sheet that hangs in front of the camera ----------
  const sheet = new THREE.Group(), mark = new THREE.Group(), word = new THREE.Group(); scene.add(sheet); sheet.add(mark, word);
  // Screens cut the sides off: a phone (20:9) shows the middle 80% of the upright film, a 4:3 tablet the middle 75% of the wide one. Mark and name stay inside that
  const M = tall ? 1.2 : 1, WS = tall ? .98 : 1, END = tall ? { x: 0, y: -1.65, h: 28 } : { x: 5.30, y: .15, h: 21.6 }, lockH = tall ? 22.6 : 11.2; mark.scale.setScalar(M);
  const part = id => flat(logo.mark.find(m => m.id === id).d, { map: at });
  const traced = o => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uColor: { value: o.color }, uCtr: { value: new THREE.Vector2(...(o.c ?? [0, 0])) }, uFlatten: { value: o.flat ?? 1 }, uA0: { value: o.a0 ?? 0 }, uDir: { value: o.dir ?? 1 }, uHead: { value: 0 }, uMid: { value: o.mid ?? R }, uW: { value: 9 }, uHot: { value: 0 }, uTail: { value: o.tail ?? 3 }, uTip: { value: 1 }, uShow: { value: 1 }, uGlint: { value: new THREE.Vector2(-9, 0) } },
    vertexShader: 'varying vec2 vL; void main() { vL = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vL; uniform vec3 uColor; uniform vec2 uCtr, uGlint; uniform float uFlatten, uA0, uDir, uHead, uMid, uW, uHot, uTail, uTip, uShow;
      void main() {
        vec2 p = (vL - uCtr) * vec2(1., uFlatten); float s = mod(uDir * (atan(p.y, p.x) - uA0), 6.2831853), b = uHead - s; if (b < 0.) discard; if (abs(length(p) - uMid) > uW) discard;
        gl_FragColor = vec4(uColor * (1. + uHot) + (uColor * .4 + .6) * 5. * uTip * exp(-b * uTail) + (uColor * .3 + .7) * exp(-pow((s - uGlint.x) / .22, 2.)) * uGlint.y, uShow);
      }` });
  const ar = (x, y, cx, cy, k = 1) => { const p = at(x, y); return Math.atan2((p[1] - cy) * k, p[0] - cx); }, cyC = (C[1] - 1036.5) / 100, rc = [0, (C[1] - 1021.6) / 100], FL = 3.06 / .716, ringA = ar(1161, 974, ...rc, FL);   // centre line of the ring and its flattening
  const cyan = add(part('cyan'), traced({ color: CYAN, c: [0, cyC], mid: 1.9685, a0: -Math.PI }), 4, mark);
  const arcL = add(part('arcL'), traced({ color: WHITE, a0: ar(1172, 1042, 0, 0), dir: -1, mid: 1.995 }), 4, mark), arcR = add(part('arcR'), traced({ color: WHITE, a0: ar(1610, 1042, 0, 0), dir: 1, mid: 1.995 }), 4, mark);
  const [ringL, ringR] = ['ringL', 'ringR'].map(id => add(part(id), traced({ color: WHITE, c: rc, flat: FL, a0: ringA - .06, dir: 1, mid: 3.06, tail: 2.6 }), 6, mark));
  // the needle hardens from its point downwards
  const needle = c => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uColor: { value: c }, uY: { value: 9 }, uSoft: { value: 1 }, uHot: { value: 0 }, uTip: { value: 1 } },
    vertexShader: 'varying vec2 vL; void main() { vL = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; varying vec2 vL; uniform vec3 uColor; uniform float uY, uSoft, uHot, uTip; void main() { float b = vL.y - uY; gl_FragColor = vec4(uColor * (1. + uHot) + (uColor * .5 + .5) * 2.4 * uTip * exp(-max(b, 0.) * 1.1), smoothstep(0., uSoft, b)); }' });
  const blue = add(part('blue'), needle(BLUE), 8, mark), white = add(part('white'), needle(WHITE), 8, mark);
  // the launch: the blue fan of a real one, high above the coast at night. Its bright point stands on top
  const fanTex = await new THREE.TextureLoader().loadAsync(SET + 'plume.png'); fanTex.colorSpace = THREE.SRGBColorSpace; fanTex.minFilter = THREE.LinearFilter; fanTex.generateMipmaps = false;
  const fan = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: fanTex }, uO: { value: new THREE.Vector2(...where.plume) }, uS: { value: 7.6 }, uTight: { value: 1 }, uK: { value: 0 }, uBlue: { value: 0 }, uLong: { value: 1 } },
    vertexShader: 'varying vec2 q; void main() { q = position.xy * vec2(5., 5.6) + vec2(0., -4.2); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 0., 1.); }',
    fragmentShader: `precision highp float; varying vec2 q; uniform sampler2D uT; uniform vec2 uO; uniform float uS, uTight, uK, uBlue, uLong;
      void main() {
        vec2 v = uO + vec2(q.x * uTight / 1.77778, -q.y) / uS; float down = max(-q.y, 0.), in_ = smoothstep(.02, .14, v.x) * smoothstep(.98, .86, v.x) * smoothstep(.93, .74, v.y) * smoothstep(.0, .10, v.y);
        vec3 c = max(texture2D(uT, v).rgb - .0085, 0.); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(c * vec3(.80, 1.05, 1.15), l * vec3(.55, 1.65, 2.3), uBlue); float cone = exp(-pow(abs(q.x) / (.012 + down * mix(.27, .165, uBlue)), 2.6)); gl_FragColor = vec4(c * uK * in_ * cone * step(q.y, 0.) * smoothstep(uLong, uLong * .35, down), 1.);
      }` }), 5, mark);
  const spark = () => add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uG: { value: 1 }, uK: { value: V(.6, .92, 1) } },
    vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; varying vec2 q; uniform float uG; uniform vec3 uK; void main() { float r = length(q), f = smoothstep(1., .2, r); gl_FragColor = vec4((vec3(1.) * 5. * exp(-r * r * 900.) + uK * .10 / (.02 + r * r * 22.) * f * f) * uG, 1.); }' }), 9, sheet);
  const rocket = spark(), sat = spark();
  // the name
  if (tall) { const cx = (2313.8 - C[0]) / 100, cy = (C[1] - 1015.5) / 100; word.scale.setScalar(WS); word.position.set(-cx * WS, -5.15 - cy * WS, 0); }
  const letters = logo.word.map(l => { const n = l.d.match(/-?\d*\.?\d+/g).map(Number).filter((_, i) => i % 2 === 0), m = add(flat(l.d, { map: at }), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: WHITE }, uMove: { value: new THREE.Vector2() }, uEdge: { value: 0 }, uSoft: { value: 1 }, uHot: { value: 0 } },
    vertexShader: 'varying vec2 vQ; uniform vec2 uMove; void main() { vQ = position.xy + uMove; gl_Position = projectionMatrix * modelViewMatrix * vec4(vQ, 0., 1.); }',
    fragmentShader: `precision highp float; varying vec2 vQ; uniform vec3 uC; uniform float uEdge, uSoft, uHot; void main() { gl_FragColor = vec4(uC + vec3(.10, .62, .95) * uHot, smoothstep(uEdge, uEdge + uSoft, ${tall ? '-vQ.y' : 'vQ.x'})); }` }), 7, word); return { m, x: (Math.min(...n) + Math.max(...n)) / 200 - C[0] / 100 }; });

  const FOV = 30, D = 40, H = 2 * D * Math.tan(FOV * RAD / 2);
  const load = (s, name, place, gain) => { const r = reels[name]; s.a.value = r.a; s.b.value = r.b; s.k.value = r.k; s.kind.value = KIND[name]; s.ar.value = ASP[name]; s.gain.value = gain; if (place) s.at.value.set(...place); };
  const ringAt = s => { const a = ringA - .06 + s; return [(rc[0] + Math.cos(a) * 3.06) * M, (rc[1] + Math.sin(a) * .716) * M]; }, CLIMB = bezier(.50, 0, .20, 1), CURL = bezier(.58, 0, .20, 1), OUT = bezier(.22, .82, .24, 1);

  // ---------- where the camera stands in each scene ----------
  const shots = {
    fire: t => { const up = smooth(span(t, .7, 1.8)), z = (tall ? .82 : .60) * lerp(1, .90, smooth(span(t, 0, 1.8))); return [[tall ? lerp(.655, .765, smooth(span(t, 0, 1.6))) : .497, lerp(tall ? .42 : .33, .47, up), z, lerp(.012, -.006, smooth(span(t, 0, 1.8)))], lerp(2.5, 1.02, smooth(span(t, .1, 1.1)))]; },
    heavy: t => { const [u, v] = from(where.heavy, heavyAt(t)), q = E.settle(span(t, 1.36, 2.7)), z = lerp(.36, tall ? .98 : .95, q), y = lerp(.10, -.115, q) + .12 * E.in(span(t, 2.3, 2.86)); return [[u, 1 - v - y * z, z, lerp(-.03, .015, q)], 1.12, [0, y]]; },
    clouds: t => { const [u, , top] = from(where.clouds, cloudsAt(t)), q = E.settle(span(t, 2.46, 3.7)), z = lerp(.50, tall ? .92 : .90, q), y = lerp(.02, .05, q); return [[u, 1 - top - y * z, z, lerp(.03, -.01, q)], 1.2, [0, y - .05]]; },
    moon: t => { const q = smooth(span(t, 3.3, 4.7)), z = lerp(tall ? .80 : .725, tall ? .74 : .66, q); return [[lerp(.5, tall ? .47 : .495, q), tall ? lerp(.415, .43, q) : lerp(.475, .495, q), z, lerp(.05, -.03, q)], 1.18, [-.02, .22]]; },
    earth: () => [null, 1.1],
  };

  function pose(t, i = 0) {
    for (const m of [rocket, sat]) m.visible = false; U.uJit.value.set((i * .7548776662 % 1 - .5) / h, (i * .5698402910 % 1 - .5) / h);
    // which scene is on, and which one opens out of it
    const plan = t < T.heavy[1] ? ['fire', 'heavy', T.heavy] : t < T.clouds[1] ? ['heavy', 'clouds', T.clouds] : t < T.moon[1] ? ['clouds', 'moon', T.moon] : t < T.dawn[1] ? ['moon', 'earth', T.dawn] : ['earth', null, [99, 100]];
    const [now, next, when] = plan, j = span(t, ...when), a = shots[now](t); load(S, now, a[0], a[1]); let light = a[2];
    if (next && j > 0) { const b = shots[next](t); load(N, next, b[0], b[1]); light = light && b[2] ? light.map((v, n) => lerp(v, b[2][n], smooth(j))) : b[2] ?? light; }
    U.uJoin.value = next && j > 0 ? lerp(j, smooth(j), .6) : 0; U.uHold.value = { heavy: .10, clouds: -.36, moon: .05 }[next] ?? 0; if (light) U.uLight.value.set(...light);
    // one slow swell of light at each join, never a flash
    const swell = next && next !== 'earth' ? Math.sin(Math.PI * span(t, when[0] - .10, when[1] + .06)) ** 2 : 0; U.uSwell.value = (next === 'heavy' ? .30 : .12) * swell;
    // the dust closes over the camera, and the next light is the sun
    const dust = smooth(span(t, ...T.dust)), dawn = smooth(span(t, T.dawn[0] - .08, T.dawn[1] + .2)), solidGround = smooth(span(t, 5.66, 6.44));
    U.uDust.value = now === 'moon' ? dust : 0; if (now === 'earth') S.gain.value *= lerp(.55, 1, dawn); if (next === 'earth') N.gain.value *= .55 * dawn;

    // ---------- the Earth curls up into the circle of the mark ----------
    const pull = CURL(span(t, ...T.pull)), pan = E.glide(span(t, T.word - .42, T.word + .98)), Hs = Math.exp(lerp(Math.log(lockH), Math.log(END.h), pan)) * lerp(1, .988, smooth(span(t, T.end - 1.1, T.end))), k = H / Hs;
    const home = [-lerp(0, END.x, pan) / Hs, -lerp(tall ? -.2 : 0, END.y, pan) / Hs], z0 = lerp(.90, .98, smooth(span(t, 4.4, 5.6))), r1 = R * M / Hs, r = Math.exp(lerp(Math.log(R0 / z0), Math.log(r1), pull)), low = [lerp((rx - earthAsp * .5) / z0 * (tall ? .2 : 1), home[0], pull), lerp((ry - R0 - .5) / z0 + (tall ? -.02 : 0), home[1] - r1, pull)];
    U.uGlobe.value.set(low[0], low[1] + r, r, Math.exp(lerp(Math.log(z0), Math.log(tall ? 2.7 : 3.1), pull))); U.uTurn.value = .045 * pull; U.uBall.value = smooth(span(pull, .05, .5));
    U.uReal.value = 1 - smooth(span(t, 5.72, 6.34)); U.uAir.value = smooth(span(t, 5.2, 5.8)) * (1 - smooth(span(t, 6.0, 6.9))); U.uGround.value = solidGround; U.uC.value.set(home[0] * (1 - pan), home[1] * (1 - pan));

    // ---------- the mark ----------
    sheet.visible = t > T.pull[0]; sheet.position.set(home[0] * H, home[1] * H, -D); sheet.scale.setScalar(k);
    if (sheet.visible) {
      const cg = smooth(span(t, 5.68, 6.34)), cu = cyan.material.uniforms, grow = r * Hs / (R * M);   // while the planet is still larger than the mark its light stays with the planet
      cyan.visible = cg > 0 && grow < 1.02; cu.uHead.value = 7; cu.uW.value = lerp(.012, .215, cg); cu.uHot.value = 2.0 * (1 - smooth(span(t, 5.9, 6.8))); cu.uTip.value = 0; cu.uShow.value = smooth(span(t, 5.68, 5.94));
      for (const m of [arcL, arcR]) { const p = E.soft(span(t, T.arcs, T.arcs + .95)), v = m.material.uniforms; m.visible = p > 0 && grow < 1.02; v.uHead.value = p * 1.75; v.uW.value = lerp(.02, .22, smooth(span(t, T.arcs + .1, T.arcs + .9))); v.uTip.value = 1 - smooth(span(t, T.arcs + .5, T.arcs + 1.15)); v.uHot.value = .8 * (1 - smooth(span(t, T.arcs + .4, T.arcs + 1.3))); }
      // the launch: the light leaves the edge of the Earth and climbs through the circle, its fan of blue below it
      const c = CLIMB(span(t, ...T.climb)), y = lerp(-R, 2.97, c), up = smooth(span(t, T.climb[0], T.climb[0] + .16)), tight = E.soft(span(t, T.climb[1] - .24, T.solid + .52)), out = 1 - smooth(span(t, T.solid + .10, T.solid + .72)), f = fan.material.uniforms;
      fan.visible = up * out > 0; fan.position.set(0, y, 0); f.uK.value = 2.0 * up * out; f.uTight.value = lerp(1.25, 1.95, tight); f.uBlue.value = lerp(.25, 1, tight); f.uLong.value = lerp(1.2, 7.2, smooth(span(t, T.climb[0], T.climb[1] - .04)));
      rocket.visible = up * out > 0; rocket.position.set(0, y * M, 0); rocket.scale.setScalar(Hs * .085 * lerp(1, .75, tight)); rocket.material.uniforms.uG.value = up * (1 - smooth(span(t, T.solid + .02, T.solid + .5)));
      const hard = E.soft(span(t, T.solid, T.solid + .62)); for (const m of [blue, white]) { const v = m.material.uniforms; m.visible = hard > 0; v.uY.value = lerp(3.0, -4.6, hard); v.uSoft.value = 1.6; v.uTip.value = 1 - smooth(span(t, T.solid + .30, T.solid + .85)); v.uHot.value = .9 * (1 - smooth(span(t, T.solid + .15, T.solid + 1.0))); }
      // a second light, a satellite's, draws the ring
      const rp = E.soft(span(t, T.ring, T.ring + 1.1)), sweep = 5.55 * rp, [sx, sy] = ringAt(sweep), lead = smooth(span(t, T.ring - .2, T.ring)), hid = sy > rc[1] * M && sweep > 3 ? 1 - smooth(span(Math.abs(sx) / M, 1.75, 2.25)) : 0;
      for (const m of [ringL, ringR]) { const v = m.material.uniforms; m.visible = rp > 0; v.uHead.value = sweep; v.uTip.value = 1 - smooth(span(t, T.ring + .75, T.ring + 1.4)); v.uHot.value = .9 * (1 - smooth(span(t, T.ring + .5, T.ring + 1.5))); v.uGlint.value.set(lerp(-.6, 6.4, smooth(span(t, 6.85, 7.75))), .7); }
      sat.position.set(sx, sy, 0); sat.scale.setScalar(Hs * .07); sat.material.uniforms.uG.value = .9 * lead * (1 - hid) * (1 - smooth(span(t, T.ring + .92, T.ring + 1.2))); sat.visible = sat.material.uniforms.uG.value > 0;
      // the name glides out from behind the mark, still glowing like a tube of neon
      letters.forEach((L, i) => { const u = L.m.material.uniforms, o = tall ? Math.abs(i - 1.5) * .05 : (letters.length - 1 - i) * .065, p = (tall ? E.settle : OUT)(span(t, T.word + o, T.word + o + 1.05)); L.m.visible = p > 0;
        if (tall) { u.uMove.value.set(0, (1 - p) * 2.6); u.uEdge.value = -1.45; u.uSoft.value = .7; } else { u.uMove.value.set(lerp(1.4, L.x, p) - L.x, 0); u.uEdge.value = 3.15; u.uSoft.value = 1.25; }
        u.uHot.value = 1.1 * (1 - smooth(span(t, T.word + o + .35, T.word + o + 1.2)));  });
    }
    return { scene, camera: { eye: V(0, 0, 0), look: V(0, 0, -1), up: V(0, 1, 0), fov: FOV, focus: D, aperture: 0, near: 1, far: 100 }, photo: 0, grain: .016 * (1 - solidGround), bloom: lerp(.10, .04, smooth(span(t, 6.1, 7.2))), cut: .9, spread: .88, fade: 1 - smooth(span(t, 0, .40)), fadeTo: GROUND };
  }
  const need = { fire: [0, T.heavy[1]], heavy: [T.heavy[0], T.clouds[1]], clouds: [T.clouds[0], T.moon[1]], moon: [T.moon[0], T.dawn[1]], earth: [T.dawn[0], 6.5] }, AT = { fire: fireAt, heavy: heavyAt, clouds: cloudsAt, moon: moonAt, earth: earthAt };
  return { duration: T.end, shutter: .55, even: true, pose, prepare: t => Promise.all(Object.entries(need).map(([n, [a, b]]) => (t > a - .05 && t < b + .05 ? reels[n].show(AT[n](t)) : 0))), quality: track([[0, .5], [4.3, .5], [4.45, 1.3], [5.0, 1.3], [5.2, 2.4], [5.6, 2.4], [6.0, 1.5], [7.0, 1.2], [7.8, .7]]) };
}

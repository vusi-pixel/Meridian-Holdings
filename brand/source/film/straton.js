/*
 * Straton Technologies: "Formation"
 * Real F-35s, filmed in the air. We look straight down on one over a field of cloud; the sun in its canopy carries us round to meet it head on, and
 * it is not alone: a thin gold line joins it to a second. They break away, the day goes with them, and one climbs out of the night on its burner.
 * That streak of fire turns level and becomes the gold bar of the mark, and the name glides out from behind it.
 * The footage is public domain (see brand/source/README.md), smoothed to 60 pictures a second by film/footage.mjs.
 */
import { THREE, lerp, clamp, span, smooth, bezier, E, track, rgb, flat } from './engine.js';

const RAD = Math.PI / 180, V = (x, y, z = 0) => new THREE.Vector3(x, y, z), SET = '/pieces/straton-real/';

// ---------- timing: seconds of the film, and which picture of each stretch is shown then ----------
const T = { glint: [1.50, 2.20], link: [1.98, 2.76], part: 2.95, dusk: [3.42, 4.16], climb: [3.72, 4.20], level: [4.18, 5.20], bar: 5.22, close: 5.44, word: 5.72, rule: 6.32, sub: 6.27, end: 7.4 };
const overAt = track([[0, 4], [2.4, 136]]), pairAt = track([[1.5, 66], [2.9, 124], [3.25, 150], [4.3, 240]]), climbAt = track([[3.6, 0], [5.6, 108]]);

// a stretch of footage: the picture before and the picture after this moment, ready for the graphics chip
function reel(folder, count) {
  const make = () => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; }, u = { a: { value: make() }, b: { value: make() }, k: { value: 0 } }, kept = new Map();
  const get = i => {
    if (!kept.has(i)) kept.set(i, fetch(`${SET}${folder}/${String(i + 1).padStart(4, '0')}.jpg`).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY' })));
    for (const [k, old] of kept) if (kept.size > 5 && Math.abs(k - i) > 1) { kept.delete(k); old.then(m => m.close()); } return kept.get(i);
  };
  return { u, async show(place) { const p = clamp(place, 0, count - 1.001), i = Math.floor(p); for (const [t, j] of [[u.a.value, i], [u.b.value, i + 1]]) { const m = await get(j); if (t.image !== m) { t.dispose(); t.image = m; t.needsUpdate = true; } } u.k.value = p - i; } };
}

export default async function ({ w, h, logo }) {
  const tall = h > w, asp = w / h, scene = new THREE.Scene(), C = Object.fromEntries(Object.entries(logo.colours).map(([k, v]) => [k, rgb(v)]));
  const where = await fetch(SET + 'where.json').then(r => r.json());   // the sun in the glass, the two aircraft and the burner, followed through the footage (film/footage.mjs)
  const over = reel('over', where.over), pair = reel('pair', where.pair.length), climb = reel('climb', where.climb.length);
  const add = (geo, mat, order = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; parent.add(m); return m; };
  const at = (list, i) => { const p = clamp(i, 0, list.length - 1), a = Math.floor(p), b = Math.min(list.length - 1, a + 1); return list[a].map((v, k) => lerp(v, list[b][k], p - a)); };

  // ---------- the footage ----------
  // A picture is placed by the point of it that stands in the middle of the screen, how many picture heights fill the screen, and its turn
  const place = () => ({ value: new THREE.Vector4(.5, .5, 1, 0) }), U = {
    uOverA: over.u.a, uOverB: over.u.b, uOverK: over.u.k, uPairA: pair.u.a, uPairB: pair.u.b, uPairK: pair.u.k, uClimbA: climb.u.a, uClimbB: climb.u.b, uClimbK: climb.u.k,
    uOver: place(), uPair: place(), uClimb: place(), uMix: { value: 0 }, uDusk: { value: 0 }, uNight: { value: 0 }, uOut: { value: 1 }, uAsp: { value: asp }, uTall: { value: tall ? 1 : 0 }, uPx: { value: 1 / h }, uGold: { value: C.gold.clone().multiplyScalar(1.35) },
    uLink: { value: new THREE.Vector4() }, uLinkK: { value: 0 }, uLinkA: { value: 0 }, uPulse: { value: 0 }, uR: { value: new THREE.Vector2(.03, .03) }, uThin: { value: 1 },
  };
  add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 vS; void main() { vS = position.xy * .5; gl_Position = vec4(position.xy, .99999, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vS; uniform sampler2D uOverA, uOverB, uPairA, uPairB, uClimbA, uClimbB; uniform vec4 uOver, uPair, uClimb, uLink; uniform vec3 uGold; uniform vec2 uR; uniform float uOverK, uPairK, uClimbK, uMix, uDusk, uNight, uOut, uAsp, uTall, uPx, uLinkK, uLinkA, uPulse, uThin;
      const vec3 W = vec3(.2126, .7152, .0722);
      vec2 spot(vec4 m, float thin) { vec2 p = vec2(vS.x * uAsp, vS.y * thin); float c = cos(m.w), s = sin(m.w); return m.xy + mat2(c, s, -s, c) * p * m.z / vec2(1.77778, 1.); }
      vec2 fold(vec2 v) { v = abs(v); return 1. - abs(1. - v); }                       // past its edge the picture is mirrored: only upright screens see that, in the soft dark above and below
      vec3 two(sampler2D a, sampler2D b, float k, vec2 v) { v = clamp(fold(v), .001, .999); return mix(texture2D(a, v).rgb, texture2D(b, v).rgb, k); }
      vec3 grade(vec3 c, vec3 haze, float gain, float bite) { c = max(c - haze, 0.) * gain; float l = dot(c, W); c = mix(vec3(l), c, .82); c = pow(c, vec3(bite)); return c * mix(vec3(.90, .98, 1.10), vec3(1.05, 1., .92), smoothstep(.06, .6, l)); }
      float ring(vec2 p, vec2 o, float r) { return smoothstep(1.5 * uPx, .3 * uPx, abs(length(p - o) - r) - .55 * uPx); }
      void main() {
        vec2 p = vec2(vS.x * uAsp, vS.y); vec3 c = vec3(0.);
        if (uMix < 1.) { vec2 v = spot(uOver, 1.); c += (1. - uMix) * grade(two(uOverA, uOverB, uOverK, v), vec3(.004, .006, .010), 1.02, 1.12); }
        if (uMix > 0. && uDusk < 1.) {
          vec2 v = spot(uPair, 1.); float top = v.y - .955; vec3 raw = two(uPairA, uPairB, uPairK, vec2(v.x, min(v.y, .955)));
          if (top > -.05) { vec3 sky = vec3(0.); for (int i = 0; i < 12; i++) sky += two(uPairA, uPairB, uPairK, vec2(.06 + .08 * float(i), .915)); raw = mix(raw, sky / 12., smoothstep(-.05, .02, top)); }   // above the picture: its own sky
          vec3 d = grade(raw, vec3(.050, .078, .105), 1.18, 1.30);
          float off = max(max(-v.y, top), 0.); d *= exp(-off * 5.5);                // past the picture's edge
          d *= mix(1., .55, smoothstep(.55, 1., v.y));                                   // a deeper sky towards the top
          float l = dot(d, W); d = mix(d, l * vec3(.16, .30, .62) * .55, smoothstep(0., .55, uDusk)) * pow(1. - uDusk, 1.6); c += uMix * d;
        }
        if (uNight > 0.) { vec2 v = spot(uClimb, uThin), e = smoothstep(vec2(0.), vec2(.05), v) * smoothstep(vec2(1.), vec2(.95), v); vec3 n = two(uClimbA, uClimbB, uClimbK, v); n = max(n - vec3(.0035), 0.) * 1.45; float l = dot(n, W), g = smoothstep(1., 5., uThin); n *= 1. + .9 * smoothstep(.55, 1., l); n = mix(n, l * vec3(1.5, .98, .42) * smoothstep(.5, .1, length(p * vec2(.55, 1.))), g); c += uNight * n * e.x * e.y; }
        c *= 1. - .50 * smoothstep(.10, .62, dot(vS, vS) * mix(1.25, 1., uTall));         // the edges fall away, as they do in a lens
        // the line that joins them: a mark on each, and between them a thread with a light running along it
        if (uLinkA > 0.) {
          vec2 a = uLink.xy, b = uLink.zw, d = normalize(b - a), s = a + d * uR.x, e = b - d * uR.y; float len = length(e - s), k = clamp(dot(p - s, d), 0., len), far = length(p - s - d * k), on = step(k, len * uLinkK);
          float line = smoothstep(1.4 * uPx, .25 * uPx, far - .5 * uPx) * on, run = exp(-pow((k - len * uPulse) / .05, 2.)) * smoothstep(5. * uPx, 0., far) * on, first = 6.2832 * smoothstep(0., .35, uLinkK), last = 6.2832 * smoothstep(.62, 1., uLinkK);
          float angA = mod(atan(p.y - a.y, p.x - a.x) - atan(-d.y, -d.x) + 6.2832, 6.2832), angB = mod(atan(p.y - b.y, p.x - b.x) - atan(-d.y, -d.x) + 6.2832, 6.2832);
          float marks = ring(p, a, uR.x) * step(angA, first) + ring(p, b, uR.y) * step(angB, last) + smoothstep(3.2 * uPx, 2.2 * uPx, length(p - a)) * min(1., uLinkK * 6.) + smoothstep(3.2 * uPx, 2.2 * uPx, length(p - b)) * smoothstep(.7, .9, uLinkK);
          c = mix(c, uGold * 1.15, clamp(line + marks, 0., 1.) * uLinkA) + uGold * run * uLinkA * 1.6 + uGold * uLinkA * .05 * exp(-far * 90.) * on;
        }
        gl_FragColor = vec4(c * uOut, 1.);
      }` }), -10);

  // ---------- light in the lens: soft glows, and the long streak an anamorphic lens draws through a bright point ----------
  const glow = kind => { const m = add(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: V(1, .74, .42) }, uK: { value: 0 } },
    vertexShader: 'varying vec2 q; void main() { q = position.xy * 2.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; varying vec2 q; uniform vec3 uC; uniform float uK; void main() { ${kind === 'streak'
      ? 'float x = abs(q.x), a = pow(max(1. - x, 0.), 2.6) * exp(-q.y * q.y * 22.), c = pow(max(1. - x, 0.), 9.);'
      : 'float r = length(q), a = pow(max(1. - r, 0.), 4.6), c = pow(max(1. - r, 0.), 13.);'} gl_FragColor = vec4(mix(uC, vec3(1., .95, .86), c) * a * uK, 1.); }` }), 7); m.visible = false; return m; };
  const flash = glow(), ray = glow('streak'), halo = glow(), streak = glow('streak');

  // ---------- the mark and the name, drawn on a sheet that hangs in front of the camera ----------
  const sheet = new THREE.Group(); scene.add(sheet); const pt = (x, y) => [(x - 340) / 100, (380 - y) / 100], lay = tall ? logo.tall : logo.wide, inkX = l => [(l.ink[0] - 340) / 100, (l.ink[1] - 340) / 100], wordInk = lay.word.letters.map(inkX), right = wordInk.at(-1)[1], subBase = pt(0, lay.sub.base)[1];
  const END = tall ? { x: (wordInk[0][0] + right) / 2, y: (3.8 + subBase) / 2, h: 62 } : { x: (-3.4 + right) / 2, y: 0, h: 32 }, lockH = tall ? 34 : 17.5;
  const face = (c, up) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: c }, uA: { value: 1 }, uEdge: { value: -1e4 }, uSoft: { value: 1 }, uMove: { value: new THREE.Vector2() }, uGlint: { value: -99 }, uGlintK: { value: 0 }, uHot: { value: 0 } },
    vertexShader: 'varying vec2 vQ; uniform vec2 uMove; void main() { vQ = position.xy + uMove; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy + uMove, position.z, 1.); }',
    fragmentShader: `precision highp float; varying vec2 vQ; uniform vec3 uC; uniform float uA, uEdge, uSoft, uGlint, uGlintK, uHot; void main() { float a = smoothstep(uEdge, uEdge + uSoft, ${up ? 'vQ.y' : 'vQ.x'}), s = (vQ.x + vQ.y * .714 - uGlint) / 1.5; vec3 c = uC + (uC * 1.1 + .05) * uGlintK * exp(-s * s) + vec3(1.6, 1.15, .62) * uHot; gl_FragColor = vec4(c, a * uA); }` });
  const strokes = Object.fromEntries(logo.mark.map(m => [m.id, add(flat(m.d, { map: pt }), face(C[m.c]), 9, sheet)]));
  const word = lay.word.letters.map((l, i) => ({ m: add(flat(l.d, { map: pt }), face(C.white, tall), 8, sheet), x: (wordInk[i][0] + wordInk[i][1]) / 2 })), sub = lay.sub.letters.map(l => ({ m: add(flat(l.d, { map: pt }), face(C.grey, tall), 8, sheet) }));
  const ru = lay.rule, rule = add(flat(`M${ru.x} ${ru.y}L${ru.x + ru.w} ${ru.y}L${ru.x + ru.w} ${ru.y + ru.h}L${ru.x} ${ru.y + ru.h}Z`, { map: pt }), face(C.gold), 8, sheet), rc = pt(ru.x + ru.w / 2, ru.y + ru.h / 2);
  // the plain ground of the logo comes up as the night goes down
  const floor = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, uniforms: { uC: { value: C.ground }, uK: { value: 0 } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, .9999, 1.); }', fragmentShader: 'uniform vec3 uC; uniform float uK; void main() { gl_FragColor = vec4(uC * uK, 1.); }' }), -9);

  // from a place in a picture (0..1, from its top left) to the screen, in screen heights from the middle: the inverse of "spot" above
  const seen = (m, u, v) => { const x = (u - m.x) * 1.77778 / m.z, y = (1 - v - m.y) / m.z, c = Math.cos(m.w), s = Math.sin(m.w); return [x * c + y * s, -x * s + y * c]; };
  const FOV = 30, D = 40, H = 2 * D * Math.tan(FOV * RAD / 2), put = (m, [x, y], sx, sy, k) => { m.position.set(x * H, y * H, -D); m.scale.set(sx * H, sy * H, 1); m.material.uniforms.uK.value = k; m.visible = k > .001; };
  const sway = t => Math.sin(t * 1.7 + 5.3) * .6 + Math.sin(t * 2.9 + 9.1) * .4;

  function pose(t) {
    for (const m of [flash, ray, halo, streak]) m.visible = false;
    const dusk = smooth(span(t, ...T.dusk)), night = smooth(span(t, ...T.climb)), late = smooth(span(t, 5.0, 5.5));
    // one: from above. The camera sinks towards the sun in the canopy
    const sun = at(where.sun, overAt(t)), near = E.in(span(t, .9, T.glint[1])), calm = E.settle(span(t, 0, 2.2));
    U.uOver.value.set(lerp(tall ? sun[0] + .012 : .5, sun[0], near), lerp(.5, 1 - sun[1], near), (tall ? 1 : .94) * lerp(1, .36, near) * lerp(1, .94, calm), lerp(-.05, .06, smooth(span(t, 0, 2.2))));
    // two: head on. The camera comes out of the same light, settles, and lets them go
    const open = 1 - E.settle(span(t, T.glint[0] + .12, T.glint[0] + 1.35)), i = pairAt(t), both = at(where.pair, i), hold = at(where.pair, Math.min(i, 110)), gone = smooth(span(t, T.part, 4.2)), [mx, my, mk] = tall ? [.528, .53, 1.30] : [.532, .535, .74];
    U.uPair.value.set(lerp(lerp(mx, hold[0], open), .50, gone), lerp(lerp(my, 1 - hold[1], open), .52, gone), lerp(mk, mk * .60, open) * lerp(1, tall ? 1.12 : 1.18, gone), lerp(0, -.05, open) + sway(t) * .004);
    U.uMix.value = smooth(span(t, T.glint[0] + .16, T.glint[1] - .24)); U.uDusk.value = dusk; U.uNight.value = night * (1 - late); U.uOut.value = 1 - late;
    // three: the burner in the dark. The picture turns until its fire lies level
    const f = at(where.climb, climbAt(t)), level = E.soft(span(t, ...T.level));
    U.uClimb.value.set(lerp(tall ? f[0] + .08 : .44, f[0], level), lerp(1 - f[1] + .05, 1 - f[1], level), lerp(tall ? .9 : 1, tall ? .74 : .60, level), f[2] * level); U.uThin.value = Math.exp(Math.log(16) * E.in(span(t, 4.86, 5.30)));

    // the thread between the two aircraft, until they break
    const A = seen(U.uPair.value, both[0], both[1]), B = seen(U.uPair.value, both[2], both[3]); U.uLink.value.set(A[0], A[1], B[0], B[1]); U.uR.value.set(tall ? .024 : .036, tall ? .018 : .028);
    U.uLinkK.value = E.soft(span(t, ...T.link)); U.uLinkA.value = smooth(span(t, T.link[0], T.link[0] + .2)) * (1 - smooth(span(t, T.part, T.part + .32))) * .95; U.uPulse.value = span(t, T.link[0] + .45, T.link[1] + .15);

    // the light in the glass
    const bright = Math.sin(Math.PI * clamp(span(t, 1.18, 2.42))) ** 2, far = smooth(span(t, 1.7, 2.1)), S = seen(U.uOver.value, sun[0], sun[1]).map((v, n) => lerp(v, A[n], far));
    if (bright > 0) { put(flash, S, tall ? 1.9 : 2.8, tall ? 1.9 : 2.8, bright * 1.25); put(ray, S, tall ? 1.5 : 3.2, .030, bright * 1.25); }
    // the fire in the lens: a halo, and a streak that shrinks into the gold bar
    const home = smooth(span(t, T.bar - .26, T.bar + .06)), glowing = smooth(span(t, 4.3, 5.0)) * (1 - smooth(span(t, T.bar + .06, T.bar + .44))), F = seen(U.uClimb.value, f[0], f[1]), on = [lerp(F[0], 0, home), lerp(F[1], 0, home)];
    if (glowing > 0) { put(streak, on, (tall ? .8 : 1) * lerp(2.2, 3.2, span(t, 4.4, 5.1)) * lerp(1, .6, smooth(span(t, T.bar, T.bar + .3))), .034, glowing * 2.6 * smooth(span(t, 4.7, 5.15))); put(halo, on, .72, .72, glowing * lerp(.16, .85, home)); }
    floor.material.uniforms.uK.value = late;

    // ---------- the mark ----------
    const pan = E.glide(span(t, T.word - .12, T.word + 1.1)), Hs = Math.exp(lerp(Math.log(lockH), Math.log(END.h), pan)) * lerp(1, .986, smooth(span(t, T.end - 1, T.end))), k = H / Hs; sheet.visible = t > T.bar - .1;
    if (sheet.visible) {
      sheet.position.set(-lerp(0, END.x, pan) * k, -lerp(0, END.y, pan) * k, -D); sheet.scale.setScalar(k);
      const bar = E.settle(span(t, T.bar, T.bar + .62)), G = id => strokes[id].material.uniforms, sweep = E.soft(span(t, T.close + .38, T.close + 1.26)), sk = Math.sin(Math.PI * sweep);
      strokes.mid.scale.set(lerp(3.2, 1, bar), lerp(.035, 1, E.settle(span(t, T.bar + .06, T.bar + .74))), 1); G('mid').uA.value = smooth(span(t, T.bar, T.bar + .16)); G('mid').uHot.value = 1.5 * (1 - smooth(span(t, T.bar + .12, T.bar + .7)));
      for (const [id, d] of [['top', 1], ['low', -1]]) { const p = E.settle(span(t, T.close + (d < 0 ? .05 : 0), T.close + .74)); strokes[id].visible = t > T.close; G(id).uMove.value.set(d * (1 - p) * 15, 0); G(id).uA.value = smooth(span(t, T.close, T.close + .22)); }
      for (const id of ['top', 'mid', 'low']) { G(id).uGlint.value = lerp(-7, 9, sweep); G(id).uGlintK.value = .55 * sk; }
      const OUT = bezier(.22, .82, .24, 1);
      word.forEach((L, i) => { const u = L.m.material.uniforms;
        if (tall) { const o = Math.abs(i - (word.length - 1) / 2), p = E.settle(span(t, T.word + .22 + o * .05, T.word + 1.25 + o * .05)); u.uMove.value.set(0, -(1 - p) * 2.3); L.m.visible = p > 0; u.uEdge.value = rc[1] + .55; u.uSoft.value = .7; }
        else { const d = (word.length - 1 - i) * .06, p = OUT(span(t, T.word + d, T.word + d + 1.0)); u.uMove.value.set(lerp(2.2, L.x, p) - L.x, 0); L.m.visible = p > 0; u.uEdge.value = 3.5; u.uSoft.value = 1.5; } });
      const r0 = tall ? T.word : T.rule - .2, rp = E.settle(span(t, r0, r0 + 1)); rule.visible = rp > 0; rule.scale.set(tall ? rp : 1, tall ? 1 : rp, 1); rule.position.set(tall ? rc[0] * (1 - rp) : 0, tall ? 0 : rc[1] * (1 - rp), 0); rule.material.uniforms.uA.value = .42 * smooth(span(t, r0, r0 + .35));
      sub.forEach((L, i) => { const a = tall ? Math.abs(i - (sub.length - 1) / 2) * .03 : i * .024, p = E.settle(span(t, T.sub + a, T.sub + a + .9)), u = L.m.material.uniforms; u.uMove.value.set(tall ? 0 : -(1 - p) * .9, tall ? (1 - p) * .9 : 0); L.m.visible = p > 0; u.uA.value = smooth(span(t, T.sub + a, T.sub + a + .5)); });
    }
    return { scene, camera: { eye: V(0, 0, 0), look: V(0, 0, -1), up: V(0, 1, 0), fov: FOV, focus: D, aperture: 0, near: 1, far: 100 }, photo: 0, grain: .014 * (1 - late), bloom: .05 + .16 * night * (1 - late) + .10 * bright, cut: 1, spread: .84, fade: 1 - smooth(span(t, 0, .45)), fadeTo: C.ground };
  }
  return { duration: T.end, shutter: .55, even: true, pose, prepare: t => Promise.all([t < T.glint[1] ? over.show(overAt(t)) : 0, t > T.glint[0] && t < T.dusk[1] + .05 ? pair.show(pairAt(t)) : 0, t > T.climb[0] - .05 && t < 5.6 ? climb.show(climbAt(t)) : 0]), quality: track([[0, .5], [1.0, .6], [1.5, 1], [2.3, .8], [3.6, .6], [4.3, .8], [5.0, 1], [6, 1], [6.9, .7]]) };
}

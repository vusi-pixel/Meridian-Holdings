/*
 * Meridian Holdings: "One point of view"
 * A slow flight past blades of blue glass at first light. Nothing seems to belong together, until the camera reaches the
 * one point where everything lines up: the logo. Then the name glides out from behind it, and "Holdings" comes into focus.
 * Three towers become one peak, as the group brings three companies together.
 * World units: 35 units of the logo artwork = 1. Origin = centre of the mark; the logo lies in the plane z = 0.
 */
import { THREE, lerp, clamp, span, smooth, E, bezier, track, rgb, loops, flat, surface, setLights, studio } from './engine.js';
import { V, adder, ink, RAD } from './kit.js';
import { orbitMap, glassWorld, spectrum } from './glass.js';

const S = 35, C = [134, 166], at = (x, y) => [(x - C[0]) / S, (C[1] - y) / S], D = 12;   // D: distance between the one point of view and the logo
const NAVY = rgb('#0a172b'), BLUE = rgb('#1c4fc6'), TAU = Math.PI * 2;
// the orbit as a tilted ellipse: how far along it a point lies, starting at its thin upper end
const RING = { c: [134, 170], turn: 35.8 * RAD, flat: .27 }, ringAngle = (x, y) => { const a = x - RING.c[0], b = RING.c[1] - y, c = Math.cos(RING.turn), s = Math.sin(RING.turn); return Math.atan2((b * c - a * s) / RING.flat, a * c + b * s); };
const RING0 = ringAngle(171.33, 105.83) + .05, RING_LENGTH = 5.72, along = (x, y) => (((RING0 - ringAngle(x, y)) % TAU + TAU) % TAU) / RING_LENGTH;

export default function ({ w, h, logo }) {
  const tall = h > w, shape = w / h, scene = new THREE.Scene(), add = adder(scene);
  // how high the picture is, in units: at the moment everything lines up, and with the finished logo
  const VIEW = { lock: tall ? 6.25 / .60 / shape : 11.7, end: tall ? 21.66 / .68 / shape : 21.6, x: 7.7, y: .009 };

  // ---------- glass ----------
  // left, middle and right tower, the two arms of the star, its tail: outline on the logo, depth from the point of view (1 = logo plane), colour
  const blades = [
    { points: [[137.5, 88.67], [137.5, 127], [94.67, 209.67], [70, 221]], d: [.62, .98], c: NAVY },
    { points: [[146.17, 71.67], [154.67, 88.37], [154.67, 171.67], [137.5, 184.33], [137.5, 88.67]], d: [1.10, 1.50], c: NAVY },
    { points: [[154.67, 88.37], [184.33, 146.67], [171.33, 158.67], [154.67, 127]], d: [1.62, 2.20], c: NAVY },
    { points: [[195.83, 169.17], [241.67, 259.67], [202.17, 219.67], [182.3, 180.8]], d: [.74, 1.08], c: BLUE },
    { points: [[145.83, 209.5], [241.67, 259.67], [202.17, 219.67], [160.5, 197.67], [145.83, 207.7]], d: [1.16, 1.48], c: BLUE },
    { points: [[50.5, 259.67], [55, 249.67], [70, 245.4], [92, 237.8]], d: [1.52, 1.74], c: BLUE },
  ], rib = { d: [.50, 1.95], half: .085 };
  const ends = [at(24.92, 251), at(243.5, 88.33)], orbitBox = [ends[0][0] - .02, ends[0][1] - .02, ends[1][0] + .02, ends[1][1] + .02];
  const map = orbitMap({ ring: logo.ring, at, scale: S, box: [16, 72, 252, 262], along }), apex = V(0, 0, D), glass = glassWorld({ map, orbitBox, blades, at, apex, D }), u = glass.u, ORBIT = blades.length;
  glass.mesh.frustumCulled = false; glass.mesh.renderOrder = -10; scene.add(glass.mesh);
  const THIN = .002, TINT = V(.60, .27, .055), takes = (c, len) => V(-Math.log(c.x) / len, -Math.log(c.y) / len, -Math.log(c.z) / len);
  // flatten 0 = long blades, 1 = flat logo (from the point of view nothing seems to move). pure 0 = cobalt glass, 1 = the exact logo colours
  const setGlass = (flatten, pure) => {
    blades.forEach((b, i) => { const n = lerp(b.d[0], 1 - THIN, flatten), e = lerp(b.d[1], 1 + THIN, flatten); u.uDepth.value[i].set(1 / n, 1 / e); u.uSig.value[i].copy(TINT).lerp(takes(b.c, (e - n) * D), pure); });
    u.uRib.value.set(...rib.d, rib.half, flatten); u.uThin.value = THIN; u.uSig.value[ORBIT].copy(TINT).lerp(takes(BLUE, 2 * lerp(rib.half, THIN, flatten) * D), pure);
    u.uFar.value = lerp(.36, .9, flatten);
  };

  // ---------- the finished logo ----------
  const paint = c => ink(c.clone(), { transparent: true, depthWrite: false }), BLUE_SHAPE = logo.blue.replace('M182.5 180.33L202.17 219.67L160.5 197.67Z', 'M182.5 180.33L160.5 197.67L202.17 219.67Z'), mark = [[BLUE_SHAPE, BLUE], [logo.navy, NAVY]].map(([d, c]) => add(flat(d, { map: at, fine: 2 }), paint(c), scene, 1));
  // the right-hand edge of the logo at every height: letters only exist to the right of it, so they come out from behind
  const EDGE = 512, edge = new Float32Array(EDGE).fill(-99), Y0 = -2.9, Y1 = 2.9, outline = [...loops(logo.navy, at, 2), ...loops(logo.blue, at, 2)];
  for (let i = 0; i < EDGE; i++) { const y = Y0 + (i + .5) / EDGE * (Y1 - Y0); for (const l of outline) l.forEach((p, k) => { const q = l[(k + 1) % l.length]; if ((p.y < y) !== (q.y < y)) edge[i] = Math.max(edge[i], p.x + (q.x - p.x) * (y - p.y) / (q.y - p.y)); }); }
  const edgeMap = new THREE.DataTexture(edge, EDGE, 1, THREE.RedFormat, THREE.FloatType); edgeMap.minFilter = edgeMap.magFilter = THREE.LinearFilter; edgeMap.needsUpdate = true;
  const letterInk = () => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uEdge: { value: edgeMap }, uFrom: { value: BLUE }, uTo: { value: NAVY }, uTurn: { value: 0 }, uAlpha: { value: 1 }, uSweep: { value: new THREE.Vector3(-99, 1, 0) } },
    vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `precision highp float; varying vec3 vP; uniform sampler2D uEdge; uniform vec3 uFrom, uTo, uSweep; uniform float uTurn, uAlpha;
      void main() {
        vec2 s = cameraPosition.xy + (vP.xy - cameraPosition.xy) * cameraPosition.z / (cameraPosition.z - vP.z);   // where the eye sees this point on the logo plane
        float e = s.x - texture2D(uEdge, vec2((s.y - ${Y0.toFixed(2)}) / ${(Y1 - Y0).toFixed(2)}, .5)).r; if (e < 0.) discard;
        vec3 c = mix(uFrom, uTo, uTurn); float d = (dot(s, vec2(.8, .6)) - uSweep.x) / uSweep.y; c = mix(c, vec3(.45, .65, 1.), uSweep.z * exp(-d * d));
        gl_FragColor = vec4(c, uAlpha * mix(.35, 1., smoothstep(0., .55, e)));
      }`,
  });
  const word = new THREE.Group(); scene.add(word); word.position.set((281 - C[0]) / S, (C[1] - 181.2) / S, 0);
  const spread = list => { let x = -list[0].lsb; return list.map(g => { const o = { ...g, x }; x += g.adv; return o; }); }, loc = (x, y) => [x / S, -y / S], WIDTH = 502;
  const letters = spread(logo.meridian).map((g, i, all) => ({ ...g, order: all.length - 1 - i, m: add(flat(g.d, { map: loc, fine: 2 }), letterInk(), word, 3) }));
  const SUB = { s: .28, drop: 58 }, small = new THREE.Group(); word.add(small); small.position.set(WIDTH / 2 / S, -SUB.drop / S, 0); small.scale.setScalar(SUB.s);
  const subs = spread(logo.holdings).map(g => { const m = add(flat(g.d, { map: loc, fine: 2 }), paint(BLUE), small, 3); m.geometry.translate(-g.adv / 2 / S, 0, 0); return { ...g, mid: (g.x + g.adv / 2) / S - WIDTH / 2 / S, m }; });

  // ---------- movement ----------
  const T = { lock: 2.85, name: 3.26, sub: 4.30, shine: 4.86 };
  const path = [   // the flight: where the camera is, and what it looks at
    [[-5.28, -3.52, -7.80], [-4.10, -2.48, -9.75]],   // close to the bend of the orbit, the sun just behind it
    [[-5.55, -3.72, -6.30], [-3.75, -2.40, -8.95]],
    [[-6.30, -3.45, -4.30], [-3.10, -2.10, -7.60]],
    [[-7.00, -1.90, -.40], [-1.60, -1.05, -6.20]],
    [[-4.80, -1.00, 4.80], [.15, -.25, -5.00]],
    [[-1.60, -.45, 9.60], [.10, 0, -2.00]],
    [[0, 0, D], [0, 0, 0]],
  ], eyes = new THREE.CatmullRomCurve3(path.map(p => V(...p[0])), false, 'centripetal');
  const steps = 60, lengths = eyes.getLengths(steps * (path.length - 1)), stops = path.map((_, i) => lengths[i * steps] / lengths.at(-1)), aims = [0, 1, 2].map(k => track(path.map((p, i) => [stops[i], p[1][k]])));
  const pace = track([[-.5, 0], [0, .022], [.5, .085], [.95, .185], [1.4, .36], [1.85, .64], [2.3, .90], [T.lock, 1]]), slide = bezier(.34, .03, .15, 1), gather = bezier(.2, .6, .2, 1);
  const sunX = track([[0, -.72], [.35, -.79], [.6, -.77], [.85, -.68], [1.1, -.56], [1.45, -.52], [1.8, -.49], [2.1, -.30], [2.6, 0]]), sunY = track([[0, -.42], [.35, -.36], [.6, -.28], [.85, -.15], [1.1, 0], [1.45, .08], [1.8, .07], [2.1, .03], [2.6, 0]]);
  const film = { duration: 6.2, fair: true, shutter: .62, knee: .9 };
  film.pose = (t, i = 0, count = 16) => {
    const s = spectrum(i, count), dbg = window.CAM;
    u.uIor.value = 1.48 + .02 * (s.x - .5) * 2; u.uSpec.value.set(...s.c);
    const p = pace(t), flatten = smooth(span(t, T.lock - .04, T.lock + .36)), pure = smooth(span(t, T.lock - .95, T.lock - .05)), solid = smooth(span(t, T.lock + .20, T.lock + .46));
    setGlass(flatten, pure); u.uShow.value = solid < 1 ? 1 : 0; u.uGloss.value = 1 - smooth(span(t, T.lock - .40, T.lock + .12)); u.uEven.value = pure; u.uHaze.value.set(.010, .040, .165).multiplyScalar(track([[0, .75], [1.2, 1], [1.9, 1.5]])(t) * (1 - pure)); u.uWave.value = .006 * (1 - pure); u.uBevel.value = lerp(.065, .012, flatten);

    // first light: a spark, then dawn, then day
    const reach = Math.exp(track([[0, Math.log(1.5)], [.9, Math.log(3.4)], [1.75, Math.log(8.5)], [2.35, Math.log(26)], [3.0, Math.log(260)]])(t));
    u.uWhite.value = smooth(span(t, T.lock - .30, T.lock + .22));
    const night = 1 - smooth(span(t, 1.4, 2.6)); studio.uSky.value.set(.010, .018, .045).multiplyScalar(.5 + .5 * night); studio.uGround.value.set(.002, .004, .010);
    const run = t / T.lock, lamps = track([[1.55, 1], [2.25, .22]])(t);
    setLights([
      { at: [lerp(-19, -13, run), 9, lerp(-9, 9, run)], look: [-2, -1, -4], size: [.9, 24], soft: .5, color: V(.78, .89, 1), gain: 13 * lamps },
      { at: [13, lerp(9, 2, run), lerp(-12, 4, run)], look: [0, 0, -4], size: [1, 22], soft: .5, color: V(.82, .91, 1), gain: 9 * lamps },
      { at: [0, 17, lerp(-10, 2, run)], look: [0, 0, -4], size: [26, 1.6], soft: .8, color: V(1, 1, 1), gain: 8 * lamps },
      { at: [-9, -12, -14], look: [0, 0, -4], size: [5, 1], soft: .5, color: V(1, .60, .20), gain: 7 * lamps },
      { at: [11, -9, 7], look: [0, 0, -4], size: [4, 1.2], soft: .5, color: V(.42, .30, 1), gain: 7 * lamps },
      { at: [-12, -3, 15], look: [0, 0, -4], size: [1, 6], soft: .5, color: V(.16, .78, 1), gain: 6 * lamps },
    ]);

    // the solid logo takes over where the flattened glass already looks the same
    const sh = smooth(span(t, T.shine, T.shine + 1.1)), sweep = lerp(-5, 17, sh), glint = Math.sin(Math.PI * sh) * .38;
    for (const m of mark) { m.visible = solid > 0; const q = m.material.uniforms; q.uAlpha.value = solid; q.uSweep.value.set(.8, .6, sweep, 1.1); q.uSweepGain.value = glint; q.uSweepTint.value.set(.45, .65, 1, 1); }

    // the name: one word sliding out to the right, the last letter leading, coming forward as it goes
    for (const l of letters) {
      const a = T.name + .020 * l.order, q = slide(span(t, a, a + 1.42)); l.m.visible = t > T.name; if (!l.m.visible) continue;
      l.m.position.set(l.x / S - (1 - q) * 640 / S, 0, -(1 - q) * 3.2); l.m.material.uniforms.uTurn.value = smooth(span(q, .55, 1)); l.m.material.uniforms.uSweep.value.set(sweep, 1.1, glint);
    }
    // "Holdings" drifts together and comes into focus, from the middle outwards
    for (const l of subs) {
      const far = Math.abs(l.mid) / (WIDTH / 2 / S), a = T.sub + .10 * far, q = gather(span(t, a, a + 1.15)); l.m.visible = t > a; if (!l.m.visible) continue;
      l.m.position.set(l.mid * (1 + .42 * (1 - q)), 0, (1 - q) * 5); l.m.material.uniforms.uAlpha.value = smooth(span(t, a, a + .7));
    }

    // camera: the flight, then straight in front of the logo, making room for the name
    const move = E.glide(span(t, T.name - (tall ? .32 : .12), T.name + (tall ? 1.18 : 1.25))), high = Math.exp(lerp(Math.log(VIEW.lock), Math.log(VIEW.end), move)) * (1 - .05 * smooth(span(t, T.lock - .2, T.name + .6)) * (1 - move)), look = V(...aims.map(f => f(p))), eye = eyes.getPointAt(p);
    if (t >= T.lock) { eye.set(VIEW.x * move, VIEW.y * move, D); look.set(eye.x, eye.y, 0); }
    const lockFov = 2 * Math.atan(high / 2 / D) / RAD, fov = t >= T.lock ? lockFov : lerp(tall ? 66 : 50, lockFov, smooth(p)), lean = track([[-.4, -20], [1.2, -13], [T.lock - .05, 0]])(t) * RAD;
    const near = track([[0, 1.7], [.5, 2.4], [1.0, 4.2], [1.5, 7], [2.1, 12], [T.lock, D]])(t), lens = t < T.lock ? track([[0, .034], [.9, .030], [1.9, .018], [T.lock, 0]])(t) : .42 * smooth(span(t, T.name - .1, T.name + .2));
    const ahead = look.clone().sub(eye).normalize(), side = ahead.clone().cross(V(Math.sin(lean), Math.cos(lean), 0)).normalize(), rise = side.clone().cross(ahead), view = Math.tan(fov * RAD / 2), sun = ahead.addScaledVector(side, sunX(t) * view * (tall ? .62 : 16 / 9)).addScaledVector(rise, sunY(t) * view), far = (eye.z + 44) / Math.max(.05, -sun.z);
    u.uDawn.value.set(eye.x + sun.x * far, eye.y + sun.y * far, reach, 1);
    const camera = dbg ? { eye: V(...dbg.eye), look: V(...dbg.look), fov: dbg.fov ?? 50, aperture: dbg.ap ?? 0, focus: dbg.focus, near: .05, far: 200 } : { eye, look, up: V(Math.sin(lean), Math.cos(lean), 0), fov, aperture: lens, focus: t < T.lock ? near : D, near: .05, far: 200 };
    u.uLens.value.set(dbg ? 0 : lens * .9 / Math.sqrt(count), camera.focus ?? 10, i + 1, 2 * Math.tan(camera.fov * RAD / 2) / h / 3);
    film.knee = lerp(.86, 1, smooth(span(t, T.lock, T.lock + .5)));
    return { scene, camera, bloom: .07 * (1 - smooth(span(t, T.lock - .1, T.lock + .45))), cut: 1, spread: .92, fade: 1 - smooth(span(t, 0, .45)), fadeTo: V(.0010, .0019, .0046) };
  };
  film.quality = track([[0, 4], [.8, 4], [1.3, 2.6667], [T.lock + .1, 2.6667], [T.lock + .4, 1.3], [T.name, 2], [T.name + 1.2, 2], [5.4, 1.3]]);
  return film;
}

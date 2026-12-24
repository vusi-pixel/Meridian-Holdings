/*
 * Terra Systems: "Contour"
 * A white relief of land under a low sun, its contour lines drawn outwards from the middle. The land comes into balance:
 * its contours flow into true circles and the relief settles flat as the camera rises overhead. The contour at the ring's
 * radius swells into the two arcs of the mark, the leaf grows in through one gap and out through the other, the two
 * marks settle on its vein, and the name glides out from behind the ring.
 * World units: 100 units of the 1200 logo grid = 1. Origin = the middle of the mark. The paper is the plane z = 0.
 */
import { THREE, lerp, span, smooth, bezier, E, track, rgb, flat } from './engine.js';

const RAD = Math.PI / 180, V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const STEP = .15;                 // height between two contour lines
const K = STEP / .5;              // slope of the cone: its contours are circles .5 apart, one of them on the ring (radius 4)

const NOISE = `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec3 noised(vec2 x) {
    vec2 i = floor(x), f = fract(x);
    vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.), du = 30. * f * f * (f * (f - 2.) + 1.);
    float a = hash(i), b = hash(i + vec2(1., 0.)), c = hash(i + vec2(0., 1.)), d = hash(i + vec2(1., 1.));
    float k1 = b - a, k2 = c - a, k4 = a - b - c + d;
    return vec3(2. * (a + k1 * u.x + k2 * u.y + k4 * u.x * u.y) - 1., 2. * du * vec2(k1 + k4 * u.y, k2 + k4 * u.x));
  }
  // rolling land: height and slope at a point of the paper, in world units.
  // A slow warp first stretches the hills into ridges and valleys; J carries the slope through every step exactly.
  vec3 land(vec2 p) {
    const mat2 R = mat2(.8, .6, -.6, .8);
    vec3 wa = noised(p * .04 + vec2(1.7, 9.2)), wb = noised(p * .04 + vec2(8.3, 2.8));
    vec2 q = (p + WARP * vec2(wa.x, wb.x)) * FREQ + vec2(4.7, 1.3);
    mat2 J = FREQ * mat2(1. + WARP * .04 * wa.y, WARP * .04 * wb.y, WARP * .04 * wa.z, 1. + WARP * .04 * wb.z);
    float a = .6, h = 0.; vec2 g = vec2(0.);
    for (int i = 0; i < 3; i++) {
      vec3 n = noised(q);
      h += a * n.x; g += a * (transpose(J) * n.yz);
      q = 2.03 * (R * q); J = 2.03 * (R * J); a *= .36;
    }
    return vec3(h, g) * AMP;
  }
  // a smooth cone on the middle of the mark, level with the paper at the radius of the ring
  vec3 cone(vec2 p) { float s = sqrt(dot(p, p) + .36); return vec3(-${K.toFixed(4)} * (s - sqrt(16.36)), -${K.toFixed(4)} * p / s); }
`;

export default function ({ w, h, logo }) {
  const tall = h > w, scene = new THREE.Scene();
  const at = (x, y) => [(x - 600) / 100, (600 - y) / 100];
  const add = (geo, mat, order = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; parent.add(m); return m; };
  const C = Object.fromEntries(Object.entries(logo.colours).map(([k, v]) => [k, rgb(v)]));
  const PAPER = rgb('#eef1ec');
  const lay = tall ? logo.tall : logo.wide;
  const ux = Math.SQRT1_2, uy = Math.SQRT1_2;   // the leaf's vein runs along this diagonal

  // ---------- framing ----------
  const wordBase = at(0, lay.word.base)[1], subBase = at(0, lay.sub.base)[1], cap = lay.word.size * .716 / 100;
  const inkX = l => [(l.ink[0] - 600) / 100, (l.ink[1] - 600) / 100];
  const wordInk = lay.word.letters.map(inkX), subInk = lay.sub.letters.map(inkX);
  const x0 = Math.min(-4.39, wordInk[0][0], subInk[0][0]), x1 = Math.max(4.39, wordInk.at(-1)[1], subInk.at(-1)[1]);
  const y0 = 4.39, y1 = tall ? subBase : -4.39;
  // Tall phones crop the sides of an upright film, so the phone framing leaves the name a margin
  const END = tall ? { x: (x0 + x1) / 2, y: (y0 + y1) / 2, h: 52 } : { x: (x0 + x1) / 2, y: 0, h: 30 };

  // ---------- background: the haze the land dissolves into, the colour the page shows first ----------
  const bg = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { uC: { value: PAPER } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: 'precision highp float; uniform vec3 uC; void main() { gl_FragColor = vec4(uC, 1.); }',
  }), -10);

  // ---------- the land: one sheet of paper, raised into relief ----------
  const U = {
    uMorph: { value: 0 }, uRelief: { value: 1 }, uPhase: { value: 0 }, uLines: { value: 1 }, uReveal: { value: -5 }, uMist: { value: 1 }, uShade: { value: 1.15 },
    uSun: { value: V(-.55, .72, .42).normalize() }, uFog: { value: new THREE.Vector2(30, 60) }, uView: { value: 1 },
    uPaper: { value: PAPER }, uHaze: { value: PAPER }, uGreen: { value: C.green }, uInk: { value: C.ink },
    uRingW: { value: 0 }, uRingA: { value: 0 }, uLL: { value: 0 }, uUR: { value: 0 }, uDark: { value: 0 },
  };
  const defs = `#define FREQ .07\n#define AMP 2.7\n#define WARP 7.\n`;
  const land = add(new THREE.PlaneGeometry(110, 110, 520, 520), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `
${defs} uniform float uMorph, uRelief; varying vec2 vXY; varying vec3 vW; varying float vH0; ${NOISE}
      void main() {
        vec2 p = position.xy; float h0 = land(vec2(0.)).x;
        float hh = mix(land(p).x - h0, cone(p).x, uMorph);
        vXY = p; vH0 = h0; vW = vec3(p, hh * uRelief);
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
      }`,
    fragmentShader: `precision highp float;
${defs}
      uniform float uMorph, uRelief, uPhase, uLines, uReveal, uMist, uShade, uView, uRingW, uRingA, uLL, uUR, uDark;
      uniform vec3 uSun, uPaper, uHaze, uGreen, uInk; uniform vec2 uFog;
      varying vec2 vXY; varying vec3 vW; varying float vH0; ${NOISE}
      // signed distance (world units) inside an arc of the ring between two angles, counter-clockwise, under 180 degrees apart
      float arc(vec2 p, float a0, float a1, float band) { return min(band, min(cos(a0) * p.y - sin(a0) * p.x, p.x * sin(a1) - p.y * cos(a1))); }
      void main() {
        vec2 p = vXY;
        vec3 L = land(p); L.x -= vH0;
        vec3 H = mix(L, cone(p), uMorph);
        vec3 N = normalize(vec3(-uRelief * H.yz, 1.));
        // chalk under a low sun: level ground keeps the exact paper colour, slopes turn towards or away from the light
        vec3 col = uPaper * (1. + uShade * (dot(N, uSun) - uSun.z));
        col *= 1. - .06 * uRelief * smoothstep(.4, -1.6, H.x);   // valleys hold a little shade
        // contour lines, every fourth one heavier, like a survey sheet; thinned out where they crowd together
        float c = H.x / ${STEP.toFixed(3)} + uPhase, fw = max(fwidth(c), 1e-5);
        float thin = 1. - smoothstep(.55, 1.45, abs(fract(c + .5) - .5) / fw / uView);
        float heavy = 1. - smoothstep(1.05, 2.05, abs(fract(c / 4. + .5) - .5) * 4. / fw / uView);
        float lines = max(thin * .44 * (1. - smoothstep(.1, .32, fw)), heavy * .85 * (1. - smoothstep(.3, .9, fw)));
        // the lines are drawn outwards from the middle as the morning haze lifts off the land
        float r = length(p), front = exp(-pow((r - uReveal + 1.) / 1.3, 2.)), rev = 1. - smoothstep(uReveal - 3., uReveal, r);
        col = mix(col, uGreen, clamp(lines * uLines * rev * (1. + 1.1 * front), 0., 1.));
        float fog = smoothstep(uFog.x, uFog.y, distance(vW, cameraPosition));
        col = mix(uHaze, col, (1. - fog) * (1. - uMist));
        // the ring: the two arcs, cut exactly as drawn; the gaps on the diagonal open by 9 degrees each side
        if (uRingA > 0.) {
          float pw = max(length(fwidth(p)), 1e-6) * .75, band = uRingW - abs(r - 4.);
          float ll = radians(9. * uLL - .6 * (1. - uLL)), ur = radians(9. * uUR - .6 * (1. - uUR));
          float g = arc(p, radians(45.) + ur, radians(225.) - ll, band), d = arc(p, radians(225.) + ll, radians(405.) - ur, band);
          col = mix(col, uGreen, clamp(.5 + g / pw, 0., 1.) * uRingA);
          col = mix(col, mix(uGreen, uInk, uDark), clamp(.5 + d / pw, 0., 1.) * uRingA);
        }
        gl_FragColor = vec4(col, 1.);
      }`,
  }), 0);

  // ---------- the leaf, its vein and the two marks: printed on the paper in the exact brand colours ----------
  // flat brand colour, cut by a line (uClip: keep where dot(xy, clip.xy) + clip.w > 0) and hidden inside a circle (uRound: centre, radius)
  const ink = (c, transparent = false) => new THREE.ShaderMaterial({
    transparent, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uColor: { value: c }, uAlpha: { value: 1 }, uClip: { value: new THREE.Vector4(0, 0, 0, 1) }, uRound: { value: new THREE.Vector3() }, uShow: { value: new THREE.Vector3(0, 0, 1e4) }, uSweep: { value: new THREE.Vector4(1, 0, -99, 1) }, uSweepGain: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp float; varying vec2 vP; uniform vec3 uColor, uRound, uShow; uniform vec4 uClip, uSweep; uniform float uAlpha, uSweepGain;
      void main() {
        if (dot(vP, uClip.xy) + uClip.w < 0. || length(vP - uRound.xy) < uRound.z || length(vP - uShow.xy) > uShow.z) discard;
        float d = (dot(vP, uSweep.xy) - uSweep.z) / uSweep.w;
        gl_FragColor = vec4(uColor + (uColor * 1.1 + .05) * uSweepGain * exp(-d * d), uAlpha);
      }`,
  });
  const part = id => logo.mark.find(m => m.id === id);
  const leaf = add(flat(part('leaf').d, { map: at }), ink(C.green), 2);
  const rib = add(flat(part('rib').d, { map: at }), ink(C.green), 2);
  const marks = [['big', [-.7, -.7], 1.48], ['small', [.5, .5], .95]].map(([id, corner, reach]) => ({ m: add(flat(part(id).d, { map: at }), ink(C.ink), 3), corner, reach }));

  // ---------- the name ----------
  const word = lay.word.letters.map((l, i) => ({ m: add(flat(l.d, { map: at }), ink(C.ink), 3), x: (wordInk[i][0] + wordInk[i][1]) / 2, half: (wordInk[i][1] - wordInk[i][0]) / 2 }));
  const sub = lay.sub.letters.map(l => ({ m: add(flat(l.d, { map: at }), ink(C.green, true), 3) }));

  // ---------- timing ----------
  const T = { reveal: .12, morph: 1.0, flat: 1.25, ring: 2.25, gapLL: 2.45, leaf: 2.75, gapUR: 3.1, pan: 3.15, word: 3.85, sub: 4.35 };
  const k = tall ? 1.8 : 1;
  const elev = track([[0, 15], [.9, 18], [2.0, 47], [3.1, 90]]), azim = track([[0, -42], [1.0, -34], [2.2, -13], [3.1, 0]]);
  const size = track([[0, 8.8 * k], [1.2, 10.4 * k], [2.4, 12.6 * k], [3.1, 13.6 * k]]);
  const lookX = track([[0, -3.2], [1.4, -1.5], [2.7, 0]]), lookY = track([[0, -2.6], [1.4, -1.2], [2.7, 0]]);
  const fov = track([[0, 32], [1.8, 27], [3.1, 24]]), lens = track([[0, .028], [1.2, .02], [2.2, .006], [2.8, 0]]);
  const OUT = bezier(.25, .8, .25, 1);   // quick to leave, long to settle

  function pose(t) {
    // camera: a low glide over the land, a crane up to the overhead view, then back to take in the name
    const pan = E.glide(span(t, T.pan, T.pan + 1.35));
    const H = Math.exp(lerp(Math.log(size(t)), Math.log(END.h), pan)) * lerp(1, .986, smooth(span(t, 4.6, 6)));
    const f = fov(t), dist = H / 2 / Math.tan(f * RAD / 2), el = elev(t) * RAD, az = azim(t) * RAD;
    const look = V(lerp(lookX(t), END.x, pan), lerp(lookY(t), END.y, pan), 0);
    const eye = look.clone().add(V(Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)).multiplyScalar(dist));
    const up = V(Math.cos(az), Math.sin(az), 0).cross(look.clone().sub(eye).normalize()).normalize();
    const camera = { eye, look, up, fov: f, focus: dist, aperture: dist * lens(t), near: 1, far: 400 };

    // the land: drawn outwards, then its contours flow into circles and the relief settles flat
    U.uView.value = Math.min(w, h) / 1080;
    U.uReveal.value = lerp(-3, 52, Math.pow(span(t, T.reveal, T.reveal + 1.8), 1.2));
    U.uMist.value = 1 - smooth(span(t, .04, 1.05));
    U.uMorph.value = E.glide(span(t, T.morph, T.morph + 1.5));
    U.uRelief.value = 1 - E.soft(span(t, T.flat, T.flat + 1.55));
    U.uFog.value.set(dist * 1.7, dist * 3.6);
    const sa = lerp(124, 138, smooth(span(t, 0, 3))) * RAD, se = lerp(17, 28, smooth(span(t, 0, 3))) * RAD;
    U.uSun.value.set(Math.cos(sa) * Math.cos(se), Math.sin(sa) * Math.cos(se), Math.sin(se));
    // once the ring has formed, the other contours ripple outwards and fade
    U.uPhase.value = E.soft(span(t, T.ring + .2, T.ring + 1.6)) * 1.4;
    U.uLines.value = 1 - smooth(span(t, T.ring + .4, T.ring + 1.35));

    // the ring: the contour on its radius swells into the two arcs; the gaps open where the leaf passes through
    U.uRingA.value = smooth(span(t, T.ring, T.ring + .12));
    U.uRingW.value = lerp(.012, .39, E.glide(span(t, T.ring, T.ring + .9)));
    U.uDark.value = smooth(span(t, T.ring + .1, T.ring + .75));
    U.uLL.value = E.soft(span(t, T.gapLL, T.gapLL + .45));
    U.uUR.value = E.soft(span(t, T.gapUR, T.gapUR + .45));

    // the leaf grows in through the lower gap and out through the upper one, its vein just ahead
    const g = E.soft(span(t, T.leaf, T.leaf + .95)), fr = lerp(-4.2, 4.2, g), done = g >= 1;
    for (const [m, ahead] of [[leaf, 0], [rib, .45]]) {
      const u = m.material.uniforms; m.visible = t > T.leaf;
      u.uClip.value.set(-ux, -uy, 0, done ? 99 : fr + ahead);
      u.uSweep.value.set(ux, uy, fr + ahead - .25, .35); u.uSweepGain.value = done ? 0 : .45;
    }
    // the two marks branch out of the vein from their corners, just after the leaf has grown past them
    marks.forEach(({ m, corner, reach }, i) => {
      const p = E.soft(span(t, T.leaf + .42 + i * .2, T.leaf + .42 + i * .2 + .55));
      m.visible = p > 0; m.material.uniforms.uShow.value.set(corner[0], corner[1], p >= 1 ? 1e4 : p * reach);
    });

    // the name
    word.forEach((L, i) => {
      const u = L.m.material.uniforms;
      if (tall) {
        // stacked: each letter rises from behind its baseline, from the middle outwards
        const order = Math.abs(i - (word.length - 1) / 2), p = E.settle(span(t, T.word + order * .07, T.word + order * .07 + 1.15));
        L.m.position.set(0, -(1 - p) * cap * 1.08, 0); L.m.visible = p > 0;
        u.uClip.value.set(0, 1, 0, -(wordBase - .03));
      } else {
        // each letter slides out from behind the ring, the last one first, so no letter ever passes another
        const d = (word.length - 1 - i) * .08, p = OUT(span(t, T.word + d, T.word + d + 1.05)), x = lerp(1.4, L.x, p);
        L.m.position.set(x - L.x, 0, 0); L.m.visible = p > 0;
        u.uRound.value.set(0, 0, 4.39 + .18);
      }
    });
    sub.forEach((L, i) => {
      const p = E.settle(span(t, T.sub + i * .04, T.sub + i * .04 + .9)), a = smooth(span(t, T.sub + i * .04, T.sub + i * .04 + .55));
      L.m.position.set(0, -(1 - p) * .32, 0); L.m.visible = a > 0; L.m.material.uniforms.uAlpha.value = a;
    });

    for (const n of (new URLSearchParams(location.search).get('hide') ?? '').split(',').filter(Boolean)) ({ land, leaf, rib, bg })[n].visible = false;
    return { scene, camera, bloom: 0, fade: 0 };
  }
  return {
    duration: 6, shutter: .6, even: true, pose,
    quality: track([[0, 1.3], [1, 1.5], [2.2, 1.7], [3.2, 1.6], [4, 1.4], [5, 1]]),
  };
}

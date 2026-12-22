/*
 * Ray-traced glass for the Meridian film.
 *
 * Every piece of the logo is stretched into a long glass blade, along the lines of sight that start at one point in space
 * (the apex). From the apex each blade shows exactly its logo outline; from anywhere else it is an abstract block of glass.
 *
 * Seen from the apex, a point is a place on the logo plane plus a depth. In those coordinates straight rays stay straight
 * and every blade is a plain extrusion, so finding the way through it is a flat, two-dimensional question:
 *   p = where the point lands on the logo plane, q = D / depth (1 on the logo plane, larger when closer to the apex)
 * Straight blades are cut out by straight lines and solved exactly. The orbit is curved and uses a map of distances.
 */
import { THREE, loops, studio, STUDIO_GLSL } from './engine.js';

// Map of the orbit: r = distance to its outline in world units, a = place along it (0 to 1)
export function orbitMap({ ring, at, scale, box, per = 7, along }) {
  const [x0, y0, x1, y1] = box, W = Math.round((x1 - x0) * per), H = Math.round((y1 - y0) * per), data = new Float32Array(W * H * 4), seg = [], CH = 10, chunks = [];
  for (const l of loops(ring, (x, y) => [x, y], 9)) l.forEach((p, i) => { const q = l[(i + 1) % l.length]; seg.push(p.x, p.y, q.x - p.x, q.y - p.y, 1 / ((q.x - p.x) ** 2 + (q.y - p.y) ** 2)); });
  const s = Float64Array.from(seg), n = s.length / 5;
  for (let i = 0; i < n; i += CH) {
    const e = Math.min(n, i + CH); let a = 1e9, b = -1e9, c = 1e9, f = -1e9;
    for (let k = i; k < e; k++) for (const u of [0, 1]) { const x = s[k * 5] + s[k * 5 + 2] * u, y = s[k * 5 + 1] + s[k * 5 + 3] * u; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); f = Math.max(f, y); }
    chunks.push((a + b) / 2, (c + f) / 2, Math.hypot(b - a, f - c) / 2, i, e);
  }
  const ch = Float64Array.from(chunks), one = (k, x, y) => { const ax = x - s[k], ay = y - s[k + 1], dx = s[k + 2], dy = s[k + 3]; let u = (ax * dx + ay * dy) * s[k + 4]; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = ax - dx * u, ey = ay - dy * u; return ex * ex + ey * ey; };
  let last = 0;
  for (let j = 0; j < H; j++) {
    const y = y1 - (j + .5) / per, cross = []; for (let i = 0; i < n; i++) { const a = s[i * 5 + 1], b = a + s[i * 5 + 3]; if ((y < a) !== (y < b)) cross.push(s[i * 5] + s[i * 5 + 2] * (y - a) / s[i * 5 + 3]); } cross.sort((a, b) => a - b);
    for (let i = 0; i < W; i++) {
      const x = x0 + (i + .5) / per; let best = one(last, x, y), r = Math.sqrt(best);
      for (let c = 0; c < ch.length; c += 5) { const dx = x - ch[c], dy = y - ch[c + 1], lim = r + ch[c + 2]; if (dx * dx + dy * dy > lim * lim) continue; for (let k = ch[c + 3]; k < ch[c + 4]; k++) { const e = one(k * 5, x, y); if (e < best) { best = e; last = k * 5; r = Math.sqrt(e); } } }
      let inside = false; for (const c of cross) { if (c > x) break; inside = !inside; }
      const k = (j * W + i) * 4; data[k] = (inside ? -r : r) / scale; data[k + 3] = along(x, y);
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType), a = at(x0, y1), b = at(x1, y0);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { texture: t, box: new THREE.Vector4(a[0], a[1], 1 / (b[0] - a[0]), 1 / (b[1] - a[1])) };
}

const SIDES = 6;
// polygon (convex, logo coordinates) to straight limits: inside where n . p <= c
export function limits(points, at) {
  const p = points.map(q => at(...q)), area = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), o = Math.sign(area);
  const out = p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l * o, -(b[0] - a[0]) / l * o]; return new THREE.Vector3(n[0], n[1], n[0] * a[0] + n[1] * a[1]); });
  while (out.length < SIDES) out.push(new THREE.Vector3(0, 0, 1e3));
  return out;
}

// blades: [{ points }] ; the orbit is always the last piece
export function glassWorld({ map, orbitBox, blades, at, apex, D }) {
  const N = blades.length;
  const u = {
    ...studio,
    uMap: { value: map.texture }, uBox: { value: map.box }, uApex: { value: apex }, uD: { value: D },
    uDawn: { value: new THREE.Vector4(0, 0, 10, 1) },                                         // first light: x, y, reach, strength
    uIor: { value: 1.48 }, uSpec: { value: new THREE.Vector3(1, 1, 1) },                      // colour of light this sub-frame stands for
    uSide: { value: blades.flatMap(b => limits(b.points, at)) },
    uDepth: { value: blades.map(() => new THREE.Vector2(1.1, .9)) },                          // q of the near and the far end
    uSig: { value: Array.from({ length: N + 1 }, () => new THREE.Vector3()) },                // how strongly the glass takes up light, per unit
    uRib: { value: new THREE.Vector4(.5, 2, .08, 0) }, uRibBox: { value: new THREE.Vector4(...orbitBox) },   // orbit: depth at both ends, half thickness, 1 = flattened
    uThin: { value: .002 }, uBevel: { value: .05 }, uWave: { value: .006 }, uGloss: { value: 1 }, uEven: { value: 0 }, uHaze: { value: new THREE.Vector3() }, uLens: { value: new THREE.Vector4(0, 10, 0, .0003) }, uWhite: { value: 0 }, uFar: { value: .3 }, uShow: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms: u, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main() { vec4 p = inverse(projectionMatrix) * vec4(position.xy, 1., 1.); vD = (inverse(viewMatrix) * vec4(p.xyz / p.w, 0.)).xyz; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: `precision highp float; precision highp int; precision highp sampler2D;
      varying vec3 vD; ${STUDIO_GLSL}
      #define N ${N}
      #define SIDES ${SIDES}
      uniform sampler2D uMap; uniform vec4 uBox, uRib, uRibBox, uDawn, uLens; uniform vec3 uApex, uSpec, uHaze, uSig[N + 1], uSide[N * SIDES]; uniform vec2 uDepth[N];
      uniform float uD, uIor, uThin, uBevel, uWave, uWhite, uFar, uShow, uGloss, uEven;
      const float EPS = .0006, KQ = .08;   // KQ: so much depth q counts as much as one unit across the outline
      vec4 M(vec2 p) { return textureLod(uMap, (p - uBox.xy) * uBox.zw, 0.); }

      // light: a dawn far behind the logo, which the camera sees, and studio lamps, which it only sees in the glass
      // blur: how far the directions inside one pixel fan out. Wider lamps get weaker by the same amount, so nothing sparkles
      vec3 env(vec3 P, vec3 R, float seen, float blur) {
        vec3 o = mix(uGround, uSky, smoothstep(-.7, .9, R.y));
        float down = -R.z; if (down > 1e-4) { vec2 h = P.xy + R.xy * (P.z + 44.) / down - uDawn.xy; float b = uDawn.z + blur * 44., k = uDawn.z / b; o += uDawn.w * k * k / (1. + pow(vec3(max(length(h), 1e-3)) / (b * vec3(.74, .96, 1.40)), vec3(2.4))); }
        if (seen < 1.) for (int i = 0; i < NL; i++) {
          vec3 n = cross(uLu[i], uLv[i]); float dn = dot(R, n), t = dot(uLc[i] - P, n) / (abs(dn) < 1e-4 ? 1e-4 : dn);
          if (t <= 0.) continue;
          vec3 h = P + R * t - uLc[i]; vec2 q = abs(vec2(dot(h, uLu[i]), dot(h, uLv[i]))), w = uLs[i].xy; float s = uLs[i].z + blur * min(t, 60.);
          vec2 m = (1. - smoothstep(w - s, w + s, q)) * min(vec2(1.), 2. * w / (w + s));
          o += uLk[i] * m.x * m.y * (1. - seen);
        }
        return mix(o, vec3(1.), uWhite);
      }

      // the depth of the orbit changes along its length: seen from the side it is a spiral
      vec2 ribEnds(float s) {
        float c = clamp(s, 0., 1.), g = mix(uRib.x, uRib.y, c), h = uRib.z * mix(.25 + .75 * smoothstep(0., .22, c) * (1. - smoothstep(.62, 1., c)), 1., uEven);
        return vec2(1. / mix(g - h, 1. - uThin, uRib.w), 1. / mix(g + h, 1. + uThin, uRib.w));
      }
      vec3 ribParts(vec2 p, float q) { vec4 m = M(p); if (m.a > 1.03) return vec3(max(m.r, .01), -9., -9.); vec2 e = ribEnds(m.a); return vec3(m.r, (q - e.x) / KQ, (e.y - q) / KQ); }

      // first blade on the way. kind: 0 side, 1 near end, 2 far end. side: which straight wall
      bool enter(vec3 O, vec3 R, out float T, out int id, out int kind, out int side, out vec2 P, out float Q) {
        T = 1e9; id = -1; kind = 0; side = 0; P = vec2(0.); Q = 1.;
        vec3 B = O - uApex; float dB = -B.z, d1 = -R.z, t0 = 0., low = uFar * uD;
        if (dB < low) { if (d1 <= 1e-5) return false; t0 = (low - dB) / d1; B += R * t0; dB = low; }
        vec2 p0 = uD * B.xy / dB, v = uD * (R.xy * dB - B.xy * d1); float q0 = uD / dB, vq = -uD * d1, iq = 1. / (abs(vq) < 1e-6 ? 1e-6 : vq), best = 1e9;
        for (int k = 0; k < N; k++) {
          float a = (uDepth[k].x - q0) * iq, b = (uDepth[k].y - q0) * iq, s0 = min(a, b), s1 = min(max(a, b), best); int wall = -1;
          if (s1 <= 0.) continue;
          for (int e = 0; e < SIDES; e++) {
            vec3 w = uSide[k * SIDES + e]; float dn = dot(w.xy, v), ds = w.z - dot(w.xy, p0);
            if (dn > 1e-7) s1 = min(s1, ds / dn); else if (dn < -1e-7) { float s = ds / dn; if (s > s0) { s0 = s; wall = e; } } else if (ds < 0.) s1 = -1.;
          }
          if (s0 > 0. && s0 < s1) { best = s0; id = k; side = max(wall, 0); kind = wall >= 0 ? 0 : vq < 0. ? 1 : 2; }
        }
        {
          // every limit (outline, near end, far end) has its own speed along the ray: none can be reached before its own distance is covered
          float sp = max(length(v), 1e-5);
          vec2 lim = vec2(1. / mix(min(uRib.x, uRib.y) - uRib.z, 1. - uThin, uRib.w), 1. / mix(max(uRib.x, uRib.y) + uRib.z, 1. + uThin, uRib.w));
          float a = (lim.x - q0) * iq, b = (lim.y - q0) * iq, s0 = max(min(a, b), 0.), s1 = min(max(a, b), best);
          vec2 iv = sign(v + 1e-12) / (abs(v) + 1e-7), c0 = (uRibBox.xy - p0) * iv, c1 = (uRibBox.zw - p0) * iv, mn = min(c0, c1), mx = max(c0, c1);
          s0 = max(s0, max(mn.x, mn.y)); s1 = min(s1, min(mx.x, mx.y));
          float s = s0, prev = -1.; if (s0 < s1) for (int i = 0; i < 96; i++) {
            vec3 f = ribParts(p0 + v * s, q0 + vq * s); float fq = max(f.y, f.z), m = max(f.x, fq);
            if ((m < EPS && m <= prev) || (i == 95 && m < .003)) { best = s; id = N; kind = f.x >= fq ? 0 : f.y > f.z ? 1 : 2; break; }
            float qq = q0 + vq * s + max(0., f.z * KQ), rq = (abs(vq) + .5 * qq * qq * sp) / KQ;
            prev = m; s += m < EPS ? 1.5 * EPS / (sp + abs(vq) / KQ) : f.x > .3 ? f.x / sp : max(f.x / sp, fq / rq); if (s > s1) break;
          }
        }
        if (id < 0) return false;
        P = p0 + v * best; Q = q0 + vq * best; T = t0 + best * dB * dB / max(1. - best * dB * d1, 1e-6); return true;
      }

      // way out of piece "id", from a point inside it
      void leave(vec3 O, vec3 R, int id, out float T, out int kind, out int side, out vec2 P, out float Q) {
        vec3 B = O - uApex; float dB = -B.z, d1 = -R.z; vec2 p0 = uD * B.xy / dB, v = uD * (R.xy * dB - B.xy * d1); float q0 = uD / dB, vq = -uD * d1, s = 0.; kind = 0; side = 0;
        if (id < N) {
          s = abs(vq) < 1e-6 ? 1e6 : max(((vq < 0. ? uDepth[id].y : uDepth[id].x) - q0) / vq, 0.); kind = vq < 0. ? 2 : 1;
          for (int e = 0; e < SIDES; e++) { vec3 w = uSide[id * SIDES + e]; float dn = dot(w.xy, v); if (dn > 1e-7) { float x = max((w.z - dot(w.xy, p0)) / dn, 0.); if (x < s) { s = x; kind = 0; side = e; } } }
        } else {
          float sp = max(length(v), 1e-5), prev = -1.;
          for (int i = 0; i < 80; i++) {
            vec3 f = -ribParts(p0 + v * s, q0 + vq * s); float fq = min(f.y, f.z), m = min(f.x, fq);
            if (m < EPS && m <= prev) { kind = f.x <= fq ? 0 : f.y < f.z ? 1 : 2; break; }
            float qq = q0 + vq * s, rq = (abs(vq) + .5 * qq * qq * sp) / KQ;
            prev = m; s += m < EPS ? 1.5 * EPS / (sp + abs(vq) / KQ) : min(f.x / sp, fq / rq);
          }
        }
        P = p0 + v * s; Q = q0 + vq * s; T = s * dB * dB / max(1. - s * dB * d1, 1e-6);
      }

      // outward normal with polished, softly rounded edges
      vec3 normalAt(int id, int kind, int side, vec2 p, float q, vec3 W, float soft, out vec3 plainN, out float rim) {
        rim = 0.; float wide = uBevel * q, depthIn; vec2 g; vec3 near = vec3(0., 0., 1.), far = vec3(0., 0., -1.), n; vec2 e;
        if (id < N) {
          e = uDepth[id]; g = kind == 0 ? uSide[id * SIDES + side].xy : vec2(0.); depthIn = 1e3;
          for (int i = 0; i < SIDES; i++) { vec3 w = uSide[id * SIDES + i]; float d = w.z - dot(w.xy, p); if (d < depthIn) { depthIn = d; if (kind != 0 && d > wide) g = w.xy; } float k = clamp(1. - d / wide, 0., 1.); if (kind != 0 || i != side) { g += w.xy * k * k * soft; rim = max(rim, k); } }
        } else {
          float h = max(.024, wide * .5), f = .02; vec4 m = M(p), x0 = M(p - vec2(h, 0.)), x1 = M(p + vec2(h, 0.)), y0 = M(p - vec2(0., h)), y1 = M(p + vec2(0., h));
          e = ribEnds(m.a); g = vec2(x1.r - x0.r, y1.r - y0.r); depthIn = -m.r;
          if (uRib.w < .98) { vec2 gs = vec2(x1.a - x0.a, y1.a - y0.a) / (2. * h); vec2 a = ribEnds(m.a + .01), b = ribEnds(m.a - .01), k = (a - b) / .02; near = normalize(vec3(-gs * k.x * uD, q - k.x * dot(gs, p))); far = -normalize(vec3(-gs * k.y * uD, q - k.y * dot(gs, p))); }
        }
        g /= max(length(g), 1e-5); vec3 wallN = normalize(vec3(g, dot(g, p) / uD)); plainN = kind == 0 ? wallN : kind == 2 ? far : near;
        if (kind == 0) { float a = (1. / q - 1. / e.x) * uD, b = (1. / e.y - 1. / q) * uD, k = 1. - clamp(min(a, b) / uBevel, 0., 1.); n = normalize(mix(wallN, b < a ? far : near, .5 * k * k * soft)); rim = max(rim, k); }
        else { float k = 1. - clamp(depthIn / wide, 0., 1.); n = normalize(mix(kind == 2 ? far : near, wallN, .5 * k * k * soft)); rim = max(rim, k); }
        // poured glass is never perfectly even
        vec3 w = W * 1.15; return normalize(n + uWave * vec3(sin(w.y * 1.7 + w.z * .9) + .6 * sin(w.z * 2.9 - w.x * 1.3), sin(w.z * 1.3 + w.x * 1.9) + .6 * sin(w.x * 3.1 + w.y * 1.1), sin(w.x * 1.5 - w.y * 2.1) + .6 * sin(w.y * 2.7 + w.z * .7)));
      }
      // a rounded edge that turns away from the eye ends in a calm rim instead of a hairline
      vec3 facing(vec3 n, vec3 R) { float d = dot(n, R); if (d < -.16) return n; return normalize(n - d * R) * .98712 - R * .16; }
      float fresnel(float c, float n) { float g = n * n - 1. + c * c; if (g < 0.) return 1.; g = sqrt(g); float a = (g - c) / (g + c), b = (c * (g + c) - 1.) / (c * (g - c) + 1.); return .5 * a * a * (1. + b * b); }

      float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }

      void main() {
        vec3 O = cameraPosition, dir = vD, ax = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), ay = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), az = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
        if (uLens.x > 0.) {   // every pixel uses its own spot around the lens point of this pass, so blurred edges melt instead of repeating
          vec3 X = O + dir * (uLens.y / dot(dir, az)); vec2 g = gl_FragCoord.xy + uLens.z * vec2(5.588238, 9.231); float a = 6.2831853 * grain(g), r = sqrt(grain(g.yx + 31.7)) * uLens.x;
          O += (ax * cos(a) + ay * sin(a)) * r; dir = X - O;
        }
        vec3 R = normalize(dir), c = vec3(0.), through = vec3(1.), flatN; bool inside = false, plain = false, split = false; int id = 0, turns = 0; float seen = 1., way = 0., blur = 0., left = .5, rim;
        for (int hop = 0; hop < 16; hop++) {
          float t, q; int kind, side; vec2 p;
          if (!inside) {
            int k; if (uShow < .5 || !enter(O, R, t, k, kind, side, p, q)) { left = 1.; break; }
            id = k; way += t; vec3 P = O + R * t, n = facing(normalAt(id, kind, side, p, q, P, 1., flatN, rim), R);
            float foot = (way * uLens.w + uLens.x * abs(way - uLens.y) / uLens.y) / max(abs(dot(flatN, R)), .08), fan = min(1.2, foot * (1.6 * smoothstep(0., .2, rim) / uBevel + (id == N ? 1.5 : 0.)));
            float F = fresnel(-dot(n, R), uIor) * uGloss;
            c += through * F * env(P, reflect(R, n), 0., blur + 2. * fan); through *= 1. - F; inside = true; turns = 0;
            // the two ends of a blade are its logo faces: calm, evenly coloured glass. The long sides bend light for real
            plain = kind != 0; if (plain) { O = P + R * .002; } else { vec3 r = refract(R, n, 1. / uIor); O = P + R * .001 - n * .002; R = r; blur += fan * .6; if (!split) { split = true; through *= uSpec; } }
          } else {
            leave(O, R, id, t, kind, side, p, q); vec3 P = O + R * t; way += t; c += through * uHaze * (1. - exp(-.42 * t)); through *= exp(-uSig[id] * t);
            if (plain) { O = P + R * .003; inside = false; }
            else {
              vec3 n = normalAt(id, kind, side, p, q, P, 0., flatN, rim); if (dot(n, R) < 0.) n = normalize(n - 1.02 * dot(n, R) * R);
              if (id == N) blur += .012;   // curved walls fan light out a little more at every touch
              vec3 r = refract(R, -n, uIor);
              if (dot(r, r) < .5) { turns++; if (turns > 2) { O = P + n * .003; inside = false; seen = .6; through *= .6; } else { O = P - n * .002; R = normalize(reflect(R, n)); } }
              else { float F = fresnel(min(dot(R, n), 1.), 1. / uIor); through *= 1. - F; O = P + n * .002; R = normalize(r); inside = false; seen = turns > 0 ? .6 : .94; }
            }
          }
          if (max(through.r, max(through.g, through.b)) < .012) { left = 0.; break; }
        }
        vec3 wild = fwidth(R); if (split) blur += min(.5, length(wild) * .3); if (left > .4 && left < .6) seen = .6;
        if (left > 0.) c += through * left * env(O, R, seen, blur);
        gl_FragColor = vec4(min(max(c, vec3(0.)), vec3(60.)), 1.);
      }`,
  });
  return { u, N, material, mesh: new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material) };
}

// Each sub-frame carries one colour of the rainbow; together they add up to neutral white
const spread = {};
export function spectrum(i, n) {
  const all = spread[n] ??= (() => {
    const w = Array.from({ length: n }, (_, k) => { const x = (k * .6180339887 + .5) % 1, hat = (c, r) => Math.max(0, 1 - Math.abs(x - c) / r); return { x, c: [hat(.16, .42), hat(.5, .40), hat(.84, .42)] }; });
    const sum = [0, 1, 2].map(j => w.reduce((s, q) => s + q.c[j], 0)); return w.map(q => ({ x: q.x, c: q.c.map((v, j) => v * n / sum[j]) }));
  })();
  return all[i];
}

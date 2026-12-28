/*
 * Film engine for the splash videos.
 *
 * Every frame is a pure function of time. One frame is the average of many sub-frames, each with its own
 * moment inside the shutter, its own point on the lens and its own sub-pixel offset. That single average
 * gives motion blur, depth of field and smooth edges the way a camera does.
 */
import * as THREE from 'three';

// ---------- time helpers ----------
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = p => p * p * p * (p * (p * 6 - 15) + 10);

export function bezier(x1, y1, x2, y2) {
  const f = (a, b, u) => ((1 - 3 * b + 3 * a) * u + (3 * b - 6 * a)) * u * u + 3 * a * u;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, u = x;
    for (let i = 0; i < 40; i++) { const v = f(x1, x2, u); if (Math.abs(v - x) < 1e-7) break; if (v < x) lo = u; else hi = u; u = (lo + hi) / 2; }
    return f(y1, y2, u);
  };
}
export const E = {
  glide: bezier(.7, 0, .12, 1),    // slow start, long settle: the main moves
  settle: bezier(.16, 1, .3, 1),   // arrives quickly, then eases for a long time
  soft: bezier(.45, 0, .2, 1),
  in: bezier(.6, 0, .9, .4),
};

// Smooth path through keys [[time, value], ...]: no speed jumps at any key
export function track(keys) {
  const n = keys.length, t = keys.map(k => k[0]), v = keys.map(k => k[1]);
  const d = t.slice(1).map((x, i) => (v[i + 1] - v[i]) / (x - t[i]));
  const m = v.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    if (d[i - 1] * d[i] <= 0) return 0;
    const w1 = 2 * (t[i + 1] - t[i]) + (t[i] - t[i - 1]), w2 = (t[i + 1] - t[i]) + 2 * (t[i] - t[i - 1]);
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return x => {
    if (x <= t[0]) return v[0];
    if (x >= t[n - 1]) return v[n - 1];
    let i = 0; while (x > t[i + 1]) i++;
    const h = t[i + 1] - t[i], u = (x - t[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * v[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}

// ---------- colour ----------
export const rgb = hex => { const c = new THREE.Color(); c.setStyle(hex, THREE.SRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); };

// ---------- outlines ----------
// Path data (M L C Q A Z, absolute) to closed loops of points. Arcs never carry a rotation here.
export function loops(d, map, fine = 1) {
  const out = [];
  let cur, p = [0, 0];
  const push = q => { const l = cur.at(-1); if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 1e-3) cur.push(q); p = q; };
  for (const [, c, args] of d.matchAll(/([MLCQAZ])([^MLCQAZ]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number);
    if (c === 'M') { cur = []; out.push(cur); push([n[0], n[1]]); for (let i = 2; i < n.length; i += 2) push([n[i], n[i + 1]]); }
    if (c === 'L') for (let i = 0; i < n.length; i += 2) push([n[i], n[i + 1]]);
    if (c === 'C') for (let i = 0; i < n.length; i += 6) {
      const a = p, k = Math.round(28 * fine);
      for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u; push([0, 1].map(q => v * v * v * a[q] + 3 * v * v * u * n[i + q] + 3 * v * u * u * n[i + 2 + q] + u * u * u * n[i + 4 + q])); }
    }
    if (c === 'Q') for (let i = 0; i < n.length; i += 4) {
      const a = p, k = Math.round(14 * fine);
      for (let j = 1; j <= k; j++) { const u = j / k, v = 1 - u; push([0, 1].map(q => v * v * a[q] + 2 * v * u * n[i + q] + u * u * n[i + 2 + q])); }
    }
    if (c === 'A') for (let i = 0; i < n.length; i += 7) {
      const [rx, ry, , large, sweep, x, y] = n.slice(i, i + 7);
      const X1 = (p[0] - x) / 2 / rx, Y1 = (p[1] - y) / 2 / ry, q = X1 * X1 + Y1 * Y1;
      const s = Math.sqrt(Math.max(0, 1 / q - 1)) * (large === sweep ? -1 : 1);
      const cx = s * Y1, cy = -s * X1, mx = (p[0] + x) / 2, my = (p[1] + y) / 2;
      let a0 = Math.atan2(Y1 - cy, X1 - cx), a1 = Math.atan2(-Y1 - cy, -X1 - cx);
      if (sweep && a1 < a0) a1 += Math.PI * 2;
      if (!sweep && a1 > a0) a1 -= Math.PI * 2;
      const k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 360) * fine));
      for (let j = 1; j <= k; j++) { const a = a0 + (a1 - a0) * j / k; push(j === k ? [x, y] : [mx + (cx + Math.cos(a)) * rx, my + (cy + Math.sin(a)) * ry]); }
    }
  }
  return out.map(l => { const a = l[0], b = l.at(-1); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3) l.pop(); return l.map(q => new THREE.Vector2(...map(q[0], q[1]))); });
}

// Groups loops into [outer, ...holes]
function nest(ls) {
  const inside = (p, l) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i].y > p.y) !== (l[j].y > p.y) && p.x < (l[j].x - l[i].x) * (p.y - l[i].y) / (l[j].y - l[i].y) + l[i].x) r = !r; return r; };
  const a = l => THREE.ShapeUtils.area(l), big = [...ls].sort((x, y) => Math.abs(a(y)) - Math.abs(a(x))), out = [];
  for (const l of big) {
    const home = out.find(g => inside(l[0], g[0]) && Math.sign(a(l)) !== Math.sign(g.sign));
    if (home) home.push(l); else { const g = [l]; g.sign = a(l); out.push(g); }
  }
  return out;
}

/*
 * A solid piece with a machined edge: flat front, 45 degree bevel, straight sides.
 * The outline is the true logo outline; the bevel is cut inwards, so the silhouette never changes.
 */
export function solid(d, { map, depth = .3, bevel = .03, fine = 1 }) {
  const pos = [], nor = [], kind = [], idx = [];
  const add = (x, y, z, nx, ny, nz, k) => { pos.push(x, y, z); nor.push(nx, ny, nz); kind.push(k); return pos.length / 3 - 1; };
  for (const group of nest(loops(d, map, fine))) {
    const rings = group.map((l, i) => (THREE.ShapeUtils.isClockWise(l) === (i === 0) ? [...l].reverse() : l));
    const inset = rings.map(l => l.map((p, i) => {
      const a = l[(i - 1 + l.length) % l.length], b = l[(i + 1) % l.length];
      const e1 = p.clone().sub(a).normalize(), e2 = b.clone().sub(p).normalize();
      const n1 = new THREE.Vector2(-e1.y, e1.x), n2 = new THREE.Vector2(-e2.y, e2.x);
      const m = n1.clone().add(n2), k = Math.min(4, 2 / Math.max(.05, m.lengthSq()));
      return p.clone().addScaledVector(m, bevel * k);
    }));
    const face = THREE.ShapeUtils.triangulateShape(inset[0], inset.slice(1)), all = inset.flat();
    const base = all.map(p => add(p.x, p.y, 0, 0, 0, 1, 0));
    for (const [a, b, c] of face) idx.push(base[a], base[b], base[c]);
    rings.forEach((l, r) => l.forEach((p, i) => {
      const q = l[(i + 1) % l.length], P = inset[r][i], Q = inset[r][(i + 1) % l.length];
      const prev = l[(i - 1 + l.length) % l.length], next = l[(i + 2) % l.length];
      const n = (a, b) => { const e = b.clone().sub(a).normalize(); return new THREE.Vector2(e.y, -e.x); };
      const n0 = n(p, q), na = n(prev, p), nb = n(q, next);
      // curves share normals between neighbouring facets, corners stay crisp
      const A = na.dot(n0) > .94 ? na.clone().add(n0).normalize() : n0, B = nb.dot(n0) > .94 ? nb.clone().add(n0).normalize() : n0;
      const h = Math.SQRT1_2;
      const b = [add(p.x, p.y, -bevel, A.x * h, A.y * h, h, 1), add(q.x, q.y, -bevel, B.x * h, B.y * h, h, 1), add(Q.x, Q.y, 0, B.x * h, B.y * h, h, 1), add(P.x, P.y, 0, A.x * h, A.y * h, h, 1)];
      idx.push(b[0], b[1], b[2], b[0], b[2], b[3]);
      const s = [add(p.x, p.y, -depth, A.x, A.y, 0, 2), add(q.x, q.y, -depth, B.x, B.y, 0, 2), add(q.x, q.y, -bevel, B.x, B.y, 0, 2), add(p.x, p.y, -bevel, A.x, A.y, 0, 2)];
      idx.push(s[0], s[1], s[2], s[0], s[2], s[3]);
    }));
    // back
    const back = all.map(p => add(p.x, p.y, -depth, 0, 0, -1, 3));
    for (const [a, b, c] of face) idx.push(back[a], back[c], back[b]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1));
  g.setIndex(idx);
  return g;
}

// A flat piece: lettering and fine details
export function flat(d, { map, fine = 1 }) {
  const pos = [], idx = [];
  for (const g of nest(loops(d, map, fine))) {
    const base = pos.length / 3;
    g.flat().forEach(p => pos.push(p.x, p.y, 0));
    const r = g.map((l, i) => (THREE.ShapeUtils.isClockWise(l) === (i === 0) ? [...l].reverse() : l));
    const at = pos.length / 3;
    r.flat().forEach(p => pos.push(p.x, p.y, 0));
    for (const t of THREE.ShapeUtils.triangulateShape(r[0], r.slice(1))) idx.push(...t.map(i => i + at));
    void base;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(new Array(pos.length / 3).fill(0), 1));
  g.setIndex(idx);
  return g;
}

// ---------- studio ----------
// Rectangular soft lights, seen as true reflections at their real distance
export const MAX_LIGHTS = 6;
export const studio = {
  uLc: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3()) },
  uLu: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3(1, 0, 0)) },
  uLv: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3(0, 1, 0)) },
  uLs: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3(1, 1, .1)) },
  uLk: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3()) },
  uSky: { value: new THREE.Vector3(.1, .1, .1) },
  uGround: { value: new THREE.Vector3(.02, .02, .02) },
  uDk: { value: 1 },   // how strongly the lights colour the surface itself, next to their reflections
};
// light: { at: [x,y,z], look: [x,y,z], size: [w,h], soft, roll, color: Vector3, gain }
export function setLights(list) {
  for (let i = 0; i < MAX_LIGHTS; i++) {
    const l = list[i];
    if (!l || !l.gain) { studio.uLk.value[i].set(0, 0, 0); continue; }
    const c = new THREE.Vector3(...l.at), n = new THREE.Vector3(...(l.look ?? [0, 0, 0])).sub(c).normalize();
    const up = Math.abs(n.y) > .98 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(up, n).normalize(), v = new THREE.Vector3().crossVectors(n, u);
    if (l.roll) { u.applyAxisAngle(n, l.roll); v.applyAxisAngle(n, l.roll); }
    studio.uLc.value[i].copy(c); studio.uLu.value[i].copy(u); studio.uLv.value[i].copy(v);
    studio.uLs.value[i].set(l.size[0] / 2, l.size[1] / 2, l.soft ?? .3);
    studio.uLk.value[i].copy(l.color ?? new THREE.Vector3(1, 1, 1)).multiplyScalar(l.gain);
  }
}
export const STUDIO_GLSL = `
#define NL ${MAX_LIGHTS}
uniform vec3 uLc[NL], uLu[NL], uLv[NL], uLs[NL], uLk[NL], uSky, uGround; uniform float uDk;
vec3 studioSpec(vec3 P, vec3 R, float rough) {
  vec3 o = mix(uGround, uSky, smoothstep(-.6, .8, R.y));
  for (int i = 0; i < NL; i++) {
    vec3 n = cross(uLu[i], uLv[i]);
    float dn = dot(R, n), t = dot(uLc[i] - P, n) / (abs(dn) < 1e-4 ? 1e-4 : dn);
    if (t <= 0.) continue;
    vec3 h = P + R * t - uLc[i];
    vec2 q = abs(vec2(dot(h, uLu[i]), dot(h, uLv[i])));
    float s = uLs[i].z + rough * t;
    vec2 m = 1. - smoothstep(uLs[i].xy - s, uLs[i].xy + s, q);
    vec2 e = min(vec2(1.), uLs[i].xy / s);
    o += uLk[i] * m.x * m.y * e.x * e.y;
  }
  return o;
}
vec3 studioDiff(vec3 P, vec3 N) {
  vec3 o = mix(uGround, uSky, N.y * .5 + .5);
  for (int i = 0; i < NL; i++) {
    vec3 L = uLc[i] - P; float d2 = dot(L, L); L /= sqrt(d2);
    vec3 n = cross(uLu[i], uLv[i]);
    float a = 4. * uLs[i].x * uLs[i].y;
    o += uLk[i] * uDk * max(0., dot(N, L)) * max(0., abs(dot(n, L))) * a / (3.14159 * d2 + a);
  }
  return o;
}`;

/*
 * The surface all logo pieces share. "uFlat" takes it from a lit material to the exact brand colour,
 * so the logo always finishes as drawn.
 */
export function surface(o = {}) {
  const u = {
    ...studio,
    uColor: { value: o.color ?? new THREE.Vector3(1, 1, 1) },
    uF0: { value: o.f0 ?? new THREE.Vector3(.04, .04, .04) },
    uMetal: { value: o.metal ?? 0 },
    uRough: { value: o.rough ?? .12 },
    uFlat: { value: 0 },
    uGlow: { value: new THREE.Vector3(0, 0, 0) },
    uGlowFace: { value: 1 },                            // share of the glow on the front face; the rest sits on the edges
    uShade: { value: new THREE.Vector4(0, 0, 0, 0) },   // soft shadow of a bar: normal.xy, half width, reach
    uShadeGain: { value: 0 },
    uAlpha: { value: 1 },
    uGrain: { value: o.grain ?? 0 },
    uGrainDir: { value: new THREE.Vector2(...(o.grainDir ?? [1, 0])) },
    uGrainScale: { value: o.grainScale ?? 60 },
    uClip: { value: new THREE.Vector4(0, 0, 0, 1) },   // keep where dot(world.xy, xy) + w > 0
    uSweep: { value: new THREE.Vector4(1, 0, -99, 1) }, // direction, position, width
    uSweepGain: { value: 0 },
    uSweepTint: { value: new THREE.Vector4(1, 1, 1, 0) }, // colour the passing light leaves on the surface, and how strongly
    uEdge: { value: o.edge ?? 1 },
  };
  return new THREE.ShaderMaterial({
    uniforms: u, side: o.side ?? THREE.DoubleSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, blending: o.blending ?? THREE.NormalBlending,
    vertexShader: `
      attribute float kind; varying vec3 vP, vN, vL; varying float vK;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.);
        vP = w.xyz; vL = position; vK = kind;
        vN = normalize(transpose(inverse(mat3(modelMatrix))) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      precision highp float;
      varying vec3 vP, vN, vL; varying float vK;
      ${STUDIO_GLSL}
      uniform vec3 uColor, uF0, uGlow; uniform vec4 uShade; uniform float uGlowFace, uShadeGain, uMetal, uRough, uFlat, uAlpha, uGrain, uGrainScale, uSweepGain, uEdge;
      uniform vec2 uGrainDir; uniform vec4 uClip, uSweep, uSweepTint;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      float streak(float x) { float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)) - .5; }
      void main() {
        if (dot(vP.xy, uClip.xy) + uClip.w < 0.) discard;
        vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
        if (dot(N, V) < 0.) N = -N;
        if (uGrain > 0. && vK < .5) {
          float a = dot(vL.xy, vec2(-uGrainDir.y, uGrainDir.x)) * uGrainScale, l = dot(vL.xy, uGrainDir);
          float s = streak(a + streak(l * 1.7) * .4) * .6 + streak(a * 2.7 + 11.) * .3 + streak(a * 6.1 + 5.) * .2;
          N = normalize(N + vec3(-uGrainDir.y, uGrainDir.x, 0.) * s * uGrain);
        }
        float nv = max(0., dot(N, V)), fr = pow(1. - nv, 5.);
        vec3 F = uF0 + (1. - uF0) * fr;
        vec3 spec = studioSpec(vP, reflect(-V, N), uRough) * F;
        vec3 lit = spec + uColor * studioDiff(vP, N) * (1. - uMetal);
        if (vK > .5 && vK < 1.5) lit *= uEdge;
        if (uShadeGain > 0.) lit *= 1. - uShadeGain * (1. - smoothstep(uShade.z, uShade.z + uShade.w, abs(dot(vP.xy, uShade.xy))));
        vec3 c = mix(lit, uColor, uFlat);
        float d = (dot(vP.xy, uSweep.xy) - uSweep.z) / uSweep.w;
        float sw = exp(-d * d);
        c = mix(c, uSweepTint.rgb, uSweepTint.a * uSweepGain * sw) + (c * 1.1 + .05) * uSweepGain * sw * (1. - uSweepTint.a);
        gl_FragColor = vec4(c + uGlow * (vK < .5 ? uGlowFace : 1.), uAlpha);
      }`,
  });
}

/*
 * Tinted glass. Drawn in two passes that do not depend on order: first every surface filters what is behind it,
 * then reflections are added. "uFill" is a soft front that turns the glass into the solid brand colour as it passes.
 */
export function glass(o = {}) {
  const u = {
    ...studio,
    uTint: { value: o.tint }, uColor: { value: o.color }, uRough: { value: o.rough ?? .04 }, uEdge: { value: o.edge ?? .3 },
    uFill: { value: new THREE.Vector4(1, 0, -99, 1) }, uSweep: { value: new THREE.Vector4(1, 0, -99, 1) }, uSweepGain: { value: 0 }, uShow: { value: 1 },
  };
  const vertexShader = `attribute float kind; varying vec3 vP, vN; varying float vK;
    void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vK = kind; vN = normalize(transpose(inverse(mat3(modelMatrix))) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const head = `precision highp float; varying vec3 vP, vN; varying float vK; ${STUDIO_GLSL}
    uniform vec3 uTint, uColor; uniform float uRough, uEdge, uSweepGain, uShow; uniform vec4 uFill, uSweep;
    void main() {
      vec3 V = normalize(cameraPosition - vP), N = normalize(vN); bool facing = dot(N, V) > 0.; if (!facing) N = -N;
      float nv = clamp(dot(N, V), 0., 1.), F = .045 + .955 * pow(1. - nv, 5.), front = vK < 1.5 ? 1. : 0.;
      float flatK = 1. - smoothstep(uFill.z - uFill.w, uFill.z + uFill.w, dot(vP.xy, uFill.xy));`;
  const base = { uniforms: u, vertexShader, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation };
  return {
    u,
    mul: new THREE.ShaderMaterial({ ...base, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, fragmentShader: `${head}
      vec3 m = exp(log(uTint) * .5 / sqrt(1. - (1. - nv * nv) / 2.25)); if (facing) m *= 1. - F;
      gl_FragColor = vec4(mix(vec3(1.), mix(m, vec3(1. - front), flatK), uShow), 1.); }` }),
    add: new THREE.ShaderMaterial({ ...base, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, fragmentShader: `${head}
      vec3 c = studioSpec(vP, reflect(-V, N), uRough) * F * (facing ? 1. : .3);
      if (vK > .5 && vK < 2.5) c += uTint * uEdge * (vK < 1.5 ? 1.5 : 1.);
      float d = (dot(vP.xy, uSweep.xy) - uSweep.z) / uSweep.w;
      vec3 solid = uColor + (uColor * 1.1 + .05) * uSweepGain * exp(-d * d);
      gl_FragColor = vec4(mix(c, solid * front, flatK) * uShow, 1.); }` }),
  };
}

// ---------- renderer ----------
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false;
const quadScene = new THREE.Scene(); quadScene.add(quad);
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `precision highp float; varying vec2 vUv; ${frag}`, uniforms, depthTest: false, depthWrite: false, ...extra });

// Spreads n points evenly over the width of a round lens, seen from one side: the blur of a thin line across it stays one smooth band
const across = {};
const lensAcross = n => across[n] ??= Array.from({ length: n }, (_, k) => { const p = (k + .5) / n; let lo = -1, hi = 1; for (let i = 0; i < 40; i++) { const x = (lo + hi) / 2; if (.5 + (x * Math.sqrt(1 - x * x) + Math.asin(x)) / Math.PI < p) lo = x; else hi = x; } return (lo + hi) / 2; });

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export class Engine {
  constructor({ w, h, canvas, flip = false }) {
    this.w = w; this.h = h; this.aspect = w / h;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(w, h, false);
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false;
    const rt = (W, H, type, depth) => new THREE.WebGLRenderTarget(W, H, { type, depthBuffer: !!depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    this.shot = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    this.acc = rt(w, h, THREE.FloatType);
    this.mips = []; this.ups = [];
    for (let i = 0, W = w >> 1, H = h >> 1; i < 7 && Math.min(W, H) > 6; i++, W >>= 1, H >>= 1) { this.mips.push(rt(W, H, THREE.HalfFloatType)); this.ups.push(rt(W, H, THREE.HalfFloatType)); }
    this.mAdd = pass('uniform sampler2D a; uniform float k; void main() { gl_FragColor = texture2D(a, vUv) * k; }', { a: { value: null }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true });
    this.mDown = pass(`uniform sampler2D a; uniform vec2 px; uniform float cut;
      vec3 s(vec2 o) { return texture2D(a, vUv + o * px).rgb; }
      void main() {
        vec3 c = s(vec2(0)) * .125 + (s(vec2(-2, 0)) + s(vec2(2, 0)) + s(vec2(0, -2)) + s(vec2(0, 2))) * .0625
          + (s(vec2(-2, -2)) + s(vec2(2, -2)) + s(vec2(-2, 2)) + s(vec2(2, 2))) * .03125 + (s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1))) * .125;
        if (cut > 0.) { float l = max(c.r, max(c.g, c.b)); float k = clamp(l - cut + .2, 0., .4); k = k * k / 1.6; c *= max(k, l - cut) / max(l, 1e-4); }
        gl_FragColor = vec4(c, 1.);
      }`, { a: { value: null }, px: { value: new THREE.Vector2() }, cut: { value: 0 } });
    this.mUp = pass(`uniform sampler2D a, b; uniform vec2 px; uniform float k;
      vec3 s(vec2 o) { return texture2D(b, vUv + o * px).rgb; }
      void main() {
        vec3 c = s(vec2(0)) * 4. + (s(vec2(-1, 0)) + s(vec2(1, 0)) + s(vec2(0, -1)) + s(vec2(0, 1))) * 2. + s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1));
        gl_FragColor = vec4(texture2D(a, vUv).rgb + c / 16. * k, 1.);
      }`, { a: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } });
    // Very bright light rolls off to white; brand colours sit below the shoulder and pass through untouched
    this.mOut = pass(`uniform sampler2D a, b; uniform float bloom, seed, fade, knee, photo, grain; uniform vec3 fadeTo; uniform vec2 size;
      // for films with real footage: the curve of film stock, cool in the shadows and warm in the lights
      vec3 stock(vec3 x) { x *= .72; vec3 c = clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.10); c *= mix(vec3(.90, 1.0, 1.10), vec3(1.05, 1.0, .93), smoothstep(.02, .55, l)); return c; }
      vec3 shoulder(vec3 x) { float k = knee; if (k > .999) return x; return mix(x, k + (1. - k) * tanh(max(x - k, 0.) / (1. - k) * .55), step(k, x)); }
      vec3 enc(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      float h(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      void main() {
        vec2 uv = ${flip ? 'vec2(vUv.x, 1. - vUv.y)' : 'vUv'};
        vec3 c = texture2D(a, uv).rgb + texture2D(b, uv).rgb * bloom;
        vec3 lens = c; if (photo > 0.) { vec2 e = (uv - .5) * vec2(min(size.x / size.y, 1.6), min(size.y / size.x, 1.6)); lens = stock(c * (1. - .42 * smoothstep(.18, 1.05, dot(e, e) * 1.5))); }
        c = enc(clamp(shoulder(mix(mix(c, lens, photo), fadeTo, fade)), 0., 1.));
        vec2 q = floor(uv * size); if (grain > 0.) { float g = h(vec3(q, seed + 5.)) + h(vec3(q, seed + 11.)) - 1.; c += g * grain * (1. - c); }
        vec3 n = vec3(h(vec3(q, seed)) - h(vec3(q, seed + 17.)), h(vec3(q, seed + 31.)) - h(vec3(q, seed + 47.)), h(vec3(q, seed + 61.)) - h(vec3(q, seed + 79.)));
        gl_FragColor = vec4(c + n / 255., 1.);
      }`, { a: { value: this.acc.texture }, b: { value: null }, bloom: { value: 0 }, seed: { value: 0 }, fade: { value: 0 }, knee: { value: .93 }, photo: { value: 0 }, grain: { value: 0 }, fadeTo: { value: new THREE.Vector3() }, size: { value: new THREE.Vector2(w, h) } });
  }

  draw(material, target) { quad.material = material; this.r.setRenderTarget(target); this.r.render(quadScene, quadCam); }

  /*
   * film.pose(t) moves the scene to time t and returns
   *   { scene, camera: { eye, look, up, fov, focus, aperture }, bloom, cut, shutter, fade }
   */
  frame(film, t, { samples = 16, fps = 60, index = 0 } = {}) {
    const { r, w, h } = this;
    const cam = this.cam ??= new THREE.PerspectiveCamera();
    r.setRenderTarget(this.acc); r.setClearColor(0, 0); r.clear(true, false, false);
    let pose;
    const step = [1, 3, 5, 7, 11, 13, 17, 19, 23].findLast(p => samples % p && p < samples) ?? 1;
    for (let i = 0; i < samples; i++) {
      const shutter = film.shutter ?? .6;
      // "even" films: moment, lens point and pixel offset each follow their own irrational step, so no two of them ever fall into a pattern
      // "sweep" films: moment and lens point run along together, so the two blurs of a long moving edge add up to one even band
      // "fair" films: lens and shutter share one set of points (points.json) that looks evenly spread from every side
      const fair = film.fair && this.points?.[samples];
      const turn = fair ? fair[i * 3 + 2] : film.even && !film.sweep ? (i + .5) * .7548776662 % 1 : (i + .5) / samples;
      pose = film.pose(Math.max(0, t + (turn - .5) * shutter / fps), i, samples);
      const c = pose.camera;
      cam.fov = c.fov; cam.aspect = w / h; cam.near = c.near ?? .1; cam.far = c.far ?? 400;
      cam.position.copy(c.eye); cam.up.copy(c.up ?? new THREE.Vector3(0, 1, 0)); cam.lookAt(c.look);
      cam.updateProjectionMatrix();
      // lens point, in an order unrelated to time so the two blurs stay independent
      const j = (i * step) % samples, rad = Math.sqrt((j + .5) / samples) * (c.aperture ?? 0), ang = j * 2.399963 + index * .7;
      let dx = Math.cos(ang) * rad, dy = Math.sin(ang) * rad; const F = c.focus ?? c.eye.distanceTo(c.look);
      const e = cam.projectionMatrix.elements;
      cam.updateMatrixWorld();
      if (c.line) {   // two points of the main line in the picture: spread the lens points evenly across it
        const a = c.line[0].clone().project(cam), b = c.line[1].clone().project(cam), o = Math.atan2((b.y - a.y) * h, (b.x - a.x) * w);
        const n = film.sweep ? ((i + .5) / samples * 2 - 1) * .88 : lensAcross(samples)[film.even ? i : j], l = film.sweep ? ((i + .5) * .6180339887 % 1 * 2 - 1) * .7 : (((i + .5) * .5698402910) % 1 * 2 - 1) * Math.sqrt(1 - n * n), R = c.aperture ?? 0;
        dx = (Math.cos(o) * l - Math.sin(o) * n) * R; dy = (Math.sin(o) * l + Math.cos(o) * n) * R;
      }
      if (fair) { const o = index * .7, x = fair[i * 3], y = fair[i * 3 + 1], R = c.aperture ?? 0; dx = (Math.cos(o) * x - Math.sin(o) * y) * R; dy = (Math.sin(o) * x + Math.cos(o) * y) * R; }
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      cam.position.addScaledVector(right, dx).addScaledVector(up, dy);
      e[8] += -dx * e[0] / F + (halton(i + 1, 2) - .5) * 2 / w;
      e[9] += -dy * e[5] / F + (halton(i + 1, 3) - .5) * 2 / h;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      cam.updateMatrixWorld();
      film.before?.(this, cam);
      r.setRenderTarget(this.shot); r.setClearColor(0, 1); r.clear();
      r.render(pose.scene, cam);
      this.mAdd.uniforms.a.value = this.shot.texture; this.mAdd.uniforms.k.value = 1 / samples;
      this.draw(this.mAdd, this.acc);
    }
    // glow
    const bloom = pose.bloom ?? 0;
    if (bloom > 0) {
      let src = this.acc;
      this.mips.forEach((m, i) => { const u = this.mDown.uniforms; u.a.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.cut.value = i ? 0 : pose.cut ?? .9; this.draw(this.mDown, m); src = m; });
      let low = this.mips.at(-1);
      for (let i = this.mips.length - 2; i >= 0; i--) { const u = this.mUp.uniforms; u.a.value = this.mips[i].texture; u.b.value = low.texture; u.px.value.set(1 / low.width, 1 / low.height); u.k.value = pose.spread ?? .85; this.draw(this.mUp, this.ups[i]); low = this.ups[i]; }
      this.mOut.uniforms.b.value = low.texture;
    } else this.mOut.uniforms.b.value = this.mips.at(-1).texture;
    const o = this.mOut.uniforms;
    o.bloom.value = bloom; o.seed.value = index % 61; o.fade.value = pose.fade ?? 0; o.knee.value = film.knee ?? .93; o.photo.value = pose.photo ?? 0; o.grain.value = pose.grain ?? 0; if (pose.fadeTo) o.fadeTo.value.copy(pose.fadeTo);
    this.draw(this.mOut, null);
  }

  pixels() {
    const g = this.r.getContext();
    this.buf ??= new Uint8Array(this.w * this.h * 4);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.readPixels(0, 0, this.w, this.h, g.RGBA, g.UNSIGNED_BYTE, this.buf);
    return this.buf;
  }
}
export { THREE };

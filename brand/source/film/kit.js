// Pieces the three films share
import { THREE, lerp, span, smooth, E, flat, surface } from './engine.js';

export const RAD = Math.PI / 180, V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

export const bounds = d => {
  const n = d.match(/-?\d*\.?\d+/g).map(Number); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
  return { x0, x1, y0, y1 };
};
export const adder = scene => (geo, mat, parent = scene, order = 0) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; parent.add(m); return m; };
export const ink = (color, o = {}) => { const m = surface({ color, ...o }); m.uniforms.uFlat.value = 1; return m; };

// The line under the logo: words fade and rise one after another. rows = which words share a line
export function tagline({ scene, type, words, color, dotColor, scale, x, y, rows, lead = 62 }) {
  const add = adder(scene), root = new THREE.Group(); scene.add(root); root.scale.setScalar(scale / 100); root.position.set(x, y, 0);
  const gap = 67, parts = []; let n = 0;
  (rows ?? [words.map((_, i) => i)]).forEach((row, r) => {
    const total = row.reduce((s, i) => s + words[i].width, 0) + gap * 2 * (row.length - 1); let cx = -total / 2;
    row.forEach((w, k) => {
      const mat = ink(color, { transparent: true, depthWrite: false }), g = new THREE.Group(); g.position.set(cx, -r * lead, 0); root.add(g);
      words[w].letters.forEach(l => l.d && add(flat(l.d, { map: (a, b) => [a, -b] }), mat, g, 8));
      parts.push({ g, mat, y: -r * lead, d: n++ * .09 }); cx += words[w].width + gap;
      if (k < row.length - 1) {
        const dm = ink(dotColor, { transparent: true, depthWrite: false }), dg = new THREE.Group(); dg.position.set(cx, -r * lead, 0); root.add(dg);
        add(new THREE.CircleGeometry(3.4, 32).translate(0, 12.6, 0).setAttribute('kind', new THREE.Float32BufferAttribute(new Array(34).fill(0), 1)), dm, dg, 8);
        parts.push({ g: dg, mat: dm, y: -r * lead, d: (n - .4) * .09, dot: true }); cx += gap;
      }
    });
  });
  return (t, at) => { for (const q of parts) { const a = at + q.d, p = E.settle(span(t, a, a + 1)); q.mat.uniforms.uAlpha.value = smooth(span(t, a, a + .6)); q.g.position.y = q.y - (q.dot ? 0 : (1 - p) * 20); q.g.visible = t > a; } };
}

// Small corner marks that travel outwards with the camera
export function cornerMarks({ scene, material, half, height, arm = .48, inset = 1.18 }) {
  const add = adder(scene), w = .01, list = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const p = [], ix = [];
    for (const [x0, y0, x1, y1] of [[0, -w, -arm * sx, w], [-w, 0, w, -arm * sy]]) { const n = p.length / 3; p.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setIndex(ix);
    list.push({ m: add(g, material, scene, 2), sx, sy });
  }
  return (cx, cy, out, show, z = 0) => { for (const { m, sx, sy } of list) { m.visible = show; m.position.set(cx + sx * lerp(half * .34, half - inset, out), cy + sy * lerp(height * .24, height / 2 - inset, out), z); } };
}

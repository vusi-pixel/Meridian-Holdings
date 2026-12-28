// The 3D stage behind Straton's page (React Three Fiber): the strata of the opening, the F-35 that comes apart, Straton Core and the climb
// back. One picture fills the screen and stays put while the page scrolls over it. It draws nothing by itself: index.js calls frame() once
// per screen refresh, right after the scroll has moved, so words and picture never drift apart. While films fill the screen, it rests.
import { Suspense, useMemo, useRef } from 'react';
import { createRoot, extend, useFrame, useThree } from '@react-three/fiber';
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Points, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector3,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { COMPANY_LOGOS } from '../company-logos.js';
import { store, clamp, span, soft, mix, climb } from './store.js';
import { CORE } from './shots.js';
import { backdrop, CLIMB, PLACES, setPlace } from './world.js';
import { Apart, fetchApart, look } from './apart.jsx';
import { machines, fetchMachine, sheet } from './blueprint.js';

extend({ DirectionalLight, Group, Mesh, Points, LineSegments });
export { fetchApart, fetchMachine };
const v = new Vector3(), RAD = Math.PI / 180, GOLD = '#c5a059', LAYER = 30;   // LAYER: from one layer to the next, in the climb
const at = c => store.chapter === c;

// ---------- the camera ----------
function Eye() {
  const held = useRef([0, 0]);
  useFrame(({ camera, clock }, dt) => {
    const [mx, my] = held.current = held.current.map((h, i) => h + (store.mouse[i] - h) * Math.min(1, dt * 2.6)), t = clock.elapsedTime;
    camera.up.set(0, 1, 0); let fov = 30, sx = 0;
    if (at('apart')) { look(camera, store.q.apart, mx, my); camera.updateMatrixWorld(); return; }
    if (store.chapter in store.q) { machines[store.chapter]?.look(camera, store.q[store.chapter], mx, my); camera.updateMatrixWorld(); return; }
    if (at('open')) { camera.position.set(mx * .8, my * .5, 0); camera.lookAt(mx * 1.5, 1.2 + my, -60); }
    else if (at('close')) { const y = climb(); camera.position.set(mx * 2, y - 2, store.upright ? 78 : 46); camera.lookAt(mx * 3, y + 1.5, 0); fov = 36; }
    else {
      const [az, el, far, x, y, z, side] = CORE(store.core), a = (az + mx * 2.6 + Math.sin(t * .23) * .7) * RAD, e = clamp(el - my * 1.8 + Math.sin(t * .31) * .4, -80, 84) * RAD, d = far * (store.upright ? 1.45 : 1);
      camera.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e), z + d * Math.cos(e) * Math.sin(a)); camera.lookAt(x, y, z); fov = 34; sx = store.upright ? 0 : side;
    }
    camera.fov = fov; camera.setViewOffset(store.w, store.h, -sx * store.w, store.upright && at('core') ? .17 * store.h : 0, store.w, store.h); camera.updateMatrixWorld();
  }, -2);
  return null;
}

// Where the notes point, in pixels of the screen
function Pointers() {
  useFrame(({ camera }) => {
    const machine = machines[store.chapter]; if (machine) { machine.point(camera, store.notes[machine.id] ??= {}); return; }
    if (!at('apart') || !store.anchors.apart) return; const to = store.notes.apart ??= [];
    store.anchors.apart.forEach((a, i) => { const p = to[i] ??= {}; v.copy(a).project(camera); p.x = (v.x + 1) / 2 * store.w; p.y = (1 - v.y) / 2 * store.h; p.ok = v.z < 1; });
  });
  return null;
}

// ---------- the backdrop ----------
function World() {
  const { geometry, material } = useMemo(backdrop, []), last = useRef(''), mesh = useRef();
  useFrame(({ camera, clock }) => {
    const u = material.uniforms, id = store.chapter; if (id in store.q) { last.current = id; mesh.current.visible = false; return; }
    u.uInv.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse); u.uEye.value.copy(camera.position); u.uTime.value = clock.elapsedTime;
    if (id === 'close') { const h = clamp((climb() + 4) / (LAYER * 4 + 6)) * 3.999, i = Math.floor(h); setPlace(u, CLIMB[i], CLIMB[i + 1], h - i); u.uWater.value = 1 - soft(h, .45, .75); last.current = id; }
    else if (last.current !== id) { last.current = id; setPlace(u, PLACES[id]); u.uWater.value = 0; }
    u.uAlpha.value = id === 'open' ? soft(store.hero, .12, .42) : 1; mesh.current.visible = u.uAlpha.value > 0;   // over the opening film there is nothing of it to draw
  }, -1);
  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} renderOrder={-1000} />;
}

// ---------- the machines that turn into drawings and come apart (blueprint.js) ----------
function Machines() {
  const paper = useMemo(sheet, []), known = useMemo(() => new Set(), []);
  useFrame(({ scene, gl }) => {
    for (const [id, m] of Object.entries(machines)) if (!known.has(id)) { known.add(id); m.root.name = id; m.root.visible = false; scene.add(m.root); }
    const on = machines[store.chapter]; for (const m of Object.values(machines)) m.root.visible = m === on; if (!(paper.visible = !!on)) return;
    on.frame(store.q[on.id]); const u = paper.material.uniforms; u.uSize.value.set(store.w, store.h); u.uAt.value.set(...on.view.at); u.uZoom.value = on.view.zoom; u.uRatio.value = gl.getPixelRatio();
  });
  return <primitive object={paper} />;
}

// ---------- the opening: loose strata that settle into five lines, one for each layer ----------
function Strata() {
  const { geometry, material } = useMemo(() => {
    const p = [], N = 90;
    for (let l = 0; l < 5; l++) for (let k = 0; k < 13; k++) { const s = Math.random(); for (let i = 0; i < N; i++) for (const j of [i, i + 1]) p.push(j / N * 2 - 1, l, k / 12, s); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(new Float32Array(p.length / 4 * 3), 3)); g.setAttribute('aLine', new Float32BufferAttribute(p, 4));
    return { geometry: g, material: new ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending,
      uniforms: { uRow: { value: store.rows }, uEnds: { value: [-1, 1] }, uTime: { value: 0 }, uShow: { value: 0 }, uJoin: { value: 0 } },
      vertexShader: `attribute vec4 aLine; uniform float uRow[5], uEnds[2], uTime, uJoin; varying float vJoin, vX, vSeed;
        void main() { float l = aLine.y, k = aLine.z, s = aLine.w, x = aLine.x, j = smoothstep(l * .09, l * .09 + .62, uJoin);
          float wave = sin(x * 2.1 + l * 1.3 + uTime * .16) * .11 + sin(x * 4.7 - uTime * .21 + k * 4.) * .045 + sin(x * 1.1 + s * 5. - uTime * .1) * .05;
          float y = mix((2. - l) * .40 + (k - .5) * .46 + wave, uRow[int(l + .5)], j);
          vJoin = j; vX = x; vSeed = s; gl_Position = vec4(mix(x, mix(uEnds[0], uEnds[1], x * .5 + .5), j), y, 0., 1.); }`,
      fragmentShader: `uniform float uShow, uTime; varying float vJoin, vX, vSeed;
        void main() { float run = exp(-pow((fract(vX * .25 - uTime * (.03 + vSeed * .04) + vSeed) - .5) * 9., 2.));
          gl_FragColor = vec4(mix(vec3(.46, .53, .62), vec3(.77, .63, .35), vJoin), uShow * mix(.075 + run * .30, .085, vJoin)); }`,
    }) };
  }, []);
  const mesh = useRef();
  useFrame(({ clock }) => {
    const show = at('open') ? soft(store.hero, .34, .62) * (1 - soft(store.idea, 244, 262)) : 0, u = material.uniforms;
    if (!(mesh.current.visible = show > .002)) return;
    u.uShow.value = show; u.uJoin.value = span(store.idea, 184, 236); u.uTime.value = clock.elapsedTime; u.uRow.value = store.rows; u.uEnds.value = [store.rowL, store.rowR];
  });
  return <lineSegments ref={mesh} geometry={geometry} material={material} frustumCulled={false} />;
}

// ---------- the climb ----------
// The five layers as lines of light, one under each machine that the climb passes
function Floors() {
  const lines = useRef(), geometry = useMemo(() => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([0, 1, 2, 3, 4].flatMap(i => [0, .22, .5].flatMap((d, k) => [-90, 90].flatMap(x => [x, i * LAYER - 13.6 - d * 2.4, -16 - k * 5]))), 3)); return g; }, []);
  const material = useMemo(() => new LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), []);
  useFrame(() => { const show = at('close') ? soft(store.close, 24, 70) * (1 - soft(store.close, 206, 236)) : 0; lines.current.visible = show > .01; material.opacity = show * .5; });
  return <lineSegments ref={lines} geometry={geometry} material={material} />;
}

// Specks that drift past during the climb. They wrap round the camera, so there is no end to them
function Specks() {
  const pts = useRef();
  const [geometry, material] = useMemo(() => {
    const p = [], s = [], N = 420; for (let i = 0; i < N; i++) { p.push(Math.random() * 60, Math.random() * 60, Math.random() * 60); s.push(Math.random()); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aSeed', new Float32BufferAttribute(s, 1));
    return [g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uEye: { value: new Vector3() }, uTime: { value: 0 }, uShow: { value: 0 }, uSize: { value: 1 } },
      vertexShader: `attribute float aSeed; uniform vec3 uEye; uniform float uTime, uSize; varying float vA; void main() { vec3 p = position + vec3(-uTime * (.5 + aSeed), -uTime * (.12 + aSeed * .2), sin(uTime * .3 + aSeed * 9.)); p = mod(p - uEye + 30., 60.) - 30. + uEye;
        vec4 e = viewMatrix * vec4(p, 1.); float d = -e.z; vA = (.18 + aSeed * .5) * smoothstep(1.5, 6., d) * smoothstep(32., 16., d); gl_Position = projectionMatrix * e; gl_PointSize = clamp(uSize * (1.2 + aSeed * 1.6) * 14. / d, 1., 7.); }`,
      fragmentShader: 'uniform float uShow; varying float vA; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(.72, .84, .86, vA * uShow * smoothstep(.5, .1, r)); }' })];
  }, []);
  useFrame(({ clock, camera, gl }) => {
    const show = at('close') ? .9 * (1 - soft(store.close, 200, 250)) : 0, u = material.uniforms; if (!(pts.current.visible = show > .01)) return;
    u.uShow.value = show; u.uEye.value.copy(camera.position); u.uTime.value = clock.elapsedTime; u.uSize.value = gl.getPixelRatio() * 1.7;
  });
  return <points ref={pts} geometry={geometry} material={material} frustumCulled={false} renderOrder={9} />;
}

// ---------- Straton Core: everything seen becomes one line; the line opens into futures; three are left; one turns gold ----------
const KEEP = [[.52, .3, .4, .62], [.05, .7, .2, .45], [-.44, .5, .7, .35]];   // the three that stay
const future = (k, [a, b, c, d]) => { const e = k ** 1.35; return new Vector3(k * 10.4, a * 5.6 * e + Math.sin(k * (4 + c * 5) + b * 30) * .42 * e, (d * 2 - 1) * 3.6 * e); };
function Futures() {
  const lines = useRef(), kept = useRef();
  const [geometry, material, tubes] = useMemo(() => {
    const s = [], N = 56, all = 420;
    for (let i = 0; i < all; i++) { const seed = [Math.random() * 2 - 1, Math.random(), Math.random(), Math.random()], rank = Math.random(); for (let j = 0; j < N; j++) for (const k of [j, j + 1]) s.push(k / N * 2 - 1, rank, ...seed); }
    const g = new BufferGeometry(), t = [], a = [], r = []; for (let i = 0; i < s.length; i += 6) { t.push(s[i]); r.push(s[i + 1]); a.push(s[i + 2], s[i + 3], s[i + 4], s[i + 5]); }
    g.setAttribute('position', new Float32BufferAttribute(new Float32Array(t.length * 3), 3)); g.setAttribute('aT', new Float32BufferAttribute(t, 1)); g.setAttribute('aRank', new Float32BufferAttribute(r, 1)); g.setAttribute('aSeed', new Float32BufferAttribute(a, 4));
    const m = new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, uniforms: { uTime: { value: 0 }, uIn: { value: 0 }, uGrow: { value: 0 }, uPrune: { value: 0 }, uShow: { value: 1 } },
      vertexShader: `attribute float aT, aRank; attribute vec4 aSeed; uniform float uTime, uIn, uGrow, uPrune, uShow; varying vec4 vC;
        void main() { vec3 p; float a = 0., run;
          if (aT < 0.) { float k = -aT, e = k * k * (3. - 2. * k); p = vec3(-k * 13., aSeed.x * 6.6 * e + sin(k * 8. + aSeed.y * 20. + uTime * .35) * .34 * e, (aSeed.y * 2. - 1.) * 6. * e);
            run = exp(-pow((fract(aT * .9 - uTime * (.12 + aSeed.z * .16) + aSeed.w) - .5) * 11., 2.)); a = smoothstep(1. - uIn, 1.12 - uIn, 1. - k * .9 + aRank * .1) * (.13 + run * .75) * (1. - uPrune * .75) * mix(1., .20, smoothstep(.34, .0, k)); vC = vec4(mix(vec3(.45, .55, .68), vec3(.95, .82, .55), run * .8), 1.);
          } else { float k = aT, e = pow(k, 1.35); p = vec3(k * 10.4, aSeed.x * 5.6 * e + sin(k * (4. + aSeed.z * 5.) + aSeed.y * 30. + uTime * .18) * .42 * e, (aSeed.w * 2. - 1.) * 3.6 * e);
            float cut = smoothstep(aRank * .72, aRank * .72 + .28, uPrune); run = exp(-pow((fract(k * .8 - uTime * (.10 + aSeed.z * .14) + aSeed.w) - .5) * 10., 2.));
            p.y -= cut * cut * (1.5 + aSeed.y * 5.) * k; a = smoothstep(k, k + .06, uGrow * 1.06) * (.16 + run * .5) * mix(.3, 1., smoothstep(.0, .3, k)) * (1. - cut); vC = vec4(mix(vec3(.50, .60, .72), vec3(.55, .22, .16), cut * .8), 1.); }
          vC.a = a * uShow; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: 'varying vec4 vC; void main() { gl_FragColor = vC; }' });
    const tube = KEEP.map((s, i) => [new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 40 }, (_, j) => future(j / 39, s))), 120, .028, 6), new MeshBasicMaterial({ color: '#f4f5f7', transparent: true, opacity: 0 }), i]);
    return [g, m, tube];
  }, []);
  const white = useMemo(() => new Color('#e9edf3'), []), gold = useMemo(() => new Color('#e2bd76'), []);
  useFrame(({ clock }) => {
    const c = store.core, on = at('core'); lines.current.visible = kept.current.visible = on; if (!on) return;
    const u = material.uniforms, pick = soft(c, 396, 418), end = soft(c, 426, 448);
    u.uTime.value = clock.elapsedTime; u.uIn.value = soft(c, 30, 170); u.uGrow.value = soft(c, 232, 286); u.uPrune.value = span(c, 312, 366); u.uShow.value = 1 - soft(c, 400, 440);
    tubes.forEach(([g, m, i]) => { g.setDrawRange(0, Math.floor(g.index.count * soft(c, 236, 290) / 36) * 36); m.opacity = soft(c, 300, 340) * (i === 1 ? 1 - end : 1 - pick) * .95; m.color.lerpColors(white, gold, i === 1 ? pick : 0); });
  });
  return <><lineSegments ref={lines} geometry={geometry} material={material} frustumCulled={false} /><group ref={kept}>{tubes.map(([g, m, i]) => <mesh key={i} geometry={g} material={m} />)}</group></>;
}
// The chosen line thickens into the gold bar of the mark, and the two white strokes close round it
function Mark() {
  const g = useRef(), parts = useRef([]);
  const shapes = useMemo(() => {
    const cut = d => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => p.toShapes(true));
    const [[, ink], [, bar]] = COMPANY_LOGOS.straton.mark, solid = s => new ExtrudeGeometry(s, { depth: 74, bevelEnabled: true, bevelSize: 5, bevelThickness: 5, bevelSegments: 2 }).translate(-340, -380, -37).scale(.0068, -.0068, .0068);
    const satin = new MeshStandardMaterial({ color: '#e6e9ee', roughness: .36, metalness: .35, envMapIntensity: 1.15, side: DoubleSide, transparent: true }), brass = new ShaderMaterial({ transparent: true, side: DoubleSide, uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 } },   // the logo's own gold, with a slow light across it
      vertexShader: 'varying vec3 vN, vP; void main() { vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uAlpha, uTime; varying vec3 vN, vP;
        void main() { vec3 n = normalize(vN); float s = saturate(dot(n, normalize(vec3(-.25, .5, .8)))), run = (vP.x * .8 + vP.y * .55) - (fract(uTime * .11) * 9. - 4.5);
          gl_FragColor = vec4(mix(vec3(.30, .225, .10), vec3(.80, .645, .355), smoothstep(.25, .82, s)) * (1. + vP.x * .035) + vec3(.20, .17, .11) * exp(-run * run * 1.6) * s, uAlpha); }` });
    return [...cut(ink).map(s => [solid(s), satin.clone()]), ...cut(bar).map(s => [solid(s), brass])];
  }, []);
  useFrame(({ clock }) => {
    const c = store.core, on = at('core') && c > 420; if (!(g.current.visible = on)) return;
    g.current.position.set(13, 0, 0); g.current.rotation.y = Math.PI / 2 * 0 + Math.sin(clock.elapsedTime * .3) * .10 + store.mouse[0] * .08;
    const bar = soft(c, 424, 446);
    parts.current.forEach((p, i) => {
      if (!p) return; const last = i === shapes.length - 1, k = soft(c, 440 + i * 5, 466 + i * 5), dir = i ? -1 : 1;
      if (last) { p.scale.set(mix(2.6, 1, bar), mix(.03, 1, soft(c, 434, 456)), mix(.04, 1, bar)); p.material.uniforms.uAlpha.value = bar; p.material.uniforms.uTime.value = clock.elapsedTime; } else { p.position.set(dir * (1 - k) * 5, dir * (1 - k) * 2.2, 0); p.material.opacity = k; }
    });
  });
  return <group ref={g}>{shapes.map(([s, m], i) => <mesh key={i} ref={e => { parts.current[i] = e; }} geometry={s} material={m} />)}</group>;
}

// What the mark reflects: a black room with long soft lights
function studio(renderer) {
  const room = new Scene(), pm = new PMREMGenerator(renderer);
  room.add(new Mesh(new SphereGeometry(50, 32, 16), new MeshBasicMaterial({ color: new Color(.010, .013, .018), side: BackSide })));
  const lamp = (x, y, z, w, h, power, tint) => {
    const m = new Mesh(new BoxGeometry(w, h, .1), new MeshBasicMaterial({ color: new Color(...tint).multiplyScalar(power), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  lamp(2, 16, 5, 26, 6, 8, [.95, .98, 1]);        // a long light overhead
  lamp(-18, 5, -10, 6, 16, 9, [1, .87, .70]);       // low sun behind on the left
  lamp(17, 3, -12, 4, 14, 8, [.70, .85, 1]);        // cold sky behind on the right
  lamp(4, 3, 22, 22, 4, 2.6, [.86, .93, 1]);        // a thin one in front, for a line of light along the side
  lamp(0, -16, 0, 30, 30, .34, [.42, .60, .8]);     // what comes back from below
  const map = pm.fromScene(room, .015, .1, 100).texture; pm.dispose();
  room.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return map;
}


// One light, over the camera's left shoulder
function Key() {
  const light = useRef();
  useFrame(({ camera }) => { const l = light.current; l.position.set(-.75, .85, .75).applyQuaternion(camera.quaternion).multiplyScalar(50).add(camera.position); l.target.position.copy(camera.position); l.target.updateMatrixWorld(); }, -1);
  return <directionalLight ref={light} color="#eef3ff" intensity={1.7} />;
}

// A graphics driver does its preparations for a new thing the first time it is drawn, and the picture halts meanwhile. So whatever arrives
// is left out until its shaders are ready, and is then drawn once, one thing per frame, inside a single pixel that the real picture covers at once.
// The machines wait for a moment in which the page stands still, or until their own scene has begun
function Warm() {
  const { gl, scene, camera } = useThree(), known = useMemo(() => new WeakSet(), []), waiting = useMemo(() => new Set(), []), queue = useMemo(() => [], []);
  useMemo(() => { scene.onBeforeRender = () => waiting.forEach(o => { o.visible = false; }); }, [scene, waiting]);
  const showAll = (root, work) => { const was = []; root.traverse(o => { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); work(); was.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; }); };
  useFrame(() => {
    const fresh = scene.children.filter(o => !o.isLight && !known.has(o)); store.busy = fresh.length > 0 || waiting.size > 0;
    if (fresh.length) { fresh.forEach(o => { known.add(o); waiting.add(o); }); showAll(scene, () => gl.compileAsync(scene, camera).catch(() => {}).then(() => queue.push(...fresh))); }
    const i = store.hold ? -1 : queue.findIndex(o => !o.name || store.now(o.name)); if (i < 0) return; const [next] = queue.splice(i, 1); waiting.delete(next);
    const others = scene.children.filter(o => o !== next && !o.isLight), was = others.map(o => o.visible); others.forEach(o => { o.visible = false; });
    gl.setScissor(0, 0, 1, 1); gl.setScissorTest(true); showAll(next, () => gl.render(scene, camera)); gl.setScissorTest(false);
    others.forEach((o, i) => { o.visible = was[i]; }); if (next.name) store.ready[next.name] = true;
  }, -3);
  return null;
}

const Everything = () => <>
  <Eye /><Key /><World /><Strata /><Futures /><Mark /><Floors /><Specks /><Warm />
  <Machines /><Suspense fallback={null}><Apart /></Suspense><Pointers />
</>;

/** Starts the stage in `box`. Returns { frame(time) }. Throws when the browser cannot draw in 3D. */
export async function openStage(box) {
  const canvas = document.createElement('canvas'); if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })) throw new Error('no WebGL');
  box.append(canvas);
  const best = Math.min(devicePixelRatio, store.small ? 1.6 : 1.3); let sharp = best;
  const camera = new PerspectiveCamera(30, 1, .1, 700), scene = new Scene(), root = createRoot(canvas), size = () => ({ width: store.w, height: store.h, top: 0, left: 0 });
  await root.configure({ frameloop: 'never', dpr: best, camera, scene, size: size(), gl: { canvas, alpha: true, antialias: true, powerPreference: 'high-performance' },
    onCreated: ({ gl, scene }) => { gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.outputColorSpace = SRGBColorSpace; gl.setClearColor(0, 0); gl.debug.checkShaderErrors = import.meta.env.DEV; scene.environment = studio(gl); } });
  // A slower graphics chip gets a softer picture rather than a stuttering one. If fewer pixels bring nothing, the browser itself holds
  // the pace (battery savers do, at 30 a second), so the sharp picture comes back. When the pace picks up later, it is judged afresh
  let sum = 0, n = 0, runs = 0, before = 0, settled = 0;
  const pace = (dt, state) => {
    if (dt > .09) return; sum += dt; if (++n < 50) return;
    const mean = sum / n; sum = n = 0;
    if (settled) { if (mean < settled * .8) settled = runs = 0; return; }
    if (before) { const helped = mean < before * .92; sharp = !helped ? best : mean > .0235 ? .75 : sharp; before = 0; settled = mean; state.setDpr(sharp); return; }
    runs = mean > .0235 ? runs + 1 : 0; if (runs === 2) { before = mean; sharp = Math.max(.75, best * .68); state.setDpr(sharp); }
  };
  const app = root.render(<Everything />); let last = 0, fade = 1, w = store.w, h = store.h;
  return {
    get sharp() { return sharp; }, state: () => app.getState(),
    frame(time) {
      const state = app.getState(); if (!state.gl) return;
      const dt = Math.min(.1, time - last); last = time;
      if (w !== store.w || h !== store.h) { w = store.w; h = store.h; state.setSize(w, h, 0, 0); }
      // between two scenes the picture dips to the page's own dark, then comes up again
      if (store.want !== store.chapter) { fade = Math.max(0, fade - dt / .16); if (fade === 0) store.chapter = store.want; } else fade = Math.min(1, fade + dt / .5);
      box.style.opacity = (fade * fade * (3 - 2 * fade)).toFixed(3);
      state.advance(time, true);
      pace(dt, state);
    },
  };
}

// The companies together (site/together.js): a globe split by a meridian, the line the group is named after. This company's world is on one
// half; as you scroll, the line of the next company comes round from the far side and brings that company's world with it. Then light sets out
// along two lines, one way for what is given and the other way for what comes back. At the end all six share the globe.
// On Home the globe begins with one company and gains one at each step. Scrolling back runs everything in reverse.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_TINTS } from './company-logos.js';

gsap.registerPlugin(ScrollTrigger);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const WIDE = '(min-width: 64rem) and (min-height: 34rem) and (min-aspect-ratio: 1/1)';

let done = false, smooth = null;
export function setUpTogether(lenis) {
  smooth = lenis ?? smooth;
  if (done || !window.WebGL2RenderingContext) return;
  done = true;
  all('[data-together]').forEach(setUp);
}

// ---------- the globe's geometry ----------
// It leans to the right like the Earth, with its pole a little towards us. Longitude 0 faces us; angles are in radians
const rad = Math.PI / 180, LEAN = 16 * rad, NOD = 14 * rad;
const JOIN = -12 * rad;                      // where two companies meet (the still globes in together.css draw the same curve)
const GIVE = 26 * rad, GET = 0;              // the latitudes along which light goes over, and comes back
const FAR = Math.PI, NEAR = 100 * rad;       // the far side; just out of sight
const BOX = 1.24;                            // the canvas is this much wider than the globe, for the glow (also in together.css)
const lean = (x, y) => [x * Math.cos(LEAN) + y * Math.sin(LEAN), y * Math.cos(LEAN) - x * Math.sin(LEAN)];
const place = (lon, lat) => lean(Math.sin(lon) * Math.cos(lat), Math.sin(lat) * Math.cos(NOD) - Math.cos(lon) * Math.cos(lat) * Math.sin(NOD));
const rim = (lat, side) => { const y = Math.sin(lat), z = -y * Math.tan(NOD); return lean(side * Math.sqrt(1 - y * y - z * z), y * Math.cos(NOD) - z * Math.sin(NOD)); };   // where a latitude meets the edge of the globe
const swell = v => Math.sign(v) * (Math.abs(v) * .2 + Math.asin(Math.min(1, Math.abs(v))) * .8 * 2 / Math.PI);   // a flat picture laid over a ball

// The five lines between six worlds, for every step. A line that is not needed waits on the far side
const even = (i, n) => Math.asin(-1 + 2 * i / n), five = [1, 2, 3, 4, 5];
const COMPANY = k => five.map(i => (k === 6 ? even(i, 6) : i <= k ? JOIN : FAR));
const GROUP = k => five.map(i => (i < Math.max(1, k) ? even(i, Math.max(1, k)) : FAR));
const ease = gsap.parseEase('power2.inOut');
const travel = (from, to, s) => (from === to ? to : from > NEAR ? (s < .08 ? from + (NEAR - from) * s / .08 : NEAR + (to - NEAR) * ease((s - .08) / .92)) : from + (to - from) * ease(s));

// How each picture sits on the globe: the part that matters most (0 to 1 across), and how much to brighten it
const LOOK = { novaxis: [.36, 1.25], vxcapital: [.7, .92], neon: [.55, 1.2], vantage: [.45, 1.06], terra: [.68, 1.14], straton: [.5, 1.08] };
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mix = (a, b, s) => a.map((v, i) => v + (b[i] - v) * s);

const VERTEX = `#version 300 es
out vec2 p;
void main() { vec2 v = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)) * 2. - 1.; p = v * ${BOX.toFixed(2)}; gl_Position = vec4(v, 0., 1.); }`;
const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 p; out vec4 o;
uniform sampler2DArray pics;
uniform vec3 view[6];        // where in its picture each world looks, and how close
uniform vec4 tint[6];        // its colour, and how much to brighten the picture
uniform float seen[6], edge[5], line[5];
uniform mat3 spin;           // from the screen to the globe
uniform vec3 rimL, rimR, giveC, getC;
uniform vec4 flow;           // how strong the light is on each line, and how far it has come
uniform vec4 node;           // where the two lines cross the meridian between two companies
uniform float turn, unit, px, lit;
float hair(float d, float w) { return smoothstep(w + .75, max(0., w - .45), d); }
void main() {
  float r = length(p), a = smoothstep(1. + px, 1. - px, r);
  vec3 n = vec3(p, sqrt(max(1. - r * r, 1e-4))), g = spin * n;
  vec2 q = p * (r > 1e-3 ? .2 + .50930 * asin(min(r, 1.)) / r : .70930), qx = dFdx(q), qy = dFdy(q);
  vec3 gx = dFdx(g), gy = dFdy(g);
  float c2 = max(g.x * g.x + g.z * g.z, 1e-4);
  float wLon = max(length(vec2(g.z * gx.x - g.x * gx.z, g.z * gy.x - g.x * gy.z)) / c2, 1e-5) * unit, wLat = max(length(vec2(gx.y, gy.y)) / sqrt(c2), 1e-5) * unit;   // the angle one CSS pixel covers here
  vec3 col = vec3(0.), edgeLight = mix(rimL, rimR, smoothstep(-.55, .55, p.x));
  if (a > 0.) {
    float lon = atan(g.x, g.z), lat = asin(clamp(g.y, -1., 1.));
    int i = 0; for (int k = 0; k < 5; k++) if (lon > edge[k]) i = k + 1;
    vec2 s = vec2(view[i].z, -view[i].z);
    vec3 pic = textureGrad(pics, vec3(q * s + view[i].xy, float(i)), qx * s, qy * s).rgb * tint[i].a;
    col = mix(tint[i].rgb * .1, pic, seen[i]);
    // light from the upper left, night towards the lower right, and the glass over it
    float d = dot(n, normalize(vec3(-.5, .62, .6)));
    col *= mix(.3, 1.1, smoothstep(-.5, .85, d)) * (1. - .55 * pow(r, 8.));
    col += edgeLight * pow(r, 11.) * (.12 + .6 * smoothstep(-.1, .9, d));
    col += .085 * pow(max(dot(n, normalize(vec3(-.5, .62, 1.6))), 0.), 40.);
    // a fine net of meridians and parallels, 15 degrees apart
    const float every = .2617994;
    float m = abs(fract((lon + turn) / every + .5) - .5) * every / wLon, l = abs(fract(lat / every + .5) - .5) * every / wLat;
    col += .12 * max(hair(m, .5) * smoothstep(.5, .12, wLon / every * 4.), hair(l, .5)) * smoothstep(-.5, .5, d);
    // what is given goes over along one parallel; what comes back returns along another
    float g1 = abs(lat - ${GIVE.toFixed(4)}) / wLat, b1 = flow.z - lon, t1 = b1 > 0. ? exp(-b1 * 2.1) : exp(b1 * 45.);
    float g2 = abs(lat - ${GET.toFixed(4)}) / wLat, b2 = lon - flow.w, t2 = b2 > 0. ? exp(-b2 * 2.1) : exp(b2 * 45.);
    col += giveC * flow.x * (hair(g1, .5) * .4 + t1 * (hair(g1, 1.1) + .6 * exp(-g1 / 5.)));
    col += getC * flow.y * (hair(g2, .5) * .4 + t2 * (hair(g2, 1.1) + .6 * exp(-g2 / 5.)));
    // the meridian between two companies, in the blue of the group
    float core = 0., glow = 0.;
    for (int k = 0; k < 5; k++) { float e = abs(lon - edge[k]) / wLon; core = max(core, line[k] * hair(e, .85)); glow = max(glow, line[k] * exp(-e / 9.)); }
    col = mix(col, vec3(1.), core) + vec3(.40, .55, 1.) * glow * .6;
    float n1 = length(p - node.xy) / px / unit, n2 = length(p - node.zw) / px / unit;
    col = mix(col, vec3(1.), max(flow.x * max(hair(n1, 3.2), .55 * hair(abs(n1 - 9.), .5)), flow.y * max(hair(n2, 3.2), .55 * hair(abs(n2 - 9.), .5))));
  }
  float out1 = max(r - 1., 0.);
  vec3 air = edgeLight * (.32 * exp(-out1 * 17.) + .09 * exp(-out1 * 5.)) * smoothstep(${BOX.toFixed(2)}, 1.02, r) * (1. - a);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  o = vec4(col * a + air + grain / 255. * step(r, 1.2), a) * lit;
}`;

function openGlobe(canvas, worlds) {
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!gl) return null;
  const at = {}, faster = gl.getExtension('KHR_parallel_shader_compile'), small = Math.min(innerWidth, innerHeight) < 600;
  const size = small ? 640 : 1024, pictures = [], waiting = [], seen = worlds.map(() => 0), looks = worlds.map(w => LOOK[w]), tints = worlds.map(w => rgb(COMPANY_TINTS[w]));
  let program, ready = false, lost = false, lit = 0, last = 0;

  const start = () => {
    ready = false; lost = false;
    const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); };
    program = gl.createProgram(); shader(gl.VERTEX_SHADER, VERTEX); shader(gl.FRAGMENT_SHADER, FRAGMENT); gl.linkProgram(program);
    waiting.length = 0; pictures.forEach((p, i) => p && waiting.push(i));
  };
  // Asking for the finished program too early would hold the page still, so it is only asked for once it is done
  const finish = () => {
    if (faster && !gl.getProgramParameter(program, faster.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn('The globe could not be drawn:', gl.getProgramInfoLog(program)); lost = true; return false; }
    gl.useProgram(program);
    for (let i = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i--;) { const { name } = gl.getActiveUniform(program, i); at[name.replace('[0]', '')] = gl.getUniformLocation(program, name); }
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size, worlds.length);
    const set = (k, v) => gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
    set(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); set(gl.TEXTURE_MAG_FILTER, gl.LINEAR); set(gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); set(gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    const c = Math.cos(LEAN), s = Math.sin(LEAN), cn = Math.cos(NOD), sn = Math.sin(NOD);
    gl.uniformMatrix3fv(at.spin, false, [c, s * cn, -s * sn, -s, c * cn, -c * sn, 0, sn, cn]);
    gl.uniform4fv(at.tint, tints.flatMap((t, i) => [...t, looks[i][1]]));
    return ready = true;
  };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; lost = true; });
  canvas.addEventListener('webglcontextrestored', start);
  start();

  const fit = () => {
    const box = canvas.clientWidth, w = Math.round(Math.min(1400, box * Math.min(devicePixelRatio || 1, 2)));
    if (w && canvas.width !== w) canvas.width = canvas.height = w;
    fit.unit = w / box; fit.px = 2 * BOX / w;
  };
  new ResizeObserver(fit).observe(canvas); fit();

  return {
    async load() {
      await Promise.all(worlds.map(async (w, i) => {
        const res = await fetch(`/media/together/${w}${small ? '-s' : ''}.webp`); if (!res.ok) return;
        pictures[i] = await createImageBitmap(await res.blob()); waiting.push(i);
      }));
    },
    draw({ edges, lines, flows, rims, gives, focus, drift }, time) {
      if (lost || (!ready && !finish()) || !canvas.width) return;
      if (waiting.length) { const i = waiting.shift(); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, pictures[i]); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); seen[i] = Math.max(seen[i], .001); }   // one picture a frame
      const step = clamp((time - last) * 2.2); last = time;
      seen.forEach((v, i) => { if (v) seen[i] = Math.min(1, v + step); }); if (seen[0]) lit = Math.min(1, lit + step * .8);
      const views = [];
      for (let i = 0; i < 6; i++) {
        const a = i ? Math.sin(clamp(edges[i - 1], -Math.PI / 2, Math.PI / 2)) : -1, b = i < 5 ? Math.sin(clamp(edges[i], -Math.PI / 2, Math.PI / 2)) : 1;
        const m = (a + b) / 2, near = .5 / focus[i], half = (swell(b) - swell(a)) / 2 * near, u = clamp(looks[i][0], half, 1 - half), [x] = lean(m, 0);
        views.push(u - swell(x) * near + drift, .5, near);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3fv(at.view, views); gl.uniform1fv(at.seen, seen); gl.uniform1fv(at.edge, edges); gl.uniform1fv(at.line, lines);
      gl.uniform3fv(at.rimL, tints[rims[0]]); gl.uniform3fv(at.rimR, mix(tints[rims[1]], tints[rims[2]], rims[3]));
      gl.uniform3fv(at.giveC, tints[gives[0]]); gl.uniform3fv(at.getC, tints[gives[1]]);
      gl.uniform4fv(at.flow, flows.light); gl.uniform4fv(at.node, flows.nodes);
      gl.uniform1f(at.turn, flows.turn); gl.uniform1f(at.unit, fit.unit); gl.uniform1f(at.px, fit.px); gl.uniform1f(at.lit, lit);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// ---------- one section ----------
function setUp(section) {
  const canvas = one('[data-tg-globe]', section), worlds = section.dataset.worlds.split(' '), group = section.dataset.together === 'group', steps = group ? GROUP : COMPANY;
  const hold = one('.tg-hold', section), ball = one('.tg-globe', section), head = one('.tg-head', section), end = one('.tg-end', section), pairs = all('.tg-pair', section), index = one('.tg-index', section), links = all('a', index);
  const state = { t: group ? 1 : 0, flow: 0 };   // t: which step, and how far on the way to the next one
  let globe = null, visible = false, jump = () => 0, read = null, current = -1;
  section.classList.add('tg-live');

  // The globe is opened well before it is needed. If the browser refuses, the section goes back to being read top to bottom
  const opening = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    opening.disconnect(); globe = openGlobe(canvas, worlds);
    if (globe) globe.load().catch(() => {});
    else { media.revert(); section.classList.remove('tg-live'); ScrollTrigger.refresh(); }
  }, { rootMargin: '160% 0px' });
  opening.observe(section);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(section);

  const mouse = { x: 0, to: 0 };
  if (matchMedia('(pointer: fine)').matches) section.addEventListener('pointermove', e => { mouse.to = e.clientX / innerWidth * 2 - 1; }, { passive: true });

  gsap.ticker.add(time => {
    if (!visible) return;
    if (read) read();
    const t = state.t, k = Math.min(5, Math.floor(t)), s = t - k, from = steps(k), to = steps(k + 1);
    mouse.x += (mouse.to - mouse.x) * .05;
    const sway = mouse.x * .045 + Math.sin(time * .3) * .018;
    const now = Math.round(t), shown = group ? now - 1 : now >= 6 ? 5 : now - 1;
    if (shown !== current) { current = shown; links.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
    if (!globe) return;
    const edges = from.map((a, i) => { const v = travel(a, to[i], s); return v < NEAR ? v + sway : v; });
    // the light runs once a pair has come to rest, and rests while the next one is on its way
    const rests = 1 - clamp(s / .16), comes = clamp((s - .84) / .16), here = s > .5 ? k + 1 : k, on = here < 1 || (!group && here > 5) ? 0 : (s > .5 ? comes : rests) * state.flow;
    const [ax, ay] = place(JOIN + sway, GIVE), [bx, by] = place(JOIN + sway, GET), beat = time * .3, run = b => ((b % 1) * 1.5 - .25) * Math.PI - Math.PI / 2;
    const last = group && here === 6;   // on Home the sixth hands back to the first
    globe.draw({
      edges, lines: edges.map(v => clamp((NEAR - v) / .12)), focus: worlds.map((_, i) => 1 + .16 * (1 - clamp(t - (group ? i : i - 1)))),
      flows: { light: [group && last ? 0 : on, group ? (last ? on : 0) : on, run(beat), -run(beat + .5)], nodes: group ? [9, 9, 9, 9] : [ax, ay, bx, by], turn: t * .55 + time * .014 },
      rims: group ? [0, clamp(k - 1, 0, 5), clamp(k, 0, 5), s] : [0, Math.min(5, k), Math.min(5, k + 1), s],
      gives: group ? [clamp(here - 1, 0, 5), 5] : [0, clamp(here, 0, 5)], drift: Math.sin(time * .16) * .012,
    }, time);
  });

  index.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    const y = jump(links.indexOf(a));
    if (smooth) smooth.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: 'smooth' });
  });

  const media = gsap.matchMedia();
  media.add(WIDE, () => {
    section.classList.add('tg-wide');
    const measure = () => {   // where the two lines of light meet the edge of the globe, for the hairlines and the words beside them
      const R = ball.offsetWidth / BOX / 2, x = hold.clientWidth / 2, y = ball.offsetTop + ball.offsetHeight / 2, [ax, ay] = rim(GIVE, -1), [bx, by] = rim(GET, 1);
      Object.entries({ '--give-x': x + ax * R, '--give-y': y - ay * R, '--get-x': x + bx * R, '--get-y': y - by * R }).forEach(([name, v]) => section.style.setProperty(name, `${v.toFixed(1)}px`));
    };
    measure(); ScrollTrigger.addEventListener('refresh', measure);

    const START = 14, STEP = 100, LAST = START + pairs.length * STEP, WHOLE = LAST + (group ? 6 : 104);
    const aside = side => () => side * innerWidth * .19;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } });
    tl.fromTo(ball, { x: aside(1) }, { x: 0, duration: 54, ease: 'power2.inOut' }, START - 4)
      .fromTo(head, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -46, duration: 20, ease: 'power2.in' }, START - 6)
      .fromTo(index, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 16, ease: 'power2.out' }, START + 36)
      .fromTo(state, { flow: 0 }, { flow: 1, duration: 14 }, START + 48);
    pairs.forEach((pair, i) => {
      const T = START + i * STEP, [name, give, get] = ['.tg-who', '.tg-give', '.tg-get'].map(c => one(c, pair)), rows = group ? [name, give, get] : [give, name, get];
      if (!group || i) tl.fromTo(state, { t: i }, { t: i + 1, duration: 56, immediateRender: false }, T);
      tl.set(pair, { visibility: 'visible' }, T + 30);
      rows.forEach((row, j) => tl.fromTo(row, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 17, ease: 'power2.out' }, T + 34 + j * 7));
      tl.fromTo(all('.tg-label', pair), { '--draw': 0 }, { '--draw': 1, duration: 16, stagger: 7, ease: 'power2.inOut' }, T + 44);
      if (!group || i < pairs.length - 1) tl.to(rows, { autoAlpha: 0, y: -24, duration: 13, stagger: 2, ease: 'power2.in' }, T + STEP - 3).set(pair, { visibility: 'hidden' }, T + STEP + 16);
    });
    if (end) tl.fromTo(state, { t: 5 }, { t: 6, duration: 62, immediateRender: false }, LAST)
      .to(ball, { x: aside(-1), duration: 58, ease: 'power2.inOut' }, LAST + 2)
      .fromTo(end, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 24, ease: 'power2.out' }, LAST + 40);
    tl.set({}, {}, WHOLE);
    // the globe comes up out of the dark as the section arrives
    const rise = gsap.fromTo(canvas, { yPercent: 16, scale: .86 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: .5 } });
    const top = () => section.getBoundingClientRect().top + scrollY;
    jump = i => top() + (START + i * STEP + 78) / WHOLE * (section.offsetHeight - innerHeight);
    return () => { ScrollTrigger.removeEventListener('refresh', measure); rise.kill(); section.classList.remove('tg-wide'); state.t = group ? 1 : 0; state.flow = 0; };
  });

  media.add(`not all and ${WIDE}`, () => {
    // each block of words, as it comes up under the globe, brings its world round
    const blocks = end ? [...pairs, end] : pairs; let target = state.t;
    state.flow = 1;
    read = () => {
      const h = innerHeight, sum = blocks.reduce((n, b) => n + clamp((h * .94 - b.getBoundingClientRect().top) / (h * .36)), 0);
      target = group ? Math.max(1, sum) : sum; const gap = target - state.t; state.t = Math.abs(gap) < .0005 ? target : state.t + gap * .16;
    };
    all('.tg-who, .tg-give, .tg-get, .tg-end > *', section).forEach(el => gsap.from(el, { autoAlpha: 0, y: 26, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    jump = i => pairs[i].getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pairs[i]).scrollMarginTop || 0);
    return () => { read = null; state.flow = 0; state.t = group ? 1 : 0; };
  });
}

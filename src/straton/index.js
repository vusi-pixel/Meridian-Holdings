// Straton's page: one unbroken descent. Every section is driven by the scroll and runs backwards when you scroll back.
// This file moves the words and the films, opens the gold gates, and tells the 3D stage (stage.jsx) where the scroll is.
// A film scene is a timeline 640 units long, one for every hundredth of a screen scrolled: 100-152 a gold edge crosses the screen and uncovers
// a real machine, 122-245 its name, 250-391 three notes whose lines stay on the machine while it moves, 385-434 a gold bar opens into the
// system at work, 436-520 what it finds there. From 540 the next scene uncovers itself over this one, so everything is in its place by then.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { play, pause, load } from '../films.js';
import { store, clamp, soft, climb } from './store.js';
import { BOAT, SLOPE, HAWK, FOUR, RANGER, VEHICLE, LEDGE, LINE } from './paths.js';
import { setUpTogether } from '../together.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const SLANT = 10 / 14;   // the logo's gold bar: 10 across for every 14 down

// On a first visit a film covers the page (src/film.js). The aircraft is fetched behind it, and when the logo has come to rest the page is
// built and the stage opened. That holds the browser for a moment, which nobody sees then; it would show while the film lifts away
const covered = () => document.documentElement.classList.contains('splashing');
let lifting = false, built = false, settled = performance.now() + 1600; document.addEventListener('splash:done', () => { lifting = true; settled = performance.now() + 2500; }, { once: true });   // settled: when the opening words have moved in
const filmAt = async second => { while (covered() && !lifting && !(one('#splash video')?.currentTime >= second)) await new Promise(r => setTimeout(r, 30)); };
const opened = (async () => {
  const { openStage, fetchApart } = await import('./stage.jsx'); measure(); fetchApart().catch(() => {});
  await filmAt(6.5); if (covered()) { await document.fonts.ready; setUpStraton(); }
  return openStage(one('[data-st-stage]'));
})();
opened.catch(() => {});

const height = { v: 32000 };
const live = [];   // things to do once per screen refresh
const full = { w: 1, h: 1, svh: 1 };   // a scene that fills the screen, and the height of 100 svh: on a phone they differ by its address bar

export function setUpStraton() {
  const page = one('.st-x'); if (!page || built) return; built = true;
  page.classList.add('st-live');
  measure(); addEventListener('resize', measure); ScrollTrigger.addEventListener('refreshInit', measure);
  if (store.upright) all('video[data-src]', page).forEach(v => { v.poster = `${v.dataset.src}-phone.webp`; });   // the still before the upright film
  if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { store.mouse = [e.clientX / store.w * 2 - 1, e.clientY / store.h * 2 - 1]; }, { passive: true });

  const systems = all('[data-st-sys]');
  setUpHero();
  setUpIdea();
  setUpApart();
  systems.forEach((s, i) => setUpSystem(s, i ? +systems[i - 1].dataset.height : 32000));
  setUpFlight();
  setUpCore();
  setUpFor();
  setUpRun();
  setUpTogether();
  setUpClose();
  setUpAltimeter(systems);
  const measureLabels = () => all('.st-find, .st-track-name').forEach(e => { widths.set(e, e.offsetWidth); e.style.setProperty('--name', `${e.offsetWidth}px`); }); ScrollTrigger.addEventListener('refresh', measureLabels); document.fonts?.ready.then(measureLabels);
  ScrollTrigger.refresh();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();   // the scenes have made the page longer since the browser went there
  openTheStage(page, systems.map(s => s.dataset.stSys));
}

function measure() {
  const scene = one('.st-sys .st-hold'), still = one('.st-idea .st-hold');
  store.w = innerWidth; store.h = one('[data-st-stage]')?.clientHeight || innerHeight; store.upright = innerWidth < innerHeight; store.small = innerWidth < 768;
  if (built && scene) { full.w = scene.clientWidth; full.h = scene.clientHeight; full.svh = still.clientHeight; }
}

// ---------- the stage: which scene, and only while something of it can be seen ----------
async function openTheStage(page, ids) {
  const box = one('[data-st-stage]'), view = await opened.catch(() => null);
  if (!view) page.classList.add('st-flat');   // without 3D, stills take its place; the words and films go on as before
  if (location.hostname === 'localhost') window.straton = { store, view, height };   // for the picture tests
  const apart = one('.st-apart'), core = one('.st-core'), last = one('.st-close'), covers = all('[data-st-solid]', page), reached = s => s.getBoundingClientRect().top < store.h - 1;
  const look = () => {
    const { q } = store, over = covers.map(c => c.getBoundingClientRect()), end = last.getBoundingClientRect().bottom;
    store.want = reached(last) ? 'close' : reached(core) || q.flight > 540 ? 'core' : reached(apart) ? 'apart' : 'open';
    store.scene = store.want === 'close' ? 'close' : store.want === 'core' || q.flight >= 126 ? 'core' : ids.findLast(id => q[id] >= 126) ?? store.want;
    const upTo = over.reduce((y, r) => (r.top <= y + 1 ? Math.max(y, r.bottom) : y), 0);   // sections that follow each other cover the stage together
    const films = veils[0].whole && q.flight < 545, seen = end > 0 && upTo < store.h && !films;   // from the first system to the flight line, films fill the screen
    store.clear = end > store.h * .7 && !over.some(r => r.top < store.h * .72 && r.bottom > store.h * .28);
    if (seen !== store.live) { store.live = seen; box.style.visibility = seen ? '' : 'hidden'; }
  };
  look(); store.chapter = store.want;
  gsap.ticker.add(time => {
    look(); store.hold = store.chapter === 'open' && store.hero < .9 && ((lifting && covered()) || performance.now() < settled || ScrollTrigger.isScrolling());
    if (document.hidden) return;
    if (store.live && view) view.frame(time); else store.chapter = store.want;
    live.forEach(f => f());
  });
}

// ---------- what the scenes share ----------
// A scene's timeline: it begins when the top of its section comes up to the bottom of the screen, and ends when the end of the section does
const BY_SVH = { start: () => `top ${full.svh}px`, end: () => `bottom ${full.svh}px`, scrub: .45 };

// A gold edge at the angle of the logo's bar crosses the screen and uncovers the next scene; every second one comes from the right.
// It follows the scroll exactly. A scene that the next one covers completely is not drawn at all
const veils = [];
function unveil(section) {
  const scene = one('.st-scene', section), edge = one('.st-edge', section), i = veils.length, back = i % 2 === 1, px = n => `${n.toFixed(1)}px`, ease = gsap.parseEase('power1.inOut'), me = { v: 0, whole: false }; veils.push(me);
  me.paint = () => {
    const { w, h } = full, s = h * SLANT, v = me.v, x = back ? w - (w + s) * v : (w + s) * v - s;
    scene.style.visibility = v > 0 && !veils[i + 1]?.whole ? 'visible' : 'hidden';
    scene.style.clipPath = v >= 1 ? 'none' : back ? `polygon(${px(x)} 0, 100% 0, 100% 100%, ${px(x + s)} 100%)` : `polygon(0 0, ${px(x)} 0, ${px(x + s)} 100%, 0 100%)`;
    edge.style.visibility = v > 0 && v < 1 ? 'visible' : 'hidden'; edge.style.transform = `translateX(${back ? `calc(${px(x)} - 1.4rem)` : px(x)})`;
    if (me.whole !== v >= 1) { me.whole = v >= 1; veils[i - 1]?.paint(); }
  };
  const go = self => { me.v = ease(self.progress); me.paint(); };
  ScrollTrigger.create({ trigger: section, start: 'top top', end: () => `+=${full.svh * .52}`, onUpdate: go, onRefresh: go }); me.paint();
}

// A film plays only while its part of the scroll is on the screen. The timeline arrives a little after the scroll does, so both are asked
function plays(film, tl, from, to) {
  let on = false; const within = q => q > from && q < to;
  live.push(() => { const want = within(tl.time()) || within(tl.scrollTrigger.progress * tl.duration()); if (want === on) return; on = want; if (on) play(film); else pause(film); });
}
const soon = (trigger, start, get) => ScrollTrigger.create({ trigger, start, once: true, onEnter: get });

// A picture that fills its box, brought closer or moved by the scroll. at(u, v): where a place in it (0 to 1, across and down) is on the screen now.
// from: the point it grows from. side: which part of a wide picture an upright screen shows (.5: its middle). move: how far it is moved, in widths and heights of itself
function picture(media, { from: [ox, oy] = [.5, .5], side = () => .5, move = () => [0, 0] } = {}) {
  let l = 0, t = 0, w = 1, h = 1; const size = () => { l = media.offsetLeft; t = media.offsetTop; w = media.offsetWidth; h = media.offsetHeight; }; size(); ScrollTrigger.addEventListener('refresh', size);
  media.style.transformOrigin = `${ox * 100}% ${oy * 100}%`;
  const real = () => { const nw = media.videoWidth || media.naturalWidth || w, nh = media.videoHeight || media.naturalHeight || h, k = Math.max(w / nw, h / nh); return [nw * k, nh * k]; };
  const me = {
    zoom: 1, dy: 0, show: () => { const [x, y] = move(); media.style.transform = `translate(${(x * 100).toFixed(2)}%, ${((me.dy + y) * 100).toFixed(2)}%) scale(${me.zoom.toFixed(4)})`; },
    wide: () => real()[0] * me.zoom,
    at: (u, v) => { const [W, H] = real(), x = u * W - (W - w) * side(), y = v * H - (H - h) / 2, [mx, my] = move(); return [l + ox * w + (x - ox * w) * me.zoom + mx * w, t + oy * h + (y - oy * h) * me.zoom + (me.dy + my) * h]; },
  };
  return me;
}

// What was measured in a film, at the moment it is showing now. The upright cut has its own measurements
const cutOf = film => ((film.src ? film.src.includes('-phone') : store.upright) ? 'tall' : 'wide');
const between = (list, n, f) => { const last = list.length / n - 1, i = Math.min(last, Math.floor(f)), j = Math.min(last, i + 1), t = Math.min(1, f - i); return Array.from({ length: n }, (_, k) => list[i * n + k] + (list[j * n + k] - list[i * n + k]) * t); };
// swing: this film runs forwards and back again, slowing down at both ends, and was measured once through (long: how many seconds that takes)
const follow = (paths, name, film) => { const t = film.currentTime || 0; return between(paths[cutOf(film)][name], 2, (paths.swing ? paths.long / 2 * (1 - Math.cos(t / paths.swing * Math.PI * 2)) : t) * paths.fps); };

// Notes come one after another. Each has a line that runs from its words to the thing they speak about, and stays with it while it moves.
// place(i): where that thing is on the screen now
function pointNotes(tl, section, id, starts, stay, place) {
  const notes = all('.st-note', section), lines = all('.st-lines:not(.st-links) g', section), spots = lines.map(l => ({ paths: all('path', l), dots: all('circle', l), was: '' }));
  notes.forEach((note, i) => {
    const t = starts[i];
    tl.fromTo(note, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 11, ease: 'power2.out' }, t)
      .fromTo(spots[i].paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 11, ease: 'power1.inOut' }, t + 3)
      .fromTo(all('circle', lines[i]), { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 6, stagger: 2, ease: 'back.out(2)' }, t + 12)
      .to(note, { autoAlpha: 0, y: -18, duration: 8, ease: 'power2.in' }, t + stay)
      .to(lines[i], { autoAlpha: 0, duration: 7 }, t + stay);
  });
  let boxes = []; const size = () => { boxes = notes.map(n => ({ l: n.offsetLeft, t: n.offsetTop, w: n.offsetWidth, h: n.offsetHeight })); }; size(); ScrollTrigger.addEventListener('refresh', size);
  live.push(() => {
    const q = store.q[id], i = starts.findLastIndex(t => q >= t - 2); if (i < 0 || q > starts[i] + stay + 10) return;
    const at = place(i); if (!at) return; const b = boxes[i], s = spots[i]; let d;
    if (store.small) d = `M${b.l} ${b.t - 14}L${at.x.toFixed(1)} ${at.y.toFixed(1)}`;
    else if (at.x > b.l && at.x < b.l + b.w + 14 && (at.y > b.t + b.h || at.y < b.t)) { const down = at.y > b.t, y = down ? b.t + b.h + 14 : b.t - 14; d = `M${clamp(at.x - (at.y - y) * SLANT, b.l, b.l + b.w).toFixed(1)} ${y}L${at.x.toFixed(1)} ${at.y.toFixed(1)}`; }   // it is right below the words, or above them
    else { const left = at.x > b.l + b.w / 2, x = left ? b.l + b.w + 14 : b.l - 14, y = b.t + 16, run = Math.min(Math.abs(at.y - y) * SLANT, Math.max(0, Math.abs(at.x - x) - 20)) * (left ? 1 : -1); d = `M${x} ${y}L${(at.x - run).toFixed(1)} ${y}L${at.x.toFixed(1)} ${at.y.toFixed(1)}`; }
    if (d !== s.was) { s.was = d; s.paths.forEach(p => p.setAttribute('d', d)); s.dots.forEach(c => { c.style.translate = `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px`; }); }
  });
}

// ---------- the opening ----------
function setUpHero() {
  const hero = one('.st-hero'), sky = one('.st-sky'), film = one('video', sky), copy = one('[data-st-hero-copy]'); let on = true;
  const run = () => { const want = store.hero < .55; if (want !== on) { on = want; if (on) play(film); else pause(film); } };
  film.addEventListener('play', () => { if (store.hero >= .55) { on = false; pause(film); } });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .4, onUpdate: self => { store.hero = self.progress; run(); } } })
    .fromTo(copy, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -70, duration: .3, ease: 'power1.in' }, .04)
    .fromTo(sky, { scale: 1 }, { scale: 1.45, duration: .5, ease: 'power1.in' }, 0)
    .fromTo(sky, { autoAlpha: 1 }, { autoAlpha: 0, duration: .3 }, .2)
    .to({}, { duration: .5 }, .5);
  gsap.to(one('.st-cue i'), { scaleY: .3, transformOrigin: 'top', duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
}

// The idea lights up word by word while loose strata drift behind it; then they settle into five lines, one under each system's name
function setUpIdea() {
  const section = one('[data-st-idea]'), words = SplitText.create(one('[data-st-words]'), { type: 'words' }).words, box = one('.st-idea-words'), list = one('.st-layers'), rows = all('.st-layers li');
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { store.idea = tl.time(); }, scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: .4 } });
  tl.fromTo(one('.st-label', box), { autoAlpha: 0 }, { autoAlpha: 1, duration: 14 }, 56)
    .fromTo(words, { opacity: .13 }, { opacity: 1, duration: 12, stagger: 104 / words.length }, 72)
    .to(box, { autoAlpha: 0, y: -50, duration: 16, ease: 'power2.in' }, 200)
    .fromTo(one('.st-h2', list), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 14, ease: 'power2.out' }, 214)
    .fromTo(rows.map(r => one('a', r)), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 16, stagger: 5, ease: 'power2.out' }, 220)
    .fromTo(rows, { '--draw': 0 }, { '--draw': 1, duration: 14, stagger: 2 }, 236)
    .to({}, { duration: .01 }, 339.99);
  const find = () => {   // where the five lines have to come to rest
    const hold = one('.st-hold', section).getBoundingClientRect(), r = rows.map(e => e.getBoundingClientRect());
    store.rows = r.map(e => 1 - (e.bottom - hold.top) / store.h * 2); store.rowL = r[0].left / store.w * 2 - 1; store.rowR = r[0].right / store.w * 2 - 1;
  };
  find(); ScrollTrigger.addEventListener('refresh', find);
}

// ---------- the real aircraft that comes apart (drawn in apart.jsx) ----------
function setUpApart() {
  const section = one('[data-st-apart]'), head = one('.st-tech', section), end = one('.st-apart-end', section), shown = one('.st-shown', section), letters = SplitText.create(one('.st-h1', head), { type: 'lines,words', mask: 'lines', linesClass: 'st-line' }).words;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { store.q.apart = tl.time(); }, scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: .45 } });
  store.anchors.apart = all('.st-note', section).map(() => ({ x: 0, y: 0, z: 0 }));
  tl.fromTo(letters, { yPercent: 128 }, { yPercent: 0, duration: 16, stagger: 1.6, ease: 'power3.out' }, 88)
    .fromTo([one('.st-label', head), one('.st-body', head)], { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 15, stagger: 6, ease: 'power2.out' }, 92)
    .to(head, { autoAlpha: 0, y: -44, duration: 13, ease: 'power2.in' }, 172).fromTo(shown, { autoAlpha: 0 }, { autoAlpha: 1, duration: 12 }, 96);
  pointNotes(tl, section, 'apart', [218, 266, 328, 408], 40, i => { const at = store.chapter === 'apart' && store.notes.apart?.[i]; return at?.ok ? at : null; });
  tl.fromTo(end, { autoAlpha: 0 }, { autoAlpha: 1, duration: 10 }, 494).fromTo([...end.children], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 16, stagger: 5, ease: 'power2.out' }, 498).to(end, { autoAlpha: 0, y: -36, duration: 13, ease: 'power2.in', immediateRender: false }, 600)
    .to(shown, { autoAlpha: 0, duration: 12 }, 690).to({}, { duration: .01 }, 799.99);
}

// ---------- one system: a real machine of its kind, then the system in use ----------
// Where its three notes point: places measured in the film, frame by frame. The radar turns on the spot, so its places are fixed
const POINTS = {
  high: [HAWK, 'nose', 'wing', 'chin'], team: [FOUR, 'lead', 'old', 'b'], sea: [RANGER, 'mast', 'dome', 'deck'], deep: [VEHICLE, 'lamp', 'arm', 'cable'],
  post: { wide: [[.615, .42], [.62, .745], [.85, .7]], tall: [[.465, .42], [.48, .746], [.5, .16]] },
};
function setUpSystem(section, from) {
  const id = section.dataset.stSys, tech = one('.st-tech', section), use = one('.st-use', section), film = one('.st-view video', section), shown = one('.st-shown', section), machine = picture(film), points = POINTS[id];
  const letters = SplitText.create(one('.st-name', section), { type: 'lines,chars', mask: 'lines', linesClass: 'st-line' }).chars;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { store.q[id] = tl.time(); }, scrollTrigger: { trigger: section, ...BY_SVH } });
  unveil(section);
  tl.fromTo(height, { v: from }, { v: +section.dataset.height, duration: 60, ease: 'power1.inOut', immediateRender: false }, 96)
    .fromTo(machine, { zoom: 1.25 }, { zoom: 1, duration: 130, ease: 'power2.out', onUpdate: machine.show }, 100)
    .to(machine, { zoom: 1.07, duration: 170, ease: 'sine.inOut', onUpdate: machine.show }, 236)
    .fromTo(letters, { yPercent: 128 }, { yPercent: 0, duration: 15, stagger: .9, ease: 'power3.out' }, 122)
    .fromTo([one('.st-label', tech), one('.st-role', tech), one('.st-body', tech)], { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 15, stagger: 4, ease: 'power2.out' }, 131)
    .fromTo(shown, { autoAlpha: 0 }, { autoAlpha: 1, duration: 12 }, 142)
    .to(tech, { autoAlpha: 0, y: -44, duration: 13, ease: 'power2.in' }, 232);
  pointNotes(tl, section, id, [250, 300, 350], 41, i => { const [x, y] = machine.at(...(Array.isArray(points) ? follow(points[0], points[i + 1], film) : points[cutOf(film)][i])); return { x, y }; });
  if (id === 'team') linkTeam(tl, section, machine, film);
  tl.to(shown, { autoAlpha: 0, duration: 10 }, 386)
    .fromTo([...use.children], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 15, stagger: 4, ease: 'power2.out' }, 424)
    .fromTo(one('.st-sim', section), { autoAlpha: 0 }, { autoAlpha: 1, duration: 10 }, 438)
    .to({}, { duration: .01 }, 639.99);
  setUpGate(tl, one('.st-gate', section), id, section);
  soon(section, 'top 230%', () => load(film)); plays(film, tl, 92, 440);
}

// gold lines from one aircraft of the team to the next; a point of light runs along each
function linkTeam(tl, section, machine, film) {
  const svg = one('.st-links', section), lines = all('g', svg).map(g => all('path', g)), lights = all('circle', svg), pairs = [['a', 'b'], ['b', 'd'], ['d', 'c']];
  lines.forEach((line, i) => tl.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 14, ease: 'power1.inOut' }, 254 + i * 9));
  tl.to(svg, { autoAlpha: 0, duration: 9 }, 384);
  live.push(() => {
    const q = store.q.team; if (q < 250 || q > 395) return; const t = gsap.ticker.time, gap = machine.wide() * (store.upright ? .038 : .021);
    pairs.forEach(([from, to], i) => {
      const [ax, ay] = machine.at(...follow(FOUR, from, film)), [bx, by] = machine.at(...follow(FOUR, to, film)), far = Math.hypot(bx - ax, by - ay) || 1, k = Math.min(.34, gap / far), at = p => [ax + (bx - ax) * p, ay + (by - ay) * p].map(n => n.toFixed(1)), run = (t * .4 + i * .31) % 1;
      lines[i].forEach(l => l.setAttribute('d', `M${at(k)}L${at(1 - k)}`)); const [x, y] = at(k + (1 - 2 * k) * run); lights[i].setAttribute('transform', `translate(${x} ${y})`); lights[i].style.opacity = Math.sin(Math.PI * run) * soft(q, 268 + i * 9, 276 + i * 9);
    });
  });
}

// A label stands to the right of its mark, or to the left where the right has no room
const widths = new WeakMap(), widthOf = el => widths.get(el) ?? 0;
function label(el, x, y) {
  const w = widthOf(el), under = store.small && el.dataset.under !== undefined;
  if (under) { el.classList.add('is-under'); el.style.transform = `translate(${clamp(x - (w - 51) / 2 + 20, 32, store.w - w + 59).toFixed(1)}px, ${y.toFixed(1)}px)`; return; }
  const left = x + w - 8 > store.w && x - w + 20 > 8; el.classList.toggle('is-left', left); el.style.transform = `translate(${(left ? x - w + 40 : x).toFixed(1)}px, ${y.toFixed(1)}px)`;
}

// ---------- the gold bar that opens into the system at work ----------
function setUpGate(tl, gate, id, section) {
  const media = one('video, .st-gate-still', gate), film = media.tagName === 'VIDEO' ? media : null, bar = { h: 0, open: 0 }; let was = '';
  const lift = () => (store.upright ? { sea: -.17, team: -.26 }[id] ?? 0 : 0);   // on an upright screen what is found has to stand above the words
  const view = picture(media, { move: () => [id === 'deep' && !store.upright ? .085 : 0, lift()], side: () => (store.upright && !film ? .22 : .5) });   // .22: the part of the still an upright screen shows (straton.css)
  const paint = () => {
    const { w: W, h: H } = full, small = Math.min(H * .075, W * .035);
    gate.style.visibility = bar.h > .001 ? 'inherit' : 'hidden';
    if (bar.open >= .999) { if (was !== 'none') gate.style.clipPath = was = 'none'; return; }
    const h = small * bar.h + (H / 2 - small) * bar.open, w = small * 290 / 70 * bar.h + (W / 2 + H / 2 * SLANT - small * 290 / 70) * bar.open ** 1.6, s = h * SLANT, x = W / 2, y = H / 2, n = v => v.toFixed(1) + 'px';
    gate.style.clipPath = was = `polygon(${n(x - s - w)} ${n(y - h)}, ${n(x - s + w)} ${n(y - h)}, ${n(x + s + w)} ${n(y + h)}, ${n(x + s - w)} ${n(y + h)})`;
  };
  tl.fromTo(bar, { h: 0 }, { h: 1, duration: 13, ease: 'power2.out', onUpdate: paint }, 385)
    .fromTo(bar, { open: 0 }, { open: 1, duration: 38, ease: 'power2.inOut', onUpdate: paint }, 396)
    .fromTo(one('.st-gate-gold', gate), { opacity: 1 }, { opacity: 0, duration: 20, ease: 'power1.in' }, 399)
    .fromTo(view, { zoom: 1.3 }, { zoom: 1, duration: 140, ease: 'power2.out', onUpdate: view.show }, 396)
    .fromTo(one('.st-gate-shade', gate), { opacity: 0 }, { opacity: 1, duration: 18 }, 416);
  paint(); view.show();
  if (film) { soon(section, 'top 60%', () => load(film)); plays(film, tl, 378, 604); }
  const put = (el, u, v) => { const [x, y] = view.at(u, v); if (el.classList.contains('st-find')) label(el, x, y); else el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; return [x, y]; }; put.at = view.at;
  ({ high: overHigh, team: overTeam, post: overPost, sea: overSea, deep: overDeep })[id](tl, gate, put, film, lift);
}

// Two older films were measured in their wide cut only: the place is worked out for the upright one. seam: 0 while the film dissolves back to its start
const track = ({ fps, xy, cut }, film) => {
  const [x, y] = between(xy, 2, (film.currentTime || 0) * fps), left = (film.duration || 99) - film.currentTime, tall = cutOf(film) === 'tall';
  return { x: tall ? (x - cut[0]) / cut[1] : x, y: tall ? (y - cut[2]) / cut[3] : y, seam: Math.min(clamp(film.currentTime / .5), clamp((left - .9) / .4)) };
};
const during = (id, work) => live.push(() => { const q = store.q[id]; if (q > 394 && q < 639) work(q); });   // while the gate stands open

// a slanted band of light crosses the Earth at night and leaves what it noticed behind it
function overHigh(tl, gate, put) {
  const finds = all('.st-find', gate), where = store.upright ? [[.345, .25], [.22, .325], [.26, .17]] : [[.555, .235], [.715, .69], [.735, .43]];
  tl.fromTo(one('.st-scan', gate), { xPercent: -110 }, { xPercent: 330, duration: 88, ease: 'power1.inOut' }, 434);
  finds.forEach((f, i) => tl.fromTo(f, { autoAlpha: 0 }, { autoAlpha: 1, duration: 7 }, [462, 474, 486][i]));
  during('high', () => finds.forEach((f, i) => put(f, ...where[i])));
}

// the team flies its search lines; then two of them circle what one has found
function overTeam(tl, gate, put, film, lift) {
  const svg = one('.st-search', gate), lanes = all('.st-lane', svg), wings = all('.st-wing', svg), find = one('.st-find', gate), fly = { v: 0 }, ring = { v: 0 };
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); circle.setAttribute('class', 'st-ring'); circle.setAttribute('pathLength', '1'); circle.setAttribute('r', '58'); svg.append(circle);
  tl.fromTo(lanes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 46, stagger: 2 }, 430).fromTo(fly, { v: 0 }, { v: 1, duration: 60 }, 430)
    .to(lanes, { opacity: .25, duration: 12 }, 484).fromTo(ring, { v: 0 }, { v: 1, duration: 22, ease: 'power2.inOut' }, 478).fromTo(circle, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 18 }, 482)
    .fromTo(find, { autoAlpha: 0 }, { autoAlpha: 1, duration: 8 }, 490);
  during('team', () => {
    const p = track(SLOPE, film), [px, py] = put(find, p.x, p.y), W = gate.clientWidth, H = gate.clientHeight, s = Math.max(W / 1600, H / 900), cx = 800 + (px - W / 2) / s, cy = 450 + (py - lift() * H - H / 2) / s, t = gsap.ticker.time; circle.setAttribute('cx', cx); circle.setAttribute('cy', cy); svg.style.transform = `translateY(${lift() * 100}%)`;
    wings.forEach((w, i) => {
      const y0 = +w.dataset.y0, y1 = +w.dataset.y1, k = clamp((fly.v * 60 - i * 2) / 46), x = -60 + 1720 * k, y = y0 + (y1 - y0) * k, turn = Math.atan2(y1 - y0, 1720), mine = i === 3 ? 0 : i === 4 ? Math.PI : null, r = mine === null ? 0 : ring.v, a = t * .5 + (mine ?? 0);
      const X = x + (cx + Math.cos(a) * 58 - x) * r, Y = y + (cy + Math.sin(a) * 58 - y) * r, A = turn + (a + Math.PI / 2 - turn) * r; w.setAttribute('transform', `translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(A * 180 / Math.PI).toFixed(1)}) scale(${1 - r * .35})`);
    });
  });
}

// Birds, an airliner and a small drone cross the sky round the radar, each with the track it has left. Only the drone's is gold.
// at(t): where one is, t seconds in; long: how many seconds of its track are drawn
const SKY = {
  wide: [{ at: t => [.20 + .085 * Math.sin(t * .21) + .012 * Math.sin(t * 1.7), .235 + .055 * Math.sin(t * .37 + 1) + .010 * Math.sin(t * 2.3)], long: 7 }, { at: t => [.80 + .055 * Math.sin(t * .1 - .9), .135 - .03 * Math.sin(t * .1 - .9)], long: 14 }, { at: t => [.775 + .05 * Math.sin(t * .33), .46 + .07 * Math.sin(t * .27 + 2)], long: 9 }],
  tall: [{ at: t => [.17 + .07 * Math.sin(t * .21) + .012 * Math.sin(t * 1.7), .155 + .02 * Math.sin(t * .37 + 1) + .005 * Math.sin(t * 2.3)], long: 7 }, { at: t => [.16 + .09 * Math.sin(t * .1 - .9), .245 - .014 * Math.sin(t * .1 - .9)], long: 14 }, { at: t => [.18 + .09 * Math.sin(t * .33), .375 + .045 * Math.sin(t * .27 + 2)], long: 9 }],
};
function overPost(tl, gate, put, film) {
  const finds = all('.st-find', gate), trails = all('.st-trails path', gate), grown = finds.map(() => ({ v: 0 }));
  finds.forEach((f, i) => tl.fromTo(grown[i], { v: 0 }, { v: 1, duration: 34, ease: 'power1.out' }, [436, 450, 466][i]).fromTo(f, { autoAlpha: 0 }, { autoAlpha: 1, duration: 8 }, [440, 455, 474][i]));
  during('post', () => {
    const t = gsap.ticker.time + 20, sky = SKY[cutOf(film)];
    finds.forEach((f, i) => {
      const { at, long } = sky[i], n = 26, span = long * grown[i].v, [x, y] = put(f, ...at(t)); let d = '';
      for (let k = n; k > 0; k--) { const [a, b] = put.at(...at(t - span * k / n)); d += `${d ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`; } trails[i].setAttribute('d', `${d}L${x.toFixed(1)} ${y.toFixed(1)}`); trails[i].style.opacity = Math.min(1, grown[i].v * 4);
    });
  });
}

// a frame locks on to the boat and stays with it. While the film dissolves back to its start the frame lets go, then finds the boat again
function overSea(tl, gate, put, film) {
  const frame = one('[data-st-track]', gate), inner = one('i', frame), name = one('.st-track-name', frame);
  tl.fromTo(inner, { scale: 2.1, opacity: 0 }, { scale: 1, opacity: 1, duration: 16, ease: 'power3.out' }, 437).fromTo(name, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 9 }, 451);
  during('sea', () => {
    const p = track(BOAT, film), [x] = put(frame, p.x - (store.upright ? .01 : .001), p.y + (store.upright ? .024 : .022)); frame.style.opacity = p.seam;
    if (store.small) { const half = widthOf(name) / 2 + 16; name.style.translate = `${(clamp(x, half, Math.max(half, store.w - half)) - x).toFixed(1)}px`; }   // on a phone the name stands under the frame, inside the screen
  });
}

// two marks on the sea floor, which stay with it while the vehicle flies over
function overDeep(tl, gate, put, film) {
  const finds = all('.st-find', gate); finds.forEach((f, i) => tl.fromTo(f, { autoAlpha: 0 }, { autoAlpha: 1, duration: 8 }, [442, 470][i]));
  during('deep', () => finds.forEach((f, i) => put(f, ...follow(LEDGE, ['edge', 'patch'][i], film))));
}

// ---------- the flight line: a walk past forty-two real aircraft, then the same line from above, joined in gold ----------
// The walk is sixty separate pictures, which the scroll turns over like the pages of a book. Only those near the open page are kept unpacked,
// because unpacked they are large
function flipBook(canvas) {
  const c = canvas.getContext('2d'), open = new Map(); let packed = null, page = 0, drawn = '', asked = false;
  const draw = () => {
    const i = Math.floor(page); let near = i; for (let d = 0; d < 10 && !open.get(near); d++) near = [i - d, i + d].find(k => open.get(k)) ?? i;   // a page that is not ready yet is stood in for by its neighbour
    const a = open.get(near), b = near === i ? open.get(i + 1) : null, t = b ? page - i : 0, key = `${near} ${t.toFixed(2)}`; if (!a || key === drawn) return; drawn = key;
    if (canvas.width !== a.width) { canvas.width = a.width; canvas.height = a.height; }
    c.globalAlpha = 1; c.drawImage(a, 0, 0); if (t > .01) { c.globalAlpha = t; c.drawImage(b, 0, 0); }
  };
  return {
    async load() {
      if (asked) return; asked = true;
      const file = store.upright ? '/media/straton/row-phone.bin' : '/media/straton/row.bin', data = await (await fetch(file)).arrayBuffer(), head = new DataView(data), n = head.getUint32(0, true); let from = 4 + n * 4;
      packed = Array.from({ length: n }, (_, i) => { const size = head.getUint32(4 + i * 4, true), b = new Blob([new Uint8Array(data, from, size)], { type: 'image/webp' }); from += size; return b; });
    },
    turnTo(to) {
      if (!packed) return; page = clamp(to, 0, packed.length - 1.001); const i = Math.floor(page);
      for (let d = 0; d < 8; d++) for (const k of [i + d, i - d]) if (packed[k] && !open.has(k)) { open.set(k, null); createImageBitmap(packed[k]).then(b => { if (open.has(k) && Math.abs(k - page) < 11) { open.set(k, b); draw(); } else { b.close(); open.delete(k); } }).catch(() => {}); }
      open.forEach((b, k) => { if (b && Math.abs(k - page) > 10) { b.close(); open.delete(k); } }); draw();
    },
    shut() { open.forEach(b => b?.close()); open.clear(); drawn = ''; },
  };
}

// Seen from above they stand in rows of two and three behind their leader. Each is joined to the ones in front of it
const ROWS = [2, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 1];   // from the far end to the leader, as in LINE.places
function goldNet(canvas, view, film) {
  const c = canvas.getContext('2d'), back = [], joins = [], share = (k, n) => (n > 1 ? k / (n - 1) : .5); let i = 0, clean = true;   // back: how many rows behind the leader
  const rows = ROWS.map((n, r) => Array.from({ length: n }, () => { back[i] = ROWS.length - 1 - r; return i++; })).reverse();
  rows.slice(1).forEach((row, r) => row.forEach((b, j) => rows[r].forEach((a, k) => { if (Math.abs(share(j, row.length) - share(k, rows[r].length)) <= .5) joins.push([a, b]); })));
  const size = () => { const dpr = Math.min(devicePixelRatio, 1.5); canvas.width = Math.round(full.w * dpr); canvas.height = Math.round(full.h * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); clean = true; }; size(); ScrollTrigger.addEventListener('refresh', size);
  const wipe = () => { if (!clean) { c.clearRect(0, 0, full.w, full.h); clean = true; } };
  return (woven, show) => {   // woven: how many rows are joined so far
    wipe(); if (woven <= -.9 || show <= .004) return; clean = false;
    const moves = LINE.moves, f = Math.min(moves.length - 1, (film.currentTime || 0) * LINE.fps), n = Math.floor(f), m = moves[n].map((v, k) => v + ((moves[n + 1] ?? moves[n])[k] - v) * (f - n)), tall = cutOf(film) === 'tall', unit = view.wide() * (tall ? 1 / LINE.cut[1] : 1);
    const at = LINE.places.map(([x, y]) => { const d = m[6] * x + m[7] * y + 1, u = (m[0] * x + m[1] * y + m[2]) / d, v = (m[3] * x + m[4] * y + m[5]) / d; return [...view.at(tall ? (u - LINE.cut[0]) / LINE.cut[1] : u, v), Math.max(.12, (y - .046) / .692)]; });   // the last number: how near it is, 1 for the leader
    const front = gsap.ticker.time * 7 % 26 - 3, all = soft(woven, 16, 19), glow = k => all * Math.exp(-(((back[k] - front) / 1.7) ** 2)), ringOf = k => unit * .0165 * at[k][2]; c.lineCap = 'round';
    for (const [wide, colour] of [[3.4, 'rgba(9,11,14,.4)'], [0, '']]) joins.forEach(([a, b]) => {   // a dark edge first, so that the gold can be read on the bright runway
      const go = clamp(woven - back[a]); if (go <= 0) return; const [ax, ay, an] = at[a], [bx, by, bn] = at[b], far = Math.hypot(bx - ax, by - ay) || 1, s = Math.min(.45, ringOf(a) / far), e = 1 - Math.min(.45, ringOf(b) / far), to = s + (e - s) * go, g = (glow(a) + glow(b)) / 2;
      c.globalAlpha = show; c.strokeStyle = colour || `rgba(${Math.round(232 + 23 * g)},${Math.round(188 + 46 * g)},${Math.round(104 + 96 * g)},${(.74 + .26 * g).toFixed(3)})`; c.lineWidth = (.9 + 1.5 * (an + bn) / 2) * (1 + g * .8) + wide * Math.sqrt((an + bn) / 2);
      c.beginPath(); c.moveTo(ax + (bx - ax) * s, ay + (by - ay) * s); c.lineTo(ax + (bx - ax) * to, ay + (by - ay) * to); c.stroke();
    });
    at.forEach(([x, y, near], k) => {
      const on = clamp((woven - back[k] + .25) * 1.6); if (on <= 0) return; const g = glow(k), r = ringOf(k) * (1.5 - .5 * on); c.globalAlpha = show * on;
      c.lineWidth = 1 + 1.4 * near; c.strokeStyle = `rgba(${Math.round(232 + 23 * g)},${Math.round(188 + 50 * g)},${Math.round(104 + 110 * g)},1)`; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      if (g > .03) { c.globalAlpha = show * g * .34; c.fillStyle = '#ffdf9c'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    });
    c.globalAlpha = 1;
  };
}

function setUpFlight() {
  const section = one('[data-st-flight]'), side = one('.st-row', section), above = one('.st-above', section), film = one('video', above), [first, then] = all('.st-flight-copy', section), shown = one('.st-shown', section);
  const words = [first, then].map(b => SplitText.create(one('.st-display', b), { type: 'lines,words', mask: 'lines', linesClass: 'st-line' }).words), rest = b => [...b.children].filter(e => !e.matches('.st-display'));
  const book = flipBook(one('canvas', side)), walk = { page: 0 }, view = picture(film, { from: [.54, .74], move: () => [0, store.upright ? -.07 : 0] }), net = { woven: -1, show: 1 }, draw = goldNet(one('.st-net', section), view, film);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { store.q.flight = tl.time(); }, scrollTrigger: { trigger: section, ...BY_SVH } });
  unveil(section);
  tl.fromTo(walk, { page: 0 }, { page: 59, duration: 250 }, 104)
    .fromTo(words[0], { yPercent: 128 }, { yPercent: 0, duration: 16, stagger: 2.4, ease: 'power3.out' }, 126).fromTo(rest(first), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 15, stagger: 5, ease: 'power2.out' }, 131)
    .fromTo(shown, { autoAlpha: 0 }, { autoAlpha: 1, duration: 12 }, 142).to(first, { autoAlpha: 0, y: -44, duration: 13, ease: 'power2.in' }, 252)
    // up and over: the side view sinks away while the view from above comes down over it, close to the leader first, then the whole line
    .fromTo(side, { yPercent: 0, scale: 1 }, { yPercent: 19, scale: 1.4, duration: 42, ease: 'power2.in' }, 316).fromTo(side, { opacity: 1 }, { opacity: 0, duration: 24 }, 334)
    .fromTo(above, { autoAlpha: 0 }, { autoAlpha: 1, duration: 24 }, 328)
    .fromTo(view, { zoom: 2.3, dy: -.3 }, { zoom: 1, dy: 0, duration: 140, ease: 'power2.out', onUpdate: view.show }, 328)
    .fromTo(net, { woven: -1 }, { woven: 19, duration: 92 }, 388)
    .fromTo(words[1], { yPercent: 128 }, { yPercent: 0, duration: 16, stagger: 3, ease: 'power3.out' }, 418).fromTo(rest(then), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 15, ease: 'power2.out' }, 426)
    .to(then, { autoAlpha: 0, y: -40, duration: 13, ease: 'power2.in' }, 542).to(shown, { autoAlpha: 0, duration: 10 }, 548)
    // the aircraft go dark first, and for a moment the net that joined them hangs in the night by itself
    .to(above, { autoAlpha: 0, duration: 38 }, 556).fromTo(net, { show: 1 }, { show: 0, duration: 34, ease: 'power1.in' }, 604).to({}, { duration: .01 }, 639.99);
  view.show();
  soon('#sea', 'top bottom', () => book.load()); soon('#deep', 'top bottom', () => load(film)); plays(film, tl, 306, 606);
  let turning = false, netted = false;
  live.push(() => {
    const q = store.q.flight, turn = q > 60 && q < 372; if (turn) book.turnTo(walk.page); else if (turning) book.shut(); turning = turn;
    const drawing = q > 380 && q < 639.9; if (drawing || netted) draw(drawing ? net.woven : -1, net.show); netted = drawing;
  });
}

// ---------- Straton Core ----------
function setUpCore() {
  const section = one('[data-st-core]'), head = one('.st-core-head', section), steps = all('.st-steps li', section), letters = SplitText.create(one('.st-display', head), { type: 'lines,words', mask: 'lines', linesClass: 'st-line' }).words;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { store.core = tl.time(); }, scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: .45 } });
  tl.fromTo(one('.st-label', head), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 14 }, 60).fromTo(letters, { yPercent: 128 }, { yPercent: 0, duration: 18, stagger: 3, ease: 'power3.out' }, 64)
    .to(head, { autoAlpha: 0, y: -50, duration: 14, ease: 'power2.in' }, 138);
  steps.forEach((s, i) => {
    const t = [156, 236, 316, 398][i];
    tl.fromTo(s.children, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 15, stagger: 5, ease: 'power2.out' }, t);
    if (i < 3) tl.to(s, { autoAlpha: 0, y: -30, duration: 11, ease: 'power2.in' }, t + 66);
  });
  tl.to({}, { duration: .01 }, 479.99);
}

// ---------- who it is for: the same gold edge crosses the screen and uncovers the second half ----------
function setUpFor() {
  const section = one('[data-st-for]'), hold = one('.st-hold', section), [a, b] = all('.st-for-half', section), edge = one('.st-for-edge', section), films = [a, b].map(h => one('video', h)), wipe = { v: 0 };
  const paint = () => { const W = hold.clientWidth, H = hold.clientHeight, s = H * SLANT, x = -s + (W + s) * wipe.v; b.style.clipPath = wipe.v >= .999 ? 'none' : `polygon(0 0, ${x.toFixed(1)}px 0, ${(x + s).toFixed(1)}px 100%, 0 100%)`; edge.style.transform = `translateX(${x.toFixed(1)}px)`; edge.style.visibility = wipe.v > 0 && wipe.v < 1 ? 'visible' : 'hidden'; };
  const words = h => [...one('.st-for-copy', h).children];
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top 70%', end: 'bottom bottom', scrub: .45 } })
    .fromTo(words(a), { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 30, stagger: 7, ease: 'power2.out' }, 24)
    .fromTo(films[0], { scale: 1.18 }, { scale: 1, duration: 120 }, 0)
    .fromTo(wipe, { v: 0 }, { v: 1, duration: 74, ease: 'power1.inOut', onUpdate: paint }, 116)
    .to(one('.st-for-copy', a), { x: 90, autoAlpha: 0, duration: 40, ease: 'power1.in' }, 122)
    .fromTo(films[1], { scale: 1.2 }, { scale: 1, duration: 120 }, 116)
    .fromTo(words(b), { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 30, stagger: 7, ease: 'power2.out' }, 164)
    .to({}, { duration: .01 }, 269.99);
  paint(); ScrollTrigger.addEventListener('refresh', paint);
  soon(section, 'top 200%', () => films.forEach(load));
  let on = -1; const run = self => { const want = self.isActive ? (wipe.v < .02 ? 0 : wipe.v > .98 ? 1 : 2) : -1; if (want === on) return; on = want; films.forEach((f, i) => (want === 2 || want === i ? play(f) : pause(f))); };
  const inView = ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onUpdate: run, onToggle: run }); live.push(() => run(inView));   // also after the last scroll event: the wipe arrives a little later
}

function setUpRun() {
  all('.st-run-row').forEach(row => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: row, start: 'top 88%', end: 'top 46%', scrub: .4 } })
    .fromTo(one('i', row), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0).fromTo([...row.children].slice(0, 3), { opacity: .16, x: 34 }, { opacity: 1, x: 0, duration: .8, stagger: .1, ease: 'power2.out' }, .05));
}

// ---------- back up past every layer and the machine that works there, to the first light over the clouds ----------
function setUpClose() {
  const section = one('[data-st-close]'), hold = one('.st-hold', section), list = one('.st-climb', section), stills = all('img', list), dawn = one('.st-dawn', section), film = one('video', dawn), letters = all('.st-wordmark path', section);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { store.close = tl.time(); }, scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: .45 } });
  tl.fromTo(height, { v: -3700 }, { v: 32000, duration: 200, ease: 'power2.in', immediateRender: false }, 40)
    .fromTo(dawn, { autoAlpha: 0 }, { autoAlpha: 1, duration: 34 }, 208).fromTo(film, { scale: 1.35 }, { scale: 1, duration: 110, ease: 'power2.out' }, 208)
    .fromTo(letters, { yPercent: store.small ? 270 : 175 }, { yPercent: 0, duration: 32, stagger: 4.5, ease: 'power3.out' }, 240)
    .fromTo([one('.st-close-copy .st-h1', section), one('.st-close-act', section)], { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 24, stagger: 8, ease: 'power2.out' }, 266)
    .to({}, { duration: .01 }, 339.99);
  soon(section, 'top 60%', () => load(film)); plays(film, tl, 198, 1e4);
  live.push(() => {   // the stills hang at their own heights, and the climb goes past them
    if (store.close <= 0 || store.close > 250) return; const down = climb() / 30 * full.svh - Math.max(0, hold.getBoundingClientRect().top); list.style.transform = `translateY(${down.toFixed(1)}px)`;
    stills.forEach((s, i) => { s.style.transform = `translateY(${(clamp((i * -1 + climb() / 30), -1, 1) * -9).toFixed(2)}%)`; });
  });
}

// ---------- how high we are ----------
function setUpAltimeter(systems) {
  const box = one('[data-st-alt]'), number = one('[data-st-height]', box), tape = one('.st-alt-tape', box), name = one('[data-st-layer]', box), write = new Intl.NumberFormat('en-GB'); let shown = null, label = '', on = null;
  const names = Object.fromEntries(systems.map(s => [s.dataset.stSys, s.dataset.name]));
  gsap.ticker.add(() => {
    const v = Math.round(height.v), at = store.scene, want = store.clear !== false && at !== 'core' && at !== 'apart' && !(at === 'open' && store.idea > 196);
    if (want !== on) { on = want; gsap.to(box, { autoAlpha: on ? 1 : 0, duration: .4, overwrite: true }); }
    if (v !== shown) { shown = v; number.textContent = (v < 0 ? '−' : '') + write.format(Math.abs(v)); tape.style.setProperty('--tape', `${(Math.sign(v) * Math.abs(v) ** .62 * 5.2 % 60).toFixed(1)}px`); }
    const next = at === 'close' ? (v > 26000 ? 'Edge of space' : v > 11000 ? names.high : v > 1500 ? names.team : v > 60 ? names.post : v > -400 ? names.sea : names.deep) : names[at] ?? 'Edge of space';
    if (next !== label) { label = next; name.textContent = next; }
  });
}

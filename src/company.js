// The scenes on the company pages: the Neon launch and chapters, the VXCapital ledger, the steps and the cards.
// Each scene is laid out to read well without this file; with it, the scene is stretched over a longer scroll and played by it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { play, pause, load } from './films.js';

const all = (selector, root = document) => [...root.querySelectorAll(selector)];

export function setUpCompany() {
  all('[data-liftoff]').forEach(setUpLiftoff);
  all('[data-chapters]').forEach(setUpChapters);
  all('[data-ledger]').forEach(setUpLedger);
  all('[data-track]').forEach(setUpTrack);
  all('[data-glow]').forEach(setUpGlow);
  ScrollTrigger.refresh();
}

// ---------- Neon: the launch, one frame per step of the scroll ----------
function setUpLiftoff(section) {
  const canvas = section.querySelector('[data-liftoff-canvas]');
  const ctx = canvas.getContext('2d');
  const clock = section.querySelector('[data-clock]');
  const phase = section.querySelector('[data-phase]');
  const bar = section.querySelector('.liftoff-bar i');
  const { frames: total, fps, zero } = Object.fromEntries(Object.entries(section.dataset).map(([k, v]) => [k, +v]));
  section.classList.add('is-live');

  const frames = [];
  let shown = -1, wanted = 0, set = '';
  const size = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    shown = -1; draw();
  };
  // Draws the nearest frame that has arrived, cropped to fill the screen
  function draw() {
    let i = wanted;
    while (i > 0 && !frames[i]?.complete) i--;
    const img = frames[i];
    if (!img?.complete || !img.naturalWidth || i === shown) return;
    shown = i;
    const s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }
  // The frames load once the launch is near, a few at a time, so the first ones are ready first
  const fetchFrames = () => {
    set = canvas.clientWidth < canvas.clientHeight ? 'liftoff-phone' : 'liftoff';
    let next = 0;
    const one = () => {
      if (next >= total) return;
      const i = next++, img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = () => { if (i <= wanted) { shown = -1; draw(); } one(); };
      img.src = `/media/neon/${set}/${String(i + 1).padStart(3, '0')}.webp`;
      frames[i] = img;
    };
    for (let k = 0; k < 6; k++) one();
  };
  new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { obs.disconnect(); size(); fetchFrames(); } }, { rootMargin: '150% 0px' }).observe(section);
  new ResizeObserver(() => frames.length && size()).observe(canvas);

  const stamp = f => {
    const t = (f - zero) / fps, s = Math.round(Math.abs(t));
    return `T${t < 0 ? '−' : '+'}00:${String(s).padStart(2, '0')}`;
  };
  const words = f => (f < zero - 9 ? 'Final checks' : f < zero ? 'Ignition' : f < zero + 18 ? 'Liftoff' : 'Clear of the tower');
  ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: self => {
      wanted = Math.min(total - 1, Math.round(self.progress * (total - 1)));
      draw();
      clock.textContent = stamp(wanted);
      phase.textContent = words(wanted);
      bar.style.transform = `scaleX(${self.progress})`;
    },
  });
}

// ---------- Neon: chapters that stack. The one underneath sinks back as the next slides over it ----------
function setUpChapters(wrap) {
  const chapters = all('[data-chapter]', wrap);
  const films = chapters.map(c => c.querySelector('video'));
  const last = chapters.length - 1;
  wrap.classList.add('is-live');

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  chapters.forEach((ch, i) => {
    if (i === last) return;
    const next = chapters[i + 1];
    tl.to(ch, { scale: .9, borderRadius: 24, duration: 1 }, i)
      .to(ch.querySelector('video'), { opacity: .3, duration: 1 }, i)
      .to(ch.querySelector('.chapter-copy'), { y: -80, opacity: 0, duration: .5 }, i)
      .fromTo(next.querySelector('video'), { scale: 1.25 }, { scale: 1, duration: 1 }, i)
      .fromTo(next.querySelector('.chapter-copy'), { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'power2.out' }, i + .5);
  });
  // only the films in view play: one at a time, two while one chapter covers another
  let on = false, at = 0;
  const choose = () => {
    const a = Math.floor(at), b = Math.min(last, Math.ceil(at));
    films.forEach((f, i) => (on && (i === a || i === b) ? play(f) : pause(f)));
    if (on && b < last) load(films[b + 1]);
  };
  ScrollTrigger.create({
    trigger: wrap, start: 'top top', end: 'bottom bottom', animation: tl, scrub: true,
    onUpdate: self => {
      const next = self.progress * last, moved = Math.floor(next) !== Math.floor(at) || Math.ceil(next) !== Math.ceil(at);
      at = next;
      if (moved) choose();
    },
  });
  ScrollTrigger.create({ trigger: wrap, start: 'top bottom', end: 'bottom top', onToggle: self => { on = self.isActive; choose(); } });
  new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { obs.disconnect(); load(films[0]); } }, { rootMargin: '100% 0px' }).observe(wrap);
}

// ---------- VXCapital: a transfer, from signature to settlement ----------
function setUpLedger(section) {
  const q = s => section.querySelector(s);
  const steps = all('[data-ledger-step]', section);
  const bar = q('.ledger-bar i');
  section.classList.add('is-live');

  const nodes = all('[data-node]', section);
  const cores = all('[data-core]', section);
  const spokes = all('[data-spokes] line', section);
  const pulses = all('[data-pulses] circle', section);
  const centre = { x: 450, y: 196 };
  const ends = nodes.map(n => { const m = n.getAttribute('transform').match(/[-\d.]+/g).map(Number); return { x: m[0], y: m[1] }; });

  gsap.set([q('[data-sign]'), ...spokes, q('[data-quorum]'), q('[data-link]')], { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set([q('[data-signed]'), q('[data-packet]'), ...pulses, q('[data-agreed]'), q('[data-block]')], { opacity: 0 });
  gsap.set(q('[data-signed]'), { scale: .6, transformOrigin: '50% 50%' });
  gsap.set(q('[data-card]'), { opacity: 0, y: 120 });   // GSAP takes over the SVG positions, so these are the places in the drawing

  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
  // 1 Signed
  tl.to(q('[data-card]'), { opacity: 1, y: 96, duration: .35 }, .05)
    .to(q('[data-sign]'), { strokeDashoffset: 0, duration: .45, ease: 'none' }, .35)
    .to(q('[data-signed]'), { opacity: 1, scale: 1, duration: .2, ease: 'back.out(2)' }, .8)
  // 2 Shared: the card hands its transfer to the network, and each computer receives a copy
    .to(q('[data-card]'), { opacity: .3, duration: .3 }, 1.05)
    .fromTo(q('[data-packet]'), { opacity: 1, attr: { cx: 180, cy: 192 } }, { attr: { cx: centre.x, cy: centre.y }, duration: .45, immediateRender: false }, 1.1)
    .to(spokes, { strokeDashoffset: 0, duration: .35, stagger: .03, ease: 'none' }, 1.45)
    .to(pulses, { opacity: 1, duration: .05 }, 1.55);
  pulses.forEach((p, i) => tl.fromTo(p, { attr: { cx: centre.x, cy: centre.y } }, { attr: { cx: ends[i].x, cy: ends[i].y }, duration: .35, ease: 'power1.in' }, 1.58 + i * .025));
  // 3 Agreed: the computers light up one by one until enough of them agree
  tl.to(pulses, { opacity: 0, duration: .1 }, 1.98)
    .to(cores, { attr: { r: 9 }, fill: '#c9caff', duration: .12, stagger: .08 }, 2.05)
    .to(q('[data-quorum]'), { strokeDashoffset: 0, duration: .75, ease: 'none' }, 2.1)
    .to(q('[data-packet]'), { opacity: 0, duration: .15 }, 2.6)
    .to(q('[data-agreed]'), { opacity: 1, duration: .2 }, 2.7)
  // 4 Recorded: a new block joins the chain
    .fromTo(q('[data-block]'), { opacity: 0, x: 389, y: 168 }, { opacity: 1, x: 474, y: 384, duration: .45, ease: 'power3.out' }, 3.05)
    .to(q('[data-link]'), { strokeDashoffset: 0, duration: .2, ease: 'none' }, 3.45)
    .to(q('[data-agreed]'), { opacity: 0, duration: .2 }, 3.5)
    .to(cores, { attr: { r: 6 }, fill: '#4a4bde', duration: .3 }, 3.6)
    .to({}, { duration: .2 }, 3.8);

  let active = -1;
  ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom', animation: tl, scrub: .6,
    onUpdate: self => {
      const i = Math.min(steps.length - 1, Math.floor(self.progress * steps.length * .999));
      if (i !== active) { active = i; steps.forEach((s, k) => s.classList.toggle('is-active', k === i)); }
      bar.style.transform = `scaleX(${self.progress})`;
    },
  });
  steps[0].classList.add('is-active');
}

// ---------- steps along a line that fills as the page scrolls ----------
function setUpTrack(track) {
  const steps = all('[data-track-step]', track);
  const n = steps.length;
  gsap.fromTo(track, { '--p': 0 }, {
    '--p': 1, ease: 'none',
    scrollTrigger: { trigger: track, start: 'top 72%', end: 'bottom 60%', scrub: .6 },
    onUpdate() {
      const p = +gsap.getProperty(track, '--p');
      steps.forEach((s, i) => s.classList.toggle('is-on', p >= i / Math.max(1, n - 1) - .01));
    },
  });
}

// ---------- cards that catch the light where the pointer is ----------
function setUpGlow(grid) {
  const cards = all('.co-card', grid);
  grid.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    cards.forEach(c => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

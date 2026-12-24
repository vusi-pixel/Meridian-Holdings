// The scenes on the Neon page: the launch, the chapters, the steps and the cards.
// Each scene is laid out to read well without this file; with it, the scene is stretched over a longer scroll and played by it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { play, pause, load } from './films.js';

const all = (selector, root = document) => [...root.querySelectorAll(selector)];

export function setUpCompany() {
  all('[data-liftoff]').forEach(setUpLiftoff);
  all('[data-chapters]').forEach(setUpChapters);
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

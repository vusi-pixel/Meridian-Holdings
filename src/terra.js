// Terra Systems: the statement lights up while contour lines draw across the sheet behind it, the season cycle turns
// on one stage (the arc runs on from stage to stage and the film inside the ring follows), each system opens through a
// round aperture until its film fills the screen, and the four dials close as the reported units arrive.
// Scrolling back runs everything in reverse. Without motion the page reads top to bottom, complete.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { play, pause, load } from './films.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const fine = matchMedia('(pointer: fine)').matches;

export function setUpTerra() {
  const page = one('.tr-x');
  if (!page) return;
  page.classList.add('tr-live');   // the scenes take their full height and start to hold the screen
  setUpHero();
  setUpStatement();
  setUpCycle();
  setUpSystems();
  setUpReport();
  setUpDrift();
  ScrollTrigger.refresh();
}

function setUpHero() {
  const hero = one('.tr-hero');
  if (!hero) return;
  gsap.to(one('[data-tr-hero-copy]', hero), {
    y: -56, autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 25%', scrub: true },
  });
  gsap.to(one('.tr-cue i', hero), { scaleY: .25, transformOrigin: 'top', duration: 1.1, repeat: -1, yoyo: true, ease: 'sine.inOut' });
}

// Words light up one by one; the contour lines draw from the innermost outwards, as if the land were being surveyed
function setUpStatement() {
  const section = one('[data-tr-statement]');
  if (!section) return;
  const words = SplitText.create(one('[data-tr-words]', section), { type: 'words', wordsClass: 'tr-w' }).words;
  const lines = all('.tr-ln', section);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top 60%', end: 'bottom bottom', scrub: .6 } });
  tl.fromTo(words, { opacity: .14 }, { opacity: 1, duration: .25, stagger: .1 }, 0);
  const length = tl.duration();
  tl.fromTo(lines, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: length * .5, stagger: length * .5 / lines.length, ease: 'power1.inOut' }, 0)
    .to({}, { duration: length * .15 });   // a moment to read it whole before the stage lets go
}

// Five stages around one ring, one unit of the timeline each. The arc runs from the stage's node to the next while its words
// and film hold; on the last stage it closes the ring and the line about measuring again appears.
function setUpCycle() {
  const section = one('[data-tr-cycle]');
  if (!section) return;
  const steps = all('.tr-step', section), shots = all('.tr-lens-film', section), films = shots.map(s => one('video', s));
  const nodes = all('.tr-dial-node', section), names = all('.tr-dial-names li', section);
  const arc = one('[data-tr-arc]', section), close = one('.tr-cycle-close', section), lens = one('.tr-lens', section);
  const n = steps.length;
  let active = -1, onScreen = false;

  gsap.set(steps, { autoAlpha: 0 });
  gsap.set(shots, { autoAlpha: 0 });
  gsap.set(close, { autoAlpha: 0 });

  const show = i => {
    if (i === active) return;
    active = i;
    shots.forEach((s, k) => gsap.to(s, { autoAlpha: k === i ? 1 : 0, duration: 1, ease: 'power2.inOut', overwrite: true, onComplete: () => k !== active && pause(films[k]) }));
    gsap.fromTo(films[i], { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'power2.out', overwrite: true });
    if (onScreen) play(films[i]); else load(films[i]);
    if (films[i + 1]) load(films[i + 1]);
    nodes.forEach((d, k) => d.classList.toggle('is-done', k <= i));
    names.forEach((d, k) => d.classList.toggle('is-active', k === i));
  };

  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => show(Math.min(n - 1, Math.floor(tl.time() + .08))) });
  tl.fromTo(lens, { scale: .86, autoAlpha: .4 }, { scale: 1, autoAlpha: 1, duration: .3, ease: 'power2.out' }, 0);
  steps.forEach((step, i) => {
    const words = step.children;
    tl.set(step, { autoAlpha: 1 }, i)
      .fromTo(words, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .12, stagger: .025, ease: 'power2.out' }, i)
      .fromTo(arc, { strokeDashoffset: 1 - i / n }, { strokeDashoffset: 1 - (i + 1) / n, duration: .7, ease: 'power1.inOut', immediateRender: i === 0 }, i + .12);
    if (i < n - 1) {
      tl.to(words, { autoAlpha: 0, y: -24, duration: .09, stagger: .02, ease: 'power2.in' }, i + .88)
        .set(step, { autoAlpha: 0 }, i + 1);
    }
  });
  tl.fromTo(close, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .14, ease: 'power2.out' }, n - .2)
    .to({}, { duration: .3 });   // the closed ring rests before the stage lets go

  show(0);
  ScrollTrigger.create({ trigger: one('.tr-stage', section), start: 'top top', endTrigger: section, end: 'bottom bottom', scrub: .6, animation: tl });
  // The films rest whenever the stage is off screen
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: self => { onScreen = self.isActive; if (onScreen) play(films[active]); else films.forEach(pause); },
  });
}

// Four systems, one unit each: a round aperture opens in the middle of the screen and widens until the system's film fills it,
// then its words arrive. Only the films that can be seen play.
function setUpSystems() {
  const section = one('[data-tr-systems]');
  if (!section) return;
  const stage = one('.tr-stage', section), cards = all('.tr-sys', section);
  const frames = cards.map(c => one('.tr-sys-film', c)), films = frames.map(f => one('video', f)), copies = cards.map(c => [...one('.tr-sys-copy', c).children]);
  const ring = one('.tr-aperture', section);
  const n = cards.length;
  let top = -1, onScreen = false;

  gsap.set(copies.flat(), { autoAlpha: 0 });
  gsap.set(frames, { clipPath: 'circle(0% at 50% 50%)' });
  // The system on top plays, and the one beneath it until the aperture has covered it
  const sync = (k, opening) => {
    if (k !== top) { top = k; if (films[k + 1]) load(films[k + 1]); }
    films.forEach((f, j) => { if (onScreen && (j === k || (opening && j === k - 1))) play(f); else pause(f); });
  };

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate() { const t = tl.time(), k = Math.min(n - 1, Math.floor(t)); sync(k, t - k < .5); },
  });
  cards.forEach((card, i) => {
    tl.set(card, { zIndex: i + 1 }, i)
      .fromTo(ring, { scale: .2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .12, ease: 'power2.out', immediateRender: i === 0 }, i)
      .fromTo(frames[i], { clipPath: 'circle(9% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: .5, ease: 'power2.inOut', immediateRender: false }, i + .08)
      .fromTo(ring, { scale: 1 }, { scale: 8.5, autoAlpha: 0, duration: .5, ease: 'power2.inOut', immediateRender: false }, i + .08)
      .fromTo(films[i], { scale: 1.25 }, { scale: 1, duration: .8, ease: 'power2.out' }, i + .08)
      .fromTo(copies[i], { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: .14, stagger: .035, ease: 'power2.out' }, i + .42);
    if (i < n - 1) tl.to(copies[i], { autoAlpha: 0, y: -24, duration: .08, stagger: .02, ease: 'power2.in' }, i + .9);
  });
  tl.to({}, { duration: .3 }, n - .3);   // the last system rests before the stage lets go

  sync(0, false);
  ScrollTrigger.create({ trigger: stage, start: 'top 70%', endTrigger: section, end: 'bottom bottom', scrub: .6, animation: tl });
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: self => { onScreen = self.isActive; sync(top < 0 ? 0 : top, false); },
  });
}

// Each dial closes and its unit settles as the cards come into view, one after another
function setUpReport() {
  const section = one('[data-tr-report]');
  if (!section) return;
  const units = all('.tr-unit', section);
  gsap.set(all('.tr-unit-arc', section), { strokeDashoffset: 1 });
  gsap.set(units, { autoAlpha: 0, y: 30 });
  ScrollTrigger.create({
    trigger: one('.tr-units', section), start: 'top 78%', once: true,
    onEnter: () => {
      gsap.to(units, { autoAlpha: 1, y: 0, duration: 1, stagger: .12, ease: 'power3.out' });
      gsap.to(all('.tr-unit-arc', section), { strokeDashoffset: 0, duration: 1.6, stagger: .12, ease: 'power2.inOut', delay: .15 });
      gsap.from(all('.tr-unit-value', section), { scale: .8, autoAlpha: 0, duration: 1, stagger: .12, ease: 'power3.out', delay: .35 });
    },
  });
}

// A slight drift inside the still and behind the closing film, where scrolling is smooth enough to carry it
function setUpDrift() {
  if (!fine) return;
  all('[data-tr-drift]').forEach(img => gsap.fromTo(img, { yPercent: -5 }, {
    yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));
  all('[data-tr-band-film]').forEach(el => gsap.fromTo(el, { yPercent: -6 }, {
    yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));
}


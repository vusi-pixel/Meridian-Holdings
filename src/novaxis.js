// The editorial pages (NovAxis and VXCapital): quiet motion. Every reveal plays once, on one family of easings, over short distances.
// Headings rise line by line from behind an edge, rules draw from the left, pictures are uncovered from below,
// and beside the engagement steps a single frame changes film as each step is read.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { play, pause, load } from './films.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const fine = matchMedia('(pointer: fine)').matches;   // drift effects only where a mouse or trackpad scrolls smoothly
const OUT = 'expo.out', WIPE = 'expo.inOut';

export async function setUpNovaxis(heroDelay = 0) {
  // NovAxis's serif has to be in place before lines are measured (VXCapital is set in the site's own sans-serif)
  if (!document.querySelector('.vx')) await Promise.race([document.fonts.load('400 1em "Newsreader Variable"'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});

  setUpHero(heroDelay);
  all('[data-nx-lines]').forEach(setUpLines);
  setUpFades();
  setUpRows();
  setUpReveals();
  all('[data-nx-wide]').forEach(setUpWide);
  all('[data-nx-steps]').forEach(setUpSteps);
  setUpDrift();
  ScrollTrigger.refresh();
}

function setUpHero(delay) {
  const hero = document.querySelector('.nx-hero');
  if (!hero) return;
  const title = hero.querySelector('[data-nx-title]');
  const film = hero.querySelector('video');
  const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
  gsap.set(title, { visibility: 'visible' });
  gsap.timeline({ delay, onComplete: () => split.revert() })
    .fromTo(film, { scale: 1.08 }, { scale: 1, duration: 3.2, ease: 'power2.out' }, 0)
    .fromTo(hero.querySelector('.nx-hero-logo'), { y: 16 }, { y: 0, opacity: 1, duration: 1.4, ease: OUT }, .05)
    .from(split.lines, { yPercent: 104, duration: 1.6, stagger: .1, ease: OUT }, .15)
    .to(hero.querySelector('[data-nx-rule]'), { scaleX: 1, duration: 1.8, ease: WIPE }, .55)
    .fromTo(all('.nx-hero-foot [data-nx-in]', hero), { y: 16 }, { y: 0, opacity: 1, duration: 1.4, stagger: .1, ease: OUT }, .85);

  // On the way down the words drift up and fade while the film falls slightly behind
  gsap.to(hero.querySelector('[data-nx-hero-copy]'), {
    y: -48, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: true },
  });
  if (fine) gsap.to(hero.querySelector('[data-nx-hero-film]'), { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

function setUpLines(el) {
  SplitText.create(el, {
    type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      return gsap.from(self.lines, {
        yPercent: 104, duration: 1.5, stagger: .09, ease: OUT,
        scrollTrigger: { trigger: el, start: 'top 87%', once: true },
      });
    },
  });
}

// Short pieces of text lift a little way into place; those that arrive together come in turn
function setUpFades() {
  ScrollTrigger.batch(all('[data-nx-fade]'), {
    start: 'top 90%', once: true,
    onEnter: els => gsap.fromTo(els, { y: 18 }, { y: 0, opacity: 1, duration: 1.3, stagger: .08, ease: OUT, clearProps: 'transform' }),
  });
}

// List rows: the rule above draws first, then the words follow it in
function setUpRows() {
  ScrollTrigger.batch(all('[data-nx-row]'), {
    start: 'top 90%', once: true,
    onEnter: rows => rows.forEach((row, i) => {
      const at = i * .1;
      gsap.to(row.querySelector('.nx-rule'), { scaleX: 1, duration: 1.4, ease: WIPE, delay: at });
      gsap.fromTo(all(':scope > :not(.nx-rule)', row), { y: 16 }, { y: 0, opacity: 1, duration: 1.3, stagger: .07, ease: OUT, delay: at + .25, clearProps: 'transform' });
    }),
  });
}

// Pictures are uncovered from below while they settle from slightly close
function setUpReveals() {
  ScrollTrigger.batch(all('[data-nx-reveal]'), {
    start: 'top 88%', once: true,
    onEnter: els => els.forEach((el, i) => {
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: WIPE, delay: i * .12 });
      gsap.fromTo(el.querySelector('img, video'), { scale: 1.14 }, { scale: 1, duration: 2.1, ease: OUT, delay: i * .12 });
    }),
  });
}

// The film after the introduction starts at the width of the text and opens out to the edges as it rises
function setUpWide(el) {
  const film = el.querySelector('video');
  const gutter = () => Math.max(24, (innerWidth - 1344) / 2 + 24);
  gsap.fromTo(el, { clipPath: () => `inset(0px ${gutter()}px)` }, {
    clipPath: 'inset(0px 0px)', ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 18%', scrub: true, invalidateOnRefresh: true },
  });
  gsap.fromTo(film, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
}

// Wider screens: the frame holds still beside the steps, and the step being read brings in its film from below
// (from above on the way back up). Only that film plays; the next one is fetched ahead.
function setUpSteps(section) {
  const steps = all('[data-nx-step]', section);
  const shots = all('.nx-steps-shot', section);
  const films = shots.map(s => s.querySelector('video'));
  gsap.matchMedia().add('(min-width: 64rem)', () => {
    let active = -1, onScreen = false;
    gsap.set(shots, { clipPath: 'inset(100% 0% 0% 0%)', zIndex: 0 });
    const show = (i, dir) => {
      if (i === active) return;
      const before = shots[active];
      active = i;
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      if (onScreen) play(films[i]); else load(films[i]);
      if (films[i + 1]) load(films[i + 1]);
      shots.forEach((s, k) => gsap.set(s, { zIndex: k === i ? 2 : s === before ? 1 : 0 }));
      if (!before) { gsap.set(shots[i], { clipPath: 'inset(0% 0% 0% 0%)' }); return; }
      gsap.fromTo(shots[i], { clipPath: dir < 0 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: WIPE, overwrite: 'auto',
        onComplete: () => films.forEach((f, k) => k !== active && pause(f)),
      });
      gsap.fromTo(films[i], { scale: 1.1 }, { scale: 1, duration: 1.8, ease: OUT, overwrite: 'auto' });
    };
    show(0, 1);
    const triggers = steps.map((step, i) => ScrollTrigger.create({
      trigger: step, start: 'top 55%', end: 'bottom 55%',
      onToggle: self => self.isActive && show(i, self.direction),
    }));
    // The films rest whenever the section is off screen
    triggers.push(ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: self => { onScreen = self.isActive; if (onScreen) play(films[active]); else films.forEach(pause); },
    }));
    return () => {
      triggers.forEach(t => t.kill());
      films.forEach(pause);
      steps.forEach(s => s.classList.remove('is-active'));
      gsap.set(shots, { clearProps: 'clipPath,zIndex' });
    };
  });
}

// A slight drift inside pictures and behind the closing film, where scrolling is smooth enough to carry it
function setUpDrift() {
  if (!fine) return;
  all('[data-nx-drift]').forEach(img => gsap.fromTo(img, { yPercent: -4 }, {
    yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));
  all('[data-nx-band-film]').forEach(el => gsap.fromTo(el, { yPercent: -6 }, {
    yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));
}

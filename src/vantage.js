// Vantage Properties: the immersive page. Every scene holds the screen while it plays, and scrolling drives it:
// the statement lights up word by word, five drawings build one after another over the project films,
// the topping-out film opens from a narrow slot, the portfolio travels sideways and the cost plan fills part by part.
// Scrolling back runs everything in reverse. Without motion the page reads top to bottom with every drawing complete.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { play, pause, load } from './films.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const fine = matchMedia('(pointer: fine)').matches;
const two = i => String(i + 1).padStart(2, '0');

export async function setUpVantage() {
  const page = one('.vp-x');
  if (!page) return;
  await Promise.race([document.fonts.load('330 1em "Newsreader Variable"'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  page.classList.add('vp-live');   // the scenes take their full height and start to hold the screen
  setUpHero();
  setUpPrologue();
  setUpJourney();
  setUpTopping();
  setUpPortfolio();
  setUpLedger();
  setUpDrift();
  ScrollTrigger.refresh();
}

// ---------- drawings ----------
// Lines draw from 0 to 1 (each has pathLength="1"); dashed lines, words and notes fade in once the lines are down
const strokes = el => all('.vp-ln:not(.vp-dash)', el);
const extras = el => all('.vp-dash, .vp-tx, .vp-sun', el);
function blank(el) {
  gsap.set(strokes(el), { strokeDashoffset: 1 });
  gsap.set([...extras(el), ...all('.vp-note', el)], { autoAlpha: 0 });
}
// Adds the drawing of el to a timeline, from at over span: lines overlap, one starting as the one before is under way
function build(tl, el, at, span) {
  const lines = strokes(el);
  const each = span * .34, gap = lines.length > 1 ? (span * .66) / (lines.length - 1) : 0;
  tl.to(lines, { strokeDashoffset: 0, duration: each, stagger: gap, ease: 'power1.inOut' }, at);
  tl.to(extras(el), { autoAlpha: 1, duration: span * .16, stagger: span * .04, ease: 'none' }, at + span * .5);
  tl.fromTo(all('.vp-note', el), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: span * .14, stagger: span * .07, ease: 'power2.out' }, at + span * .45);
  return tl;
}

// ---------- scenes ----------
function setUpHero() {
  const hero = one('.vp-hero');
  if (!hero) return;
  gsap.to(one('[data-vp-hero-copy]', hero), {
    y: -56, autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 25%', scrub: true },
  });
  gsap.to(one('.vp-cue i', hero), { scaleY: .25, transformOrigin: 'top', duration: 1.1, repeat: -1, yoyo: true, ease: 'sine.inOut' });
}

// The statement lights up word by word while a line runs from handover to twenty years on
function setUpPrologue() {
  const section = one('[data-vp-prologue]');
  if (!section) return;
  const words = SplitText.create(one('[data-vp-words]', section), { type: 'words', wordsClass: 'vp-w' }).words;
  const marks = all('.vp-span-mark', section);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top 55%', end: 'bottom bottom', scrub: .6 } });
  tl.fromTo(words, { opacity: .14 }, { opacity: 1, duration: .25, stagger: .1 }, 0);
  const length = tl.duration();
  tl.fromTo(one('.vp-span .vp-ln', section), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: length }, 0)
    .fromTo(marks[0], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: length * .08, ease: 'power2.out' }, 0)
    .fromTo(marks[1], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: length * .08, ease: 'power2.out' }, length * .92)
    .to({}, { duration: length * .12 });   // a moment to read it whole before the stage lets go
}

// Five chapters on one stage. Each takes one unit of the timeline: its words and drawing arrive, the drawing builds
// line by line with its notes, then everything leaves as the next chapter comes. The film behind follows the chapter.
function setUpJourney() {
  const section = one('[data-vp-journey]');
  if (!section) return;
  const chapters = all('.vp-chapter', section);
  const shots = all('.vp-journey-film', section);
  const films = shots.map(s => one('video', s));
  const rail = all('.vp-rail li', section), bar = one('[data-vp-rail]', section), count = one('[data-vp-count]', section);
  const n = chapters.length;
  let active = -1, onScreen = false;

  chapters.forEach(blank);
  gsap.set(chapters, { autoAlpha: 0 });
  gsap.set(shots, { autoAlpha: 0 });

  const show = i => {
    if (i === active) return;
    active = i;
    shots.forEach((s, k) => gsap.to(s, { autoAlpha: k === i ? 1 : 0, duration: 1.1, ease: 'power2.inOut', overwrite: true, onComplete: () => k !== active && pause(films[k]) }));
    gsap.fromTo(films[i], { scale: 1.08 }, { scale: 1, duration: 2.4, ease: 'power2.out', overwrite: true });
    if (onScreen) play(films[i]); else load(films[i]);
    if (films[i + 1]) load(films[i + 1]);
    rail.forEach((r, k) => r.classList.toggle('is-active', k === i));
    count.textContent = two(i);
  };

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate() {
      show(Math.min(n - 1, Math.floor(tl.time() + .1)));
      gsap.set(bar, { scaleX: tl.progress() });
    },
  });
  chapters.forEach((chapter, i) => {
    const words = one('.vp-chapter-text', chapter).children, plate = one('.vp-chapter-plate', chapter);
    tl.set(chapter, { autoAlpha: 1 }, i)
      .fromTo(words, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: .12, stagger: .03, ease: 'power2.out' }, i)
      .fromTo(plate, { autoAlpha: 0, scale: .96 }, { autoAlpha: 1, scale: 1, duration: .14, ease: 'power2.out' }, i);
    build(tl, plate, i + .06, .64);
    if (i < n - 1) {
      tl.to(words, { autoAlpha: 0, y: -26, duration: .09, stagger: .02, ease: 'power2.in' }, i + .88)
        .to(plate, { autoAlpha: 0, scale: 1.03, duration: .1, ease: 'power2.in' }, i + .9)
        .set(chapter, { autoAlpha: 0 }, i + 1);
    }
  });
  tl.to({}, { duration: .3 }, n - .3);   // the last chapter rests before the stage lets go

  // The sun crosses the site plan as it is drawn
  const sun = one('.vp-sun', chapters[0]);
  const arc = all('path', chapters[0]).find(p => p.getAttribute('d').startsWith('M136 112Q'));
  if (sun && arc) {
    const length = arc.getTotalLength(), at = { p: 0 };
    tl.to(at, { p: 1, duration: .5, onUpdate: () => { const pt = arc.getPointAtLength(at.p * length); sun.setAttribute('cx', pt.x); sun.setAttribute('cy', pt.y); } }, .3);
  }

  show(0);
  ScrollTrigger.create({ trigger: section, start: 'top 45%', end: 'bottom bottom', scrub: .7, animation: tl });
  // The films rest whenever the stage is off screen
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: self => { onScreen = self.isActive; if (onScreen) play(films[active]); else films.forEach(pause); },
  });
}

// A thin spire rises, then the film opens out around it from a narrow slot, and the words follow
function setUpTopping() {
  const section = one('[data-vp-topping]');
  if (!section) return;
  const slot = one('[data-vp-slot]', section);
  gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 60%', end: 'bottom bottom', scrub: .6 } })
    .fromTo(one('.vp-spire', section), { scaleY: 0 }, { scaleY: 1, duration: .3, ease: 'power2.out' }, 0)
    .fromTo(slot, { clipPath: 'inset(14% 48.5% 14% 48.5%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, .25)
    .fromTo(one('video', slot), { scale: 1.3 }, { scale: 1, duration: 1.4, ease: 'none' }, .25)
    .to(one('.vp-spire', section), { autoAlpha: 0, duration: .2 }, .7)
    .fromTo(all('[data-vp-step]', section), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .3, stagger: .12, ease: 'power2.out' }, .95)
    .to({}, { duration: .25 });
}

// Wide screens: the stage holds while the portfolio travels sideways, each drawing building as its card comes in.
// Narrower screens: the cards stack, and each drawing builds as it rises up the screen.
function setUpPortfolio() {
  const section = one('[data-vp-portfolio]');
  if (!section) return;
  const track = one('[data-vp-track]', section);
  const places = all('[data-vp-place]', section);
  const card = (place, trigger) => {
    blank(place);
    const words = all(':scope > :not(.vp-place-plate)', place);
    const tl = gsap.timeline({ scrollTrigger: trigger });
    build(tl, one('.vp-place-plate', place), 0, 1)
      .fromTo(words, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .3, stagger: .08, ease: 'power2.out' }, .35);
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 64rem)', () => {
    const distance = () => Math.max(0, track.scrollWidth - innerWidth);
    const size = () => { section.style.height = `${distance() + innerHeight}px`; };
    size();
    ScrollTrigger.addEventListener('refreshInit', size);
    const travel = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true },
    });
    places.forEach(place => card(place, { trigger: place, containerAnimation: travel, start: 'left 92%', end: 'left 40%', scrub: .6 }));
    return () => { ScrollTrigger.removeEventListener('refreshInit', size); section.style.height = ''; };
  });
  mm.add('(max-width: 63.99rem)', () => {
    places.forEach(place => card(place, { trigger: place, start: 'top 88%', end: 'top 30%', scrub: .6 }));
  });
}

// The cost plan fills part by part, each part named as it lands, and then the three promises
function setUpLedger() {
  const section = one('[data-vp-ledger]');
  if (!section) return;
  const mm = gsap.matchMedia();
  mm.add({ pinned: '(min-width: 64rem) and (min-height: 40rem)', loose: '(max-width: 63.99rem), (max-height: 39.99rem)' }, ({ conditions }) => {
    gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 65%', end: conditions.pinned ? 'bottom bottom' : 'bottom 75%', scrub: .6 } })
      .fromTo(all('.vp-bar-part i', section), { scaleX: 0 }, { scaleX: 1, duration: .3, stagger: .22, ease: 'power1.inOut' }, 0)
      .fromTo(all('.vp-bar-part span', section), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .15, stagger: .22 }, .12)
      .fromTo(one('.vp-small-print', section), { autoAlpha: 0 }, { autoAlpha: 1, duration: .15 }, .85)
      .fromTo(all('.vp-promise', section), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .25, stagger: .18, ease: 'power2.out' }, .95)
      .to({}, { duration: .2 });
  });
}

// A slight drift inside the still and behind the closing film, where scrolling is smooth enough to carry it
function setUpDrift() {
  if (!fine) return;
  all('[data-vp-drift]').forEach(img => gsap.fromTo(img, { yPercent: -5 }, {
    yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));
  all('[data-vp-band-film]').forEach(el => gsap.fromTo(el, { yPercent: -6 }, {
    yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));
}

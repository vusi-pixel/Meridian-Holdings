// Vantage Properties: the immersive page. Every scene holds the screen while it plays, and scrolling drives it:
// the statement lights up word by word, five drawings build one after another over the project films,
// the topping-out film opens from a narrow slot, ten current projects play their build and their interior in turn,
// the portfolio photographs pile up one on another and the cost plan fills part by part.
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
  setUpProjects();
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
  const rest = extras(el); if (rest.length) tl.to(rest, { autoAlpha: 1, duration: span * .16, stagger: span * .04, ease: 'none' }, at + span * .5);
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

// Ten projects, two scenes each. The stage holds the screen; every project comes in with its build film (the timelapse
// starts from the ground), half way through its scroll the words and film turn to the inside of the finished home, then the
// next project follows. Only the film on screen plays; the next one is fetched ahead.
function setUpProjects() {
  const section = one('[data-vp-projects]');
  if (!section) return;
  const stage = one('.vp-stage', section), cards = all('.vp-proj', section), shots = all('.vp-proj-film', section);
  const films = shots.map(s => one('video', s)), rail = all('.vp-proj-rail li', section), bar = one('[data-vp-proj-rail]', section), count = one('[data-vp-proj-count]', section);
  const n = cards.length;
  let active = -1, onScreen = false;

  gsap.set(cards, { autoAlpha: 0 });
  gsap.set(shots, { autoAlpha: 0 });
  const still = film => { if (film && !film.getAttribute('poster')) film.setAttribute('poster', film.dataset.poster); };
  const start = film => { if (film.readyState > 0) film.currentTime = 0; play(film); };
  const show = k => {
    if (k === active) return;
    active = k;
    shots.forEach((s, j) => gsap.to(s, { autoAlpha: j === k ? 1 : 0, duration: .9, ease: 'power2.inOut', overwrite: true, onComplete: () => j !== active && pause(films[j]) }));
    gsap.fromTo(films[k], { scale: 1.06 }, { scale: 1, duration: 2.2, ease: 'power2.out', overwrite: true });
    still(films[k]); still(films[k + 1]); still(films[k + 2]);
    if (onScreen) start(films[k]); else load(films[k]);
    if (films[k + 1]) load(films[k + 1]);
    const i = k >> 1;
    rail.forEach((r, j) => r.classList.toggle('is-active', j === i));
    count.textContent = two(i);
  };

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate() {
      const t = Math.min(n - .001, tl.time()), i = Math.floor(t);
      show(i * 2 + (t - i >= .5 ? 1 : 0));
      gsap.set(bar, { scaleX: tl.progress() });
    },
  });
  cards.forEach((card, i) => {
    const [num, name] = card.querySelectorAll('.vp-chapter-num, .vp-h2'), [build, inside] = all('.vp-proj-scene', card);
    const facts = one('.vp-proj-facts', card), progress = one('.vp-proj-progress', card), fill = one('b', progress);
    const p = parseFloat(fill.style.getPropertyValue('--p')) || 0;
    tl.set(card, { autoAlpha: 1 }, i)
      .fromTo([num, name, build, facts, progress], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .1, stagger: .025, ease: 'power2.out' }, i)
      .fromTo(inside, { autoAlpha: 0, y: 18 }, { autoAlpha: 0, y: 18, duration: .01 }, i)
      .fromTo(fill, { scaleX: 0 }, { scaleX: p, duration: .3, ease: 'power2.out' }, i + .1)
      .to(build, { autoAlpha: 0, y: -14, duration: .06, ease: 'power2.in' }, i + .47)
      .to(inside, { autoAlpha: 1, y: 0, duration: .08, ease: 'power2.out' }, i + .52);
    if (i < n - 1) {
      tl.to([num, name, inside, facts, progress], { autoAlpha: 0, y: -24, duration: .07, stagger: .015, ease: 'power2.in' }, i + .9)
        .set(card, { autoAlpha: 0 }, i + 1);
    }
  });
  tl.to({}, { duration: .25 }, n - .25);   // the last home rests before the stage lets go

  show(0);
  ScrollTrigger.create({ trigger: stage, start: 'top top', endTrigger: section, end: 'bottom bottom', scrub: .6, animation: tl });
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: self => { onScreen = self.isActive; if (onScreen) start(films[active]); else films.forEach(pause); },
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

// Four places as a pile of photographs: each slides up onto the pile and settles at its own small tilt, the prints beneath
// fan out a little and sink back into shadow, and the words beside the top print change with it. Scrolling back lifts them off.
function setUpPortfolio() {
  const section = one('[data-vp-portfolio]');
  if (!section) return;
  const stage = one('.vp-stage', section), places = all('[data-vp-place]', section);
  const photos = places.map(p => one('.vp-place-photo', p)), pics = photos.map(f => one('img', f)), words = places.map(p => [...one('.vp-place-text', p).children]);
  const n = places.length;
  let active = -1;
  const mark = k => { if (k === active) return; active = k; places.forEach((p, j) => p.classList.toggle('is-active', j === k)); };

  const tilt = places.map(p => parseFloat(p.style.getPropertyValue('--tilt')) || 0);
  // Where print j rests when it lies d prints down the pile
  const under = (j, d) => ({ x: (j % 2 ? 1 : -1) * Math.min(d, 2) * 10, y: -12 * Math.min(d, 2), scale: 1 - .035 * d, rotation: tilt[j], '--shade': Math.min(.42, .15 * d) });

  gsap.set(words.flat(), { autoAlpha: 0 });
  gsap.set(photos.slice(1), { y: () => innerHeight, rotation: 0 });
  // The first print is laid down as the stage arrives
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top top', scrub: .6 } })
    .fromTo(photos[0], { y: () => innerHeight * .35, rotation: tilt[0] - 7, scale: .92 }, { y: 0, rotation: tilt[0], scale: 1, duration: 1, ease: 'power2.out' }, 0)
    .fromTo(pics[0], { scale: 1.2 }, { scale: 1.04, duration: 1, ease: 'power2.out' }, 0)
    .fromTo(words[0], { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .45, stagger: .06, ease: 'power2.out' }, .5);
  mark(0);

  // Then one print after another, each step a screen of scroll
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => mark(Math.min(n - 1, Math.round(tl.time() + .15))) });
  for (let i = 1; i < n; i++) {
    const at = i - 1;
    tl.fromTo(words[i - 1], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -20, duration: .14, stagger: .03, ease: 'power2.in', immediateRender: false }, at)
      .fromTo(photos[i], { y: () => innerHeight * .95, x: 0, rotation: tilt[i] + (i % 2 ? 9 : -9) }, { y: 0, rotation: tilt[i], duration: .62, ease: 'power3.out' }, at)
      .fromTo(pics[i], { scale: 1.22 }, { scale: 1.04, duration: .8, ease: 'power2.out' }, at)
      .fromTo(words[i], { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .22, stagger: .04, ease: 'power2.out' }, at + .36);
    for (let j = 0; j < i; j++) tl.fromTo(photos[j], under(j, i - j - 1), { ...under(j, i - j), duration: .62, ease: 'power3.out', immediateRender: false }, at);
  }
  tl.to({}, { duration: .35 }, n - 1);   // the last print rests before the stage lets go
  ScrollTrigger.create({ trigger: stage, start: 'top top', endTrigger: section, end: 'bottom bottom', scrub: .6, animation: tl, invalidateOnRefresh: true });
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

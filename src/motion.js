import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = (selector, root = document) => [...root.querySelectorAll(selector)];

// Calls back once, the first time each element is on screen. Elements seen together arrive together.
function whenSeen(elements, callback) {
  const observer = new IntersectionObserver(entries => {
    const seen = entries.filter(e => e.isIntersecting).map(e => e.target);
    seen.forEach(el => observer.unobserve(el));
    if (seen.length) callback(seen);
  }, { rootMargin: '0px 0px -5% 0px' });
  elements.forEach(el => observer.observe(el));
}

// ---------- controls that work with or without motion ----------
export function initControls(calm) {
  const header = document.querySelector('[data-header]');
  const menu = document.querySelector('[data-menu]');
  const menuButton = document.querySelector('[data-menu-button]');
  const overHero = header.classList.contains('is-overlay');

  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    menuButton.setAttribute('aria-expanded', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    paintHeader();
  };
  menuButton.addEventListener('click', () => setMenu(menu.inert));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.inert) { setMenu(false); menuButton.focus(); }
  });
  matchMedia('(min-width: 64rem)').addEventListener('change', e => e.matches && setMenu(false));

  // The header steps aside on the way down and returns on the way up
  let last = scrollY;
  function paintHeader() {
    const y = scrollY;
    const open = !menu.inert;
    const clear = open || (overHero && y < innerHeight * .7);
    header.classList.toggle('is-overlay', clear);
    header.classList.toggle('dark', clear);
    if (Math.abs(y - last) > 6 || y < 80) {
      header.classList.toggle('is-hidden', !open && y > last && y > 120);
      last = y;
    }
  }
  addEventListener('scroll', paintHeader, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  paintHeader();

  all('[data-form]').forEach(setUpForm);
  all('[data-slider]').forEach(el => setUpSlider(el, calm));
  all('[data-files]').forEach(setUpFiles);

  const company = new URLSearchParams(location.search).get('company');
  const select = document.getElementById('company');
  if (company && select?.querySelector(`option[value="${CSS.escape(company)}"]`)) select.value = company;
}

function setUpForm(form) {
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('button');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    button.disabled = true;
    status.textContent = 'Sending…';
    const { thanks } = form.dataset;
    const entry = new FormData(form);
    try {
      const res = await fetch(form.dataset.form, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(entry)) }).catch(err => { if (!thanks) throw err; });
      let done = res?.ok, message = (await res?.json().catch(() => null))?.message;
      // On Netlify, an entry the database could not take goes to Netlify Forms, so it is never lost
      if (thanks && !done && ![400, 429].includes(res?.status)) {
        done = (await fetch('/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(entry) })).ok;
        message = done ? thanks : '';
      }
      status.textContent = message || (res?.status === 429 ? 'That is a lot of messages. Please wait a minute and try again.' : 'That did not go through. Please try again in a moment.');
      if (done) form.reset();
    } catch {
      status.textContent = 'That did not go through. Check your connection and try again.';
    } finally {
      button.disabled = false;
    }
  });
}

function setUpSlider(el, calm) {
  const slides = all('[data-slide]', el);
  const dots = [...el.querySelector('[data-dots]').children];
  let index = 0;
  let busy = false;

  const mark = () => {
    dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
    slides.forEach((s, i) => { s.inert = i !== index; });
  };
  const go = dir => {
    if (busy) return;
    busy = true;
    const from = slides[index];
    index = (index + dir + slides.length) % slides.length;
    const to = slides[index];
    mark();
    const time = calm ? 0 : 1.2;
    // The next slide is uncovered while both pictures drift the same way
    gsap.set(to, { zIndex: 2, autoAlpha: 1 });
    gsap.set(from, { zIndex: 1 });
    gsap.timeline({
      defaults: { duration: time, ease: 'power3.inOut' },
      onComplete: () => { gsap.set(from, { autoAlpha: 0 }); gsap.set(to, { zIndex: 1 }); busy = false; },
    })
      .fromTo(to, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0%)' }, 0)
      .fromTo(to.querySelector('img'), { xPercent: 25 * dir, scale: 1.15 }, { xPercent: 0, scale: 1 }, 0)
      .fromTo(from.querySelector('img'), { xPercent: 0 }, { xPercent: -15 * dir }, 0)
      .fromTo(to.querySelector('[data-caption]'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: time * .6, ease: 'power3.out' }, time * .6);
  };

  // Advances by itself until someone takes over, and never while being read closely
  let auto;
  let inView = false;
  const stop = () => { clearInterval(auto); auto = null; };
  if (!calm) {
    auto = setInterval(() => inView && !document.hidden && !el.matches(':hover, :focus-within') && go(1), 6000);
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: .5 }).observe(el);
  }
  el.querySelector('[data-prev]').addEventListener('click', () => { stop(); go(-1); });
  el.querySelector('[data-next]').addEventListener('click', () => { stop(); go(1); });
  mark();
}

// The companies as files: the one under the mouse, tapped or reached with the keyboard is selected. The rest is done in the styles
function setUpFiles(drawer) {
  const files = all('[data-file]', drawer);
  const select = file => {
    const at = files.indexOf(file);   // -1 when none is selected
    files.forEach((f, i) => { f.classList.toggle('is-selected', i === at); f.classList.toggle('is-behind', i < at); });
    drawer.classList.toggle('is-open', at >= 0);
  };
  files.forEach(file => {
    let firstTap = false;   // without a mouse, the first tap selects the file and the next one opens the company
    file.addEventListener('pointerenter', e => e.pointerType === 'mouse' && select(file));
    file.addEventListener('pointerdown', e => { firstTap = e.pointerType !== 'mouse' && !file.classList.contains('is-selected'); });
    file.addEventListener('focusin', () => select(file));
    file.addEventListener('click', e => { if (firstTap) e.preventDefault(); firstTap = false; select(file); });
  });
  if (drawer.dataset.files !== 'closed') return;
  // The small drawer closes again as soon as it is left
  drawer.addEventListener('pointerleave', e => e.pointerType === 'mouse' && select());
  drawer.addEventListener('focusout', e => drawer.contains(e.relatedTarget) || select());
  addEventListener('pointerdown', e => drawer.contains(e.target) || select());
}

// ---------- scroll and entrance motion ----------
export async function initMotion({ heroDelay = 0 } = {}) {
  await document.fonts.ready;

  const lenis = new Lenis({ lerp: .11, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  setUpHero(heroDelay);

  // Headings rise line by line from behind an edge
  all('[data-lines]').forEach(el => {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
      onSplit(self) {
        gsap.set(el, { visibility: 'visible' });
        const reveal = gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: .1, ease: 'power4.out', paused: true });
        whenSeen([el], () => reveal.play());
        return reveal;
      },
    });
  });

  // Statements fill in word by word as they are read
  all('[data-fill]').forEach(el => {
    const { words } = SplitText.create(el, { type: 'words' });
    gsap.fromTo(words, { opacity: .18 }, {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: .6 },
    });
  });

  // Everything else lifts into place, staggered when several arrive together
  gsap.set('[data-rise]', { y: 28 });
  whenSeen(all('[data-rise]'), els => gsap.to(els, {
    opacity: 1, y: 0, duration: 1, stagger: .08, ease: 'power3.out', clearProps: 'transform',
  }));

  all('[data-zoom="scroll"]').forEach(img => gsap.fromTo(img, { scale: 1.28 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'center 45%', scrub: true },
  }));
  all('[data-zoom="load"]').forEach(img => {
    gsap.fromTo(img.parentElement, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' });
    gsap.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.9, ease: 'power3.out' });
  });

  all('[data-marquee]').forEach(setUpMarquee);
  all('[data-arc]').forEach(setUpArc);
  // The files come up out of the drawer one after the other
  all('[data-files=""]').forEach(drawer => gsap.from(all('[data-file]', drawer), {
    y: 260, duration: 1.2, stagger: .13, ease: 'power3.out', clearProps: 'transform',
    scrollTrigger: { trigger: drawer, start: 'top 78%', once: true },
  }));

  const letters = all('[data-wordmark] [data-letter]');
  if (letters.length) gsap.set(letters, { y: 110 });
  whenSeen(all('[data-wordmark]'), () => gsap.to(letters, { y: 0, duration: 1.3, stagger: .06, ease: 'power4.out' }));

  // The companies together: on every company's page and on Home. It comes first, because it decides how tall its section is
  if (document.querySelector('[data-together]')) (await import('./together.js')).setUpTogether(lenis);
  // The company pages have their own scenes, loaded only there
  if (document.querySelector('.nx')) (await import('./novaxis.js')).setUpNovaxis(heroDelay);
  else if (document.querySelector('.vp-x')) (await import('./vantage.js')).setUpVantage();
  else if (document.querySelector('.tr-x')) (await import('./terra.js')).setUpTerra();
  else if (document.querySelector('.st-x')) (await import('./straton/index.js')).setUpStraton(lenis);
  else if (document.querySelector('.co')) (await import('./company.js')).setUpCompany();

  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

function setUpHero(delay) {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const title = hero.querySelector('[data-hero-title]');
  const video = hero.querySelector('[data-hero-video]');
  if (!title) return;
  const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
  gsap.set(title, { visibility: 'visible' });
  const opening = gsap.timeline({ delay, onComplete: () => split.revert() });
  if (video) opening.fromTo(video, { scale: 1.2 }, { scale: 1, duration: 2.6, ease: 'power3.out' }, 0);
  opening.from(split.lines, { yPercent: 110, duration: 1.2, stagger: .12, ease: 'power4.out' }, .25)
    .fromTo('[data-hero-item]', { y: 28 }, { y: 0, opacity: 1, duration: 1, stagger: .12, ease: 'power3.out' }, .6);
  const files = all('[data-file]', hero);
  if (files.length) opening.from(files, { y: 130, duration: 1.2, stagger: .13, ease: 'power3.out', clearProps: 'transform' }, .8);
  // The film drifts as the page scrolls; on touch screens it stays put, where that drift would judder
  if (video && matchMedia('(pointer: fine)').matches) gsap.to(video, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  if (hero.querySelector('[data-bob]')) gsap.to('[data-bob]', { y: 5, duration: .9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
}

function setUpMarquee(el) {
  const loop = gsap.to(el.children, { xPercent: -100, duration: 42, ease: 'none', repeat: -1 });
  // It comes to rest while the mouse is on it
  let held = false;
  const hold = on => { held = on; gsap.to(loop, { timeScale: on ? 0 : 1, duration: on ? .5 : 1, overwrite: true }); };
  el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && hold(true));
  el.addEventListener('pointerleave', () => held && hold(false));
  // Scrolling nudges it along, then it settles back to its own pace
  ScrollTrigger.create({
    trigger: el, start: 'top bottom', end: 'bottom top',
    onUpdate: self => {
      if (held) return;
      const push = 1 + Math.min(4, Math.abs(self.getVelocity()) / 500);
      gsap.to(loop, { timeScale: push, duration: .2, overwrite: true });
      gsap.to(loop, { timeScale: 1, duration: 1.2, delay: .2 });
    },
  });
}

function setUpArc(svg) {
  const path = svg.querySelector('path');
  const dot = svg.querySelector('[data-dot]');
  const length = path.getTotalLength();
  const at = { p: 0 };
  gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, {
    strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: svg, start: 'top 80%', once: true },
  });
  gsap.to(at, {
    p: 1, duration: 2.6, ease: 'sine.inOut', repeat: -1, repeatDelay: .4,
    scrollTrigger: { trigger: svg, start: 'top 80%', toggleActions: 'play pause resume pause' },
    onUpdate() {
      const { x, y } = path.getPointAtLength(at.p * length);
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      dot.style.opacity = Math.sin(at.p * Math.PI) ** .5;
    },
  });
}

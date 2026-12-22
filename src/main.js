import { initControls, initMotion } from './motion.js';

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

initControls(calm);
window.siteReady = true;

// The hero film is only fetched once the splash has gone, so the two never compete for a phone's connection.
// Upright screens get a lighter, upright cut of it.
const heroFilm = document.querySelector('[data-hero-video]');
const playHero = () => {
  if (!heroFilm || heroFilm.src) return;
  heroFilm.src = `/media/hero${innerWidth < innerHeight ? '-phone' : ''}.mp4`;
  heroFilm.play().catch(() => {});   // if it cannot play, the still picture stays
};
const start = heroDelay => { playHero(); if (!calm) initMotion({ heroDelay }); };

if (root.classList.contains('splashing')) {
  // Until the splash lifts away, the keyboard cannot reach the page behind it. Then the page begins to move.
  const behind = [...document.querySelectorAll('body > :not(#splash, script)')].filter(el => !el.inert);
  const cover = on => behind.forEach(el => { el.inert = on; });
  cover(true);
  document.addEventListener('splash:done', () => { cover(false); start(.35); }, { once: true });
  import('./film.js').then(({ playFilm }) => playFilm()).catch(() => {
    root.classList.remove('splashing');
    cover(false);
    start(0);
  });
} else {
  start(0);
}

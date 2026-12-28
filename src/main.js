import { initControls, initMotion } from './motion.js';
import { startHero, watchFilms } from './films.js';

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

initControls(calm);
window.siteReady = true;
// A company page's own motion is fetched while its splash plays, so it is ready the moment the splash lifts
if (!calm && document.querySelector('.nx')) import('./novaxis.js').catch(() => {});
if (!calm && document.querySelector('.vp-x')) import('./vantage.js').catch(() => {});
if (!calm && document.querySelector('.tr-x')) import('./terra.js').catch(() => {});
if (!calm && document.querySelector('.st-x')) import('./straton/index.js').catch(() => {});
if (!calm && document.querySelector('[data-together]')) import('./together.js').catch(() => {});
// Straton's drill works with or without motion
if (document.querySelector('[data-st-drill]')) import('./straton/drill.jsx').then(({ mountDrill }) => mountDrill(calm)).catch(() => {});

// The films are only fetched once the splash has gone, so they never compete with it for a phone's connection.
// With reduced motion the section films keep their stills.
const start = heroDelay => {
  startHero();
  if (calm) return;
  watchFilms();
  initMotion({ heroDelay });
};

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

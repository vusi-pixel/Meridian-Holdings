// Background films. Each one shows its still until it comes near the screen, then loads, and plays only while it is on screen.
// Upright screens get the lighter upright cut, named with -phone.
const upright = () => innerWidth < innerHeight;
const source = video => `${video.dataset.src}${upright() ? '-phone' : ''}.mp4`;

export function load(video) {
  if (video.getAttribute('src')) return;
  video.preload = 'auto';
  video.src = source(video);
}

export function play(video) {
  load(video);
  if (video.paused) video.play().catch(() => {});   // if it cannot play, the still stays
}

export const pause = video => { if (!video.paused) video.pause(); };

// Films a section looks after itself (the stacked chapters) are left out
export function watchFilms(root = document) {
  const films = [...root.querySelectorAll('[data-bg-film]:not([data-bg-film="chapter"])')];
  const near = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && load(e.target)), { rootMargin: '100% 0px' });
  const seen = new IntersectionObserver(entries => entries.forEach(e => (e.isIntersecting ? play(e.target) : pause(e.target))));
  films.forEach(v => { near.observe(v); seen.observe(v); });
}

// The hero film waits for the splash to finish, then stops whenever it is scrolled out of sight
export function startHero() {
  const video = document.querySelector('[data-hero-video]');
  if (!video || video.getAttribute('src')) return;
  play(video);
  new IntersectionObserver(([e]) => (e.isIntersecting ? play(video) : pause(video))).observe(video);
}

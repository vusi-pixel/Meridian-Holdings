import gsap from 'gsap';

/*
 * Plays the film of the page, then lifts away while the last frame is still on screen.
 * The film starts once enough of it has arrived to play without stopping. When it cannot play
 * (slow connection, blocked or missing), the finished logo is shown for a moment instead.
 * The films are made by the code in brand/source.
 */
const PATIENCE = 3000;     // milliseconds a slow connection gets to load enough of the film
const STALL = 1500;        // milliseconds the picture may freeze before the page opens anyway
const HOLD = 1200;         // milliseconds the finished logo stays when there is no film

export function playFilm() {
  const root = document.documentElement;
  const splash = document.getElementById('splash');
  const video = splash.querySelector('video');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const openAt = Number(video.dataset.open);   // seconds into the film: the logo has been still for a moment
  let gone = false, replaced = false;

  const leave = () => {
    if (gone) return;
    gone = true;
    document.dispatchEvent(new CustomEvent('splash:done'));
    splash.inert = true;
    gsap.to(splash, {
      ...(calm ? { autoAlpha: 0, duration: .3 } : { yPercent: -114, duration: 1, ease: 'power3.inOut' }),
      onComplete: () => { root.classList.remove('splashing'); video.removeAttribute('src'); video.load(); },
    });
  };

  addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
  if (calm) return setTimeout(leave, HOLD);   // the page has already set the finished logo

  const showLogo = () => {
    if (gone || replaced) return;
    replaced = true;
    const logo = new Image();
    logo.onerror = leave;
    logo.onload = () => {
      if (gone) return;
      video.removeAttribute('src');
      video.load();
      video.poster = logo.src;
      gsap.from(video, { opacity: 0, duration: .5, ease: 'power1.out' });
      setTimeout(leave, HOLD + 500);
    };
    logo.src = `${video.dataset.film}.webp`;
    setTimeout(leave, PATIENCE);
  };

  let shown = 0, since;
  const watch = now => {
    if (since === undefined || video.currentTime !== shown) { shown = video.currentTime; since = now; }
    if (shown >= openAt || video.ended || now - since > STALL) leave();
    else if (!gone) requestAnimationFrame(watch);
  };

  const late = setTimeout(showLogo, PATIENCE);
  const enough = () => video.readyState === 4 || (video.buffered.length && video.buffered.end(video.buffered.length - 1) >= openAt);
  const start = () => {
    if (gone || replaced) return;
    if (!enough()) return setTimeout(start, 50);
    clearTimeout(late);
    video.play().then(() => requestAnimationFrame(watch), showLogo);
  };

  // Asking the film to play is what makes every browser load it, iPhones included.
  // Its first frame is empty, so it can wait there until enough has arrived.
  video.addEventListener('error', showLogo, { once: true });
  video.play().then(() => { if (!enough()) video.pause(); start(); }, showLogo);
}

import gsap from 'gsap';

/*
 * Plays the film of the page, then lifts away while the last frame is still on screen.
 * The whole film is downloaded first (it is 1-4 MB) and played from memory, so it cannot stop halfway:
 * phones, iPhones above all, buffer very little of a video that is waiting to play. When it cannot play
 * (slow connection, blocked or missing), the finished logo is shown for a moment instead.
 * The films are made by the code in brand/source.
 */
const PATIENCE = 4000;     // milliseconds a slow connection gets to download the film
const STALL = 1500;        // milliseconds the picture may freeze before the page opens anyway
const HOLD = 1200;         // milliseconds the finished logo stays when there is no film

export function playFilm() {
  const root = document.documentElement;
  const splash = document.getElementById('splash');
  const video = splash.querySelector('video');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const openAt = Number(video.dataset.open);   // seconds into the film: the logo has been still for a moment
  let gone = false, replaced = false;

  let memory;
  const forget = () => { video.removeAttribute('src'); video.load(); if (memory) URL.revokeObjectURL(memory); };

  const leave = () => {
    if (gone) return;
    gone = true;
    document.dispatchEvent(new CustomEvent('splash:done'));
    splash.inert = true;
    gsap.to(splash, {
      ...(calm ? { autoAlpha: 0, duration: .3 } : { yPercent: -114, duration: 1, ease: 'power3.inOut' }),
      onComplete: () => { root.classList.remove('splashing'); forget(); },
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
      forget();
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
  video.addEventListener('error', showLogo, { once: true });
  (window.splashFilm ?? Promise.reject(new Error('no film'))).then(film => {
    if (gone || replaced) return;
    clearTimeout(late);
    video.src = memory = URL.createObjectURL(film);
    return video.play().then(() => requestAnimationFrame(watch));
  }).catch(showLogo);
}

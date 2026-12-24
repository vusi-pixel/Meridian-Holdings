import { LOGO } from '../src/logo-paths.js';
import { COMPANY_LOGOS } from '../src/company-logos.js';
import { site, companies } from './content.js';

export const list = (items, fn) => items.map(fn).join('');

const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  link: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M9 6h6M7.5 8.6l3 6.8M16.5 8.6l-3 6.8"/>',
  flag: '<path d="M5 21V4h13l-3 4.5 3 4.5H5"/>',
  eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
export const icon = (name, cls = 'size-6') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${ICONS[name]}</svg>`;

// ---------- logo ----------
const letters = (() => {
  let x = 281 - LOGO.meridian[0].lsb;
  return LOGO.meridian.map(g => {
    const at = x;
    x += g.adv;
    return `<g transform="translate(${at.toFixed(2)} 216)"><path data-letter d="${g.d}"/></g>`;
  }).join('');
})();
export const logo = cls => `<svg class="${cls}" viewBox="24 70 760 191" aria-hidden="true"><path fill="currentColor" d="${LOGO.navy}"/><path class="fill-ring" fill-rule="evenodd" d="${LOGO.blue}"/><g fill="currentColor">${letters}</g></svg>`;
const bigWordmark = `<svg class="block w-full" viewBox="279 118 506 100" aria-hidden="true" data-wordmark><g fill="currentColor">${letters}</g></svg>`;

// ---------- company logos ----------
// The outlines are written once per page; every logo on the page refers back to them
// [colour, outline] is filled; [colour, line, width, "round"?] is drawn as a line of that width (Terra)
const shapes = parts => list(parts, ([paint, d, width, round]) => width
  ? `<path fill="none" stroke="${paint}" stroke-width="${width}"${round ? ' stroke-linecap="round" stroke-linejoin="round"' : ''} d="${d}"/>`
  : `<path fill="${paint}" d="${d}"/>`);
export const logoLibrary = `<svg class="absolute size-0" aria-hidden="true"><defs>${list(Object.entries(COMPANY_LOGOS), ([slug, l]) => `<g id="${slug}-mark">${shapes(l.mark)}</g><g id="${slug}-word">${shapes(l.word)}</g>`)}</defs></svg>`;

// The full logos share one frame, so they line up at the same size; a wider logo (Vantage) brings its own
export const companyLogo = (c, cls = 'h-14') =>
  `<svg class="company-logo ${cls}" viewBox="${COMPANY_LOGOS[c.slug].box ?? '1046 706 1748 620'}" role="img" aria-label="${c.name}"><use href="#${c.slug}-mark"/><use href="#${c.slug}-word"/></svg>`;
export const companyMark = (c, cls = 'h-6') =>
  `<svg class="company-logo ${cls}" viewBox="${COMPANY_LOGOS[c.slug].markBox}" aria-hidden="true"><use href="#${c.slug}-mark"/></svg>`;
export const markAndName = (c, cls = 'h-5') =>
  `<span class="inline-flex items-center gap-2.5"><span class="grid w-6 shrink-0 place-items-center">${companyMark(c, cls)}</span>${c.name}</span>`;

// ---------- building blocks ----------
export const eyebrow = (text, center, attr = 'data-rise') =>
  `<p ${attr} class="mb-4 flex items-center gap-2 text-[15px] ${center ? 'justify-center' : ''}"><svg class="h-3 w-3.5 fill-ring" viewBox="0 0 14 12" aria-hidden="true"><path d="M7 0l7 12h-3.5L7 5.5 3.5 12H0z"/></svg>${text}</p>`;

export const button = (href, label) =>
  `<a href="${href}" class="btn"><span class="btn-label">${label}</span><span class="btn-tile">${icon('arrow', 'size-4')}${icon('arrow', 'size-4')}</span></a>`;

export const tags = (items, cls = 'bg-mist') =>
  `<ul class="flex flex-wrap gap-2">${list(items, t => `<li class="${cls} px-3 py-1.5 text-sm">${t}</li>`)}</ul>`;

// motion: 'scroll' settles from a close-up as you scroll, 'load' does it on arrival, '' keeps still
export const image = (name, { alt = '', cls = '', motion = 'scroll' } = {}) =>
  `<div class="overflow-hidden bg-mist ${cls}"><img src="/media/${name}.webp" alt="${alt}" class="size-full object-cover" ${motion ? `data-zoom="${motion}"` : ''} ${motion === 'load' ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></div>`;

export const sectionHead = (label, title) =>
  `<div class="mx-auto mb-12 max-w-3xl text-center md:mb-16">${eyebrow(label, true)}<h2 data-lines class="h2">${title}</h2></div>`;

export const pageHead = (label, title, intro = '') =>
  `<div class="wrap pt-32 pb-10 md:pt-40 md:pb-14">${label ? eyebrow(label) : ''}<h1 data-lines class="h1 max-w-4xl">${title}</h1>${intro ? `<p data-rise class="lead mt-6 max-w-2xl">${intro}</p>` : ''}</div>`;

export const formatDate = d =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// ---------- header and footer ----------
const NAV = [['/', 'Home'], ['/about', 'About'], ['/companies', 'Companies'], ['/work', 'Work'], ['/insights', 'Insights']];
const current = (href, path) =>
  (href === path || (href !== '/' && path.startsWith(`${href}/`)) ? 'aria-current="page"' : '');

export const header = path => `
<a href="#site" class="skip-link">Skip to content</a>
<header data-header class="site-header ${path === '/' || /^\/companies\/[^/]+$/.test(path) ? 'is-overlay dark' : ''}">
  <div class="wrap flex h-20 items-center justify-between">
    <a href="/" aria-label="Meridian Holdings, home">${logo('h-9 w-auto')}</a>
    <nav aria-label="Main" class="hidden items-center gap-8 lg:flex">
      ${list(NAV, ([h, l]) => `<a href="${h}" ${current(h, path)} class="nav-link">${l}</a>`)}
      ${button('/contact', 'Contact us')}
    </nav>
    <button type="button" data-menu-button aria-expanded="false" aria-controls="menu" class="menu-button lg:hidden"><span class="sr-only">Menu</span><i></i><i></i></button>
  </div>
</header>
<div id="menu" data-menu class="menu dark" inert>
  <nav aria-label="Mobile" class="wrap flex h-full flex-col justify-center gap-5">
    ${list([...NAV, ['/contact', 'Contact']], ([h, l]) => `<a href="${h}" ${current(h, path)} class="text-4xl font-medium tracking-tight aria-[current]:text-sky">${l}</a>`)}
  </nav>
</div>`;

const column = (title, links, path) =>
  `<div><h2 class="mb-5 text-sky">${title}</h2><ul class="space-y-3">${list(links, ([h, l]) => `<li><a class="foot-link" href="${h}" ${current(h, path)}>${l}</a></li>`)}</ul></div>`;

export const footer = path => {
  const social = Object.entries(site.social).filter(([, url]) => url);
  return `
<footer class="dark bg-navy text-white">
  <div class="wrap pt-20 pb-8">
    <div class="grid gap-12 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_2fr]">
      ${column('Pages', [...NAV, ['/contact', 'Contact']], path)}
      ${column('Companies', companies.map(c => [`/companies/${c.slug}`, markAndName(c)]), path)}
      ${column('Resources', [['/faq', 'Questions'], ['/reviews', 'Client stories'], ['/privacy', 'Privacy'], ['/terms', 'Terms']], path)}
      <div class="sm:col-span-3 lg:col-span-1 lg:border-l lg:border-white/15 lg:pl-12">
        <h2 class="mb-3 text-xl">Hear from the group</h2>
        <p class="mb-6 max-w-md text-white/75">New articles and news from the group, sent now and then.</p>
        <form data-form="/api/newsletter" class="max-w-md">
          <div class="flex border border-white/40 focus-within:border-sky">
            <label class="sr-only" for="news-email">Email address</label>
            <input id="news-email" name="email" type="email" required maxlength="200" autocomplete="email" placeholder="Email address" class="min-w-0 flex-1 bg-transparent px-4 py-3 outline-none placeholder:text-white/60">
            <button class="grid w-12 cursor-pointer place-items-center bg-orbit transition-colors hover:bg-white hover:text-navy" aria-label="Subscribe">${icon('arrow', 'size-5')}</button>
          </div>
          <p data-status role="status" class="mt-3 min-h-6 text-sm text-sky"></p>
        </form>
        ${social.length ? `<p class="flex gap-5">${list(social, ([name, url]) => `<a class="foot-link capitalize" href="${url}">${name}</a>`)}</p>` : ''}
      </div>
    </div>
    <p class="mt-14 max-w-3xl text-sm text-white/70">${site.riskNote}</p>
    <div class="mt-10 overflow-hidden border-t border-white/15 pt-10">${bigWordmark}</div>
    <p class="mt-8 text-sm text-white/70">© 2026 Meridian Holdings</p>
  </div>
</footer>`;
};

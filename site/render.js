import { header, footer, logoLibrary } from './parts.js';
import { companies } from './content.js';
import { routes, missing } from './pages.js';

// The group's film plays on Home, a company's film on its own page.
// backdrop: the colour of the first frame, so nothing flashes. open: seconds into the film when the page appears.
// upright: windows narrower than this (width / height) get the upright version, so the logo always fits.
const FILMS = {
  meridian: { backdrop: '#03060f', open: 5.65, upright: 1.15 },
  novaxis: { backdrop: '#070b11', open: 5.2, upright: .9 },
  vxcapital: { backdrop: '#fcfcfe', open: 5.2, upright: .9 },
  neon: { backdrop: '#04050c', open: 5.2, upright: .9 },
  vantage: { backdrop: '#030507', open: 5.2, upright: .9 },
  terra: { backdrop: '#edefea', open: 5.2, upright: .9 },
  straton: { backdrop: '#090b0e', open: 7.05, upright: .9 },   // still from 6.5: its page is built behind it (src/straton/index.js)
};
const film = ({ slug, name }) => `<div id="splash" class="fixed inset-0 z-50" style="background:${FILMS[slug].backdrop}" role="img" aria-label="${name}">
  <video muted playsinline preload="none" tabindex="-1" data-film="/media/splash/${slug}" data-open="${FILMS[slug].open}"></video>
  <script>
    // Starts downloading the whole film at once, but only when it is going to play (see src/film.js)
    if (document.documentElement.classList.contains('splashing')) {
      const v = document.currentScript.previousElementSibling, name = v.dataset.film += innerWidth < innerHeight * ${FILMS[slug].upright} ? '-phone' : '';
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) v.poster = name + '.webp';
      else {
        window.splashFilm = fetch(name + '.mp4').then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
        window.splashFilm.catch(() => {});   // a film that fails is handled in src/film.js; this keeps the console quiet
      }
    }
  </script></div>`;

// Fills the index.html template for one page
export function render(path, template) {
  const route = routes.find(r => r.path === path);
  const page = route ?? missing;
  const owner = path === '/' ? { slug: 'meridian', name: 'Meridian Holdings' } : companies.find(c => path === `/companies/${c.slug}`);
  const html = template
    .replace('<!--title-->', () => (page.title ? `${page.title} | Meridian Holdings` : 'Meridian Holdings'))
    .replace('<!--description-->', () => page.description)
    .replace('<!--app-->', () => `${owner ? film(owner) : ''}${logoLibrary}${header(page.path)}<main id="site">${page.body()}</main>${footer(page.path)}`);
  return { status: route ? 200 : 404, html };
}

export { routes, missing };

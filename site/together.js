// The companies together: what each one gives the others, and what it gets back.
// On a company's page, a globe carries that company on one half while the other five arrive on the other half, one after another.
// On Home, one example passes through all six companies and comes back to the first.
// The words are in site/content.js; the globe and the scrolling are in src/together.js. Without them every pair shows a still globe of its own.
import { companies, gives, together as texts, owner, valley } from './content.js';
import { companyLogo, companyMark, logo, eyebrow, button, icon, list } from './parts.js';

const bySlug = slug => companies.find(c => c.slug === slug);
const short = c => c.name.split(' ')[0];

// Each page keeps its own lettering
const editorial = { cls: 'nx-ink', label: t => `<p class="nx-label">${t}</p>`, h2: 'nx-h2', h4: 'nx-row-title', p: 'nx-body' };
const plain = { cls: '', label: t => eyebrow(t, false, ''), h2: 'h2', h4: 'tg-h4', p: 'tg-p' };
const LOOKS = {
  novaxis: editorial,
  vxcapital: editorial,
  neon: plain,
  vantage: { cls: '', label: t => `<p class="vp-label">${t}</p>`, h2: 'vp-h2', h4: 'vp-h4', p: 'vp-body' },
  terra: { cls: '', label: t => `<p class="tr-label">${t}</p>`, h2: 'tr-h2', h4: 'tr-h4', p: 'tr-body' },
  straton: { cls: '', attr: 'data-st-solid', label: t => `<p class="st-label">${t}</p>`, h2: 'st-h1', h4: 'st-h2', p: 'st-body' },
};

const label = (from, to) => `<p class="tg-label">${companyMark(from, 'tg-mark')}<span>${short(from)} gives ${short(to)}</span></p>`;
const disc = slugs => `<div class="tg-disc" aria-hidden="true">${list(slugs, s => `<span class="tg-face tg-face-${s}"><img src="/media/together/${s}-s.webp" alt="" width="640" height="640" loading="lazy" decoding="async"></span>`)}</div>`;
const who = c => `<h3 class="tg-who"><a href="/companies/${c.slug}">${companyLogo(c, 'tg-logo')}<span class="tg-field">${c.field}</span></a></h3>`;
const stage = (others, id) => `
    <div class="tg-stage">
      <div class="tg-globe"><canvas data-tg-globe aria-hidden="true"></canvas></div>
      <nav class="tg-index" aria-label="Go to a company">${list(others, c => `<a href="#${id}-${c.slug}" aria-label="${c.name}">${companyMark(c, 'tg-mark')}</a>`)}</nav>
    </div>`;
const head = (look, name, title, intro) => `<div class="tg-head">${look.label(name)}<h2 id="together" data-lines class="${look.h2}">${title}</h2><p data-rise class="tg-intro ${look.p}">${intro}</p></div>`;

export const together = c => {
  const look = LOOKS[c.slug], t = texts[c.slug], five = t.order.map(bySlug);
  const says = (from, to) => { const [h, p] = gives[`${from.slug}>${to.slug}`]; return `${label(from, to)}<h4 class="${look.h4}">${h}</h4><p class="${look.p}">${p}</p>`; };
  return `
<section class="tg tg-${c.slug} dark ${look.cls}" data-together="company" data-worlds="${[c.slug, ...t.order].join(' ')}" ${look.attr ?? ''} aria-labelledby="together">
  <div class="tg-hold">
    ${head(look, 'Across the group', t.title, t.intro)}${stage(five, 'with')}
    <ol class="tg-list">${list(five, x => `
      <li class="tg-pair" id="with-${x.slug}">
        ${disc([c.slug, x.slug])}${who(x)}
        <div class="tg-give">${says(c, x)}</div>
        <div class="tg-get">${says(x, c)}<a class="tg-visit" href="/companies/${x.slug}">Visit ${short(x)}${icon('arrow', 'size-4')}</a></div>
      </li>`)}
    </ol>
    <div class="tg-end"><span role="img" aria-label="Meridian Holdings">${logo('h-9 w-auto')}</span><p class="${look.h2}">${owner.title}</p><p class="${look.p}">${owner.p}</p><div>${button('/companies', owner.link)}</div></div>
  </div>
</section>`;
};

export const oneValley = () => {
  const six = valley.steps.map(s => bySlug(s.slug));
  return `
<section class="tg tg-group dark" data-together="group" data-worlds="${six.map(c => c.slug).join(' ')}" aria-labelledby="together">
  <div class="tg-hold">
    ${head(plain, valley.label, valley.title, valley.intro)}${stage(six, 'step')}
    <ol class="tg-list">${list(valley.steps, (s, i) => `
      <li class="tg-pair" id="step-${s.slug}">
        ${disc([s.slug])}${who(six[i])}
        <div class="tg-give"><p class="tg-label tg-verb"><span>${six[i].verb}</span></p><p class="tg-p">${s.p}</p></div>
        <div class="tg-get">${label(six[i], six[(i + 1) % six.length])}<h4 class="tg-h4">${s.hands[0]}</h4><p class="tg-p">${s.hands[1]}</p></div>
      </li>`)}
    </ol>
  </div>
</section>`;
};

// Terra Systems: an AgriTech company, drawn like a field survey sheet. Chalk paper, deep green and fine contour lines,
// the same lines the splash film draws over the land. The season turns on one stage as you scroll, each farm system opens
// through a round aperture, and the four harvest figures close the story. The motion is in src/terra.js.
// Without motion (or before the script runs) every scene reads top to bottom, complete.
import { work, insights } from './content.js';
import { button, companyLogo, list } from './parts.js';
import { together } from './together.js';

const film = (name, cls, attr = 'data-bg-film', loop = true) =>
  `<video ${attr} data-src="/media/${name}" class="${cls}" poster="/media/${name}.webp" muted ${loop ? 'loop ' : ''}playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`;
const two = i => String(i + 1).padStart(2, '0');

// ---------- contour lines ----------
// Closed, smooth rings around a point, each a little irregular, like the lines of a hill on a survey sheet.
// The same seed always gives the same drawing, so the page is identical on every build.
const seeded = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const n1 = v => Math.round(v * 10) / 10;
function smoothLoop(pts) {
  const n = pts.length, at = i => pts[(i + n) % n];
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])} ${n1(p2[1])}`;
  }
  return d + 'Z';
}
function contours({ cx, cy, rings, r0, step, seed, wobble = .14, squash = .82 }) {
  const rand = seeded(seed), phase = Array.from({ length: 3 }, () => rand() * Math.PI * 2);
  return Array.from({ length: rings }, (_, k) => {
    const r = r0 + step * k, pts = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const w = 1 + wobble * (Math.sin(2 * a + phase[0] + k * .32) * .55 + Math.sin(3 * a + phase[1] - k * .21) * .3 + Math.sin(5 * a + phase[2] + k * .47) * .15);
      pts.push([cx + Math.cos(a) * r * w, cy + Math.sin(a) * r * w * squash]);
    }
    return smoothLoop(pts);
  });
}
// Every fourth line heavier, as on a survey sheet; pathLength="1" lets each one draw from 0 to 1 whatever its length
const field = (opts, box) => `<svg class="tr-field" viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${list(contours(opts), (d, k) => `<path class="tr-ln${k % 4 === 3 ? ' tr-ln-index' : ''}" pathLength="1" d="${d}"/>`)}</svg>`;

// ---------- scenes ----------
const hero = (c, s) => `
<section data-hero class="tr-hero dark relative flex h-svh min-h-160 flex-col overflow-hidden text-white">
  ${film(s.film, 'tr-hero-film absolute inset-0 size-full object-cover', 'data-hero-video')}
  <div class="tr-hero-shade absolute inset-0"></div>
  <div data-tr-hero-copy class="wrap relative mt-auto pt-32 pb-10 md:pb-14">
    <h1 data-hero-item class="tr-hero-logo">${companyLogo(c, 'h-12 md:h-16')}</h1>
    <p data-hero-title class="tr-display mt-7 max-w-[14ch] md:mt-9">${s.title}</p>
    <div class="mt-10 flex flex-wrap items-end justify-between gap-8 md:mt-14">
      <p data-hero-item class="max-w-xl text-white/80">${s.heroText}</p>
      <a data-hero-item href="#cycle" class="tr-cue"><span>${s.heroLink}</span><i aria-hidden="true"></i></a>
    </div>
  </div>
</section>`;

// The statement lights up word by word while contour lines draw themselves across the sheet behind it
const statement = s => `
<section data-tr-statement class="tr-statement">
  <div class="tr-stage">
    ${field({ cx: 1180, cy: 470, rings: 15, r0: 60, step: 52, seed: 7 }, '0 0 1600 1000')}
    <div class="wrap relative">
      <p class="tr-label">${s.introLabel}</p>
      <p data-tr-words class="tr-statement-text mt-8">${s.statement}</p>
    </div>
  </div>
</section>
<section class="tr-about">
  <div class="wrap grid gap-y-12 py-20 md:grid-cols-12 md:gap-x-6 md:py-28">
    <div class="md:col-span-6 lg:col-span-5">${list(s.intro, (p, i) => `<p data-rise class="tr-body${i ? ' mt-6' : ''}">${p}</p>`)}</div>
    <dl class="tr-facts md:col-span-5 md:col-start-8">${list(s.facts, ([k, v]) => `<div data-rise><dt class="tr-label">${k}</dt><dd>${v}</dd></div>`)}</dl>
  </div>
</section>`;

// Five stages around one ring. Live, the stage holds the screen: the arc runs on from stage to stage as you scroll, the film
// inside the ring changes with it, and when the ring closes the cycle begins again from the new numbers.
// Without motion each stage reads in turn with its still.
const R = 47;   // the ring's radius, in % of the dial
const cycle = s => {
  const cy = s.cycle, n = cy.steps.length;
  const spot = i => { const a = (-90 + (360 / n) * i) * Math.PI / 180; return { x: 50 + Math.cos(a) * R, y: 50 + Math.sin(a) * R, side: Math.cos(a) > .2 ? 'r' : Math.cos(a) < -.2 ? 'l' : Math.sin(a) < 0 ? 't' : 'b' }; };
  return `
<section id="cycle" data-tr-cycle class="tr-cycle" style="--n:${n}">
  <div class="wrap tr-cycle-head">
    <p class="tr-label">${cy.label}</p>
    <h2 data-lines class="tr-h2 mt-5 max-w-[14ch]">${cy.title}</h2>
    <p data-rise class="tr-body mt-5 max-w-lg">${cy.intro}</p>
  </div>
  <div class="tr-stage">
    ${field({ cx: 800, cy: 500, rings: 13, r0: 230, step: 46, seed: 11, wobble: .09, squash: .9 }, '0 0 1600 1000')}
    <div class="wrap tr-cycle-grid">
      <div class="tr-dial" aria-hidden="true">
        <div class="tr-lens">${list(cy.steps, st => `<div class="tr-lens-film">${film(st.film, 'size-full object-cover', 'data-bg-film="cycle"')}</div>`)}</div>
        <svg class="tr-dial-ring" viewBox="0 0 100 100">
          <circle class="tr-dial-track" cx="50" cy="50" r="${R}"/>
          <circle data-tr-arc class="tr-dial-arc" cx="50" cy="50" r="${R}" pathLength="1" transform="rotate(-90 50 50)"/>
          ${list(cy.steps, (_, i) => { const p = spot(i); return `<circle class="tr-dial-node" cx="${n1(p.x)}" cy="${n1(p.y)}" r="1.6"/>`; })}
        </svg>
        <ol class="tr-dial-names">${list(cy.steps, (st, i) => { const p = spot(i); return `<li class="tr-side-${p.side}" style="left:${n1(p.x)}%;top:${n1(p.y)}%"><span>${two(i)}</span>${st.h}</li>`; })}</ol>
      </div>
      <div class="tr-steps">
        ${list(cy.steps, (st, i) => `
        <article class="tr-step">
          <img class="tr-step-still" src="/media/${st.film}.webp" alt="" loading="lazy" decoding="async" width="1280" height="720">
          <p class="tr-num">${two(i)} / ${two(n - 1)}</p>
          <h3 class="tr-h3 mt-3">${st.h}</h3>
          <p class="tr-body mt-4">${st.p}</p>
          <ul class="tr-tags mt-6">${list(st.notes, t => `<li>${t}</li>`)}</ul>
        </article>`)}
        <p class="tr-cycle-close">${cy.close}</p>
      </div>
    </div>
  </div>
</section>`;
};

// Four systems on one stage. Each opens through a round aperture that widens until its film fills the screen, its words
// arrive over it, and the next system opens inside it. Without motion each system reads in turn over its film's still.
const systems = s => `
<section data-tr-systems class="tr-systems dark text-white" style="--n:${s.systems.length}">
  <div class="wrap tr-systems-intro">
    <p class="tr-label">${s.systemsHead[0]}</p>
    <h2 data-lines class="tr-h2 mt-5 max-w-[18ch]">${s.systemsHead[1]}</h2>
  </div>
  <div class="tr-stage">
    ${list(s.systems, (k, i) => `
    <article class="tr-sys">
      <div class="tr-sys-film">${film(k.film, 'size-full object-cover', 'data-bg-film="systems"')}<div class="tr-sys-shade"></div></div>
      <div class="wrap tr-sys-copy">
        <p class="tr-num">System ${two(i)} / ${two(s.systems.length - 1)}</p>
        <h3 class="tr-display mt-4">${k.h}</h3>
        <p class="tr-body mt-6 max-w-xl">${k.p}</p>
        <ul class="tr-look mt-8">${list(k.look, l => `<li>${l}</li>`)}</ul>
      </div>
    </article>`)}
    <i class="tr-aperture" aria-hidden="true"></i>
  </div>
</section>`;

// Four units, each with a dial that closes as it arrives; no figures are claimed before a site is measured
const report = s => `
<section data-tr-report class="tr-report">
  <div class="wrap py-24 md:py-32">
    <p class="tr-label">${s.report.label}</p>
    <h2 data-lines class="tr-h2 mt-5 max-w-[16ch]">${s.report.title}</h2>
    <div class="tr-units mt-14 md:mt-20">
      ${list(s.report.items, ([name, unit, what], i) => `
      <article class="tr-unit">
        <div class="tr-unit-dial">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr-unit-track" cx="50" cy="50" r="46"/><circle class="tr-unit-arc" cx="50" cy="50" r="46" pathLength="1" transform="rotate(-90 50 50)"/></svg>
          <p class="tr-unit-value">${unit}</p>
        </div>
        <p class="tr-num mt-6">${two(i)}</p>
        <h3 class="tr-h4 mt-2">${name}</h3>
        <p class="tr-body tr-small mt-3">${what}</p>
      </article>`)}
    </div>
    <p data-rise class="tr-note mt-14">${s.report.note}</p>
  </div>
</section>`;

const expect = s => `
<section class="tr-expect">
  <div class="wrap grid gap-y-12 pb-24 md:grid-cols-12 md:gap-x-6 md:pb-32">
    <div class="md:col-span-6">
      <p class="tr-label">${s.expectLabel}</p>
      <h2 data-lines class="tr-h2 mt-5 max-w-[14ch]">${s.expectTitle}</h2>
      <ol class="mt-12">${list(s.expect, (k, i) => `<li data-rise class="tr-promise"><span class="tr-num">${two(i)}</span><div><h3 class="tr-h4">${k.h}</h3><p class="tr-body mt-2">${k.p}</p></div></li>`)}</ol>
    </div>
    <div class="md:col-span-5 md:col-start-8"><div class="tr-still"><img data-tr-drift src="/media/${s.expectImage}.webp" alt="" loading="lazy" decoding="async"></div></div>
  </div>
</section>`;

const reading = s => {
  const items = s.reading.map(([kind, slug]) => (kind === 'work'
    ? { ...work.find(w => w.slug === slug), kind: 'Our work', href: `/work/${slug}` }
    : { ...insights.find(a => a.slug === slug), kind: 'Insight', href: `/insights/${slug}` }));
  return `
<section class="tr-reading">
  <div class="wrap py-24 md:py-32">
    <p data-rise class="tr-label">Perspectives</p>
    <h2 data-lines class="tr-h2 mt-5">Further reading</h2>
    <div class="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-3">
      ${list(items, a => `
      <a href="${a.href}" data-rise class="tr-card">
        <div class="tr-card-media"><img src="/media/${a.cover}.webp" alt="" loading="lazy" decoding="async"></div>
        <p class="tr-card-meta">${a.kind}</p>
        <h3 class="tr-card-title">${a.title}</h3>
      </a>`)}
    </div>
  </div>
</section>`;
};

const band = (c, s) => `
<section class="tr-band dark relative isolate overflow-hidden text-white">
  <div data-tr-band-film class="tr-band-film absolute inset-x-0 -z-10">${film(s.bandFilm, 'size-full object-cover')}</div>
  <div class="tr-band-shade absolute inset-0 -z-10"></div>
  <div class="wrap flex min-h-[85svh] flex-col justify-end py-20 md:py-28">
    <p data-rise class="tr-label">Start a conversation</p>
    <h2 data-lines class="tr-display mt-6 max-w-[15ch]">${c.cta}</h2>
    <div data-rise class="mt-10">${button(`/contact?company=${c.slug}`, 'Contact us')}</div>
  </div>
</section>`;

export const terraPage = c => {
  const s = c.story;
  return `<div class="tr-x">
${hero(c, s)}
${statement(s)}
${cycle(s)}
${systems(s)}
${report(s)}
${expect(s)}
${together(c)}
${reading(s)}
${band(c, s)}
</div>`;
};

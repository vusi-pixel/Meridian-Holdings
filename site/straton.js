// Straton Technologies: one unbroken descent, from the edge of space to the sea floor. At each layer, real footage of a machine that works
// there, a real one that turns into a drawing and comes apart, then Straton's system for it in use. The motion is in src/straton; where the footage comes from is in brand/source/README.md.
// Without motion, or before the script runs, the page reads top to bottom, complete, with a still from every film.
import { work, insights } from './content.js';
import { COMPANY_LOGOS } from '../src/company-logos.js';
import { button, companyLogo, list } from './parts.js';
import { together } from './together.js';

const film = (name, cls = '', attr = 'data-bg-film="straton"') =>
  `<video ${attr} data-src="/media/${name}" class="${cls}" poster="/media/${name}.webp" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`;
// On upright screens some films are not as tall as the screen. They keep their own shape there and fade into the colours of their own sky and ground:
// width / height, how far down they begin, and the colour above and below (straton.css, .st-part)
const PART = { hawk: ['720/864', '1svh', '#1d2a3b', '#162130'], four: ['900/794', '9svh', '#829ca3', '#4c4644'], ranger: ['960/778', '13svh', '#50779d', '#2f495e'], vehicle: ['720/740', '7svh', '#000107', '#0b3a3d'], ledge: ['720/810', '3svh', '#000', '#0d2f41'] };
const part = name => (PART[name] ? ` st-part" style="--shape: ${PART[name][0]}; --down: ${PART[name][1]}; --above: ${PART[name][2]}; --below: ${PART[name][3]}` : '');
const view = name => `<div class="st-view st-view-${name}${part(name)}">${film(`straton/${name}`)}<i class="st-view-shade"></i></div>`;
const lines = notes => `<svg class="st-lines" aria-hidden="true">${list(notes, () => '<g><path pathLength="1"/><path pathLength="1"/><circle r="9"/><circle r="2.5"/></g>')}</svg>`;
const metres = n => `${n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('en-GB')}`;

const hero = (c, s) => `
<div class="st-sky">${film('straton/f35', '', 'data-hero-video')}</div>
<div class="st-stage" data-st-stage aria-hidden="true"></div>
<div class="st-alt" data-st-alt aria-hidden="true"><i class="st-alt-tape"></i><p class="st-alt-box"><b data-st-height>32,000</b> m</p><p class="st-alt-name" data-st-layer>Edge of space</p></div>
<section data-hero class="st-hero">
  <div class="wrap st-hero-copy" data-st-hero-copy>
    <h1 data-hero-item>${companyLogo(c, 'st-hero-logo')}</h1>
    <p data-hero-title class="st-display">${s.title}</p>
    <div class="st-hero-foot">
      <p data-hero-item class="st-lead">${s.heroText}</p>
      <a data-hero-item href="#idea" class="st-cue"><span>${s.heroLink}</span><i aria-hidden="true"></i></a>
    </div>
    <p data-hero-item class="st-hero-shown">${s.heroShown}</p>
  </div>
</section>`;

// The idea lights up word by word, then the five layers settle one under another. They double as the way to each machine
const idea = s => `
<section id="idea" class="st-idea" data-st-idea>
  <div class="st-hold">
    <div class="wrap st-idea-words"><h2 class="st-label">${s.ideaLabel}</h2><p data-st-words class="st-statement">${s.idea}</p></div>
    <div class="wrap st-layers">
      <h2 class="st-h2">${s.layersTitle}</h2>
      <ol>${list(s.systems, k => `<li><a href="#${k.id}"><span class="st-num">${metres(k.height)} m</span><b>${k.h}</b><span class="st-layer-role">${k.role}</span></a></li>`)}</ol>
    </div>
  </div>
</section>`;

// A real F-35 comes apart as you scroll: one photograph, cut along its own panel lines, with photographs of the real insides in the gaps (src/straton/apart.jsx)
const apart = s => `
<section id="inside" class="st-apart" data-st-apart aria-labelledby="inside-title">
  <div class="st-hold">
    <img class="st-still" src="/media/straton/apart/still.webp" alt="${s.apart.alt}" loading="lazy" decoding="async" width="1920" height="1080">
    <div class="wrap st-tech"><p class="st-label">${s.apart.label}</p><h2 id="inside-title" class="st-h1">${s.apart.h}</h2><p class="st-body">${s.apart.p}</p></div>
    <ol class="st-notes">${list(s.apart.notes, n => `<li class="st-note"><h3>${n.h}</h3><p>${n.p}</p></li>`)}</ol>
    ${lines(s.apart.notes)}
    <div class="wrap st-apart-end"><h3 class="st-h1">${s.apart.end.h}</h3><p class="st-body">${s.apart.end.p}</p></div>
    <p class="st-shown">${s.apart.shown}</p>
  </div>
</section>`;

// ---------- each system: a real machine of that layer, its drawing, then the system in use ----------
// The drawing itself is made by the 3D stage (src/straton/blueprint.js). Here are the numbers on its parts, their names and the sizes on it
const drawing = d => `<i class="bp-scan" aria-hidden="true"></i>
      <div class="bp" aria-hidden="true">${list(d.parts, ([id], i) => `<i class="bp-tag" data-part="${id}"><b>${i + 1}</b></i>`)}${list(d.sizes ?? [], t => `<b class="bp-size">${t}</b>`)}</div>`;
const partList = d => `<div class="bp-foot"><ol class="bp-list" aria-label="${d.list}">${list(d.parts, ([id, name]) => `<li data-part="${id}">${name}</li>`)}</ol><p class="bp-shown"><b>${d.name}</b>${d.shown}</p></div>`;
const finds = (u, cls, under) => list(u.finds, (f, i) => `<p class="${cls}" data-find="${i}"${i === under ? ' data-under' : ''}><span>${f}</span></p>`);
const gate = (inside, cls = '') => `<div class="st-gate${cls}">${inside}<i class="st-gate-shade"></i><i class="st-gate-gold"></i></div>`;
const inUse = {
  // a slanted band sweeps over the Earth at night and leaves what it noticed behind it
  high: u => gate(`<img class="st-gate-still" src="/media/${u.film}.webp" alt="" loading="lazy" decoding="async"><i class="st-scan"></i>${finds(u, 'st-find')}`),
  // the team flies its search lines over the snow, then closes in on what one of them found
  team: u => gate(`${film(u.film)}<svg class="st-search" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${list([0, 1, 2, 3, 4, 5, 6], i => { const y = 318 + i * i * 6 + i * 48, b = 46 + i * 9; return `<path class="st-lane" pathLength="1" d="M-60 ${y + b}L1660 ${y - b}"/><g class="st-wing" data-y0="${y + b}" data-y1="${y - b}"><path d="M-22 -7L10 -7L24 7L-8 7Z"/></g>`; })}</svg>${finds(u, 'st-find')}`),
  // everything in the sky leaves a trail behind it; only one of the trails is gold
  post: u => gate(`${film(u.film)}<svg class="st-trails">${list(u.finds, () => '<path/>')}</svg>${finds(u, 'st-find')}`),
  // a frame follows the real boat in the film (its path was measured frame by frame)
  sea: u => gate(`${film(u.film)}<div class="st-track" data-st-track><i></i>${finds(u, 'st-track-name')}</div>`),
  deep: u => gate(`${film(u.film)}${finds(u, 'st-find', 1)}`, part('ledge')),
};

const system = (k, i, all) => `
<section id="${k.id}" class="st-sys st-sys-${k.id}" data-st-sys="${k.id}" data-height="${k.height}" data-name="${k.h}" aria-labelledby="${k.id}-name">
  <div class="st-hold">
    <div class="st-scene">
      <img class="st-still" src="/media/straton/parts/${k.id}-still.webp" alt="${k.drawing.alt}" loading="lazy" decoding="async" width="1920" height="1080">
      ${view(k.film)}${drawing(k.drawing)}${k.id === 'team' ? `<svg class="st-lines st-links" aria-hidden="true">${list([1, 2, 3], () => '<g><path pathLength="1"/><path pathLength="1"/><circle r="3"/></g>')}</svg>` : ''}
      <div class="wrap st-tech">
        <p class="st-label">Layer ${i + 1} of ${all.length}<span class="st-num">${k.place}</span></p>
        <h2 id="${k.id}-name" class="st-display st-name">${k.h}</h2>
        <p class="st-role">${k.role}</p>
        <p class="st-body">${k.p}</p>
      </div>
      <ol class="st-notes">${list(k.notes, n => `<li class="st-note"><h3>${n.h}</h3><p>${n.p}</p></li>`)}</ol>
      ${lines(k.notes)}
      ${partList(k.drawing)}
      <p class="st-shown">${k.shown}</p>
      ${inUse[k.id](k.use)}
      <div class="wrap st-use">
        <p class="st-label">In use</p>
        <h3 class="st-h1">${k.use.h}</h3>
        <p class="st-body">${k.use.p}</p>
        <ul class="st-ticks">${list(k.use.list, t => `<li>${t}</li>`)}</ul>
      </div>
      <p class="st-sim">Simulated view</p>
    </div>
    <i class="st-edge" aria-hidden="true"></i>
  </div>
</section>`;

// A walk along a real line of forty-two F-35s, turned by the scroll frame by frame; then from above, where gold lines join them all
const flight = f => `
<section id="flight-line" class="st-flight" data-st-flight aria-labelledby="flight-title">
  <div class="st-hold">
    <div class="st-scene">
      <div class="st-view st-row"><picture><source media="(orientation: portrait)" srcset="/media/straton/row-phone.webp"><img src="/media/straton/row.webp" alt="${f.alt}" loading="lazy" decoding="async" width="1600" height="900"></picture><canvas aria-hidden="true"></canvas><i class="st-view-shade"></i></div>
      <div class="st-view st-above">${film('straton/line')}<i class="st-view-shade"></i></div>
      <canvas class="st-net" aria-hidden="true"></canvas>
      <div class="wrap st-flight-copy"><p class="st-label">${f.label}</p><h2 id="flight-title" class="st-display">${f.first.h}</h2><p class="st-body">${f.first.p}</p></div>
      <div class="wrap st-flight-copy"><h3 class="st-display">${f.then.h}</h3><p class="st-body">${f.then.p}</p></div>
      <p class="st-shown">${f.shown}</p>
    </div>
    <i class="st-edge" aria-hidden="true"></i>
  </div>
</section>`;

// Thousands of futures fan out, are pruned to three, then to one gold line that becomes the middle bar of the mark
const core = s => `
<section id="core" class="st-core" data-st-core data-name="Straton Core">
  <div class="st-hold">
    <img class="st-still st-still-core" src="/media/straton/insight-cover.webp" alt="" loading="lazy" decoding="async">
    <div class="wrap st-core-head"><p class="st-label">${s.core.label}</p><h2 class="st-display">${s.core.h}</h2></div>
    <ol class="wrap st-steps">${list(s.core.steps, k => `<li><h3 class="st-h1">${k.h}</h3><p class="st-body">${k.p}</p></li>`)}</ol>
  </div>
</section>`;

const drill = s => `
<section id="drill" class="st-drill" data-st-solid>
  <div class="wrap">
    <div class="st-drill-head"><p class="st-label">${s.drill.label}</p><h2 data-lines class="st-h1">${s.drill.h}</h2><p data-rise class="st-body">${s.drill.p}</p></div>
    <div data-st-drill class="st-drill-box"><p class="st-body">Core suggests: watch from above with High Watch; send Sea Patrol to look, and hail the vessel; or place Deep Survey on the cable and wait. Each comes with its reasons, what it costs and what could go wrong, and each waits for a person’s approval.</p></div>
  </div>
</section>`;

// The first half fills the screen; then a slanted edge, the angle of the logo's gold bar, crosses it and uncovers the second
const forWhom = s => `
<section id="for" class="st-for" data-st-for data-st-solid aria-label="${s.forHead}">
  <div class="st-hold">
    ${list(s.forWhom, (k, i) => `
    <article class="st-for-half st-for-${i ? 'b' : 'a'}">
      ${film(k.film)}<i class="st-for-shade"></i>
      <div class="wrap st-for-copy"><p class="st-label">${s.forHead}</p><h2 class="st-display">${k.h}</h2><p class="st-body">${k.p}</p><ul class="st-ticks">${list(k.list, t => `<li>${t}</li>`)}</ul></div>
    </article>`)}
    <i class="st-for-edge" aria-hidden="true"></i>
  </div>
</section>`;

const run = s => `
<section class="st-run" data-st-run data-st-solid>
  <div class="wrap">
    <p class="st-label">${s.runLabel}</p><h2 data-lines class="st-h1">${s.runTitle}</h2>
    <ol>${list(s.run, (k, i) => `<li class="st-run-row"><span class="st-num">${i + 1}</span><h3 class="st-display">${k.h}</h3><p class="st-body">${k.p}</p><i aria-hidden="true"></i></li>`)}</ol>
  </div>
</section>`;

// What the pictures show, and who made them. The line about endorsement is asked for, word for word, by the U.S. military's rules for its footage
const credits = c => `
<section class="st-credits" data-st-solid>
  <div class="wrap"><h2 class="st-h2">${c.h}</h2><div>${list(c.p, p => `<p class="st-body">${p}</p>`)}</div></div>
</section>`;

// Back up through every layer, past the machines that work there, to the first light over the clouds
const letters = (() => {   // the outlines of STRATON, one letter at a time (R, A and O are two outlines each)
  const parts = COMPANY_LOGOS.straton.word[0][1].match(/M[^M]*/g); let i = 0;
  return [1, 1, 2, 2, 1, 2, 1].map(n => `<path d="${parts.slice(i, i += n).join('')}"/>`).join('');
})();
const close = (c, s) => `
<section class="st-close" data-st-close data-name="Edge of space">
  <div class="st-hold">
    <ol class="st-climb" aria-hidden="true">${list([...s.systems].reverse(), (k, i) => `<li style="--i: ${i}"><div><img src="/media/straton/${k.film}.webp" alt="" loading="lazy" decoding="async"></div><p><b>${k.h}</b><span class="st-num">${metres(k.height)} m</span></p></li>`)}</ol>
    <div class="st-dawn">${film('straton/hero')}</div>
    <div class="wrap st-close-copy">
      <p class="st-h1">${c.cta}</p>
      <div class="st-close-act">${button(`/contact?company=${c.slug}`, 'Talk to Straton')}</div>
    </div>
    <svg class="st-wordmark" viewBox="1376 62 2776 354" role="img" aria-label="Straton">${letters}</svg>
  </div>
</section>`;

const reading = s => {
  const items = s.reading.map(([kind, slug]) => (kind === 'work'
    ? { ...work.find(w => w.slug === slug), kind: 'Our work', href: `/work/${slug}` }
    : { ...insights.find(a => a.slug === slug), kind: 'Insight', href: `/insights/${slug}` }));
  return `
<section class="st-reading" data-st-solid>
  <div class="wrap">
    <h2 data-lines class="st-h2">Further reading</h2>
    <div class="st-cards">${list(items, a => `<a href="${a.href}" data-rise class="st-card"><div><img src="/media/${a.cover}.webp" alt="" loading="lazy" decoding="async"></div><p class="st-label">${a.kind}</p><h3>${a.title}</h3></a>`)}</div>
  </div>
</section>`;
};

export const stratonPage = c => {
  const s = c.story;
  return `<div class="st-x dark">
${hero(c, s)}
${idea(s)}
${apart(s)}
${list(s.systems, system)}
${flight(s.flight)}
${core(s)}
${drill(s)}
${forWhom(s)}
${run(s)}
${together(c)}
${reading(s)}
${credits(s.credits)}
${close(c, s)}
</div>`;
};

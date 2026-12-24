// Vantage Properties: an immersive page. Each scene holds the screen while you scroll, and its drawing builds as you go:
// a site plan, an elevation, a rising frame, a floor plan and the handover; then ten current projects, each a build film and a
// walk inside the finished home. The motion is in src/vantage.js.
// Without motion (or before the script runs) the same scenes read top to bottom with their drawings complete.
import { work, insights } from './content.js';
import { button, companyLogo, list } from './parts.js';

const film = (name, cls, attr = 'data-bg-film', loop = true) =>
  `<video ${attr} data-src="/media/${name}" class="${cls}" poster="/media/${name}.webp" muted ${loop ? 'loop ' : ''}playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`;
const two = i => String(i + 1).padStart(2, '0');

// ---------- drawing parts ----------
// pathLength="1" lets every line draw from 0 to 1 whatever its length
const ln = (d, cls = '') => `<path class="vp-ln ${cls}" pathLength="1" d="${d}"/>`;
const ring = (cx, cy, r, cls = '') => `<circle class="vp-ln ${cls}" pathLength="1" cx="${cx}" cy="${cy}" r="${r}"/>`;
// A note: a point on the drawing, a leader line and a word
const note = ([x, y, lx, ly], text) => {
  const end = lx > x ? 'start' : 'end';
  return `<g class="vp-note"><circle cx="${x}" cy="${y}" r="3.5"/><path d="M${x} ${y}L${lx} ${ly}H${lx + (end === 'start' ? 14 : -14)}"/><text x="${lx + (end === 'start' ? 20 : -20)}" y="${ly + 4}" text-anchor="${end}">${text}</text></g>`;
};
const label = (x, y, text, cls = '') => `<text class="vp-tx ${cls}" x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
const plate = (body, notes = '', box = '0 0 640 480') => `<svg class="vp-plate" viewBox="${box}" aria-hidden="true">${body}${notes}</svg>`;

// Faint survey grid behind every plate
const grid = () => `<g class="vp-grid">${list([80, 160, 240, 320, 400], y => `<path d="M0 ${y}H640"/>`)}${list([80, 160, 240, 320, 400, 480, 560], x => `<path d="M${x} 0V480"/>`)}</g>`;

// 01 The site: contours, the plot, the road in, trees, the sun's path and north
const sitePlan = notes => plate(grid() + [
  ln('M30 400C150 360 250 420 380 380S560 320 620 350', 'vp-soft'),
  ln('M30 336C150 304 250 356 372 318S540 258 620 284', 'vp-soft'),
  ln('M30 272C170 242 262 282 382 252S530 202 620 214', 'vp-soft'),
  ln('M30 208C160 184 270 214 390 190S540 150 620 156', 'vp-soft'),
  ln('M196 150L468 118L522 330L232 382Z', 'vp-strong'),
  ln('M0 470C120 446 190 420 246 378'), ln('M0 440C110 418 172 396 226 364'),
  ring(566, 118, 20), ring(598, 160, 13), ring(112, 140, 17), ring(146, 178, 11),
  ln('M300 214H428V292H300Z', 'vp-dash'),
  ln('M136 112Q340 -16 548 84', 'vp-dash'),
  ring(585, 414, 17), ln('M585 398L592 426L585 420L578 426Z'),
].join('') + `<circle class="vp-sun" cx="136" cy="112" r="9"/>` + label(585, 452, 'N', 'vp-north') + label(364, 258, 'Building zone', 'vp-faint-label'),
list([[468, 118, 520, 64], [228, 368, 120, 420], [430, 352, 520, 410], [210, 252, 92, 236], [341, 48, 250, 16]], (a, i) => notes[i] ? note(a, notes[i]) : ''));

// 02 Design: an elevation of a two-volume house with its dimensions and a level
const elevation = notes => plate(grid() + [
  ln('M30 400H610', 'vp-strong'),
  ln('M90 400V300H400V400', 'vp-strong'),
  ln('M220 300V200H520V300H400', 'vp-strong'),
  ln('M500 300V400'),
  ln('M212 194H528'),
  ln('M110 316H380V390H110Z'), ln('M164 316V390M218 316V390M272 316V390M326 316V390', 'vp-soft'),
  ln('M240 214H500V286H240Z'), ln('M292 214V286M344 214V286M396 214V286M448 214V286', 'vp-soft'),
  ln('M90 156H520M90 148V164M520 148V164', 'vp-dim'),
  ln('M566 194V400M558 194H574M558 400H574', 'vp-dim'),
  ln('M44 300H64L54 290Z', 'vp-dim'),
].join('') + label(305, 146, '18 400', 'vp-dim-label') + `<text class="vp-tx vp-dim-label" x="590" y="300" transform="rotate(-90 590 300)" text-anchor="middle">6 800</text>` + label(54, 282, '+3.20', 'vp-dim-label'),
list([[370, 250, 470, 120], [250, 350, 140, 440], [300, 194, 196, 112]], (a, i) => notes[i] ? note(a, notes[i]) : ''));

// 03 Construction: the crane first, then the frame rises floor by floor
const FLOORS = [420, 352, 284, 216, 150];
const frame = notes => plate(grid() + [
  ln('M40 420H600', 'vp-strong'),
  ln('M548 420V64'), ln('M564 420V64'), ln('M548 420L564 380L548 340L564 300L548 260L564 220L548 180L564 140L548 100L564 64', 'vp-soft'),
  ln('M400 64H630'), ln('M400 64L556 30L630 64', 'vp-soft'), ln('M556 30V64'),
  ln('M452 64V128'), ln('M444 128H460V140H444Z'),
  ...FLOORS.slice(1).flatMap((y, k) => [
    ln(`M150 ${FLOORS[k]}V${y}M250 ${FLOORS[k]}V${y}M350 ${FLOORS[k]}V${y}M450 ${FLOORS[k]}V${y}`, 'vp-strong'),
    ln(`M250 ${FLOORS[k]}L350 ${y}`, 'vp-soft'),
    ln(`M130 ${y}H470`, 'vp-strong'),
  ]),
].join(''),
list(FLOORS.slice(1), (y, i) => notes[i] ? note([130, y, 112, y - 22], notes[i]) : ''));

// 04 Finishing: the plan, room by room
const floorPlan = notes => plate(grid() + [
  ln('M80 90H560V400H80Z', 'vp-strong'), ln('M88 98H552V392H88Z', 'vp-soft'),
  ln('M300 98V230M300 290V392', 'vp-strong'),
  ln('M88 250H200M260 250H300', 'vp-strong'), ln('M300 250H360M420 250H552', 'vp-strong'), ln('M440 250V392', 'vp-strong'),
  ln('M200 250A60 60 0 0 1 260 190', 'vp-soft'), ln('M300 230A60 60 0 0 1 360 290', 'vp-soft'), ln('M420 250A20 20 0 0 0 440 270', 'vp-soft'),
  ln('M110 304H250V344H110Z', 'vp-soft'), ln('M110 304V284H250V304', 'vp-soft'),
  ring(196, 164, 34, 'vp-soft'),
  ln('M320 110H540V138H320Z', 'vp-soft'),
  ln('M460 286H536V380H460Z', 'vp-soft'),
  ln('M560 140H620V360H560', 'vp-dash'),
].join('') + label(190, 224, 'Dining') + label(178, 380, 'Living') + label(430, 190, 'Kitchen') + label(370, 340, 'Hall') + label(498, 274, 'Bedroom', 'vp-small') + label(590, 254, 'Terrace', 'vp-small'),
list([[320, 124, 270, 44], [196, 164, 110, 64], [520, 138, 540, 50], [370, 380, 470, 448]], (a, i) => notes[i] ? note(a, notes[i]) : ''));

// 05 Handover: the building record, sheet by sheet, and the keys
const handover = notes => plate(grid() + [
  ...[0, 1, 2, 3].map(k => ln(`M${96 + k * 18} ${152 - k * 18}H${306 + k * 18}V${404 - k * 18}H${96 + k * 18}Z`, k === 3 ? 'vp-strong' : 'vp-soft')),
  ln('M174 140H330M174 164H350M174 188H310M174 212H340M174 236H300', 'vp-soft'),
  ln('M174 280H344V352H174Z', 'vp-soft'), ln('M174 352L230 300L270 330L300 310L344 352', 'vp-soft'),
  ring(540, 160, 50, 'vp-strong'), ring(540, 160, 30),
  ln('M524 146L540 186L556 146', 'vp-gold'),
  ln('M540 210V408', 'vp-strong'), ln('M540 340H572V356H558V372H572V390H540', 'vp-strong'),
].join(''),
list([[306, 404, 330, 450], [324, 386, 360, 424], [342, 368, 380, 384], [360, 350, 390, 334], [500, 140, 470, 76]], (a, i) => notes[i] ? note(a, notes[i]) : ''));

const PLATES = { site: sitePlan, design: elevation, build: frame, finish: floorPlan, handover };

// ---------- portfolio drawings (400 x 260) ----------
const small = body => `<svg class="vp-plate vp-plate-small" viewBox="0 0 400 260" aria-hidden="true">${body}</svg>`;
const DRAWINGS = {
  estate: () => small([
    ln('M0 222C100 200 300 232 400 212', 'vp-soft'), ln('M90 212V160H300V212', 'vp-strong'), ln('M78 160H312', 'vp-strong'),
    ln('M110 172H200V206H110ZM216 172H284V206H216Z', 'vp-soft'), ring(338, 168, 30, 'vp-soft'), ring(374, 190, 18, 'vp-soft'), ring(46, 184, 22, 'vp-soft'),
    ln('M200 260C210 240 190 226 196 214', 'vp-dash'),
  ].join('')),
  residence: () => small([
    ln('M30 222H370', 'vp-soft'), ln('M150 222V66H262V222', 'vp-strong'), ln('M142 66H270', 'vp-strong'),
    ln('M70 222V104H150M262 120H340V222', 'vp-soft'),
    ln('M170 90H198V126H170ZM214 90H242V126H214ZM170 144H198V180H170ZM214 144H242V180H214Z', 'vp-soft'), ln('M192 222V194H220V222'),
  ].join('')),
  development: () => small([
    ln('M20 222H380', 'vp-soft'), ln('M40 222V120H360V222', 'vp-strong'), ln('M40 120L120 98H200L280 98L360 120', 'vp-soft'),
    ln('M120 120V222M200 120V222M280 120V222', 'vp-strong'),
    ln('M60 140H100V170H60ZM140 140H180V170H140ZM220 140H260V170H220ZM300 140H340V170H300Z', 'vp-soft'),
    ln('M70 222V192H90V222M150 222V192H170V222M230 222V192H250V222M310 222V192H330V222'),
  ].join('')),
  restoration: () => small([
    ln('M60 222H340', 'vp-soft'), ln('M110 222H290V212H110Z', 'vp-strong'), ln('M118 110L200 58L282 110Z', 'vp-strong'), ln('M110 110H290V120H110Z'),
    ln('M138 120V212M170 120V212M230 120V212M262 120V212', 'vp-strong'),
    ln('M186 212V176A14 14 0 0 1 214 176V212', 'vp-gold'), ring(200, 92, 9, 'vp-soft'),
  ].join('')),
};

// ---------- scenes ----------
const hero = (c, s) => `
<section data-hero class="vp-hero dark relative flex h-svh min-h-160 flex-col overflow-hidden text-white">
  ${film(s.film, 'vp-hero-film absolute inset-0 size-full object-cover', 'data-hero-video')}
  <div class="vp-hero-shade absolute inset-0"></div>
  <div data-vp-hero-copy class="wrap relative mt-auto pt-32 pb-10 md:pb-14">
    <h1 data-hero-item class="vp-hero-logo">${companyLogo(c, 'h-12 md:h-16')}</h1>
    <p data-hero-title class="vp-display mt-7 max-w-[13ch] md:mt-9">${s.title}</p>
    <div class="mt-10 flex flex-wrap items-end justify-between gap-8 md:mt-14">
      <p data-hero-item class="max-w-xl text-white/80">${c.summary}</p>
      <a data-hero-item href="#journey" class="vp-cue"><span>Scroll to walk a project</span><i aria-hidden="true"></i></a>
    </div>
  </div>
</section>`;

// The statement lights up word by word along a line from handover to twenty years on
const prologue = s => `
<section data-vp-prologue class="vp-prologue">
  <div class="vp-stage">
    <div class="wrap">
      <p class="vp-label">${s.prologue.label}</p>
      <p data-vp-words class="vp-statement mt-8">${s.statement}</p>
      <div class="vp-span mt-14 md:mt-20" aria-hidden="true">
        <svg viewBox="0 0 1000 40" preserveAspectRatio="none"><path class="vp-ln vp-strong" pathLength="1" d="M8 20H992"/></svg>
        <span class="vp-span-mark"><i></i>${s.prologue.marks[0]}</span>
        <span class="vp-span-mark vp-span-end"><i></i>${s.prologue.marks[1]}</span>
      </div>
    </div>
  </div>
</section>`;

// Five chapters on one stage: the film behind changes, the plate draws, the words change
const journey = s => `
<section id="journey" data-vp-journey class="vp-journey" style="--n:${s.steps.length}">
  <div class="vp-stage">
    <div class="vp-journey-films" aria-hidden="true">${list(s.steps, st => `<div class="vp-journey-film">${film(st.film, 'size-full object-cover', 'data-bg-film="journey"')}</div>`)}</div>
    <div class="vp-journey-shade" aria-hidden="true"></div>
    <div class="wrap vp-journey-head">
      <p class="vp-label">${s.stepsHead[0]}</p>
      <p class="vp-count" aria-hidden="true"><span data-vp-count>01</span> / ${two(s.steps.length - 1)}</p>
    </div>
    <ol class="vp-rail" aria-hidden="true">${list(s.steps, (st, i) => `<li><span>${two(i)}</span>${st.h}</li>`)}<i data-vp-rail></i></ol>
    <div class="vp-chapters wrap">
      ${list(s.steps, (st, i) => `
      <article class="vp-chapter">
        <div class="vp-chapter-text">
          <p class="vp-chapter-num">${two(i)}</p>
          <h2 class="vp-h2 mt-4">${st.h}</h2>
          <p class="vp-body mt-5">${st.p}</p>
        </div>
        <div class="vp-chapter-plate">${PLATES[st.drawing](st.notes)}</div>
      </article>`)}
    </div>
  </div>
</section>`;

// The frame and its spire: the film opens out from a narrow slot as the words arrive
const topping = s => `
<section data-vp-topping class="vp-topping dark text-white">
  <div class="vp-stage">
    <i class="vp-spire" aria-hidden="true"></i>
    <div data-vp-slot class="vp-slot">${film(s.wideFilm, 'size-full object-cover', 'data-bg-film', false)}</div>
    <div class="vp-topping-shade" aria-hidden="true"></div>
    <div class="wrap vp-topping-copy">
      <p data-vp-step class="vp-label">${s.topping.label}</p>
      <h2 data-vp-step class="vp-display mt-6 max-w-[12ch]">${s.topping.title}</h2>
      <p data-vp-step class="vp-body mt-7 max-w-xl text-white/80">${s.topping.p}</p>
      <dl data-vp-step class="vp-facts mt-10">${list(s.facts, ([k, v]) => `<div><dt class="vp-label">${k}</dt><dd>${v}</dd></div>`)}</dl>
    </div>
  </div>
</section>`;

// Ten current projects on one stage. Each holds the screen for two scenes: the build timelapse, then inside the finished home.
// Without motion every project reads in turn with a still of the finished building. The films' stills load only as their
// project comes up (data-poster), so twenty of them are not fetched with the page.
const SCENES = ['build', 'inside'];
const projects = s => {
  const pj = s.projects;
  return `
<section id="projects" data-vp-projects class="vp-projects dark text-white" style="--n:${pj.list.length}">
  <div class="wrap vp-projects-intro">
    <p class="vp-label">${pj.label}</p>
    <h2 data-lines class="vp-display mt-6 max-w-[14ch]">${pj.title}</h2>
    <p data-rise class="vp-body mt-7 max-w-xl text-white/75">${pj.intro}</p>
    <p data-rise class="vp-proj-note mt-5">${pj.note}</p>
  </div>
  <div class="vp-stage">
    <div class="vp-proj-films" aria-hidden="true">${list(pj.list, k => list(SCENES, m => `<div class="vp-proj-film">${film(`vantage/projects/${k.slug}-${m}`, 'size-full object-cover', 'data-bg-film="projects"').replace(' poster=', ' data-poster=')}</div>`))}</div>
    <div class="vp-proj-shade" aria-hidden="true"></div>
    <div class="wrap vp-proj-head" aria-hidden="true"><p class="vp-label">${pj.label}</p><p class="vp-count"><span data-vp-proj-count>01</span> / ${two(pj.list.length - 1)}</p></div>
    <div class="wrap vp-proj-list">
      ${list(pj.list, (k, i) => `
      <article class="vp-proj">
        <img class="vp-proj-still" src="/media/vantage/projects/${k.slug}-build.webp" alt="Representative image for ${k.name}" loading="lazy" decoding="async" width="1280" height="720">
        <p class="vp-chapter-num">${two(i)} · ${k.place}</p>
        <h3 class="vp-h2 mt-3">${k.name}</h3>
        <div class="vp-proj-scenes mt-5">
          <p class="vp-proj-scene"><span class="vp-proj-tag">The build</span>${k.p}</p>
          <p class="vp-proj-scene"><span class="vp-proj-tag">Inside</span>${k.inside}</p>
        </div>
        <dl class="vp-proj-facts mt-7">
          <div><dt>Type</dt><dd>${k.kind}</dd></div>
          <div><dt>Scale</dt><dd>${k.size}</dd></div>
          <div class="vp-proj-partner"><dt>Partner</dt><dd>${k.partner}</dd></div>
          <div><dt>Handover</dt><dd>${k.handover}</dd></div>
        </dl>
        <div class="vp-proj-progress mt-7"><p><span>Construction</span><span>${k.progress}%</span></p><i><b style="--p:${k.progress / 100}"></b></i></div>
      </article>`)}
    </div>
    <ol class="vp-proj-rail" aria-hidden="true">${list(pj.list, (k, i) => `<li><span>${two(i)}</span>${k.name}</li>`)}<i data-vp-proj-rail></i></ol>
  </div>
</section>`;
};

// Four kinds of place. Wide screens travel sideways through them; each drawing builds as it comes in
const portfolio = s => `
<section data-vp-portfolio class="vp-portfolio">
  <div class="vp-stage">
    <div data-vp-track class="vp-track">
      <div class="vp-portfolio-head">
        <p class="vp-label">${s.focusHead[0]}</p>
        <h2 data-lines class="vp-h2 mt-5">${s.focusHead[1]}</h2>
        <p class="vp-body mt-5 max-w-md">${s.focusIntro}</p>
      </div>
      ${list(s.focus, (k, i) => `
      <article data-vp-place class="vp-place">
        <div class="vp-place-plate">${DRAWINGS[k.drawing]()}</div>
        <p class="vp-chapter-num mt-8">${two(i)}</p>
        <h3 class="vp-h3 mt-3">${k.h}</h3>
        <p class="vp-body mt-4">${k.p}</p>
        <ul class="vp-look mt-6">${list(k.look, l => `<li>${l}</li>`)}</ul>
      </article>`)}
    </div>
  </div>
</section>`;

// One cost plan before any drawing: the bar fills part by part, then the three promises follow
const ledger = s => `
<section data-vp-ledger class="vp-ledger">
  <div class="vp-stage">
    <div class="wrap grid gap-y-10 md:grid-cols-12 md:gap-x-6">
      <div class="md:col-span-7">
        <p class="vp-label">${s.ledger.label}</p>
        <h2 class="vp-h2 mt-5 max-w-[16ch]">${s.ledger.title}</h2>
        <div class="vp-bar mt-10 md:mt-14" role="img" aria-label="${s.ledger.parts.map(p => p[0]).join(', ')}">
          ${list(s.ledger.parts, ([name, share]) => `<div class="vp-bar-part" style="flex-grow:${share}"><i></i><span>${name}</span></div>`)}
        </div>
        <p class="vp-small-print mt-4">${s.ledger.note}</p>
        <ul class="mt-10 md:mt-14">${list(s.expect, k => `<li class="vp-promise"><h3 class="vp-h4">${k.h}</h3><p class="vp-body mt-2">${k.p}</p></li>`)}</ul>
      </div>
      <div class="md:col-span-4 md:col-start-9"><div class="vp-still"><img data-vp-drift src="/media/${s.expectImage}.webp" alt="" loading="lazy" decoding="async"></div></div>
    </div>
  </div>
</section>`;

const reading = s => {
  const items = s.reading.map(([kind, slug]) => (kind === 'work'
    ? { ...work.find(w => w.slug === slug), kind: 'Our work', href: `/work/${slug}` }
    : { ...insights.find(a => a.slug === slug), kind: 'Insight', href: `/insights/${slug}` }));
  return `
<section class="vp-reading">
  <div class="wrap py-24 md:py-32">
    <p data-rise class="vp-label">Perspectives</p>
    <h2 data-lines class="vp-h2 mt-5">Further reading</h2>
    <div class="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-3">
      ${list(items, a => `
      <a href="${a.href}" data-rise class="vp-card">
        <div class="vp-card-media"><img src="/media/${a.cover}.webp" alt="" loading="lazy" decoding="async"></div>
        <p class="vp-card-meta">${a.kind}</p>
        <h3 class="vp-card-title">${a.title}</h3>
      </a>`)}
    </div>
  </div>
</section>`;
};

const band = (c, s) => `
<section class="vp-band dark relative isolate overflow-hidden text-white">
  <div data-vp-band-film class="vp-band-film absolute inset-x-0 -z-10">${film(s.bandFilm, 'size-full object-cover')}</div>
  <div class="vp-band-shade absolute inset-0 -z-10"></div>
  <div class="wrap flex min-h-[85svh] flex-col justify-end py-20 md:py-28">
    <p data-rise class="vp-label">Start a conversation</p>
    <h2 data-lines class="vp-display mt-6 max-w-[15ch]">${c.cta}</h2>
    <div data-rise class="mt-10">${button(`/contact?company=${c.slug}`, 'Contact us')}</div>
  </div>
</section>`;

export const vantagePage = c => {
  const s = c.story;
  return `<div class="vp-x">
${hero(c, s)}
${prologue(s)}
${journey(s)}
${topping(s)}
${projects(s)}
${portfolio(s)}
${ledger(s)}
${reading(s)}
${band(c, s)}
</div>`;
};

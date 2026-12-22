import { site, companies, partners, work, insights, steps, values, faqs, reviews, team, legal } from './content.js';
import { list, icon, logo, eyebrow, button, tags, image, sectionHead, pageHead, formatDate, companyLogo, companyMark, markAndName } from './parts.js';

const companyUrl = c => `/companies/${c.slug}`;
const others = (items, slug, n) => items.filter(i => i.slug !== slug).slice(0, n);

// ---------- cards ----------
const workTall = w => `
<a href="/work/${w.slug}" data-rise class="group relative block">
  ${image(w.cover, { cls: 'aspect-4/5 hover-zoom' })}
  <div class="absolute top-5 left-5 right-5">${tags(w.tags, 'bg-white text-navy')}</div>
  <h3 class="mt-5 flex items-center justify-between gap-4 text-2xl font-medium">${w.title}${icon('arrow', 'size-6 shrink-0 transition-transform duration-500 group-hover:translate-x-1.5')}</h3>
</a>`;

// The companies behind a piece of work, with their marks
const ledBy = w => (w.company === 'group'
  ? `<span class="mb-2 flex items-center gap-3">${list(companies, c => companyMark(c, 'h-6'))}</span>${w.facts['Led by']}`
  : `<span class="flex items-center gap-2.5">${companyMark(companies.find(c => c.slug === w.company), 'h-6 shrink-0')}${w.facts['Led by']}</span>`);
const facts = w => `<dl class="grid grid-cols-2 gap-6 sm:grid-cols-3">${list(Object.entries(w.facts), ([k, v]) => `<div><dt class="text-sm text-slate">${k}</dt><dd class="mt-1">${k === 'Led by' ? ledBy(w) : v}</dd></div>`)}</dl>`;

const workRow = w => `
<a href="/work/${w.slug}" data-rise class="group grid gap-8 border border-line p-5 transition-colors hover:border-orbit md:grid-cols-2 md:p-8">
  ${image(w.cover, { cls: 'aspect-4/3 hover-zoom' })}
  <div class="flex flex-col">
    <h2 class="h3">${w.title}</h2>
    <p class="mt-4 mb-6 max-w-lg text-slate">${w.summary}</p>
    ${tags(w.tags)}
    <div class="mt-8 border-t border-line pt-6 md:mt-auto">${facts(w)}</div>
  </div>
</a>`;

const companyRow = c => `
<a href="${companyUrl(c)}" data-rise class="group grid gap-8 border border-line p-5 transition-colors hover:border-orbit md:grid-cols-2 md:p-8">
  <div class="order-2 flex flex-col md:order-1">
    <h2 class="py-2 md:pt-4">${companyLogo(c, 'h-20 md:h-24')}</h2>
    <div class="mt-8 md:mt-auto">
      <p class="text-xl font-medium">${c.field}</p>
      <p class="mt-3 mb-6 max-w-lg text-slate">${c.summary}</p>
      ${tags(c.tags)}
    </div>
  </div>
  ${image(c.card, { cls: 'order-1 aspect-4/3 hover-zoom md:order-2' })}
</a>`;

const insightCard = (a, wide) => `
<a href="/insights/${a.slug}" data-rise class="group flex flex-col ${wide ? 'bg-mist' : 'bg-white p-4'}">
  ${image(a.cover, { cls: `${wide ? 'aspect-4/3' : 'aspect-5/4'} hover-zoom`, motion: wide ? 'scroll' : '' })}
  <div class="flex flex-1 flex-col ${wide ? 'p-6' : 'pt-5'}">
    <h3 class="text-xl font-medium">${a.title}</h3>
    <p class="mt-3 mb-6 text-slate">${a.summary}</p>
    <p class="mt-auto flex flex-wrap items-center gap-4 text-sm"><span class="${wide ? 'bg-white' : 'bg-mist'} px-3 py-1.5">${a.tag}</span><time datetime="${a.date}">${formatDate(a.date)}</time></p>
  </div>
</a>`;

const expectCard = c => `
<div data-rise class="flex flex-col bg-mist p-8">
  ${companyLogo(c, 'h-14 self-start')}
  <p class="mt-8 mb-10 text-lg leading-relaxed">${c.expect}</p>
  <p class="mt-auto border-t border-line pt-6"><a class="link font-medium" href="${companyUrl(c)}">${c.name}</a><span class="block text-sm text-slate">${c.field}</span></p>
</div>`;

// ---------- shared sections ----------
const arc = `<svg data-arc class="hidden w-full self-start text-sky md:block" viewBox="0 0 200 72" fill="none" aria-hidden="true"><path d="M8 40Q100-12 192 40" stroke="currentColor" stroke-opacity=".5"/><circle cx="8" cy="40" r="3" fill="currentColor"/><circle cx="192" cy="40" r="3" fill="currentColor"/><circle data-dot cx="8" cy="40" r="4.5" fill="#fff"/></svg>`;

const process = `
<section class="dark bg-navy py-24 text-white md:py-32"><div class="wrap">
  ${sectionHead('How we work', 'From the first question to the last detail')}
  <div class="grid gap-14 md:grid-cols-[1.4fr_1fr_1.4fr_1fr_1.4fr] md:gap-0">
    ${list(steps, (s, i) => `${i ? arc : ''}<div data-rise class="text-center"><span class="mx-auto grid size-16 place-items-center bg-orbit">${icon(s.icon, 'size-7')}</span><h3 class="mt-6 text-xl font-medium">${s.h}</h3><p class="mx-auto mt-3 max-w-64 text-white/75">${s.p}</p></div>`)}
  </div>
</div></section>`;

const callToAction = (title, text) => `
<section class="wrap pb-24 md:pb-32"><div class="relative grid items-center gap-10 overflow-hidden bg-mist p-8 text-center md:grid-cols-[1fr_2fr_1fr] md:p-0">
  ${image('bridge', { cls: 'hidden aspect-4/5 self-end md:block' })}
  <div class="py-6 md:py-20"><h2 data-lines class="h2">${title}</h2><p data-rise class="mx-auto mt-5 mb-8 max-w-md text-slate">${text}</p><div data-rise>${button('/contact', 'Contact us')}</div></div>
  ${image('limb', { cls: 'hidden aspect-4/5 self-start md:block' })}
</div></section>`;

// A company as a file with a tab. Files stand one behind the other, and the selected one is open (see setUpFiles in src/motion.js)
const fileTab = (c, mark) => `<a href="${companyUrl(c)}">${companyMark(c, `shrink-0 ${mark}`)}<span>${c.name.replace(' Holdings', '<span class="max-md:hidden"> Holdings</span>')}</span></a>`;
const filePage = (c, inside, { page = '', picture = 'loading="lazy"' } = {}) => `
  <div class="file-page" ${page}>
    <img class="file-picture" src="/media/${c.card}.webp" alt="" ${picture} decoding="async">
    <p class="file-field">${c.field}</p>
    <div class="file-inside">${inside}</div>
    <span class="file-arrow">${icon('arrow', 'size-5')}</span>
    <a href="${companyUrl(c)}" class="absolute inset-0" tabindex="-1" aria-hidden="true"></a>
  </div>`;
const fileLook = (c, i, selected) => `data-file class="file file-${c.slug} ${c.slug === 'vxcapital' ? 'light' : 'dark'} ${selected ? 'is-selected' : ''}" style="--i:${i}"`;

const companyFile = (c, i) => `
<article ${fileLook(c, i, i === 0)}>
  <h3 class="file-tab">${fileTab(c, 'h-6 md:h-8')}</h3>
  ${filePage(c, `${companyLogo(c, 'h-14 md:h-22')}<p class="max-w-md md:text-xl">${c.line}</p>${tags(c.tags, 'file-tag')}`)}
</article>`;

// The small ones at the foot of the hero. Their pages repeat what the section below says, so only the tabs are read out.
// Their pictures wait outside the page, where lazy loading would not fetch them before they are needed
const smallFile = (c, i) => `
<li ${fileLook(c, i)}>
  <p class="file-tab">${fileTab(c, 'h-4.5 md:h-6.5')}</p>
  ${filePage(c, `${companyLogo(c, 'h-11 md:h-14')}<p>${c.line}</p>`, { page: 'aria-hidden="true"', picture: 'fetchpriority="low"' })}
</li>`;

// The list is there twice so the logos can glide past without a gap; only the first is read out
const partnerStrip = () => `
<section class="partners" aria-labelledby="partners">
  <h2 id="partners" data-hero-item>Our Partners</h2>
  <div data-marquee data-hero-item class="partners-track">
    ${list([true, false], first => `<ul ${first ? '' : 'aria-hidden="true"'}>${list(partners, ({ name, logo, size: [w, h] }) => `<li><img src="/media/partners/${logo}" alt="${first ? name : ''}" width="${w}" height="${h}" style="width:${w / 16}em" decoding="async" draggable="false"></li>`)}</ul>`)}
  </div>
</section>`;

// ---------- pages ----------
const home = () => `
<section data-hero class="dark relative flex h-[calc(100svh-var(--strip))] min-h-168 flex-col md:min-h-160 justify-end overflow-hidden bg-navy text-white">
  <video data-hero-video class="absolute inset-0 size-full object-cover" poster="/media/hero.webp" autoplay muted loop playsinline preload="auto" aria-hidden="true"><source src="/media/hero.mp4" type="video/mp4"></video>
  <div class="absolute inset-0 bg-linear-to-t from-navy via-navy/45 to-navy/5"></div>
  <div class="wrap relative w-full pb-10 md:pb-14">
    <h1 data-hero-title class="display max-w-4xl">Strategy, capital and space under one roof</h1>
    <div class="hero-text">
      <p data-hero-item class="mt-6 mb-8 max-w-xl text-lg text-white/85">Meridian Holdings is the parent company of NovAxis Holdings, VXCapital and Neon. Three companies, each working on problems that take years to solve well.</p>
      <div data-hero-item>${button('/companies', 'See our companies')}</div>
    </div>
  </div>
  <div data-hero-item class="wrap relative flex items-center justify-between gap-6">
    <a href="#about" class="hidden items-center gap-3 lg:flex">Scroll <span data-bob>${icon('down', 'size-4')}</span></a>
    <ul data-files="closed" class="files files-closed">${list(companies, smallFile)}</ul>
  </div>
</section>

${partnerStrip()}

<section id="about" class="wrap grid gap-12 py-24 md:grid-cols-2 md:gap-16 md:py-32">
  <div class="flex flex-col">
    ${eyebrow('About the group')}
    <h2 data-fill class="h2">A meridian is a line that connects distant points. We own companies that work far apart and share one long view.</h2>
    <p data-rise class="mt-8 mb-8 max-w-lg text-slate">One advises, one invests and one builds for orbit. Meridian gives them steady ownership, shared services and a reason to pick up the phone to each other.</p>
    <div data-rise>${button('/about', 'About us')}</div>
  </div>
  ${image('facade', { cls: 'aspect-4/5 md:aspect-auto md:min-h-170' })}
</section>

<section class="bg-mist py-24 md:py-32"><div class="wrap">
  ${sectionHead('Our companies', 'Three companies, three fields')}
  <div data-files class="files">${list(companies, companyFile)}</div>
  <div data-rise class="mt-12 text-center">${button('/companies', 'View all companies')}</div>
</div></section>

<section class="wrap py-24 md:py-32">
  ${sectionHead('Our work', 'The problems people bring us')}
  <div class="grid gap-10 md:grid-cols-2">${list(work.slice(0, 2), workTall)}</div>
  <div data-rise class="mt-14 text-center">${button('/work', 'View all work')}</div>
</section>

<section class="dark bg-navy py-24 text-white md:py-32"><div class="wrap">
  ${sectionHead('Why one group', 'Better apart, stronger together')}
  <div class="grid gap-12 md:grid-cols-3">
    ${list(companies, c => `<a href="${companyUrl(c)}" data-rise class="group block"><p class="text-5xl font-medium tracking-tight">${c.verb}</p><div class="mt-6 mb-8">${companyLogo(c, 'h-16')}</div>${image(c.image, { cls: 'aspect-3/2 hover-zoom' })}</a>`)}
  </div>
</div></section>

<section class="wrap py-24 md:py-32" aria-roledescription="carousel" aria-label="Inside the group" data-slider>
  <div class="relative isolate aspect-4/5 overflow-hidden bg-navy text-white sm:aspect-video lg:aspect-21/9">
    ${list([['traffic', 'novaxis', 'NovAxis starts with the business as it really runs, then works out what has to change.'], ['citylights', 'vxcapital', 'VXCapital looks for networks that people would use even if nobody mentioned the technology.'], ['earthnight', 'neon', 'Neon plans every mission from the question backwards, and from the end of its life forwards.']], ([img, slug, text], i) => `
    <div data-slide role="group" aria-roledescription="slide" aria-label="${i + 1} of 3" class="absolute inset-0 ${i ? 'invisible' : ''}"><img src="/media/${img}.webp" alt="" class="size-full object-cover" loading="lazy"><div class="absolute inset-0 bg-linear-to-t from-navy/90 to-navy/10"></div><div data-caption class="dark absolute inset-x-6 bottom-16 mx-auto max-w-xl text-center">${companyLogo(companies.find(c => c.slug === slug), 'mx-auto mb-5 h-16 md:h-20')}<p class="text-lg md:text-xl">${text}</p></div></div>`)}
    <button type="button" data-prev aria-label="Previous slide" class="slide-button left-4 z-10">${icon('back', 'size-5')}</button>
    <button type="button" data-next aria-label="Next slide" class="slide-button right-4 z-10">${icon('arrow', 'size-5')}</button>
    <div data-dots class="absolute z-10 inset-x-0 bottom-7 flex justify-center gap-2" aria-hidden="true"><i></i><i></i><i></i></div>
  </div>
</section>

<section class="wrap pb-24 md:pb-32">
  ${sectionHead('What to expect', 'How it feels to work with us')}
  <div class="grid gap-6 md:grid-cols-3">${list(companies, expectCard)}</div>
</section>

<section class="bg-mist py-24 md:py-32"><div class="wrap">
  ${sectionHead('Insights', 'Plain writing on complicated things')}
  <div class="grid gap-6 md:grid-cols-3">${list(insights.slice(0, 3), a => insightCard(a))}</div>
</div></section>`;

const about = () => `
${pageHead('About us', 'One parent, three companies, a long horizon')}
<section class="wrap grid gap-10 pb-24 md:grid-cols-2 md:gap-14 md:pb-32">
  ${image('roof', { cls: 'aspect-square md:aspect-auto md:min-h-140', motion: 'load' })}
  <div class="flex flex-col">
    <h2 data-rise class="text-2xl font-medium">We build and own companies in fields that reward patience.</h2>
    <p data-rise class="mt-5 mb-8 text-slate">Meridian Holdings sits above three businesses: a consulting firm, an investment and blockchain firm, and a space company. Each is run by people who know its field. The parent sets direction, looks after governance and takes the long view when the short one is tempting.</p>
    <div data-rise class="mb-8">${button('/contact', 'Get in touch')}</div>
    <div data-rise>${tags(['Consulting', 'Investment', 'Blockchain', 'Space'])}</div>
    <div data-rise class="dark mt-10 grid grid-cols-2 bg-navy text-white md:mt-auto md:ml-20">
      <div class="p-6"><p class="text-4xl font-medium tracking-tight">3</p><p class="mt-2">companies in one group</p></div>
      ${image('limb', { motion: '' })}
    </div>
  </div>
</section>
<section class="wrap pb-24 md:pb-32">
  ${sectionHead('Our purpose', 'Why Meridian exists')}
  <div class="grid items-center gap-10 md:grid-cols-2 md:gap-14">
    <div>
      <p data-fill class="text-2xl leading-snug font-medium">Good companies in difficult fields are often sold, merged or rushed before they are ready. We set up Meridian so that ours would not be.</p>
      <p data-rise class="mt-6 mb-8 text-slate">A shared parent means each company can plan beyond the next quarter and call on skills it would not have alone.</p>
      <h3 data-rise class="mb-4 text-lg font-medium">What the parent provides</h3>
      <div data-rise>${tags(['Long-term ownership', 'Governance', 'Finance and legal', 'Shared services', 'Introductions'])}</div>
    </div>
    ${image('bridge', { cls: 'aspect-4/3' })}
  </div>
</section>
<section class="bg-mist py-24 md:py-32"><div class="wrap">
  ${sectionHead('Our companies', 'What each one does')}
  <div class="grid gap-6 md:grid-cols-3">${list(companies, c => `
    <a href="${companyUrl(c)}" data-rise class="group flex flex-col bg-white p-6"><h3>${companyLogo(c, 'h-16')}</h3><p class="mt-6 mb-6 text-slate">${c.line}</p><div class="mb-6">${tags(c.tags)}</div><div class="mt-auto">${image(c.image, { cls: 'aspect-3/2 hover-zoom', motion: '' })}</div></a>`)}</div>
  <div data-rise class="mt-12 text-center">${button('/companies', 'View all companies')}</div>
</div></section>
${process}
<section class="wrap py-24 md:py-32">
  ${sectionHead('At a glance', 'The group on one page')}
  <div class="grid items-center gap-10 md:grid-cols-2 md:gap-14">
    ${image('boardroom', { cls: 'aspect-5/4' })}
    <dl>${list([[`<span role="img" aria-label="Meridian Holdings">${logo('h-11 w-auto')}</span>`, 'Parent company'], ...companies.map(c => [companyLogo(c, 'h-14'), c.field])], ([a, b]) => `<div data-rise class="flex min-h-28 items-center justify-between gap-6 border-b border-line py-5"><dt>${a}</dt><dd class="text-right text-slate">${b}</dd></div>`)}</dl>
  </div>
</section>
<section class="bg-mist py-24 md:py-32"><div class="wrap">
  ${sectionHead('Our values', 'What we hold each other to')}
  <div class="grid gap-6 md:grid-cols-3">${list(values, v => `<div data-rise class="flex min-h-80 flex-col bg-white p-5"><div class="flex items-start justify-between"><span class="grid size-12 place-items-center bg-orbit text-white">${icon(v.icon)}</span>${image(v.image, { cls: 'size-28', motion: '' })}</div><h3 class="mt-auto pt-10 text-xl font-medium">${v.h}</h3><p class="mt-3 text-slate">${v.p}</p></div>`)}</div>
</div></section>
${team.length ? `<section class="wrap py-24 md:py-32">${sectionHead('Leadership', 'Who leads the group')}<div class="grid gap-6 md:grid-cols-3">${list(team, m => `<div data-rise class="relative">${image(m.image, { alt: m.name, cls: 'aspect-4/5' })}<div class="absolute inset-x-4 bottom-4 bg-white p-4"><h3 class="font-medium">${m.name}</h3><p class="text-sm text-slate">${m.role}</p></div></div>`)}</div></section>` : ''}`;

const companiesPage = () => `
${pageHead('Our companies', 'Three companies, three fields', 'Each company has its own team and its own way of working. They share an owner, and they share what they learn.')}
<section class="wrap grid gap-8 pb-24 md:pb-32">${list(companies, companyRow)}</section>`;

const sidebarLayout = (aside, body) => `
<section class="wrap grid gap-12 py-16 md:grid-cols-[1fr_2.2fr] md:gap-16 md:py-20">
  <aside class="md:sticky md:top-28 md:self-start">${aside}</aside>
  <div class="prose">${body}</div>
</section>`;

// When a list names the companies, their marks take the place of the usual bullets
const bullets = items => {
  const named = items.map(text => companies.find(c => text.includes(c.name.split(' ')[0])));
  if (!named.some(Boolean)) return list(items, text => `<li>${text}</li>`);
  return list(items, (text, i) => `<li class="-ml-6 flex items-center gap-3"><span class="grid w-7 shrink-0 place-items-center">${named[i] ? companyMark(named[i], 'h-6') : '<i class="size-1.5 bg-orbit"></i>'}</span>${text}</li>`);
};

const prose = (sections, img) => list(sections, (s, i) => `
  <h2 data-rise>${s.h}</h2>${list(s.p, p => `<p data-rise>${p}</p>`)}
  ${s.list ? `<ul data-rise>${bullets(s.list)}</ul>` : ''}
  ${i === 0 ? image(img, { cls: 'my-10 aspect-video' }) : ''}`);

const companyPage = c => `
<div class="wrap pt-32 pb-10 md:pt-40 md:pb-14">${eyebrow(c.field)}<h1 data-rise class="mt-7">${companyLogo(c, 'h-28 md:h-40')}</h1><p data-rise class="lead mt-8 max-w-2xl">${c.line}</p></div>
<div class="wrap">${image(c.cover, { cls: 'aspect-4/3 md:aspect-2/1', motion: 'load' })}</div>
${sidebarLayout(`
  <div data-rise class="bg-mist p-6">
    <h2 class="text-xl font-medium">What to expect</h2>
    <ul class="mt-5 space-y-3">${list(c.points, p => `<li class="flex gap-3">${icon('check', 'size-5 mt-0.5 shrink-0 text-orbit')}${p}</li>`)}</ul>
    <div class="mt-7 bg-white p-5"><p class="mb-5 text-lg font-medium">${c.cta}</p>${button(`/contact?company=${c.slug}`, 'Contact us')}</div>
  </div>`, prose(c.sections, c.image) + (c.risk ? `<p data-rise class="border-l-2 border-orbit pl-5 text-base!">${site.riskNote}</p>` : ''))}
<section class="wrap pb-24 md:pb-32">${sectionHead('Also in the group', 'The other companies')}<div class="grid gap-8">${list(others(companies, c.slug, 2), companyRow)}</div></section>`;

const workPage = () => `
${pageHead('Our work', 'The problems people bring us', 'These pages explain how we approach each kind of work. Client case studies will join them as we are able to share them.')}
<section class="wrap grid gap-8 pb-24 md:pb-32">${list(work, workRow)}</section>`;

const workDetail = w => `
<div class="wrap pt-32 pb-12 md:pt-40"><h1 data-lines class="h1 max-w-4xl">${w.title}</h1>
  <div class="mt-8 grid gap-8 md:grid-cols-2"><p data-rise class="lead max-w-lg">${w.summary}</p><div data-rise class="md:justify-self-end">${facts(w)}</div></div></div>
<div class="wrap">${image(w.cover, { cls: 'aspect-4/3 md:aspect-2/1', motion: 'load' })}</div>
${sidebarLayout(`
  <div data-rise class="border-8 border-mist p-6"><span class="text-orbit">${icon('flag', 'size-8')}</span><p class="mt-5 text-slate">Facing something similar?</p><p class="mt-1 mb-6 text-xl font-medium">Tell us where you are with it.</p>${button(`/contact${w.company === 'group' ? '' : `?company=${w.company}`}`, 'Start a conversation')}</div>`,
  `<div data-rise class="mb-6">${tags(w.tags)}</div><p data-rise class="text-xl! text-navy!">${w.intro}</p>${prose(w.sections, w.image)}${w.company === 'vxcapital' || w.company === 'group' ? `<p data-rise class="border-l-2 border-orbit pl-5 text-base!">${site.riskNote}</p>` : ''}`)}
<section class="wrap pb-24 md:pb-32">${sectionHead('Related work', 'Other problems we take on')}<div class="grid gap-8">${list(others(work, w.slug, 2), workRow)}</div></section>`;

const insightsPage = () => `
${pageHead('Insights', 'Plain writing on complicated things')}
<section class="wrap grid gap-8 pb-24 md:grid-cols-2 md:pb-32">${list(insights, a => insightCard(a, true))}</section>`;

const insightPage = a => `
<article><div class="wrap pt-32 pb-10 md:pt-40"><h1 data-lines class="h1 max-w-4xl">${a.title}</h1>
  <p data-rise class="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm"><span class="bg-mist px-3 py-1.5">${a.tag}</span><time datetime="${a.date}">${formatDate(a.date)}</time></p></div>
<div class="wrap">${image(a.cover, { cls: 'aspect-4/3 md:aspect-2/1', motion: 'load' })}</div>
<div class="prose mx-auto max-w-4xl px-6 py-16 md:py-20">${list(a.body, b => {
    if (b.image) return image(a.image, { cls: 'my-10 aspect-video' });
    if (b.quote) return `<blockquote data-rise class="my-10 bg-orbit p-8 text-center text-2xl leading-snug font-medium text-white md:p-12">${b.quote}</blockquote>`;
    const tag = b.ordered ? 'ol' : 'ul';
    return `${b.h ? `<h2 data-rise>${b.h}</h2>` : ''}${b.p ? `<p data-rise>${b.p}</p>` : ''}${b.list ? `<${tag} data-rise>${list(b.list, l => `<li>${l}</li>`)}</${tag}>` : ''}`;
  })}</div></article>
<section class="wrap pb-24 md:pb-32">${sectionHead('Keep reading', 'More from the group')}<div class="grid gap-8 md:grid-cols-2">${list(others(insights, a.slug, 2), i => insightCard(i, true))}</div></section>`;

const reviewsPage = () => (reviews.length ? `
${pageHead('Client stories', 'What our clients say')}
<section class="wrap grid gap-8 pb-24 md:pb-32">${list(reviews, r => `<figure data-rise class="grid gap-8 border border-line p-6 md:grid-cols-[1fr_1.4fr_1.2fr] md:p-8"><figcaption><p class="text-xl font-medium">${r.name}</p><p class="text-slate">${r.role}</p></figcaption><blockquote class="text-lg leading-relaxed">${r.quote}</blockquote>${r.image ? image(r.image, { alt: r.name, cls: 'aspect-square' }) : ''}</figure>`)}</section>` : `
${pageHead('Client stories', 'We publish stories when clients are ready to tell them', 'Much of our work is confidential, so this page will fill slowly. Until then, here is what each company commits to from the first conversation.')}
<section class="wrap grid gap-6 pb-24 md:grid-cols-3 md:pb-32">${list(companies, expectCard)}</section>`);

// An answer that introduces all three companies shows their marks
const companyLinks = text => (companies.every(c => text.includes(c.name))
  ? `<p class="flex flex-wrap gap-x-8 gap-y-3 text-navy">${list(companies, c => `<a href="${companyUrl(c)}" class="transition-colors hover:text-orbit">${markAndName(c)}</a>`)}</p>` : '');

const faqPage = () => `
${pageHead('Questions', 'Things people ask us')}
<section class="wrap grid gap-10 pb-24 md:grid-cols-2 md:gap-14 md:pb-32">
  ${image('meeting', { cls: 'aspect-square md:aspect-auto md:min-h-150', motion: 'load' })}
  <div class="flex flex-col">
    <div>${list(faqs, ([q, a]) => `<details data-rise name="faq" class="faq border-b border-line"><summary>${q}${icon('plus', 'size-5 shrink-0')}</summary><div class="faq-body"><p>${a}</p>${companyLinks(a)}</div></details>`)}</div>
    <div data-rise class="dark mt-10 bg-navy p-6 text-white md:mt-auto"><p class="mb-5 text-xl font-medium">Have a question that is not here?</p>${button('/contact', 'Ask us')}</div>
  </div>
</section>
${callToAction('Start with a conversation', 'A few sentences about what you are working on is enough.')}`;

const contactPage = () => {
  const c = site.contact;
  const rows = [['Address', c.address], ['Phone', c.phone], ['Email', c.email]].filter(([, v]) => v);
  const field = (id, label, attrs = '', required = false) => `<div><label for="${id}" class="mb-2 block text-sm">${label}${required ? '' : ' <span class="text-slate">(optional)</span>'}</label><input id="${id}" name="${id}" class="field" ${attrs} ${required ? 'required' : ''}></div>`;
  return `
${pageHead('Contact', 'Tell us what you are working on')}
<section class="wrap grid gap-10 pb-24 md:grid-cols-2 md:gap-14 md:pb-32">
  <div class="flex flex-col gap-8">
    <dl>${list([...rows, ...companies.map(x => [x.field, markAndName(x, 'h-6')])], ([k, v]) => `<div data-rise class="flex justify-between gap-6 border-b border-line py-4"><dt class="text-slate">${k}</dt><dd class="text-right">${v}</dd></div>`)}</dl>
    ${image('cupola', { cls: 'aspect-4/3 md:aspect-auto md:min-h-80 md:flex-1', motion: 'load' })}
  </div>
  <form data-form="/api/contact" data-rise class="grid gap-5 border border-line p-6 sm:grid-cols-2 md:p-8">
    ${field('name', 'Name', 'maxlength="120" autocomplete="name"', true)}
    ${field('email', 'Email', 'type="email" maxlength="200" autocomplete="email"', true)}
    ${field('phone', 'Phone', 'type="tel" maxlength="40" autocomplete="tel"')}
    <div><label for="company" class="mb-2 block text-sm">Who is this for?</label><select id="company" name="company" class="field"><option value="meridian">Meridian Holdings</option>${list(companies, x => `<option value="${x.slug}">${x.name}</option>`)}</select></div>
    <div class="sm:col-span-2"><label for="message" class="mb-2 block text-sm">Message</label><textarea id="message" name="message" rows="7" maxlength="4000" required class="field resize-y"></textarea></div>
    <div class="hidden" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
    <div class="flex flex-wrap items-center justify-between gap-5 sm:col-span-2"><p class="max-w-xs text-sm text-slate">We use your details to reply to you. See our <a class="link" href="/privacy">privacy policy</a>.</p>
      <button class="btn"><span class="btn-label">Send message</span><span class="btn-tile">${icon('arrow', 'size-4')}${icon('arrow', 'size-4')}</span></button></div>
    <p data-status role="status" class="min-h-6 sm:col-span-2"></p>
  </form>
</section>`;
};

const legalPage = l => `
${pageHead('', l.title, l.summary)}
<div class="wrap"><div class="prose max-w-3xl pb-24 md:pb-32"><p data-rise class="text-base!">Last updated ${l.updated}</p>${list(l.body, ([h, p]) => `<h2 data-rise>${h}</h2><p data-rise>${p}</p>`)}</div></div>`;

const notFound = () => `
<section class="wrap flex min-h-[80svh] flex-col items-start justify-center pt-24"><h1 data-lines class="h1 max-w-3xl">This page is off the map</h1><p data-rise class="lead mt-6 mb-8 max-w-xl">The address may have changed or never existed. The home page is a good place to pick up the trail.</p><div data-rise>${button('/', 'Go to the home page')}</div></section>`;

// ---------- routes ----------
export const routes = [
  { path: '/', title: '', description: 'Meridian Holdings is the parent company of NovAxis Holdings, VXCapital and Neon, working in consulting, investment and blockchain, and space.', body: home },
  { path: '/about', title: 'About', description: 'Why Meridian Holdings exists, how the group is organised and what we value.', body: about },
  { path: '/companies', title: 'Companies', description: 'The three companies of Meridian Holdings: NovAxis Holdings, VXCapital and Neon.', body: companiesPage },
  ...companies.map(c => ({ path: companyUrl(c), title: c.name, description: c.line, body: () => companyPage(c) })),
  { path: '/work', title: 'Work', description: 'The kinds of problems Meridian Holdings and its companies take on, and how we approach them.', body: workPage },
  ...work.map(w => ({ path: `/work/${w.slug}`, title: w.title, description: w.summary, body: () => workDetail(w) })),
  { path: '/insights', title: 'Insights', description: 'Articles on strategy, digital assets and space from Meridian Holdings.', body: insightsPage },
  ...insights.map(a => ({ path: `/insights/${a.slug}`, title: a.title, description: a.summary, body: () => insightPage(a) })),
  { path: '/reviews', title: 'Client stories', description: 'What to expect when you work with the companies of Meridian Holdings.', body: reviewsPage },
  { path: '/faq', title: 'Questions', description: 'Answers to common questions about Meridian Holdings and its companies.', body: faqPage },
  { path: '/contact', title: 'Contact', description: 'Get in touch with Meridian Holdings, NovAxis Holdings, VXCapital or Neon.', body: contactPage },
  { path: '/privacy', title: legal.privacy.title, description: legal.privacy.summary, body: () => legalPage(legal.privacy) },
  { path: '/terms', title: legal.terms.title, description: legal.terms.summary, body: () => legalPage(legal.terms) },
];
export const missing = { path: '/404', title: 'Page not found', description: 'This page could not be found.', body: notFound };

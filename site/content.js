// All the words on the site live here. Edit this file to change what the pages say.

export const site = {
  name: 'Meridian Holdings',
  // Leave a value empty and the site hides that line.
  contact: { email: '', phone: '', address: '' },
  social: { linkedin: '', x: '', instagram: '' },
  riskNote: 'Nothing on this site is investment advice or an offer to buy or sell any asset. Digital assets are high risk and you can lose all the money you put in.',
};

export const companies = [
  {
    slug: 'novaxis',
    name: 'NovAxis Holdings',
    field: 'Consulting',
    verb: 'Advise',
    line: 'Strategy and operations advice for companies at a turning point.',
    tags: ['Strategy', 'Operations', 'Market entry'],
    summary: 'NovAxis works with leadership teams when a decision is too large to get wrong: entering a market, restructuring the business, or getting it ready for outside capital.',
    cover: 'roof',
    image: 'meeting',
    card: 'tower',
    points: ['Scope agreed before work starts', 'Advice you can act on the same week', 'A clean handover at the end'],
    cta: 'Bring us the decision you keep postponing.',
    expect: 'You will know what we think and why. If the answer is that you do not need us, we will tell you in the first conversation.',
    sections: [
      { h: 'What NovAxis does', p: ['Most advice fails between the presentation and the Monday after it. NovAxis is set up to close that gap. We study the business, agree the decision that matters most, and stay until the plan is running.', 'The work usually begins with one question from the leadership team. We answer that question first, then look at what it changes elsewhere.'] },
      { h: 'Where we help', p: ['Engagements tend to fall into one of these areas.'], list: ['Corporate and growth strategy', 'Operating model and cost structure', 'Entering a new market or sector', 'Preparing for investment or sale', 'Governance for founder-led companies'] },
      { h: 'How an engagement runs', p: ['We start with a short diagnostic and a written scope. From there the team works alongside yours, with a fixed point each week to review progress and change course if the facts have changed.'] },
    ],
    // The longer company page. film: a file in public/media without its ending (each has a -phone version and a .webp still)
    // NovAxis has its own editorial page (nx* in site/pages.js). Films: Mixkit, Free License
    story: {
      film: 'novaxis/skyline',
      wideFilm: 'novaxis/rooftop',
      bandFilm: 'novaxis/talk',
      title: 'Advice that survives the Monday after',
      statement: 'Most advice fails between the presentation and the Monday after it. NovAxis is set up to close that gap, and to stay until the plan is running.',
      intro: [
        'We study the business as it really runs, agree the decision that matters most, and answer that one first.',
        'The work usually begins with one question from the leadership team. Once it is answered, we look at what it changes elsewhere.',
      ],
      expectTitle: 'What working with us is like',
      expect: [
        { h: 'Scope agreed before work starts', p: 'A written scope you can hold us to, agreed before the first day of work.' },
        { h: 'Advice you can act on the same week', p: 'Each recommendation comes with its first steps, who owns them and the order to take them in.' },
        { h: 'A clean handover at the end', p: 'Your team keeps the plans, the models and the reasoning behind them.' },
      ],
      reading: [
        ['insight', 'before-you-enter-a-new-market'],
        ['work', 'entering-a-new-market'],
        ['insight', 'what-a-holding-company-does'],
      ],
      capabilitiesHead: ['Where we help', 'Five kinds of turning point'],
      capabilities: [
        { h: 'Corporate and growth strategy', p: 'Where to compete, how to win and what to stop doing, written so the whole team can act on it.' },
        { h: 'Operating model and cost structure', p: 'How the work is organised, what it costs and where the effort goes, rebuilt around the decisions that matter.' },
        { h: 'Entering a new market or sector', p: 'A shortlist compared on the same measures and tested with real buyers before anything is signed.' },
        { h: 'Preparing for investment or sale', p: 'The numbers, the story and the governance an outside investor will ask about, in order before they ask.' },
        { h: 'Governance for founder-led companies', p: 'Boards, roles and reporting that let a growing company keep its pace without losing control.' },
      ],
      stepsHead: ['How an engagement runs', 'Four steps, one decision at a time'],
      steps: [
        { h: 'Diagnose', p: 'A short look at the business as it really runs, and a written scope you can hold us to.', film: 'novaxis/step-diagnose' },
        { h: 'Decide', p: 'We agree the one decision that matters most, and answer that first.', film: 'novaxis/step-decide' },
        { h: 'Work alongside', p: 'Our team works with yours, with a fixed point each week to review progress and change course.', film: 'novaxis/step-alongside' },
        { h: 'Hand over', p: 'We stay until the plan is running, then hand over cleanly, with nothing only we understand.', film: 'novaxis/step-handover' },
      ],
    },
  },
  {
    slug: 'vxcapital',
    name: 'VXCapital',
    field: 'Investment and blockchain',
    verb: 'Invest',
    line: 'Capital and engineering for digital assets and the companies building on them.',
    tags: ['Digital assets', 'Tokenisation', 'Venture'],
    summary: 'VXCapital invests in blockchain infrastructure and the companies that depend on it. It also builds: the same team that assesses a protocol can help put an asset on one.',
    cover: 'citylights',
    image: 'circuit',
    card: 'cables',
    points: ['Technical review before any commitment', 'Custody and controls considered first', 'Risks written down in plain language'],
    cta: 'Show us what you are building.',
    expect: 'Every conversation includes the ways it could go wrong. We would rather lose a deal than have someone surprised by the risk.',
    risk: true,
    sections: [
      { h: 'What VXCapital does', p: ['Blockchains are useful when several parties need to rely on the same record and none of them should own it. VXCapital looks for places where that is true and the rest of the business still makes sense without the word blockchain in it.', 'We read the code as well as the pitch. An investment case that ignores how a system works, or how it could fail, is not finished.'] },
      { h: 'Where we focus', p: ['Our interest sits in four areas.'], list: ['Settlement and payment infrastructure', 'Tokenised real-world assets', 'Security, custody and compliance tools', 'Early-stage companies building on open networks'] },
      { h: 'How we decide', p: ['Each opportunity goes through a technical review, a legal and regulatory review, and a plain test of whether customers would pay for it. All three have to pass.'] },
    ],
    // VXCapital has its own editorial page, built from the same parts as NovAxis (nx* and vx* in site/pages.js). Films: Mixkit, Free License
    story: {
      film: 'vxcapital/district',
      wideFilm: 'vxcapital/skyline',
      bandFilm: 'vxcapital/towers',
      title: 'Capital for the rails of digital finance',
      introLabel: 'Overview',
      heroLink: 'Our investment process',
      statement: 'Blockchains earn their place where several parties must rely on the same record and none of them should control it. VXCapital invests where that holds, and where the business would still stand if the technology were never mentioned.',
      intro: [
        'Much of the financial system still reconciles separate ledgers after the fact: correspondent chains, batch files, cut-off times and days of exposure between a trade and its settlement. Shared ledgers can collapse that sequence into a single event, in which the asset and the payment change hands together. That is the shift we invest in.',
        'We read the code as well as the pitch. An investment case that ignores how a system works, how it is governed and how it could fail is not finished. The same team that assesses a protocol can help a company put an asset on one, design its controls and prepare it for auditors and regulators.',
      ],
      facts: [
        ['Focus', 'Settlement, tokenised assets, custody and the companies building on them'],
        ['Approach', 'Capital alongside engineering, from first review to the next financing round'],
        ['Diligence', 'Technical, legal and commercial reviews, each one a pass-or-fail gate'],
      ],
      focusHead: ['Where we invest', 'Four areas of focus'],
      focusIntro: 'Each area is held to the same test: customers must want the product for what it does, not for the technology underneath it.',
      focus: [
        { h: 'Settlement and payment infrastructure', p: 'Systems that move value between institutions and confirm, with finality, that it has moved. The prize is delivery versus payment without a clearing delay, less collateral held against unsettled trades, and one record both sides can check instead of two they must reconcile.', look: ['Settlement finality that holds in law as well as in code', 'Connections to existing payment and messaging systems', 'Throughput and fees that survive real volume'] },
        { h: 'Tokenised real-world assets', p: 'Treasury bills, money market funds, private credit, property and receivables, recorded as tokens. A token is only as good as the legal claim behind it, so we start with the structure: who holds the underlying asset, how holders are protected if the issuer fails, and how redemption works on a bad day.', look: ['A bankruptcy-remote structure with a named custodian', 'A clear registry, transfer agent and redemption process', 'Transfer restrictions that match the investor rules'] },
        { h: 'Security, custody and compliance', p: 'The controls an institution needs before it can hold digital assets at all: key management, policy engines that require several approvals, transaction monitoring, and reporting that lets auditors and regulators see what happened and when.', look: ['Keys held with multi-party computation or hardware security modules', 'Segregated assets and independent attestation', 'Monitoring that meets anti-money-laundering and travel-rule duties'] },
        { h: 'Early-stage companies on open networks', p: 'Founders whose customers would pay for the product if nobody mentioned the technology underneath it. We back them early and stay close while the product, the controls and the regulatory position mature together.', look: ['A real customer problem, not a token in search of one', 'Token or equity terms that align founders, investors and users', 'A credible route to regulatory clarity where they sell'] },
      ],
      stepsHead: ['Investment process', 'Three reviews must pass before terms are discussed'],
      steps: [
        { h: 'Technical review', p: 'We read the code, the architecture and the audit history, then ask how the system could fail: administrator keys and upgrade paths, oracle and bridge dependencies, validator concentration, and what happens to users\u2019 assets if any of them goes wrong.', film: 'vxcapital/step-technical' },
        { h: 'Legal and regulatory review', p: 'We establish what the asset is in law in each market where it will be offered, whether a security, a payment instrument or neither, and which licences the business needs for custody, exchange or issuance. Sanctions, anti-money-laundering and tax treatment belong to the same review.', film: 'vxcapital/step-legal' },
        { h: 'Customer test', p: 'We speak to the people who would pay. If the product only works while a token price rises, or only for users who already hold crypto, it fails this test however elegant the engineering.', film: 'vxcapital/step-customer' },
        { h: 'Terms and controls', p: 'Before capital moves we agree the terms, the information rights and how any tokens will be held: with a qualified custodian or under multi-party approval, with vesting and lock-ups written into the agreement.', film: 'vxcapital/step-terms' },
        { h: 'Ownership', p: 'After investing we review security, treasury and regulatory position every quarter, and help with hiring, audits, the next financing round and conversations with regulators.', film: 'vxcapital/step-ownership' },
      ],
      risksHead: ['Risk', 'How we look at risk'],
      risksIntro: 'Digital assets concentrate risks that traditional finance spreads across separate institutions. We name each one, decide who carries it, and write down what would make us walk away.',
      risks: [
        ['Smart contract', 'Audit history, formal verification where it matters, who holds the upgrade keys and how long a change must wait before it takes effect.'],
        ['Custody', 'Who controls the keys, how many approvals a transfer needs, and how assets are kept apart from the operator\u2019s own.'],
        ['Counterparty', 'Exposure to exchanges, lenders, bridges and market makers, and what happens to positions if one of them fails.'],
        ['Liquidity', 'The depth of the market for the asset, the redemption terms, and how quickly a position could be exited under stress.'],
        ['Market', 'Volatility, correlation with the wider digital asset market, and the assumptions behind any valuation.'],
        ['Regulatory', 'How the asset and the business are treated in each market, and how exposed the model is to a change in the rules.'],
        ['Governance', 'Who can change the protocol or the company, how those decisions are made, and how token holders are protected.'],
        ['Operational', 'Incident response, reliance on key people and outside providers, and the quality of financial controls.'],
      ],
      expectLabel: 'Custody and controls',
      expectTitle: 'Controls before capital',
      expectImage: 'vxcapital/tower',
      expect: [
        { h: 'Technical review before any commitment', p: 'No term sheet is signed until our engineers have reviewed the code, the architecture and the key management.' },
        { h: 'Custody and controls considered first', p: 'Digital assets we hold sit with qualified custodians or under multi-party approval, never on a single key.' },
        { h: 'Risks written down in plain language', p: 'Every investment memo sets out how the investment could lose money before it sets out how it could make it.' },
      ],
      reading: [
        ['insight', 'how-to-read-a-token'],
        ['work', 'bringing-real-assets-on-chain'],
        ['insight', 'what-a-holding-company-does'],
      ],
    },
  },
  {
    slug: 'neon',
    name: 'Neon',
    field: 'Space',
    verb: 'Explore',
    line: 'Making orbit practical for the organisations that could use it.',
    tags: ['Small satellites', 'Mission design', 'Earth observation'],
    summary: 'Neon is the space company of the group. It works on small satellites, the missions that carry them and the data they send home.',
    cover: 'earthnight',
    image: 'cubesat',
    card: 'solar',
    points: ['Begins with the question, not the hardware', 'Designed for a full life, including disposal', 'Data you can use without a space team'],
    cta: 'Tell us what you need to see from up there.',
    expect: 'We start with what you need to know, then ask whether a satellite is the right way to learn it. Sometimes existing data is enough.',
    sections: [
      { h: 'What Neon does', p: ['Small satellites have brought orbit within reach of organisations that are not space agencies. What remains hard is everything around the spacecraft: choosing the orbit, securing a launch, meeting licence conditions and turning raw data into an answer. That is the work Neon takes on.'] },
      { h: 'Where we work', p: ['Neon covers a mission from the first sketch to the last pass.'], list: ['Mission concept and feasibility', 'Small satellite design and integration', 'Launch planning and licensing support', 'Earth observation data and analysis'] },
      { h: 'Responsible by design', p: ['Low Earth orbit is shared and increasingly busy. Every mission is planned with the end in mind, so that nothing we put up is left behind longer than it needs to be.'] },
    ],
    story: {
      film: 'neon/orbit',
      credit: 'Footage: NASA. The opening film shows NASA’s Artemis II, SpaceX’s Falcon Heavy and Falcon 9, and Firefly Aerospace’s Blue Ghost coming down on the Moon. Vehicles are shown for illustration: Neon did not build or launch them, and this does not suggest endorsement by NASA, SpaceX or Firefly Aerospace.',
      title: 'Making orbit practical',
      statement: 'Small satellites have brought orbit within reach of organisations that are not space agencies. What remains hard is everything around the spacecraft, and that is the work Neon takes on.',
      // The launch that plays as the page scrolls: 84 frames, 8 a second, liftoff on frame 28
      liftoff: { frames: 84, fps: 8, zero: 28 },
      chapters: [
        { film: 'neon/pad', kicker: 'Before launch', h: 'Months of preparation for minutes of flight', p: 'Neon books the ride, prepares the licence applications and makes sure the spacecraft is ready for the shaking and the cold.' },
        { film: 'neon/ascent', kicker: 'Launch', h: 'A shared ride to orbit', p: 'Rockets that land and fly again have made launches far more frequent. Small satellites can now share a ride instead of waiting years for one of their own.' },
        { film: 'neon/dragon', kicker: 'In orbit', h: 'Precision, hundreds of kilometres up', p: 'Once released, a spacecraft has a job to do and a limited life to do it in. We plan its work and its ending together.' },
        { film: 'hero', kicker: 'Back on Earth', h: 'Data you can use', p: 'What comes down is raw. Neon turns it into an answer that people without a space team can act on.' },
      ],
      stepsHead: ['A mission, end to end', 'From the first question to the last pass'],
      steps: [
        { h: 'Question', p: 'What do you need to know, how sharply and how often? Sometimes existing data already answers it.' },
        { h: 'Design', p: 'Orbit, instrument and spacecraft follow from the question, sized to do the job and no more.' },
        { h: 'Launch', p: 'A seat on a suitable rocket, the licences to fly and a spacecraft tested for the ride.' },
        { h: 'Operate', p: 'Passes planned, data brought down and turned into answers you can use.' },
        { h: 'Retire', p: 'A planned ending, so nothing stays in orbit longer than it needs to.' },
      ],
      capabilitiesHead: ['Where we work', 'Four parts of a mission'],
      capabilities: [
        { h: 'Mission concept and feasibility', p: 'Whether a satellite is the right answer at all, and what it would take to fly one.' },
        { h: 'Small satellite design and integration', p: 'Spacecraft sized to the measurement, built from proven parts and tested before they fly.' },
        { h: 'Launch planning and licensing support', p: 'Choosing a ride, meeting the conditions of a licence and planning the end of life from the start.' },
        { h: 'Earth observation data and analysis', p: 'Turning what a satellite sees into answers for people who will never touch a spacecraft.' },
      ],
    },
  },
  {
    slug: 'vantage',
    name: 'Vantage Properties',
    field: 'Real estate',
    verb: 'Build',
    line: 'Architectural estates and private residences, from the first site visit to the keys.',
    tags: ['Development', 'Private residences', 'Estate management'],
    summary: 'Vantage Properties acquires land, develops architectural estates and private residences, and looks after them once they are lived in. One team carries each project from the first site visit to the handover of the keys.',
    cover: 'cranes',
    image: 'livingroom',
    card: 'skyframe',
    points: ['A fixed brief and budget before design begins', 'Independent inspection at every stage', 'One point of contact from site to keys'],
    cta: 'Tell us about the site, or the home you have in mind.',
    expect: 'You will see the numbers behind every decision: land, construction, fees and contingency, set out before the first drawing is commissioned.',
    sections: [
      { h: 'What Vantage does', p: ['A building is judged twice: on the day the keys are handed over, and twenty years later. Vantage Properties designs, builds and manages for the second judgement.', 'We acquire land and buildings where the setting, the access and the planning position can support an exceptional home, then commission architecture that suits the place rather than the season.'] },
      { h: 'Where we work', p: ['Our projects fall into four kinds.'], list: ['Architectural estates', 'Private residences', 'Small residential developments', 'Restoration of buildings of character'] },
      { h: 'How a project runs', p: ['Every scheme starts with a written brief, a cost plan and a programme. The same team then stays with it through design, construction and handover, and afterwards if the owner wishes.'] },
    ],
    // Vantage has its own immersive page (site/vantage.js, with its motion in src/vantage.js).
    // Films and stills: Mixkit, Free License. The splash film is drawn in brand/source/film/vantage.js
    story: {
      film: 'vantage/dusk',
      wideFilm: 'vantage/topping',
      bandFilm: 'vantage/residence',
      title: 'Architecture that holds its value',
      introLabel: 'About Vantage',
      heroLink: 'How a project runs',
      statement: 'A building is judged twice: on the day the keys are handed over, and twenty years later. Vantage Properties designs, builds and manages for the second judgement.',
      intro: [
        'We acquire land and buildings where the setting, the access and the planning position can support an exceptional home, then commission architecture that suits the place rather than the season. Every scheme begins with a written brief, a cost plan and a programme, agreed before design starts.',
        'The same team stays with a project from the first site visit to the handover, and afterwards if the owner wishes. That continuity is the point: decisions made at the drawing board are still understood on site, and still on file when the building needs care.',
      ],
      facts: [
        ['Focus', 'Architectural estates, private residences and selected residential schemes'],
        ['Approach', 'Acquisition, design, construction and management under one team'],
        ['Standard', 'Independent inspection at every stage, and a full building record with the keys'],
      ],
      focusHead: ['Portfolio', 'Four kinds of place'],
      focusIntro: 'Each is held to the same test: the building must suit its site, the people who live in it, and the people who will live in it next.',
      focus: [
        { drawing: 'estate', alt: 'A country house beyond a long striped lawn and mature trees', h: 'Architectural estates', p: 'Homes on substantial grounds, where the house, the landscape and the approach are designed as one composition. Privacy, outlook and the way the light moves through the day are fixed at the start, because they cannot be added later.', look: ['Sites with lasting privacy and outlook', 'Landscape designed with the building, not after it', 'Services and access planned for decades of use'] },
        { drawing: 'residence', alt: 'A brick townhouse with deep bay windows behind street trees', h: 'Private residences', p: 'Individual homes in established neighbourhoods, built to a brief written room by room with the people who will live in them. The brief, the budget and the programme are signed off together, so none of them is quietly traded away for another.', look: ['A brief agreed room by room', 'Materials chosen for how they age', 'Energy performance set as a target from the outset'] },
        { drawing: 'development', alt: 'Glass balconies stacked up the face of a modern apartment building', h: 'Residential developments', p: 'Small collections of homes and apartments, where the shared spaces, the service charges and the management are planned before a single unit is offered for sale. Buyers should know what living there will cost in year ten as well as on day one.', look: ['Light and proportion that hold across every unit', 'Clear service charges and management from day one', 'Phasing that protects early buyers'] },
        { drawing: 'restoration', alt: 'Stone apartment buildings with iron balconies above a tree-lined street', h: 'Restoration and repositioning', p: 'Buildings of character brought back into use. We record what is there before we change it, secure the consents that protected fabric requires, and fit modern services without harming what made the building worth saving.', look: ['A full condition survey before any design', 'A consent strategy for listed or protected fabric', 'Modern services fitted with care for the original'] },
      ],
      // The immersive page (site/vantage.js): the statement lights up along a line from handover to twenty years on
      prologue: { label: 'The second judgement', marks: ['The day the keys are handed over', 'Twenty years later'] },
      topping: {
        label: 'Topping out',
        title: 'The highest point, set in place',
        p: 'Topping out is the moment a structure reaches its full height. It is where our mark comes from: a frame, completed by its spire. Everything we build is measured against that moment, and against the decades that follow it.',
      },
      ledger: {
        label: 'Before the first drawing',
        title: 'One cost plan, agreed first',
        parts: [['Land', 30], ['Construction', 52], ['Fees', 10], ['Contingency', 8]],
        note: 'Proportions shown for illustration. Every project has its own cost plan.',
      },
      stepsHead: ['How a project runs', 'From the first site visit to the keys'],
      steps: [
        { h: 'Site and acquisition', p: 'We test title, access, ground conditions and planning history, and walk the site at different hours before an offer is made. If the numbers only work on optimistic assumptions, we walk away.', film: 'vantage/step-site', drawing: 'site', notes: ['Title', 'Access', 'Ground', 'Planning history', 'Light through the day'] },
        { h: 'Design and approvals', p: 'Architects, engineers and landscape designers are briefed together. The scheme, the cost plan and the planning strategy develop side by side, so the design that is approved is one that can be built for the budget.', film: 'vantage/step-design', drawing: 'design', notes: ['Brief', 'Cost plan', 'Planning strategy'] },
        { h: 'Construction', p: 'Contractors are appointed on their record as well as their price. An independent inspector reviews the work at each stage, and owners receive a written report on progress, cost and programme every week.', film: 'vantage/step-build', drawing: 'build', notes: ['Foundations', 'Frame', 'Envelope', 'Topping out'] },
        { h: 'Finishing and commissioning', p: 'Joinery, stone and services are completed and tested room by room. We carry out our own snagging inspection before the owner is asked to carry out theirs.', film: 'vantage/step-finish', drawing: 'finish', notes: ['Joinery', 'Stone', 'Services', 'Snagging'] },
        { h: 'Handover and care', p: 'The keys come with the drawings, warranties, manuals and a maintenance plan. Where owners wish, our management team looks after the property from the first day.', film: 'vantage/step-handover', drawing: 'handover', notes: ['Drawings', 'Warranties', 'Manuals', 'Maintenance', 'The keys'] },
      ],
      // Current projects in Dubai: a walkthrough, two scenes a project (the build timelapse, then inside the finished home).
      // The films are Mixkit stock clips (Free License, checked clip by clip), cut by the project cutter: representative footage, not film of these sites.
      // NOT YET CONFIRMED: project names, figures, progress and partners are placeholders, including the Binghatti Properties partnerships.
      projects: {
        label: 'Current projects · Dubai',
        title: 'Ten projects, walked through as they rise',
        intro: 'Scroll through each one: first the site as it rises, then what waits inside.',
        note: 'The films are representative footage from stock libraries, not footage of these sites.',
        list: [
          { slug: 'vantage-spire', name: 'Vantage Spire', place: 'Business Bay', kind: 'Residential tower', size: '58 storeys · 312 residences', partner: 'Joint venture with a Dubai family office', progress: 64, handover: 'Q4 2027',
            p: 'A tapering tower on the water’s edge of Business Bay, its floors drawing in as they rise towards a slender spire.', inside: 'A bedroom on a high floor: pale walls, a single statement headboard and the city beyond full-height glass.' },
          { slug: 'marina-crescent', name: 'Marina Crescent', place: 'Dubai Marina', kind: 'Residential tower', size: '46 storeys · 268 residences', partner: 'In partnership with Binghatti Properties', progress: 38, handover: 'Q2 2028',
            p: 'A curved slab that turns every home towards the water, stepping back near the top for terraces with a long view of the Gulf.', inside: 'The rooftop pool at sunset, its edge running out towards the sea.' },
          { slug: 'al-safa-villas', name: 'Al Safa Garden Villas', place: 'Al Safa', kind: 'Private villas', size: 'Six villas · 5 bedrooms each', partner: 'Developed by Vantage Properties', progress: 82, handover: 'Q1 2027',
            p: 'Six villas set among palms, each with an upper floor that reaches out over its terrace to shade the pool beneath.', inside: 'Each villa’s pool, set among palms on its own terrace.' },
          { slug: 'palm-shoreline', name: 'Palm Shoreline Residences', place: 'Palm Jumeirah', kind: 'Beachfront apartments', size: '14 storeys · 96 residences', partner: 'Co-developed with a private investor group', progress: 55, handover: 'Q3 2027',
            p: 'A low, long building on the shore whose upper floors step back, so that the higher homes gain broad planted terraces.', inside: 'A bedroom that opens onto its terrace, with the sea beyond.' },
          { slug: 'creek-horizon', name: 'Creek Horizon', place: 'Dubai Creek Harbour', kind: 'Twin residential towers', size: '52 and 42 storeys · 540 residences', partner: 'In partnership with Binghatti Properties', progress: 21, handover: 'Q4 2028',
            p: 'Two elliptical towers of different heights beside the creek, placed so that neither takes the other’s view.', inside: 'A master bedroom at dusk, with the skyline coming on beyond the window.' },
          { slug: 'jumeirah-bay', name: 'Jumeirah Bay Residence', place: 'Jumeirah Bay Island', kind: 'Private residence', size: 'Three levels · 1,850 m²', partner: 'A private client commission', progress: 91, handover: 'Q1 2027',
            p: 'A single family house on the island, built in an L around a pool that looks straight out to sea.', inside: 'The pool terrace, with palms and shaded loungers.' },
          { slug: 'hills-atelier', name: 'Hills Atelier', place: 'Dubai Hills Estate', kind: 'Townhouses', size: 'Fifteen townhouses in three terraces', partner: 'Developed by Vantage Properties', progress: 47, handover: 'Q4 2027',
            p: 'Three terraces of five townhouses, built in sequence so that the first families move in while the last terrace is finished.', inside: 'A living room of soft furniture and quiet light.' },
          { slug: 'downtown-lantern', name: 'Downtown Lantern', place: 'Downtown Dubai', kind: 'Residential tower', size: '64 storeys · 380 residences', partner: 'Joint venture with an institutional investor', progress: 12, handover: '2029',
            p: 'A tower that turns a quarter as it rises, finished with a crown that is lit at dusk.', inside: 'The residents’ pool, glazed from floor to ceiling above the city.' },
          { slug: 'circle-residences', name: 'Circle Residences', place: 'Jumeirah Village Circle', kind: 'Residential tower', size: '30 storeys · 220 residences', partner: 'In partnership with Binghatti Properties', progress: 73, handover: 'Q2 2027',
            p: 'A round tower on a landscaped podium, with homes arranged like the hours of a clock so that each has its own aspect.', inside: 'A compact suite in pale timber and white stone.' },
          { slug: 'al-barari-canopy', name: 'Al Barari Canopy', place: 'Al Barari', kind: 'Terraced residences', size: '6 storeys · 48 residences', partner: 'Developed by Vantage Properties', progress: 30, handover: 'Q1 2028',
            p: 'Homes that step back floor by floor, each terrace planted so that the building gradually disappears into the gardens around it.', inside: 'A glass room that brings the gardens inside.' },
        ],
      },
      expectLabel: 'What to expect',
      expectTitle: 'Clarity at every stage',
      expectImage: 'vantage/pool',
      expect: [
        { h: 'A fixed brief and budget before design begins', p: 'Land, construction, fees and contingency set out in one cost plan, agreed before the first drawing is commissioned.' },
        { h: 'Independent inspection at every stage', p: 'The work is checked by an inspector who reports to the owner, not to the contractor.' },
        { h: 'One point of contact from site to keys', p: 'A named project director who knows every decision on the project and the reason it was made.' },
      ],
      reading: [
        ['work', 'building-a-private-residence'],
        ['insight', 'before-you-buy-a-plot'],
        ['insight', 'what-a-holding-company-does'],
      ],
    },
  },
  {
    slug: 'terra',
    name: 'Terra Systems',
    field: 'AgriTech',
    verb: 'Grow',
    line: 'Technology that helps farms grow more from every field, with less water and fewer inputs.',
    tags: ['Precision farming', 'Smart irrigation', 'Crop and soil data'],
    summary: 'Terra Systems is the agricultural technology company of the group. It maps every field, puts sensors, irrigation control and farm data to work through the season, and helps growers produce more with less water, fertiliser and land.',
    cover: 'terra/cover',
    image: 'terra/image',
    card: 'terra/card',
    points: ['A field map before any recommendation', 'Technology fitted to the farm, not the farm to the technology', 'Results measured at every harvest'],
    cta: 'Tell us about the farm, and what it grows.',
    expect: 'You will see the map first: how each part of each field performs today, measured and written down, before we recommend changing any of it.',
    sections: [
      { h: 'What Terra does', p: ['No field is the same from one end to the other. Terra Systems maps the differences in soil, water and growth, then puts sensors, irrigation control and farm data to work so that every part of every field gets what it needs, and nothing it does not.'] },
      { h: 'Where we work', p: ['Our work falls into four systems.'], list: ['Field sensing: soil probes, weather stations and crop imagery', 'Smart irrigation: water led by the soil, not the clock', 'Protected growing: greenhouse and store climate control', 'Farm data: one record of every field, season and harvest'] },
      { h: 'How a season runs', p: ['Every season begins with a map of the fields and ends with a measured harvest, so that each year starts from what the last one taught.'] },
    ],
    // Terra has its own page (site/terra.js, with its motion in src/terra.js). Films and stills: Mixkit, Free License, checked clip by clip.
    // The card (the file picture on the home page) is a photograph of a vertical farm under grow lights, from Wikimedia Commons, CC0:
    // commons.wikimedia.org/wiki/File:Stacked_Farm_Gold_Coast_Farm_and_Innovation_Centre_2026.jpg
    // The splash film is drawn in brand/source/film/terra.js.
    // Terra is an AgriTech company (the owner's word). NOT YET CONFIRMED: the practices below (grid soil sampling, zone maps,
    // sensors placed by zone, irrigation led by soil moisture, the four harvest figures) were written by Claude.
    story: {
      film: 'terra/hero',
      bandFilm: 'terra/band',
      label: 'Terra Systems · AgriTech',
      title: 'More from every field, with less',
      heroText: 'Terra Systems brings field sensing, smart irrigation and farm data to working farms, so that growers can see every field in detail and grow more with less water, fertiliser and land.',
      heroLink: 'How a season runs',
      introLabel: 'About Terra',
      statement: 'A field is not one place. Soil, water and growth change from one end of it to the other, yet most farms still treat every hectare the same. We measure the differences, then help each part of the field get exactly what it needs.',
      intro: [
        'A farm runs on soil, water, seed, fertiliser and weather, and on the judgement of the people who work it. Much of that judgement is still made by eye and by habit: the same water on every row, the same fertiliser on every hectare, whatever the soil beneath it. Terra Systems gives growers a measured picture of each field, so that decisions rest on what is happening in the ground rather than on an average.',
        'We then fit the technology that acts on it: probes in the soil, irrigation that follows moisture, drones that see stress before the eye can, and greenhouse and store controls that hold the right conditions day and night. We stay through the season and run it with the farm, because a sensor that nobody reads saves nothing.',
      ],
      facts: [
        ['Focus', 'Arable farms, orchards, greenhouses and agricultural estates'],
        ['Approach', 'Map, plan, plant, grow and harvest, with one team through the season'],
        ['Standard', 'A field map before any recommendation, and every harvest measured against it'],
      ],
      cycle: {
        label: 'How a season runs',
        title: 'A season, measured from soil to harvest',
        intro: 'Every season moves through five stages, and what the harvest teaches shapes the next.',
        close: 'Then the next season begins from what this one taught.',
        steps: [
          { h: 'Map', film: 'terra/map', p: 'Before the season starts we survey every field: soil sampled on a grid, the crop flown by drone, and the yield records of past harvests laid over one another. The result is a map of the zones that behave differently, agreed with the farm before anything is planned.', notes: ['Soil sampling', 'Drone survey', 'Yield history', 'Field zones'] },
          { h: 'Plan', film: 'terra/plan', p: 'Agronomists, engineers and the people who farm the land plan the season together, zone by zone: what to plant, at what rate, and how much water and fertiliser each part of the field should receive. Every choice is costed before it is made.', notes: ['Seed rates by zone', 'Nutrient plan', 'Water budget', 'Costed in advance'] },
          { h: 'Plant', film: 'terra/plant', p: 'Seed and fertiliser go down at the rates in the plan, adjusted across the field as the soil changes, and probes are set in the ground at the points that stand for each zone. Planting keeps to the farm’s own calendar and machinery.', notes: ['Variable-rate seeding', 'Probes placed by zone', 'Existing machinery'] },
          { h: 'Grow', film: 'terra/grow', p: 'Through the season the field reports in: soil moisture, temperature and the state of the crop seen from above. Irrigation follows the readings, and disease, pests or a blocked line are found while there is still time to act.', notes: ['Soil moisture', 'Crop health from the air', 'Irrigation on demand', 'Early warnings'] },
          { h: 'Harvest', film: 'terra/harvest', p: 'At harvest, yield is measured across the field and set against the map, the plan, and the water and inputs used. The results are reported in plain units: tonnes per hectare, cubic metres per tonne and kilograms of input per hectare.', notes: ['t/ha', 'm³/t', 'kg/ha', 'Soil organic matter'] },
        ],
      },
      systemsHead: ['Four systems', 'Soil, water, climate, and the data that joins them'],
      systems: [
        { h: 'Field sensing', film: 'terra/sensing', p: 'Soil probes, weather stations, and drone and satellite imagery that show what each part of a field is doing: how wet the soil is, how warm, and where the crop is thriving or under stress.', look: ['Soil moisture and temperature probes', 'Weather stations on the farm', 'Drone and satellite crop imagery'] },
        { h: 'Smart irrigation', film: 'terra/irrigation', p: 'Drip, sprinkler and pivot systems run by soil moisture and the forecast, not the clock. Water goes where the roots are, when they need it, and every cubic metre is metered.', look: ['Irrigation led by soil moisture', 'Drip and pivot control by zone', 'Water metered field by field'] },
        { h: 'Protected growing', film: 'terra/greenhouse', p: 'Climate control for greenhouses and stores: heat, light, humidity, air and feed held to what the crop needs, so that it grows evenly through the season and keeps after harvest.', look: ['Greenhouse climate and fertigation control', 'Grow-light and shading schedules', 'Cold-store and grain-store monitoring'] },
        { h: 'Farm data', film: 'terra/data', p: 'One record of every field, every season and every harvest, kept in software the farm owns. Maps, sensor readings, inputs and yields sit in one place, so that each decision can be checked against what happened last time.', look: ['Field maps and records in one place', 'Sensor alerts sent to the phone', 'Yield and input reports by field'] },
      ],
      report: {
        label: 'What we report',
        title: 'Four numbers, measured at every harvest',
        items: [['Yield', 't/ha', 'Tonnes harvested per hectare, by field and by zone'], ['Water', 'm³/t', 'Cubic metres of water used for each tonne grown'], ['Inputs', 'kg/ha', 'Fertiliser and crop protection applied per hectare'], ['Soil', '%', 'Organic matter in the soil, sampled the same way each year']],
        note: 'Each figure is set against the farm’s first season with us, measured the same way every year, so that the difference can be checked.',
      },
      expectLabel: 'What to expect',
      expectTitle: 'Plain numbers, field by field',
      expectImage: 'terra/expect',
      expect: [
        { h: 'A field map before any recommendation', p: 'You see how each part of each field performs today, mapped and dated, before we suggest changing anything.' },
        { h: 'Technology that fits the farm', p: 'We work with the crops, machinery and people already there, and recommend new equipment only where it pays for itself.' },
        { h: 'Results measured at every harvest', p: 'Each harvest is measured the same way and set against the first map, in units anyone can check.' },
      ],
      reading: [
        ['work', 'watering-by-the-soil-not-the-clock'],
        ['insight', 'a-field-is-not-one-place'],
        ['insight', 'what-a-holding-company-does'],
      ],
    },
  },
  {
    slug: 'straton',
    name: 'Straton Technologies',
    field: 'Defence technology',
    verb: 'Protect',
    line: 'Advanced military technology and superintelligence, from the edge of space to the sea floor.',
    tags: ['Defence AI', 'Autonomous systems', 'Decision support'],
    summary: 'Straton Technologies is the defence technology company of the group. It builds the systems that let aircraft, ships, radar and undersea vehicles see and work as one, and Straton Core, the superintelligence that brings people clear choices.',
    cover: 'straton/cover',
    image: 'straton/image',
    card: 'straton/card',
    points: ['One intelligence across every machine', 'Tested in simulation before anything moves', 'A person approves every action that matters'],
    cta: 'Tell us what you need to protect.',
    expect: 'We begin with the problem and the limits, agreed in writing. Everything is tested in simulation first, and your people stay in charge from the first trial to the last day of service.',
    sections: [
      { h: 'What Straton does', p: ['Straton Technologies builds advanced military technology for aircraft, ships, ground stations and undersea vehicles, and the superintelligence that joins them into one picture. It works with governments, and with the companies that keep countries running.'] },
      { h: 'What we build', p: ['One system for each layer of the world, and one mind for all of them.'], list: ['High Watch: for aircraft that fly without a crew, above the weather', 'Wing Team: for pilots and crewless aircraft that fly together', 'Ground Post: for the radar and cameras that look after one place', 'Sea Patrol: for ships with nobody on board', 'Deep Survey: for vehicles that work on the sea floor', 'Straton Core: the superintelligence that runs through all of them'] },
      { h: 'Who decides', p: ['Core watches, works out what is happening and brings a short list of choices, with reasons. A person makes the decision, and every decision is recorded.'] },
    ],
    // Straton has its own page (site/straton.js), with its motion in src/straton. The splash film is drawn in brand/source/film/straton.js.
    // The aircraft, the radar, the ship and the undersea vehicle are real, from footage in the public domain (sources, conditions and what
    // each clip shows: brand/source/README.md). Straton does not build them, and the page says so. What the notes say about them is taken from
    // the public pages of their makers and operators. The other films: Mixkit, Free License; the Earth at night is NASA's.
    // NOT YET CONFIRMED: Straton's five systems, their names, Straton Core and everything said about how they work were written by Claude as
    // design intent. So were the ways of working and the promise that a person approves every action. Check them before launch.
    story: {
      label: 'Straton Technologies · Defence AI',
      title: 'Intelligence from the edge of space to the sea floor',
      heroText: 'Straton Technologies builds advanced military technology and superintelligence, for governments and for the companies that keep countries running.',
      heroShown: 'Shown: F-35As over the Pacific',
      heroLink: 'Begin the descent',
      ideaLabel: 'The idea',
      idea: 'Straton takes its name from strata: layers. We build one system for each layer of the world, and one intelligence that runs through all of them. It watches, works out what is happening and brings a person the choices. The person decides.',
      layersTitle: 'Five layers, one mind',
      // The aircraft that comes apart. What the notes say about the F-35 is on the public pages of its maker and of the U.S. Air Force (brand/source/README.md)
      apart: {
        label: 'The idea, in one aircraft', h: 'Every eye it has feeds one picture',
        p: 'An F-35 looks in every direction at once. One computer joins what it finds and shows its pilot a single picture. Keep scrolling to see where that picture comes from.',
        notes: [
          { h: 'A radar with nothing to turn', p: 'The flat face behind the nose steers its beam electronically, so it can look from one place to the next in an instant.' },
          { h: 'An eye for heat', p: 'The sensor under the chin finds and follows things by the warmth they give off, by day and by night.' },
          { h: 'It all ends up in the helmet', p: 'Six more infrared cameras cover every side. The helmet draws what they see in front of the pilot’s eyes, even through the floor.' },
          { h: 'The strength to carry it', p: 'One F135 engine gives 43,000 pounds of thrust. That is a push of about 19 tonnes.' },
        ],
        end: { h: 'Straton Core is designed to do this for a whole team', p: 'Not one aircraft and one pilot, but every machine, sensor and person you have. What each of them sees becomes one picture, and a person decides what to do.' },
        shown: 'Shown: an F-35A, from real photographs. Straton does not build this aircraft.',
        alt: 'An F-35 taken apart in the air: radar, canopy, wings, tail and engine stand apart from the body, and gold lines run from its sensors to the pilot',
      },
      // Each system is shown with a real machine of the kind it is for. film: that machine; drawing: one that comes apart as you scroll, cut from a
      // real photograph (src/straton/drawings, sizes and facts from the public pages of its maker or operator); use.film: the system at work.
      // height: what the altimeter reads there
      systems: [
        {
          id: 'high', h: 'High Watch', role: 'For aircraft that fly without a crew', height: 18000, place: 'About 18,000 m', film: 'hawk',
          p: 'Far above the weather, some aircraft now stay up for more than a day at a time. High Watch goes through everything they see as they see it, so that nothing has to be noticed by chance.',
          notes: [
            { h: 'Nobody on board', p: 'The bulge over the nose is not a cockpit. It covers the antenna that keeps the aircraft in touch by satellite.' },
            { h: 'Wings for the long haul', p: 'They span almost 40 metres. An aircraft like this can stay up for more than 30 hours.' },
            { h: 'One map from every sensor', p: 'Radar, infrared and camera pictures usually go to different people. High Watch lays them over each other, on one map of the region.' },
          ],
          shown: 'Shown: an RQ-4 Global Hawk',
          drawing: { list: 'Its parts', name: 'RQ-4 Global Hawk', shown: 'From a real photograph. What is inside is drawn freely. Straton does not build it', sizes: ['39.8 m'],
            alt: 'A Global Hawk taken apart in the air: nose, wings, engine cover, tail and the pod under its belly stand apart from the body',
            parts: [['nose', 'Nose'], ['wingR', 'Right wing'], ['wingL', 'Left wing'], ['pod', 'Sensor pod'], ['cover', 'Engine cover'], ['finR', 'Right fin'], ['finL', 'Left fin'], ['tail', 'Tail'], ['hull', 'Body']] },
          use: { h: 'Watch a whole region at once', p: 'From up here, one aircraft can follow ships, storms, fires and borders across an area that would take a fleet to patrol. High Watch points out what has changed.', list: ['Borders and coastlines', 'Wildfire and flood response', 'Communications after a disaster'], film: 'straton/region', finds: ['A fire line, growing', 'A ship that has gone quiet', 'A town without power'] },
        },
        {
          id: 'team', h: 'Wing Team', role: 'For pilots and crewless aircraft that fly together', height: 5000, place: 'About 5,000 m', film: 'four',
          p: 'Wing Team lets a group of aircraft plan as one. Give them an area and a goal, and they divide the work between themselves.',
          notes: [
            { h: 'What one sees, all see', p: 'Every aircraft shares where it is, how much fuel it has left and whatever it has found. Wing Team turns that into one plan for the group.' },
            { h: 'It needs no runway', p: 'Rockets push this one off a launcher on a trailer, then its own engine takes over. It lands under a parachute, so it can work where there is no airfield.' },
            { h: 'Each brings something else', p: 'A camera on one, a radio relay on the next. Wing Team plans around what each aircraft carries, and shares out the work again if one has to turn back.' },
          ],
          shown: 'Shown: two F-35s and two T-38s over Oklahoma',
          drawing: { list: 'Its parts', name: 'XQ-58A Valkyrie', shown: 'From a real photograph. What is inside is drawn freely. Straton does not build it', sizes: ['9.1 m', '8.2 m'],
            alt: 'A crewless aircraft taken apart in the air: nose, engine cover, wings, fins, belly and tail stand apart from the body',
            parts: [['nose', 'Nose'], ['cover', 'Air intake'], ['belly', 'Belly'], ['wingN', 'Left wing'], ['wingF', 'Right wing'], ['finN', 'Left fin'], ['finF', 'Right fin'], ['tail', 'Tail'], ['hull', 'Body']] },
          use: { h: 'Search a mountain before dark', p: 'The team sweeps the slopes in parallel lines. When one aircraft finds something warm, the nearest ones turn to confirm it and stay overhead until help arrives.', list: ['Search and rescue', 'Convoy and route protection', 'Surveys after a disaster'], film: 'straton/snow', finds: ['Two people, sheltering'] },
        },
        {
          id: 'post', h: 'Ground Post', role: 'For radar and cameras on the ground', height: 100, place: 'On the ground', film: 'post',
          p: 'Ground Post looks after the sky around one place: an airport, a power station, a base. It works with the sensors that already stand there.',
          notes: [
            { h: 'A beam that jumps', p: 'The panel steers its beam electronically. It can stay with one aircraft and go on searching for others.' },
            { h: 'Every side in turn', p: 'The whole panel turns as well, so nothing can come up from behind.' },
            { h: 'It learns what is normal', p: 'Birds at dusk, the evening flight, the crane at the harbour. Once Ground Post knows the usual traffic, the unusual stands out.' },
          ],
          shown: 'Shown: an AN/TPS-80 radar in Lithuania',
          drawing: { list: 'Its parts', name: 'AN/TPS-80', shown: 'From a real photograph. What is inside is drawn freely. Straton does not build it',
            alt: 'A radar on a trailer taken apart: panel, struts, turntable, cabinet and trailer stand apart from each other',
            parts: [['panel', 'Panel'], ['top', 'Upper antenna'], ['struts', 'Struts'], ['base', 'Turntable'], ['cabinet', 'Cabinet'], ['trailer', 'Trailer']] },
          use: { h: 'Tell a bird from a drone', p: 'Ground Post follows everything in the air around a site. It sets aside birds and scheduled flights, and raises only what should not be there.', list: ['Airports and airfields', 'Power and water sites', 'Bases and public events'], film: 'straton/field', finds: ['Birds', 'Airliner, on schedule', 'Small drone, no flight plan'] },
        },
        {
          id: 'sea', h: 'Sea Patrol', role: 'For ships with nobody on board', height: 0, place: 'Sea level', film: 'ranger',
          p: 'A ship without a crew can stay out when others have to come home. Sea Patrol steers it, keeps watch, and knows when to ask a person.',
          notes: [
            { h: 'Eyes above the waves', p: 'Radar and cameras stand as high as they can, because no ship can see past the horizon.' },
            { h: 'In touch by satellite', p: 'Domes like these shelter satellite antennas. Through them, people ashore stay in charge.' },
            { h: 'Room to carry things', p: 'With no crew to house, the deck is free for whatever the task needs, such as containers of relief supplies.' },
          ],
          shown: 'Shown: Ranger, a ship that can sail without a crew',
          drawing: { list: 'Its parts', name: 'Ranger', shown: 'From a real photograph. What is inside is drawn freely. Straton does not build it',
            alt: 'A grey ship taken apart: containers, domes, mast and bridge stand above the hull',
            parts: [['mast', 'Mast'], ['dome', 'Satellite dome'], ['boxes', 'Containers'], ['bridge', 'Bridge'], ['hull', 'Hull']] },
          use: { h: 'Know who is out there', p: 'Most ships say who they are. Sea Patrol looks for the ones that do not. It approaches, identifies them and stays with them until a person decides what happens next.', list: ['Coastguard and fisheries', 'Ports and offshore energy', 'Escort for merchant ships'], film: 'straton/wake', finds: ['Vessel under way, no signal'] },
        },
        {
          id: 'deep', h: 'Deep Survey', role: 'For vehicles that work on the sea floor', height: -3700, place: 'About 3,700 m down', film: 'vehicle',
          p: 'The sea floor lies about 3,700 metres down on average. No daylight gets there, and radio does not work. Deep Survey is for the vehicles that do.',
          notes: [
            { h: 'It finds its own way', p: 'Radio does not reach down here, so nobody can steer it from outside. It has to know where it is, and come home by itself.' },
            { h: 'Away for weeks', p: 'The engineers behind this one were aiming for missions of more than 70 days, on the energy it carries with it.' },
            { h: 'It holds its line', p: 'Fins and propellers at the tail keep it on a straight course. Deep Survey relies on that to lay each new survey exactly over the last.' },
          ],
          shown: 'Shown: Deep Discoverer, filmed by NOAA Ocean Exploration',
          drawing: { list: 'Its parts', name: 'Crewless research submarine, U.S. Navy', shown: 'From a real photograph. What is inside is drawn freely. Straton does not build it',
            alt: 'A yellow crewless submarine taken apart: nose, top cover, fins, tail, rudders and propellers stand apart from the body',
            parts: [['nose', 'Nose'], ['cover', 'Top cover'], ['finB', 'Bow fin'], ['hull', 'Body'], ['finT', 'Stern fin'], ['tail', 'Tail'], ['drive', 'Rudders and propellers']] },
          use: { h: 'Guard what lies on the seabed', p: 'Nearly all data between continents travels through cables on the sea floor. Deep Survey follows them metre by metre, and shows what has changed since the last visit.', list: ['Cables and pipelines', 'Harbour floors', 'Searches for lost objects'], film: 'straton/ledge', finds: ['The edge it follows', 'Not here last time'] },
        },
      ],
      // after the sea floor: along a real flight line, frame by frame, and then up above it, where gold lines join all the aircraft
      flight: {
        label: 'The flight line',
        first: { h: 'Forty-two aircraft', p: 'One behind another, each with its own radar, its own cameras and its own pilot.' },
        then: { h: 'One picture', p: 'This is what Straton Core is for. What the first one sees, the last one knows.' },
        shown: 'Shown: F-35As at Eielson Air Force Base, Alaska. The gold lines are ours',
        alt: 'A long line of F-35s on a runway in the snow, seen from the side',
      },
      core: {
        label: 'Straton Core · Superintelligence', h: 'One mind for all of them',
        steps: [
          { h: 'It sees', p: 'Every machine, sensor and report becomes one picture, kept up to date.' },
          { h: 'It plays the situation forward', p: 'Core runs what is happening forward thousands of times, to see where each choice could lead.' },
          { h: 'It sets aside what fails', p: 'Futures that break the law, the orders or the limits you set are removed before anyone is shown them.' },
          { h: 'A person decides', p: 'What remains is a short list, with the reasons, the cost and what could go wrong.' },
        ],
      },
      drill: { label: 'Try it', h: 'You have the watch', p: 'A drill with invented data. It is night, and something is moving towards an undersea cable. Core has three suggestions. Nothing happens until you approve one.' },
      forHead: 'Who it is for',
      forWhom: [
        { h: 'For governments', film: 'straton/coast', p: 'Defence, coastguard, border, civil protection and disaster agencies. We work within the export, procurement and oversight rules of each country.', list: ['Airspace and border awareness', 'Maritime patrol, search and rescue', 'Disaster response', 'Protection of critical sites'] },
        { h: 'For private companies', film: 'straton/dishes', p: 'Core can work without any of the machines above. The same intelligence is applied to networks, ports, fleets and energy systems, and can run on your own servers.', list: ['Ports, shipping and logistics', 'Power, water and telecoms networks', 'Offshore energy and undersea cables', 'Crisis planning and simulation'] },
      ],
      runLabel: 'How an engagement runs',
      runTitle: 'Proven in simulation, then in the field',
      run: [
        { h: 'Brief', p: 'You describe the problem and the limits. We agree both in writing before any work begins.' },
        { h: 'Simulate', p: 'We test the idea against thousands of situations in simulation before anything moves.' },
        { h: 'Trial', p: 'The system runs at your site, on a few machines at first, with your people in charge.' },
        { h: 'Field', p: 'The system goes into service, with training, maintenance and a record of every decision.' },
      ],
      // The sentence that begins "The appearance of" has to stay exactly as it is: the U.S. military asks for it wherever its footage is used commercially
      credits: {
        h: 'About the pictures',
        p: [
          'The F-35s, the Global Hawk, the Valkyrie, the radar, the ship and the yellow submarine come from films and photographs released by the U.S. military. We softened their unit markings and graded the colours. The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.',
          'The machines that come apart are cut from those photographs. What you see inside them is our own illustration, not how they are really built.',
          'The sea floor was filmed by NOAA Ocean Exploration, and the Earth at night by NASA.',
          'Straton does not build any of the machines shown, and is not connected with those who make or operate them. In the simulated views, everything that is found is invented.',
        ],
      },
      reading: [
        ['work', 'guarding-an-undersea-cable'],
        ['insight', 'who-decides-when-machines-can'],
        ['insight', 'what-a-holding-company-does'],
      ],
    },
  },
];

// ---------- how the companies help each other ----------
// One element, on every company's page (site/together.js, with its motion in src/together.js): a globe with this company on one half and
// each of the other five on the other. Every pair is written once, 'giver>receiver', and shown on both companies' pages, so the two always agree.
// NOT YET CONFIRMED: all of this was written by Claude from what each company's page says it does. It describes how the companies can
// work together, not deals or projects that exist. Check it before launch.
export const gives = {
  'novaxis>vxcapital': ['A second look at the business', 'Before VXCapital backs a company, NovAxis can test whether its customers, prices and costs add up.'],
  'vxcapital>novaxis': ['The questions an investor will ask', 'VXCapital knows what makes a funder say no. Clients who are about to raise money hear it early, while there is time to fix it.'],

  'novaxis>neon': ['A business case for every mission', 'NovAxis works out who needs the data, what it is worth to them and when they need it, before a satellite is designed.'],
  'neon>novaxis': ['A market seen from above', 'Satellite pictures show how ports, roads and building sites are changing in a place a client is thinking of entering.'],

  'novaxis>vantage': ['Who will live there, and why', 'Before Vantage buys land, NovAxis studies who is moving to the area, what they can pay and what is already planned nearby.'],
  'vantage>novaxis': ['What a building really costs', 'Vantage builds for a living, so a client opening in a new city gets honest figures for space, fit-out and upkeep.'],

  'novaxis>terra': ['The first farms to talk to', 'NovAxis compares regions, crops and growers, so that Terra starts where its systems will pay for themselves soonest.'],
  'terra>novaxis': ['Facts from the field', 'Clients in food and farming can plan with measured yields and water use in place of industry averages.'],

  'novaxis>straton': ['Limits agreed in writing', 'Straton’s work begins with who decides and who answers for it. NovAxis helps a client’s board settle both.'],
  'straton>novaxis': ['A plan that has been rehearsed', 'Straton Core can run a decision forward thousands of times. A leadership team sees where a plan breaks before anyone carries it out.'],

  'vxcapital>neon': ['Funding that can wait', 'A mission takes years. VXCapital can shape the money around its stages: design, launch, first data.'],
  'neon>vxcapital': ['Proof that work is moving', 'A picture from orbit shows whether a funded site is being built, planted or left alone.'],

  'vxcapital>vantage': ['Ownership that is easy to check', 'Shares in a building can be kept on a shared ledger, so that buyers, lenders and managers all read the same record.'],
  'vantage>vxcapital': ['Assets you can walk through', 'A token is only as good as the property behind it. Vantage knows how to inspect the land, the building and the leases.'],

  'vxcapital>terra': ['Finance that follows the season', 'A farm spends for months before it earns. VXCapital can shape repayments around the harvest.'],
  'terra>vxcapital': ['Harvests a lender can rely on', 'Yield, water and inputs are measured the same way every year, so investors see how a farm is really doing.'],

  'vxcapital>straton': ['Records nobody can quietly change', 'Straton records who decided what, and when. On a shared ledger, any later change to that record would show.'],
  'straton>vxcapital': ['Someone to guard the keys', 'Whoever holds the keys to a digital asset holds the asset. Straton helps to protect the people, rooms and networks that keep them.'],

  'neon>vantage': ['The ground, before the offer', 'Years of satellite pictures can show flooding, heat and ground that has moved, before Vantage bids for a plot.'],
  'vantage>neon': ['A clear view of the sky', 'Ground stations need open land, power and quiet. Vantage knows how to find a site, build on it and look after it.'],

  'neon>terra': ['Every field, seen from orbit', 'Small satellites pass over often enough to show a crop in trouble while there is still time to act.'],
  'terra>neon': ['The truth on the ground', 'Soil probes and harvest records tell Neon whether the picture from orbit was right.'],

  'neon>straton': ['A link where there are no masts', 'Far out at sea, a satellite can carry messages and positions between a crewless ship and the people in charge of it.'],
  'straton>neon': ['A signal that is hard to disturb', 'Anyone who can reach a satellite’s command link can reach the satellite. Straton helps to protect it, and the ground stations with it.'],

  'vantage>terra': ['Room to grow in the city', 'Roofs, courtyards and grounds are planned for planting from the first drawing, with the water and the weight allowed for.'],
  'terra>vantage': ['Gardens that drink less', 'Probes in the soil tell the irrigation when to start and stop, so that the grounds stay green on less water.'],

  'vantage>straton': ['Buildings made for the work', 'Control rooms and workshops need security built into them. Vantage can plan the walls, the access and the power around it.'],
  'straton>vantage': ['Safe without feeling watched', 'Sensors that can tell a fox from a stranger raise fewer false alarms, so residents are left in peace.'],

  'terra>straton': ['A hard place to practise', 'Dust, mud and long days show what a sensor or a drone can take. Terra’s fields are a fair test.'],
  'straton>terra': ['An eye on the far pump', 'Pumps, stores and machines stand alone for days. Straton’s sensors can tell the farm when something is wrong.'],
};

// The heading on each company's page, and the order in which the other five arrive
export const together = {
  novaxis: { title: 'Good advice knows who to call', order: ['vxcapital', 'neon', 'vantage', 'terra', 'straton'], intro: 'Five other companies share our owner. When a client’s question touches land, money, food, space or security, we ask the people who work in it. They come to us with questions of their own.' },
  vxcapital: { title: 'Capital works harder in company', order: ['vantage', 'terra', 'neon', 'straton', 'novaxis'], intro: 'We share an owner with companies that build, farm, launch, protect and advise. They show us how things work in practice. We help them pay for what takes time.' },
  neon: { title: 'What we see from orbit, others put to work', order: ['terra', 'straton', 'vantage', 'vxcapital', 'novaxis'], intro: 'A picture from space only matters to someone who can act on it. Five companies in the group can, and each of them makes our missions better in return.' },
  vantage: { title: 'Good addresses have good neighbours', order: ['terra', 'neon', 'straton', 'vxcapital', 'novaxis'], intro: 'A home depends on more than its walls. Five companies in the group help us choose the ground, fund the work, water the gardens and keep the place safe. Each of them gets something back.' },
  terra: { title: 'No field is an island', order: ['neon', 'vantage', 'vxcapital', 'straton', 'novaxis'], intro: 'A farm depends on weather, money, markets and safety as much as on soil. Five companies in the group work on those every day, and each has a use for what our fields can tell them.' },
  straton: { title: 'No one keeps watch alone', order: ['neon', 'novaxis', 'vxcapital', 'vantage', 'terra'], intro: 'Keeping a place safe starts long before anything goes wrong. Five companies in the group help us see further, plan better and test harder, and each of them is safer for it.' },
};
export const owner = { title: 'One owner, so the introduction is already made', p: 'Meridian Holdings owns all six companies. A question that crosses two fields takes one conversation.', link: 'Meet all six companies' };

// Home: one example that passes through all six companies and comes back to the first
export const valley = {
  label: 'Why one group', title: 'Better apart, stronger together',
  intro: 'Take a dry valley that could become a place to live. It is an example, not a real site, and it shows how the work passes from one company to the next.',
  steps: [
    { slug: 'neon', p: 'From orbit, Neon shows where the valley holds water, how hot it gets and where the ground has moved.', hands: ['A picture of the land', 'So the plan begins with the valley as it is.'] },
    { slug: 'novaxis', p: 'NovAxis asks who would live there, what they would need and what it would cost. If the answer is no, it stops here.', hands: ['A plan, with its reasons', 'So investors can see what they would be paying for.'] },
    { slug: 'vxcapital', p: 'VXCapital shapes the funding, released stage by stage against records that everyone can check.', hands: ['The money for each stage', 'So building never runs ahead of the budget.'] },
    { slug: 'vantage', p: 'Vantage builds the homes where the ground is firm, and lays pipes and cables that will last for decades.', hands: ['Gardens, roofs and open land', 'So food and shade belong to the place from the start.'] },
    { slug: 'terra', p: 'Terra plants the land, and lets probes in the soil decide when to water it.', hands: ['Readings from every pump', 'So a fault is noticed before the taps run dry.'] },
    { slug: 'straton', p: 'Straton watches over the water, the power and the network, and tells a person when something is wrong.', hands: ['What has changed on the ground', 'So the next picture from orbit looks in the right place, and the circle begins again.'] },
  ],
};

// The logos in the "Our Partners" strip on the home page, in this order. The files are in public/media/partners; sizes are in pixels on a large screen.
// They come from the companies' own websites (Mercedes: Wikimedia Commons, the same shapes as the team's own file).
// Before the site goes public, every company shown here must have agreed to it in writing.
export const partners = [
  { name: 'NVIDIA', logo: 'nvidia.svg', size: [152, 29] },
  { name: 'New York Stock Exchange', logo: 'nyse.svg', size: [96, 47] },
  { name: 'SpaceX', logo: 'spacex.svg', size: [172, 26] },
  { name: 'Liquid Intelligent Technologies', logo: 'liquid.webp', size: [140, 41] },
  { name: 'Cloudmania', logo: 'cloudmania.svg', size: [80, 55] },
  { name: 'Aston Martin', logo: 'aston-martin.svg', size: [168, 38] },
  { name: 'Mercedes-AMG PETRONAS Formula 1 Team', logo: 'mercedes-f1.svg', size: [62, 68] },
  { name: 'J.P. Morgan', logo: 'jpmorgan.svg', size: [148, 35] },
];

export const work = [
  {
    slug: 'entering-a-new-market', title: 'Entering a new market', company: 'novaxis', tags: ['Strategy', 'Market entry'], cover: 'city', image: 'traffic',
    summary: 'Choosing where to expand, what to take with you and what to leave at home, before the first lease is signed.',
    facts: { 'Led by': 'NovAxis', 'Suited to': 'Growing companies', 'Starts with': 'A market shortlist' },
    intro: 'Expansion rarely fails because the market was wrong. It fails because the company arrived with assumptions that only held at home.',
    sections: [
      { h: 'The problem', p: ['A company that has done well in one place wants to grow in another. It has a budget, a deadline and several opinions about which market comes first. What it does not have is a shared way to compare them.'] },
      { h: 'How we approach it', p: ['We build a short list using demand, competition, regulation and cost to serve, then test the top two with real customers before recommending either.'], list: ['Agree what success looks like in year two', 'Compare markets on the same four measures', 'Run small tests with real buyers', 'Plan the first hundred days'] },
      { h: 'What you are left with', p: ['One recommended market, the evidence behind it, an entry plan with costs, and a clear list of conditions that should make you stop.'] },
    ],
  },
  {
    slug: 'bringing-real-assets-on-chain', title: 'Bringing real assets on chain', company: 'vxcapital', tags: ['Tokenisation', 'Compliance'], cover: 'datacentre', image: 'cables',
    summary: 'Turning ownership of a physical or financial asset into a record that can be transferred, audited and trusted.',
    facts: { 'Led by': 'VXCapital', 'Suited to': 'Asset owners', 'Starts with': 'A legal review' },
    intro: 'Putting an asset on a blockchain is the easy part. Making the token mean something in law is the real work.',
    sections: [
      { h: 'The problem', p: ['Ownership of property, funds and receivables is often recorded in several places that do not agree. Transfers are slow and checking them is expensive.'] },
      { h: 'How we approach it', p: ['We begin with the legal claim a holder would have, then choose technology that can represent it. If the claim is unclear, the project waits until it is not.'], list: ['Define the right the token represents', 'Confirm how it is regulated', 'Design issuance, transfer and recovery', 'Have the contracts independently audited'] },
      { h: 'What you are left with', p: ['A structure your lawyers recognise, a system your auditors can check, and a documented answer to what happens when a key is lost.'] },
    ],
  },
  {
    slug: 'planning-a-first-satellite', title: 'Planning a first satellite', company: 'neon', tags: ['Mission design', 'Feasibility'], cover: 'solar', image: 'cubesat',
    summary: 'Working out whether a small satellite is the right answer, and what it would take to fly one.',
    facts: { 'Led by': 'Neon', 'Suited to': 'First-time operators', 'Starts with': 'A feasibility study' },
    intro: 'The first decision in a satellite mission is whether to have one at all.',
    sections: [
      { h: 'The problem', p: ['An organisation needs to see or measure something from orbit. It has been quoted for hardware, but nobody has asked whether data that already exists would do the job.'] },
      { h: 'How we approach it', p: ['We start from the measurement you need: how sharp, how often and how quickly. Orbit, instrument and spacecraft follow from that.'], list: ['Write down the question to be answered', 'Check existing data sources first', 'Size the spacecraft and choose an orbit', 'Map launch, licensing and end of life'] },
      { h: 'What you are left with', p: ['A feasibility report with a clear recommendation, a mission outline and cost range if it makes sense to go ahead, and an alternative if it does not.'] },
    ],
  },
  {
    slug: 'funding-a-space-venture', title: 'Funding a space venture', company: 'group', tags: ['Venture', 'Space'], cover: 'aurora', image: 'launch',
    summary: 'Where three of the companies meet: a business plan, the capital to carry it and the engineering to back it up.',
    facts: { 'Led by': 'Three companies together', 'Suited to': 'Space founders', 'Starts with': 'A joint review' },
    intro: 'Space companies need patient money and honest engineering, usually before they have revenue to show for either.',
    sections: [
      { h: 'The problem', p: ['A founder has a credible idea and a prototype. Investors find the engineering hard to judge, and engineers find the business case thin.'] },
      { h: 'How we approach it', p: ['Neon reviews the technology, NovAxis tests the business model and VXCapital looks at the funding structure. The founder gets one combined view in place of three separate ones.'], list: ['Technical review by Neon', 'Business model review by NovAxis', 'Funding structure by VXCapital', 'One shared set of milestones'] },
      { h: 'What you are left with', p: ['A plan where the engineering milestones and the funding milestones are the same milestones.'] },
    ],
  },
  {
    slug: 'building-a-private-residence', title: 'Building a private residence', company: 'vantage', tags: ['Development', 'Private residences'], cover: 'vantage/topping', image: 'livingroom',
    summary: 'From a plot of land to a finished home, with one team answerable for the design, the build and the record of both.',
    facts: { 'Led by': 'Vantage Properties', 'Suited to': 'Private clients', 'Starts with': 'A site appraisal' },
    intro: 'Most building projects go wrong long before construction starts, in a brief that was never written down or a budget that was never tested.',
    sections: [
      { h: 'The problem', p: ['A family has found a site and an architect whose work they admire. The drawings are beautiful, but nobody has priced them, the planning position is assumed rather than known, and the contractor will be chosen later.'] },
      { h: 'How we approach it', p: ['We put the brief, the cost plan, the planning strategy and the programme on the table together, and change the design until all four agree. Only then does construction get tendered.'], list: ['Appraise the site: title, ground, access and planning history', 'Write the brief room by room with the owners', 'Develop design and cost plan side by side', 'Appoint the contractor on record as well as price', 'Inspect independently at every stage'] },
      { h: 'What you are left with', p: ['A home built to the brief you signed, a final account you were never surprised by, and a full record of how it was built: drawings, warranties, manuals and a plan for its care.'] },
    ],
  },
  {
    slug: 'watering-by-the-soil-not-the-clock', title: 'Watering by the soil, not the clock', company: 'terra', tags: ['Irrigation', 'Field sensing'], cover: 'terra/work-cover', image: 'terra/work-image',
    summary: 'An irrigated farm that wanted to use less water without putting its crop at risk, starting from where the water actually went.',
    facts: { 'Led by': 'Terra Systems', 'Suited to': 'Irrigated farms and orchards', 'Starts with': 'A field map' },
    intro: 'Most irrigated farms water on a timetable, the same amount on every row, because that is how the system was installed. The crop does not grow on a timetable, and the soil does not dry out on one.',
    sections: [
      { h: 'The problem', p: ['A farm growing vegetables and fruit under irrigation faces rising water costs and tighter limits on what it may draw. Every block is watered on the same schedule, so some are always waterlogged while others are always dry, and nobody knows how much water each tonne of produce takes.'] },
      { h: 'How we approach it', p: ['We map the farm first, then put the water under the control of the soil. The irrigation system stays; what changes is what tells it when to run.'], list: ['Map soil type and drainage across every block', 'Set moisture probes at the points that stand for each zone', 'Meter water block by block', 'Run the valves from soil moisture and the forecast', 'Report water per tonne at every harvest'] },
      { h: 'What you are left with', p: ['Water applied where and when the crop needs it, a meter reading for every block, and a figure for water per tonne that the farm can follow from season to season and show to its buyers and regulators.'] },
    ],
  },
  {
    slug: 'guarding-an-undersea-cable', title: 'Guarding an undersea cable', company: 'straton', tags: ['Undersea', 'Critical infrastructure'], cover: 'straton/work-cover', image: 'straton/work-image',
    summary: 'A country that depends on a handful of cables, and wanted to know what was happening near them before a fault, not after.',
    facts: { 'Led by': 'Straton Technologies', 'Suited to': 'Governments and cable operators', 'Starts with': 'A survey of the route' },
    intro: 'A cable fault is usually discovered when the network slows down. By then the ship that caused it has gone, and the seabed has already begun to cover the evidence.',
    sections: [
      { h: 'The problem', p: ['Most of a country’s data can depend on a few cables, each hundreds of kilometres long and lying where nobody can see it. Patrol ships are too few to watch the whole route, and nobody has a record of what the seabed looked like last month.'] },
      { h: 'How we approach it', p: ['We start with a record of the route as it is today, then watch for change. Machines do the watching; people decide what to do about what they find.'], list: ['Survey the route and record every metre of the seabed', 'Agree what counts as a warning, and who is told', 'Rehearse likely events in simulation with the people on duty', 'Watch the surface and the seabed together', 'Compare each new survey with the last'] },
      { h: 'What you are left with', p: ['A dated record of the whole route, a clear order of action when something approaches it, and evidence that can be shown to an insurer, a court or another government.'] },
    ],
  },
];

export const insights = [
  {
    slug: 'who-decides-when-machines-can', title: 'Who decides, when a machine could?', tag: 'Defence technology', date: '2026-12-27', cover: 'straton/insight-cover', image: 'straton/insight-image',
    summary: 'Machines can now see, compare and recommend faster than any team. That makes the question of who decides more important, not less.',
    body: [
      { p: 'A system that watches a coastline can compare every vessel on it with its route, its history and the weather, in the time it takes a person to read one line. It is tempting to let it act on what it finds. We think the better question is what it should bring to a person, and in what form.' },
      { list: ['Show the choices, not only the best one', 'Give the reason for each in a sentence', 'Say what could go wrong, and how likely that is', 'Say what the system does not know', 'Record who decided, when and why'], ordered: true },
      { h: 'Speed is not the same as haste', p: 'Most situations leave more time than they seem to. A machine that has already compared the options gives that time back to the person on duty, who can spend it on judgement instead of gathering facts.' },
      { image: true },
      { h: 'Limits come first', p: 'What a system may never do has to be settled before it is switched on, in writing, by the people who will answer for it. Limits added later tend to be added after something has gone wrong.' },
      { quote: 'The machine should shorten the search. It should not shorten the thought.' },
      { p: 'This article is general information and does not describe any particular system in service.' },
    ],
  },
  {
    slug: 'a-field-is-not-one-place', title: 'A field is not one place: the case for farming by zone', tag: 'AgriTech', date: '2026-12-24', cover: 'terra/insight-cover', image: 'terra/insight-image',
    summary: 'Soil, water and yield change from one end of a field to the other. Why the first step in precision farming is a map, not a machine.',
    body: [
      { p: 'Most fields are managed as a single unit: one seed rate, one fertiliser rate, one irrigation schedule. But walk across almost any field and the soil changes underfoot, from heavy clay in a hollow to light sand on a rise. Each part holds water differently, feeds the crop differently and yields differently, year after year.' },
      { list: ['Sample the soil on a grid, not once for the whole field', 'Lay several years of yield records over one another to see which areas are consistently strong or weak', 'Fly the crop with a drone during the season to see stress before it shows from the ground', 'Draw zones where the data agrees, and check them on foot with the people who farm the land', 'Agree the map before any machine or rate is chosen'], ordered: true },
      { h: 'Why the map comes before the machine', p: 'Variable-rate equipment and sensors are only as useful as the zones they serve. A machine bought before the field is mapped is set up by guesswork, and its results cannot be shown, because there is nothing to compare them with.' },
      { image: true },
      { h: 'Measure every harvest the same way', p: 'Each season, measure yield, water and inputs by zone, using the same method, and set them against the first map. A number measured the same way every year is one that the farm, its buyers and its lenders can rely on.' },
      { quote: 'Treat a field as one place, and you will overfeed part of it and starve the rest.' },
      { p: 'This article is general information. Take professional advice on any particular farm.' },
    ],
  },
  {
    slug: 'before-you-buy-a-plot', title: 'Seven things to check before you buy a building plot', tag: 'Real estate', date: '2026-12-20', cover: 'cranes', image: 'vantage/pool',
    summary: 'A good view is the easiest thing to see on a site visit and the least likely to cause trouble later. These are the things that do.',
    body: [
      { p: 'Land is bought once and lived with for generations. Most of what makes a plot difficult cannot be seen from the gate, so we check it on paper and in the ground before an offer is made.' },
      { list: ['Title: who owns it, and what rights others hold over it', 'Access: whether the road, the drive and the services reach the plot in law as well as in practice', 'Ground: what lies beneath, and what it will cost to build on', 'Planning: what has been refused nearby, and why', 'Services: water, power and drainage, and the cost of connecting them', 'Neighbours: what could be built next door, and what is already proposed', 'Light and outlook: how the site behaves in winter as well as summer'], ordered: true },
      { h: 'Why the ground matters most', p: 'Foundations are where budgets quietly break. A ground investigation costs little next to the price of discovering clay, rock or old workings after the design is fixed.' },
      { image: true },
      { h: 'Walk it at different hours', p: 'Visit in the morning and the evening, on a weekday and at the weekend. Traffic, noise and light change more than most buyers expect.' },
      { quote: 'Price the problems before you price the view.' },
      { p: 'This article is general information. Take professional advice on any particular site.' },
    ],
  },
  {
    slug: 'what-a-holding-company-does', title: 'What a holding company actually does', tag: 'Group', date: '2026-12-15', cover: 'roof', image: 'arch',
    summary: 'It owns companies, but ownership is the least interesting part. A short explanation of why we are built this way.',
    body: [
      { p: 'A holding company owns other companies. On its own, that says very little. The useful question is what the parent does that the companies could not do for themselves.' },
      { h: 'Separate companies, shared backbone', p: 'Consulting, investment and space have little in common day to day. They hire different people and carry different risks. Keeping them as separate companies lets each one work the way its field demands, and helps keep trouble in one from spreading to the others.' },
      { p: 'What they share sits in the parent:', list: ['Long-term ownership and direction', 'Governance and oversight', 'Finance, legal and administration', 'Introductions between the companies'] },
      { image: true },
      { h: 'When it works', p: 'The structure earns its keep when a problem crosses a boundary. A space founder needs a business plan and funding as much as a spacecraft. In a group, that is one conversation.' },
      { quote: 'The parent should make each company better, and otherwise stay out of its way.' },
      { h: 'When it does not', p: 'A holding company that adds meetings without adding anything else is a cost. The test we apply is simple: would this company choose to be part of the group if it had the option to leave?' },
    ],
  },
  {
    slug: 'how-to-read-a-token', title: 'How to read a token before you buy it', tag: 'Digital assets', date: '2026-12-10', cover: 'citylights', image: 'circuit',
    summary: 'Five plain questions that tell you more than a price chart. If nobody can answer them, that is an answer too.',
    body: [
      { p: 'A token is a record on a shared ledger. What that record entitles you to varies enormously, and the name rarely tells you. These questions help.' },
      { h: 'What does it entitle me to?', p: 'It may be a claim on an asset, a vote, access to a service, or nothing beyond the hope that someone will pay more later. Ask for the document that says so.' },
      { h: 'Who can change the rules?', p: 'Many contracts can be upgraded. Find out who holds that power, how many people must agree, and whether holders get any notice.' },
      { image: true },
      { h: 'How is supply decided?', p: 'Look at how many tokens exist, how many can be created, and when early holders are allowed to sell.' },
      { h: 'Has the code been audited?', p: 'An audit reduces risk without removing it. Read the findings and check that they were fixed.' },
      { h: 'What happens if I lose access?', p: 'With self-custody there may be no one to call. Know the recovery process before you need it.' },
      { quote: 'If the only answer to a question is that the price is going up, you have learned something important.' },
      { p: 'This article is general information and not investment advice.' },
    ],
  },
  {
    slug: 'small-satellites-explained', title: 'Small satellites, explained', tag: 'Space', date: '2026-12-05', cover: 'earthnight', image: 'cubesat',
    summary: 'How a ten-centimetre cube changed who gets to use space, and what it still cannot do.',
    body: [
      { p: 'For decades a satellite was a machine the size of a vehicle, built over many years by a government or a very large company. Small satellites changed that by making the spacecraft simple enough to standardise.' },
      { h: 'The cube', p: 'The best-known format is the CubeSat. One unit, or 1U, is a cube ten centimetres on each side. Units combine, so a 3U satellite is about the size of a loaf of bread. The standard came out of California Polytechnic State University and Stanford University in 1999, as a way for students to build something that could fly.' },
      { image: true },
      { h: 'Why a standard mattered', p: 'Because every CubeSat has the same outline, it fits the same dispenser. Launch providers can add one to a rocket that is already going up, and several small missions can share the cost of one launch.' },
      { h: 'The limits', p: 'Physics does not shrink. A small satellite has less power, a smaller antenna and a smaller lens, so it cannot match the detail of a large one. Its strength is number: several small satellites can pass over the same place far more often than one big one.' },
      { quote: 'One large satellite sees more. Several small ones see it sooner.' },
      { h: 'Leaving orbit', p: 'Every mission also has to plan its own ending. In low orbits, drag brings a satellite down to burn up in the atmosphere. Higher up, it needs a way to come down on purpose.' },
    ],
  },
  {
    slug: 'before-you-enter-a-new-market', title: 'Five questions to ask before entering a new market', tag: 'Strategy', date: '2026-11-28', cover: 'city', image: 'traffic',
    summary: 'The questions we ask first, because they are the cheapest ones to answer.',
    body: [
      { p: 'Expansion plans tend to begin with the size of the market. Size is easy to find and says almost nothing about whether you will win any of it. We start elsewhere.' },
      { list: ['Who there is already solving this problem, and how?', 'What would make a customer switch to us?', 'Which part of our success depends on being known at home?', 'What has to be true about cost for this to work?', 'What would make us leave?'], ordered: true },
      { h: 'Why the last one matters most', p: 'Deciding in advance what failure looks like is uncomfortable, and it is far easier to do before money and reputations are committed.' },
      { image: true },
      { h: 'Test small, then decide', p: 'Ten real conversations with buyers will usually change the plan more than another month of desk research. Budget for them, and be willing to act on what you hear.' },
      { quote: 'Write down the conditions for leaving before you arrive.' },
    ],
  },
];

export const steps = [
  { icon: 'search', h: 'Understand the question', p: 'We start with the decision in front of you and the facts behind it.' },
  { icon: 'link', h: 'Bring the right company', p: 'The group points you to the team that fits. Where a problem spans two, they work together.' },
  { icon: 'flag', h: 'Stay until it works', p: 'We agree what done looks like at the start, and we are there when you reach it.' },
];

export const values = [
  { icon: 'eye', image: 'limb', h: 'Say what we know', p: 'We are clear about what is proven, what is a judgement and what is a guess.' },
  { icon: 'shield', image: 'bridge', h: 'Carry the risk honestly', p: 'We explain how things could go wrong before we explain how they go right.' },
  { icon: 'clock', image: 'arch', h: 'Think in decades', p: 'We own companies to build them. That makes patience practical.' },
];

export const faqs = [
  ['What is Meridian Holdings?', 'Meridian Holdings is the parent company of six businesses: NovAxis Holdings in consulting, VXCapital in investment and blockchain, Neon in space, Vantage Properties in real estate, Terra Systems in agricultural technology, and Straton Technologies in defence technology.'],
  ['Are the companies run separately?', 'Yes. Each has its own field and its own way of working. Meridian provides ownership, direction and shared services.'],
  ['Which company should I contact?', 'If you know, choose it on the contact form. If you are unsure, choose Meridian Holdings and we will pass your message to the right team.'],
  ['Can I work with more than one company at once?', 'Yes. Some problems cross boundaries, such as a space venture that needs both a business plan and funding. In those cases the companies work as one team.'],
  ['Does this site offer investments?', 'No. Nothing here is an offer or investment advice. Anything VXCapital does is subject to separate documents and to the rules that apply where you live.'],
  ['How do I send a proposal or an idea?', 'Use the contact form and tell us what you are working on in a few sentences. Please leave out anything confidential until we have spoken.'],
];

// Real client quotes go here once you have permission to publish them:
// { name: '', role: '', quote: '', image: '' }   (image is a file name in public/media, without .webp)
export const reviews = [];

// Leadership goes here: { name: '', role: '', image: '' }. The section appears on the About page once filled.
export const team = [];

export const legal = {
  privacy: {
    title: 'Privacy policy', updated: '29 December 2026',
    summary: 'What we collect when you use this site, why, and what you can ask us to do about it.',
    body: [
      ['What we collect', 'If you send the contact form we receive the name, email, phone number and message you enter, and which company you chose. If you join the newsletter we receive your email address.'],
      ['Why we collect it', 'We use contact details to reply to you, and newsletter addresses to send the newsletter. We do not sell personal information.'],
      ['Sharing', 'Your message may be passed between Meridian Holdings and its companies (NovAxis Holdings, VXCapital, Neon, Vantage Properties, Terra Systems and Straton Technologies) so that the right team can answer it. Messages and newsletter addresses are stored with the companies that host our website and database, which keep them on our behalf.'],
      ['Cookies', 'This site does not use advertising or tracking cookies.'],
      ['How long we keep it', 'We keep messages for as long as we need them to deal with your enquiry, and newsletter addresses until you unsubscribe.'],
      ['Your choices', 'You can ask to see, correct or delete the information we hold about you by sending a message through the contact form.'],
    ],
  },
  terms: {
    title: 'Terms of use', updated: '19 December 2026',
    summary: 'The basis on which this site is provided.',
    body: [
      ['Using this site', 'You may read and share the pages of this site for lawful purposes. Please do not try to disrupt it or gain access to parts that are not public.'],
      ['General information only', 'The content describes our companies and our views. It is not legal, financial, investment or technical advice, and you should not rely on it as such.'],
      ['Investments and digital assets', 'Nothing on this site is an offer, or an invitation to buy or sell any security, token or other asset. Digital assets are high risk and you can lose all the money you put in.'],
      ['Our content', 'The Meridian Holdings name, logo and original text belong to us. Some photographs and video are in the public domain, including material from NASA. Their use does not suggest that NASA endorses us.'],
      ['Links', 'We are not responsible for the content of other sites we link to.'],
      ['Changes', 'We may update these terms. The date at the top shows when they last changed.'],
    ],
  },
};

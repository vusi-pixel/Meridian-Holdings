import gsap from 'gsap';
import { LOGO as L } from './logo-paths.js';

/*
 * Meridian Holdings splash screen.
 *
 * Every frame is a pure function of time: draw(t) paints the splash at t seconds,
 * and a GSAP tween moves the playhead.
 *
 * When it finishes it fires "splash:done" on document, then lifts away if
 * <main id="site"> has content. Until then it holds on the last frame.
 */
export function playSplash() {
  // The two colours of the logo
  const NAVY = '#0a172b';
  const BLUE = '#1c4fc6';

  // Timeline, in seconds: [start, end]
  const T = {
    peak:    [0.10, 0.95],  // navy peak is drawn down from its tip
    orbit:   [0.40, 1.35],  // ring sweeps around it
    legs:    [1.10, 1.65],  // star points extend
    slide:   [1.15, 2.00],  // mark moves aside for the wordmark
    regroup: [4.45, 5.30],  // wordmark lifts to make room for the second line
    mirror:  [4.65, 5.50],  // "Holdings" is written backwards, right to left
    flip:    [5.60, 6.75],  // and turns around, letter by letter
    end: 7.20,
  };
  // Each letter of "Meridian" is a drum carrying the 8 bits of its own ASCII code and
  // then the letter. It turns in one unbroken movement: no stops between digits.
  const DRUM = {
    start: 1.35, gap: .09,  // first letter begins, delay per letter
    time: 3.0,              // one letter, from first digit to rest
    rampUp: .18,            // share of that spent gathering speed; the rest is slowing down
    radius: 62,
    axis: -38,              // height of the drum's axis above the baseline
  };

  const splash = document.getElementById('splash');
  const canvas = document.getElementById('splash-canvas');
  const site = document.getElementById('site');
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- helpers ----------
  const clamp = v => Math.min(1, Math.max(0, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const span = (t, [a, b]) => clamp((t - a) / (b - a));
  const easeOut = p => 1 - (1 - p) ** 3;
  const easeInOut = p => (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
  const soft = p => p * p * (3 - 2 * p);
  // Speed rises evenly, then falls evenly to zero, so there is never a visible jolt
  const glide = (p, a) => (p < a ? p * p / a : 1 - (1 - p) ** 2 / (1 - a));
  const blend = gsap.utils.interpolate(BLUE, NAVY);

  // ---------- logo geometry (units of the original 837x340 artwork) ----------
  const CAP = 89;
  const WORD_W = 502;
  // "Holdings" relative to "Meridian", and its baseline below it
  const SUB = { scale: .28, drop: 58 };
  const SUB_X = WORD_W * (1 - SUB.scale) / 2;  // centred under "Meridian"
  const MARK = { x0: 24, y0: 71.6, x1: 242, y1: 259.8 };
  const peak = new Path2D(L.navy);
  const blue = new Path2D(L.blue);
  const ring = new Path2D(L.ring);
  const orbit = new Path2D(L.orbit);

  const toGlyphs = list => {
    let x = -list[0].lsb;
    return list.map(g => {
      const out = { ch: g.ch, adv: g.adv, x, path: new Path2D(g.d) };
      x += g.adv;
      return out;
    });
  };
  const meridian = toGlyphs(L.meridian);
  const holdings = toGlyphs(L.holdings);

  // Digits stand at the height of the lowercase letters, so eight fit the wordmark
  const DIGIT = .75 * CAP / 72.7;
  const digits = [
    { path: new Path2D(L.zero), w: L.zeroW },
    { path: new Path2D(L.one), w: L.oneW },
  ];
  const SLOT = WORD_W / meridian.length;

  // ---------- layout ----------
  // Three stages: mark alone, original logo, logo with the second line.
  // wx/wy: baseline origin of "Meridian", cx/cy: what sits mid-screen.
  let W, H, dpr, U, stages;

  const layout = () => {
    const mx = (MARK.x0 + MARK.x1) / 2;
    const my = (MARK.y0 + MARK.y1) / 2;
    if (W < H) {
      const wx = mx - WORD_W / 2;
      const wy = MARK.y1 + 62 + CAP;
      stages = [
        { wx, wy, cx: mx, cy: my },
        { wx, wy, cx: mx, cy: (MARK.y0 + wy) / 2 },
        { wx, wy, cx: mx, cy: (MARK.y0 + wy + SUB.drop) / 2 },
      ];
      U = Math.min(W * .74 / WORD_W, H * .5 / 470);
    } else {
      const wx = 281;
      const cx = (MARK.x0 + wx + WORD_W) / 2;
      stages = [
        { wx, wy: 216, cx: mx, cy: my },
        { wx, wy: 216, cx, cy: my },
        { wx, wy: my + (CAP - SUB.drop) / 2, cx, cy: my },  // both lines centred on the mark
      ];
      U = Math.min(W * .68 / 759, H * .42 / 188, 2);
    }
  };

  const resize = () => {
    W = splash.clientWidth;
    H = splash.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    layout();
    draw(head.t);
  };

  // ---------- drawing ----------
  const drawMark = t => {
    const p = easeInOut(span(t, T.peak));
    if (p > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(MARK.x0, MARK.y0 - 2, 220, 152 * p);
      ctx.clip();
      ctx.fillStyle = NAVY;
      ctx.fill(peak);
      ctx.restore();
    }

    const o = easeInOut(span(t, T.orbit));
    const l = easeInOut(span(t, T.legs));
    if (l >= 1) {
      ctx.fillStyle = BLUE;
      ctx.fill(blue, 'evenodd');
      return;
    }
    if (o > 0) {
      ctx.save();
      ctx.clip(ring);
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = 32;
      ctx.setLineDash(o < 1 ? [L.orbitLen * o, L.orbitLen * 2] : []);
      ctx.stroke(orbit);
      ctx.restore();
    }
    if (l > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(170, 190, 142 * l, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = BLUE;
      ctx.fill(blue, 'evenodd');
      ctx.restore();
    }
  };

  const drawMeridian = t => {
    if (t < DRUM.start) return;

    const slots = meridian.map((g, i) => {
      const p = clamp((t - DRUM.start - DRUM.gap * i) / DRUM.time);
      // Faces 0-7 are the bits, face 8 is the letter. The drum starts just before face 0.
      const pos = -1 + 9 * glide(p, DRUM.rampUp);
      const landing = soft(clamp(pos - 7));
      return { g, pos, landing, width: lerp(SLOT, g.adv, landing) };
    });

    let x = lerp(0, meridian[0].x, slots[0].landing);
    for (const { g, pos, landing, width } of slots) {
      const code = g.ch.charCodeAt(0);
      for (let n = Math.max(0, Math.floor(pos)); n <= Math.min(8, Math.ceil(pos)); n++) {
        const angle = (n - pos) * Math.PI / 2;
        const facing = Math.cos(angle);             // 1 towards the viewer, 0 edge-on
        if (facing < .01) continue;
        ctx.save();
        ctx.globalAlpha = facing ** 1.6;  // edges of the turn melt away early
        ctx.translate(x + width / 2, DRUM.axis + Math.sin(angle) * DRUM.radius);
        ctx.scale(1, facing);
        ctx.translate(0, -DRUM.axis);
        if (n === 8) {
          ctx.translate(-g.adv / 2, 0);
          ctx.fillStyle = blend(landing);
          ctx.fill(g.path);
        } else {
          const d = digits[(code >> (7 - n)) & 1];
          ctx.scale(DIGIT, DIGIT);
          ctx.translate(-d.w / 2, 0);
          ctx.fillStyle = BLUE;
          ctx.fill(d.path);
        }
        ctx.restore();
      }
      x += width;
    }
  };

  const drawHoldings = t => {
    if (t < T.mirror[0]) return;
    const n = holdings.length;
    const step = (phase, order, share) => {
      const len = phase[1] - phase[0];
      return clamp((t - phase[0] - len * (1 - share) * order / (n - 1)) / (len * share));
    };

    ctx.save();
    ctx.translate(SUB_X, SUB.drop);
    ctx.scale(SUB.scale, SUB.scale);
    ctx.fillStyle = BLUE;

    let x = holdings[0].x;
    for (let i = 0; i < n; i++) {
      const order = n - 1 - i;                    // rightmost slot goes first
      const before = holdings[n - 1 - i];
      const after = holdings[i];
      const rise = easeOut(step(T.mirror, order, .55));
      const turn = easeInOut(step(T.flip, order, .5));
      const w = lerp(before.adv, after.adv, turn);  // slot resizes, so neighbours never collide
      if (rise > 0) {
        const g = turn < .5 ? before : after;
        ctx.save();
        ctx.globalAlpha = rise;
        ctx.translate(x + w / 2, (1 - rise) * CAP * .7);
        ctx.scale(-Math.cos(Math.PI * turn), 1);    // -1 mirrored, 1 readable
        ctx.translate(-g.adv / 2, 0);
        ctx.fill(g.path);
        ctx.restore();
      }
      x += w;
    }
    ctx.restore();
  };

  const draw = t => {
    const a = easeInOut(span(t, T.slide));
    const b = easeInOut(span(t, T.regroup));
    const at = key => lerp(lerp(stages[0][key], stages[1][key], a), stages[2][key], b);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const k = U * dpr;
    ctx.setTransform(k, 0, 0, k, canvas.width / 2 - at('cx') * k, canvas.height / 2 - at('cy') * k);
    drawMark(t);
    ctx.translate(at('wx'), at('wy'));
    drawMeridian(t);
    drawHoldings(t);
  };

  // ---------- playback ----------
  const head = { t: calm ? T.end : 0 };

  // Measure and paint the first frame before any tween exists: GSAP may call
  // onUpdate while a tween is still being created.
  resize();
  addEventListener('resize', resize);

  const leave = () => {
    splash.inert = true;
    gsap.to(splash, {
      ...(calm ? { autoAlpha: 0, duration: .3 } : { yPercent: -114, duration: 1, ease: 'power3.inOut' }),
      onComplete: () => document.documentElement.classList.remove('splashing'),
    });
  };

  const finish = () => {
    document.dispatchEvent(new CustomEvent('splash:done'));
    if (site.children.length) leave();
  };

  // With reduced motion, the finished logo simply holds for a moment
  const playback = gsap.to(head, {
    t: T.end,
    duration: calm ? 1.2 : T.end,
    ease: 'none',
    onUpdate: () => draw(head.t),
    onComplete: finish,
  });
  const skip = () => { if (playback.progress() < 1) playback.progress(1); };

  addEventListener('keydown', e => { if (e.key === 'Escape') skip(); });
}

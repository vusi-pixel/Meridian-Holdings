import { Engine } from './engine.js';
const q = new URLSearchParams(location.search), w = +q.get('w'), h = +q.get('h'), name = q.get('film');
const json = u => fetch(u).then(r => r.json());
const [logos, type, points, mod] = await Promise.all([json('/film/logos.json'), json('/film/type.json'), json('/film/points.json'), import(`/film/${name}.js`)]);
const flip = q.get('flip') === '1';
const engine = new Engine({ w, h, canvas: document.getElementById('c'), flip });
engine.points = points;
const film = await mod.default({ w, h, logo: logos[name], type, engine });
window.film = film;
window.still = async (t, samples = 12) => { await film.prepare?.(t); engine.frame(film, t, { samples: Math.round(samples * (film.quality?.(t) ?? 1)), index: Math.round(t * 60) }); return document.getElementById('c').toDataURL('image/png'); };
// Renders frames [from, to) and posts the raw pixels in order
window.run = async ({ from, to, fps, samples }) => {
  for (let i = from; i < to; i++) {
    const t = i / fps, n = Math.round(samples * (film.quality?.(t) ?? 1)); await film.prepare?.(t);   // a film that uses real footage loads the pictures for this moment first
    engine.frame(film, t, { samples: n, fps, index: i });
    if (engine.r.getContext().isContextLost()) throw new Error('graphics chip dropped out at frame ' + i);
    const r = await fetch('/frame?i=' + i, { method: 'POST', body: engine.pixels() });
    if (!r.ok) throw new Error('frame refused');
  }
};
window.ready = true;

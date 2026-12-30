// node film/make.mjs <film> [web|phone|4k] : renders a film in short pieces, joins them and puts the video where the site expects it
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

const here = path.dirname(path.dirname(fileURLToPath(import.meta.url))), project = path.join(here, '../..');
const SECONDS = { meridian: 6.2, novaxis: 6, vxcapital: 6, neon: 7.8, vantage: 6, terra: 6, straton: 7.4 };
const CRF = { straton: 23, neon: 25 };   // real sea and clouds take far more room than drawn pictures; at 23 no difference can be seen and it stays near 4 MB (see PATIENCE in src/film.js)
const VERSIONS = {
  web: { size: [1920, 1080], samples: 18, piece: 60, corners: 0, crf: 19, out: f => `public/media/splash/${f}.mp4` },
  phone: { size: [1080, 1920], samples: 18, piece: 60, corners: 0, crf: 19, out: f => `public/media/splash/${f}-phone.mp4` },
  '4k': { size: [3840, 2160], samples: 14, piece: 30, corners: 1, crf: 15, out: f => `brand/${f}-splash.mp4` },
};
const [film, only] = process.argv.slice(2);
if (!SECONDS[film] || (only && !VERSIONS[only])) { console.log('node film/make.mjs <meridian|novaxis|vxcapital|neon|vantage|terra|straton> [web|phone|4k]'); process.exit(1); }
const run = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { encoding: 'utf8', cwd: here, maxBuffer: 1 << 29, ...o }); return { ok: r.status === 0, text: `${r.stdout}${r.stderr}`, raw: r.stdout }; };
const must = r => { if (!r.ok) throw new Error(r.text.slice(-600)); return r; };

fs.mkdirSync(path.join(here, 'pieces'), { recursive: true });
for (const name of only ? [only] : Object.keys(VERSIONS)) {
  const v = VERSIONS[name], total = Math.round(SECONDS[film] * 60), pieces = [];
  for (let from = 0; from < total; from += v.piece) {
    const to = Math.min(total, from + v.piece), base = `pieces/${film}-${name}-${String(from).padStart(3, '0')}`;
    pieces.push(base);
    if (fs.existsSync(path.join(here, base + '.done'))) continue;
    for (let attempt = 1; ; attempt++) {
      const r = run('node', ['film/render.mjs', 'movie', film, ...v.size, v.samples, base, `${from}-${to}`], { env: { ...process.env, CORNERS: String(v.corners) } });
      if (r.ok && r.text.includes(`${to - from} frames`)) break;
      if (attempt === 3) throw new Error(`${base} could not be rendered: ${r.text.slice(-400)}`);
    }
    fs.writeFileSync(path.join(here, base + '.done'), '');
    console.log(`${film} ${name}: ${to} of ${total} frames`);
  }
  const list = path.join(here, `pieces/${film}-${name}.txt`), out = path.join(project, v.out(film));
  fs.writeFileSync(list, pieces.map(p => `file '${path.basename(p)}.mp4'`).join('\n'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  must(run(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(name !== '4k' && CRF[film] || v.crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-x264-params', 'aq-mode=3:aq-strength=1.15:deblock=-1,-1:psy-rd=0.6,0.15:bframes=5:ref=4:keyint=120', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out]));
  if (name !== '4k') {
    const still = must(run(ffmpeg, ['-loglevel', 'error', '-sseof', '-0.05', '-i', path.join(here, pieces.at(-1) + '.mp4'), '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], { encoding: 'buffer' }));
    await sharp(still.raw).webp({ quality: 90, smartSubsample: true }).toFile(out.replace('.mp4', '.webp'));
  }
  console.log('saved', path.relative(project, out));
}

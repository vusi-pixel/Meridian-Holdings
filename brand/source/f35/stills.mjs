// The pictures of Straton on the other pages: cards, covers, the globe.   node f35/stills.mjs [picture of the taken-apart F-35, 1920 x 1080]
// All of them come from the same real footage as Straton's film and page (sources in brand/source/README.md).
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
const here = path.dirname(path.dirname(fileURLToPath(import.meta.url))), real = path.join(here, 'pieces/straton-real'), media = path.join(here, '../../public/media'), s = path.join(media, 'straton');
const make = (from, box, w, h, to, q = 84) => { let p = sharp(from); if (box) p = p.extract({ left: box[0], top: box[1], width: box[2], height: box[3] }); return p.resize(w, h, { fit: 'cover' }).webp({ quality: q, smartSubsample: true, effort: 5 }).toFile(to); };
const over = path.join(real, 'over/0040.jpg'), pair = path.join(real, 'pair/0090.jpg');
await Promise.all([
  make(pair, [460, 200, 1800, 1013], 1800, 1013, path.join(s, 'cover.webp')), make(over, [643, 0, 1012, 1350], 960, 1280, path.join(s, 'card.webp')), make(over, null, 1800, 1013, path.join(s, 'slide.webp')),
  make(path.join(s, 'ranger.webp'), [0, 6, 1600, 1067], 1600, 1067, path.join(s, 'image.webp')), make(path.join(s, 'vehicle.webp'), null, 1600, 900, path.join(s, 'work-cover.webp')),
  make(pair, [520, 140, 1240, 1240], 1024, 1024, path.join(media, 'together/straton.webp')), make(pair, [520, 140, 1240, 1240], 640, 640, path.join(media, 'together/straton-s.webp')),
  ...(process.argv[2] ? [make(process.argv[2], null, 1920, 1080, path.join(s, 'apart/still.webp'), 82)] : []),
]);

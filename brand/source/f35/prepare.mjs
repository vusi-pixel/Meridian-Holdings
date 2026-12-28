// node f35/prepare.mjs <folder> [skin|inside] : makes the pictures the taken-apart F-35 is built from (public/media/straton/apart/).
// The folder holds the photographs named in brand/source/README.md: cut.png (the aircraft cut out of its sky by hand, 3440 x 2060 from pixel 560,220)
// and the insides e1-16.jpg (engine), e3-3.jpg (bare frames), e3-4.jpg (wing skin in primer), e4-0.jpg (pipes in a bay).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
const [dir, only] = process.argv.slice(2), out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../public/media/straton/apart'); fs.mkdirSync(out, { recursive: true });
const X0 = 560, Y0 = 220, W = 3440, H = 2060;
const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
// Fills a shape from its surroundings: the colours around it flow in smoothly, then the photograph's own grain goes back on top
function fill(px, polys, { solid = true, grain = 5, from } = {}) {
  for (const poly of polys) {
    const p = poly.map(([x, y]) => [x - X0, y - Y0]), xs = p.map(q => q[0]), ys = p.map(q => q[1]), l = Math.max(1, Math.floor(Math.min(...xs)) - 3), t = Math.max(1, Math.floor(Math.min(...ys)) - 3), w = Math.min(W - 2, Math.ceil(Math.max(...xs)) + 3) - l, h = Math.min(H - 2, Math.ceil(Math.max(...ys)) + 3) - t;
    const f = new Float32Array(w * h * 3), kind = new Uint8Array(w * h); // 1 = to fill, 2 = known, 0 = not to be used (sky, or outside the part the colour may come from)
    let mean = [0, 0, 0], n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = ((y + t) * W + x + l) * 4, k = y * w + x; if (inside(p, x + l, y + t)) kind[k] = 1; else if (px[j + 3] > 250 && (!from || inside(from, x + l + X0, y + t + Y0))) { kind[k] = 2; for (let c = 0; c < 3; c++) { f[k * 3 + c] = px[j + c]; mean[c] += px[j + c]; } n++; } }
    mean = mean.map(v => v / Math.max(1, n)); for (let k = 0; k < w * h; k++) if (kind[k] === 1) for (let c = 0; c < 3; c++) f[k * 3 + c] = mean[c];
    for (let it = 0; it < 900; it++) for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + it) & 1); x < w - 1; x += 2) { const k = y * w + x; if (kind[k] !== 1) continue; for (let c = 0; c < 3; c++) { let s = 0, m = 0; for (const q of [k - 1, k + 1, k - w, k + w]) if (kind[q]) { s += f[q * 3 + c]; m++; } if (m) f[k * 3 + c] += 1.86 * (s / m - f[k * 3 + c]); } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, j = ((y + t) * W + x + l) * 4; if (kind[k] !== 1) continue; if (!solid && px[j + 3] < 8) continue; const g = (Math.random() - .5) * 2 * grain; for (let c = 0; c < 3; c++) px[j + c] = Math.max(0, Math.min(255, f[k * 3 + c] + g)); if (solid) px[j + 3] = 255; }
  }
}
if (!only || only === 'skin') {
  const px = await sharp(path.join(dir, 'cut.png')).raw().toBuffer();
  // unit letters, badges, national and rescue markings: painted out, as the Department asks of anyone who uses its pictures commercially
  fill(px, [[[3030, 1240], [3044, 1165], [3095, 1083], [3168, 985], [3195, 963], [3300, 956], [3256, 1042], [3190, 1122], [3142, 1180], [3134, 1238]], [[3322, 897], [3338, 832], [3406, 826], [3378, 890]]], { solid: false, from: [[2890, 1316], [3432, 740], [3560, 676], [3138, 1176], [3144, 1206], [3160, 1262], [3015, 1372]] });
  fill(px, [
    [[2350, 407], [2352, 368], [2414, 358], [2412, 402]],
    [[3308, 1618], [3338, 1594], [3450, 1624], [3542, 1668], [3526, 1702], [3400, 1680]], [[1866, 1972], [1873, 1893], [1930, 1870], [1988, 1883], [1983, 1952], [1925, 1988]], [[1530, 1690], [1556, 1680], [1598, 1686], [1594, 1768], [1570, 1768]], [[1514, 1934], [1528, 1886], [1580, 1868], [1586, 1888]],
    [[1532, 1832], [1545, 1790], [1602, 1770], [1684, 1738], [1690, 1772], [1664, 1814], [1600, 1830]], [[1210, 1787], [1216, 1756], [1362, 1743], [1375, 1752], [1368, 1771]], [[2798, 1696], [2852, 1695], [2854, 1717], [2800, 1718]], [[3434, 1801], [3502, 1803], [3502, 1823], [3434, 1821]],
  ], { solid: false });
  fill(px, [[[3744, 1802], [3766, 1766], [3798, 1753], [3840, 1766], [3814, 1802], [3780, 1818]], [[996, 817], [998, 788], [1030, 769], [1080, 768], [1062, 794], [1015, 820]]], { solid: false });
  const save = (name, w, q) => sharp(px, { raw: { width: W, height: H, channels: 4 } }).resize(w).webp({ quality: q, alphaQuality: 92, smartSubsample: true, effort: 5 }).toFile(path.join(out, name));
  await Promise.all([save('skin.webp', 2752, 84), save('skin-small.webp', 1376, 82)]);
  // what the fins and the canopy's frame hide: the tailplanes run on underneath, the cockpit is clear of the arch
  const un = Buffer.from(px), bow = [[1150, 1562], [1184, 1494], [1206, 1464], [1236, 1455], [1276, 1462], [1314, 1490], [1346, 1532], [1366, 1580], [1382, 1628], [1398, 1690], [1410, 1722], [1352, 1732], [1344, 1690], [1332, 1640], [1316, 1594], [1300, 1556], [1278, 1520], [1254, 1492], [1228, 1484], [1206, 1500], [1176, 1562]];
  fill(un, [bow], { solid: false, grain: 7 }); fill(un, [[[1376, 1350], [1470, 1346], [1520, 1356], [1552, 1396], [1572, 1450], [1580, 1520], [1576, 1572], [1562, 1570], [1564, 1520], [1556, 1456], [1538, 1406], [1510, 1370], [1470, 1360], [1384, 1376], [1290, 1450], [1200, 1540], [1190, 1530], [1290, 1430]]], { solid: false, grain: 7 });
  fill(un, [[[3140, 1222], [3240, 1087], [3268, 1097], [3232, 1140], [3228, 1224], [3200, 1221]]], { grain: 4, from: [[3228, 1090], [3714, 1249], [3330, 1229], [3228, 1218]] });
  fill(un, [[[3050, 1360], [3146, 1218], [3228, 1226], [3216, 1300], [3130, 1362]]], { grain: 3, from: [[3228, 1230], [3700, 1254], [3420, 1368], [3130, 1358]] });
  fill(un, [[[2116, 1004], [2126, 940], [2196, 712], [2466, 804], [2460, 940], [2452, 1002], [2413, 1006]]], { grain: 4, from: [[1921, 776], [2105, 689], [2748, 917], [2700, 930], [2460, 938], [2300, 1000], [2130, 1000]] });
  const keep = [[[980, 1330], [1660, 1330], [1660, 1810], [980, 1810]], [[1900, 680], [2760, 680], [2760, 1012], [1900, 1012]], [[3040, 1080], [3820, 1080], [3820, 1395], [3040, 1395]]]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!keep.some(k => inside(k, x + X0, y + Y0))) un[(y * W + x) * 4 + 3] = 0;
  const under = (name, w, q) => sharp(un, { raw: { width: W, height: H, channels: 4 } }).resize(w).webp({ quality: q, alphaQuality: 90, smartSubsample: true, effort: 5 }).toFile(path.join(out, name)); await Promise.all([under('under.webp', 2752, 80), under('under-small.webp', 1376, 78)]);
  await sharp({ create: { width: W, height: H, channels: 3, background: '#0b0f14' } }).composite([{ input: un, raw: { width: W, height: H, channels: 4 } }]).jpeg({ quality: 86 }).toFile(path.join(dir, 'check-under.jpg')); await sharp({ create: { width: W, height: H, channels: 3, background: '#0b0f14' } }).composite([{ input: px, raw: { width: W, height: H, channels: 4 } }]).jpeg({ quality: 86 }).toFile(path.join(dir, 'check-skin.jpg'));
}
if (!only || only === 'inside') {
  // One sheet, 2048 x 2048: the engine from its left side, the wing skin seen square on, the frames, the pipes
  const S = 2048, sheet = Buffer.alloc(S * S * 4), raw = async f => { const { data, info } = await sharp(path.join(dir, f)).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
  const pick = (im, x, y, c) => { x = Math.max(0, Math.min(im.w - 1.001, x)); y = Math.max(0, Math.min(im.h - 1.001, y)); const a = x | 0, b = y | 0, u = x - a, v = y - b, i = (b * im.w + a) * 3 + c; return (im.d[i] * (1 - u) + im.d[i + 3] * u) * (1 - v) + (im.d[i + im.w * 3] * (1 - u) + im.d[i + im.w * 3 + 3] * u) * v; };
  // four corners of the picture (clockwise from top left) onto an upright box of the sheet, with true perspective
  const quad = (im, q, bx, by, bw, bh, alpha) => { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, k = (dx1 * dy3 - dx3 * dy1) / D, a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const u = (x + .5) / bw, v = (y + .5) / bh, w = g * u + k * v + 1, X = (a * u + b * v + x0) / w, Y = (d * u + e * v + y0) / w, o = ((by + y) * S + bx + x) * 4; for (let c = 0; c < 3; c++) sheet[o + c] = pick(im, X, Y, c); sheet[o + 3] = alpha ? alpha(X, Y) : 255; } };
  const [eng, frames, wing, pipes] = await Promise.all(['e1-16.jpg', 'e3-3.jpg', 'e3-4.jpg', 'e4-0.jpg'].map(raw));
  // engine: its outline; the lifting beam, chains and floor stay outside it
  const line = [[104, 560], [118, 548], [146, 536], [150, 440], [160, 420], [180, 414], [246, 414], [300, 416], [404, 428], [440, 414], [470, 404], [530, 402], [545, 408], [590, 404], [640, 402], [665, 404], [690, 412], [740, 414], [800, 412], [850, 414], [900, 420], [950, 424], [985, 432], [1100, 434], [1170, 440], [1200, 418], [1262, 416], [1282, 430], [1384, 462], [1402, 488], [1412, 530], [1414, 570], [1400, 610], [1380, 640], [1290, 676], [1240, 686], [1190, 684], [1120, 672], [1060, 680], [990, 676], [940, 690], [905, 716], [890, 736], [836, 738], [800, 742], [742, 758], [700, 752], [640, 754], [610, 738], [560, 738], [500, 744], [440, 764], [360, 768], [348, 742], [320, 720], [290, 712], [240, 730], [215, 736], [165, 716], [160, 690], [150, 650], [146, 588], [118, 572]];
  const near = (x, y) => { let d = 1e9; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const [a, b] = line[j], [c, e] = line[i], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(x - a - t * (c - a), y - b - t * (e - b))); } return inside(line, x, y) ? d : -d; };
  quad(eng, [[96, 392], [1424, 392], [1424, 776], [96, 776]], 0, 0, 2048, 592, (x, y) => Math.max(0, Math.min(255, (near(x, y) + .3) * 170)));
  // the wing's upper skin: leading edge at the top, tip on the left; the blue strap, the cradle and the root end are left out by where the corners sit
  quad(wing, [[100, 0], [1400, 0], [1400, 1270], [100, 1270]], 0, 600, 1024, 1000);
  quad(frames, [[800, 26], [1282, 20], [1290, 530], [792, 536]], 1032, 600, 508, 540); quad(frames, [[1590, 80], [1912, 84], [1916, 590], [1606, 600]], 1548, 600, 500, 720); quad(pipes, [[2560, 1290], [3690, 1290], [3690, 1776], [2560, 1776]], 0, 1608, 1024, 440); quad(frames, [[404, 262], [690, 290], [694, 770], [404, 780]], 1032, 1148, 508, 172); quad(frames, [[862, 1014], [1184, 1014], [1184, 1118], [862, 1118]], 1032, 1328, 1016, 200); quad(frames, [[818, 760], [1280, 770], [1285, 800], [818, 798]], 1032, 1536, 1016, 72); quad(frames, [[1392, 60], [1520, 60], [1520, 200], [1392, 200]], 1032, 1616, 430, 432); quad(frames, [[860, 820], [1200, 830], [1190, 1000], [860, 990]], 1470, 1616, 578, 432);
  const save = (name, w, q) => sharp(sheet, { raw: { width: S, height: S, channels: 4 } }).resize(w).webp({ quality: q, alphaQuality: 90, smartSubsample: true, effort: 5 }).toFile(path.join(out, name)); await Promise.all([save('inside.webp', 2048, 80), save('inside-small.webp', 1024, 78)]); await sharp({ create: { width: S, height: S, channels: 3, background: '#803' } }).composite([{ input: sheet, raw: { width: S, height: S, channels: 4 } }]).jpeg({ quality: 84 }).toFile(path.join(dir, 'check-inside.jpg'));
}
for (const f of fs.readdirSync(out)) console.log(f, Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' KB');

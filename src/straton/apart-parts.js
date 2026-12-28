// One real photograph of an F-35A, turned into parts (U.S. Air Force, 130516-F-XL333-450, public domain; see brand/source/README.md).
// The numbers in every `line` are pixels of that photograph, traced along the aircraft's own panel lines. The camera that took it was worked
// out from the aircraft's published sizes, so each part can be given its true place in space and then moved along the aircraft's own axes.
// Axes, in metres: x forward from the tip of the nose, y up, z to the aircraft's right. The camera stood ahead, above and to its left.
export const PHOTO = { w: 4256, h: 2832, left: 560, top: 220, cw: 3440, ch: 2060 };   // left, top, cw, ch: the piece of it kept in skin.webp
export const CAMERA = { f: 17220.24, turn: [[-.47171835, .1873527, -.8616152], [-.21254264, .92419252, .31732289], [.85574962, .332817, -.39613814]], eye: [40.01999, 19.01284, -22.57916] };

// The fuselage as cross-sections: metres behind the nose, half width, top, bottom, how boxy
export const BODY = [[0, .01, .01, -.01, 2], [.35, .2, .17, -.17, 2], [.8, .36, .35, -.27, 2], [1.35, .5, .57, -.47, 2], [2, .62, .68, -.52, 2.1], [2.7, .72, .8, -.55, 2.1], [3.4, .78, 1.12, -.6, 2], [4.2, .86, 1.33, -.62, 2],
  [5, 1.05, 1.36, -.7, 2.1], [6, 1.75, 1.27, -.8, 2.3], [7, 2, 1.2, -.85, 2.4], [8, 2.05, 1.16, -.85, 2.4], [9, 1.95, 1.14, -.8, 2.3], [10, 1.75, 1.1, -.75, 2.2], [11, 1.55, 1.04, -.7, 2.1], [12, 1.35, .96, -.65, 2], [13, 1.1, .82, -.6, 2], [13.6, .9, .7, -.55, 2]];

const canopy = [[1010, 1687], [1055, 1625], [1098, 1568], [1152, 1507], [1198, 1464], [1252, 1425], [1314, 1391], [1383, 1364], [1452, 1345], [1514, 1335], [1568, 1335], [1598, 1341], [1625, 1375], [1645, 1425], [1655, 1480], [1652, 1511], [1602, 1573], [1529, 1661], [1467, 1715], [1402, 1773], [1250, 1790], [1098, 1804], [1085, 1766], [985, 1738]];
const seam = [[868, 1800], [913, 1789], [960, 1791], [998, 1802], [1037, 1829], [1060, 1870], [1072, 1920], [1077, 1960], [1078, 2005], [1066, 2050], [1040, 2085], [1000, 2108], [940, 2121]];
const upper = [[2196, 1110], [2212, 1142], [2252, 1146], [2296, 1198], [2312, 1202], [2324, 1250], [2356, 1260], [2640, 1160], [2640, 1130], [2608, 1098], [2592, 1078], [2568, 1070], [2552, 1050], [2524, 1046], [2504, 1030], [2464, 1027], [2400, 1021], [2330, 1040], [2250, 1075]];
const lower = [[2356, 1260], [2640, 1160], [2652, 1162], [2672, 1174], [2676, 1190], [2692, 1202], [2704, 1230], [2728, 1234], [2752, 1262], [2768, 1266], [2788, 1290], [2804, 1290], [2832, 1330], [2552, 1466], [2540, 1442], [2500, 1438], [2472, 1402], [2456, 1388], [2424, 1382], [2408, 1338], [2376, 1314], [2364, 1314]];
export const GLASS = [[1030, 1690], [1100, 1590], [1170, 1510], [1250, 1431], [1320, 1390], [1400, 1358], [1480, 1344], [1560, 1343], [1600, 1390], [1617, 1470], [1560, 1570], [1420, 1700], [1395, 1712], [1300, 1735], [1170, 1748], [1140, 1730], [1065, 1725]];
export const ARCH = [[1152, 1558], [1186, 1492], [1222, 1462], [1268, 1468], [1308, 1496], [1340, 1536], [1360, 1582], [1376, 1628], [1392, 1690], [1404, 1716], [1356, 1726], [1351, 1691], [1340, 1637], [1324, 1591], [1308, 1552], [1285, 1514], [1258, 1483], [1229, 1475], [1200, 1493], [1168, 1558]];
export const EYE = [[880, 2126], [893, 2149], [998, 2150], [1050, 2107], [1000, 2110], [940, 2121]];

// `on`: the surface it lies on. `move`: how far it travels, in metres. `with`: it also travels with that part. `when`: the stretch of the opening (0 to 1) it moves in.
export const PARTS = [
  { id: 'tailF', map: 'under', on: 'tail', line: [[1921, 776], [2105, 689], [2748, 917], [2701, 961], [2560, 975], [2440, 1000], [2413, 1004], [2122, 1004]], move: [-1.7, .1, 1.5], when: [.52, .82] },
  { id: 'finF', on: 'finF', line: [[2116, 1053], [2313, 352], [2491, 298], [2430, 917], [2446, 959], [2413, 1004], [2329, 1010], [2227, 1026]], move: [-.7, 1.5, .7], when: [.46, .76] },
  { id: 'wingF', move: [0, 0, 1.9], when: [.58, .92] },
  { id: 'aftF', with: 'wingF', on: 'wing', line: [[1784, 1043], [1893, 1003], [1262, 800], [1212, 843]], move: [-1.05, 0, 0], when: [.68, .96] },
  { id: 'skinF', with: 'wingF', on: 'wing', line: [[990, 815], [1062, 764], [1160, 724], [1301, 770], [1235, 798], [1262, 804], [1212, 843], [1784, 1043], [1425, 1185]], move: [0, 1.05, 0], when: [.7, 1] },
  { id: 'flapF', with: 'wingF', on: 'wing', line: [[916, 871], [984, 808], [990, 815], [1425, 1185], [1372, 1252]], move: [1.15, 0, .2], when: [.66, .94] },
  { id: 'hull', on: 'body', still: true, step: 58, line: [...seam, [960, 2170], [1050, 2118], [1400, 2016], [1706, 1922], [1796, 2004], [1882, 2016], [2004, 2000], [2206, 1914], [2406, 1808], [2622, 1708], [2648, 1717], [2684, 1653], [2689, 1612], [3110, 1427], [3015, 1387], [2945, 1363], [2867, 1320], [3018, 1160], [3030, 1140], [2896, 1138], [2904, 1090], [2860, 1030], [2780, 980], [2700, 950], [2620, 962], [2560, 975], [2440, 1000], [2413, 1004], [2329, 1010], [2227, 1026], [2116, 1053], [1893, 1003], [1425, 1185], [1372, 1252], [1384, 1238], [1390, 1310], [1255, 1370], [1205, 1392], [1208, 1420], [1030, 1488], [1008, 1552], [1052, 1628], ...canopy.slice(1), [950, 1745]], holes: [[...upper.slice(0, 7), ...lower.slice(12).reverse().slice(0, 0), ...lower.slice(1).reverse().slice(0, 0)]] },
  { id: 'coverUp', on: 'body', line: upper, step: 58, move: [-.2, 1.9, .55], when: [.40, .58] },
  { id: 'coverLow', on: 'body', line: lower, step: 58, move: [.1, 1.2, -1.35], when: [.43, .61] },
  { id: 'tailN', map: 'under', on: 'tail', line: [[3240, 1086], [3716, 1247], [3812, 1285], [3653, 1388], [3050, 1358]], move: [-2.4, .1, -1.7], when: [.52, .82] },
  { id: 'finN', on: 'finN',  line: [[2863, 1320], [3427, 725], [3579, 661], [3153, 1178], [3158, 1203], [3177, 1267], [3015, 1387], [2945, 1363]], move: [-.3, .55, -1.55], when: [.46, .76] },
  { id: 'wingN', move: [0, 0, -1.9], when: [.58, .92] },
  { id: 'aftN', with: 'wingN', on: 'wing', line: [[3017, 1468], [3112, 1422], [3704, 1677], [3625, 1714]], move: [-1.05, 0, 0], when: [.68, .96] },
  { id: 'skinN', with: 'wingN', on: 'wing', line: [[2689, 1612], [3017, 1468], [3625, 1714], [3704, 1677], [3725, 1688], [3784, 1656], [3920, 1716], [3834, 1779], [3764, 1828], [3717, 1810], [3728, 1790]], move: [0, 1.05, 0], when: [.7, 1] },
  { id: 'flapN', with: 'wingN', on: 'wing', line: [[2689, 1612], [3728, 1790], [3717, 1810], [3767, 1828], [3713, 1893], [2644, 1720], [2684, 1653]], move: [1.15, 0, -.2], when: [.66, .94] },
  { id: 'eye', on: 'chin', line: EYE, move: [.3, -.95, 0], when: [.14, .27] },
  { id: 'nose', on: 'body', seam, line: [[684, 2080], [694, 1985], [728, 1900], [794, 1832], [862, 1790], ...seam, [880, 2134], [800, 2126]], step: 48, move: [2.6, 0, 0], when: [0, .18] },
  { id: 'canopy', on: 'body', line: canopy, step: 48, move: [.55, 1.75, 0], when: [.25, .43] },
];
// the opening in the back: both covers' outline, once round
PARTS.find(p => p.id === 'hull').holes = [[...upper.slice(0, 7), ...lower.slice(13).reverse(), lower[12], ...lower.slice(2, 12).reverse(), ...upper.slice(7)]];
export const BAY = PARTS.find(p => p.id === 'hull').holes[0];
export const CANOPY = canopy, SEAM = seam, UPPER = upper, LOWER = lower;

// Where a cut shows its inside. Each strip runs along a line of the photograph and goes down (or in) by `deep` metres at its two ends
export const WALLS = [
  { of: null, on: 'wing', line: [[2689, 1612], [2790, 1568], [2900, 1520], [3010, 1471], [3110, 1427]], deep: [.62, .34], tile: 'bays', times: 2 },          // the fuselage where the near wing joins
  { of: 'wingF', on: 'wing', line: [[1425, 1185], [1604, 1114], [1784, 1043]], deep: [.42, .26], tile: 'ribs', times: 2 },                                  // the far wing's root
  { of: 'wingN', on: 'wing', line: [[2689, 1612], [2950, 1657], [3210, 1701], [3470, 1746], [3722, 1789]], deep: [.36, .12], tile: 'beam', times: 3 },      // front edge of the near wing's box
  { of: 'wingF', on: 'wing', line: [[1425, 1185], [1280, 1062], [1135, 938], [990, 815]], deep: [.36, .12], tile: 'beam', times: 3 },                        // and of the far one
  { of: 'aftN', on: 'wing', line: [[3017, 1468], [3320, 1591], [3625, 1714]], deep: [.16, .08], tile: 'beam', times: 2 },
  { of: 'aftF', on: 'wing', line: [[1784, 1043], [1500, 944], [1212, 843]], deep: [.16, .08], tile: 'beam', times: 2 },
];
// The wing's box under its skin: four corners on the photograph (front root, front tip, back tip, back root) and the same four on the picture of the real skin
export const BOXES = [
  { of: 'wingN', line: [[2689, 1612], [3728, 1790], [3622, 1713], [3017, 1468]] }, { of: 'wingF', line: [[1425, 1185], [990, 815], [1214, 844], [1784, 1043]] },
];
export const WING_SKIN = [[1285, 84], [152, 768], [218, 926], [1285, 1204]];   // pixels of the photograph of the wing skin; it sits in the sheet from (100, 0), 1300 x 1270
// Places in the sheet of insides (2048 x 2048): left, top, width, height
export const TILES = { engine: [0, 0, 2048, 592], wing: [0, 600, 1024, 1000], bays: [1034, 604, 504, 532], ribs: [1552, 606, 490, 708], pipes: [4, 1612, 1016, 432], plate: [1036, 1152, 500, 164], beam: [1040, 1334, 1000, 186], strip: [1036, 1540, 1008, 64], deep: [1038, 1622, 418, 420], frame: [1476, 1622, 566, 420] };

// The engine's outline on its own photograph (1500 x 1128): pairs of top and bottom at each place along it
export const ENGINE = { x: [104, 118, 146, 150, 160, 180, 246, 300, 360, 404, 440, 470, 545, 600, 665, 740, 800, 850, 900, 950, 985, 1060, 1120, 1170, 1200, 1262, 1290, 1330, 1384, 1412],
  top: [560, 548, 536, 440, 420, 414, 414, 416, 422, 428, 424, 416, 414, 410, 410, 414, 412, 414, 420, 424, 432, 434, 435, 440, 418, 417, 434, 446, 462, 512],
  low: [562, 572, 584, 648, 700, 734, 728, 714, 766, 764, 762, 752, 740, 744, 754, 758, 742, 738, 720, 690, 678, 680, 674, 678, 685, 686, 678, 664, 642, 606], left: 96, topAt: 392, w: 1328, h: 384, mid: 558, perMetre: 226, front: 150 };

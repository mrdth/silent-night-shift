import { catMarker, drawCat } from './cat-art.js';
import { glow, lightHouse, trimHouse } from './lights.js';
import { ghostPose } from './race.js';
import { gifts, GROUND, HEIGHT, WIDTH } from './route.js';
import { arcPoint } from './toss.js';

const blankets = ['#a34b56', '#3c816e', '#636eae'];
const bedTrim = ['#d57b76', '#8db59b', '#a2a5d2'];

export function painter(ctx) {
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function shape(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }

  return { ctx, rect, shape };
}

export function randomSource(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function pixelCircle(p, x, y, radius, color) {
  for (let dy = -radius; dy <= radius; dy++) {
    const width = Math.round(Math.sqrt(radius ** 2 - dy ** 2));
    p.rect(x - width, y + dy, width * 2 + 1, 1, color);
  }
}

export function tree(p, x, base, height, dark, light, snow = null) {
  const { rect, shape } = p;
  rect(x - 2, base - 15, 5, 15, dark);
  for (let layer = 4; layer >= 0; layer--) {
    const top = base - height + layer * height * .13;
    const bottom = top + height * (.27 + layer * .015);
    const spread = Math.round(height * (.11 + layer * .033));
    shape([[x, top], [x + spread, bottom], [x + 4, bottom - 2], [x, bottom + 1],
      [x - spread, bottom]], dark);
    shape([[x, top + 1], [x + 3, top + 8], [x + 5, bottom - 4],
      [x - spread + 4, bottom - 3]], light);
    if (snow) {
      rect(x - spread + 2, bottom - 3, spread * .62, 2, snow);
      rect(x + 4, bottom - 3, spread * .53, 1, snow);
    }
  }
}

function winter(p, random, scenery) {
  const { rect, shape } = p;
  const { sky, ridge, forest, moon, village } = scenery;
  const dusk = p.ctx.createLinearGradient(0, 0, 0, GROUND);
  dusk.addColorStop(0, sky[0]);
  dusk.addColorStop(1, sky[1]);
  rect(0, 0, WIDTH, HEIGHT, dusk);
  for (let i = 0; i < 162; i++) {
    const x = random() * WIDTH;
    const y = random() * 154;
    rect(x, y, 1, 1, random() > .82 ? '#d2d5e0' : '#b0c0db68');
  }
  const [mx, my, radius] = moon;
  for (let glow = 18; glow > 0; glow -= 4) {
    pixelCircle(p, mx, my, radius + glow, '#eac9ab09');
  }
  pixelCircle(p, mx, my, radius, '#ead7bf');
  pixelCircle(p, mx + 2, my - 1, radius - 3, '#fff0cf');
  rect(mx - 6, my - 3, 4, 2, '#d8c2ab');
  rect(mx + 2, my + 5, 3, 2, '#ddc9b0');
  glow(p, mx, my, 68, '#ffde94', .23);
  shape([...ridge, [WIDTH, 222], [0, 222]], forest[0]);
  for (let i = 1; i < ridge.length - 1; i += 2) {
    const [x, y] = ridge[i];
    shape([ridge[i - 1], [x, y], ridge[i + 1], [x + 7, y + 14],
      [x, y + 9], [x - 8, y + 14]], '#ced9e22d');
  }
  shape([[0, 182], [47, 170], [89, 178], [140, 164], [450, 183], [WIDTH, 172],
    [WIDTH, 228], [0, 228]], forest[1]);
  for (let x = -4; x < WIDTH; x += 13) {
    tree(p, x + random() * 7, 197 + random() * 10, 15 + random() * 27, forest[1], forest[0]);
  }
  for (const [x, y, size] of village) {
    shape([[x - 2, y], [x + size / 2, y - size * .7], [x + size + 2, y]], '#c3c4d0');
    rect(x, y, size, size * .65, '#393645');
    rect(x + Math.floor(size / 2) - 2, y + 2, 3, 3, '#eab77d');
    rect(x + size - 3, y - 6, 2, 5, '#57505f');
    glow(p, x + size / 2, y + 3, 10, '#ff9929', .45);
  }
  for (const [x, height] of [[7, 82], [28, 56], [92, 49], [569, 88]]) {
    tree(p, x, 222, height, forest[2], forest[1], '#819bad');
  }
  shape([[0, 214], [25, 215], [36, 211], [66, 212], [91, 216],
    [126, 216], [164, 221], [576, 217], [576, 236], [0, 236]], '#849bb4');
  shape([[0, 215], [37, 213], [65, 213], [86, 216], [107, 216],
    [126, 220], [16, 223], [0, 222]], '#bdc9d1');
  rect(0, 230, WIDTH, 6, '#5b7290');
  for (let x = 20; x < 110; x += 12) {
    rect(x, 220 + x % 7, 5, 1, '#596c9580');
    rect(x + 1, 221 + x % 7, 4, 1, '#e0e4df');
  }
  for (let i = 0; i < 64; i++) {
    rect(random() * WIDTH, 218 + random() * 17, 1 + Math.floor(random() * 4), 1, '#8298af');
  }
}

function windowScene(p, x, y, w, h, style = 'curtains') {
  const { rect } = p;
  rect(x - 4, y - 4, w + 8, h + 8, '#251e32');
  const frame = style === 'frost' ? '#8c9da9' : '#ac7b67';
  rect(x - 2, y - 2, w + 4, h + 4, frame);
  const sky = p.ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#20345c');
  sky.addColorStop(.7, '#497cb1');
  sky.addColorStop(1, '#c193a4');
  rect(x, y, w, h, sky);
  rect(x, y + h - 8, w, 8, '#566d88');
  rect(x + w - 10, y + 6, 2, 2, '#f4d59a');
  rect(x + w - 12, y + 8, 6, 1, '#daceb1');
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.rect(x, y, w, h);
  p.ctx.clip();
  tree(p, x + 3, y + h, h - 8, '#253e59', '#3b5972', '#728da2');
  tree(p, x + w - 6, y + h + 1, h - 14, '#253e59', '#3b5972', '#728da2');
  if (style === 'frost') {
    for (let dx = 0; dx < w; dx += 3) {
      const length = 3 + (dx * 11) % 8;
      rect(x + dx, y, 2, length, '#b4d6df99');
      rect(x + dx, y + h - length, 3, length, '#adcedb80');
    }
  }
  p.ctx.restore();
  const panes = style === 'bay' ? 3 : 2;
  for (let i = 1; i < panes; i++) rect(x + Math.floor(w * i / panes) - 1, y, 2, h, frame);
  rect(x, y + Math.floor(h / 2), w, 2, frame);
  rect(x - 4, y + h + 2, w + 8, 2, frame);
  if (style === 'curtains' || style === 'bay') {
    for (const side of [x - 2, x + w - 6]) {
      rect(side, y - 1, 8, h - 5, style === 'bay' ? '#315c56' : '#773c51');
      rect(side + 2, y, 2, h - 7, style === 'bay' ? '#5d8a72' : '#ab5d62');
      rect(side, y + h - 12, 8, 2, '#c3976a');
    }
    rect(x - 5, y - 4, w + 10, 2, '#a2775e');
  }
}

function wreath(p, x, y) {
  pixelCircle(p, x, y, 9, '#263e3a');
  pixelCircle(p, x - 1, y - 1, 7, '#4f7965');
  pixelCircle(p, x, y, 4, '#503847');
  p.rect(x - 6, y - 4, 2, 2, '#dd796d');
  p.rect(x + 5, y + 2, 2, 2, '#d67b70');
  p.rect(x - 3, y + 5, 6, 3, '#d27265');
  p.rect(x, y + 7, 2, 3, '#b25157');
}

function lamp(p, x, y, warm) {
  const { rect, shape } = p;
  glow(p, x, y + 5, 63, '#ff6d25', .33);
  glow(p, x, y + 6, 27, '#ffb034', .5);
  const light = p.ctx.createLinearGradient(x, y + 4, x, y + 42);
  light.addColorStop(0, '#ffc46342');
  light.addColorStop(1, '#ff9d4f00');
  shape([[x - 7, y + 4], [x + 7, y + 4], [x + 46, y + 42], [x - 46, y + 42]], light);
  rect(x - 1, y - 14, 2, 24, '#a07462');
  shape([[x - 5, y - 7], [x + 5, y - 7], [x + 10, y + 3], [x - 10, y + 3]], '#a96857');
  rect(x - 6, y - 4, 12, 6, warm);
  rect(x - 8, y + 2, 16, 2, '#ffe0a1');
  rect(x - 2, y + 4, 4, 2, '#fff4c1');
}

export function giftBox(p, x, y, gift, size = 8) {
  const { rect } = p;
  rect(x - 1, y - size + 1, size + 2, size, '#211a2b');
  rect(x, y - size, size, size, gift.color);
  rect(x, y - size, size, 1, '#f9e3c56b');
  rect(x + 3, y - size, 2, size, gift.ribbon);
  rect(x + 1, y - size - 2, 2, 2, gift.ribbon);
  rect(x + 5, y - size - 2, 2, 2, gift.ribbon);
}

function christmasTree(p, x, y, ornamentsPalette) {
  const { rect } = p;
  for (let i = 34; i > 9; i -= 5) pixelCircle(p, x, y - 35, i, '#dc9b4508');
  rect(x - 8, y - 6, 16, 7, '#785064');
  tree(p, x, y - 3, 65, '#284e4b', '#39715e');
  rect(x - 1, y - 72, 3, 8, '#ffcf81');
  rect(x - 4, y - 69, 9, 2, '#ffe4a6');
  rect(x, y - 70, 1, 4, '#fff1c4');
  const ornaments = [[1, -58], [-6, -48], [8, -43], [-9, -34], [1, -32], [13, -27],
    [-15, -21], [-3, -17], [6, -20], [14, -12], [-11, -11]];
  ornaments.forEach(([dx, dy], i) => {
    rect(x + dx - 1, y + dy - 1, 5, 5, '#efbb7234');
    rect(x + dx, y + dy, 2, 2, ornamentsPalette[i % 3]);
  });
  giftBox(p, x - 24, y, gifts[0], 10);
  giftBox(p, x - 11, y, gifts[1], 8);
  giftBox(p, x + 12, y, gifts[2], 12);
}

function fireplace(p, x, y) {
  const { rect } = p;
  glow(p, x, y - 18, 79, '#ff6a24', .54);
  rect(x - 21, y - 39, 42, 39, '#70464a');
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 4; c++) {
      rect(x - 20 + c * 10 + r % 2 * 3, y - 37 + r * 6, 7, 4, (r + c) % 3 ? '#875650' : '#a16859');
    }
  }
  rect(x - 25, y - 43, 50, 5, '#312739');
  rect(x - 24, y - 43, 48, 2, '#c78a6a');
  rect(x - 11, y - 25, 22, 25, '#251e2b');
  rect(x - 8, y - 28, 16, 4, '#251e2b');
  rect(x - 23, y - 2, 46, 3, '#b77a66');
}

function hearthFire(p, house, time) {
  const { rect } = p;
  const x = fixtures[house.theme].hearth;
  const y = GROUND;
  const flicker = Math.floor(time / 135) % 4;
  glow(p, x, y - 7, 33 + flicker, '#ff5c17', .58);
  glow(p, x, y - 8, 14, '#ffb338', .7);
  rect(x - 9, y - 4, 18, 2, '#a75347');
  rect(x - 6, y - 10, 12, 6, '#bd5042');
  rect(x - 3, y - 14 - flicker, 5, 10 + flicker, '#e88951');
  rect(x + 3, y - 12 + flicker, 3, 8 - flicker, house.warm);
  rect(x - 2, y - 10, 5, 6, '#ffca77');
  rect(x - 1, y - 7, 3, 3, '#ffedb5');
  const ember = (time / 95) % 17;
  rect(x + 4 - Math.round(ember / 3), y - 10 - ember, 1, 1, '#e9a169');
}

function shelf(p, platform, bottom, random) {
  const { rect } = p;
  const { x, y, w, style } = platform;
  if (style === 'dresser') {
    rect(x + 4, y + 2, w - 8, bottom - y - 4, '#56394a');
    rect(x + 5, y + 2, w - 10, bottom - y - 8, '#8d5b55');
    for (let j = 8; j + 8 < bottom - y; j += 10) {
      rect(x + 7, y + j, w - 14, 7, '#643e47');
      rect(x + 8, y + j, w - 16, 1, '#ad7465');
      rect(x + Math.floor(w / 2) - 2, y + j + 2, 4, 2, '#deb379');
    }
  }
  if (style === 'shelf') {
    rect(x + 4, y + 4, 3, 10, '#67454b');
    rect(x + w - 7, y + 4, 3, 10, '#67454b');
    rect(x + 5, y + 6, 7, 2, '#8b5b55');
    rect(x + w - 12, y + 6, 7, 2, '#8b5b55');
  }
  rect(x, y, w, style === 'loft' ? 9 : 5, '#5d3d47');
  rect(x, y, w, 2, style === 'loft' ? '#bb826c' : '#b98266');
  rect(x + 2, y + 3, w - 4, 1, '#8a5b54');
  for (let i = 0; i < w / 5; i++) {
    rect(x + random() * (w - 5), y + 5, 3, 1, '#a26e5d');
  }
}

function sleeper(p, bed, house) {
  const { x, y, direction, gift } = bed;
  const { rect } = p;
  const left = direction === 1 ? x + 3 : x - 54;
  const pillow = direction === 1 ? left + 32 : left + 5;
  const cover = direction === 1 ? left + 2 : left + 18;
  rect(left - 5, y - 2, 60, 3, '#d0926d');
  rect(left, y - 13, 50, 10, '#765054');
  rect(left + 1, y - 14, 48, 4, '#dfb09b');
  rect(left + 2, y - 5, 4, 5, '#65434b');
  rect(left + 44, y - 6, 5, 6, '#65434b');
  rect(direction === 1 ? left + 48 : left - 1, y - 23, 4, 21, '#9a665d');
  rect(pillow - 3, y - 16, 19, 5, '#f0d4b5');
  rect(pillow + 1, y - 20, 11, 6, '#bb826d');
  rect(pillow + 1, y - 21, 10, 3, '#51374a');
  rect(pillow + 3, y - 17, 8, 4, '#edb484');
  rect(pillow + (direction === 1 ? 4 : 8), y - 17, 2, 1, '#68424a');
  rect(cover, y - 15, 31, 9, blankets[gift]);
  rect(cover, y - 15, 31, 2, bedTrim[gift]);
  for (let i = 3; i < 31; i += 6) {
    rect(cover + i, y - 10, 2, 2, bedTrim[gift]);
    rect(cover + i + 2, y - 8, 2, 1, bedTrim[gift]);
  }
  rect(x + direction * 5 - 2, y - 19, 3, 15, house.warm);
}

const fixtures = {
  cottage: {
    roof: [[102, 75], [180, 46], [299, 14], [422, 39], [558, 70]],
    chimney: [418, 24, 18], trim: '#926457',
    divider: 135, posts: [113, 349, 549], walls: ['#493746', '#42283b'],
    windows: [[137, 75, 40, 37], [257, 59, 37, 37, 'plain'], [439, 62, 41, 31], [361, 151, 34, 31]],
    lamps: [[216, 86], [412, 68]], wreath: [327, 69], hearth: 432, tree: 137,
    ornaments: ['#ffe2a0', '#e5837d', '#b2d5bc'],
    sky: ['#15192f', '#424c70'], forest: ['#4c5470', '#303e5b', '#1f2c46'], moon: [61, 52, 15],
    ridge: [[0, 163], [34, 123], [57, 158], [94, 134], [165, 172], [290, 151], [576, 156]],
    village: [[37, 170, 15], [58, 180, 12], [77, 174, 13]],
  },
  holly: {
    roof: [[101, 68], [172, 23], [255, 66], [324, 10], [414, 68], [477, 29], [559, 70]],
    chimney: [522, 33, 17], trim: '#616a55',
    divider: 144, posts: [113, 248, 405, 549], walls: ['#2d4948', '#293f3e'],
    windows: [[138, 102, 67, 56, 'bay'], [268, 163, 72, 27, 'bay'], [440, 99, 72, 53, 'bay']],
    lamps: [[232, 97], [409, 95]], wreath: [324, 58], hearth: 397, tree: 254,
    ornaments: ['#ecc283', '#a8d2a3', '#df847e'],
    sky: ['#102b38', '#3b6266'], forest: ['#446775', '#274c56', '#193a45'], moon: [46, 65, 11],
    ridge: [[0, 145], [30, 116], [52, 149], [88, 112], [125, 162], [359, 123], [576, 162]],
    village: [],
  },
  inn: {
    roof: [[102, 57], [145, 36], [253, 36], [301, 15], [392, 15], [442, 31], [524, 31], [559, 55]],
    chimney: [357, 6, 23], trim: '#80515e',
    divider: 122, posts: [113, 294, 349, 549], walls: ['#593243', '#472d3f'],
    windows: [[205, 54, 40, 30], [468, 47, 50, 36], [230, 149, 36, 38], [469, 148, 43, 36]],
    lamps: [[169, 82], [377, 148]], wreath: [419, 57], hearth: 407, tree: 192,
    ornaments: ['#ffe0a4', '#e88589', '#bea7dc'],
    sky: ['#211931', '#625071'], forest: ['#5f516b', '#41384f', '#302b45'], moon: [75, 43, 13],
    ridge: [[0, 173], [28, 158], [48, 164], [83, 147], [124, 168], [370, 140], [576, 169]],
    village: [[35, 161, 17], [57, 172, 23], [82, 179, 12]],
  },
  lodge: {
    roof: [[99, 73], [183, 39], [333, 11], [463, 31], [563, 76]],
    chimney: [205, 20, 25], trim: '#7b6657',
    divider: 125, posts: [113, 211, 428, 549], walls: ['#343346', '#363443'],
    windows: [[155, 67, 42, 28, 'plain'], [323, 44, 61, 43, 'plain'], [506, 94, 28, 44, 'plain']],
    lamps: [[249, 61], [464, 124]], wreath: [408, 65], hearth: 213, tree: 132,
    ornaments: ['#f0bf7d', '#e9a989', '#b1c5b6'],
    sky: ['#171b34', '#4b597d'], forest: ['#5b6480', '#344760', '#242f4a'], moon: [57, 78, 13],
    ridge: [[0, 136], [38, 98], [66, 132], [100, 118], [160, 153], [412, 112], [576, 145]],
    village: [[54, 178, 14]],
  },
  clock: {
    roof: [[102, 54], [156, 22], [277, 35], [309, 7], [353, 7], [385, 35], [502, 22], [559, 54]],
    chimney: [202, 10, 17], trim: '#b07049',
    divider: 110, posts: [113, 260, 399, 549], walls: ['#543043', '#3e2839'],
    windows: [[151, 43, 39, 30], [474, 44, 36, 29], [139, 133, 58, 37], [470, 133, 58, 37]],
    lamps: [[220, 141], [438, 141]], wreath: [440, 55], hearth: 408, tree: 250,
    ornaments: ['#ffd28c', '#e95156', '#7ed2c3'],
    sky: ['#241431', '#935962'], forest: ['#724660', '#543552', '#31263e'], moon: [53, 59, 17],
    ridge: [[0, 153], [24, 122], [48, 146], [88, 103], [134, 158], [400, 114], [576, 161]],
    village: [[30, 170, 17], [47, 158, 22], [73, 166, 14]],
  },
  chalet: {
    roof: [[99, 62], [194, 17], [292, 10], [383, 10], [474, 17], [564, 62]],
    chimney: [150, 19, 17], trim: '#49757b',
    divider: 122, posts: [113, 192, 475, 549], walls: ['#253b46', '#223241'],
    windows: [[125, 136, 44, 33, 'frost'], [495, 55, 34, 28, 'frost']],
    lamps: [[165, 57], [525, 145]], wreath: [442, 157], hearth: 214, tree: 390,
    ornaments: ['#89fcd9', '#f9bc80', '#93b4ff'],
    sky: ['#0b223a', '#34878a'], forest: ['#416484', '#274964', '#173049'], moon: [67, 67, 14],
    ridge: [[0, 144], [34, 84], [71, 142], [103, 115], [145, 160], [372, 133], [576, 160]],
    village: [[35, 168, 14], [62, 159, 22]],
  },
  palace: {
    roof: [[101, 49], [147, 10], [202, 49], [265, 46], [291, 16], [334, 6], [377, 16], [404, 46], [467, 49], [520, 10], [564, 49]],
    chimney: [444, 28, 18], trim: '#946999',
    divider: 121, posts: [113, 202, 278, 388, 462, 549], walls: ['#3c2c57', '#2a2547'],
    windows: [], lamps: [[195, 158], [475, 158]], wreath: [334, 107], hearth: 334, tree: 218,
    ornaments: ['#f6a8e0', '#ffdd6d', '#90eaff'],
    sky: ['#191334', '#7459a1'], forest: ['#56467c', '#3f3663', '#282548'], moon: [58, 44, 16],
    ridge: [[0, 156], [28, 114], [53, 142], [79, 95], [129, 166], [381, 110], [576, 153]],
    village: [[29, 157, 16], [49, 166, 14], [64, 149, 17], [86, 165, 12]],
  },
  attic: {
    roof: [[101, 72], [162, 43], [275, 43], [328, 61], [369, 26], [419, 9], [512, 9], [542, 36], [558, 77]],
    chimney: [182, 25, 16], trim: '#72697e',
    divider: 151, posts: [113, 200, 382, 549], walls: ['#353f59', '#303248'],
    windows: [[143, 66, 47, 45, 'frost'], [229, 68, 36, 42, 'frost'], [477, 31, 40, 29, 'frost'], [337, 163, 36, 31, 'frost']],
    lamps: [[292, 98], [520, 142]], wreath: [318, 91], hearth: 494, tree: 235,
    ornaments: ['#d7e4e7', '#c4b1d9', '#9fbfd6'],
    sky: ['#131a3d', '#395a82'], forest: ['#475f82', '#2e4668', '#1e3156'], moon: [71, 37, 16],
    ridge: [[0, 143], [25, 105], [53, 143], [91, 105], [136, 159], [441, 123], [576, 153]],
    village: [],
  },
};

function wallTexture(p, theme, divider) {
  const { rect, shape } = p;
  if (theme === 'cottage') {
    for (let x = 115; x < 554; x += 16) {
      rect(x, 20, 1, GROUND - 20, '#fdc5a512');
      for (let y = 47 + x % 3 * 6; y < GROUND - 25; y += 22) {
        shape([[x + 8, y - 3], [x + 10, y], [x + 8, y + 3], [x + 6, y]], '#db9e942e');
        rect(x + 8, y, 1, 1, '#db9e9459');
      }
    }
  } else if (theme === 'holly') {
    for (const y of [74, divider]) {
      rect(110, y, 444, 5, '#1d3034');
      rect(110, y, 444, 1, '#89937c60');
    }
    for (const x of [115, 253, 405]) {
      const right = x + 112;
      shape([[x, divider], [right, 73], [right + 6, 73], [x + 6, divider]], '#1d3034');
      shape([[x + 5, divider], [right + 5, 73], [right + 7, 73], [x + 7, divider]], '#89937c60');
    }
    for (let x = 115; x < 554; x += 11) rect(x, divider + 5, 1, GROUND - divider - 5, '#c4b68d18');
  } else if (theme === 'attic') {
    for (let x = 126; x < 554; x += 24) {
      rect(x, 12, 2, GROUND - 12, '#181c33a0');
      rect(x + 2, 12, 1, GROUND - 12, '#aac0da38');
      rect(x + 5, 54 + x % 37, 1, 23, '#adc9df24');
    }
    rect(110, 61, 443, 4, '#25263c');
    rect(110, 61, 443, 1, '#a0adbf51');
  } else {
    const logs = theme === 'lodge';
    const height = logs ? 15 : 10;
    for (let y = 14; y < GROUND; y += height) {
      rect(110, y, 444, 2, '#1a172844');
      rect(110, y + 2, 444, 1, '#e3b28b22');
      for (let x = 124 + y % 3 * 8; x < 550; x += logs ? 65 : 25) {
        rect(x, y + (logs ? 7 : 0), logs ? 18 : 1, logs ? 1 : height, '#1815262e');
        if (logs) rect(x + 6, y + 8, 7, 1, '#ddac8d24');
      }
    }
  }
}

function roofBand(p, roof, start, end, color) {
  const top = roof.map(([x, y]) => [x, y + start]);
  const bottom = roof.map(([x, y]) => [x, y + end]).reverse();
  p.shape([...top, ...bottom], color);
}

function chimney(p, x, y, w) {
  const { rect } = p;
  rect(x, y, w, 36, '#544455');
  for (let i = 4; i < 32; i += 6) {
    rect(x + 2, y + i, w - 4, 1, '#9e7781');
    rect(x + 4 + i % 3 * 4, y + i, 1, 5, '#3d3449');
  }
  rect(x - 2, y, w + 4, 3, '#cdd1d6');
}

function roofline(p, roof, trim, random) {
  const { rect } = p;
  roofBand(p, roof, -2, 10, '#221d30');
  roofBand(p, roof, 1, 7, trim);
  roofBand(p, roof, -3, 1, '#e5e5e0');
  roofBand(p, roof, 0, 3, '#adbbc9');
  for (let i = 1; i < roof.length; i++) {
    const [left, top] = roof[i - 1];
    const [right, bottom] = roof[i];
    for (let x = left + 4; x < right - 3; x += 7 + Math.round(random() * 7)) {
      const y = top + (bottom - top) * (x - left) / (right - left);
      rect(x, y - 4, 6, 2, '#f0ede1');
      rect(x + 3, y + 2, 3, 1 + Math.floor(random() * 4), '#c1ccd7');
    }
  }
}

function garland(p, x, y, width, drop, lights) {
  const { rect } = p;
  for (let dx = 0; dx <= width; dx += 3) {
    const dip = Math.round(Math.sin(dx / width * Math.PI) * drop);
    rect(x + dx, y + dip, 4, 3, '#202f35');
    rect(x + dx, y + dip - 1, 3, 2, '#48654e');
    if (dx % 9 === 3) {
      rect(x + dx, y + dip + 1, 2, 2, lights[(dx - 3) / 9 % lights.length]);
    }
  }
}

function picture(p, x, y, w, h, landscape) {
  const { rect, shape } = p;
  rect(x - 2, y - 2, w + 4, h + 5, '#2a2234');
  rect(x - 1, y - 1, w + 2, h + 2, '#92675d');
  rect(x, y, w, h, '#4c4e68');
  if (landscape) {
    rect(x + w - 7, y + 3, 3, 3, '#d8baa5');
    shape([[x, y + h], [x + w / 3, y + 4], [x + w / 2, y + h - 2],
      [x + w - 4, y + h - 7], [x + w, y + h], [x, y + h]], '#81939f');
  } else {
    pixelCircle(p, x + w / 2, y + 5, 3, '#caab95');
    shape([[x + 1, y + h], [x + 4, y + 8], [x + w - 4, y + 8], [x + w - 1, y + h]], '#7c606d');
  }
}

export function aurora(p, index) {
  const { ctx, rect } = p;
  const colors = ['#61ffd1', '#9bbaff', '#ee98ff', '#73f8f8'];
  for (let band = 0; band < 2; band++) {
    const color = colors[(index + band * 2) % colors.length];
    for (let x = 0; x < WIDTH; x += 2) {
      const t = x / 53 + index * 1.7 + band * 2.8;
      const fold = Math.sin(t + .65 * Math.sin(t * 2));
      const y = Math.round(61 + band * 18 + 30 * fold + 12 * Math.cos(t * .6));
      const h = 58 + 19 * Math.cos(t * 3) + 8 * Math.sin(x * 31);
      const curtain = ctx.createLinearGradient(x, y - h, x, y + 16);
      curtain.addColorStop(0, color + '00');
      curtain.addColorStop(.72, color + '5c');
      curtain.addColorStop(.82, color + '82');
      curtain.addColorStop(1, color + '00');
      ctx.globalAlpha = (.68 + .22 * Math.sin(t + 1) + .1 * Math.cos(x * 5));
      rect(x, y - h, 2, Math.ceil(h) + 16, curtain);
    }
  }
  ctx.globalAlpha = 1;
}

function clockFace(p, x, y) {
  const { rect, shape } = p;
  for (const [r, color] of [[35, '#281f32'], [33, '#cb8352'], [31, '#854548'],
    [29, '#ffce7d'], [27, '#ffde9c'], [21, '#f6bd79'], [19, '#ffd58b']]) {
    pixelCircle(p, x, y, r, color);
  }
  for (let i = 0; i < 60; i++) {
    const angle = i * Math.PI / 30;
    const size = i % 5 ? 1 : 3;
    rect(x + Math.sin(angle) * 25 - (size - 1) / 2, y + Math.cos(angle) * 25 - (size - 1) / 2,
      size, size, i % 5 ? '#b87853' : '#643040');
  }
  shape([[x - 2, y], [x, y - 17], [x + 2, y], [x, y + 5]], '#5a3041');
  shape([[x + 2, y], [x - 6, y - 23], [x - 2, y], [x + 1, y + 6]], '#5a3041');
  pixelCircle(p, x, y, 4, '#642e43');
  pixelCircle(p, x, y, 2, '#fff0aa');
}

function panorama(p) {
  const { ctx, rect, shape } = p;
  const sky = ctx.createLinearGradient(0, 32, 0, 173);
  sky.addColorStop(0, '#0c2143');
  sky.addColorStop(.74, '#376797');
  sky.addColorStop(1, '#dba6b4');
  rect(199, 28, 272, 148, '#141e32');
  rect(202, 31, 266, 142, sky);
  ctx.save();
  ctx.beginPath();
  ctx.rect(202, 31, 266, 142);
  ctx.clip();
  aurora(p, 2);
  const random = randomSource(513);
  for (let i = 0; i < 110; i++) rect(202 + random() * 266, 31 + random() * 90, 1, 1, '#dbedffa1');
  for (const [x, y] of [[240, 97], [306, 111], [400, 82], [455, 106]]) {
    shape([[x - 93, 173], [x, y], [x + 83, 173]], '#2b4164');
    shape([[x - 93, 173], [x, y], [x - 6, y + 23], [x - 2, y + 20], [x - 17, 173]], '#49628b');
    shape([[x - 26, y + (173 - y) * .28], [x, y], [x + 23, y + (173 - y) * .28],
      [x + 8, y + 11], [x + 6, y + 17], [x, y + 10], [x - 10, y + 19], [x - 8, y + 13]], '#a1c2dc');
  }
  for (let x = 200; x < 470; x += 12) tree(p, x, 175, 21 + random() * 30, '#1a2c46', '#233a53', '#6584a6');
  ctx.restore();
  for (let x = 202; x < 470; x += 44) {
    rect(x, 31, 3, 142, '#17273b');
    rect(x, 31, 1, 142, '#628599');
  }
  rect(199, 126, 272, 3, '#1a2b41');
  rect(196, 175, 278, 3, '#638187');
}

function starWindow(p, x, y, height) {
  const { rect, shape } = p;
  for (const [width, color] of [[22, '#201934'], [20, '#c78f72'], [18, '#352549'], [16, '#6251a2']]) {
    const top = y + 22 - width;
    shape([[x - width, y + height], [x - width, top + width], [x, top],
      [x + width, top + width], [x + width, y + height]], color);
  }
  for (const side of [-1, 1]) {
    shape([[x, y + 9], [x + side * 15, y + 22], [x + side * 8, y + 28], [x, y + 21]], '#a279ba');
    shape([[x + side * 15, y + 26], [x, y + 42], [x + side * 15, y + height - 3]], '#4687a4');
    rect(x + side * 11, y + 30, 1, height - 30, '#272243');
  }
  rect(x - 1, y + 7, 2, height - 7, '#302544');
  rect(x - 17, y + 29, 34, 2, '#302544');
  rect(x - 22, y + height, 44, 3, '#ae7885');
  pixelCircle(p, x, y + 30, 12, '#efa5af57');
  shape([[x, y + 13], [x + 3, y + 26], [x + 13, y + 30], [x + 3, y + 33],
    [x, y + 46], [x - 3, y + 33], [x - 13, y + 30], [x - 3, y + 26]], '#ffce84');
  rect(x - 1, y + 24, 2, 13, '#fff2bd');
  rect(x - 5, y + 29, 10, 2, '#fff2bd');
}

function roomDetails(p, theme, lights) {
  const { rect, shape } = p;
  switch (theme) {
    case 'cottage':
      picture(p, 198, 126, 17, 19, true);
      picture(p, 219, 119, 12, 15, false);
      picture(p, 242, 112, 14, 19, true);
      garland(p, 409, 173, 49, 5, lights);
      break;
    case 'holly':
      garland(p, 134, 90, 75, 8, lights);
      garland(p, 436, 87, 78, 8, lights);
      garland(p, 263, 112, 120, 12, lights);
      break;
    case 'inn':
      rect(308, 51, 28, 57, '#382535');
      rect(310, 53, 24, 53, '#815254');
      rect(313, 72, 18, 31, '#482b3e');
      pixelCircle(p, 322, 63, 10, '#b28068');
      pixelCircle(p, 322, 63, 7, '#d7b59c');
      rect(321, 58, 1, 7, '#443347');
      rect(322, 63, 4, 1, '#443347');
      rect(321, 78, 1, 15, '#b18867');
      pixelCircle(p, 321, 94, 3, '#bd9069');
      rect(136, 160, 32, 46, '#302434');
      for (const y of [174, 194]) {
        rect(136, y, 32, 2, '#845954');
        for (const [x, color] of [[141, '#897070'], [147, '#586d68'], [156, '#a48268']]) {
          rect(x + 1, y - 10, 2, 3, color);
          rect(x, y - 7, 4, 7, color);
        }
      }
      garland(p, 357, 45, 39, 7, lights);
      break;
    case 'lodge':
      // Skis and a framed mountain print hang high on the log walls.
      shape([[455, 74], [479, 42], [485, 41], [484, 47], [460, 78]], '#9d6b53');
      shape([[469, 77], [493, 45], [499, 44], [498, 50], [474, 81]], '#7e8f8c');
      rect(469, 60, 8, 3, '#d0a17a');
      rect(483, 63, 8, 3, '#c3b498');
      picture(p, 293, 155, 26, 20, true);
      garland(p, 157, 47, 44, 6, lights);
      break;
    case 'clock':
      clockFace(p, 331, 57);
      for (const x of [120, 402]) {
        garland(p, x, 111, 142, 12, lights);
        garland(p, x + 4, 41, 125, 9, lights);
      }
      break;
    case 'chalet':
      panorama(p);
      garland(p, 197, 30, 136, 13, lights);
      garland(p, 333, 30, 136, 13, lights);
      break;
    case 'palace':
      for (const x of [150, 518]) starWindow(p, x, 32, 64);
      for (const x of [160, 300, 368, 510]) starWindow(p, x, 123, 63);
      starWindow(p, 334, 21, 52);
      for (const x of [115, 465]) garland(p, x, 119, 85, 9, lights);
      break;
    case 'attic':
      for (const [x, y, w, h] of [[145, 152, 25, 31], [158, 159, 27, 24], [278, 202, 31, 19], [304, 188, 22, 33]]) {
        rect(x, y, w, h, '#48445b');
        rect(x + 2, y + 2, w - 4, h - 3, '#5b5366');
        rect(x + 3, y + 6, w - 6, 1, '#837181');
        rect(x + w / 2 - 3, y + 9, 6, 2, '#b09989');
      }
      rect(422, 23, 1, 29, '#9c9cad');
      shape([[422, 42], [425, 50], [432, 52], [425, 54], [422, 62],
        [420, 54], [413, 52], [420, 50]], '#a9b1c4');
      picture(p, 395, 167, 25, 21, true);
      break;
  }
}

function stairs(p, steps) {
  for (const [index, { x, y, w }] of steps.entries()) {
    const { rect, shape } = p;
    rect(x + 2, y - 17, 2, 18, '#9b655c');
    shape([[x, y - 17], [x + w, y - 29], [x + w, y - 26], [x, y - 14]], '#c28a70');
    shape([[x, y + 9], [x + w, y - 3], [x + w, y + 4], [x, y + 16]], '#7d5054');
    if (index % 3 === 2) rect(x + 11, y + 5, 3, GROUND - y - 5, '#754b505c');
    rect(x, y, w, 5, '#975e54');
    rect(x, y, w, 2, '#d3946e');
    rect(x + 4, y + 1, 5, 1, '#4d3240');
    rect(x + 8, y + 2, 1, 2, '#4d3240');
    rect(x + 9, y + 3, 3, 1, '#7a433f');
  }
}

function frost(p, ice) {
  for (const { x, y, w } of ice) {
    p.rect(x, y, w, 2, '#80bad0');
    for (let dx = 2; dx < w - 4; dx += 9) {
      p.rect(x + dx, y - 1, 5, 2, '#c6e6ed');
      p.rect(x + dx + 5, y + 2, 2, 4, '#7ba6c2');
      p.rect(x + dx + 6, y + 5, 1, 3, '#57819c');
    }
  }
}

function interior(p, house, scenery, random) {
  const { rect, shape } = p;
  const { divider, posts, windows, lamps, wreath: holly, hearth, tree: treeX, walls, roof, trim, ornaments } = scenery;
  const room = [[110, roof[0][1]], ...roof.slice(1, -1), [554, roof.at(-1)[1]], [554, GROUND], [110, GROUND]];
  chimney(p, ...scenery.chimney);
  shape(room, walls[0]);
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.moveTo(...room[0]);
  for (const point of room.slice(1)) p.ctx.lineTo(...point);
  p.ctx.closePath();
  p.ctx.clip();
  rect(110, divider, 444, GROUND - divider, walls[1]);
  wallTexture(p, house.theme, divider);
  rect(110, GROUND - 29, 444, 29, '#241d304f');
  for (let x = 115; x < 554; x += 9) rect(x, GROUND - 28, 1, 28, '#c68e781b');
  rect(113, GROUND - 30, 440, 2, '#aa76695e');
  rect(113, GROUND - 4, 440, 2, '#98695a8f');
  for (const loft of house.layout.filter(({ style }) => style === 'loft')) {
    rect(loft.x, loft.y - 22, loft.w, 22, '#efbc9217');
    rect(loft.x, loft.y - 22, loft.w, 2, '#bb8f735a');
  }
  for (const x of posts) {
    rect(x, 12, 5, GROUND - 12, '#251f32');
    rect(x, 12, 1, GROUND - 12, trim);
  }
  // Cool shadows keep the warm pools of light distinct from the walls.
  rect(109, 0, 446, GROUND, '#0a082c55');
  roofBand(p, roof, 10, 24, '#100c242f');
  for (const [x, y, w, h, style] of windows) {
    windowScene(p, x, y, w, h, style);
    glow(p, x + w / 2, y + h / 2, w * .95, '#6cbeff', .18);
    const moonlight = p.ctx.createLinearGradient(x, y + h, x, y + h + 53);
    moonlight.addColorStop(0, '#80caff35');
    moonlight.addColorStop(1, '#6084ff00');
    for (const dx of [0, Math.floor(w / 2) + 2]) {
      const edge = x + dx;
      const end = edge + Math.floor(w / 2) - 2;
      shape([[edge, y + h], [end, y + h], [end + 34, y + h + 53], [edge + 34, y + h + 53]], moonlight);
    }
  }
  for (const [x, y] of lamps) lamp(p, x, y, house.warm);
  roomDetails(p, house.theme, ornaments);
  wreath(p, ...holly);
  p.ctx.restore();
  roofline(p, roof, trim, random);

  // Furniture sits behind the playable surfaces.
  rect(107, GROUND - 45, 21, 45, '#251f31');
  rect(110, GROUND - 41, 14, 41, '#26374d');
  rect(111, GROUND - 39, 11, 16, '#3e536c');
  rect(116, GROUND - 39, 1, 16, '#748293');
  rect(111, GROUND - 31, 11, 1, '#748293');
  rect(121, GROUND - 18, 2, 2, '#b09376');
  rect(106, GROUND - 45, 23, 2, trim);
  fireplace(p, hearth, GROUND);
  christmasTree(p, treeX, GROUND, ornaments);
  stairs(p, house.layout.filter(({ style }) => style === 'stair'));
  for (const platform of house.layout) {
    if (platform.style !== 'stair') shelf(p, platform, GROUND, random);
  }
  rect(110, GROUND, 445, 10, '#513845');
  rect(110, GROUND, 445, 2, '#c48c71');
  rect(114, GROUND + 4, 439, 2, '#8e5d55');
  for (let x = 127; x < 549; x += 16) {
    rect(x, GROUND + 2, 1, 6, '#a76e60');
    rect(x + 3, GROUND + 7, 5, 1, '#9b675f');
  }
  if (house.ice) frost(p, house.ice);
  for (const bed of house.beds) sleeper(p, bed, house);
}

function lantern(p) {
  const { rect } = p;
  rect(70, 197, 2, 25, '#3c3548');
  rect(61, 195, 16, 2, '#7e6461');
  rect(61, 197, 2, 5, '#665367');
  for (let r = 16; r > 4; r -= 3) pixelCircle(p, 61, 203, r, '#ffc67618');
  rect(57, 199, 9, 10, '#6f5558');
  rect(59, 200, 5, 7, '#ffd17e');
  rect(60, 202, 3, 4, '#ffeab0');
  rect(58, 209, 7, 1, '#955861');
}

// Only the open sky brightens. Cut out the skyline once per house.
function northernLights({ roof, moon, chimney, ridge }, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = 128;
  const p = painter(canvas.getContext('2d'));
  const { ctx, shape, rect } = p;
  ctx.save();
  ctx.scale(1, .78);
  aurora(p, seed % 4);
  ctx.restore();
  ctx.globalCompositeOperation = 'destination-out';
  const [x, y, w] = chimney;
  rect(x - 2, y, w + 4, 36, '#000');
  pixelCircle(p, ...moon, '#000');
  shape([...ridge, [WIDTH, HEIGHT], [0, HEIGHT]], '#000');
  shape([...roof.map(([u, v]) => [u, v - 4]), [roof.at(-1)[0], HEIGHT], [roof[0][0], HEIGHT]], '#000');
  return canvas;
}

export function drawHouse(ctx, house) {
  const p = painter(ctx);
  const random = randomSource(house.seed);
  const scenery = fixtures[house.theme];
  winter(p, random, scenery);
  interior(p, house, scenery, random);
  lantern(p);
  glow(p, 61, 203, 32, '#ffac40', .46);
  return { ...trimHouse(p, house, scenery), sky: northernLights(scenery, house.seed) };
}

function stocking(p, bed, time, active) {
  const { rect } = p;
  const { x, y, gift, delivered } = bed;
  const trim = delivered ? '#d7edbb' : gifts[gift].ribbon;
  rect(x - 1, y - 17, 7, 8, '#281f2d');
  rect(x, y - 17, 5, 8, delivered ? '#74ad85' : gifts[gift].color);
  rect(x - 4, y - 11, 8, 4, delivered ? '#74ad85' : gifts[gift].color);
  rect(x - 1, y - 17, 7, 2, trim);
  if (delivered) {
    giftBox(p, x - 1, y - 17, gifts[bed.parcel], 6);
    if (bed.parcel !== gift) return;
    const age = (time - bed.deliveredAt) / 560;
    if (age >= 0 && age < 1) {
      for (let i = -2; i <= 2; i++) {
        const dx = x + i * (4 + 8 * age);
        const dy = y - 21 - (27 - i * i * 3) * age;
        const size = age < .65 ? 1 : 0;
        rect(dx - size, dy, 1 + 2 * size, 1, '#fff7c7');
        rect(dx, dy - size, 1, 1 + 2 * size, '#ffdc81');
      }
    }
    return;
  }

  const marker = y - 42 - Math.round(2 * Math.sin(time / 370));
  if (active) pixelCircle(p, x + 1, marker, 10, '#fed48d51');
  rect(x - 3, marker - 2, 9, 6, '#2c2331');
  rect(x - 2, marker - 2, 7, 4, trim);
  rect(x, marker + 2, 3, 2, trim);
  rect(x + 1, marker + 4, 1, 1, trim);
}

function refreshments(p, house) {
  const { rect } = p;
  const { x, y: floor } = house.table;
  const y = floor - 12;
  rect(x - 13, y, 26, 3, '#ba8066');
  rect(x - 12, y + 3, 24, 2, '#80514e');
  rect(x - 10, y + 5, 3, 7, '#84605c');
  rect(x + 8, y + 5, 3, 7, '#84605c');
  rect(x - 8, y - 2, 12, 2, '#a6a8ae');
  if (house.effect === 'biscuit') {
    for (const [dx, dy, w] of [[-1, -12, 3], [-6, -9, 13], [-4, -6, 9], [-5, -3, 4], [2, -3, 4]]) {
      rect(x + dx, y + dy, w, 3, '#dc8954');
    }
    rect(x - 1, y - 8, 3, 3, '#fff4c6');
  } else if (['milk', 'cocoa', 'mint'].includes(house.effect)) {
    rect(x - 6, y - 4, 6, 2, '#c58253');
    rect(x - 5, y - 5, 2, 1, '#e4ab63');
    rect(x + 4, y - 7, 5, 7, house.effect === 'mint' ? '#7fd7b0' : house.effect === 'milk' ? '#f5e0bc' : '#a56069');
    rect(x + 5, y - 8, 4, 2, '#f7e2bc');
    rect(x + 9, y - 6, 2, 4, '#c69892');
  } else {
    rect(x - 2, y - 13, 4, 5, '#85a58b');
    rect(x - 3, y - 9, 6, 8, '#47716c');
    rect(x - 2, y - 6, 5, 3, '#e3b784');
    rect(x + 6, y - 5, 5, 5, '#bc7454');
    rect(x + 6, y - 5, 5, 1, '#f6ca8d');
  }
}

function drawLift(p, lift) {
  const { rect } = p;
  const { w, dx, origin } = lift;
  const x = Math.round(lift.x);
  const y = Math.round(lift.y);
  const middle = x + w / 2;
  const pulley = dx ? 55 : 65;
  const ink = '#271b32';
  if (dx) {
    const left = Math.min(origin.x, origin.x + dx);
    rect(left, pulley - 5, w + Math.abs(dx), 4, ink);
    rect(left, pulley - 4, w + Math.abs(dx), 1, '#d6a478');
  }
  for (const side of [-1, 1]) {
    const post = middle + side * (w / 2 - 4);
    const wheel = dx ? post : post + side * 10;
    rect(wheel - 1, pulley, 3, y - pulley + 4, ink);
    rect(wheel, pulley, 1, y - pulley + 2, '#e0995f');
    for (let i = y - 6; i > pulley; i -= 7) rect(wheel - 1, i, 3, 2, '#b67752');
    pixelCircle(p, wheel, pulley, 6, ink);
    pixelCircle(p, wheel, pulley, 5, '#efb568');
    pixelCircle(p, wheel, pulley, 3, '#80433e');
    rect(wheel - 1, pulley - 1, 3, 3, '#ffdf86');
    rect(Math.min(post, wheel) - 2, y + 1, Math.abs(post - wheel) + 4, 4, ink);
    rect(Math.min(post, wheel), y + 2, Math.abs(post - wheel) + 1, 2, '#e69551');
    rect(post - 2, y - 9, 5, 10, '#8a4045');
    pixelCircle(p, post, y - 10, 8, '#ffae4038');
    pixelCircle(p, post, y - 10, 3, '#ffaf47');
    pixelCircle(p, post, y - 10, 2, '#fff7b2');
  }
  rect(x - 1, y - 1, w + 2, 11, ink);
  rect(x, y, w, 2, '#fff1a0');
  rect(x + 1, y + 2, w - 2, 6, '#c36936');
  rect(x + 2, y + 3, w - 4, 4, '#853349');
  rect(x + 3, y + 8, w - 6, 1, '#ffc65c');
  for (const offset of [-18, -10, 10, 18]) rect(middle + offset - 1, y + 4, 2, 2, '#ffe489');
  pixelCircle(p, middle, y + 5, 7, ink);
  pixelCircle(p, middle, y + 5, 6, '#ffcd63');
  pixelCircle(p, middle, y + 5, 5, '#773244');
  for (let i = -3; i <= 3; i++) {
    const tip = (2 - Math.abs(i)) * lift.direction;
    if (dx) rect(middle + tip - 1, y + 5 + i, 2, 1, '#fff6a3');
    else rect(middle + i, y + 5 + tip, 1, 2, '#fff6a3');
  }
}

function toyTrain(p, train, time) {
  const { ctx, rect } = p;
  const { left, right, x, y, direction } = train;
  rect(left - 12, y - 2, right - left + 24, 3, '#342338');
  for (let i = left - 10; i <= right + 10; i += 7) rect(i, y - 2, 3, 4, '#b07859');
  rect(left - 12, y - 1, right - left + 24, 1, '#e4bb87');
  for (const end of [left - 12, right + 9]) rect(end, y - 5, 3, 4, '#ffb46f');
  ctx.save();
  ctx.translate(Math.round(x), y);
  ctx.scale(direction, 1);
  for (let i = 0; i < 3; i++) {
    const age = (time / 650 + i / 3) % 1;
    pixelCircle(p, 6 - age * 13, -18 - age * 12, 1 + Math.round(age * 2), '#fff5dc80');
  }
  rect(-12, -8, 24, 5, '#381e32');
  rect(-11, -7, 22, 2, '#fcaa60');
  rect(-10, -16, 10, 9, '#cb4243');
  rect(-8, -14, 5, 4, '#ffe1a1');
  rect(-12, -18, 13, 3, '#fb7970');
  rect(4, -16, 4, 6, '#272034');
  rect(3, -17, 6, 3, '#ffc973');
  rect(0, -12, 10, 5, '#2b998c');
  rect(0, -12, 10, 1, '#78e4bd');
  pixelCircle(p, 11, -9, 6, '#ffbf4938');
  rect(10, -11, 3, 4, '#fff6af');
  for (const wheel of [-7, 0, 7]) {
    pixelCircle(p, wheel, -3, 3, '#291d2f');
    pixelCircle(p, wheel, -3, 2, '#f2674d');
    rect(wheel + Math.sin(time / 65), -3 + Math.cos(time / 65), 1, 1, '#ffefac');
  }
  ctx.restore();
}

function dogScene(p, dog, time) {
  const { rect, shape } = p;
  const { x, y, alert } = dog;
  const awake = dog.listening || alert > 24;
  const rise = awake ? 5 : Math.round(Math.sin(time / 460));
  rect(x - 22, y - 4, 44, 4, '#a35c65');
  rect(x - 18, y - 6, 36, 3, '#c77d76');
  rect(x - 19, y - 3, 38, 1, '#efab8d');
  rect(x - 13, y - 14, 24, 10, '#583a38');
  rect(x - 11, y - 15, 20, 9, '#ad7051');
  rect(x - 8, y - 14, 12, 3, '#cf9768');
  rect(x + 9, y - 10, 7, 4, '#995841');
  rect(x + 13, y - (awake ? 16 : 11), 3, 7, '#be8258');
  rect(x - 11, y - 6, 9, 3, '#e7b585');
  rect(x + 4, y - 6, 8, 3, '#bd865f');
  rect(x - 15, y - 13 - rise, 11, 8, '#d79b69');
  rect(x - 17, y - 10 - rise, 8, 4, '#e7b887');
  rect(x - 18, y - 10 - rise, 3, 2, '#50363c');
  rect(x - 12, y - 12 - rise, 2, awake ? 2 : 1, '#4f3741');
  shape([[x - 8, y - 16 - rise], [x - 3, y - 15 - rise], [x - 4, y - 8 - rise], [x - 8, y - 9 - rise]], '#794a43');
  rect(x - 4, y - 11 - rise, 2, 5, '#a95050');
  if (dog.listening) {
    shape([[x - 9, y - 20], [x - 5, y - 28], [x - 3, y - 19]], '#e6a26d');
    rect(x - dog.radius, y, dog.radius * 2, 2, '#ff916f');
  }
  if (awake || dog.stirring) {
    const color = alert >= 75 ? '#fa927b' : '#f5c78b';
    rect(x - 11, y - 30, 22, 4, '#332739');
    rect(x - 10, y - 29, Math.ceil(20 * alert / 100), 2, color);
    caption(p, x, y - 36, alert >= 100 ? 'BARK!' : dog.listening ? 'FREEZE!' : '... ?');
  } else {
    p.ctx.font = 'bold 7px monospace';
    p.ctx.textAlign = 'left';
    p.ctx.fillStyle = '#d3b6ad';
    p.ctx.fillText('z', x - 19, y - 22 - rise);
    p.ctx.fillText('z', x - 25, y - 28 - rise);
  }
}

function drawBells(p, bells, time) {
  for (const { x, y, w, ringing } of bells) {
    const shift = ringing ? Math.round(2 * Math.sin(time / 43)) : 0;
    p.rect(x, y - 33, w, 1, '#b18c79');
    p.rect(x, y - 37, 1, 7, '#ba937b');
    p.rect(x + w - 1, y - 37, 1, 7, '#ba937b');
    for (let dx = 4; dx < w - 1; dx += 8) {
      p.rect(x + dx, y - 32, 1, 3, '#c9a589');
      p.rect(x + dx - 1 + shift, y - 29, 4, 4, '#e3b86e');
      p.rect(x + dx - 2 + shift, y - 25, 6, 1, '#ffe2a7');
      p.rect(x + dx + shift, y - 24, 2, 1, '#c48e5a');
    }
    if (ringing) caption(p, x + w / 2, y - 42, 'RING!');
  }
}

function watchLight(p, watch) {
  const { x, y, spot, width, alert } = watch;
  const beam = alert > 50 ? '#ff8e654a' : '#ffd68e3f';
  p.shape([[x - 4, y], [x + 4, y], [spot + width, GROUND], [spot - width, GROUND]], beam);
  p.shape([[x - 2, y], [x + 2, y], [spot + width * .56, GROUND], [spot - width * .56, GROUND]], '#ffdf9d17');
  p.rect(spot - width, GROUND, width * 2, 2, '#ffd59285');
  p.rect(x - 1, y - 12, 2, 5, '#ab836a');
  p.rect(x - 7, y - 8, 14, 9, '#4c3a46');
  p.rect(x - 5, y - 6, 10, 5, '#ffce87');
  p.rect(x - 3, y - 4, 6, 2, '#fff1b7');
  if (alert > 12) {
    p.rect(x - 16, y - 18, 32, 4, '#252134');
    p.rect(x - 15, y - 17, Math.ceil(30 * alert / 100), 2, alert >= 75 ? '#f58f7b' : '#f5c78b');
  }
}

function logCrates(p, cover) {
  for (const { x, y, w } of cover) {
    p.rect(x, y - 27, w, 27, '#543e43');
    p.rect(x + 2, y - 26, w - 4, 22, '#342a35');
    for (let dx = 4; dx < w - 5; dx += 7) {
      pixelCircle(p, x + dx, y - 21, 3, '#b98360');
      pixelCircle(p, x + dx + 2, y - 15, 3, '#9b6c57');
      pixelCircle(p, x + dx, y - 8, 3, '#b98360');
      for (const dy of [9, 22]) p.rect(x + dx, y - dy, 1, 2, '#765051');
    }
    p.rect(x, y - 27, w, 2, '#a97a63');
    p.rect(x, y - 4, w, 4, '#875949');
    p.rect(x + 3, y - 24, 2, 22, '#956453');
    p.rect(x + w - 5, y - 24, 2, 22, '#956453');
  }
}

export function santa(p, player, time, sneak, aiming = false) {
  const { rect } = p;
  const x = Math.round(player.x);
  const y = Math.round(player.y);
  const step = player.grounded && Math.abs(player.vx) > 8 ? Math.floor(time / 95) % 4 : 0;
  const bob = step % 2;
  const crouch = sneak ? 3 : 0;
  p.ctx.save();
  p.ctx.translate(x, y);
  p.ctx.scale(player.facing, 1);
  rect(-9, -1, 16, 2, '#191f3370');
  rect(-10, -15 + crouch, 8, 12 - crouch, '#50314b');
  rect(-12, -13 + crouch, 8, 8 - crouch, '#80505f');
  rect(-12, -12 + crouch, 3, 5 - crouch, '#b58072');
  rect(-6, -17 + bob + crouch, 13, 14 - crouch, '#ab3b52');
  rect(-5, -16 + bob + crouch, 10, 9 - crouch, '#d75861');
  if (aiming) {
    rect(4, -14 + crouch, 7, 4, '#f17e71');
    rect(9, -15, 3, 5 + crouch, '#fff0d9');
    rect(12, -16, 3, 4, '#b64153');
  } else {
    rect(4, -15 + crouch, 4, 6 - crouch, '#f17e71');
    rect(7, -11, 2, 3, '#ead0ba');
  }
  rect(-6, -8, 13, 3, '#3e2839');
  rect(1, -8, 3, 2, '#f2c373');
  rect(-5, -5, 11, 2, '#f0dac1');
  rect(-5 + (step === 1 ? 3 : 0), -3, 5, 3, '#292337');
  rect(2 - (step === 3 ? 4 : 0), -3, 5, 3, '#3b293b');
  rect(-5, -22 + bob + crouch, 11, 8, '#f2dfc8');
  rect(-1, -22 + bob + crouch, 8, 5, '#eeb38d');
  rect(5, -21 + bob + crouch, 1, 2, '#53364a');
  rect(1, -19 + bob + crouch, 7, 3, '#fff0d7');
  rect(-5, -25 + bob + crouch, 11, 3, '#fff1db');
  rect(-5, -28 + bob + crouch, 10, 3, '#c64a57');
  rect(-6, -30 + bob + crouch, 8, 2, '#e46668');
  rect(-9, -28 + bob + crouch, 4, 3, '#c14957');
  rect(-10, -27 + bob + crouch, 3, 3, '#fff0d9');
  p.ctx.restore();
}

// Reuse Santa's walk cycle, but give the rival an ice-blue silhouette.
const frostColors = {
  '#ab3b52': '#288ac6', '#d75861': '#4ed7fc', '#f17e71': '#9ceaff',
  '#c64a57': '#51cdff', '#e46668': '#b3f9ff', '#c14957': '#339ccd',
  '#50314b': '#247aab', '#80505f': '#429cce', '#b58072': '#a8f8ff',
  '#eeb38d': '#97d8ff', '#3e2839': '#245074', '#53364a': '#153555',
  '#292337': '#275787', '#3b293b': '#3085bf',
};

function drawGhost(p, { race, runTime, player }, reducedMotion) {
  const ticks = runTime * 100;
  if (!ticks || ticks > race.target + 45) return;
  const rival = ghostPose(race.ghost, ticks);
  const distance = Math.hypot(player.x - rival.x, player.y - rival.y);
  const { ctx, rect } = p;
  ctx.save();
  ctx.globalAlpha = Math.min(.82, distance / 30, (race.target + 45 - ticks) / 45);
  if (!reducedMotion) {
    for (let i = 1; i <= 9; i++) {
      const past = ghostPose(race.ghost, ticks - i * 4);
      const y = past.y - 12 + Math.sin(i * 7 + ticks / 12) * 7;
      const x = past.x - past.facing * 7;
      rect(x, y, i % 3 ? 2 : 3, 1, i < 5 ? '#b5fbff' : '#66dbffbd');
      if (i % 3 === 0) rect(x + 1, y - 1, 1, 3, '#b5fbff');
    }
  }
  const blue = (x, y, w, h, color) => rect(x, y, w, h, frostColors[color] ?? '#e1ffff');
  santa({ ctx, rect: blue }, rival, runTime * 1000, rival.sneak);
  rect(rival.x - 3, rival.y - 36, 7, 1, '#85efff');
  rect(rival.x - 2, rival.y - 35, 5, 1, '#85efff');
  rect(rival.x - 1, rival.y - 34, 3, 1, '#85efff');
  ctx.restore();
}

function snow(p, time, roof) {
  for (let i = 0; i < 61; i++) {
    const y = (i * 29 + time * (.006 + i % 4 * .002)) % HEIGHT;
    const x = (i * 53 + time * .005 + 6 * Math.sin(y / 15) + WIDTH) % WIDTH;
    const segment = roof.findIndex(([edge]) => edge > x);
    if (segment > 0) {
      const [left, top] = roof[segment - 1];
      const [right, bottom] = roof[segment];
      const eave = top + (bottom - top) * (x - left) / (right - left);
      if (y >= eave - 5) continue;
    }
    p.rect(x, y, i % 7 === 0 ? 2 : 1, 1, i % 3 === 0 ? '#c0cfdb' : '#899bb9');
  }
}

function caption(p, x, y, message, detail = '') {
  const { ctx, rect } = p;
  ctx.font = 'bold 7px monospace';
  const width = Math.ceil(Math.max(ctx.measureText(message).width, ctx.measureText(detail).width)) + 10;
  const height = detail ? 21 : 12;
  x = Math.min(WIDTH - width / 2 - 2, Math.max(width / 2 + 2, x));
  rect(x - width / 2, y - 10, width, height, '#282133');
  rect(x - width / 2, y - 10 + height, width, 1, '#d39578');
  ctx.fillStyle = '#fff2d6';
  ctx.textAlign = 'center';
  ctx.fillText(message, Math.round(x), y - 2);
  if (detail) {
    ctx.fillStyle = '#e0b976';
    ctx.fillText(detail, Math.round(x), y + 7);
  }
}

function tossMeter(p, aim, x, y) {
  const { rect, ctx } = p;
  const ink = '#1b1c30';
  const mint = '#83f6c4';
  const rim = aim.hit ? mint : '#ffc47e';
  const left = Math.round(x) - 50;
  const sweetSpot = Math.round(left + aim.goal * 100);
  const marker = Math.round(left + aim.power * 100);
  // The marker's centre and green band share the same scale as the release check.
  rect(left - 6, y - 15, 112, 28, ink);
  rect(left - 5, y - 16, 110, 28, rim);
  rect(left - 4, y - 15, 108, 26, '#282133');
  ctx.textAlign = 'center';
  ctx.font = 'bold 8px monospace';
  ctx.fillStyle = aim.hit ? mint : '#fff2d6';
  ctx.fillText(aim.hit ? 'RELEASE!' : 'RELEASE IN GREEN', left + 50, y - 5);
  rect(left, y, 100, 7, '#6e4954');
  for (let i = 2; i < 100; i += 5) rect(left + i, y + 2, 1, 3, '#a2716d');
  const radius = Math.round(aim.margin * 100);
  rect(sweetSpot - radius, y, 2 * radius, 7, mint);
  rect(sweetSpot - radius + 1, y + 1, 2 * radius - 2, 5, '#299779');
  rect(sweetSpot - 1, y, 2, 7, mint);
  rect(marker - 2, y - 2, 5, 11, ink);
  rect(marker - 1, y - 2, 3, 11, '#fff9dd');
  rect(marker - 3, y - 2, 7, 2, '#fff9dd');
}

// Keep feedback clear of the touch pads when the camera follows Santa.
function betweenControls(x, camera, touch) {
  const pad = touch ? Math.min(155, camera.width / 2) : 59;
  return Math.max(camera.scrollX + pad, Math.min(camera.scrollX + camera.width - pad, x));
}

function tossArt(p, state, time, touch, camera) {
  const { aim, toss } = state;
  const shot = aim || toss;
  const { rect } = p;
  const { bed, hit } = shot;
  const color = hit ? '#85ffd1' : '#ffbf70';
  const progress = aim ? 0 : toss.age / toss.travel;
  const parcel = arcPoint(shot, progress);

  // Frame the intended stocking even when a weak throw would fall well short.
  const x = bed.x + 1;
  const y = bed.y - 15;
  pixelCircle(p, x, y, 15, hit ? '#7dfdda33' : '#ffbc5226');
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      rect(x + dx * 11 - (dx > 0 ? 5 : 0), y + dy * 11, 7, 2, color);
      rect(x + dx * 11, y + dy * 11 - (dy > 0 ? 5 : 0), 2, 7, color);
    }
  }
  if (aim) {
    const center = (aim.x + x) / 2;
    const meterX = betweenControls(center, camera, touch);
    const above = Math.min(aim.y, bed.y - 21) - Math.round(aim.height) - 28;
    // On phones keep the gauge between the HUD and thumb pads, or below attic shots.
    const meterY = touch ? (above < 45 ? 179 : 55) : Math.max(18, above);
    tossMeter(p, aim, meterX, meterY);
    for (let i = 0; i < 16; i++) {
      const t = (i + time / 180 % 1) / 16;
      const dot = arcPoint(shot, t);
      rect(dot.x - 1, dot.y - 1, 4, 4, '#201a2d88');
      rect(dot.x, dot.y, 2, 2, i % 3 ? color : '#fff9d7');
    }
    if (!hit) {
      rect(aim.endX - 4, aim.endY, 9, 2, color);
      rect(aim.endX, aim.endY - 4, 1, 9, color);
    }
  } else {
    for (let i = 1; i <= 20 && i / 32 < progress; i++) {
      const dot = arcPoint(shot, progress - i / 32);
      const size = i < 7 ? 3 : i < 14 ? 2 : 1;
      rect(dot.x, dot.y, size, size, i % 2 ? color : '#fff3c0');
      if (i % 3 === 0) rect(dot.x, dot.y + (i % 2 ? -i : i) / 2, 1, 1, color);
    }
  }
  pixelCircle(p, parcel.x, parcel.y, 11, hit ? '#8fffc43a' : '#ffe07f3a');
  giftBox(p, parcel.x - 4, parcel.y + 4, gifts[bed.parcel]);
}

export function drawFrame(ctx, state, time, reducedMotion, touch, mixup, camera) {
  const { house, hazards, beds, ready, target, player, sneak, notice, cat } = state;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  const p = painter(ctx);
  const ambientTime = reducedMotion ? 0 : time;
  snow(p, ambientTime, fixtures[house.theme].roof);
  hearthFire(p, house, ambientTime);
  lightHouse(p, state.lights, beds, ambientTime, reducedMotion, ready && house.table);
  for (const lift of state.lifts) drawLift(p, lift);
  if (state.race) drawGhost(p, state, reducedMotion);
  // Keep hazards in front of a following cat, especially on the train tracks.
  const waiting = cat.trust < 1;
  if (!waiting) drawCat(p, cat, ambientTime);
  if (hazards.watch) watchLight(p, hazards.watch);
  if (hazards.train) {
    const train = hazards.train;
    toyTrain(p, train, ambientTime);
    if (player.y === train.y && Math.abs(player.x - train.x) < (state.aim ? 40 : 80)) {
      caption(p, train.x, train.y - 34, 'JUMP!');
    }
  }
  if (hazards.dog) dogScene(p, hazards.dog, ambientTime);
  drawBells(p, hazards.bells, ambientTime);
  refreshments(p, house);
  for (const bed of beds) {
    stocking(p, bed, ambientTime, target === bed);
    p.ctx.font = 'bold 7px monospace';
    p.ctx.textAlign = 'left';
    p.ctx.fillStyle = '#b4a6bb';
    const headX = bed.x + bed.direction * 44;
    const rise = Math.round(2 * Math.sin(ambientTime / 460 + bed.x));
    if (state.noise > 50) {
      p.ctx.fillStyle = state.noise > 75 ? '#ff947b' : '#ffda92';
      p.ctx.fillText(state.noise > 75 ? '!!' : '?', headX, bed.y - 30);
    } else {
      p.ctx.fillText('z', headX, bed.y - 26 + rise);
      p.ctx.fillText('z', headX + 6, bed.y - 32 + rise);
    }
  }
  santa(p, player, time, sneak, !!state.aim);
  if (waiting) drawCat(p, cat, ambientTime);
  if (!state.aim && !state.toss) {
    const age = waiting ? 0 : time / 1000 - cat.joinedAt;
    catMarker(p, cat, ambientTime, reducedMotion ? 0 : age, touch);
  }
  if (hazards.watch) logCrates(p, hazards.watch.cover);
  const prompt = touch ? 'USE' : 'E';
  if (state.aim || state.toss) {
    tossArt(p, state, ambientTime, touch, camera);
  } else if (notice?.wrong) {
    caption(p, notice.x, notice.y, touch ? 'SWAP FIRST!' : 'Q  SWAP FIRST!');
  } else if (target === 'treat') {
    caption(p, house.table.x, house.table.y - 46, prompt + '  TAKE TREAT');
  } else if (target && mixup) {
    caption(p, target.x, target.y - 49, touch ? 'SWAP / USE' : 'Q  SWAP / E  DELIVER');
  } else if (target) {
    caption(p, target.x, target.y - 49, prompt + '  DELIVER');
  } else if (notice) {
    const x = touch && notice.friend ? betweenControls(notice.x, camera, touch) : notice.x;
    const y = state.race && Math.abs(x - player.x) < 55 ? Math.min(notice.y, player.y - 49) : notice.y;
    caption(p, x, Math.max(46, y), notice.text, notice.detail);
  } else if (state.ranged) {
    caption(p, state.ranged.x, state.ranged.y - 49, 'HOLD ' + prompt + ' TO TOSS',
      mixup && state.ranged.gift !== state.ranged.parcel ? (touch ? 'SWAP GIFT' : 'Q  SWAP GIFT') : '');
  }
}

export function drawTitle(ctx, house) {
  const lights = drawHouse(ctx, house);
  const p = painter(ctx);
  snow(p, 0, fixtures[house.theme].roof);
  hearthFire(p, house, 0);
  lightHouse(p, lights, house.beds.map(b => ({ ...b, delivered: true, deliveredAt: 0 })), 0, true);
  toyTrain(p, { left: 308, right: 391, x: 365, y: GROUND, direction: 1 }, 150);
  dogScene(p, { x: 483, y: GROUND, radius: 72, alert: 0 }, 0);
  refreshments(p, house);
  for (const bed of house.beds) stocking(p, bed, 0, false);
  const loftBed = house.beds.at(-1);
  drawCat(p, { ...house.cat, x: loftBed.x + 64, y: loftBed.y, grounded: true, facing: -1 }, 0);
  santa(p, { x: loftBed.x - 29, y: loftBed.y, facing: 1 }, 0, true);
}

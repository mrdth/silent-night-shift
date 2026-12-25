import { gifts, GROUND, HEIGHT, WIDTH } from './route.js';

const pine = ['#141d32', '#212f47', '#2c425b', '#506980'];
const blankets = ['#a34b56', '#3c816e', '#636eae'];
const bedTrim = ['#d57b76', '#8db59b', '#a2a5d2'];

function painter(ctx) {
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

function randomSource(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pixelCircle(p, x, y, radius, color) {
  for (let dy = -radius; dy <= radius; dy++) {
    const width = Math.round(Math.sqrt(radius ** 2 - dy ** 2));
    p.rect(x - width, y + dy, width * 2 + 1, 1, color);
  }
}

function tree(p, x, base, height, dark, light, snow = null) {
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

function winter(p, random) {
  const { rect, shape } = p;
  const sky = ['#171d36', '#1b2744', '#233452', '#2d405a', '#384b65'];
  for (let i = 0; i < sky.length; i++) rect(0, i * 46, WIDTH, 50, sky[i]);
  for (let i = 0; i < 155; i++) {
    const x = random() * WIDTH;
    const y = random() * 185;
    rect(x, y, 1, 1, random() > .75 ? '#8e9fb6' : '#485873');
  }
  pixelCircle(p, 59, 51, 24, '#26334c');
  pixelCircle(p, 59, 51, 20, '#38445a');
  pixelCircle(p, 59, 51, 15, '#e8d8b4');
  pixelCircle(p, 63, 49, 13, '#f9ecc8');
  rect(51, 46, 4, 2, '#d2c0a6');
  rect(57, 57, 3, 2, '#d2c0a6');
  rect(65, 42, 3, 1, '#e3ceab');
  shape([[0, 163], [32, 129], [62, 144], [95, 131], [164, 192],
    [267, 170], [576, 156], [576, 228], [0, 228]], '#344862');
  shape([[0, 180], [49, 158], [96, 170], [232, 160], [310, 208],
    [576, 187], [576, 228], [0, 228]], '#283d57');
  for (let i = 0; i < 24; i++) {
    tree(p, i * 27 - 9, 219, 35 + random() * 58, pine[1], pine[2]);
  }
  tree(p, 12, 222, 101, pine[0], '#273b53', '#536e83');
  tree(p, 87, 225, 70, '#22364e', '#314c66', '#607891');
  tree(p, 572, 223, 108, '#182941', '#344a66', '#55738a');
  shape([[0, 214], [25, 215], [36, 211], [66, 212], [91, 216],
    [126, 216], [164, 221], [576, 217], [576, 236], [0, 236]], '#849bb4');
  shape([[0, 215], [37, 213], [65, 213], [86, 216], [107, 216],
    [126, 220], [16, 223], [0, 222]], '#bdc9d1');
  rect(0, 230, WIDTH, 6, '#5b7290');
  for (let i = 0; i < 64; i++) {
    rect(random() * WIDTH, 218 + random() * 17, 1 + Math.floor(random() * 4), 1, '#8298af');
  }
}

function windowScene(p, x, y, w, h, curtains = true) {
  const { rect } = p;
  rect(x - 4, y - 4, w + 8, h + 8, '#251e32');
  rect(x - 2, y - 2, w + 4, h + 4, '#9b695d');
  rect(x, y, w, h, '#334c6c');
  rect(x, y + h - 8, w, 8, '#566d88');
  rect(x + w - 10, y + 6, 2, 2, '#f4d59a');
  rect(x + w - 12, y + 8, 6, 1, '#daceb1');
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.rect(x, y, w, h);
  p.ctx.clip();
  tree(p, x + 3, y + h, h - 8, '#253e59', '#3b5972', '#728da2');
  tree(p, x + w - 6, y + h + 1, h - 14, '#253e59', '#3b5972', '#728da2');
  p.ctx.restore();
  rect(x + Math.floor(w / 2) - 1, y, 2, h, '#af7b69');
  rect(x, y + Math.floor(h / 2), w, 2, '#af7b69');
  rect(x - 4, y + h + 2, w + 8, 2, '#bd8a75');
  if (curtains) {
    for (const side of [x - 2, x + w - 6]) {
      rect(side, y - 1, 8, h - 5, '#773c51');
      rect(side + 2, y, 2, h - 7, '#ab5d62');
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
  for (let i = 27; i >= 7; i -= 5) pixelCircle(p, x, y + 3, i, '#ffab5b0c');
  rect(x - 1, y - 14, 2, 24, '#a07462');
  shape([[x - 5, y - 7], [x + 5, y - 7], [x + 10, y + 3], [x - 10, y + 3]], '#a96857');
  rect(x - 6, y - 4, 12, 6, warm);
  rect(x - 8, y + 2, 16, 2, '#ffe0a1');
  rect(x - 2, y + 4, 4, 2, '#e89e61');
}

function giftBox(p, x, y, gift, size = 8) {
  const { rect } = p;
  rect(x - 1, y - size + 1, size + 2, size, '#211a2b');
  rect(x, y - size, size, size, gift.color);
  rect(x, y - size, size, 1, '#f9e3c56b');
  rect(x + 3, y - size, 2, size, gift.ribbon);
  rect(x + 1, y - size - 2, 2, 2, gift.ribbon);
  rect(x + 5, y - size - 2, 2, 2, gift.ribbon);
}

function christmasTree(p, x, y) {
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
    rect(x + dx, y + dy, 2, 2, ['#ffe2a0', '#e5837d', '#b2d5bc'][i % 3]);
  });
  giftBox(p, x - 24, y, gifts[0], 10);
  giftBox(p, x - 11, y, gifts[1], 8);
  giftBox(p, x + 12, y, gifts[2], 12);
}

function fireplace(p, x, y, warm) {
  const { rect } = p;
  for (let i = 39; i > 8; i -= 4) pixelCircle(p, x, y - 22, i, '#ff9a4713');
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
  rect(x - 9, y - 4, 18, 2, '#a75347');
  rect(x - 4, y - 11, 9, 7, '#c25f49');
  rect(x - 2, y - 15, 3, 9, '#e88951');
  rect(x + 2, y - 10, 3, 7, warm);
  rect(x - 2, y - 8, 5, 4, '#ffdf91');
  rect(x - 23, y - 2, 46, 3, '#b77a66');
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
    divider: 127, posts: [115, 350, 549],
    windows: [[137, 64, 40, 39], [257, 61, 37, 38, false], [439, 48, 39, 35], [361, 150, 34, 30]],
    lamps: [[216, 81], [410, 64]], wreath: [328, 80], hearth: 432, tree: 137,
  },
  holly: {
    divider: 149, posts: [115, 253, 403, 549],
    windows: [[149, 111, 44, 53], [278, 162, 65, 31], [440, 98, 57, 55]],
    lamps: [[260, 89], [388, 90]], wreath: [314, 83], hearth: 397, tree: 254,
  },
  inn: {
    divider: 122, posts: [115, 294, 349, 549],
    windows: [[205, 48, 40, 32], [309, 43, 28, 58, false], [468, 47, 50, 36], [230, 146, 36, 42], [473, 150, 35, 35]],
    lamps: [[169, 85], [370, 144]], wreath: [434, 67], hearth: 407, tree: 192,
  },
  lodge: {
    divider: 124, posts: [115, 210, 428, 549],
    windows: [[161, 57, 37, 34, false], [336, 52, 49, 39], [506, 86, 28, 54, false]],
    lamps: [[258, 64], [466, 114]], wreath: [401, 73], hearth: 213, tree: 132,
  },
  attic: {
    divider: 152, posts: [115, 201, 382, 549],
    windows: [[146, 53, 44, 58, false], [231, 64, 36, 40], [360, 57, 51, 34, false], [477, 36, 37, 28, false], [338, 166, 27, 29]],
    lamps: [[293, 100], [504, 147]], wreath: [320, 67], hearth: 494, tree: 235,
  },
};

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

function interior(p, house, random) {
  const { rect, shape } = p;
  const { divider, posts, windows, lamps, wreath: holly, hearth, tree: treeX } = fixtures[house.theme];
  const roof = [[108, 48], [144, 24], [500, 24], [554, 44]];
  shape([...roof, [554, GROUND], [110, GROUND]], house.walls[0]);
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.moveTo(...roof[0]);
  for (const point of [...roof.slice(1), [554, GROUND], [110, GROUND]]) p.ctx.lineTo(...point);
  p.ctx.closePath();
  p.ctx.clip();
  rect(111, divider, 443, GROUND - divider, house.walls[1]);
  for (let x = 116; x < 553; x += 14) {
    rect(x, 24, 1, 197, '#f5b8970d');
    for (let y = 53; y < GROUND; y += 19) {
      rect(x + 6, y + x % 5, 1, 1, '#edc6a02b');
    }
  }
  rect(111, GROUND - 29, 443, 29, '#e79a7511');
  for (let x = 115; x < 554; x += 9) rect(x, GROUND - 28, 1, 28, '#c68e781b');
  rect(113, GROUND - 30, 440, 2, '#aa76695e');
  rect(113, GROUND - 4, 440, 2, '#98695a8f');
  for (const loft of house.layout.filter(({ style }) => style === 'loft')) {
    rect(loft.x, loft.y - 22, loft.w, 22, '#efbc9217');
    rect(loft.x, loft.y - 22, loft.w, 2, '#bb8f735a');
  }
  for (const x of posts) {
    rect(x, 26, 4, 196, '#251f32');
    rect(x, 26, 1, 194, '#9a685e');
  }
  p.ctx.restore();
  shape([[102, 48], [140, 20], [500, 20], [558, 42], [558, 48],
    [499, 28], [145, 28], [109, 53]], '#654754');
  shape([[102, 46], [138, 18], [500, 18], [558, 40], [558, 43],
    [500, 23], [140, 23], [104, 49]], '#bac4c8');
  rect(139, 18, 360, 2, '#e6ded1');
  for (let x = 150; x < 504; x += 11) {
    rect(x, 24, 5, 2, '#a26b60');
    if (random() > .7) rect(x, 23, 3, 3, '#d8d4c9');
  }
  rect(449, 2, 15, 18, '#5f4251');
  rect(451, 5, 10, 3, '#976567');
  rect(450, 11, 7, 3, '#85535c');
  rect(447, 1, 19, 3, '#b9b2b4');

  // The doorway, windows, and furniture sit behind the playable surfaces.
  rect(108, GROUND - 45, 19, 45, '#251f31');
  rect(111, GROUND - 42, 13, 42, '#26374d');
  rect(113, GROUND - 15, 9, 13, '#415672');
  rect(108, GROUND - 45, 20, 2, '#af7e69');
  for (const window of windows) windowScene(p, ...window);
  for (const [x, y] of lamps) lamp(p, x, y, house.warm);
  wreath(p, ...holly);
  fireplace(p, hearth, GROUND, house.warm);
  christmasTree(p, treeX, GROUND);
  stairs(p, house.layout.filter(({ style }) => style === 'stair'));
  for (const platform of house.layout) {
    if (platform.style !== 'stair') shelf(p, platform, GROUND, random);
  }
  rect(112, GROUND, 443, 10, '#653f48');
  rect(112, GROUND, 443, 2, '#c48c71');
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

export function drawHouse(ctx, house) {
  const p = painter(ctx);
  const random = randomSource(house.seed);
  winter(p, random);
  interior(p, house, random);
  lantern(p);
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
    if (bed.sparkleAt === undefined) return;
    const age = (time - bed.sparkleAt) / 560;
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

function refreshments(p, house, ready, time) {
  const { rect } = p;
  const { x, y: floor } = house.table;
  const y = floor - 12;
  rect(x - 13, y, 26, 3, '#ba8066');
  rect(x - 12, y + 3, 24, 2, '#80514e');
  rect(x - 10, y + 5, 3, 7, '#84605c');
  rect(x + 8, y + 5, 3, 7, '#84605c');
  rect(x - 8, y - 2, 12, 2, '#a6a8ae');
  if (ready) {
    const radius = 10 + Math.round(2 * Math.sin(time / 320));
    pixelCircle(p, x, y - 7, radius, '#ffdd7f2b');
  }
  if (house.effect === 'milk' || house.effect === 'cocoa') {
    rect(x - 6, y - 4, 6, 2, '#c58253');
    rect(x - 5, y - 5, 2, 1, '#e4ab63');
    rect(x + 4, y - 7, 5, 7, house.effect === 'milk' ? '#f5e0bc' : '#a56069');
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

function santa(p, player, time, sneak) {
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
  rect(4, -15 + crouch, 4, 6 - crouch, '#f17e71');
  rect(7, -11, 2, 3, '#ead0ba');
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

function snow(p, time) {
  for (let i = 0; i < 43; i++) {
    const y = (i * 29 + time * (.006 + i % 4 * .002)) % HEIGHT;
    const x = (i * 53 + time * .005 + 6 * Math.sin(y / 15)) % WIDTH;
    if (x > 110 && x < 552 && y > 19) continue;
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

export function drawFrame(ctx, state, time, reducedMotion, touch, mixup) {
  const { house, hazards, beds, ready, target, player, sneak, notice } = state;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  const p = painter(ctx);
  const ambientTime = reducedMotion ? 0 : time;
  snow(p, ambientTime);
  if (hazards.watch) watchLight(p, hazards.watch);
  if (hazards.train) {
    const train = hazards.train;
    toyTrain(p, train, ambientTime);
    if (player.y === train.y && Math.abs(player.x - train.x) < 80) {
      caption(p, train.x, train.y - 34, 'JUMP!');
    }
  }
  if (hazards.dog) dogScene(p, hazards.dog, ambientTime);
  drawBells(p, hazards.bells, ambientTime);
  refreshments(p, house, ready, ambientTime);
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
  santa(p, player, time, sneak);
  if (hazards.watch) logCrates(p, hazards.watch.cover);
  const prompt = touch ? 'USE' : 'E';
  if (target === 'treat') {
    caption(p, house.table.x, house.table.y - 39, prompt + '  TAKE TREAT');
  } else if (target && mixup) {
    caption(p, target.x, target.y - 49, touch ? 'SWAP / USE' : 'Q  SWAP / E  DELIVER');
  } else if (target) {
    caption(p, target.x, target.y - 49, prompt + '  DELIVER');
  } else if (notice) {
    caption(p, notice.x, Math.max(46, notice.y), notice.text, notice.detail);
  }
}

export function drawTitle(ctx, house) {
  drawHouse(ctx, house);
  const p = painter(ctx);
  snow(p, 0);
  toyTrain(p, { left: 308, right: 391, x: 365, y: GROUND, direction: 1 }, 150);
  dogScene(p, { x: 483, y: GROUND, radius: 72, alert: 0 }, 0);
  refreshments(p, house, false, 0);
  for (const bed of house.beds) stocking(p, bed, 0, false);
  const loftBed = house.beds.at(-1);
  santa(p, { x: loftBed.x - 29, y: loftBed.y, facing: 1 }, 0, true);
}

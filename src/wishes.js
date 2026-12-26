import { sprite } from './sprites.js';

const ink = '#241b34';
const palette = {
  k: ink, w: '#fffae3', c: '#ffdea2', s: '#ce8361', b: '#874144', o: '#db793b',
  h: '#ffb954', r: '#d43250', p: '#ff7475', g: '#107077', m: '#44cea2',
  v: '#4c4494', l: '#8189ed', y: '#ffe36e',
};

// Same order as the parcels in route.js.
const toys = [
  sprite(palette, [
    '..kkk.....kkk..',
    '.khhhkkkkkhhhk.',
    '.khbohhhhhobhk.',
    '..kohhhhhhhok..',
    '...khkhhhkhk...',
    '...koockccok...',
    '....kocccok....',
    '...kprrrrrpk...',
    '..khhkyyykhhk..',
    '..koohcychook..',
    '...kkhccchkk...',
    '..khhkoookhhk..',
    '..kookkkkkook..',
    '...kk.....kk...',
  ]),
  sprite(palette, [
    '...........ww..',
    '..........wc...',
    '.kkkkkkk.......',
    'kppprrrrk.kkkk.',
    '.kmmmmgk..kyyk.',
    '.kgwwkgk...kk..',
    '.kgwckgkkkkggk.',
    '.kmmmgmmmgmggk.',
    '.kggggggggggykk',
    'krrrrrrrrrrrrrk',
    '.kkkkkkkkkkkkk.',
    '..khhk...khhk..',
    '..kook...kook..',
    '...kk.....kk...',
  ]),
  sprite(palette, [
    '...............',
    '..kkkk...kkkk..',
    '.kwwwwkkkwwwwk.',
    'kkwwwwwcwwwwwkk',
    'klwssswcwssswlk',
    'klwwwwwcwwwwwlk',
    'klwsswwcwwsswlk',
    'klwwwwwcwwwwwlk',
    'klwccwwcwwccwlk',
    'klcwwccccwwcclk',
    'kvkkkkcrckkkkvk',
    '.kvvvvkrkvvvvk.',
    '..kkkkkrkkkkk..',
    '.......k.......',
  ]),
];
const heart = sprite(palette, [
  '..kkk...kkk..',
  '.kpppk.kpppk.',
  'kpwwppkpppprk',
  'kpwppppppprrk',
  'kpppppppprrrk',
  '.kpppppprrrk.',
  '..kpppprrrk..',
  '...kpprrrk...',
  '....kprrk....',
  '.....krk.....',
  '......k......',
]);

export function toy(p, x, y, gift) {
  toys[gift](p, x - 7, y - 7);
}

const quilts = [
  ['#872949', '#c84558', '#ff9190'],
  ['#1a545c', '#238479', '#86deab'],
  ['#47387c', '#6466b4', '#afbbff'],
];
const portraits = [
  ['#532c38', '#934537', '#ffbd85', '#f27c63'],
  ['#883948', '#d15f39', '#ffd8a1', '#fa9077'],
  ['#2b1c34', '#593042', '#b5684b', '#e08764'],
  ['#a65637', '#feb74f', '#ffcf96', '#f3886b'],
  ['#2c2038', '#513347', '#e99361', '#d26356'],
];

function sleeper({ rect }, portrait, gift, breath, stirring, awake) {
  const [dark, hair, skin, blush] = portrait;
  const [shadow, sheet, trim] = quilts[gift];
  // Headboard and pillow
  rect(49, -24, 6, 24, ink);
  rect(50, -23, 4, 22, '#b26c52');
  rect(49, -24, 6, 3, '#f5ad5e');
  rect(50, -25, 4, 2, '#ffe0a1');
  rect(5, -14, 46, 6, '#ffd6ac');
  rect(30, -17, 20, 6, '#c48276');
  rect(32, -18, 17, 5, '#fff1cf');

  const head = -26 - breath - (awake ? 4 : stirring ? 2 : 0);
  rect(34, head + 2, 15, 11, dark);
  rect(36, head, 11, 13, dark);
  rect(36, head + 1, 10, 5, hair);
  rect(35, head + 4, 11, 8, skin);
  rect(34, head + 3, 4, 3, dark);
  rect(36, head + 2, 7, 2, hair);
  rect(42, head + 3, 4, 3, dark);
  rect(46, head + 7, 2, 3, skin);
  rect(43, head + 9, 2, 2, blush);
  if (awake) {
    rect(40, head + 6, 4, 4, '#fff5d1');
    rect(40, head + 6, 2, 4, ink);
  } else {
    rect(39, head + 8, 4, 1, ink);
    rect(42, head + 7, 1, 1, ink);
    if (stirring) rect(40, head + 5, 3, 1, dark);
  }

  // Breathe under a quilt with a stitched snowflake border.
  rect(6, -15, 31, 10, shadow);
  rect(8, -17, 26, 10, sheet);
  rect(17, -18 - breath, 18, 9, sheet);
  rect(19, -19 - breath, 13, 1, trim);
  rect(31, -18 - breath, 5, 11 + breath, trim);
  rect(32, -18 - breath, 3, 10 + breath, '#ffe8c4');
  rect(33, -16 - breath, 5, 3, skin);
  for (let x = 12; x <= 28; x += 8) {
    rect(x - 2, -12, 5, 1, trim);
    rect(x, -14, 1, 5, trim);
    rect(x, -12, 1, 1, '#fffbd3');
  }
  rect(4, -7, 48, 5, ink);
  rect(5, -7, 48, 3, '#a3594a');
  rect(5, -7, 47, 1, '#f0ae76');
  rect(4, -20, 5, 20, ink);
  rect(5, -19, 3, 18, '#bf7056');
  rect(4, -21, 5, 3, '#ffcc80');
}

function glint({ rect }, x, y, size) {
  rect(x - size, y, 2 * size + 1, 1, '#ffd052');
  rect(x, y - size, 1, 2 * size + 1, '#fff7bf');
}

function dream(p, x, y, bed, age) {
  const { rect } = p;
  const filled = bed.delivered;
  const right = bed.gift === bed.parcel;
  const rim = !filled ? '#a6bce4' : right ? '#ffb24f' : '#ff8270';
  for (const [inset, color] of [[0, ink], [1, rim], [3, '#fff8df']]) {
    rect(x - 16 + inset, y - 6 + inset, 33 - inset * 2, 13 - inset * 2, color);
    rect(x - 13 + inset, y - 10 + inset, 27 - inset * 2, 21 - inset * 2, color);
    rect(x - 8 + inset, y - 12 + inset, 17 - inset * 2, 25 - inset * 2, color);
  }
  rect(x - 6, y - 11, 12, 1, '#fffffc');
  rect(x - 5, y + 13, 5, 4, ink);
  rect(x - 4, y + 13, 3, 3, '#fff8df');
  rect(x, y + 18, 2, 2, '#fff8df');
  if (!filled || age < 300) toy(p, x, y, bed.gift);
  else if (right) heart(p, x - 6, y - 5);
  else {
    for (let i = -4; i <= 4; i++) {
      rect(x + i - 1, y + i - 1, 3, 3, '#bb274a');
      rect(x + i - 1, y - i - 1, 3, 3, '#bb274a');
    }
  }
}

function wishTrail(p, bed, age, x, y) {
  if (age < 460) {
    for (let i = 0; i < 10; i++) {
      const t = (age - i * 16) / 300;
      if (t < 0 || t > 1) continue;
      glint(p, bed.x + (x - bed.x) * t, bed.y - 21 + (y - bed.y + 21) * t - 12 * Math.sin(Math.PI * t), i ? 1 : 3);
    }
  }
  if (age < 300 || age > 1000) return;
  const t = (age - 300) / 700;
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    const radius = 17 + t * (i % 2 ? 16 : 10);
    glint(p, x + radius * Math.cos(angle), y + radius * Math.sin(angle) * .85, Math.round((1 - t) * (i % 2 ? 3 : 1)));
  }
}

export function drawSleeper(p, bed, house, noise = 0, time = 0, reduced = false) {
  const { x, y, direction, gift, delivered } = bed;
  const phase = reduced ? 0 : time / 530 + x;
  const age = delivered ? time - bed.deliveredAt : 0;
  const stirring = noise > 50;
  const awake = noise > 75;
  const portrait = portraits[(house.seed + x + gift) % portraits.length];
  p.ctx.save();
  p.ctx.translate(x, y);
  p.ctx.scale(direction, 1);
  sleeper(p, portrait, gift, Math.round(Math.sin(phase) * .65), stirring, awake);
  p.ctx.restore();

  const cx = x + direction * 42;
  // A waiting cat's heart and the bells share the space above the palace beds.
  const crowded = house.theme === 'palace' && y === 113;
  const cy = y - (crowded ? 60 : 50) + Math.round(Math.sin(phase) * 1.5);
  if (stirring) {
    const { ctx } = p;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.fillText(awake ? '!!' : '?', cx + 1, y - 35);
    ctx.fillStyle = awake ? '#ff9078' : '#ffda92';
    ctx.fillText(awake ? '!!' : '?', cx, y - 36);
  }
  const top = stirring ? Math.min(cy, y - 65) : cy;
  if (!delivered || age < 1450) {
    dream(p, cx, top, bed, reduced ? Infinity : age);
    if (!reduced && delivered && gift === bed.parcel) wishTrail(p, bed, age, cx, top);
  } else if (!stirring) {
    p.ctx.fillStyle = '#d5c9dd';
    p.ctx.font = 'bold 8px monospace';
    p.ctx.textAlign = 'center';
    p.ctx.fillText('z', cx, cy + 16);
    p.ctx.fillText('Z', cx + 6, cy + 10);
  }
  if (!delivered || (!reduced && age < 300)) return;
  // Let a fulfilled wish tumble out of the bubble onto the quilt.
  const t = reduced || gift !== bed.parcel ? 1 : Math.min(1, (age - 300) / 440);
  const drop = (y - 25 - top) * t * t;
  toy(p, cx - direction * Math.round(22 * Math.sin(t * Math.PI / 2)), top + drop, bed.parcel);
}

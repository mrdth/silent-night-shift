import { giftBox, painter, pixelCircle, randomSource, santa, tree } from './art.js';
import { gifts, HEIGHT, WIDTH } from './route.js';

function glint({ rect }, x, y, r, color) {
  rect(x - r, y, r * 2 + 1, 1, color);
  rect(x, y - r, 1, r * 2 + 1, color);
}

function aurora(p, index) {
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

// Paint the sky once, then scroll two seamless strips under the flight path.
export function drawSky(ctx, index) {
  const p = painter(ctx);
  const random = randomSource(107 + index);
  const sky = ctx.createLinearGradient(0, 0, 0, 199);
  sky.addColorStop(0, '#0a1435');
  sky.addColorStop(.52, '#294278');
  sky.addColorStop(.84, ['#a8799d', '#ac85ab', '#647ac2', '#5a9aba'][index]);
  sky.addColorStop(1, '#ffa889');
  p.rect(0, 0, WIDTH, HEIGHT, sky);
  aurora(p, index);
  for (let i = 0; i < 350; i++) {
    const x = random() * WIDTH, y = random() * 160;
    if (i % 20 === 0) glint(p, x, y, i % 40 ? 1 : 2, '#dfedff');
    else p.rect(x, y, 1, 1, i % 3 ? '#cde9ffa1' : '#fbecda');
  }
  const mx = 445 - index * 56, my = 59;
  for (let r = 66; r > 27; r -= 4) pixelCircle(p, mx, my, r, '#ffe5bb0d');
  pixelCircle(p, mx, my, 27, '#f4cfa7');
  pixelCircle(p, mx - 1, my - 1, 26, '#fff2cf');
  for (const [x, y, r] of [[-14, -10, 6], [-5, -14, 2], [9, 12, 5], [2, 6, 2], [15, -7, 3]]) {
    pixelCircle(p, mx + x, my + y, r, '#edc7a273');
    p.rect(mx + x - 1, my + y + r, r, 1, '#fff9e2');
  }
  for (let i = 0; i < 28; i++) {
    const x = random() * WIDTH, y = 83 + random() * 76;
    p.rect(x, y, 17 + random() * 47, 2, '#ecd3f122');
    p.rect(x + 9, y - 2, 19, 2, '#ecd3f11c');
  }

  return [mountains, village].map((draw) => {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    draw(painter(canvas.getContext('2d')), random);
    return canvas;
  });
}

function mountains(p, random) {
  const { shape, rect } = p;
  rect(0, 174, WIDTH, 62, '#344669');
  for (let x = 0; x <= WIDTH; x += 48) {
    const y = x % WIDTH ? 108 + Math.floor(random() * 42) : 139;
    shape([[x - 78, 181], [x, y], [x + 82, 181]], '#414e80');
    shape([[x - 78, 181], [x, y], [x - 10, y + 26], [x - 5, y + 24], [x - 25, 181]], '#6373a0');
    shape([[x - 32, y + (181 - y) * .41], [x, y], [x + 26, y + (181 - y) * .32],
      [x + 8, y + 13], [x + 10, y + 19], [x, y + 10], [x - 11, y + 23],
      [x - 12, y + 17]], '#b6bed6');
    shape([[x - 24, y + (181 - y) * .31], [x, y], [x - 3, y + 9]], '#ffdeca');
  }
  for (let x = 0; x < WIDTH; x += 5) {
    const y = 173 + Math.sin(x * Math.PI / 96) * 7;
    tree(p, x, y + 19, 19 + random() * 11, '#293e68', '#344c74');
    rect(x, y + 14, 5, 43, '#293e68');
    if (random() > .37) rect(x, y + 17, 2, 2, '#f4bd91');
  }
}

function cottage(p, x, base, w, height, tower) {
  const { rect, shape } = p;
  const y = base - height;
  const peak = tower ? 32 : Math.floor(w * .41);
  const mid = x + w / 2;
  rect(x, y, w, height, '#342e4c');
  rect(x, y, w / 2, height, '#483b5d');
  if (tower) {
    rect(mid, y - peak - 7, 1, 9, '#192142');
    glint(p, mid, y - peak - 7, 2, '#ffe2a7');
  } else {
    rect(x + 4, y - peak, 5, peak, '#453753');
    rect(x + 3, y - peak, 7, 2, '#aabdd9');
  }
  shape([[x - 3, y], [mid, y - peak], [x + w + 3, y]], '#273055');
  shape([[x - 4, y], [mid, y - peak - 2], [x + w + 4, y], [x + w, y + 1],
    [mid, y - peak + 4], [x, y + 2]], '#c5d2ec');
  for (let row = y + 5; row < base - 5; row += 12) {
    for (let col = x + 4; col < x + w - 4; col += 9) {
      rect(col - 1, row - 1, 6, 8, '#262440');
      rect(col, row, 4, 6, '#ef915b');
      rect(col, row, 4, 4, '#ffdb8a');
      rect(col, row + 2, 4, 1, '#925466');
      rect(col - 3, row - 3, 10, 12, '#ff99521d');
    }
  }
  if (tower) {
    pixelCircle(p, mid, y + 8, 9, '#202443');
    pixelCircle(p, mid, y + 8, 7, '#ffcf7f');
    rect(mid, y + 3, 1, 6, '#654056');
    rect(mid - 4, y + 8, 5, 1, '#654056');
  }
}

function village(p, random) {
  for (let x = 2; x < WIDTH; x += 34) {
    cottage(p, x, 222, 30, 15 + Math.floor(random() * 16), false);
  }
  p.rect(0, 217, WIDTH, 19, '#869ac6');
  cottage(p, 303, 222, 22, 46, true);
  for (let x = 9; x < WIDTH; x += 29) {
    tree(p, x, 231, 26 + random() * 34, '#142844', '#234566', '#8faaca');
  }
  for (const x of [46, 114, 228, 358, 393, 502]) cottage(p, x, 236, 34, 24 + Math.floor(random() * 10), false);
  p.rect(0, 232, WIDTH, 4, '#475e86');
  for (let x = 0; x < WIDTH; x += 8) {
    tree(p, x, 250, 19 + random() * 26, '#101d39', '#1a3151', '#627a9c');
  }
}

function reindeer(p, stride) {
  const { rect } = p;
  // Each pair of hooves reaches forward and then tucks back under the belly.
  for (const side of [-1, 1]) {
    for (const leg of [-1, 1]) {
      const hip = -14 + leg * 8;
      const reach = leg * 5 + side * stride;
      const hoof = hip + reach;
      const y = 17 - Math.round(Math.abs(reach) * .4);
      for (let i = 0; i < 8; i++) {
        rect(hip + reach * i / 8, 6 + (y - 6) * i / 8, 3, 3, side < 0 ? '#64394a' : '#c67b4a');
      }
      rect(hoof, y, 4, 3, '#291f36');
    }
  }
  rect(-30, -2, 6, 5, '#fff0cd');
  rect(-27, 0, 7, 5, '#ad5d3b');
  rect(-24, -2, 19, 12, '#88423b');
  rect(-26, 0, 23, 8, '#c97142');
  rect(-23, -2, 18, 4, '#ea9856');
  rect(-18, 7, 12, 3, '#ffe6b0');
  for (const dx of [-22, -17, -13]) rect(dx, 1, 2, 2, '#ffce8d');
  rect(-8, -7, 8, 14, '#c6713f');
  rect(-4, -6, 5, 12, '#ffda92');
  rect(-8, -3, 10, 3, '#bf3042');
  rect(-1, -2, 4, 4, '#ffbc3f');
  rect(0, -2, 2, 2, '#ffffbb');
  rect(-4, -13, 10, 9, '#e79153');
  rect(3, -9, 7, 6, '#ffcd88');
  rect(-9, -14, 6, 4, '#ed9e63');
  rect(-7, -12, 4, 2, '#8f4040');
  rect(3, -11, 2, 3, '#2f2035');
  rect(-2, -17, 3, 5, '#ffcf85');
  rect(-9, -18, 14, 2, '#ffd28e');
  for (const x of [-10, -5, 3]) rect(x, x === -5 ? -24 : -21, 2, x === -5 ? 8 : 5, '#ffdb98');
  pixelCircle(p, 10, -7, 8, '#ff482839');
  rect(8, -9, 5, 5, '#ff3636');
  rect(9, -9, 2, 2, '#fff8bd');
}

function sleigh(p, time) {
  const { rect } = p;
  for (let i = 0; i < 39; i++) {
    rect(-48 + i, 1 + 5 * Math.sin(i * .081), 1, 1, '#ffcc61');
    rect(-48 + i, 3 + 7 * Math.sin(i * .081), 1, 1, '#aa5b39');
  }
  pixelCircle(p, -79, 0, 12, '#8b3448');
  giftBox(p, -88, -6, gifts[1], 11);
  giftBox(p, -78, -7, gifts[2], 9);
  santa(p, { x: -60, y: 7, facing: 1 }, 0, false);
  for (const x of [-79, -51]) rect(x, 11, 3, 7, '#dd9138');
  rect(-92, 17, 55, 2, '#ffcb53');
  rect(-40, 15, 5, 2, '#ffdf74');
  rect(-36, 12, 3, 4, '#ffdf74');
  rect(-38, 11, 4, 2, '#fff4ad');
  rect(-85, 6, 43, 8, '#862639');
  rect(-89, 1, 49, 9, '#c92c43');
  rect(-90, -3, 9, 9, '#eb4943');
  rect(-46, -1, 7, 7, '#f2513b');
  rect(-91, -4, 10, 2, '#ffdf74');
  rect(-82, -2, 4, 3, '#ffd35b');
  rect(-79, 1, 33, 2, '#ffd35b');
  rect(-47, -2, 10, 3, '#ffdf74');
  rect(-83, 11, 39, 2, '#ffba41');
  glint(p, -63, 7, 3, '#fff2ac');
  for (const x of [-76, -50]) rect(x, 6, 2, 2, '#ffe270');
  reindeer(p, Math.round(5 * Math.sin(time * 14)));
}

function sparkArt(p, spark, x, elapsed, time) {
  const { y, caught } = spark;
  if (caught) {
    const age = (elapsed - caught) / .48;
    if (age >= 1) return;
    for (let i = 0; i < 9; i++) {
      const r = 7 + age * 26;
      glint(p, x + Math.sin(i * .7) * r, y + Math.cos(i * .7) * r, Math.round(2 * (1 - age)), '#ffe17d');
    }
    return;
  }
  const r = Math.round(12 + Math.sin(time * 6 + spark.at) * 2);
  pixelCircle(p, x, y, r + 3, '#ffad320e');
  pixelCircle(p, x, y, r, '#ffc13c29');
  for (const [size, color] of [[11, '#562d47'], [9, '#ff971c'], [7, '#ffea61'], [4, '#ffffec']]) {
    for (let h = -size; h <= size; h++) {
      const w = Math.floor(size * (1 - Math.sqrt(Math.abs(h) / size)) ** 2) + (size === 11 ? 1 : 0);
      p.rect(x - w, y + h, 2 * w + 1, 1, color);
    }
  }
}

export function drawFlight(ctx, flight, width, reducedMotion) {
  const p = painter(ctx);
  const { time, sparks, layers, y } = flight;
  const ambient = reducedMotion ? 0 : time;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  layers.forEach((layer, i) => {
    const x = -Math.round(ambient * [12, 47][i]) % WIDTH;
    ctx.drawImage(layer, x, 0);
    ctx.drawImage(layer, x + WIDTH, 0);
  });
  for (let i = 0; i < 72; i++) {
    const x = (i * 47 - ambient * (70 + i % 7 * 10) + WIDTH * 3) % WIDTH;
    p.rect(x, (i * 71 + ambient * 16) % HEIGHT, i % 4 ? 1 : 2, 1, '#d4eaff99');
  }

  // Compress the horizontal distance on a phone, keeping the same timing.
  const scale = width < 300 ? .75 : 1;
  const nose = Math.max(104 * scale, Math.round(width * .28));
  const speed = Math.min(118, (width - nose) / 2.5);
  for (const [index, spark] of sparks.entries()) {
    const x = nose + (spark.at - time) * speed;
    if (x < -90 || x > width + 20) continue;
    const next = sparks[index + 1];
    if (next && x >= nose - 10) {
      for (let n = 1; n < 6; n++) {
        const dot = x + speed * (next.at - spark.at) * n / 6;
        p.rect(dot, spark.y + (next.y - spark.y) * n / 6, 2, 2, '#fff2b6bc');
      }
    }
    if (!spark.caught || !reducedMotion) sparkArt(p, spark, x, time, ambient);
  }

  ctx.save();
  ctx.translate(nose, Math.round(y));
  ctx.scale(scale, scale);
  for (let i = 0; i < 52; i++) {
    const age = (i * .37 + ambient * 1.7) % 1;
    const tail = 12 + Math.sin(ambient * 9 - age * 7 + i) * age * 14;
    glint(p, -85 - age * 79, tail, i % 7 ? 0 : 1, i % 3 ? '#ffd87b' : '#fff6dd');
  }
  sleigh(p, ambient);
  ctx.restore();
  if (flight.bonusAt && time - flight.bonusAt < .8) {
    const x = nose - Math.round(53 * scale);
    const top = Math.round(y + 25);
    p.rect(x - 14, top, 28, 14, '#182542');
    p.rect(x - 14, top + 14, 28, 1, '#ffcd75');
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffdc89';
    ctx.fillText('+1s', x, top + 10);
  }
}

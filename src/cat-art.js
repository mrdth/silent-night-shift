// Fur, shadow, markings, bib, scarf
const coats = {
  ginger: ['#ffad57', '#cb6343', '#de7236', '#fff0c5', '#4cc6ac'],
  tuxedo: ['#49445e', '#302e49', '#34314a', '#fff4df', '#ef6262'],
  calico: ['#fff0ce', '#d99e82', '#ee8c42', '#fff9e2', '#68bb97'],
  tabby: ['#a6a4b8', '#6c6885', '#5a526d', '#ffe8cc', '#ffc65d'],
  cinnamon: ['#d98258', '#a95142', '#7e403c', '#ffe3b2', '#77f0d1'],
  blue: ['#85bde0', '#596c9f', '#415385', '#e3fafa', '#ff829c'],
  gold: ['#ffdc81', '#d39d59', '#e99b43', '#fff4d9', '#9879f3'],
  snow: ['#fff8ea', '#adc1e4', '#cddaf2', '#fffdf1', '#f07691'],
};
const ink = '#211c31';

function face(rect, coat, y, blink) {
  const [fur, shade, stripe, bib] = coats[coat];
  for (const side of [-1, 1]) {
    for (let row = 0; row < 5; row++) {
      const left = side < 0 ? -7 : 6 - row;
      rect(left, y + row, 2 + row, 1, ink);
      if (row) rect(left + 1, y + row, row, 1, row > 2 ? '#ff9994' : fur);
    }
  }
  rect(-6, y + 3, 13, 11, ink);
  rect(-8, y + 5, 17, 7, ink);
  rect(-5, y + 4, 11, 9, shade);
  rect(-7, y + 5, 15, 6, fur);
  rect(-5, y + 4, 11, 8, fur);
  if (coat === 'calico') {
    rect(-6, y + 4, 6, 5, stripe);
    rect(-7, y + 5, 4, 5, stripe);
    rect(3, y + 4, 4, 6, '#57435a');
  } else if (coat === 'tuxedo') {
    rect(0, y + 6, 1, 4, bib);
    rect(-1, y + 8, 3, 3, bib);
  } else {
    rect(-3, y + 4, 1, 2, stripe);
    rect(0, y + 4, 1, 3, stripe);
    rect(3, y + 4, 1, 2, stripe);
    rect(-7, y + 8, 2, 1, stripe);
    rect(6, y + 8, 2, 1, stripe);
  }
  for (const side of [-1, 1]) {
    const x = side * 4;
    rect(x - 1, y + 8, blink ? 3 : 2, blink ? 1 : 3, '#221a2a');
    if (!blink) rect(x, y + 8, 1, 1, '#ffffed');
    rect(x - 1, y + 11, 2, 1, '#ff9892');
    rect(side < 0 ? -10 : 7, y + 10, 4, 1, '#ffe2c1');
  }
  rect(-2, y + 10, 5, 3, bib);
  rect(-1, y + 10, 3, 1, '#ae5062');
  rect(0, y + 11, 1, 1, '#813e50');
}

export function catPortrait({ ctx, rect }, coat) {
  ctx.save();
  ctx.translate(10, 1);
  face(rect, coat, 0, false);
  ctx.restore();
}

function heart({ rect }, x, y, color) {
  rect(x - 3, y - 3, 3, 2, color);
  rect(x + 1, y - 3, 3, 2, color);
  rect(x - 4, y - 2, 9, 3, color);
  for (let i = 1; i <= 4; i++) rect(x - 4 + i, y + i, 9 - i * 2, 1, color);
  rect(x - 2, y - 2, 2, 1, '#fff2d5');
}

export function drawCat({ ctx, rect }, cat, time) {
  const { coat, grounded, moving } = cat;
  const [fur, shade, stripe, bib, scarf] = coats[coat];
  ctx.save();
  ctx.translate(Math.round(cat.x), Math.round(cat.y));
  ctx.scale(cat.facing, 1);
  if (grounded) rect(-10, -1, 20, 2, '#16122d88');
  const run = moving || !grounded;
  const bob = run ? Math.floor(time / 90) % 2 : 0;
  for (let i = 0; i < 10; i++) {
    const x = -6 - i - (run ? 2 : 0) + Math.round(2 * Math.sin(time / 300 + i * .5));
    const y = -4 - i + (run ? 2 : 0);
    rect(x - 2, y - 2, 5, 5, ink);
    rect(x - 1, y - 1, 3, 3, i > 7 ? bib : i % 4 < 2 ? stripe : fur);
  }
  const left = run ? -10 : -7;
  rect(left, -10 - bob, 15, 10, ink);
  rect(left + 1, -10 - bob, 13, 8, shade);
  rect(left + 2, -10 - bob, 11, 6, fur);
  rect(left + 3, -9 - bob, 2, 4, stripe);
  rect(left + 6, -9 - bob, 2, 3, stripe);
  rect(0, -8, 4, 6, bib);
  for (const x of [left + 2 + bob * 3, 2 - bob]) {
    rect(x - 1, -3, 5, 3, ink);
    rect(x, -3, 3, 2, bib);
  }
  const neck = run ? -8 - bob : -11;
  rect(-4, neck, 10, 3, ink);
  rect(-4, neck, 10, 2, scarf);
  rect(2, neck + 1, 2, 2, '#ffdd75');
  ctx.translate(run ? 5 : 1, 0);
  face(rect, coat, neck - 14, time % 2900 > 2740);
  ctx.restore();
}

export function catMarker(p, cat, time, age, touch) {
  const { ctx, rect } = p;
  const x = Math.round(cat.x);
  const y = Math.round(cat.y) - 38 + Math.round(Math.sin(time / 290));
  if (cat.trust < 1) {
    const hint = touch ? 'SNEAK' : 'SHIFT';
    rect(x - 22, y - 7, 45, 15, ink);
    rect(x - 21, y - 8, 43, 15, '#e69588');
    rect(x - 20, y - 7, 41, 13, '#44283d');
    rect(x - 2, y + 7, 5, 2, '#e69588');
    rect(x, y + 9, 1, 1, '#e69588');
    heart(p, x - 13, y - 1, '#ff7784');
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = '#fff0cd';
    ctx.textAlign = 'center';
    ctx.fillText(hint, x + 6, y + 2);
    if (cat.trust) rect(x - 20, y + 4, Math.ceil(cat.trust * 41), 2, '#84ffcc');
  } else if (age > 0 && age < 1.4) {
    for (const side of [-1, 0, 1]) {
      heart(p, x + side * (10 + age * 5), y - age * 13 + Math.abs(side) * 7, '#ff7784');
    }
  }
}

export function groupPortrait(p, houses, friends) {
  const { rect } = p;
  const width = p.ctx.canvas.width;
  const sky = p.ctx.createLinearGradient(0, 0, 0, 54);
  sky.addColorStop(0, '#202043');
  sky.addColorStop(1, '#ba7180');
  rect(0, 0, width, 54, sky);
  for (let i = 0; i < 88; i++) rect(i * 83 % width, i * 31 % 49, 1, 1, '#fff8e494');
  for (let x = 0; x < width; x++) {
    const y = Math.round(2 + 8 * Math.abs(Math.sin(x * Math.PI / 60)));
    rect(x, y, 1, 2, ink);
    if (x % 8 === 2) {
      rect(x - 2, y, 5, 6, '#ffd2902e');
      rect(x - 1, y + 1, 3, 3, ['#ffa486', '#93f8dc', '#ffe299'][(x - 2) / 8 % 3]);
    }
    rect(x, 46 + Math.sin(x / 9), 1, 9, '#e5dbda');
  }
  houses.forEach(({ cat }, i) => {
    const x = (i + .5) * width / houses.length;
    if (friends.has(i)) {
      drawCat(p, { ...cat, x, y: 49, grounded: true, facing: i < houses.length / 2 ? 1 : -1 }, i * 600);
      heart(p, x, 18, '#ff7284');
    } else {
      rect(x - 7, 36, 15, 13, '#516284');
      rect(x - 8, 35, 17, 4, '#7782ad');
      rect(x - 1, 35, 3, 14, '#ffcf91');
      rect(x - 4, 32, 3, 3, '#ffcf91');
      rect(x + 2, 32, 3, 3, '#ffcf91');
    }
  });
}

import { GROUND } from './route.js';

const gold = '#ffb32e';
const palettes = {
  cottage: ['#ff514e', gold, '#47efac', gold],
  holly: ['#f63767', '#77ff98', '#ffb43c'],
  inn: ['#ff7650', '#f897ff', '#ffe180'],
  lodge: ['#ff873c', '#ffc867', '#f44354'],
  attic: ['#a088ff', '#58eaff', '#ffd79e'],
  clock: [gold, '#ff5650', gold, '#46ffce'],
  chalet: ['#56ffd0', '#53beff', '#ff95eb'],
  palace: ['#ff78cf', '#ffe368', '#68e5ff', '#bc92ff'],
};

// The soft light falls off behind hard-edged pixel highlights.
export function glow({ ctx, rect }, x, y, radius, color, strength) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.4, color + '60');
  gradient.addColorStop(1, color + '00');
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha *= strength;
  rect(x - radius, y - radius, radius * 2, radius * 2, gradient);
  ctx.globalAlpha = alpha;
}

function star({ rect }, x, y, r, color) {
  for (let i = -r; i <= r; i++) {
    const w = Math.floor(r * .65 * (1 - Math.abs(i) / r) ** 3);
    rect(x - w, y + i, w * 2 + 1, 1, color);
  }
  rect(x - r + 1, y, r * 2 - 1, 1, color);
  rect(x, y - 2, 1, 5, '#fffce3');
  rect(x - 1, y, 3, 1, '#fffce3');
}

function bow({ rect }, x, y) {
  for (const side of [-1, 1]) {
    rect(x + side * 3 - 2, y - 2, 5, 5, '#702543');
    rect(x + side * 4 - 2, y - 3, 5, 4, '#c23847');
    rect(x + side * 4 - 1, y - 3, 3, 1, '#ff8970');
    rect(x + side * 2 - 1, y + 2, 3, 3, '#a22344');
    rect(x + side * 3 - 1, y + 4, 3, 2, '#e3444b');
  }
  rect(x - 1, y - 1, 3, 3, '#ffb850');
  rect(x, y - 1, 1, 1, '#fff8c4');
}

// Lay out the unlit wiring once, with a separate string for each pitch of the roof.
export function trimHouse(p, house, { roof, tree }) {
  const { rect } = p;
  const colors = palettes[house.theme];
  const bulbs = [];
  const bows = [];
  function string(left, top, right, bottom, loft) {
    const width = right - left;
    const spans = Math.max(1, Math.round(width / (loft ? 57 : 76)));
    const at = t => Math.round(top + (bottom - top) * t +
      Math.abs(Math.sin(t * Math.PI * spans)) * (loft ? 5 : 7));
    for (let dx = 0; dx < width; dx += 2) {
      const x = left + dx;
      const y = at(dx / width);
      rect(x - 1, y - 2, 4, 6, '#122532');
      rect(x, y - 2, 3, 4, '#194842');
      rect(x - 1, y - 2 - dx % 3, 2, 3, dx % 4 ? '#317059' : '#255d52');
      if (dx % 6 === 0) rect(x + 1, y - 2, 2, 1, '#609670');
    }
    for (let s = 0; s < spans; s++) {
      if (!loft) bows.push([left + Math.round(width * s / spans), at(s / spans)]);
      const count = Math.max(1, Math.round(width / spans / 12));
      for (let i = 0; i < count; i++) {
        const t = (s + (i + .5) / count) / spans;
        const x = left + Math.round(t * width);
        const y = at(t) + (loft ? 4 : 5 + i % 2 * 2);
        const color = colors[bulbs.length % colors.length];
        rect(x - 1, at(t) + 1, 3, y - at(t), '#1e202b');
        rect(x - 2, y - 1, 5, 4, '#1e202b');
        rect(x - 1, y - 1, 3, 3, color + '80');
        rect(x - 1, y - 1, 1, 1, '#ffe8c5a8');
        bulbs.push({ x, y, color });
      }
    }
  }
  for (let i = 1; i < roof.length; i++) {
    const [x, y] = roof[i - 1];
    const [u, v] = roof[i];
    string(x, y + 8, u, v + 8, false);
  }
  bows.push([roof.at(-1)[0], roof.at(-1)[1] + 8]);
  for (const [x, y] of bows) bow(p, x, y);
  for (const { x, y, w, style } of house.layout) {
    if (style === 'loft') string(x + 4, y + 6, x + w - 4, y + 6, true);
  }

  // Give even vertically stacked stockings their own section, in left-to-right order.
  const order = house.beds.map((_, i) => i).sort((a, b) => house.beds[a].x - house.beds[b].x);
  const start = roof[0][0];
  const width = roof.at(-1)[0] - start;
  for (const bulb of bulbs) {
    bulb.bed = order[Math.floor((bulb.x - start) / width * order.length)];
    const origin = house.beds[bulb.bed];
    bulb.delay = Math.hypot(bulb.x - origin.x, bulb.y - origin.y + 21) * 1.5;
  }
  return { bulbs, tree, colors };
}

function lightBulb(p, x, y, color, strength, small) {
  const { rect } = p;
  glow(p, x, y, small ? 8 : 15, color, strength * .75);
  rect(x - 1, y - 1, 3, small ? 3 : 4, color);
  rect(x - 1, y, 3, 1, '#fff4c6');
  rect(x, y - 1, 1, 3, '#fffce4');
}

export function lightHouse(p, lights, beds, time, reducedMotion, table) {
  const { bulbs, colors, tree } = lights;
  const lit = beds.filter(b => b.delivered);
  if (!lit.length) return;
  const latest = lit.reduce((a, b) => a.deliveredAt > b.deliveredAt ? a : b);
  const age = reducedMotion ? Infinity : time - latest.deliveredAt;
  const progress = (lit.length - 1 + Math.min(1, age / 500)) / beds.length;
  p.ctx.globalAlpha = progress * .88;
  p.ctx.drawImage(lights.sky, 0, 0);
  p.ctx.globalAlpha = 1;

  for (const { x, y, color, bed, delay } of bulbs) {
    const source = beds[bed];
    if (!source.delivered) continue;
    const elapsed = reducedMotion ? Infinity : time - source.deliveredAt - delay;
    if (elapsed < 0) continue;
    const warmth = .84 + .16 * Math.cos(time / 395 + x);
    lightBulb(p, x, y, color, warmth, false);
    if (elapsed < 230) star(p, x, y, Math.ceil(5 - elapsed / 55), '#ffe698');
  }
  for (const bed of lit) {
    glow(p, bed.x, bed.y - 14, 40, '#ff8b28', .28);
    glow(p, bed.x, bed.y - 17, 16, gold, .36);
  }

  // Each delivery switches on another tier, regardless of delivery order.
  glow(p, tree, GROUND - 38, 54, gold, .18 * progress);
  for (let row = 0; row < 5; row++) {
    const count = 6 - row;
    for (let i = 0; i < count; i++) {
      const fraction = (row + i / count) / 5;
      if (fraction >= progress) continue;
      const x = tree + (i - (count - 1) / 2) * 6;
      const y = GROUND - 14 - row * 10 - Math.abs(i - (count - 1) / 2) * 2;
      lightBulb(p, x, y, colors[(i + row) % colors.length], .85, true);
    }
  }
  if (lit.length !== beds.length) return;
  if (progress === 1) {
    glow(p, tree, GROUND - 69, 27, gold, .72);
    star(p, tree, GROUND - 69, 8, '#ffe492');
  }
  if (table) guidingStar(p, table, latest, time, age);
}

function guidingStar(p, { x, y }, last, time, age) {
  const t = age / 780;
  glow(p, x, y - 16, 38, '#ff9024', .48);
  glow(p, x, y - 15, 20, gold, .46);
  const height = Math.min(60, last.y - 43, y - 52);
  const bob = Math.sin(time / 280) * 1.5;
  for (let i = t > 1.3 ? 0 : 24; i >= 0; i--) {
    const f = i ? t - i * .012 : Math.min(1, t);
    if (f < 0 || f > 1) continue;
    const sx = last.x + (x - last.x) * f;
    const sy = last.y - 21 + (y - 14 + bob - last.y) * f - height * 4 * f * (1 - f);
    if (!i) {
      glow(p, sx, sy, 15, gold, .82);
      star(p, sx, sy, 6, '#ffce55');
    } else {
      const dy = Math.sin(time / 90 + i) * i * .26;
      p.rect(sx, sy + dy, i < 12 ? 2 : 1, 2, i % 2 ? '#ffe988' : '#fffad9');
    }
  }
}

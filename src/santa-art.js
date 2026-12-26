import { sprite } from './sprites.js';

const velvet = {
  k: '#24182f', d: '#761e3d', r: '#d82c45', l: '#ff6359', h: '#ffa16d',
  w: '#fff9df', c: '#ffdfb3', s: '#c08d88', f: '#ffbb86', p: '#e67769',
  b: '#523047', a: '#aa5351', o: '#ed935e', g: '#ffcb57',
};
const frost = {
  k: '#122d54', d: '#185292', r: '#208ed5', l: '#50d9ff', h: '#95faff',
  w: '#edffff', c: '#b7ecff', s: '#639ece', f: '#93d8ff', p: '#689ce2',
  b: '#2a5586', a: '#3373ac', o: '#60cdf1', g: '#97ffff',
};

function wardrobe(colors) {
  return {
    colors,
    hat: sprite(colors, [
      '.......kkkkkkkk.....',
      '.....kklllhhlllkk...',
      '....kllrrrrrrrrllk..',
      '...klrrrddrrrrrrrlk.',
      '..klrrrddrrrrrrrrrk.',
      '.krrdkkdrrrrrrrrrdk.',
      '.kddk.kkkkkkkkkkkkk.',
      '..kk.kcwwwwwwwwwwwck',
      '.....kwwwwwwwwwwwwwk',
      '.....kscccccccccccsk',
      '......kkkkkkkkkkkkk.',
    ]),
    face: sprite(colors, [
      '.kccwwpffffffffpk..',
      '.kcwwpfwwffwwfffk..',
      '.kcwwffkkfffkkffk..',
      'kfcwcfwkkfffkkffpk.',
      'kpccwfpppplhhpfppk.',
      '.kcwwwccwppllpwwwk.',
      '.kscwwwwwwccwwwwwck',
      '..kcwwwccwbbwwcwwsk',
      '...kcwwwwwccwwwwck.',
      '...kscwwwwwwwwwsk..',
      '....kkccwwwwcckk...',
      '......kkcscckk.....',
      '........kkk........',
    ]),
    sack: sprite(colors, [
      '.....kk..kkk..',
      '....kokkkook..',
      '....kaooaak...',
      '.....kgggk....',
      '...kkaaaookk..',
      '..kaooooaaaak.',
      '.kaohhoaaaaabk',
      'kaohoaaaaaaabk',
      'kohoaaaaaaaabk',
      'kohoaaaaaaaabk',
      'koooaaaaaaaabk',
      'koaaaaaaaabbk.',
      'kaaaaaaaabbbk.',
      '.kbbaabbbbbk..',
      '..kkbbbbkkk...',
      '....kkkk......',
    ]),
    coat: sprite(colors, [
      '...kkdddddddkk...',
      '..kdrrrrrrrrrlk..',
      '.kdrrrrrrrrrrrlk.',
      '.krrlrrrrrrrrrlk.',
      'kdrllrrrrrrrrrlk.',
      'kdrrrrrrrrrrrrrk.',
      'kdddddddddddddddk',
      'kkkkkkkkkgggggkkk',
      'kbbbbbbbbgkkkgbbk',
      'kkkkkkkkkgggggkkk',
      'kdrrdrrrrrrrrrrdk',
      'kcwwwwwwwwwwwwwck',
      '.kscccccccccccsk.',
      '..kkkkkkkkkkkkk..',
    ]),
    pom: sprite(colors, ['.kkk.', 'kwwwk', 'kwwwk', 'kccck', '.kkk.']),
    boot: sprite(colors, ['kkkkk..', 'kbbbk..', 'kbbbkkk', 'kbbbbbk', 'kkkkkkk']),
    glove: sprite(colors, ['.kkkk.', 'klrrkk', 'krrrdk', '.kddk.', '..kk..']),
  };
}

const santa = wardrobe(velvet);
const ghost = wardrobe(frost);

export function drawSanta(p, player, time, { sneak, aiming, reaching, rival } = {}) {
  const { ctx, rect } = p;
  const suit = rival ? ghost : santa;
  const { k, d, r, l, w, c, f, p: blush } = suit.colors;
  const air = player.grounded === false;
  const walking = !air && Math.abs(player.vx) > 8;
  const phase = time / (sneak ? 125 : 74);
  const stride = walking ? Math.sin(phase) : 0;
  const bend = sneak && !air;
  const bob = walking ? Math.round(2 * Math.abs(stride)) : Math.round(.5 + .5 * Math.sin(time / 330));
  const lean = bend ? 3 : walking ? 1 : 0;
  const reach = aiming || reaching;
  ctx.save();
  ctx.translate(Math.round(player.x), Math.round(player.y));
  const towardGift = reaching && !walking && Math.sign(reaching.x - player.x);
  ctx.scale(towardGift || player.facing, 1);
  if (!air) rect(-11, -1, 22, 2, '#17142988');

  for (const side of [-1, 1]) {
    const step = air ? 8 : walking ? Math.round(stride * (bend ? 5 : 8)) : 4;
    const x = side * step - 3;
    const lift = air ? (side < 0 ? 5 : 2) : walking && Math.cos(phase) * side > 0 ? 2 : 0;
    rect(x, -9, 5, 7 - lift, d);
    suit.boot(p, x, -5 - lift);
  }

  ctx.translate(0, (bend ? 2 : 0) - bob);
  suit.sack(p, -18 - (walking ? 1 : 0), -20 + (bend ? 1 : bob));
  if (reach || air) {
    rect(6, -16, 7, 5, k);
    rect(7, -15, 6, 3, r);
    rect(10, -16, 3, 5, c);
    suit.glove(p, 12, -16);
  }
  suit.coat(p, -8, -17);
  const hand = reach ? 3 : air ? -12 : -7 - Math.round(stride * 4);
  const cuff = reach ? -13 : air ? -14 : -11;
  rect(Math.min(-6, hand), -15, Math.abs(-6 - hand) + 5, 6, k);
  rect(Math.min(-6, hand) + 1, -14, Math.abs(-6 - hand) + 3, 4, r);
  rect(-6, -14, 3, 2, l);
  rect(hand - 1, cuff - 1, 7, 4, k);
  rect(hand, cuff, 5, 2, w);
  suit.glove(p, hand, cuff + 2);

  ctx.translate(lean, bend ? 5 : 0);
  suit.face(p, -7, -25);
  if (time % 3250 > 3110 || reaching) {
    for (const x of [0, 5]) {
      rect(x, -23, 2, 2, f);
      rect(x - 1, -22, 3, 1, k);
      rect(x, -21, 2, 1, blush);
    }
  }
  suit.hat(p, -11, -35);
  suit.pom(p, -13, -30 + Math.round(stride) + (air ? -2 : 0));
  ctx.restore();
}

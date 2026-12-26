// The marker sweeps back and forth. Longer throws need more power.
const RANGE = 120;
export const MARGIN = .13;

export function tossTarget({ player, beds }) {
  if (!player.grounded || Math.abs(player.vx) > 8) return null;
  let target = null;
  let closest = RANGE;
  for (const bed of beds) {
    const distance = (bed.x - player.x) * player.facing;
    if (bed.delivered || distance <= 20 || distance > closest || Math.abs(bed.y - player.y) > 52) continue;
    target = bed;
    closest = distance;
  }
  return target;
}

export function aimToss(player, bed, duration) {
  const distance = Math.abs(bed.x - player.x);
  const goal = .25 + (distance - 20) / (RANGE - 20) * .5;
  const power = 1 - Math.abs(1 - duration % 2);
  const error = power - goal;
  const hit = Math.abs(error) <= MARGIN;
  const miss = Math.min(distance - 12, 8 + Math.abs(error) * 60);
  const offset = hit ? 0 : Math.sign(error) * miss * player.facing;
  return {
    bed, goal, power, hit, duration,
    x: player.x + player.facing * 13, y: player.y - 20,
    endX: bed.x + offset, endY: bed.y - (hit ? 21 : 5),
    height: 18 + distance * .21,
    travel: .32 + distance * .002,
  };
}

export function arcPoint(toss, t) {
  return {
    x: toss.x + (toss.endX - toss.x) * t,
    y: toss.y + (toss.endY - toss.y) * t - 4 * toss.height * t * (1 - t),
  };
}

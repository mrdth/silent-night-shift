// A cat only joins Santa for its own house. Its trail copies his jumps and drops
// without running a second set of collisions or triggering any hazards.
const FOLLOW_DELAY = .22;
const SPACING = 21;

export function createCat(perch) {
  return { ...perch, trust: 0, facing: -1, grounded: true, moving: false, trail: [] };
}

export function updateCat({ cat, player, sneak }, dt, elapsed) {
  if (cat.trust < 1) {
    const dx = player.x - cat.x;
    if (Math.abs(dx) > 4) cat.facing = Math.sign(dx);
    const close = player.grounded && player.y === cat.y && Math.abs(dx) <= 24;
    cat.trust = close && sneak ? Math.min(1, cat.trust + dt * 2) : 0;
    if (cat.trust < 1) return false;
    cat.joinedAt = elapsed;
    return true;
  }

  const { x, y, grounded, platform } = player;
  cat.trail.push({ x, y, grounded, platform, time: elapsed });
  if (cat.trail[0].time > elapsed - FOLLOW_DELAY) return false;
  while (cat.trail[1]?.time <= elapsed - FOLLOW_DELAY) cat.trail.shift();
  const step = cat.trail[0];
  let target = step.x;
  // Settle beside Santa instead of disappearing behind his boots when he stops.
  if (grounded && platform === step.platform && platform.w >= 2 * SPACING && Math.abs(step.x - x) < SPACING) {
    let side = Math.sign(step.x - x) || Math.sign(cat.x - x) || -player.facing;
    if (x + SPACING * side < platform.x || x + SPACING * side > platform.x + platform.w) side *= -1;
    target = x + side * SPACING;
  }
  const dx = target - cat.x;
  cat.moving = Math.abs(dx) > .5;
  if (cat.moving) cat.facing = Math.sign(dx);
  else if (Math.abs(x - cat.x) > 3) cat.facing = Math.sign(x - cat.x);
  cat.x += Math.sign(dx) * Math.min(Math.abs(dx), 175 * dt);
  cat.y = grounded && platform === step.platform ? platform.y : step.y;
  cat.grounded = step.grounded;
  return false;
}

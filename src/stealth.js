import { GROUND } from './route.js';

const limit = (value) => Math.max(0, Math.min(100, value));
const within = (zone, x) => x >= zone.x && x < zone.x + zone.w;

export function isIcy(house, player) {
  return player.grounded && !!house.ice?.some((zone) => zone.y === player.y && within(zone, player.x));
}

export function setUpHazards(house) {
  return {
    bells: (house.bells ?? []).map((zone) => ({ ...zone, contact: false, ringing: 0 })),
    dog: house.dog && { ...house.dog, alert: 0 },
    watch: house.watch && { ...house.watch, spot: house.watch.x, alert: 0 },
    creakCooldown: 0,
  };
}

function checkDog(dog, player, running, impact, sneak, dt) {
  const distance = Math.hypot(player.x - dog.x, (player.y - dog.y) * 1.5);
  const proximity = Math.max(0, 1 - distance / dog.radius);
  const footsteps = running ? proximity * 265 * dt : 0;
  const landing = !sneak && impact > 145 ? proximity * (impact - 115) * .55 : 0;
  dog.alert = limit(dog.alert + footsteps + landing - 33 * dt);
  return dog.alert >= 100;
}

function checkLight(watch, player, sneak, elapsed, dt) {
  watch.spot = watch.x + Math.sin(elapsed * Math.PI * 2 / watch.period) * watch.sweep;
  const reach = (player.y - 12 - watch.y) / (GROUND - watch.y);
  const center = watch.x + (watch.spot - watch.x) * reach;
  const width = 4 + (watch.width - 4) * reach;
  const sheltered = sneak && player.y === GROUND && watch.cover.some((zone) => within(zone, player.x));
  const exposed = reach > 0 && Math.abs(player.x - center) <= width && !sheltered;
  watch.alert = limit(watch.alert + (exposed ? 148 : -108) * dt);
  return watch.alert >= 100;
}

export function updateStealth(state, effect, dt, elapsed, impact, sound) {
  const { player, beds, house, sneak, hazards } = state;
  const { bells, dog, watch } = hazards;
  let proximity = 0;
  for (const bed of beds) {
    if (Math.abs(player.y - bed.y) > 18) continue;
    const distance = Math.abs(player.x - (bed.x + bed.direction * 27));
    proximity = Math.max(proximity, 1 - distance / 72);
  }

  const running = player.grounded && Math.abs(player.vx) > 30 && !sneak;
  const creak = player.platform?.style === 'stair' && !sneak && (running || impact > 145);
  hazards.creakCooldown = Math.max(0, hazards.creakCooldown - dt);
  if (creak && hazards.creakCooldown === 0) {
    sound.play('creak');
    hazards.creakCooldown = .23;
  }

  const footfall = (running ? 99 * proximity : 0) + (creak ? 117 : 0);
  const landing = impact > 135 ? (impact - 120) * .17 * proximity * (sneak ? .25 : 1) : 0;
  let ringing = 0;
  for (const bell of bells) {
    bell.ringing = Math.max(0, bell.ringing - dt);
    const brushed = within(bell, player.x) && player.y <= bell.y && player.y > bell.y - 13 &&
      !sneak && (Math.abs(player.vx) > 36 || impact > 135);
    if (!bell.contact && brushed) {
      ringing += 69;
      bell.ringing = .75;
      sound.play('bell');
    }
    bell.contact = brushed;
  }

  const bark = dog && checkDog(dog, player, running, impact, sneak, dt);
  const spotted = watch && checkLight(watch, player, sneak, elapsed, dt);
  state.noise = limit(state.noise + (footfall * effect.noise - 28) * dt + (landing + ringing) * effect.noise);
  state.alert = Math.max(state.noise, dog?.alert ?? 0, watch?.alert ?? 0);

  if (creak) state.warning = 'The stairs are creaking. Hold Sneak to quiet your steps.';
  else if (dog?.alert > 20) state.warning = 'The dog is stirring. Slow down and hold Sneak.';
  else if (watch?.alert > 12) state.warning = 'In the light! Move clear or crouch behind a log crate.';
  else if (bells.some((bell) => bell.ringing > 0)) state.warning = 'The bell rang. Wait for the noise to fade.';
  else if (isIcy(house, player)) state.warning = 'Icy footing. Hold Sneak for grip near the edge.';
  else state.warning = '';

  if (bark) return 'dog';
  if (spotted) return 'light';
  if (state.noise >= 100) return 'noise';
  return null;
}

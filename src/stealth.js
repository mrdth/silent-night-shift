import { GROUND } from './route.js';

const limit = (value) => Math.max(0, Math.min(100, value));
const within = (zone, x) => x >= zone.x && x < zone.x + zone.w;

export function isIcy(house, player) {
  return player.grounded && !!house.ice?.some((zone) => zone.y === player.y && within(zone, player.x));
}

export function setUpHazards(house) {
  return {
    bells: (house.bells ?? []).map((zone) => ({ ...zone, contact: false, ringing: 0 })),
    dog: house.dog && { ...house.dog, alert: 0, nearbyTime: 0, listening: false },
    train: house.train && { ...house.train, x: house.train.left, direction: 1 },
    watch: house.watch && { ...house.watch, spot: house.watch.x, alert: 0 },
    creakCooldown: 0,
  };
}

function checkDog(dog, player, running, impact, sneak, dt, sound) {
  const nearby = player.y === dog.y && Math.abs(player.x - dog.x) <= dog.radius;
  // A rustle, a pause to listen, then a window to slip by. The beam overhead is safe.
  dog.nearbyTime = nearby ? (dog.nearbyTime + dt) % 5 : 0;
  dog.stirring = nearby && dog.nearbyTime < .85;
  const listening = nearby && !dog.stirring && dog.nearbyTime < 2.35;
  if (listening && !dog.listening) sound.play('sniff');
  dog.listening = listening;
  const moving = nearby && (running || (listening && Math.abs(player.vx) > 10));
  const landing = nearby && !sneak && impact > 145 ? (impact - 115) * .4 : 0;
  dog.alert = limit(dog.alert + (moving ? (running ? 215 : 165) : -75) * dt + landing);
  return dog.alert >= 100;
}

function checkTrain(train, player, elapsed) {
  const length = train.right - train.left;
  // Pause at each bumper so Santa has time to land before the return trip.
  const leg = length / train.speed + .85;
  const distance = Math.min(length, (elapsed % leg) * train.speed);
  train.direction = elapsed % (2 * leg) < leg ? 1 : -1;
  train.x = train.direction === 1 ? train.left + distance : train.right - distance;
  const height = train.y - player.y;
  return Math.abs(player.x - train.x) < 13 && height >= 0 && height < 13;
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
  const { player, beds, sneak, hazards } = state;
  const { bells, dog, watch, train } = hazards;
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

  const footfall = (running ? 155 * proximity : 0) + (creak ? 117 : 0);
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

  // Soft paws only dampen movement. Bells and the other hazards stay dangerous.
  const quiet = state.cat.trust === 1 ? .5 : 1;
  const movement = (footfall + creak) * dt + landing;
  const whistle = train && checkTrain(train, player, elapsed);
  const bark = dog && checkDog(dog, player, running, impact, sneak, dt, sound);
  const spotted = watch && checkLight(watch, player, sneak, elapsed, dt);
  state.noise = whistle ? 100 : limit(state.noise + (movement * quiet + ringing) * effect.noise - 22 * dt);
  state.alert = Math.max(state.noise, dog?.alert ?? 0, watch?.alert ?? 0);

  if (whistle) return 'train';
  if (bark) return 'dog';
  if (spotted) return 'light';
  if (state.noise >= 100) return 'noise';
  return null;
}

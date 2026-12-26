import { drawFrame, drawHouse } from './art.js';
import { createCat, updateCat } from './cats.js';
import { advanceFlight, createFlight } from './flight.js';
import { drawFlight, drawSky } from './flight-art.js';
import { finishRace, gap, sampleRace, startRace } from './race.js';
import { effects, gifts, GROUND, HEIGHT, houses, WIDTH } from './route.js';
import { isIcy, setUpHazards, updateStealth } from './stealth.js';
import { aimToss, tossTarget } from './toss.js';

const GRAVITY = 560;
const JUMP_SPEED = 241;
const SPAWN_X = 52;
const ground = { x: 0, y: GROUND, w: WIDTH };

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function overSurface(player, surface) {
  const margin = surface.style === 'stair' ? 0 : 3;
  return player.x >= surface.x - margin && player.x < surface.x + surface.w + margin;
}

function moveTowards(value, target, amount) {
  if (value < target) return Math.min(target, value + amount);
  return Math.max(target, value - amount);
}

function moveLifts({ lifts, player }, elapsed) {
  if (!lifts.length) return;
  // Pause at both landings, then ease in and out of each crossing.
  const travel = 1.8;
  const dwell = 1.4;
  const leg = travel + dwell;
  const t = clamp((elapsed % leg - dwell) / travel, 0, 1);
  const fraction = (1 - Math.cos(Math.PI * t)) / 2;
  const outbound = elapsed % (leg * 2) < leg;
  const progress = outbound ? fraction : 1 - fraction;
  for (const lift of lifts) {
    const { x, y, dx = 0, dy = 0 } = lift.origin;
    const previousX = lift.x;
    lift.direction = Math.sign(dx || dy) * (outbound ? 1 : -1);
    lift.previousY = lift.y;
    lift.x = x + dx * progress;
    lift.y = y + dy * progress;
    if (player.platform === lift) {
      player.x += lift.x - previousX;
      player.y = lift.y;
    }
  }
}

export class NightShift extends Phaser.Scene {
  constructor() {
    super('night-shift');
  }

  init({ input, ui, sound, raceIndex }) {
    this.commands = input;
    this.ui = ui;
    this.sound = sound;
    this.raceIndex = raceIndex;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  }

  create() {
    this.backdrop = this.textures.createCanvas('house', WIDTH, HEIGHT);
    this.foreground = this.textures.createCanvas('actors', WIDTH, HEIGHT);
    this.add.image(0, 0, 'house').setOrigin(0);
    this.add.image(0, 0, 'actors').setOrigin(0);
    this.startRoute(this.raceIndex);
    this.ui.connect(this);
  }

  resizeView(width) {
    if (this.scale.gameSize.width !== width) this.scale.resize(width, HEIGHT);
    if (this.flight) {
      this.renderFlight();
      return;
    }
    this.followSanta();
  }

  followSanta() {
    const camera = this.cameras.main;
    const scrollX = clamp(this.state.player.x - camera.width / 2, 0, WIDTH - camera.width);
    camera.setScroll(Math.round(scrollX), 0);
  }

  startRoute(raceIndex = null) {
    this.raceIndex = raceIndex;
    this.index = raceIndex ?? 0;
    this.total = 0;
    this.stars = 0;
    this.friends = new Set();
    this.attempts = 0;
    this.timeBonus = 0;
    this.effect = this.index ? effects[houses[this.index - 1].effect] : effects.fresh;
    this.startHouse();
  }

  startHouse() {
    this.flight = null;
    const house = houses[this.index];
    this.commands.clear();
    this.state = {
      house,
      lifts: (house.lifts ?? []).map(origin => ({ ...origin, origin, direction: Math.sign(origin.dx || origin.dy) })),
      cat: createCat(house.cat),
      hazards: setUpHazards(house),
      beds: house.beds.map((bed, index) => ({
        ...bed,
        delivered: false,
        parcel: this.effect.mixup && index % 2 === 0 ? (bed.gift + 1) % gifts.length : bed.gift,
      })),
      player: { x: SPAWN_X, y: GROUND, vx: 0, vy: 0, facing: 1, grounded: true, platform: ground },
      target: null,
      ranged: null,
      aim: null,
      toss: null,
      sneak: false,
      ready: false,
      noise: 0,
      alert: 0,
      score: 0,
      runTime: 0,
      targetTime: house.par + this.timeBonus,
      jumpBuffer: 0,
      edgeGrace: 0,
      notice: null,
    };
    this.surfaces = [...this.state.lifts, ...house.layout, ground].sort((a, b) => a.y - b.y);
    if (this.raceIndex !== null) {
      this.state.race = startRace(house, this.state.player);
      this.findTarget();
    }
    this.mode = 'playing';
    this.elapsed = 0;
    this.ui.closeDialog();
    this.ui.house(this.index, house, this.effect, this.friends.size, this.state.race);
    this.state.lights = drawHouse(this.backdrop.context, house);
    this.backdrop.refresh();
    this.renderFrame();
    this.publish();
  }

  update(_, delta) {
    const dt = Math.min(.035, delta / 1000);
    if (this.mode === 'flying') {
      this.updateFlight(dt);
      return;
    }
    if (this.mode !== 'playing') return;
    // Start the entire course together, including patrolling trains and lifts.
    if (this.state.race && !this.elapsed && !this.commands.startsRace()) return;
    this.elapsed += dt;
    const state = this.state;
    if (state.notice && state.notice.until < this.elapsed) state.notice = null;

    this.move(dt);
    if (this.mode !== 'playing') return;
    if (updateCat(state, dt, this.elapsed)) {
      this.sound.play('meow');
      if (!state.notice?.detail) {
        state.notice = {
          friend: true, text: state.cat.name.toUpperCase() + ' · QUIETER STEPS',
          x: state.cat.x, y: state.cat.y - 64, until: this.elapsed + 1.4,
        };
      }
      this.ui.friend(this.index, this.friends.size + 1);
    }
    this.advanceToss(dt);
    if (this.mode !== 'playing') return;
    this.findTarget();
    if (this.commands.take('swap')) this.swapGift();
    this.interact(dt);
    if (this.mode !== 'playing') return;
    if (state.race) sampleRace(state);
    this.publish();
    this.renderFrame();
  }

  move(dt) {
    const state = this.state;
    const player = state.player;
    moveLifts(state, this.elapsed);
    const direction = Number(this.commands.held('right')) - Number(this.commands.held('left'));
    const sneak = this.commands.held('sneak');
    const speed = sneak ? 55 : 119;
    const sway = direction && !sneak ? this.effect.wobble * Math.sin(this.elapsed * 8.4) : 0;
    const grip = sneak ? 1 : this.effect.grip * (isIcy(state.house, player) ? .4 : 1);
    const steering = (player.grounded ? (direction ? 870 : 1040) : 580) * grip;
    state.sneak = sneak;

    if (direction) player.facing = direction;
    player.vx = moveTowards(player.vx, direction * speed + sway, steering * dt);
    player.x = clamp(player.x + player.vx * dt, 8, 548);

    const jump = this.commands.take('jump');
    if (state.race || state.runTime || direction || jump || state.aim) state.runTime += dt;
    // Accept jumps just before landing or just after walking off an edge.
    state.jumpBuffer = jump ? .12 : Math.max(0, state.jumpBuffer - dt);
    state.edgeGrace = player.grounded ? .09 : Math.max(0, state.edgeGrace - dt);
    const drop = this.commands.take('drop');
    const canDrop = player.grounded && player.platform !== ground;
    if ((state.jumpBuffer && state.edgeGrace) || (drop && canDrop)) {
      state.jumpBuffer = 0;
      state.edgeGrace = 0;
      if (canDrop && (drop || this.commands.held('down'))) {
        player.y += 2;
        // A drop must outrun a descending lift.
        player.vy = player.platform.dy ? 80 : 35;
      } else {
        player.vy = -JUMP_SPEED;
        this.sound.play('jump');
      }
      player.grounded = false;
    }

    if (player.grounded) {
      const step = this.surfaces.find((surface) =>
        (surface.style === 'stair' || player.platform.style === 'stair') &&
        Math.abs(surface.y - player.y) <= 12 && overSurface(player, surface));
      if (step) {
        player.y = step.y;
        player.platform = step;
      }
    }

    const previousY = player.y;
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    // Cross the top relative to the moving surface. A rider has already
    // moved with it, so both heights are in the current frame.
    const surface = this.surfaces.find(platform => {
      const riding = player.grounded && player.platform === platform;
      const top = riding ? platform.y : (platform.previousY ?? platform.y);
      return overSurface(player, platform) && previousY <= top && player.y >= platform.y;
    });
    const landed = surface && !player.grounded;
    const impact = landed ? player.vy : 0;
    if (surface) {
      player.y = surface.y;
      player.vy = 0;
    }
    player.platform = surface ?? null;
    player.grounded = !!surface;
    if (impact > 165) this.sound.play(sneak ? 'softLand' : 'land');
    const caught = updateStealth(state, this.effect, dt, this.elapsed, impact, this.sound);
    if (caught) this.wakeUp(caught);
  }

  findTarget() {
    const state = this.state;
    const { player, beds, ready, house } = state;
    state.target = null;
    state.ranged = null;
    if (!player.grounded || state.toss) return;
    state.target = beds.find((bed) => !bed.delivered &&
      Math.abs(bed.x - player.x) <= 20 && bed.y === player.y) || null;
    if (ready && player.y === house.table.y && Math.abs(house.table.x - player.x) <= 22) state.target = 'treat';
    if (!state.target) state.ranged = tossTarget(state);
  }

  swapGift() {
    const target = this.state.target || this.state.ranged;
    if (!this.effect.mixup || !target || target === 'treat') return;
    if (this.state.notice?.wrong) this.state.notice = null;
    target.parcel = (target.parcel + 1) % gifts.length;
    this.sound.play('swap');
  }

  interact(dt) {
    const state = this.state;
    const pressed = this.commands.take('interact');
    const released = this.commands.take('release');
    if (pressed && state.target) {
      if (state.target === 'treat') this.finishHouse();
      else this.deliver(state.target);
    }
    if (state.aim && state.ranged !== state.aim.bed) state.aim = null;
    if (state.ranged && this.commands.held('interact') && (pressed || state.aim)) {
      const duration = (state.aim?.duration ?? 0) + dt;
      const aim = aimToss(state.player, state.ranged, duration, this.effect.tossMargin);
      if (aim.hit && !state.aim?.hit) this.sound.play('aim');
      state.aim = aim;
      state.notice = null;
    } else if (state.aim) {
      // Only an actual release throws. Losing focus or cancelling a touch disarms it.
      if (released && state.aim.duration >= .1) {
        state.toss = { ...state.aim, age: 0 };
        state.ranged = null;
        this.sound.play('toss');
      }
      state.aim = null;
    }
  }

  advanceToss(dt) {
    const state = this.state;
    const toss = state.toss;
    if (!toss) return;
    toss.age += dt;
    if (toss.age < toss.travel) return;
    state.toss = null;
    if (toss.hit) {
      this.deliver(toss.bed, true);
      return;
    }
    state.noise = Math.min(100, state.noise + 45);
    state.alert = Math.max(state.alert, state.noise);
    this.sound.play('thud');
    state.notice = {
      text: toss.power < toss.goal ? 'TOO SHORT!' : 'TOO FAR!',
      x: toss.endX, y: toss.endY - 35, until: this.elapsed + .85,
    };
    if (state.noise >= 100) this.wakeUp('miss');
  }

  deliver(target, thrown = false) {
    const state = this.state;
    const correct = target.gift === target.parcel;
    if (state.race && !correct) {
      state.notice = { wrong: true, bed: target, x: target.x, y: target.y - 49, until: this.elapsed + 1 };
      this.sound.play('thud');
      return;
    }
    target.delivered = true;
    target.deliveredAt = this.elapsed * 1000;
    state.target = null;
    state.score += correct ? 100 : 35;
    state.ready = state.beds.every((bed) => bed.delivered);
    let text = correct ? (thrown ? '+100  BULLSEYE!' : '+100  NICE DELIVERY') : '+35  WRONG GIFT';
    if (state.race) {
      const { splits, ghost } = state.race;
      const time = Math.round(state.runTime * 100);
      text = gap(time - ghost.splits[splits.length]).toUpperCase();
      splits.push(time);
    }
    state.notice = {
      text,
      bed: target,
      detail: state.ready ? state.house.table.hint : '',
      x: target.x,
      y: target.y - 49,
      until: this.elapsed + (state.ready ? 3 : 1.3),
    };
    this.sound.play(correct ? 'gift' : 'swap');
  }

  wakeUp(cause) {
    this.mode = 'caught';
    this.attempts++;
    this.publish();
    this.renderFrame();
    this.sound.play(cause === 'dog' ? 'bark' : cause === 'train' ? 'whistle' : 'caught');
    const message = {
      dog: ['The dog barked!', 'Sneak near the dog. When it pricks up its ears, stop moving until it falls asleep.'],
      train: ['The whistle blew!', 'Jump over the toy train as it rolls toward you. Watch the ends of the track where it turns around.'],
      light: ['The light caught you!', 'Wait for the beam to pass or crouch behind the log crates.'],
      noise: ['You woke someone!', 'Sneak to quiet your footsteps and soften your landings.'],
      miss: ['What a thump!', 'Release in the green to land a quiet toss. You can also walk up and deliver by hand.'],
    }[cause];
    this.ui.dialog({
      kicker: 'Household awake',
      title: message[0],
      copy: message[1],
      action: 'Retry house',
      next: () => this.startHouse(),
    });
  }

  finishHouse() {
    this.mode = 'treat';
    if (this.state.race) {
      const result = finishRace(this.state);
      this.publish();
      this.renderFrame();
      this.sound.play('treat');
      this.ui.dialog({
        ...result,
        action: 'Race again',
        next: () => this.startHouse(),
      });
      return;
    }
    const { house, beds, runTime, targetTime } = this.state;
    const perfect = beds.every((bed) => bed.parcel === bed.gift);
    const firstTry = this.attempts === 0;
    const fast = runTime <= targetTime;
    const points = this.state.score + 50 + (firstTry ? 50 : 0) + (fast ? 50 : 0);
    this.total += points;
    this.stars += [perfect, firstTry, fast].filter(Boolean).length;
    this.state.score = 0;
    const friendly = this.state.cat.trust === 1;
    if (friendly) this.friends.add(this.index);
    this.ui.visit(this.index);
    this.publish();
    this.renderFrame();
    this.sound.play('treat');

    const condition = effects[house.effect];
    const last = this.index === houses.length - 1;
    this.ui.dialog({
      kicker: friendly ? `${points} points · ♥ ${house.cat.name} joined you` : `House total · ${points} points`,
      title: house.treat,
      copy: condition.message,
      awards: [
        { earned: perfect, label: 'Right gifts' },
        { earned: firstTry, label: 'First try' },
        { earned: fast, label: `${(Math.ceil(runTime * 10) / 10).toFixed(1)} / ${targetTime}s` },
      ],
      action: last ? 'Finish route' : 'Next house',
      next: () => last ? this.finishRoute() : this.nextHouse(),
      fly: last ? null : () => this.startFlight(),
    });
  }

  nextHouse() {
    this.timeBonus = this.flight?.bonus ?? 0;
    this.effect = effects[this.state.house.effect];
    this.index++;
    this.attempts = 0;
    this.startHouse();
  }

  startFlight() {
    this.mode = 'flying';
    this.flight = createFlight(this.index);
    this.flight.layers = drawSky(this.backdrop.context, this.index);
    this.backdrop.refresh();
    this.ui.closeDialog();
    this.ui.flight(houses[this.index + 1]);
    this.renderFlight();
  }

  renderFlight() {
    const camera = this.cameras.main;
    camera.setScroll(0, 0);
    drawFlight(this.foreground.context, this.flight, camera.width, this.reducedMotion.matches);
    this.foreground.refresh();
  }

  updateFlight(dt) {
    const flight = this.flight;
    const { count, time, bonus } = flight;
    const climb = this.commands.take('jump') || this.commands.held('jump');
    advanceFlight(flight, dt, climb);
    if (!flight.time) return;
    if (!time || count !== flight.count) this.ui.flightStatus(flight);
    if (count !== flight.count) this.sound.play(flight.bonus > bonus ? 'bonus' : 'spark');
    this.renderFlight();
    if (!flight.finished) return;
    const destination = houses[this.index + 1];
    this.mode = 'landed';
    this.ui.dialog({
      kicker: `${flight.count} / ${flight.sparks.length} sparks · ${destination.name}`,
      title: flight.bonus ? `+${flight.bonus}s on the clock!` : 'Safe landing',
      copy: `Your time target is ${destination.par + flight.bonus}s. ${effects[this.state.house.effect].message}`,
      action: 'Next house',
      next: () => this.nextHouse(),
    });
  }

  finishRoute() {
    this.mode = 'complete';
    const best = this.ui.complete(this.total);
    this.ui.dialog({
      kicker: `★ ${this.stars} / ${houses.length * 3} stars`,
      title: 'Route complete',
      friends: this.friends,
      copy: `All ${houses.length} houses are tucked in. You scored ${this.total.toLocaleString()} points. ${best}`,
      action: 'Play again',
      next: () => this.restartRoute(),
    });
  }

  restartRoute(raceIndex = this.raceIndex) {
    this.ui.resetRoute();
    this.startRoute(raceIndex);
  }

  togglePause() {
    if (this.mode === 'paused') {
      this.mode = this.flight ? 'flying' : 'playing';
      this.ui.closeDialog();
      return;
    }
    if (this.mode !== 'playing' && this.mode !== 'flying') return;
    this.state.aim = null;
    this.mode = 'paused';
    this.ui.dialog({
      kicker: this.flight ? 'Flight paused' : this.state.race ? 'Race paused' : 'Route paused',
      title: 'Taking a breather?',
      copy: this.flight ? 'Hold to climb and release to dive. Catch five sparks for each extra second in the next house.' :
        this.state.ready ? this.state.house.table.hint : this.state.house.hint,
      action: 'Resume',
      next: () => this.togglePause(),
    });
  }

  publish() {
    const { state } = this;
    const count = state.beds.filter((bed) => bed.delivered).length;
    this.ui.update({
      count,
      race: state.race,
      runTime: state.runTime,
      required: state.beds.length,
      alert: Math.round(state.alert),
      score: this.total + state.score,
      remaining: Math.max(0, Math.ceil(state.targetTime - state.runTime)),
      listening: state.hazards.dog?.listening,
      ready: state.ready,
      target: state.target || state.ranged,
      ranged: !!state.ranged,
      aiming: !!state.aim,
      mixup: this.effect.mixup,
      treatHint: state.house.table.hint,
      playing: this.mode === 'playing',
    });
  }

  renderFrame() {
    this.followSanta();
    drawFrame(this.foreground.context, this.state, this.elapsed * 1000,
      this.reducedMotion.matches, this.ui.isTouch(), this.effect.mixup, this.cameras.main);
    this.foreground.refresh();
  }
}

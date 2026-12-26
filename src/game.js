import { drawFrame, drawHouse } from './art.js';
import { advanceFlight, createFlight } from './flight.js';
import { drawFlight, drawSky } from './flight-art.js';
import { effects, gifts, GROUND, HEIGHT, houses, WIDTH } from './route.js';
import { isIcy, setUpHazards, updateStealth } from './stealth.js';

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

export class NightShift extends Phaser.Scene {
  constructor() {
    super('night-shift');
  }

  init({ input, ui, sound }) {
    this.commands = input;
    this.ui = ui;
    this.sound = sound;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  }

  create() {
    this.backdrop = this.textures.createCanvas('house', WIDTH, HEIGHT);
    this.foreground = this.textures.createCanvas('actors', WIDTH, HEIGHT);
    this.add.image(0, 0, 'house').setOrigin(0);
    this.add.image(0, 0, 'actors').setOrigin(0);
    this.startRoute();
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

  startRoute() {
    this.index = 0;
    this.total = 0;
    this.stars = 0;
    this.attempts = 0;
    this.timeBonus = 0;
    this.effect = effects.fresh;
    this.startHouse();
  }

  startHouse() {
    this.flight = null;
    const house = houses[this.index];
    this.commands.clear();
    this.state = {
      house,
      hazards: setUpHazards(house),
      beds: house.beds.map((bed, index) => ({
        ...bed,
        delivered: false,
        parcel: this.effect.mixup && index % 2 === 0 ? (bed.gift + 1) % gifts.length : bed.gift,
      })),
      player: { x: SPAWN_X, y: GROUND, vx: 0, vy: 0, facing: 1, grounded: true, platform: ground },
      target: null,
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
    this.surfaces = [...house.layout, ground].sort((a, b) => a.y - b.y);
    this.mode = 'playing';
    this.elapsed = 0;
    this.ui.closeDialog();
    this.ui.house(this.index, house, this.effect);
    drawHouse(this.backdrop.context, house);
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
    this.elapsed += dt;
    const state = this.state;
    if (state.notice && state.notice.until < this.elapsed) state.notice = null;

    this.move(dt);
    if (this.mode !== 'playing') return;
    this.findTarget();
    if (this.commands.take('swap')) this.swapGift();
    if (this.commands.take('interact')) this.interact();
    if (this.mode !== 'playing') return;
    this.publish();
    this.renderFrame();
  }

  move(dt) {
    const state = this.state;
    const player = state.player;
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
    if (state.runTime || direction || jump) state.runTime += dt;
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
        player.vy = 35;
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
    let landed = false;
    let impact = 0;
    if (player.vy >= 0) {
      const surface = this.surfaces.find((platform) =>
        overSurface(player, platform) &&
        previousY <= platform.y && player.y >= platform.y);
      if (surface) {
        landed = !player.grounded;
        impact = player.vy;
        player.y = surface.y;
        player.vy = 0;
        player.platform = surface;
      } else {
        player.platform = null;
      }
    } else {
      player.platform = null;
    }
    player.grounded = !!player.platform;
    if (landed && impact > 165) this.sound.play(sneak ? 'softLand' : 'land');
    const caught = updateStealth(state, this.effect, dt, this.elapsed, landed ? impact : 0, this.sound);
    if (caught) this.wakeUp(caught);
  }

  findTarget() {
    const { player, beds, ready, house } = this.state;
    this.state.target = null;
    if (!player.grounded) return;
    this.state.target = beds.find((bed) => !bed.delivered &&
      Math.abs(bed.x - player.x) <= 20 && bed.y === player.y) || null;
    if (ready && player.y === house.table.y && Math.abs(house.table.x - player.x) <= 22) this.state.target = 'treat';
  }

  swapGift() {
    const { target } = this.state;
    if (!this.effect.mixup || !target || target === 'treat') return;
    target.parcel = (target.parcel + 1) % gifts.length;
    this.sound.play('swap');
  }

  interact() {
    const state = this.state;
    const { target } = state;
    if (!target) return;
    if (target === 'treat') {
      this.finishHouse();
      return;
    }

    const correct = target.gift === target.parcel;
    target.delivered = true;
    if (correct) target.sparkleAt = this.elapsed * 1000;
    state.target = null;
    state.score += correct ? 100 : 35;
    state.ready = state.beds.every((bed) => bed.delivered);
    state.notice = {
      text: correct ? '+100  NICE DELIVERY' : '+35  WRONG GIFT',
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
    const { house, beds, runTime, targetTime } = this.state;
    const perfect = beds.every((bed) => bed.parcel === bed.gift);
    const firstTry = this.attempts === 0;
    const fast = runTime <= targetTime;
    const points = this.state.score + 50 + (firstTry ? 50 : 0) + (fast ? 50 : 0);
    this.total += points;
    this.stars += [perfect, firstTry, fast].filter(Boolean).length;
    this.state.score = 0;
    this.ui.visit(this.index);
    this.publish();
    this.renderFrame();
    this.sound.play('treat');

    const condition = effects[house.effect];
    const last = this.index === houses.length - 1;
    this.ui.dialog({
      kicker: `House total · ${points} points`,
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
      copy: `All five houses are tucked in. You scored ${this.total.toLocaleString()} points. ${best}`,
      action: 'Play again',
      next: () => this.restartRoute(),
    });
  }

  restartRoute() {
    this.ui.resetRoute();
    this.startRoute();
  }

  togglePause() {
    if (this.mode === 'paused') {
      this.mode = this.flight ? 'flying' : 'playing';
      this.ui.closeDialog();
      return;
    }
    if (this.mode !== 'playing' && this.mode !== 'flying') return;
    this.mode = 'paused';
    this.ui.dialog({
      kicker: this.flight ? 'Flight paused' : 'Route paused',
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
      required: state.beds.length,
      alert: Math.round(state.alert),
      score: this.total + state.score,
      remaining: Math.max(0, Math.ceil(state.targetTime - state.runTime)),
      listening: state.hazards.dog?.listening,
      ready: state.ready,
      target: state.target,
      mixup: this.effect.mixup,
      treatHint: state.house.table.hint,
      playing: this.mode === 'playing',
    });
  }

  renderFrame() {
    this.followSanta();
    drawFrame(this.foreground.context, this.state, this.elapsed * 1000,
      this.reducedMotion.matches, this.ui.isTouch(), this.effect.mixup);
    this.foreground.refresh();
  }
}

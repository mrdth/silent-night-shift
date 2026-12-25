import { drawFrame, drawHouse } from './art.js';
import { effects, gifts, GROUND, HEIGHT, houses, WIDTH } from './route.js';

const GRAVITY = 560;
const JUMP_SPEED = 241;
const SPAWN_X = 52;
const ground = { x: 0, y: GROUND, w: WIDTH };

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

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

  startRoute() {
    this.index = 0;
    this.total = 0;
    this.attempts = 0;
    this.effect = effects.fresh;
    this.startHouse();
  }

  startHouse() {
    const house = houses[this.index];
    this.commands.clear();
    this.state = {
      house,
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
      score: 0,
      notice: null,
    };
    this.surfaces = [ground, ...house.layout];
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
    if (this.mode !== 'playing') return;
    const dt = Math.min(.035, delta / 1000);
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
    const grip = sneak ? 1 : this.effect.grip;
    const steering = (player.grounded ? (direction ? 870 : 1040) : 580) * grip;
    state.sneak = sneak;

    if (direction) player.facing = direction;
    player.vx = moveTowards(player.vx, direction * speed + sway, steering * dt);
    player.x = clamp(player.x + player.vx * dt, 8, 548);

    if (this.commands.take('jump') && player.grounded) {
      if (this.commands.held('down') && player.platform !== ground) {
        player.y += 2;
        player.vy = 35;
      } else {
        player.vy = -JUMP_SPEED;
        this.sound.play('jump');
      }
      player.grounded = false;
    }

    const previousY = player.y;
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    let landed = false;
    let impact = 0;
    if (player.vy >= 0) {
      const surface = this.surfaces.find((platform) =>
        player.x > platform.x - 3 &&
        player.x < platform.x + platform.w + 3 &&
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
    this.updateNoise(dt, landed, impact);
  }

  updateNoise(dt, landed, impact) {
    const { player, beds, house, sneak } = this.state;
    let proximity = 0;
    for (const bed of beds) {
      if (Math.abs(player.y - bed.y) > 18) continue;
      const distance = Math.abs(player.x - (bed.x + bed.direction * 27));
      proximity = Math.max(proximity, 1 - distance / 72);
    }

    const creak = player.platform?.style !== 'shelf' && player.platform?.style !== 'dresser' &&
      house.creaks.some((board) => player.x >= board.x && player.x < board.x + board.w);
    const running = player.grounded && Math.abs(player.vx) > 30 && !sneak;
    const footfall = running ? (creak ? 138 : 99) * proximity : 0;
    const landing = landed && impact > 135 ? (impact - 120) * .17 * proximity * (sneak ? .25 : 1) : 0;
    this.state.noise = clamp(this.state.noise + (footfall * this.effect.noise - 26) * dt + landing * this.effect.noise, 0, 100);
    if (landed && impact > 165) this.sound.play(sneak ? 'softLand' : 'land');
    if (this.state.noise >= 100) this.wakeUp();
  }

  findTarget() {
    const { player, beds, ready, house } = this.state;
    this.state.target = null;
    if (!player.grounded) return;
    this.state.target = beds.find((bed) => !bed.delivered &&
      Math.abs(bed.x - player.x) <= 20 && bed.y === player.y) || null;
    if (ready && player.y === GROUND && Math.abs(house.table - player.x) <= 22) this.state.target = 'treat';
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
    state.target = null;
    state.score += correct ? 100 : 35;
    state.ready = state.beds.every((bed) => bed.delivered);
    state.notice = {
      text: correct ? '+100  NICE DELIVERY' : '+35  WRONG GIFT',
      x: target.x,
      y: target.y - 49,
      until: this.elapsed + 1.3,
    };
    this.sound.play(correct ? 'gift' : 'swap');
  }

  wakeUp() {
    this.mode = 'caught';
    this.attempts++;
    this.publish();
    this.renderFrame();
    this.sound.play('caught');
    this.ui.dialog({
      kicker: 'Household awake',
      title: 'You woke someone!',
      copy: 'Hold Shift to sneak near beds. Sneaking also softens your landings.',
      action: 'Retry house',
      next: () => this.startHouse(),
    });
  }

  finishHouse() {
    this.mode = 'treat';
    const gentle = this.attempts === 0;
    const bonus = gentle ? 100 : 50;
    this.total += this.state.score + bonus;
    this.state.score = 0;
    this.ui.visit(this.index);
    this.publish();
    this.renderFrame();
    this.sound.play('treat');

    const { house } = this.state;
    const condition = effects[house.effect];
    const last = this.index === houses.length - 1;
    this.ui.dialog({
      kicker: gentle ? 'House clear · +100 with quiet bonus' : 'House clear · +50',
      title: house.treat,
      copy: condition.message,
      action: last ? 'Finish route' : 'Next house',
      next: () => {
        if (last) {
          this.finishRoute();
        } else {
          this.index++;
          this.attempts = 0;
          this.effect = condition;
          this.startHouse();
        }
      },
    });
  }

  finishRoute() {
    this.mode = 'complete';
    this.ui.complete();
    this.ui.dialog({
      kicker: 'North Pole Dispatch',
      title: 'Route complete',
      copy: `All five houses are tucked in. Your final score is ${this.total.toLocaleString()}.`,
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
      this.mode = 'playing';
      this.ui.closeDialog();
      return;
    }
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    this.ui.dialog({
      kicker: 'Route paused',
      title: 'Taking a breather?',
      copy: 'The stockings will be here when you’re ready.',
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
      noise: Math.round(state.noise),
      score: this.total + state.score,
      ready: state.ready,
      target: state.target,
      mixup: this.effect.mixup,
      notice: state.notice,
      playing: this.mode === 'playing',
    });
  }

  renderFrame() {
    drawFrame(this.foreground.context, this.state, this.elapsed * 1000,
      this.reducedMotion.matches, this.ui.isTouch());
    this.foreground.refresh();
  }
}

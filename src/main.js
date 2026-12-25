import { drawTitle } from './art.js';
import { NightShift } from './game.js';
import { gifts, HEIGHT, houses, WIDTH } from './route.js';

const select = (id) => document.getElementById(id);
const titleScreen = select('title-screen');
const gameScreen = select('game-screen');
const playButton = select('play');
const board = select('game');
const overlay = select('overlay');
const pauseButton = select('pause');
const overviewButton = select('overview');
const restartButton = select('restart');
const soundButton = select('sound');
const route = select('route');
const noise = select('noise');
const objective = select('objective');
const condition = select('condition');
const parcel = select('parcel');
const touchControls = select('touch-controls');
const movementPad = select('movement-pad');
const touchSneak = select('touch-sneak');
const touchSwap = select('touch-swap');
const touchDevice = matchMedia('(pointer: coarse)');
const touchLayout = matchMedia('(pointer: coarse), (max-width: 620px)');
let gameScene;
let audio;
let muted = true;
let touchSneaking = false;
let overview = false;

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}

const routeStops = houses.map((house) => {
  const stop = document.createElement('li');
  stop.title = house.name;
  stop.append(icon('house'), house.short);
  route.append(stop);
  return stop;
});

const keyActions = new Map([
  ['ArrowLeft', 'left'], ['KeyA', 'left'],
  ['ArrowRight', 'right'], ['KeyD', 'right'],
  ['Space', 'jump'], ['ArrowUp', 'jump'], ['KeyW', 'jump'],
  ['ShiftLeft', 'sneak'], ['ShiftRight', 'sneak'], ['KeyS', 'sneak'],
  ['ArrowDown', 'down'], ['KeyE', 'interact'], ['KeyQ', 'swap'],
]);
const heldKeys = new Map();
const heldPointers = new Map();
const oneShotActions = new Set(['jump', 'drop', 'interact', 'swap']);
const pending = new Set();
const directionButtons = [...movementPad.querySelectorAll('[data-action]')];

function setTouchSneak(sneaking) {
  touchSneaking = sneaking;
  touchSneak.setAttribute('aria-pressed', String(sneaking));
}

function showHeldDirections() {
  const directions = new Set(heldPointers.values());
  for (const button of directionButtons) button.toggleAttribute('data-held', directions.has(button.dataset.action));
}

function queue(action) {
  if (oneShotActions.has(action)) pending.add(action);
}

const input = {
  held(action) {
    return (action === 'sneak' && touchSneaking) || [...heldKeys.values(), ...heldPointers.values()].includes(action);
  },
  take(action) {
    return pending.delete(action);
  },
  clear() {
    heldKeys.clear();
    heldPointers.clear();
    pending.clear();
    showHeldDirections();
  },
};

window.addEventListener('keydown', (event) => {
  if (!gameScene || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'Escape') {
    event.preventDefault();
    if (!event.repeat) gameScene.togglePause();
    return;
  }

  if (!overlay.hidden) {
    if (event.code === 'Tab') {
      event.preventDefault();
      select('overlay-options').querySelector('button')?.focus();
    }
    return;
  }
  if (event.target instanceof HTMLButtonElement) return;
  const action = keyActions.get(event.code);
  if (!action) return;
  event.preventDefault();
  if (event.repeat) return;
  heldKeys.set(event.code, action);
  queue(action);
});
window.addEventListener('keyup', (event) => heldKeys.delete(event.code));
window.addEventListener('blur', () => input.clear());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) input.clear();
});
for (const button of document.querySelectorAll('[data-action]')) {
  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !overlay.hidden) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    const action = button.dataset.action;
    heldPointers.set(event.pointerId, action);
    showHeldDirections();
    queue(action);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(name, (event) => {
      if (heldPointers.delete(event.pointerId)) showHeldDirections();
    });
  }
  button.addEventListener('click', (event) => {
    if (event.detail === 0 && overlay.hidden) queue(button.dataset.action);
  });
}
movementPad.addEventListener('pointermove', (event) => {
  if (!heldPointers.has(event.pointerId)) return;
  const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('button');
  const action = directionButtons.includes(button) ? button.dataset.action : null;
  if (heldPointers.get(event.pointerId) !== action) {
    heldPointers.set(event.pointerId, action);
    showHeldDirections();
  }
});
touchSneak.addEventListener('click', () => {
  if (overlay.hidden) setTouchSneak(!touchSneaking);
});
board.addEventListener('pointerdown', () => board.focus({ preventScroll: true }));

function syncGameView() {
  if (!gameScene || !board.clientHeight) return;
  const mobile = touchLayout.matches;
  const visibleWidth = mobile ? Math.round(board.clientWidth * HEIGHT / board.clientHeight) : WIDTH;
  const canFollow = visibleWidth < WIDTH;
  overviewButton.hidden = !canFollow;
  gameScene.resizeView(canFollow && !overview ? visibleWidth : WIDTH);
}

const viewObserver = new ResizeObserver(syncGameView);
touchLayout.addEventListener('change', () => {
  if (!touchLayout.matches) setTouchSneak(false);
  syncGameView();
});
overviewButton.addEventListener('click', () => {
  if (!overlay.hidden) return;
  overview = !overview;
  overviewButton.setAttribute('aria-pressed', String(overview));
  overviewButton.title = overview ? 'Follow Santa' : 'Show the whole house';
  syncGameView();
  board.focus({ preventScroll: true });
});

const soundProfiles = {
  jump: [130, 210, .07, .026, 'sine'],
  land: [73, 38, .085, .09, 'triangle'],
  softLand: [73, 38, .07, .025, 'sine'],
  swap: [370, 280, .07, .055, 'triangle'],
  gift: [630, 940, .16, .066, 'sine'],
  treat: [430, 710, .26, .07, 'sine'],
  caught: [180, 67, .32, .08, 'triangle'],
  creak: [115, 63, .115, .045, 'triangle'],
  bell: [840, 813, .31, .085, 'sine'],
  bark: [205, 99, .19, .086, 'square'],
};
const sound = {
  play(name) {
    if (muted || !audio || audio.state !== 'running') return;
    const [start, end, seconds, volume, type] = soundProfiles[name];
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + seconds);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, now + seconds);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds);
  },
};

soundButton.addEventListener('click', async () => {
  muted = !muted;
  if (!muted) {
    try {
      audio ??= new AudioContext();
      await audio.resume();
    } catch {
      muted = true;
    }
  }
  soundButton.setAttribute('aria-pressed', String(!muted));
  soundButton.setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound');
  soundButton.replaceChildren(icon(muted ? 'muted' : 'sound'), label(muted ? 'Sound off' : 'Sound on'));
  if (!muted) sound.play('swap');
  if (!gameScreen.hidden) board.focus({ preventScroll: true });
});
pauseButton.addEventListener('click', () => gameScene?.togglePause());
restartButton.addEventListener('click', () => {
  gameScene?.restartRoute();
  board.focus({ preventScroll: true });
});

function label(value) {
  const node = document.createElement('span');
  node.textContent = value;
  return node;
}

function setText(node, value) {
  if (node.textContent !== value) node.textContent = value;
}

function setPause(paused) {
  pauseButton.setAttribute('aria-label', paused ? 'Resume game' : 'Pause game');
  pauseButton.title = paused ? 'Resume (Esc)' : 'Pause (Esc)';
  pauseButton.replaceChildren(icon(paused ? 'play' : 'pause'));
}

const ui = {
  isTouch() {
    return touchDevice.matches;
  },
  connect(scene) {
    gameScene = scene;
    restartButton.hidden = false;
    if (this.isTouch()) board.setAttribute('aria-label', 'Game board. Use the on-screen controls to move, sneak, jump, and interact.');
    viewObserver.observe(board);
    syncGameView();
  },
  house(index, house, effect) {
    setTouchSneak(false);
    select('house-count').replaceChildren(String(index + 1).padStart(2, '0') + ' ', label('/ ' + String(houses.length).padStart(2, '0')));
    setText(select('house-name'), house.name);
    setText(condition, effect.name);
    condition.title = effect.message || 'Current treat effect';
    board.style.setProperty('--haze', `${effect.haze}px`);
    routeStops.forEach((stop, stopIndex) => {
      if (stopIndex === index) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
    });
    touchSwap.hidden = !effect.mixup;
  },
  resetRoute() {
    for (const [index, stop] of routeStops.entries()) {
      stop.classList.remove('visited');
      stop.replaceChildren(icon('house'), houses[index].short);
    }
  },
  visit(index) {
    const stop = routeStops[index];
    stop.classList.add('visited');
    stop.replaceChildren(icon('check'), houses[index].short);
  },
  update({ count, required, alert: level, score, ready, target, mixup, notice, warning, hint, treatHint, playing }) {
    setText(select('stockings'), `${count} / ${required}`);
    setText(select('score'), String(score).padStart(4, '0'));
    if (noise.getAttribute('aria-valuenow') !== String(level)) {
      noise.setAttribute('aria-valuenow', String(level));
      for (const [index, bar] of Array.from(noise.children).entries()) {
        bar.classList.toggle('lit', level > index * 100 / noise.children.length);
      }
    }
    const showParcel = playing && mixup && target && target !== 'treat';
    const interact = this.isTouch() ? 'Tap Use' : 'Press E';
    parcel.hidden = !showParcel;
    if (showParcel) {
      const swap = this.isTouch() ? 'tap Swap' : 'Q to swap';
      setText(parcel, `Holding ${gifts[target.parcel].name} · ${swap}`);
      parcel.classList.toggle('wrong', target.parcel !== target.gift);
    }

    const isWarning = playing && !!warning && !target;
    objective.parentElement.classList.toggle('warning', isWarning);
    if (!playing) {
      setText(objective, level >= 100 ? 'Santa was caught.' : 'House complete.');
    } else if (target === 'treat') {
      setText(objective, `${interact} to take the treat.`);
    } else if (target) {
      setText(objective, mixup ? `${interact} to deliver. This stocking needs ${gifts[target.gift].name}.` : `${interact} to fill this stocking.`);
    } else if (isWarning) {
      setText(objective, warning);
    } else if (ready) {
      setText(objective, `Stockings filled! ${treatHint}`);
    } else if (notice) {
      setText(objective, notice.text.includes('WRONG') ? 'Wrong gift delivered. Earned 35 points.' : 'Gift delivered. Earned 100 points.');
    } else {
      setText(objective, hint);
    }
  },
  complete() {
    setText(objective, 'Route complete. All five houses visited.');
    setText(condition, 'Hot cocoa · route complete');
    for (const stop of routeStops) stop.removeAttribute('aria-current');
  },
  dialog({ kicker, title, copy, action, next }) {
    input.clear();
    setText(select('overlay-kicker'), kicker);
    setText(select('overlay-title'), title);
    setText(select('overlay-copy'), copy);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'primary-button';
    button.textContent = action;
    button.addEventListener('click', next, { once: true });
    select('overlay-options').replaceChildren(button);
    overlay.hidden = false;
    board.inert = true;
    touchControls.inert = true;
    setPause(gameScene.mode === 'paused');
    button.focus({ preventScroll: true });
  },
  closeDialog() {
    const wasOpen = !overlay.hidden;
    overlay.hidden = true;
    board.inert = false;
    touchControls.inert = false;
    setPause(false);
    if (wasOpen) board.focus({ preventScroll: true });
  },
};

playButton.addEventListener('click', () => {
  document.body.classList.add('playing');
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  window.scrollTo(0, 0);
  board.focus({ preventScroll: true });

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: board,
    width: WIDTH,
    height: HEIGHT,
    pixelArt: true,
    roundPixels: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    fps: { target: 60 },
  });

  game.scene.add('night-shift', NightShift, true, { input, ui, sound });
}, { once: true });

drawTitle(select('title-art').getContext('2d'), houses[0]);
playButton.disabled = false;

import { catPortrait, groupPortrait } from './cat-art.js';
import { drawHouse, drawTitle, painter } from './art.js';
import { NightShift } from './game.js';
import { gap, raceInfo, seconds } from './race.js';
import { gifts, HEIGHT, houses, perfectScore, WIDTH } from './route.js';

const select = (id) => document.getElementById(id);
const titleScreen = select('title-screen');
const gameScreen = select('game-screen');
const playButton = select('play');
const board = select('game');
const overlay = select('overlay');
const overlayCopy = select('overlay-copy');
const menuActions = select('menu-actions');
const pauseButton = select('pause');
const fullscreenButton = select('fullscreen');
const fullscreenFeedback = select('fullscreen-feedback');
const overviewButton = select('overview');
const restartButton = select('restart');
const soundButtons = document.querySelectorAll('[data-sound-toggle]');
const route = select('route');
const picker = select('race-picker');
const raceStart = select('race-start');
const score = select('score');
const splits = select('splits');
const noise = select('noise');
const bonusTime = select('bonus-time');
const presentStat = select('present-stat');
const carriedPresent = select('carried-present');
const neededPresent = select('needed-present');
const interactionStatus = select('interaction-status');
const rotateHint = select('rotate-hint');
const touchControls = select('touch-controls');
const movementPad = select('movement-pad');
const touchSneak = select('touch-sneak');
const touchSwap = select('touch-swap');
const flightPad = select('flight-pad');
const boardLabel = board.getAttribute('aria-label');
const sparkMeter = select('spark-meter');
const touchDevice = matchMedia('(pointer: coarse)');
const touchLayout = matchMedia('(pointer: coarse), (max-width: 620px)');
const portrait = matchMedia('(orientation: portrait)');
const bestScoreKey = 'silent-night-shift.best';
let gameScene;
let audio;
let muted = true;
let touchSneaking = false;
let overview = false;

function readBestScore() {
  try {
    const score = Number(localStorage.getItem(bestScoreKey));
    return Number.isSafeInteger(score) && score > 0 ? score : 0;
  } catch {
    return 0;
  }
}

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
  const portrait = document.createElement('canvas');
  portrait.width = 21;
  portrait.height = 16;
  portrait.setAttribute('aria-hidden', 'true');
  catPortrait(painter(portrait.getContext('2d')), house.cat.coat);
  const name = label(house.short);
  name.prepend(icon('house'));
  stop.title = `Sneak beside ${house.cat.name} at ${house.name} for quieter steps.`;
  stop.append(name, portrait, label(house.cat.name));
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
  startsRace() {
    return this.held('left') || this.held('right') || pending.has('jump') ||
      pending.has('interact') || pending.has('swap');
  },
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
  if (!gameScene || picker.open || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'Escape') {
    if (isFullscreen()) return;
    event.preventDefault();
    if (!event.repeat) gameScene.togglePause();
    return;
  }

  if (!overlay.hidden) {
    if (event.code === 'Tab') {
      event.preventDefault();
      const buttons = [...overlay.querySelectorAll('button:enabled')].filter((button) => !button.closest('[hidden]'));
      const current = buttons.indexOf(document.activeElement);
      const next = current < 0 ? 0 : (current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    }
    return;
  }
  if (event.target instanceof HTMLButtonElement && event.target !== flightPad) return;
  const action = keyActions.get(event.code);
  if (!action) return;
  event.preventDefault();
  if (event.repeat) return;
  heldKeys.set(event.code, action);
  queue(action);
});
window.addEventListener('keyup', (event) => {
  if (heldKeys.get(event.code) === 'interact') pending.add('release');
  heldKeys.delete(event.code);
});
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
      if (name === 'pointerup' && heldPointers.get(event.pointerId) === 'interact') pending.add('release');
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
  overviewButton.hidden = !canFollow || !!gameScene.flight;
  gameScene.resizeView(canFollow && (!overview || gameScene.flight) ? visibleWidth : WIDTH);
}

function isFullscreen() {
  return (document.fullscreenElement ?? document.webkitFullscreenElement) === gameScreen;
}

function canFullscreen() {
  return (document.fullscreenEnabled && !!gameScreen.requestFullscreen) ||
    (document.webkitFullscreenEnabled && !!gameScreen.webkitRequestFullscreen);
}

function syncFullscreen() {
  const active = isFullscreen();
  fullscreenButton.disabled = !active && !canFullscreen();
  setText(fullscreenButton.querySelector('span'), active ? 'Exit fullscreen' :
    fullscreenButton.disabled ? 'Fullscreen unavailable' : 'Fullscreen');
  syncGameView();
}

async function toggleFullscreen(showError = false) {
  fullscreenFeedback.hidden = true;
  try {
    if (isFullscreen()) {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.webkitExitFullscreen();
    } else if (document.fullscreenEnabled && gameScreen.requestFullscreen) {
      await gameScreen.requestFullscreen({ navigationUI: 'hide' });
    } else {
      await gameScreen.webkitRequestFullscreen();
    }
  } catch {
    fullscreenFeedback.hidden = !showError;
  }
  syncFullscreen();
}

fullscreenButton.addEventListener('click', () => toggleFullscreen(true));
for (const event of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(event, syncFullscreen);
portrait.addEventListener('change', () => {
  if (!portrait.matches) rotateHint.hidden = true;
});

const viewObserver = new ResizeObserver(syncGameView);
touchLayout.addEventListener('change', () => {
  if (!touchLayout.matches) setTouchSneak(false);
  setPause(gameScene?.mode === 'paused');
  syncGameView();
});
overviewButton.addEventListener('click', () => {
  if (gameScene?.mode !== 'paused') return;
  overview = !overview;
  overviewButton.setAttribute('aria-pressed', String(overview));
  setText(overviewButton.querySelector('span'), overview ? 'Follow Santa' : 'Whole house');
  syncGameView();
  gameScene.togglePause();
});

const soundProfiles = {
  meow: [840, 395, .36, .055, 'triangle'],
  jump: [130, 210, .07, .026, 'sine'],
  land: [73, 38, .085, .09, 'triangle'],
  softLand: [73, 38, .07, .025, 'sine'],
  swap: [370, 280, .07, .055, 'triangle'],
  gift: [630, 940, .16, .066, 'sine'],
  aim: [890, 1080, .075, .03, 'sine'],
  toss: [240, 800, .21, .035, 'sine'],
  thud: [143, 39, .22, .12, 'triangle'],
  treat: [430, 710, .26, .07, 'sine'],
  caught: [180, 67, .32, .08, 'triangle'],
  creak: [115, 63, .115, .045, 'triangle'],
  bell: [840, 813, .31, .085, 'sine'],
  bark: [205, 99, .19, .086, 'square'],
  sniff: [230, 340, .14, .045, 'triangle'],
  whistle: [980, 675, .38, .052, 'sine'],
  spark: [750, 1340, .12, .044, 'sine'],
  bonus: [920, 1960, .31, .055, 'sine'],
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

async function toggleSound() {
  muted = !muted;
  if (!muted) {
    try {
      audio ??= new AudioContext();
      await audio.resume();
    } catch {
      muted = true;
    }
  }
  for (const button of soundButtons) {
    button.setAttribute('aria-pressed', String(!muted));
    button.setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound');
    button.replaceChildren(icon(muted ? 'muted' : 'sound'), label(muted ? 'Sound off' : 'Sound on'));
  }
  if (!muted) sound.play('swap');
  if (!gameScreen.hidden && overlay.hidden) board.focus({ preventScroll: true });
}
for (const button of soundButtons) button.addEventListener('click', toggleSound);
pauseButton.addEventListener('click', () => gameScene?.togglePause());
function restartRoute() {
  gameScene?.restartRoute();
  board.focus({ preventScroll: true });
}
restartButton.addEventListener('click', restartRoute);
select('menu-restart').addEventListener('click', restartRoute);

function label(value) {
  const node = document.createElement('span');
  node.textContent = value;
  return node;
}

function setText(node, value) {
  if (node.textContent !== value) node.textContent = value;
}

function showRaces() {
  let wins = 0;
  const cards = houses.map((house, index) => {
    const { personal, staffTime, best } = raceInfo(house);
    if (personal) wins++;
    const card = document.createElement('button');
    const preview = document.createElement('canvas');
    preview.width = WIDTH;
    preview.height = HEIGHT;
    preview.setAttribute('aria-hidden', 'true');
    drawHouse(preview.getContext('2d'), house, true);
    const name = document.createElement('strong');
    name.textContent = house.name;
    if (personal) {
      card.classList.add('won');
      name.prepend(icon('star'));
    }
    card.append(preview, name, label('Staff ' + seconds(staffTime)), label('Best ' + (best ? seconds(best) : '—')));
    card.addEventListener('click', () => play(index));
    return card;
  });
  select('race-houses').replaceChildren(...cards);
  setText(select('race-count'), wins + ' / ' + houses.length + ' ghosts beaten');
  if (gameScene) gameScreen.append(picker);
  picker.showModal();
  cards[gameScene?.raceIndex ?? 0].focus();
}

select('races').addEventListener('click', showRaces);
select('close-picker').addEventListener('click', () => picker.close());
select('full-route').addEventListener('click', () => play(null));

function setupRace(race, effect) {
  gameScreen.classList.toggle('racing', !!race);
  select('race-panel').hidden = !race;
  raceStart.hidden = !race;
  score.previousElementSibling.textContent = race ? 'Ghost' : 'Score';
  bonusTime.previousElementSibling.textContent = race ? 'Race' : '★';
  const restart = race ? 'Restart race' : 'Restart route';
  restartButton.title = restart;
  select('menu-restart').setAttribute('aria-label', restart);
  if (!race) return;
  setText(raceStart.firstElementChild, race.personal ? 'Race your best · Move to start' : 'Beat the ghost · Move to start');
  setText(raceStart.lastElementChild, effect.name);
  setText(select('rival'), race.personal ? 'Racing your best run' : 'Racing the staff ghost');
  splits.replaceChildren(...[...race.ghost.splits, race.target].map((time, i) => {
    const column = document.createElement('div');
    const heading = i === race.ghost.splits.length ? 'Treat' : 'Gift ' + (i + 1);
    column.append(label(heading), label(seconds(time)), label('—'));
    return column;
  }));
}

function raceClock(race, runTime) {
  const ticks = Math.round(runTime * 100);
  if (runTime && !raceStart.hidden) raceStart.hidden = true;
  setText(bonusTime, seconds(ticks));
  setText(score, seconds(race.target));
  setText(select('race-best'), 'Personal best · ' + (race.best ? seconds(race.best) : '—'));
  for (let i = 0; i < splits.children.length; i++) {
    const column = splits.children[i];
    const time = race.splits[i] ?? race.finish;
    if (time == null || column.dataset.done) continue;
    const delta = time - (race.ghost.splits[i] ?? race.target);
    column.dataset.done = delta > 0 ? 'behind' : 'ahead';
    setText(column.lastElementChild, gap(delta));
  }
}

function setPause(paused) {
  const mobile = touchLayout.matches;
  const showMenu = mobile && paused;
  pauseButton.setAttribute('aria-label', mobile ? 'Game menu' : paused ? 'Resume game' : 'Pause game');
  pauseButton.setAttribute('aria-expanded', String(paused));
  pauseButton.title = mobile ? 'Game menu' : paused ? 'Resume (Esc)' : 'Pause (Esc)';
  if (mobile) pauseButton.replaceChildren(icon('menu'), label('Menu'));
  else pauseButton.replaceChildren(icon(paused ? 'play' : 'pause'));
  menuActions.hidden = !showMenu;
  fullscreenFeedback.hidden = true;
  if (paused) setText(select('overlay-title'), showMenu ? 'Game menu' : 'Taking a breather?');
}

const ui = {
  isTouch() {
    return touchDevice.matches;
  },
  connect(scene) {
    gameScene = scene;
    restartButton.hidden = false;
    viewObserver.observe(board);
    syncFullscreen();
  },
  house(index, house, effect, friendCount, race) {
    setupRace(race, effect);
    this.setFlightView(false);
    routeStops[index].classList.remove('friendly');
    this.friendCount(friendCount);
    const sneak = this.isTouch() ? 'Tap Sneak' : 'Hold Shift';
    setText(select('cat-tip'), `${sneak} beside ${house.cat.name} for quieter steps.`);
    setTouchSneak(false);
    select('house-count').replaceChildren(String(index + 1).padStart(2, '0') + ' ', label('/ ' + String(houses.length).padStart(2, '0')));
    setText(select('house-name'), house.name);
    presentStat.hidden = index < 2;
    select('needed-present-stat').hidden = !effect.mixup;
    board.style.setProperty('--haze', `${effect.haze}px`);
    routeStops.forEach((stop, stopIndex) => {
      if (stopIndex === index) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
    });
    touchSwap.hidden = !effect.mixup;
    touchControls.classList.toggle('between-floors', !!house.lifts);
  },
  setFlightView(flying) {
    gameScreen.classList.toggle('flying', flying);
    flightPad.hidden = select('flight-heading').hidden = select('flight-stats').hidden = !flying;
    touchControls.hidden = select('house-heading').hidden = select('house-stats').hidden = flying;
    const control = this.isTouch() ? 'anywhere' : 'Space';
    board.setAttribute('aria-label', flying ? `Hold ${control} to climb. Release to dive. Catch five sparks for an extra second.` :
      this.isTouch() ? 'Game board. Use the on-screen controls to move, sneak, jump, and interact.' : boardLabel);
    syncGameView();
  },
  flight(destination) {
    for (const stop of routeStops) stop.removeAttribute('aria-current');
    this.setFlightView(true);
    board.style.setProperty('--haze', '0px');
    setText(select('destination'), destination.name);
    sparkMeter.replaceChildren(...gameScene.flight.sparks.map(() => icon('star')));
    this.flightStatus(gameScene.flight);
  },
  flightStatus({ time, count, bonus, sparks }) {
    select('flight-hint').hidden = time > 0;
    setText(select('sparks'), `${count} / ${sparks.length}`);
    setText(select('extra-time'), `+${bonus}s`);
    setText(interactionStatus, `${count} sparks, ${bonus} extra seconds.`);
    for (const [index, star] of [...sparkMeter.children].entries()) {
      star.classList.toggle('caught', index < count);
    }
  },
  friendCount(count) {
    setText(select('friend-count'), `♥ ${count} / ${houses.length} cats`);
  },
  friend(index, count) {
    routeStops[index].classList.add('friendly');
    this.friendCount(count);
    setText(select('cat-tip'), `${houses[index].cat.name} is following! Steps and landings make half the noise.`);
  },
  resetRoute() {
    for (const [index, stop] of routeStops.entries()) {
      stop.classList.remove('visited', 'friendly');
      stop.firstElementChild.replaceChildren(icon('house'), houses[index].short);
    }
  },
  visit(index) {
    const stop = routeStops[index];
    stop.classList.add('visited');
    stop.firstElementChild.replaceChildren(icon('check'), houses[index].short);
  },
  update({ count, required, alert: level, score: points, race, runTime, remaining, listening, ready, target, ranged, aiming, mixup, treatHint, playing }) {
    setText(select('stockings'), `${count} / ${required}`);
    if (race) raceClock(race, runTime);
    else {
      setText(score, String(points).padStart(4, '0'));
      setText(bonusTime, remaining ? `${remaining}s bonus` : 'Bonus over');
    }
    bonusTime.parentElement.classList.toggle('expired', !race && !remaining);
    if (noise.getAttribute('aria-valuenow') !== String(level)) {
      noise.setAttribute('aria-valuenow', String(level));
      for (const [index, bar] of Array.from(noise.children).entries()) {
        bar.classList.toggle('lit', level > index * 100 / noise.children.length);
      }
    }
    const stocking = playing && target && target !== 'treat' ? target : null;
    const carried = stocking ? gifts[stocking.parcel].name : '—';
    const needed = stocking ? gifts[stocking.gift].name : '—';
    if (!presentStat.hidden) {
      setText(carriedPresent, carried);
      setText(neededPresent, needed);
      presentStat.classList.toggle('mismatch', carried !== needed);
    }
    if (!playing) {
      setText(interactionStatus, '');
      return;
    }
    const interact = this.isTouch() ? 'Tap Use' : 'Press E';
    let message = '';
    if (listening) {
      message = 'Freeze! The dog is listening.';
    } else if (target === 'treat') {
      message = `${interact} to take the treat.`;
    } else if (ranged) {
      const hint = aiming ? 'Release in the green to throw.' : `Hold ${this.isTouch() ? 'Use' : 'E'} to aim a toss.`;
      message = mixup ? `Needs ${needed}. Holding ${carried}. ${hint}` : hint;
    } else if (target) {
      const swap = this.isTouch() ? 'Tap Swap' : 'Press Q';
      message = mixup
        ? `Needs ${needed}. Holding ${carried}. ${swap} to swap, or ${interact.toLowerCase()} to deliver.`
        : `${interact} to fill this stocking.`;
      if (!mixup && !presentStat.hidden) message += ` Holding ${carried}.`;
    } else if (ready) {
      message = `Stockings filled! ${treatHint}`;
    }
    setText(interactionStatus, message);
  },
  complete(score) {
    for (const stop of routeStops) stop.removeAttribute('aria-current');
    try {
      const best = readBestScore();
      if (score > best) {
        localStorage.setItem(bestScoreKey, String(score));
        return 'New personal best!';
      }
      return `Personal best · ${best.toLocaleString()}.`;
    } catch {
      return '';
    }
  },
  dialog({ kicker, title, copy, awards = [], action, next, fly, friends }) {
    input.clear();
    rotateHint.hidden = true;
    setText(select('overlay-kicker'), kicker);
    setText(select('overlay-title'), title);
    setText(overlayCopy, copy);
    const photo = select('cat-photo');
    photo.hidden = !friends;
    if (friends) {
      groupPortrait(painter(photo.querySelector('canvas').getContext('2d')), houses, friends);
      const names = [...friends].map(index => houses[index].cat.name);
      setText(photo.querySelector('figcaption'), names.length
        ? `♥ ${names.length} / ${houses.length} cats · ${names.join(', ')}`
        : 'Sneak beside the cats to make friends next time.');
    }
    const results = select('awards');
    results.hidden = !awards.length;
    results.replaceChildren(...awards.map(({ earned, label: text }) => {
      const item = document.createElement('li');
      if (earned) item.className = 'earned';
      item.setAttribute('aria-label', text + (earned ? ', star earned' : ', star missed'));
      item.append(icon('star'), text);
      return item;
    }));
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'primary-button';
    button.textContent = action;
    button.addEventListener('click', next, { once: true });
    select('overlay-options').replaceChildren(button);
    if (gameScene.state.race || gameScene.mode === 'complete') {
      const choose = document.createElement('button');
      choose.className = 'toolbar-button races-button';
      choose.append(icon('ghost'), gameScene.state.race ? 'Choose house' : 'Ghost races');
      choose.addEventListener('click', showRaces);
      select('overlay-options').append(choose);
    }
    if (fly) {
      const flightButton = document.createElement('button');
      flightButton.type = 'button';
      flightButton.className = 'toolbar-button fly-button';
      flightButton.append(icon('star'), 'Fly for extra time');
      flightButton.addEventListener('click', fly, { once: true });
      select('overlay-options').append(flightButton);
    }
    overlay.hidden = false;
    board.inert = true;
    touchControls.inert = true;
    flightPad.inert = true;
    setPause(gameScene.mode === 'paused');
    button.focus({ preventScroll: true });
  },
  closeDialog() {
    const wasOpen = !overlay.hidden;
    overlay.hidden = true;
    board.inert = false;
    touchControls.inert = false;
    flightPad.inert = false;
    setPause(false);
    if (wasOpen) board.focus({ preventScroll: true });
  },
};

playButton.addEventListener('click', () => play(null));
function play(raceIndex) {
  picker.close();
  if (gameScene) {
    gameScene.restartRoute(raceIndex);
    return;
  }
  document.body.classList.add('playing');
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  window.scrollTo(0, 0);
  board.focus({ preventScroll: true });
  if (touchDevice.matches) {
    if (canFullscreen()) toggleFullscreen();
    if (portrait.matches) {
      rotateHint.hidden = false;
      window.setTimeout(() => { rotateHint.hidden = true; }, 3500);
    }
  }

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

  game.scene.add('night-shift', NightShift, true, { input, ui, sound, raceIndex });
}

drawTitle(select('title-art').getContext('2d'), houses[0]);
const bestScore = readBestScore();
if (bestScore) setText(select('record-label'), 'Personal best');
setText(select('record-score'), bestScore
  ? `${bestScore.toLocaleString()} / ${perfectScore.toLocaleString()}`
  : `${perfectScore.toLocaleString()} points`);
playButton.disabled = false;

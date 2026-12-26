import { ghosts } from './ghosts.js';
import { HEIGHT, WIDTH } from './route.js';

export const seconds = ticks => (ticks / 100).toFixed(2) + 's';
const finishTime = ghost => ghost.frames.at(-1)[0];

export function gap(delta) {
  if (!delta) return 'Level';
  return seconds(Math.abs(delta)) + (delta < 0 ? ' ahead' : ' behind');
}

const records = new Map();
const key = theme => 'silent-night-shift.race.v1.' + theme;

function validRecord(record, staff) {
  if (!Number.isSafeInteger(record?.time) || record.time <= 0) return false;
  if (record.time >= finishTime(staff)) return true;
  const { splits, frames, time } = record;
  return Array.isArray(splits) && splits.length === staff.splits.length &&
    splits.every(t => Number.isInteger(t) && t > 0 && t <= time) &&
    Array.isArray(frames) && frames.length > 1 && frames.every((frame, i) =>
      Array.isArray(frame) && frame.length === 4 && frame.every(Number.isInteger) &&
      (i ? frame[0] > frames[i - 1][0] : frame[0] === 0) &&
      frame[1] >= 0 && frame[1] <= WIDTH && frame[2] >= 0 && frame[2] <= HEIGHT &&
      [1, 2, 3].includes(Math.abs(frame[3]))) && finishTime(record) === time;
}

export function raceInfo({ theme }) {
  const staff = ghosts[theme];
  if (!records.has(theme)) {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(key(theme)));
    } catch { /* Storage may be blocked. Keep session records in memory. */ }
    records.set(theme, validRecord(saved, staff) ? saved : null);
  }
  const best = records.get(theme);
  const personal = best?.time < finishTime(staff);
  return { best: best?.time, personal, ghost: personal ? best : staff, staffTime: finishTime(staff) };
}

export function startRace(house, player) {
  const info = raceInfo(house);
  return {
    ...info, target: finishTime(info.ghost), splits: [],
    frames: [[0, player.x, player.y, 1]],
  };
}

// Keep at most 20 samples per second, and only while a win is possible.
export function sampleRace({ race, runTime, player, sneak }, final = false) {
  const t = Math.round(runTime * 100);
  const last = race.frames.at(-1);
  if (t >= race.target || (!final && t - last[0] < 5)) return;
  if (last[0] === t) race.frames.pop();
  const pose = player.facing * (!player.grounded ? 3 : sneak ? 2 : 1);
  race.frames.push([t, Math.round(player.x), Math.round(player.y), pose]);
}

export function finishRace(state) {
  sampleRace(state, true);
  const { race, house, runTime } = state;
  const time = Math.round(runTime * 100);
  const won = time < race.target;
  const improved = !race.best || time < race.best;
  race.finish = time;
  if (improved) {
    race.best = time;
    const record = won ? { time, splits: race.splits, frames: race.frames } : { time };
    records.set(house.theme, record);
    try {
      localStorage.setItem(key(house.theme), JSON.stringify(record));
    } catch { /* Session only. */ }
  }
  return {
    kicker: house.name + ' · ' + seconds(time),
    title: won ? (race.personal ? 'New personal best!' : 'Staff ghost beaten!') :
      time === race.target ? 'Photo finish!' : 'Race complete',
    copy: won ? 'You won by ' + seconds(race.target - time) + '. Race your own ghost next.' :
      (time === race.target ? 'You tied the ghost.' : 'You finished ' + gap(time - race.target) + '.') +
      ' Personal best · ' + seconds(race.best) + '.',
  };
}

// Interpolate by race time, independent of display refresh rate.
export function ghostPose({ frames }, ticks) {
  let lo = 0;
  let hi = frames.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (frames[mid][0] <= ticks) lo = mid;
    else hi = mid;
  }
  const [start, x, y, pose] = frames[lo];
  const [end, nextX, nextY] = frames[hi];
  const t = Math.min(1, Math.max(0, (ticks - start) / (end - start)));
  return {
    x: x + (nextX - x) * t, y: y + (nextY - y) * t,
    facing: Math.sign(pose), grounded: Math.abs(pose) !== 3,
    vx: (nextX - x) * 100 / (end - start), sneak: Math.abs(pose) === 2,
  };
}

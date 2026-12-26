// Heights along each leg, in order of arrival at the reindeer.
const trails = [
  [85, 64, 62, 88, 126, 155, 165, 140, 103, 72, 68, 94, 135, 159, 137],
  [89, 62, 95, 143, 164, 132, 85, 66, 103, 150, 168, 140, 95, 62, 78],
  [82, 65, 112, 160, 125, 80, 67, 116, 163, 128, 78, 60, 92, 146, 169],
  [74, 117, 167, 118, 66, 90, 145, 161, 106, 62, 111, 167, 134, 81, 62],
  [88, 133, 169, 131, 78, 60, 105, 159, 142, 85, 60, 106, 161, 117, 70],
  [78, 62, 114, 168, 113, 60, 114, 167, 139, 89, 62, 101, 152, 118, 67],
  [81, 130, 165, 116, 63, 116, 168, 112, 60, 107, 160, 116, 64, 109, 165],
];

export function createFlight(index) {
  return {
    time: 0, y: 123, vy: 0, count: 0, bonus: 0,
    sparks: trails[index].map((y, i) => ({ y, at: .95 + i * .64 })),
  };
}

export function advanceFlight(flight, dt, climbing) {
  if (!flight.time && !climbing) return;
  flight.time += dt;
  const speed = climbing ? -125 : 115;
  flight.vy += (speed - flight.vy) * (1 - Math.exp(-12 * dt));
  flight.y = Math.max(59, Math.min(175, flight.y + flight.vy * dt));
  if (flight.y === 59 || flight.y === 175) flight.vy = 0;

  for (const spark of flight.sparks) {
    if (spark.caught || Math.abs(spark.at - flight.time) > .15) continue;
    if (Math.abs(spark.y - flight.y) <= 18) {
      spark.caught = flight.time;
      flight.count++;
      if (flight.count % 5 === 0) {
        flight.bonus++;
        flight.bonusAt = flight.time;
      }
    }
  }
  flight.finished = flight.time > flight.sparks.at(-1).at + .95;
}

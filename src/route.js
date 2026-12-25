export const WIDTH = 576;
export const HEIGHT = 236;
export const GROUND = 221;

export const gifts = [
  { name: 'Teddy', color: '#d97272', ribbon: '#ffe7b2' },
  { name: 'Train', color: '#77bca4', ribbon: '#f7db91' },
  { name: 'Book', color: '#96a7e9', ribbon: '#ffddbd' },
];

const fresh = { name: 'Steady on your feet', grip: 1, wobble: 0, haze: 0, noise: 1 };
export const effects = {
  fresh,
  milk: { ...fresh, name: 'Milk & cookies · quiet boots', noise: .56, message: 'Your footsteps will be quieter in the next house.' },
  sherry: { ...fresh, name: 'Sherry · unsteady', grip: .58, wobble: 11, message: 'Santa sways and takes longer to stop in the next house.' },
  beer: { ...fresh, name: 'Beer · fuzzy labels', grip: .72, wobble: 8, haze: .75, mixup: true, message: 'The room blurs and Santa can grab the wrong gift. Check the label and swap the parcel before delivery.' },
  whisky: { ...fresh, name: 'Whisky · tipsy', grip: .38, wobble: 26, haze: 1.45, noise: 1.16, mixup: true, message: 'Santa slides, the room blurs, and gifts can get mixed up. Sneak for steadier footing.' },
  cocoa: { ...fresh, name: 'Hot cocoa · route complete', message: 'The stockings are full and Santa has a cup of cocoa for the ride home.' },
};

const deck = (x, y, w, style = 'shelf') => ({ x, y, w, style });
const bed = (x, y, gift, direction = 1) => ({ x, y, gift, direction });
const zone = (x, y, w) => ({ x, y, w });
const table = (x, y = GROUND, hint = 'Take the treat at the table on the right.') => ({ x, y, hint });

const stair = Array.from({ length: 8 }, (_, index) =>
  deck(228 + 16 * index, GROUND - 12 * (index + 1), 16, 'stair'));

export const houses = [
  {
    name: 'Mistletoe Cottage', short: 'Mistletoe', theme: 'cottage',
    treat: 'Milk & cookies', effect: 'milk',
    hint: 'One stocking upstairs. Sneak on the creaky steps.',
    layout: [...stair, deck(356, 125, 127, 'loft')],
    beds: [bed(164, GROUND, 0), bed(405, 125, 1)],
    table: table(530, GROUND, 'Walk off the right edge of the loft to reach the treat table.'),
    walls: ['#2b324d', '#3b2b40'], warm: '#ffb16a', seed: 24,
  },
  {
    name: 'Holly House', short: 'Holly', theme: 'holly',
    treat: 'Sherry', effect: 'sherry',
    hint: 'Sneak past the dog or take the beam above its bed.',
    layout: [deck(182, 182, 56, 'dresser'), deck(251, 146, 154, 'loft')],
    beds: [bed(151, GROUND, 2), bed(476, GROUND, 0, -1)],
    dog: { x: 324, y: GROUND, radius: 72 },
    table: table(520),
    walls: ['#25434a', '#324544'], warm: '#f5b383', seed: 519,
  },
  {
    name: 'The Snowdrift Inn', short: 'Snowdrift', theme: 'inn',
    treat: 'Beer', effect: 'beer',
    hint: 'Sneak under the bells. Take a running jump across the balcony gap.',
    layout: [
      deck(118, 184, 52, 'dresser'), deck(177, 150, 48), deck(193, 115, 104, 'loft'),
      deck(351, 115, 202, 'loft'),
    ],
    beds: [bed(307, GROUND, 1), bed(245, 115, 2, -1), bed(460, 115, 0)],
    bells: [zone(260, 115, 21), zone(391, 115, 24), zone(438, 115, 22)],
    table: table(523),
    walls: ['#392a42', '#482c38'], warm: '#fcb887', seed: 433,
  },
  {
    name: 'Lantern Lodge', short: 'Lantern', theme: 'lodge',
    treat: 'Whisky', effect: 'whisky',
    hint: 'Cross behind the sweeping light or sneak behind a log crate. Climb at the far end.',
    layout: [deck(148, 117, 280, 'loft'), deck(440, 148, 52), deck(499, 183, 54, 'dresser')],
    beds: [bed(147, GROUND, 0), bed(235, 117, 1), bed(477, GROUND, 2, -1)],
    watch: { x: 346, y: 137, sweep: 112, width: 39, period: 5.1, cover: [zone(249, GROUND, 41), zone(372, GROUND, 42)] },
    table: table(532),
    walls: ['#26364b', '#283044'], warm: '#ffb185', seed: 79,
  },
  {
    name: 'The Last Light', short: 'Last Light', theme: 'attic',
    treat: 'Hot cocoa', effect: 'cocoa',
    hint: 'The stockings are on three levels. Sneak for grip on the icy ledges.',
    layout: [
      deck(124, 183, 67, 'dresser'), deck(204, 148, 177, 'loft'),
      deck(395, 121, 48), deck(454, 91, 99, 'loft'),
    ],
    beds: [bed(451, GROUND, 0, -1), bed(259, 148, 2), bed(508, 91, 1, -1)],
    ice: [zone(320, 148, 61), zone(400, 121, 43), zone(454, 91, 29)],
    table: table(532, 91, 'The cocoa is in the attic.'),
    walls: ['#353e58', '#383244'], warm: '#ffb877', seed: 111,
  },
];

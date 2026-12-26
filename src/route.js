export const WIDTH = 576;
export const HEIGHT = 236;
export const GROUND = 221;

export const gifts = [
  { name: 'Teddy', color: '#d97272', ribbon: '#ffe7b2' },
  { name: 'Train', color: '#77bca4', ribbon: '#f7db91' },
  { name: 'Book', color: '#96a7e9', ribbon: '#ffddbd' },
];

const fresh = { name: 'Steady on your feet', grip: 1, wobble: 0, haze: 0, noise: 1, tossMargin: .13 };
export const effects = {
  fresh,
  milk: { ...fresh, name: 'Milk & cookies · quiet boots', noise: .56, message: 'Quiet boots help you sneak. Freeze when the dog listens, or cross on the beam overhead.' },
  sherry: { ...fresh, name: 'Sherry · unsteady', grip: .58, wobble: 11, tossMargin: .09, message: 'Santa sways and slides. Sherry narrows the green zone for throws. Jump the train and sneak under the bells.' },
  beer: { ...fresh, name: 'Beer · fuzzy labels', grip: .72, wobble: 8, haze: .75, tossMargin: .08, mixup: true, message: 'Check blurry labels and swap wrong gifts. Sneak behind crates to dodge the light.' },
  whisky: { ...fresh, name: 'Whisky · tipsy', grip: .38, wobble: 26, haze: 1.45, noise: 1.16, tossMargin: .06, mixup: true, message: 'Mind the train below and the dog above. Sneak for grip on the ice and double-check gifts.' },
  cocoa: { ...fresh, name: 'Hot cocoa · steady feet', message: 'Cocoa steadies your feet. Three more stops up the mountain! Jump onto the gold lift when it dips, then ride it to the balconies.' },
  mint: { ...fresh, name: 'Peppermint tea · steady aim', tossMargin: .18, message: 'Peppermint tea widens the green band. Climb on the right and ride the cable car across. You can toss gifts from the car.' },
  cider: { ...fresh, name: 'Spiced cider · mixed labels', mixup: true, message: 'Cider scrambled the labels! Check your gifts. Use the twin lifts to reach the crown and sneak on the icy balconies.' },
  biscuit: { ...fresh, name: 'Gingerbread', message: 'Every stocking is full. One last gingerbread star for the ride home!' },
};

const deck = (x, y, w, style = 'shelf') => ({ x, y, w, style });
const bed = (x, y, gift, direction = 1) => ({ x, y, gift, direction });
const zone = (x, y, w) => ({ x, y, w });
const table = (x, y = GROUND, hint = 'Treat table on the right.') => ({ x, y, hint });

const stair = Array.from({ length: 8 }, (_, index) =>
  deck(228 + 16 * index, GROUND - 12 * (index + 1), 16, 'stair'));

export const houses = [
  {
    name: 'Mistletoe Cottage', short: 'Mistletoe', theme: 'cottage',
    cat: { name: 'Pip', coat: 'ginger', x: 99, y: GROUND },
    treat: 'Milk & cookies', effect: 'milk', par: 7,
    hint: 'One stocking upstairs. Sneak on the creaky steps.',
    layout: [...stair, deck(356, 125, 127, 'loft')],
    beds: [bed(164, GROUND, 0), bed(405, 125, 1)],
    table: table(530, GROUND, 'Walk off the right edge of the loft for treats.'),
    warm: '#ffb16a', seed: 24,
  },
  {
    name: 'Holly House', short: 'Holly', theme: 'holly',
    cat: { name: 'Mittens', coat: 'tuxedo', x: 316, y: 146 },
    treat: 'Sherry', effect: 'sherry', par: 8,
    hint: 'Sneak past the dog and freeze when it listens, or take the beam above it.',
    layout: [deck(182, 182, 56, 'dresser'), deck(251, 146, 154, 'loft')],
    beds: [bed(151, GROUND, 2), bed(476, GROUND, 0, -1)],
    dog: { x: 324, y: GROUND, radius: 72 },
    table: table(520),
    warm: '#f5b383', seed: 519,
  },
  {
    name: 'The Snowdrift Inn', short: 'Snowdrift', theme: 'inn',
    cat: { name: 'Maple', coat: 'calico', x: 143, y: 109 },
    treat: 'Beer', effect: 'beer', par: 18,
    hint: 'Jump over the toy train. Sneak under the bells, then run and jump across the gap.',
    layout: [
      deck(118, 184, 52, 'dresser'), deck(177, 150, 48), deck(193, 115, 104, 'loft'),
      deck(351, 115, 202, 'loft'), deck(122, 109, 42),
    ],
    beds: [bed(307, GROUND, 1), bed(245, 115, 2, -1), bed(460, 115, 0)],
    train: { left: 171, right: 255, y: GROUND, speed: 48 },
    bells: [zone(260, 115, 21), zone(391, 115, 24), zone(438, 115, 22)],
    table: table(523),
    warm: '#fcb887', seed: 433,
  },
  {
    name: 'Lantern Lodge', short: 'Lantern', theme: 'lodge',
    cat: { name: 'Pepper', coat: 'tabby', x: 172, y: 117 },
    treat: 'Whisky', effect: 'whisky', par: 22,
    hint: 'Sneak behind log crates to hide from the light. Climb on the right and jump the train.',
    layout: [deck(148, 117, 280, 'loft'), deck(440, 148, 52), deck(499, 183, 54, 'dresser')],
    beds: [bed(147, GROUND, 0), bed(235, 117, 1), bed(477, GROUND, 2, -1)],
    train: { left: 282, right: 371, y: 117, speed: 65 },
    watch: { x: 346, y: 137, sweep: 112, width: 39, period: 5.1, cover: [zone(249, GROUND, 41), zone(372, GROUND, 42)] },
    table: table(532),
    warm: '#ffb185', seed: 79,
  },
  {
    name: 'The Last Light', short: 'Last Light', theme: 'attic',
    cat: { name: 'Flurry', coat: 'snow', x: 416, y: 121 },
    treat: 'Hot cocoa', effect: 'cocoa', par: 25,
    hint: 'Jump the train downstairs. Sneak for grip on the ice and freeze when the dog listens.',
    layout: [
      deck(124, 183, 67, 'dresser'), deck(204, 148, 177, 'loft'),
      deck(395, 121, 48), deck(454, 91, 99, 'loft'),
    ],
    beds: [bed(451, GROUND, 0, -1), bed(259, 148, 2), bed(508, 91, 1, -1)],
    train: { left: 178, right: 379, y: GROUND, speed: 86 },
    dog: { x: 342, y: 148, radius: 52 },
    ice: [zone(320, 148, 61), zone(400, 121, 43), zone(454, 91, 29)],
    table: table(532, 91, 'The cocoa is in the attic.'),
    warm: '#ffb877', seed: 111,
  },
  {
    name: 'Clockwork Hall', short: 'Clockwork', theme: 'clock',
    cat: { name: 'Chai', coat: 'cinnamon', x: 532, y: 105 },
    treat: 'Peppermint tea', effect: 'mint', par: 23,
    hint: 'Jump onto the lift at its lowest point. Ride up and jump to each balcony. Sneak under the bells.',
    layout: [deck(118, 105, 146, 'loft'), deck(399, 105, 154, 'loft')],
    lifts: [{ x: 297, y: 188, w: 68, dy: -83 }],
    beds: [bed(162, GROUND, 0), bed(505, GROUND, 1, -1), bed(451, 105, 2), bed(208, 105, 1, -1)],
    bells: [zone(235, 105, 24), zone(406, 105, 23)],
    table: table(135, 105, 'Tea on the left balcony.'),
    warm: '#ffb457', seed: 312,
  },
  {
    name: 'Aurora Chalet', short: 'Aurora', theme: 'chalet',
    cat: { name: 'Blue', coat: 'blue', x: 92, y: GROUND },
    treat: 'Spiced cider', effect: 'cider', par: 29,
    hint: 'Climb the shelves on the right. Ride the cable car over the train and back for cider.',
    layout: [
      deck(119, 112, 118, 'loft'), deck(434, 112, 119, 'loft'),
      deck(499, 183, 54, 'dresser'), deck(446, 148, 53),
    ],
    lifts: [{ x: 368, y: 112, w: 62, dx: -127 }],
    beds: [bed(151, GROUND, 2), bed(446, GROUND, 0, -1), bed(495, 112, 1, -1), bed(158, 112, 0)],
    train: { left: 225, right: 368, y: GROUND, speed: 71 },
    ice: [zone(200, 112, 37), zone(434, 112, 32)],
    table: table(534, 112, 'Cider on the right balcony.'),
    warm: '#ffc18a', seed: 931,
  },
  {
    name: 'Starfall Palace', short: 'Starfall', theme: 'palace',
    cat: { name: 'Nova', coat: 'gold', x: 537, y: 113 },
    treat: 'Gingerbread star', effect: 'biscuit', par: 32,
    hint: 'Watch the light below. Ride either lift high, then jump to the crown. Sneak under the bells.',
    layout: [deck(117, 113, 90, 'loft'), deck(283, 82, 103, 'loft'), deck(462, 113, 91, 'loft')],
    lifts: [{ x: 216, y: 188, w: 58, dy: -84 }, { x: 395, y: 104, w: 58, dy: 84 }],
    beds: [bed(148, GROUND, 1), bed(508, GROUND, 2, -1), bed(147, 113, 0), bed(473, 113, 1), bed(300, 82, 2)],
    bells: [zone(176, 113, 24), zone(325, 82, 23)],
    ice: [zone(118, 113, 89), zone(462, 113, 90)],
    watch: { x: 334, y: 132, sweep: 111, width: 38, period: 5.4, cover: [zone(272, GROUND, 34), zone(362, GROUND, 34)] },
    table: table(370, 82, 'Gingerbread at the crown.'),
    warm: '#ffca80', seed: 719,
  },
];

export const perfectScore = houses.reduce((total, house) => total + 150 + 100 * house.beds.length, 0);

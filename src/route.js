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
  beer: { ...fresh, name: 'Beer · fuzzy labels', grip: .72, wobble: 8, haze: .75, mixup: true, message: 'The room blurs and Santa can grab the wrong gift. Check the label and use Q to swap.' },
  whisky: { ...fresh, name: 'Whisky · tipsy', grip: .38, wobble: 26, haze: 1.45, noise: 1.16, mixup: true, message: 'Santa slides, the room blurs, and gifts can get mixed up. Sneak for steadier footing.' },
  cocoa: { ...fresh, name: 'Hot cocoa · route complete', message: 'The stockings are full and Santa has a cup of cocoa for the ride home.' },
};

const deck = (x, y, w, style = 'shelf') => ({ x, y, w, style });
const bed = (x, y, gift, direction = 1) => ({ x, y, gift, direction });
const board = (x, w) => ({ x, w });

export const houses = [
  {
    name: 'Mistletoe Cottage', short: 'Mistletoe', treat: 'Milk & cookies', effect: 'milk',
    layout: [deck(186, 180, 58, 'dresser'), deck(261, 151, 66), deck(342, 124, 211, 'loft')],
    beds: [bed(302, GROUND, 0), bed(431, 124, 1)],
    creaks: [board(272, 42), board(408, 27)], table: 522,
    walls: ['#2b324d', '#3b2b40'], warm: '#ffb16a', seed: 24,
  },
  {
    name: 'Holly House', short: 'Holly', treat: 'Sherry', effect: 'sherry',
    layout: [deck(209, 184, 69, 'dresser'), deck(288, 150, 67), deck(369, 115, 184, 'loft')],
    beds: [bed(158, GROUND, 2), bed(458, 115, 0)],
    creaks: [board(132, 59), board(414, 28)], table: 520,
    walls: ['#293c42', '#3d343e'], warm: '#f5b383', seed: 519,
  },
  {
    name: 'The Snowdrift Inn', short: 'Snowdrift', treat: 'Beer', effect: 'beer',
    layout: [deck(161, 184, 65, 'dresser'), deck(235, 150, 64), deck(313, 119, 240, 'loft')],
    beds: [bed(262, GROUND, 1), bed(358, 119, 2), bed(482, 119, 0)],
    creaks: [board(238, 53), board(332, 64), board(466, 36)], table: 523,
    walls: ['#332f4d', '#3f2a36'], warm: '#fcb887', seed: 433,
  },
  {
    name: 'Lantern Lodge', short: 'Lantern', treat: 'Whisky', effect: 'whisky',
    layout: [deck(205, 182, 67, 'dresser'), deck(282, 146, 67), deck(361, 110, 192, 'loft')],
    beds: [bed(279, GROUND, 0, -1), bed(428, 110, 1), bed(512, GROUND, 2, -1)],
    creaks: [board(244, 68), board(394, 82), board(479, 47)], table: 532,
    walls: ['#293947', '#3a2e32'], warm: '#ffae79', seed: 79,
  },
  {
    name: 'The Last Light', short: 'Last Light', treat: 'Hot cocoa', effect: 'cocoa',
    layout: [deck(190, 184, 56, 'dresser'), deck(257, 147, 72), deck(337, 109, 216, 'loft')],
    beds: [bed(315, GROUND, 0, -1), bed(375, 109, 2), bed(475, 109, 1)],
    creaks: [board(286, 62), board(351, 55), board(455, 59)], table: 523,
    walls: ['#3c344d', '#433040'], warm: '#ffb877', seed: 111,
  },
];

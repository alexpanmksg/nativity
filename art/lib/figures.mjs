/**
 * Shared paper-puppet figures, so proportions and outline style match across
 * scenes. All are drawn facing right in local coordinates with the feet at
 * (0, 0) (angels: chest at (0, 0)); position them with place().
 *
 * Every figure is built from separate named pieces (`${id}-head`,
 * `${id}-arm-front`, ...) that pivot on their joints.
 */
import { circle, cutD, ellipse, flipX } from './paper.mjs';
import { g, h, path, piece, place } from './svg.mjs';

const STEP = 9;
const JIT = 0.7;
const c = (pts, extra = {}) => cutD(pts, { step: STEP, jitter: JIT, ...extra });

/* ---------- People ---------- */

function headShapes(cx, cy, { beard = false } = {}) {
  const hood = [
    ...ellipse(cx, cy - 1, 18, 19, { a0: Math.PI * 0.95, a1: Math.PI * 2.05, n: 14 }),
    [cx + 14, cy + 9], [cx + 8, cy + 15], [cx - 6, cy + 23], [cx - 24, cy + 31], [cx - 21, cy + 11],
  ];
  const face = circle(cx + 4, cy + 1, 14, 18);
  const nose = [[cx + 16, cy - 1], [cx + 21, cy + 4], [cx + 16, cy + 7]];
  const shapes = [path(c(hood), 'f-ink'), path(c(face), 'f-ink'), path(c(nose, { step: 4 }), 'f-ink')];
  if (beard) shapes.push(path(c([[cx - 2, cy + 8], [cx + 17, cy + 7], [cx + 13, cy + 22], [cx + 3, cy + 26], [cx - 4, cy + 18]], { step: 5 }), 'f-ink'));
  return shapes;
}

function arm(id, x, y, { rest = 0, staff = false, s = 1 } = {}) {
  const sleeve = [[-7, -4], [7, -4], [10, 30], [11, 62], [-9, 64], [-8, 30]];
  const parts = [path(c(sleeve), 'f-ink'), path(c(circle(1, 70, 6.5, 12), { step: 5 }), 'f-ink')];
  if (staff) {
    const pole = [[-2.4, -88], [2.4, -88], [2.2, 158], [-2.2, 158]];
    parts.unshift(
      path(c(pole, { step: 14, jitter: 0.4 }), 'f-ink'),
      h('path', { d: 'M0 -86C0 -110 25 -112 25 -92L24 -84', class: 's-ink', 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
    );
  }
  return place(x, y, { rot: rest, s }, piece(id, '50% 0%', parts));
}

/**
 * Standing shepherd, about 215 units tall. Joseph is a shepherd with a beard.
 * staff: 'front' | 'back' | null â€” which hand holds the crook.
 */
export function shepherd(id, { staff = 'back', beard = false } = {}) {
  const robe = [
    [-20, -174], [-27, -163], [-31, -120], [-35, -55], [-41, 0],
    [41, 0], [36, -55], [31, -120], [27, -163], [20, -174], [0, -178],
  ];
  return g(
    { id },
    arm(`${id}-arm-back`, -15, -160, { rest: staff === 'back' ? -16 : 4, staff: staff === 'back' }),
    path(c(robe), 'f-ink'),
    piece(`${id}-head`, '50% 85%', headShapes(0, -195, { beard })),
    arm(`${id}-arm-front`, 15, -160, { rest: staff === 'front' ? -16 : 2, staff: staff === 'front' }),
  );
}

export const joseph = (id = 'joseph') => shepherd(id, { staff: 'front', beard: true });

/*
 * Mary: a slimmer figure with a blue (--veil) veil, so she reads as the same
 * person in every scene. Poses: standing (~190 tall), kneeling (~140),
 * seated (hips at 0,0; for a stool or the donkey).
 */
const MARY = {
  standing: {
    robe: [[-14, -152], [-22, -140], [-25, -100], [-28, -45], [-34, 0], [34, 0], [28, -45], [23, -100], [20, -142], [12, -152], [0, -155]],
    head: [2, -168],
    veil: [[-14, -180], [-24, -168], [-30, -140], [-36, -95], [-32, -62], [-20, -80], [-10, -120], [0, -150]],
    shoulder: -146,
    arms: [8, -34],
  },
  kneeling: {
    robe: [[-30, 0], [-32, -26], [-24, -54], [-20, -88], [-14, -104], [0, -108], [14, -104], [20, -86], [26, -56], [40, -30], [48, 0]],
    head: [2, -122],
    veil: [[-14, -134], [-24, -122], [-30, -96], [-34, -60], [-28, -38], [-18, -56], [-8, -90], [0, -104]],
    shoulder: -100,
    arms: [14, -48],
  },
  seated: {
    robe: [[-12, -68], [-19, -58], [-22, -20], [-22, 12], [22, 14], [34, 18], [40, 54], [26, 56], [22, 32], [0, 26], [-20, 22]],
    head: [2, -84],
    veil: [[-14, -96], [-24, -84], [-30, -56], [-34, -18], [-28, 4], [-18, -14], [-8, -48], [0, -64]],
    shoulder: -62,
    arms: [10, -52],
  },
};

export function mary(id = 'mary', { pose = 'standing' } = {}) {
  const p = MARY[pose];
  const [hx, hy] = p.head;
  const cap = [
    ...ellipse(hx - 2, hy - 2, 16, 17, { a0: Math.PI * 0.9, a1: Math.PI * 2.1, n: 14 }),
    [hx + 11, hy + 6], [hx + 7, hy + 10], [hx - 6, hy + 16], [hx - 18, hy + 18], [hx - 19, hy + 3],
  ];
  return g(
    { id },
    arm(`${id}-arm-back`, -11, p.shoulder, { rest: p.arms[0], s: 0.86 }),
    path(c(p.veil), 'f-veil'),
    path(c(p.robe), 'f-ink'),
    piece(`${id}-head`, '45% 90%', [
      path(c(circle(hx + 3, hy, 12.5, 16)), 'f-ink'),
      path(c([[hx + 14, hy - 2], [hx + 18, hy + 3], [hx + 14, hy + 6]], { step: 4 }), 'f-ink'),
      path(c(cap), 'f-veil'),
    ]),
    arm(`${id}-arm-front`, 11, p.shoulder, { rest: p.arms[1], s: 0.86 }),
  );
}

/** Kneeling shepherd, about 160 units tall. */
export function kneelingShepherd(id) {
  const robe = [
    [-36, 0], [-38, -28], [-28, -58], [-22, -98], [-17, -116], [0, -121],
    [17, -117], [24, -96], [30, -62], [46, -34], [56, 0],
  ];
  return g(
    { id },
    arm(`${id}-arm-back`, -13, -106, { rest: 10 }),
    path(c(robe), 'f-ink'),
    piece(`${id}-head`, '50% 85%', headShapes(0, -138)),
    arm(`${id}-arm-front`, 13, -106, { rest: -6 }),
  );
}

/* ---------- Animals ---------- */

/**
 * Sheep, about 100 units long. The head grazes via the .graze loop.
 * delay/duration vary the loop so a flock never moves in step.
 */
export function sheep(id, { delay = 0, duration = 7 } = {}) {
  const legs = [-24, -12, 13, 25].map((x) =>
    path(c([[x - 3, -24], [x + 3, -24], [x + 2.5, 0], [x - 2.5, 0]], { step: 8, jitter: 0.4 }), 'f-ink'),
  );
  const wool = ellipse(0, -37, 38, 22, { n: 42, bump: 0.09, bumps: 14 });
  const headPts = ellipse(44, -40, 13, 8, { rot: 30, n: 16 });
  const ear = ellipse(37, -46, 7, 3, { rot: -25, n: 10 });
  return g(
    { id },
    legs,
    path(c(wool, { step: 7, jitter: 0.6 }), 'f-wool'),
    piece(`${id}-head`, '12% 40%', [path(c(ear, { step: 5 }), 'f-ink'), path(c(headPts, { step: 6 }), 'f-ink')], {
      loop: 'graze',
      delay: -delay,
      duration,
    }),
  );
}

/** A leg that swings from the hip/shoulder while `walking`. */
function leg(id, x, pts, { walking, delay = 0, cls = 'f-ink' }) {
  return place(x, 0, {}, piece(id, '50% 0%', path(c(pts, { step: 8, jitter: 0.4 }), cls), walking ? { loop: 'stride', delay } : {}));
}

/**
 * Donkey, about 115 long, feet at (0, 0), facing right. `walking` swings the
 * legs (diagonal pairs in step). Its back, for a rider, is at (0, -76).
 */
export function donkey(id = 'donkey', { walking = false, blanket = true } = {}) {
  const legPts = [[-3.5, -50], [3.5, -50], [3, -5], [4.5, 0], [-3.5, 0], [-3, -5]];
  const half = -0.45;
  return g(
    { id },
    leg(`${id}-leg-1`, -28, legPts, { walking, delay: 0 }),
    leg(`${id}-leg-2`, 20, legPts, { walking, delay: half }),
    path(c([[-38, -64], [-44, -60], [-49, -34], [-44, -31], [-40, -56]], { step: 6 }), 'f-ink'),
    path(c(ellipse(0, -58, 41, 19, { n: 30 })), 'f-ink'),
    path(c([[24, -70], [34, -76], [50, -100], [61, -93], [46, -64], [30, -50]]), 'f-ink'),
    blanket && path(c([[-20, -76], [18, -77], [21, -50], [-22, -49]], { step: 8 }), 'f-earth'),
    piece(`${id}-head`, '15% 65%', [
      path(c(ellipse(47, -112, 3.6, 13, { rot: -18, n: 12 }), { step: 5 }), 'f-ink'),
      path(c(ellipse(54, -112, 3.6, 13, { rot: 10, n: 12 }), { step: 5 }), 'f-ink'),
      path(c(ellipse(61, -91, 15, 8.5, { rot: 38, n: 16 }), { step: 6 }), 'f-ink'),
    ]),
    leg(`${id}-leg-3`, -16, legPts, { walking, delay: half }),
    leg(`${id}-leg-4`, 31, legPts, { walking, delay: 0 }),
  );
}

/** Ox lying down, about 150 long. The body breathes; horns are --sand. */
export function ox(id = 'ox') {
  const body = ellipse(0, -26, 60, 30, { n: 36 }).map(([x, y]) => [x, Math.min(y, 0)]);
  return g(
    { id },
    piece(`${id}-body`, '50% 100%', [
      path(c(body), 'f-ink'),
      path(c([[28, -6], [62, -5], [62, 0], [28, 0]], { step: 8 }), 'f-ink'),
      g({},
        path(c([[54, -58], [48, -76], [54, -90], [58, -76], [64, -62]], { step: 5 }), 'f-sand'),
        path(c([[72, -60], [80, -76], [90, -82], [82, -70], [76, -58]], { step: 5 }), 'f-sand'),
        path(c([[52, -54], [36, -60], [48, -46]], { step: 5 }), 'f-ink'),
        path(c(ellipse(64, -46, 18, 13, { rot: 15, n: 18 }), { step: 6 }), 'f-ink'),
        path(c(ellipse(78, -38, 10, 9, { n: 12 }), { step: 5 }), 'f-ink'),
      ),
    ], { loop: 'breathe' }),
  );
}

/**
 * Camel with a magus riding, about 175 tall, feet at (0, 0), facing right.
 * cloak: fill class for the magus's cloak, so the three kings differ.
 */
export function camel(id, { cloak = 'f-dusk', walking = true, delay = 0 } = {}) {
  const legPts = [[-4.5, -96], [4.5, -96], [3.5, -6], [6, 0], [-5, 0], [-3.5, -6]];
  const half = delay - 0.45;
  const rider = place(0, -146, {}, piece(`${id}-rider`, '50% 100%', [
    path(c([[-12, -48], [-30, -40], [-40, 4], [-16, 0], [-6, -36]], { step: 7 }), cloak),
    path(c([[-12, -58], [-19, -48], [-21, 0], [-10, 10], [22, 10], [30, 38], [22, 41], [14, 16], [15, -48], [11, -58]], { step: 7 }), 'f-ink'),
    path(c(circle(2, -70, 11.5, 16), { step: 5 }), 'f-ink'),
    path(c([[-9, -78], [-11, -95], [-5, -87], [1, -99], [7, -87], [13, -95], [11, -78]], { step: 4, jitter: 0.3 }), 'f-gold'),
    path(c([[14, -38], [26, -38], [26, -28], [14, -28]], { step: 4, jitter: 0.3 }), 'f-gold'),
  ], walking ? { loop: 'walk-bob', delay } : {}));
  return g(
    { id },
    leg(`${id}-leg-1`, -42, legPts, { walking, delay }),
    leg(`${id}-leg-2`, 30, legPts, { walking, delay: half }),
    path(c([[-56, -100], [-64, -90], [-62, -70], [-58, -72], [-59, -90]], { step: 6 }), 'f-ink'),
    path(c([[-58, -96], [-52, -112], [-30, -120], [-14, -150], [2, -152], [18, -130], [36, -118], [50, -108], [56, -96], [40, -84], [-40, -84], [-54, -88]]), 'f-ink'),
    path(c([[44, -112], [62, -120], [74, -150], [88, -164], [96, -160], [84, -140], [72, -104], [54, -92]]), 'f-ink'),
    path(c(ellipse(99, -160, 15, 8, { rot: 12, n: 16 }), { step: 6 }), 'f-ink'),
    path(c([[-24, -118], [22, -124], [26, -102], [-26, -96]], { step: 8 }), cloak),
    rider,
    leg(`${id}-leg-3`, -30, legPts, { walking, delay: half }),
    leg(`${id}-leg-4`, 42, legPts, { walking, delay }),
  );
}

/** Manger with straw and the swaddled baby, about 120 wide, feet at (0, 0). */
export function manger(id = 'manger') {
  const straw = [];
  for (let x = -60; x <= 60; x += 6) straw.push([x, -70 - (Math.abs(x) % 12 === 0 ? 12 : 4) - (60 - Math.abs(x)) * 0.08]);
  straw.push([58, -66], [-58, -66]);
  return g(
    { id },
    path(c([[-48, 0], [-40, 0], [30, -50], [22, -52]], { step: 10 }), 'f-earth'),
    path(c([[48, 0], [40, 0], [-30, -50], [-22, -52]], { step: 10 }), 'f-earth'),
    path(c([[-60, -72], [60, -72], [46, -36], [-46, -36]], { step: 10 }), 'f-earth'),
    path(c(straw, { step: 5, jitter: 0.6 }), 'f-sand'),
    piece(`${id}-baby`, '50% 100%', [
      path([circle(26, -86, 15, 22), circle(26, -86, 12, 20).reverse()].map((p) => c(p, { step: 5, jitter: 0.4 })).join(''), 'f-gold', { 'fill-rule': 'evenodd' }),
      path(c(ellipse(-2, -82, 28, 10, { n: 24 }), { step: 6 }), 'f-cream'),
      path(c(circle(26, -86, 9, 14), { step: 5 }), 'f-cream'),
    ]),
  );
}

/* ---------- Angels ---------- */

const ANGEL_WING = [
  [-10, -62], [-40, -100], [-80, -132], [-132, -152], [-118, -128], [-140, -114],
  [-118, -98], [-132, -82], [-104, -72], [-112, -54], [-80, -48], [-60, -32], [-30, -32],
];
const ANGEL_ROBE = [
  [-14, -66], [-24, -50], [-30, 0], [-44, 80], [-62, 150], [-30, 140], [-8, 152],
  [14, 138], [40, 148], [58, 140], [38, 70], [28, 0], [22, -50], [14, -66], [0, -70],
];
const ANGEL_SLEEVE = [[-18, -60], [-32, -62], [-68, -96], [-78, -88], [-46, -46], [-24, -40]];

/** Large angel, about 300 units tall, chest at (0, 0). */
export function angel(id) {
  const halo = [circle(0, -92, 27, 26), circle(0, -92, 21, 22).reverse()];
  return g(
    { id },
    piece(`${id}-wing-back`, '100% 100%', path(c(ANGEL_WING), 'f-sand')),
    piece(`${id}-wing-front`, '0% 100%', path(c(flipX(ANGEL_WING)), 'f-sand')),
    path(halo.map((p) => c(p, { step: 6, jitter: 0.5 })).join(''), 'f-gold', { 'fill-rule': 'evenodd' }),
    path(c(ANGEL_ROBE), 'f-cream'),
    path(c(ANGEL_SLEEVE), 'f-cream'),
    path(c(flipX(ANGEL_SLEEVE)), 'f-cream'),
    path(c(circle(-80, -94, 6.5, 12), { step: 5 }), 'f-cream'),
    path(c(circle(80, -94, 6.5, 12), { step: 5 }), 'f-cream'),
    piece(`${id}-head`, '50% 100%', path(c(circle(0, -88, 15, 18), { step: 6 }), 'f-cream')),
  );
}

/**
 * Small angel for the heavenly host, about 75 units tall, centred on (0, 0).
 * Returns a <g> to put in <defs> and reuse with <use>.
 */
export function miniAngelSymbol(symbolId) {
  const wing = [[-4, -14], [-20, -34], [-40, -42], [-35, -28], [-40, -20], [-28, -12], [-30, -2], [-16, -2], [-8, 0]];
  const robe = [[0, -19], [-8, -15], [-15, 28], [-9, 25], [0, 33], [9, 25], [15, 28], [8, -15]];
  return g(
    { id: symbolId },
    path(c(wing, { step: 6, jitter: 0.5 }), 'f-sand'),
    path(c(flipX(wing), { step: 6, jitter: 0.5 }), 'f-sand'),
    path(c(robe, { step: 6, jitter: 0.5 }), 'f-cream'),
    path(c(circle(0, -26, 7, 12), { step: 4, jitter: 0.4 }), 'f-cream'),
  );
}

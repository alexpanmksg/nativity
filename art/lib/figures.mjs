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

function headShapes(cx, cy) {
  const hood = [
    ...ellipse(cx, cy - 1, 18, 19, { a0: Math.PI * 0.95, a1: Math.PI * 2.05, n: 14 }),
    [cx + 14, cy + 9], [cx + 8, cy + 15], [cx - 6, cy + 23], [cx - 24, cy + 31], [cx - 21, cy + 11],
  ];
  const face = circle(cx + 4, cy + 1, 14, 18);
  const nose = [[cx + 16, cy - 1], [cx + 21, cy + 4], [cx + 16, cy + 7]];
  return [path(c(hood), 'f-ink'), path(c(face), 'f-ink'), path(c(nose, { step: 4 }), 'f-ink')];
}

function arm(id, x, y, { rest = 0, staff = false } = {}) {
  const sleeve = [[-7, -4], [7, -4], [10, 30], [11, 62], [-9, 64], [-8, 30]];
  const parts = [path(c(sleeve), 'f-ink'), path(c(circle(1, 70, 6.5, 12), { step: 5 }), 'f-ink')];
  if (staff) {
    const pole = [[-2.4, -88], [2.4, -88], [2.2, 158], [-2.2, 158]];
    parts.unshift(
      path(c(pole, { step: 14, jitter: 0.4 }), 'f-ink'),
      h('path', { d: 'M0 -86C0 -110 25 -112 25 -92L24 -84', class: 's-ink', 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
    );
  }
  return place(x, y, { rot: rest }, piece(id, '50% 0%', parts));
}

/**
 * Standing shepherd, about 215 units tall.
 * staff: 'front' | 'back' | null — which hand holds the crook.
 */
export function shepherd(id, { staff = 'back' } = {}) {
  const robe = [
    [-20, -174], [-27, -163], [-31, -120], [-35, -55], [-41, 0],
    [41, 0], [36, -55], [31, -120], [27, -163], [20, -174], [0, -178],
  ];
  return g(
    { id },
    arm(`${id}-arm-back`, -15, -160, { rest: staff === 'back' ? -16 : 4, staff: staff === 'back' }),
    path(c(robe), 'f-ink'),
    piece(`${id}-head`, '50% 85%', headShapes(0, -195)),
    arm(`${id}-arm-front`, 15, -160, { rest: staff === 'front' ? -16 : 2, staff: staff === 'front' }),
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

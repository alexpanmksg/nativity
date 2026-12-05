/**
 * Scene 1 — The Annunciation. We look in through Mary's window at dusk: she
 * sits on a stool with a scroll; through the window behind her the sun sets
 * over the rooftops of Nazareth. Gabriel appears in a soft light.
 */
import { angel, mary } from '../lib/figures.mjs';
import { circle, cutD, ellipse, ridge } from '../lib/paper.mjs';
import {
  EXTENT, glowDiscs, h, layer, path, piece, place, random, starLayers, town,
} from '../lib/scenery.mjs';

export const id = '01-annunciation';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'At dusk in Nazareth, Mary sits in her small room with a scroll, lit by an oil lamp. ' +
  'Through the window the sun sets over the rooftops, and the angel Gabriel appears in a soft light.';

const FLOOR = 905;
const WIN = { x0: 300, x1: 520, spring: 420, bottom: 700 };
const SUN = [452, 666];
const GABRIEL = [432, 556];
const LAMP = [44, 752];
const FRAME = { x0: -70, x1: 670, spring: 270, sill: 1000 };

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const arch = (x0, x1, spring, bottom, n = 16) => {
  const r = (x1 - x0) / 2;
  return [[x0, bottom], ...ellipse(x0 + r, spring, r, r, { a0: Math.PI, a1: Math.PI * 2, n }), [x1, bottom]];
};
/** A horizontal paper band whose lower edge wanders around y. */
const band = (y, amp, phase) => [[EXTENT.L, EXTENT.TOP], ...ridge(EXTENT.L, EXTENT.R, y, [[0.004, amp, phase], [0.011, amp / 3, phase * 2]], 0, 40).slice(0, -2), [EXTENT.R, EXTENT.TOP]];

export function build() {
  const rnd = random(1);
  const { L, R, TOP, BOTTOM } = EXTENT;

  const rooftops = town(rnd, {
    x0: L, x1: R, ground: () => 735, minH: 28, maxH: 92, minW: 34, maxW: 70, cls: 'f-night', windowChance: 0.35, win: [5, 6],
  });

  const windowHole = arch(WIN.x0, WIN.x1, WIN.spring, WIN.bottom);
  const wall = path(cutD(rect(L, TOP, R, FLOOR + 10), { step: 60, jitter: 1 }) + cutD([...windowHole].reverse(), { step: 12, jitter: 0.8 }), 'f-earth', { 'fill-rule': 'evenodd' });

  const shelf = [
    path(cutD(rect(-60, 520, 150, 532), { step: 16, jitter: 0.5 }), 'f-wood'),
    path(cutD([[-20, 520], [-26, 498], [-16, 478], [-8, 478], [-6, 470], [6, 470], [8, 478], [16, 478], [24, 498], [18, 520]], { step: 6, jitter: 0.4 }), 'f-wood'),
    path(cutD(ellipse(60, 503, 18, 17, { n: 16 }), { step: 6, jitter: 0.4 }), 'f-wood'),
    path(cutD(rect(98, 490, 128, 520), { step: 6, jitter: 0.3 }), 'f-wood'),
  ];

  const frameHole = arch(FRAME.x0, FRAME.x1, FRAME.spring, FRAME.sill, 24);
  const frameBand = arch(FRAME.x0 - 22, FRAME.x1 + 22, FRAME.spring, FRAME.sill, 24);
  const [lx, ly] = LAMP;

  return [
    layer('sky', { depth: 0, shadow: 'none' },
      h('rect', { x: L, y: TOP, width: R - L, height: BOTTOM - TOP, class: 'f-sand' }),
      path(cutD(band(640, 8, 0.4), { step: 30, jitter: 1 }), 'f-dusk'),
      path(cutD(band(530, 10, 1.3), { step: 30, jitter: 1 }), 'f-night'),
      path(cutD(band(430, 12, 2.2), { step: 30, jitter: 1 }), 'f-night-deep')),
    starLayers(rnd, { bottom: 560, wide: 30, core: 12, depth: 0.05 }),
    layer('sun', { depth: 0.08, shadow: 'none' },
      glowDiscs('sun-glow', ...SUN, [[110, 0.12], [70, 0.2]]),
      path(cutD(circle(...SUN, 40, 36), { step: 8, jitter: 0.6 }), 'f-gold')),
    layer('rooftops', { depth: 0.15 },
      rooftops.buildings, rooftops.windows,
      path(cutD(rect(L, 730, R, BOTTOM), { step: 40, jitter: 1 }), 'f-night')),
    layer('room', { depth: 0.35 },
      wall, shelf,
      path(cutD(rect(WIN.x0 - 14, WIN.bottom, WIN.x1 + 14, WIN.bottom + 14), { step: 12, jitter: 0.5 }), 'f-wood'),
      path(cutD(rect(L, FLOOR, R, BOTTOM), { step: 40, jitter: 1 }), 'f-wood')),
    layer('glow', { depth: 0.4, shadow: 'none' },
      glowDiscs('glow-discs', GABRIEL[0], GABRIEL[1] - 40, [[300, 0.06], [220, 0.08], [150, 0.12], [90, 0.16]], 'f-cream')),
    layer('gabriel', { depth: 0.45, amb: 'hover' }, place(...GABRIEL, { s: 0.85, flip: true }, angel('gabriel'))),
    layer('lamp-glow', { depth: 0.55, shadow: 'none', amb: 'flicker' },
      glowDiscs('lamp-glow-discs', lx + 16, ly - 16, [[150, 0.06], [90, 0.1], [44, 0.16]])),
    layer('mary', { depth: 0.55 },
      place(160, FLOOR, {}, path(cutD([[-30, -62], [30, -62], [30, -54], [22, -54], [24, 0], [16, 0], [14, -54], [-14, -54], [-16, 0], [-24, 0], [-22, -54], [-30, -54]], { step: 8, jitter: 0.4 }), 'f-wood')),
      place(156, FLOOR - 64, { s: 1.08 }, mary('mary', { pose: 'seated' })),
      place(196, FLOOR - 92, { rot: -24 }, path(cutD(rect(-16, -5, 16, 5), { step: 6, jitter: 0.3 }), 'f-cream')),
      place(lx, FLOOR, {}, [
        path(cutD([[-34, -150], [34, -150], [34, -142], [24, -142], [26, 0], [18, 0], [16, -142], [-16, -142], [-18, 0], [-26, 0], [-24, -142], [-34, -142]], { step: 8, jitter: 0.4 }), 'f-wood'),
      ]),
      path(cutD([[lx - 18, ly - 2], [lx - 14, ly - 14], [lx + 10, ly - 16], [lx + 24, ly - 12], [lx + 16, ly - 2]], { step: 5, jitter: 0.3 }), 'f-wood'),
      piece('lamp-flame', '50% 100%', path(cutD([[lx + 20, ly - 14], [lx + 15, ly - 24], [lx + 20, ly - 38], [lx + 26, ly - 24]], { step: 3, jitter: 0.3 }), 'f-gold'), { loop: 'flicker' })),
    layer('frame', { depth: 1 },
      path(cutD(rect(L, TOP, R, BOTTOM), { step: 80, jitter: 1 }) + cutD([...frameBand].reverse(), { step: 16, jitter: 0.8 }), 'f-night', { 'fill-rule': 'evenodd' }),
      path(cutD(frameBand, { step: 16, jitter: 0.8 }) + cutD([...frameHole].reverse(), { step: 16, jitter: 0.8 }), 'f-wood', { 'fill-rule': 'evenodd' }),
      path(cutD(rect(FRAME.x0 - 60, FRAME.sill - 6, FRAME.x1 + 60, FRAME.sill + 26), { step: 20, jitter: 0.8 }), 'f-wood'),
      path(cutD(rect(L, FRAME.sill + 26, R, BOTTOM), { step: 40, jitter: 1 }), 'f-ink')),
  ];
}

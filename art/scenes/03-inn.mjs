/**
 * Scene 3 — No room at the inn. Mary and Joseph stand at the lit doorway of
 * the inn; the innkeeper shakes his head, the door slides shut, and the couple
 * turn toward a small stable glowing on the hill.
 */
import { joseph, mary, shepherd } from '../lib/figures.mjs';
import { circle, cutD, ellipse } from '../lib/paper.mjs';
import {
  EXTENT, glowDiscs, grassTufts, h, heightAt, hill, layer, path, piece, place, random, skyRect, starLayers, town,
} from '../lib/scenery.mjs';

export const id = '03-inn';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'At night in Bethlehem, Mary and Joseph stand at the lit doorway of a crowded inn. The door closes, ' +
  'and they turn toward a small stable glowing on the hill.';

const STREET = 905;
const SKYLINE = { base: 770, waves: [[0.004, 10, 0.5]] };
const FRONT = { base: 1004, waves: [[0.005, 6, 2.2], [0.013, 3, 0.4]] };
const STABLE = [560, 622];
const LANTERN = [366, 600];

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const arch = (x0, x1, spring, bottom) => {
  const r = (x1 - x0) / 2;
  return [[x0, bottom], ...ellipse(x0 + r, spring, r, r, { a0: Math.PI, a1: Math.PI * 2, n: 12 }), [x1, bottom]];
};

const DOOR = { x0: 160, x1: 252, spring: 736, bottom: STREET };
const WINDOWS = [rect(30, 560, 95, 630), rect(-330, 395, -262, 452), rect(-610, 600, -540, 668), rect(-170, 590, -105, 652)];

export function build() {
  const rnd = random(3);
  const { L, R, BOTTOM } = EXTENT;

  const skyline = town(rnd, {
    x0: L, x1: R, ground: (x) => heightAt(SKYLINE, x), minH: 40, maxH: 120, minW: 40, maxW: 86,
    cls: 'f-night', windowChance: 0.55, win: [6, 8],
  });

  const doorway = arch(DOOR.x0, DOOR.x1, DOOR.spring, DOOR.bottom);
  const wallOuter = [[-900, STREET], [-900, 330], [0, 330], [0, 470], [330, 470], [330, STREET]];
  const wall = path([wallOuter, doorway, ...WINDOWS].map((p, i) => cutD(i ? [...p].reverse() : p, { step: 14, jitter: 0.9 })).join(''), 'f-earth', { 'fill-rule': 'evenodd' });

  const hillPts = [[340, STREET], [420, 700], [500, 646], [620, 616], [800, 632], [1100, 690], [R, 712], [R, BOTTOM], [340, BOTTOM]];
  const [sx, sy] = STABLE;
  const stable = place(sx, sy + 4, {}, [
    path(cutD([[-44, 0], [-44, -38], [-52, -38], [0, -66], [52, -38], [44, -38], [44, 0]], { step: 8, jitter: 0.5 }), 'f-wood'),
    path(cutD(rect(-13, -28, 13, 0), { step: 6, jitter: 0.3 }), 'f-gold'),
  ]);

  const [lx, ly] = LANTERN;
  const lantern = piece('lantern', '50% 0%', [
    path(cutD(rect(lx - 1.5, ly, lx + 1.5, ly + 22), { step: 8, jitter: 0.2 }), 'f-ink'),
    path(cutD([[lx - 16, ly + 34], [lx, ly + 20], [lx + 16, ly + 34]], { step: 6, jitter: 0.3 }), 'f-ink'),
    path(cutD(rect(lx - 13, ly + 33, lx + 13, ly + 70), { step: 6, jitter: 0.3 }), 'f-ink'),
    path(cutD(rect(lx - 9, ly + 37, lx + 9, ly + 66), { step: 6, jitter: 0.3 }), 'f-gold'),
    path(cutD(rect(lx - 16, ly + 69, lx + 16, ly + 75), { step: 8, jitter: 0.3 }), 'f-ink'),
  ], { loop: 'swing' });

  return [
    layer('sky', { depth: 0, shadow: 'none' }, skyRect()),
    starLayers(rnd, { bottom: 650, wide: 36, core: 10 }),
    layer('skyline', { depth: 0.15 }, skyline.buildings, skyline.windows),
    layer('stable-hill', { depth: 0.3 }, path(cutD(hillPts, { step: 18, jitter: 1.2 }), 'f-hill'), stable),
    layer('stable-glow', { depth: 0.3, shadow: 'none', amb: 'pulse' },
      glowDiscs('stable-glow-discs', sx, sy - 14, [[90, 0.07], [55, 0.12], [30, 0.18]])),
    layer('street', { depth: 0.5 }, hill({ base: STREET, waves: [[0.003, 3, 0]] }, 'f-hill', { step: 24 })),
    // Behind the inn wall: warm light, the innkeeper, and the sliding door.
    layer('interior', { depth: 0.6, shadow: 'none' },
      [rect(DOOR.x0 - 30, DOOR.spring - 60, DOOR.x1 + 10, STREET + 2), ...WINDOWS.map(([[x0, y0], [x1], , [, y1]]) => rect(x0 - 6, y0 - 6, x1 + 6, y1 + 6))]
        .map((p) => path(cutD(p, { step: 30, jitter: 0.2 }), 'f-gold')),
      place(212, STREET + 6, { s: 0.92 }, shepherd('innkeeper', { staff: null })),
      piece('inn-door', '0% 50%', [
        path(cutD(arch(DOOR.x0 - 2, DOOR.x1 + 2, DOOR.spring, DOOR.bottom + 2), { step: 10, jitter: 0.5 }), 'f-wood'),
        path(cutD(circle(DOOR.x1 - 18, 830, 5, 10), { step: 3, jitter: 0.2 }), 'f-ink'),
      ])),
    layer('spill', { depth: 0.6, shadow: 'none' },
      path(cutD([[DOOR.x0, STREET], [DOOR.x1, STREET], [DOOR.x1 + 90, 1000], [DOOR.x0 - 70, 1000]], { step: 20, jitter: 0.6 }), 'f-gold', { 'fill-opacity': 0.22 })),
    layer('inn', { depth: 0.6 },
      wall,
      path(cutD(rect(-930, 458, 352, 474), { step: 20, jitter: 0.6 }), 'f-wood'),
      path(cutD(rect(-930, 320, 20, 334), { step: 20, jitter: 0.6 }), 'f-wood'),
      path(cutD([[330, 560], [372, 560], [372, 566], [330, 566]], { step: 8, jitter: 0.3 }), 'f-ink')),
    layer('lantern-glow', { depth: 0.6, shadow: 'none', amb: 'flicker' },
      glowDiscs('lantern-glow-discs', lx, ly + 52, [[130, 0.06], [80, 0.1], [44, 0.16]])),
    layer('lantern', { depth: 0.6 }, lantern),
    layer('couple', { depth: 0.7 },
      piece('couple', '50% 100%', [
        place(418, STREET + 8, {}, piece('joseph-turn', '50% 50%', place(0, 0, { flip: true }, joseph('joseph')))),
        place(490, STREET + 8, {}, piece('mary-turn', '50% 50%', place(0, 0, { flip: true }, mary('mary')))),
      ])),
    layer('front', { depth: 1 },
      hill(FRONT, 'f-ink', { step: 16, jitter: 1.2 }),
      grassTufts(rnd, FRONT, { gap: [70, 130], size: [14, 30] }),
      place(-120, FRONT.base + 6, {}, path(cutD([[-26, 0], [-30, -40], [-20, -62], [-12, -66], [-12, -74], [12, -74], [12, -66], [20, -62], [30, -40], [26, 0]], { step: 8 }), 'f-ink')),
      h('circle', { cx: 700, cy: FRONT.base + 4, r: 26, class: 'f-ink' })),
  ];
}

/**
 * Scene 4 — The birth. Inside the stable: Mary kneels by the manger, Joseph
 * stands with his staff, the ox and donkey watch. A star shines through the
 * window, and warm light swells from the manger.
 */
import { donkey, joseph, manger, mary, ox } from '../lib/figures.mjs';
import { cutD, sparkle } from '../lib/paper.mjs';
import {
  EXTENT, glowDiscs, grassTufts, h, layer, path, piece, place, random, rays, skyRect, starLayers,
} from '../lib/scenery.mjs';

export const id = '04-birth';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'Inside a wooden stable at night, Mary kneels beside a manger where the newborn Jesus lies wrapped in cloth. ' +
  'Joseph stands nearby with his staff, an ox and a donkey look on, and a star shines through the window.';

const FLOOR = 930;
const MANGER = [300, 958];
const LIGHT = [300, 860];
const WINDOW = { x0: 228, x1: 372, y0: 190, y1: 330 };
const STAR = [300, 262];
const FRONT = { base: 1012, waves: [[0.006, 5, 1], [0.017, 3, 0.2]] };

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export function build() {
  const rnd = random(4);
  const { r, rand } = rnd;
  const { L, R, TOP, BOTTOM } = EXTENT;

  // Back wall of vertical planks with a window cut out.
  const win = rect(WINDOW.x0, WINDOW.y0, WINDOW.x1, WINDOW.y1);
  const wall = path(cutD(rect(L, TOP, R, FLOOR + 40), { step: 60, jitter: 1 }) + cutD([...win].reverse(), { step: 10, jitter: 0.8 }), 'f-earth', { 'fill-rule': 'evenodd' });
  const seams = [];
  for (let x = L + 40; x < R; x += rand(48, 70)) {
    if (x > WINDOW.x0 - 4 && x < WINDOW.x1 + 4) continue;
    seams.push(path(cutD(rect(x, TOP, x + 3, FLOOR + 40), { step: 40, jitter: 0.5 }), 'f-wood'));
  }
  const winFrame = [
    rect(WINDOW.x0 - 10, WINDOW.y0 - 10, WINDOW.x1 + 10, WINDOW.y0), rect(WINDOW.x0 - 10, WINDOW.y1, WINDOW.x1 + 10, WINDOW.y1 + 12),
    rect(WINDOW.x0 - 10, WINDOW.y0, WINDOW.x0, WINDOW.y1), rect(WINDOW.x1, WINDOW.y0, WINDOW.x1 + 10, WINDOW.y1),
    rect(296, WINDOW.y0, 304, WINDOW.y1),
  ].map((p) => path(cutD(p, { step: 12, jitter: 0.5 }), 'f-wood'));
  const rafters = [
    [[-1600, 380], [300, -40], [300, -10], [-1600, 410]],
    [[2200, 380], [300, -40], [300, -10], [2200, 410]],
    rect(L, 60, R, 84),
  ].map((p) => path(cutD(p, { step: 30, jitter: 1 }), 'f-wood'));
  const posts = [-260, 860].map((x) => path(cutD(rect(x, TOP, x + 34, FLOOR + 20), { step: 30, jitter: 0.8 }), 'f-wood'));

  // Straw floor with a ragged top edge.
  const floorTop = [];
  for (let x = L; x <= R; x += 14) floorTop.push([x, FLOOR - (r() < 0.3 ? rand(4, 12) : rand(0, 3))]);
  const floor = path(cutD([...floorTop, [R, BOTTOM], [L, BOTTOM]], { step: 14, jitter: 0.4 }), 'f-sand');
  const straws = Array.from({ length: 70 }, () => {
    const x = rand(L + 100, R - 100);
    const y = rand(FLOOR + 10, 1010);
    const a = rand(-0.6, 0.6);
    const len = rand(10, 22);
    return path(cutD([[x, y], [x + Math.cos(a) * len, y + Math.sin(a) * len], [x + Math.cos(a) * len, y + Math.sin(a) * len + 2], [x, y + 2]], { step: 20, jitter: 0.2 }), 'f-earth', { 'fill-opacity': 0.5 });
  });

  return [
    layer('sky', { depth: 0, shadow: 'none' }, skyRect()),
    starLayers(rnd, { bottom: 400, wide: 10, core: 14 }),
    layer('star', { depth: 0.05, shadow: 'none' },
      piece('star', '50% 50%', [
        rays('star-rays', ...STAR, { count: 12, long: 120, short: 80, width: 0.07, opacity: 0.18 }),
        path(cutD(sparkle(...STAR, 30), { step: 6, jitter: 0.4 }), 'f-gold'),
        path(cutD(sparkle(STAR[0], STAR[1], 13).map(([x, y]) => [STAR[0] + (x - STAR[0]) * 0.7 - (y - STAR[1]) * 0.7, STAR[1] + (x - STAR[0]) * 0.7 + (y - STAR[1]) * 0.7]), { step: 5, jitter: 0.3 }), 'f-cream'),
      ])),
    layer('wall', { depth: 0.25 }, wall, seams, rafters, winFrame, posts),
    layer('glow', { depth: 0.3, shadow: 'none', amb: 'pulse' },
      glowDiscs('glow-discs', ...LIGHT, [[520, 0.05], [380, 0.07], [260, 0.1], [160, 0.14], [90, 0.2]])),
    layer('animals', { depth: 0.4 },
      place(70, FLOOR + 6, { s: 0.95 }, ox('ox')),
      place(535, FLOOR + 10, { flip: true, s: 0.95 }, donkey('donkey', { blanket: false }))),
    layer('floor', { depth: 0.45 }, floor, straws),
    layer('family', { depth: 0.55 },
      place(178, FLOOR + 20, { s: 0.95 }, mary('mary', { pose: 'kneeling' })),
      place(...MANGER, { s: 0.9 }, manger('manger')),
      place(452, FLOOR + 24, { flip: true, s: 0.92 }, joseph('joseph'))),
    layer('baby-light', { depth: 0.55, shadow: 'none', amb: 'pulse' },
      glowDiscs('baby-glow', MANGER[0] + 1, MANGER[1] - 76, [[48, 0.12], [30, 0.18]], 'f-cream')),
    layer('front', { depth: 1 },
      path(cutD([[L, FRONT.base], ...Array.from({ length: 40 }, (_, i) => [L + (i * (R - L)) / 39, FRONT.base + Math.sin(i * 1.7) * 4]), [R, FRONT.base], [R, BOTTOM], [L, BOTTOM]], { step: 18, jitter: 1 }), 'f-ink'),
      grassTufts(rnd, FRONT, { cls: 'f-sand', gap: [36, 60], size: [12, 26], prefix: 'straw' }),
      h('rect', { x: L, y: -1100, width: R - L, height: 1060, class: 'f-ink' }),
      path(cutD([[L, -40], [R, -40], [R, -14], [L, -6]], { step: 24, jitter: 1.2 }), 'f-ink')),
  ];
}

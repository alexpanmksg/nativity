/**
 * Scene 7 — Closing. Bethlehem at night from a windowsill; windows light up
 * one by one. The visitor taps the candle on the sill to light it.
 */
import { circle, cutD, ellipse } from '../lib/paper.mjs';
import {
  EXTENT, glowDiscs, heightAt, hill, layer, path, piece, place, random, skyRect, starLayers, town,
} from '../lib/scenery.mjs';

export const id = '07-closing';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'Bethlehem at night under a bright star, seen from a windowsill where a single candle stands. ' +
  'One by one the windows of the town light up.';

// Candle drawn in local units (base at 0, top of wax at -116), scaled up on the sill.
export const CANDLE = { x: 300, base: 958, s: 1.6 };
const STAR = [300, 150];
const HILLS = { base: 690, waves: [[0.0024, 34, 1.1], [0.007, 12, 2.6]] };
const TOWN_HILL = { base: 800, waves: [[0.002, 22, 0.3], [0.006, 8, 1.4]] };
const SILL = 958;

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export function build() {
  const rnd = random(7);
  const { L, R, BOTTOM } = EXTENT;

  const bethlehem = town(rnd, {
    x0: L, x1: R, ground: (x) => heightAt(TOWN_HILL, x), minH: 46, maxH: 130, minW: 40, maxW: 88,
    cls: 'f-night', windowChance: 0.85, win: [7, 9],
  });
  // Spread the windows over three layers that light up in turn.
  const windowSets = [[], [], []];
  bethlehem.windows.forEach((w, i) => windowSets[(i * 7) % 3].push(w));

  const cx = 0;
  const top = -116;
  const base = 0;
  const atCandle = (...children) => place(CANDLE.x, CANDLE.base, { s: CANDLE.s }, ...children);
  const drips = [[cx - 14, top], [cx - 14, top + 10], [cx - 10, top + 16], [cx - 7, top + 6], [cx + 2, top + 4], [cx + 6, top + 22], [cx + 10, top + 8], [cx + 14, top + 4], [cx + 14, top]];

  return [
    layer('sky', { depth: 0, shadow: 'none' }, skyRect()),
    starLayers(rnd, { bottom: 700, wide: 46, core: 16 }),
    layer('star', { depth: 0.05, shadow: 'none', amb: 'pulse' },
      glowDiscs('star-glow', ...STAR, [[120, 0.06], [70, 0.1], [36, 0.16]], 'f-cream'),
      path(cutD([[STAR[0], STAR[1] - 26], [STAR[0] + 6, STAR[1] - 6], [STAR[0] + 26, STAR[1]], [STAR[0] + 6, STAR[1] + 6], [STAR[0], STAR[1] + 34], [STAR[0] - 6, STAR[1] + 6], [STAR[0] - 26, STAR[1]], [STAR[0] - 6, STAR[1] - 6]], { step: 5, jitter: 0.3 }), 'f-gold')),
    layer('hills', { depth: 0.2 }, hill(HILLS, 'f-dusk', { step: 22 })),
    layer('town', { depth: 0.35 }, hill(TOWN_HILL, 'f-hill'), bethlehem.buildings),
    windowSets.map((set, i) => layer(`windows-${i + 1}`, { depth: 0.35, shadow: 'none' }, set)),
    layer('candle-glow', { depth: 0.8, shadow: 'none', amb: 'flicker' },
      atCandle(glowDiscs('candle-glow-discs', cx, top - 18, [[220, 0.05], [150, 0.07], [96, 0.1], [58, 0.14], [30, 0.2]]))),
    layer('sill', { depth: 0.8 },
      path(cutD(rect(L, SILL, R, BOTTOM), { step: 30, jitter: 1 }), 'f-wood'),
      path(cutD(rect(L, SILL - 8, R, SILL + 6), { step: 30, jitter: 0.8 }), 'f-earth'),
      atCandle(
        path(cutD(ellipse(cx, base - 2, 44, 9, { n: 20 }), { step: 8, jitter: 0.4 }), 'f-earth'),
        path(cutD(rect(cx - 14, top, cx + 14, base - 6), { step: 10, jitter: 0.4 }), 'f-cream'),
        path(cutD(drips, { step: 5, jitter: 0.3 }), 'f-cream'),
        path(cutD(rect(cx - 1.4, top - 13, cx + 1.4, top + 1), { step: 6, jitter: 0.1 }), 'f-ink')),
      [[-300, 0.9], [900, 0.8]].map(([x, s]) => place(x, SILL - 4, { s },
        path(cutD([[-24, 0], [-30, -38], [-18, -60], [-10, -62], [-10, -70], [10, -70], [10, -62], [18, -60], [30, -38], [24, 0]], { step: 8 }), 'f-earth'))),
      path(cutD(circle(-120, SILL - 14, 14, 16), { step: 5, jitter: 0.3 }), 'f-sand'),
      path(cutD(circle(-96, SILL - 10, 10, 14), { step: 5, jitter: 0.3 }), 'f-sand')),
    layer('flame', { depth: 0.8, shadow: 'none' }, atCandle(
      piece('flame', '50% 100%', [
        path(cutD([[cx, top - 8], [cx - 9, top - 22], [cx - 6, top - 38], [cx, top - 56], [cx + 6, top - 38], [cx + 9, top - 22]], { step: 4, jitter: 0.3 }), 'f-gold'),
        path(cutD([[cx, top - 10], [cx - 4, top - 20], [cx, top - 34], [cx + 4, top - 20]], { step: 3, jitter: 0.2 }), 'f-cream'),
      ], { loop: 'flicker' }))),
  ];
}

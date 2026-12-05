/**
 * Scene 6 — The star and the Magi. Three wise men on camels cross the desert
 * dunes at night as the great star rises and brightens ahead of them.
 */
import { camel } from '../lib/figures.mjs';
import { cutD, sparkle } from '../lib/paper.mjs';
import {
  EXTENT, glowDiscs, heightAt, hill, layer, palm, path, piece, place, random, rays, skyRect, starLayers,
} from '../lib/scenery.mjs';

export const id = '06-magi';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'Three wise men ride camels in a line across moonlit desert dunes, carrying gifts, ' +
  'as a great star rises and shines brightly in the sky ahead of them.';

const STAR = [300, 210];
const DUNES_FAR = { base: 720, waves: [[0.003, 44, 0.8], [0.009, 14, 2.3]] };
const DUNES_MID = { base: 868, waves: [[0.0018, 8, 1.6], [0.006, 4, 0.2]] };
const DUNES_NEAR = { base: 1002, waves: [[0.0026, 22, 2.9], [0.008, 7, 1.2]] };

const rotate45 = ([cx, cy], pts) => pts.map(([x, y]) => [cx + (x - cx - (y - cy)) * 0.7071, cy + (x - cx + (y - cy)) * 0.7071]);

export function build() {
  const rnd = random(6);
  const [sx, sy] = STAR;

  const caravanY = heightAt(DUNES_MID, 300) + 4;

  return [
    layer('sky', { depth: 0, shadow: 'none' }, skyRect()),
    starLayers(rnd, { bottom: 780, wide: 50, core: 18 }),
    layer('star-glow', { depth: 0.06, shadow: 'none', amb: 'pulse' },
      rays('star-rays', sx, sy, { count: 20, long: 900, short: 520, width: 0.035, opacity: 0.07, cls: 'f-cream' }),
      glowDiscs('star-glow-discs', sx, sy, [[260, 0.05], [170, 0.08], [100, 0.12], [55, 0.18]], 'f-cream')),
    layer('star', { depth: 0.06, shadow: 'none' },
      piece('star', '50% 50%', [
        path(cutD(rotate45(STAR, sparkle(sx, sy, 24)), { step: 5, jitter: 0.3 }), 'f-gold'),
        path(cutD(sparkle(sx, sy, 46), { step: 6, jitter: 0.4 }), 'f-gold'),
        path(cutD(sparkle(sx, sy, 16), { step: 4, jitter: 0.2 }), 'f-cream'),
      ])),
    layer('dunes-far', { depth: 0.2 },
      hill(DUNES_FAR, 'f-dusk', { step: 24, jitter: 1.2 }),
      [[-900, 0.5], [-860, 0.42], [520, 0.45], [556, 0.38], [1400, 0.5]].map(([x, s]) => palm(x, heightAt(DUNES_FAR, x) + 6, s, 'f-night'))),
    layer('dunes-mid', { depth: 0.4 }, hill(DUNES_MID, 'f-earth', { step: 22, jitter: 1.2 })),
    layer('caravan', { depth: 0.4 },
      piece('caravan', '50% 100%', place(0, caravanY, { s: 0.82 }, [
        place(-230, 0, {}, camel('camel-1', { cloak: 'f-sand', delay: -0.3 })),
        place(0, 0, {}, camel('camel-2', { cloak: 'f-dusk', delay: -0.6 })),
        place(230, 0, {}, camel('camel-3', { cloak: 'f-cream', delay: 0 })),
      ]))),
    layer('dunes-near', { depth: 1 },
      hill(DUNES_NEAR, 'f-wood', { step: 18, jitter: 1.2 }),
      [[-70, 1.05], [-30, 0.8], [700, 1.1], [-700, 1], [1300, 1.05]].map(([x, s], i) => palm(x, heightAt(DUNES_NEAR, x) + 10, s, 'f-ink', i % 2 ? -5 : 5))),
  ];
}

/**
 * Scene 2 — The journey. Mary rides the donkey and Joseph leads, crossing the
 * hills by moonlight as you scroll. The camera pans with them (horizontal
 * parallax), so the hills slide at different speeds.
 */
import { donkey, joseph, mary } from '../lib/figures.mjs';
import { cutD, ellipse, ridge } from '../lib/paper.mjs';
import {
  EXTENT, cloud, glowDiscs, grassTufts, heightAt, hill, layer, path, piece, place, random, skyRect, starLayers, tree,
} from '../lib/scenery.mjs';

export const id = '02-journey';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'Under a crescent moon, Mary rides a donkey and Joseph walks ahead, travelling along a winding road over the hills toward Bethlehem.';

const HILLS_FAR = { base: 690, waves: [[0.0021, 46, 0.4], [0.0067, 15, 2.1]] };
const HILLS_NEAR = { base: 790, waves: [[0.0028, 30, 2.6], [0.008, 10, 0.7]] };
const LAND = { base: 862, waves: [[0.003, 8, 1.4]] };
const ROAD_TOP = { base: 884, waves: [[0.0035, 6, 0.2], [0.011, 2, 1]] };
const ROAD_Y = 903;
const GRASS = { base: 1000, waves: [[0.0045, 10, 1.9], [0.012, 4, 0.4]] };

export function build() {
  const rnd = random(2);
  const { rand } = rnd;
  const { L, R, BOTTOM } = EXTENT;

  // Road: a band whose top edge wanders a little; its bottom edge is lower.
  const top = ridge(L, R, ROAD_TOP.base, ROAD_TOP.waves, 0, 30).slice(0, -2);
  const bottom = ridge(L, R, ROAD_TOP.base + 30, [[0.0035, 7, 0.9]], 0, 30).slice(0, -2).reverse();
  const road = path(cutD([...top, ...bottom], { step: 20, jitter: 1 }), 'f-earth');

  const nearTrees = [-1300, -820, -380, -60, 120, 560, 940, 1500, 1900].map((x, i) =>
    tree(x, heightAt(HILLS_NEAR, x) + 6, 0.7 + (i % 3) * 0.18, 'f-hill'));
  const farTrees = [-1100, -500, 40, 470, 1200, 1700].map((x) => tree(x, heightAt(HILLS_FAR, x) + 4, 0.38, 'f-night'));

  const meteor = [[0, 0], [-190, -70], [-188, -76], [2, -4]];

  return [
    layer('sky', { depth: 0, shadow: 'none' }, skyRect()),
    starLayers(rnd, { bottom: 760 }),
    // Drawn at its start point; the scene slides the whole layer down-right.
    layer('meteor', { depth: 0, shadow: 'none' },
      place(40, 60, {}, piece('meteor-streak', '100% 100%', [
        path(cutD(meteor, { step: 20, jitter: 0.3 }), 'f-cream', { 'fill-opacity': 0.8 }),
        path(cutD(ellipse(0, -2, 4, 4, { n: 10 }), { step: 3, jitter: 0.2 }), 'f-cream'),
      ]))),
    layer('moon', { depth: 0.05 },
      glowDiscs('moon-glow', 478, 170, [[110, 0.05], [80, 0.07]], 'f-cream'),
      path(cutD(ellipse(478, 170, 46, 46, { n: 40 }), { step: 8, jitter: 0.6 }) +
        cutD(ellipse(498, 160, 40, 40, { n: 40 }).reverse(), { step: 8, jitter: 0.6 }), 'f-cream', { 'fill-rule': 'evenodd' })),
    layer('clouds', { depth: 0.1, amb: 'drift' },
      cloud(80, 300, 210, 24), cloud(620, 120, 240, 28), cloud(-700, 160, 300, 30), cloud(1350, 360, 280, 26), cloud(-1300, 420, 220, 22)),
    layer('hills-far', { depth: 0.2 }, hill(HILLS_FAR, 'f-dusk', { step: 22 }), farTrees),
    layer('hills-near', { depth: 0.4 }, hill(HILLS_NEAR, 'f-night'), nearTrees),
    layer('land', { depth: 0.6 }, hill(LAND, 'f-hill', { step: 18 }), road),
    layer('travellers', { depth: 0.6 },
      piece('travellers', '50% 100%', place(0, ROAD_Y, {}, [
        place(-60, 0, { s: 1.18 }, [
          donkey('donkey', { walking: true }),
          place(-4, -70, {}, piece('mary-ride', '50% 100%', mary('mary', { pose: 'seated' }), { loop: 'walk-bob', delay: -0.2 })),
        ]),
        place(78, 0, { s: 0.9 }, piece('joseph-walk', '50% 100%', joseph('joseph'), { loop: 'walk-bob' })),
      ]))),
    layer('grass', { depth: 1 },
      hill(GRASS, 'f-ink', { step: 16, jitter: 1.2 }),
      grassTufts(rnd, GRASS),
      [-900, -200, 680, 1400].map((x) => path(cutD(ellipse(x, heightAt(GRASS, x) + 8, rand(40, 60), 22, { a0: Math.PI, a1: Math.PI * 2, n: 12 }), { step: 10 }), 'f-ink'))),
  ];
}

/**
 * Scene 5 — The shepherds.
 * Core frame (portrait) is 600 x 1300. Keep key action between y 100 and
 * y 980: the narration band covers roughly the bottom quarter on phones.
 */
import { angel, kneelingShepherd, miniAngelSymbol, sheep, shepherd } from '../lib/figures.mjs';
import {
  EXTENT, cloud, glowDiscs, grassTufts, h, heightAt, hill, layer, place, random, rays, skyRect, starLayers, town,
} from '../lib/scenery.mjs';

export const id = '05-shepherds';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'Shepherds keep watch over their sheep on a hillside at night, below the distant lights of Bethlehem. ' +
  'An angel appears in a burst of golden light, and the heavenly host fills the sky.';

const ANGEL = [300, 250];
const GLOW = [300, 232];

const HILLS_FAR = { base: 640, waves: [[0.002, 42, 2.4], [0.006, 14, 1]] };
const HILLS_MID = { base: 745, waves: [[0.0025, 34, 1.2], [0.007, 11, 0.3]] };
const GROUND = { base: 852, waves: [[0.0032, 18, 0.6], [0.009, 6, 2]] };
const GRASS = { base: 990, waves: [[0.004, 9, 0.3], [0.013, 4, 1.1]] };

export function build() {
  const rnd = random(5);
  const { r, rand } = rnd;
  const { L, R } = EXTENT;

  /* Heavenly host: scattered small angels at three depths. */
  const placed = [];
  const hostLayer = (name, depth, count, [s0, s1]) => {
    const angels = [];
    let tries = 0;
    while (angels.length < count && tries++ < 2000) {
      const core = angels.length < count / 2;
      const x = core ? rand(-150, 750) : rand(L + 100, R - 100);
      const y = core ? rand(-450, 600) : rand(-800, 600);
      const nearAngel = x > 130 && x < 470 && y > 90 && y < 440;
      if (nearAngel || placed.some(([px, py]) => Math.hypot(px - x, py - y) < 85)) continue;
      placed.push([x, y]);
      angels.push(place(x, y, { s: +rand(s0, s1).toFixed(2), rot: Math.round(rand(-10, 10)), flip: r() < 0.5 }, h('use', { href: '#s5-mini-angel' })));
    }
    return layer(name, { depth, amb: 'hover-slow' }, angels);
  };

  const bethlehem = town(rnd, { x0: 172, x1: 282, ground: (x) => heightAt(HILLS_FAR, x) });
  const onGround = (x) => heightAt(GROUND, x) + 10;
  const flock = [
    [70, 935, false, 1], [215, 958, true, 0.95], [395, 940, false, 1], [520, 962, true, 0.9], [300, 968, false, 0.68],
    [-260, 940, false, 1], [-470, 960, true, 0.9], [-780, 938, false, 1], [-1050, 958, true, 0.95],
    [760, 940, true, 1], [980, 960, false, 0.9], [1260, 940, true, 1], [1560, 958, false, 0.95],
  ];

  return [
    h('defs', {}, miniAngelSymbol('s5-mini-angel')),
    layer('sky', { depth: 0, shadow: 'none' }, skyRect()),
    starLayers(rnd),
    layer('clouds', { depth: 0.08, amb: 'drift' },
      cloud(-60, 70, 230, 26), cloud(560, -60, 260, 30), cloud(140, 520, 170, 20),
      cloud(-900, 260, 280, 28), cloud(1300, 180, 300, 30), cloud(-1350, -200, 240, 24), cloud(1800, 480, 220, 22)),
    layer('glow', { depth: 0.12, shadow: 'none' },
      rays('glow-rays', ...GLOW),
      glowDiscs('glow-discs', ...GLOW, [[320, 0.06], [245, 0.08], [180, 0.11], [122, 0.15], [76, 0.2]])),
    hostLayer('host-1', 0.1, 18, [0.5, 0.65]),
    hostLayer('host-2', 0.14, 16, [0.65, 0.8]),
    hostLayer('host-3', 0.18, 12, [0.8, 1]),
    layer('angel', { depth: 0.2, amb: 'hover' }, place(...ANGEL, {}, angel('angel'))),
    layer('hills-far', { depth: 0.25 }, hill(HILLS_FAR, 'f-dusk', { step: 22 }), bethlehem.buildings, bethlehem.windows),
    layer('hills-mid', { depth: 0.4 }, hill(HILLS_MID, 'f-night')),
    layer('ground', { depth: 0.6 }, hill(GROUND, 'f-hill', { step: 18, jitter: 1.3 })),
    layer('shepherds', { depth: 0.6 },
      place(110, onGround(110), {}, shepherd('shepherd-1', { staff: 'back' })),
      place(305, onGround(305), {}, kneelingShepherd('shepherd-2')),
      place(495, onGround(495), { flip: true }, shepherd('shepherd-3', { staff: 'front' }))),
    layer('sheep', { depth: 0.75 },
      flock.map(([x, y, flip, s], i) => place(x, y, { flip, s }, sheep(`sheep-${i + 1}`, { delay: rand(0, 7), duration: +rand(6, 9).toFixed(1) })))),
    layer('grass', { depth: 1 }, hill(GRASS, 'f-ink', { step: 16, jitter: 1.2 }), grassTufts(rnd, GRASS)),
  ];
}

/**
 * Scene 5 — The shepherds.
 * Core frame (portrait) is 600 x 1300; art extends far past it on every side
 * for landscape screens. Keep key action between y 100 and y 980: the
 * narration band covers roughly the bottom quarter on phones.
 */
import { angel, kneelingShepherd, miniAngelSymbol, sheep, shepherd } from '../lib/figures.mjs';
import { circle, cutD, ellipse, ridge, ridgeY, rng, sparkle } from '../lib/paper.mjs';
import { g, h, layer, path, piece, place } from '../lib/svg.mjs';

export const id = '05-shepherds';
export const viewBox = [0, 0, 600, 1300];
export const title =
  'Shepherds keep watch over their sheep on a hillside at night, below the distant lights of Bethlehem. ' +
  'An angel appears in a burst of golden light, and the heavenly host fills the sky.';

const L = -1600; // left edge of drawn art
const R = 2200; // right edge
const TOP = -1100;
const BOTTOM = 1900;

const ANGEL = [300, 250];
const GLOW = [300, 232];

const HILLS_FAR = { base: 640, waves: [[0.002, 42, 2.4], [0.006, 14, 1]] };
const HILLS_MID = { base: 745, waves: [[0.0025, 34, 1.2], [0.007, 11, 0.3]] };
const GROUND = { base: 852, waves: [[0.0032, 18, 0.6], [0.009, 6, 2]] };
const GRASS = { base: 990, waves: [[0.004, 9, 0.3], [0.013, 4, 1.1]] };

export function build() {
  const r = rng(5);
  const rand = (a, b) => a + r() * (b - a);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];

  /* ---------- Stars: three layers that twinkle out of step ---------- */
  const starLayer = (name, amb) => {
    const stars = [];
    const add = (x, y) => {
      if (r() < 0.22) stars.push(path(cutD(sparkle(x, y, rand(4, 8)), { step: 3, jitter: 0.3 }), pick(['f-gold', 'f-cream'])));
      else stars.push(h('circle', { cx: Math.round(x), cy: Math.round(y), r: rand(1.3, 2.8).toFixed(1), class: r() < 0.2 ? 'f-gold' : 'f-cream' }));
    };
    for (let i = 0; i < 42; i++) add(rand(L, R), rand(TOP, 700));
    for (let i = 0; i < 14; i++) add(rand(-150, 750), rand(-300, 600));
    return layer(name, { depth: 0.03, shadow: 'none', amb }, stars);
  };

  /* ---------- Clouds: long paper strips with a scalloped top ---------- */
  const cloud = (cx, cy, rx, ry) => {
    const top = ellipse(cx, cy, rx, ry, { a0: Math.PI, a1: Math.PI * 2, n: 30, bump: 0.35, bumps: 11 });
    return path(cutD([...top, [cx + rx * 0.9, cy + ry * 0.35], [cx - rx * 0.9, cy + ry * 0.35]], { step: 14 }), 'f-cloud');
  };

  /* ---------- Heavenly host: scattered small angels, three depths ---------- */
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

  /* ---------- Bethlehem, far away on the hills ---------- */
  const town = () => {
    const parts = [];
    const windows = [];
    let x = 172;
    while (x < 282) {
      const w = rand(12, 22);
      const hgt = rand(12, 30);
      const base = ridgeY(x + w / 2, HILLS_FAR.base, HILLS_FAR.waves) + 6;
      parts.push([[x, base], [x, base - hgt], [x + w, base - hgt], [x + w, base]]);
      if (r() < 0.3) parts.push(ellipse(x + w / 2, base - hgt, w / 2.4, w / 2.4, { a0: Math.PI, a1: Math.PI * 2, n: 8 }));
      if (r() < 0.6) windows.push(h('rect', { x: (x + rand(3, w - 6)).toFixed(1), y: (base - hgt + rand(4, hgt - 6)).toFixed(1), width: 3, height: 3.5, class: 'f-gold' }));
      x += w - 2;
    }
    return g({ id: 'bethlehem' }, parts.map((p) => path(cutD(p, { step: 6, jitter: 0.35 }), 'f-night')), windows);
  };

  /* ---------- Shepherds, standing on the ground ridge ---------- */
  const onGround = (x) => ridgeY(x, GROUND.base, GROUND.waves) + 10;

  /* ---------- Sheep ---------- */
  const flock = [
    [70, 935, false, 1], [215, 958, true, 0.95], [395, 940, false, 1], [520, 962, true, 0.9], [300, 968, false, 0.68],
    [-260, 940, false, 1], [-470, 960, true, 0.9], [-780, 938, false, 1], [-1050, 958, true, 0.95],
    [760, 940, true, 1], [980, 960, false, 0.9], [1260, 940, true, 1], [1560, 958, false, 0.95],
  ];

  /* ---------- Foreground grass tufts ---------- */
  const tufts = [];
  for (let x = L + 20, i = 0; x < R; x += rand(42, 70), i++) {
    const blades = [];
    const n = 3 + Math.floor(r() * 3);
    for (let b = 0; b < n; b++) {
      const bx = (b - (n - 1) / 2) * 5;
      const a = ((b - (n - 1) / 2) * 14 + rand(-6, 6)) * (Math.PI / 180);
      const len = rand(18, 42);
      blades.push([[bx - 2.6, 2], [bx + Math.sin(a) * len, -Math.cos(a) * len], [bx + 2.6, 2]]);
    }
    const y = ridgeY(x, GRASS.base, GRASS.waves) + 3;
    // Delays on a 0.425s grid so the stepped frames of many tufts coincide.
    tufts.push(
      place(x, y, {}, piece(`grass-tuft-${i}`, '50% 100%', blades.map((p) => path(cutD(p, { step: 8, jitter: 0.4 }), 'f-ink')), {
        loop: 'sway',
        delay: -0.425 * Math.floor(r() * 8),
      })),
    );
  }

  const defs = h('defs', {}, miniAngelSymbol('s5-mini-angel'));

  return [
    defs,
    layer('sky', { depth: 0, shadow: 'none' }, h('rect', { x: L, y: TOP, width: R - L, height: BOTTOM - TOP, class: 'f-night-deep' })),
    starLayer('stars-a', 'twinkle-a'),
    starLayer('stars-b', 'twinkle-b'),
    starLayer('stars-c', 'twinkle-c'),
    layer('clouds', { depth: 0.08, amb: 'drift' },
      cloud(-60, 70, 230, 26), cloud(560, -60, 260, 30), cloud(140, 520, 170, 20),
      cloud(-900, 260, 280, 28), cloud(1300, 180, 300, 30), cloud(-1350, -200, 240, 24), cloud(1800, 480, 220, 22)),
    layer('glow', { depth: 0.12, shadow: 'none' },
      piece('glow-rays', '50% 50%', Array.from({ length: 16 }, (_, k) => {
        const a = (k * 22.5 * Math.PI) / 180;
        const len = k % 2 ? 560 : 760;
        const w = 0.05;
        const [cx, cy] = GLOW;
        return path(cutD([[cx, cy], [cx + Math.cos(a - w) * len, cy + Math.sin(a - w) * len], [cx + Math.cos(a + w) * len, cy + Math.sin(a + w) * len]], { step: 30, jitter: 1 }), 'f-gold', { 'fill-opacity': 0.07 });
      }), { loop: 'spin' }),
      piece('glow-discs', '50% 50%', [
        [320, 0.06], [245, 0.08], [180, 0.11], [122, 0.15], [76, 0.2],
      ].map(([rad, o]) => path(cutD(circle(GLOW[0], GLOW[1], rad, 48), { step: 14, jitter: 1.2 }), 'f-gold', { 'fill-opacity': o }))),
    ),
    hostLayer('host-1', 0.1, 18, [0.5, 0.65]),
    hostLayer('host-2', 0.14, 16, [0.65, 0.8]),
    hostLayer('host-3', 0.18, 12, [0.8, 1]),
    layer('angel', { depth: 0.2, amb: 'hover' }, place(ANGEL[0], ANGEL[1], {}, angel('angel'))),
    layer('hills-far', { depth: 0.25 },
      path(cutD(ridge(L, R, HILLS_FAR.base, HILLS_FAR.waves, BOTTOM), { step: 22, jitter: 1.4 }), 'f-dusk'),
      town()),
    layer('hills-mid', { depth: 0.4 },
      path(cutD(ridge(L, R, HILLS_MID.base, HILLS_MID.waves, BOTTOM), { step: 20, jitter: 1.4 }), 'f-night')),
    layer('ground', { depth: 0.6 },
      path(cutD(ridge(L, R, GROUND.base, GROUND.waves, BOTTOM), { step: 18, jitter: 1.3 }), 'f-hill')),
    layer('shepherds', { depth: 0.6 },
      place(110, onGround(110), {}, shepherd('shepherd-1', { staff: 'back' })),
      place(305, onGround(305), {}, kneelingShepherd('shepherd-2')),
      place(495, onGround(495), { flip: true }, shepherd('shepherd-3', { staff: 'front' })),
    ),
    layer('sheep', { depth: 0.75 },
      flock.map(([x, y, flip, s], i) => place(x, y, { flip, s }, sheep(`sheep-${i + 1}`, { delay: rand(0, 7), duration: +rand(6, 9).toFixed(1) })))),
    layer('grass', { depth: 1 },
      path(cutD(ridge(L, R, GRASS.base, GRASS.waves, BOTTOM), { step: 16, jitter: 1.2 }), 'f-ink'),
      tufts),
  ];
}

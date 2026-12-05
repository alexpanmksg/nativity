/**
 * Reusable scenery for the scene generators: sky, stars, clouds, hills,
 * towns, grass and light. Every scene uses a 600 x 1300 portrait core and
 * draws out to EXTENT so landscape screens never see an edge.
 */
import { circle, cutD, ellipse, ridge, ridgeY, rng, sparkle } from './paper.mjs';
import { g, h, layer, path, piece, place } from './svg.mjs';

export const EXTENT = { L: -1600, R: 2200, TOP: -1100, BOTTOM: 1900 };
const { L, R, TOP, BOTTOM } = EXTENT;

/** Seeded random helpers for one scene. */
export function random(seed) {
  const r = rng(seed);
  return {
    r,
    rand: (a, b) => a + r() * (b - a),
    pick: (arr) => arr[Math.floor(r() * arr.length)],
  };
}

export const skyRect = (cls = 'f-night-deep') =>
  h('rect', { x: L, y: TOP, width: R - L, height: BOTTOM - TOP, class: cls });

/** Three star layers that twinkle out of step (whole-layer opacity loops). */
export function starLayers(rnd, { bottom = 700, wide = 42, core = 14, depth = 0.03 } = {}) {
  const { r, rand, pick } = rnd;
  const make = (name, amb) => {
    const stars = [];
    const add = (x, y) => {
      if (r() < 0.22) stars.push(path(cutD(sparkle(x, y, rand(4, 8)), { step: 3, jitter: 0.3 }), pick(['f-gold', 'f-cream'])));
      else stars.push(h('circle', { cx: Math.round(x), cy: Math.round(y), r: rand(1.3, 2.8).toFixed(1), class: r() < 0.2 ? 'f-gold' : 'f-cream' }));
    };
    for (let i = 0; i < wide; i++) add(rand(L, R), rand(TOP, bottom));
    for (let i = 0; i < core; i++) add(rand(-150, 750), rand(-300, bottom - 100));
    return layer(name, { depth, shadow: 'none', amb }, stars);
  };
  return [make('stars-a', 'twinkle-a'), make('stars-b', 'twinkle-b'), make('stars-c', 'twinkle-c')];
}

/** Long paper cloud strip with a scalloped top. */
export function cloud(cx, cy, rx, ry, cls = 'f-cloud') {
  const top = ellipse(cx, cy, rx, ry, { a0: Math.PI, a1: Math.PI * 2, n: 30, bump: 0.35, bumps: 11 });
  return path(cutD([...top, [cx + rx * 0.9, cy + ry * 0.35], [cx - rx * 0.9, cy + ry * 0.35]], { step: 14 }), cls);
}

/** A hill band: spec is { base, waves } (see paper.ridge). */
export const hill = (spec, cls, { step = 20, jitter = 1.4 } = {}) =>
  path(cutD(ridge(L, R, spec.base, spec.waves, BOTTOM), { step, jitter }), cls);

export const heightAt = (spec, x) => ridgeY(x, spec.base, spec.waves);

/**
 * A row of flat-roofed houses (some domed) standing on `ground(x)`.
 * Returns { buildings, windows } so windows can go on their own layers.
 */
export function town(rnd, { x0, x1, ground, minH = 12, maxH = 30, minW = 12, maxW = 22, cls = 'f-night', windowChance = 0.6, win = [3, 3.5] }) {
  const { r, rand } = rnd;
  const buildings = [];
  const windows = [];
  let x = x0;
  while (x < x1) {
    const w = rand(minW, maxW);
    const ht = rand(minH, maxH);
    const base = ground(x + w / 2) + 6;
    buildings.push([[x, base], [x, base - ht], [x + w, base - ht], [x + w, base]]);
    if (r() < 0.25) buildings.push(ellipse(x + w / 2, base - ht, w / 2.4, w / 2.4, { a0: Math.PI, a1: Math.PI * 2, n: 8 }));
    const n = ht > maxH * 0.7 && w > maxW * 0.7 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      if (r() < windowChance) {
        windows.push(h('rect', {
          x: (x + rand(win[0], w - win[0] * 2)).toFixed(1),
          y: (base - ht + rand(win[1], ht - win[1] * 2)).toFixed(1),
          width: win[0], height: win[1], class: 'f-gold',
        }));
      }
    }
    x += w - 2;
  }
  return {
    buildings: buildings.map((p) => path(cutD(p, { step: 6 + maxW / 8, jitter: 0.35 + maxW / 80 }), cls)),
    windows,
  };
}

/**
 * Swaying grass tufts along a ridge. Delays sit on a 0.425s grid so the
 * stepped frames of many tufts coincide (fewer repaints).
 */
export function grassTufts(rnd, spec, { prefix = 'grass-tuft', gap = [42, 70], cls = 'f-ink', size = [18, 42], x0 = L + 20, x1 = R } = {}) {
  const { r, rand } = rnd;
  const tufts = [];
  for (let x = x0, i = 0; x < x1; x += rand(...gap), i++) {
    const blades = [];
    const n = 3 + Math.floor(r() * 3);
    for (let b = 0; b < n; b++) {
      const bx = (b - (n - 1) / 2) * 5;
      const a = ((b - (n - 1) / 2) * 14 + rand(-6, 6)) * (Math.PI / 180);
      const len = rand(...size);
      blades.push([[bx - 2.6, 2], [bx + Math.sin(a) * len, -Math.cos(a) * len], [bx + 2.6, 2]]);
    }
    tufts.push(
      place(x, heightAt(spec, x) + 3, {}, piece(`${prefix}-${i}`, '50% 100%', blades.map((p) => path(cutD(p, { step: 8, jitter: 0.4 }), cls)), {
        loop: 'sway',
        delay: -0.425 * Math.floor(r() * 8),
      })),
    );
  }
  return tufts;
}

/** Concentric flat discs of light (each one flat, stacked = soft glow). */
export function glowDiscs(id, cx, cy, radii, cls = 'f-gold') {
  return piece(id, '50% 50%', radii.map(([rad, o]) =>
    path(cutD(circle(cx, cy, rad, Math.max(24, Math.round(rad / 6))), { step: 14, jitter: 1.2 }), cls, { 'fill-opacity': o })));
}

/** Slowly turning rays (symmetric, so fill-box centre = light centre). */
export function rays(id, cx, cy, { count = 16, long = 760, short = 560, width = 0.05, opacity = 0.07, cls = 'f-gold', loop = 'spin' } = {}) {
  return piece(id, '50% 50%', Array.from({ length: count }, (_, k) => {
    const a = (k * (360 / count) * Math.PI) / 180;
    const len = k % 2 ? short : long;
    return path(cutD([[cx, cy], [cx + Math.cos(a - width) * len, cy + Math.sin(a - width) * len], [cx + Math.cos(a + width) * len, cy + Math.sin(a + width) * len]], { step: 30, jitter: 1 }), cls, { 'fill-opacity': opacity });
  }), loop ? { loop } : {});
}

/** Crescent moon. */
export function moon(cx, cy, rad, cls = 'f-cream') {
  const outer = circle(cx, cy, rad, 40);
  const inner = circle(cx + rad * 0.42, cy - rad * 0.18, rad * 0.86, 40).reverse();
  return path(cutD(outer, { step: 8, jitter: 0.6 }) + cutD(inner, { step: 8, jitter: 0.6 }), cls, { 'fill-rule': 'evenodd' });
}

/** Simple olive / scrub tree silhouette, base at (x, y). */
export function tree(x, y, s = 1, cls = 'f-ink') {
  const trunk = [[-4, 0], [-3, -34], [-14, -52], [-10, -54], [1, -40], [8, -60], [12, -58], [4, -34], [5, 0]];
  const crown = ellipse(0, -66, 34, 22, { n: 30, bump: 0.18, bumps: 9 });
  return place(x, y, { s }, path(cutD(trunk, { step: 7, jitter: 0.5 }), cls), path(cutD(crown, { step: 8, jitter: 0.8 }), cls));
}

/** Date palm, base at (x, y). */
export function palm(x, y, s = 1, cls = 'f-ink', lean = 4) {
  const trunk = [[-5, 0], [-4 + lean, -60], [-2 + lean * 2, -120], [3 + lean * 2, -120], [2 + lean, -60], [6, 0]];
  const top = [2 + lean * 2, -122];
  const fronds = [-150, -115, -80, -40, -10, 20].map((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const len = 62 + (i % 2) * 14;
    const [tx, ty] = top;
    const ex = tx + Math.cos(a) * len;
    const ey = ty + Math.sin(a) * len * 0.7 + 22;
    const mx = tx + Math.cos(a) * len * 0.5;
    const my = ty + Math.sin(a) * len * 0.5 - 10;
    return [[tx, ty - 3], [mx, my - 5], [ex, ey], [mx, my + 6], [tx, ty + 3]];
  });
  return place(x, y, { s }, path(cutD(trunk, { step: 10, jitter: 0.6 }), cls), fronds.map((f) => path(cutD(f, { step: 7, jitter: 0.6 }), cls)));
}

export { g, h, layer, path, piece, place };

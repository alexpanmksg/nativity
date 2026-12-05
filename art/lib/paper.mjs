/**
 * Paper-cut drawing toolkit. Shapes are point lists; cut() turns them into
 * outlines with a slightly irregular, scissor-cut edge, baked into the path
 * data (no live filters). Everything is seeded, so builds are repeatable.
 */

/** Rounds to one decimal to keep the SVGs small. */
export const fmt = (n) => String(Math.round(n * 10) / 10);

/** Seeded PRNG (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let nextSeed = 1;
/** Reset per scene so editing one scene never reshuffles another. */
export function resetSeeds(seed = 1) {
  nextSeed = seed;
}

/**
 * Subdivide a polygon's edges and nudge each point along the edge normal.
 * The offset is a damped random walk: long, slightly wandering runs, like a
 * line cut by hand, rather than fuzz.
 */
export function cut(points, { closed = true, step = 12, jitter = 0.9, seed } = {}) {
  const r = rng(seed ?? nextSeed++ * 7919);
  const out = [];
  const n = points.length;
  const edges = closed ? n : n - 1;
  let o = 0;
  for (let i = 0; i < edges; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % n];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const segs = Math.max(1, Math.round(len / step));
    for (let s = 0; s < segs; s++) {
      const t = s / segs;
      o = o * 0.55 + (r() * 2 - 1) * jitter;
      out.push([ax + dx * t + nx * o, ay + dy * t + ny * o]);
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

export const toD = (pts, closed = true) =>
  'M' + pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L') + (closed ? 'Z' : '');

/** Cut outline path data for a polygon. */
export const cutD = (points, opts = {}) => toD(cut(points, opts), opts.closed ?? true);

/* ---------- Geometry ---------- */

export const move = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const scale = (pts, sx, sy = sx) => pts.map(([x, y]) => [x * sx, y * sy]);
export const flipX = (pts) => pts.map(([x, y]) => [-x, y]).reverse();

export function rotate(pts, deg, [cx, cy] = [0, 0]) {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}

/**
 * Ellipse (or arc) as points. `bump`/`bumps` scallop the outline, e.g. for
 * wool or cloud edges.
 */
export function ellipse(cx, cy, rx, ry, { n = 28, a0 = 0, a1 = Math.PI * 2, rot = 0, bump = 0, bumps = 0 } = {}) {
  const full = Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6;
  const count = full ? n : n + 1;
  const pts = [];
  for (let i = 0; i < count; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const k = 1 + bump * Math.abs(Math.sin((a * bumps) / 2));
    pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]);
  }
  return move(rotate(pts, rot), cx, cy);
}

export const circle = (cx, cy, r, n = 22) => ellipse(cx, cy, r, r, { n });

/**
 * A ridge line from x0 to x1 (sum of sine waves around baseY), closed down to
 * `bottom`. waves: [[frequency, amplitude, phase], ...].
 */
export function ridge(x0, x1, baseY, waves, bottom, step = 24) {
  const pts = [];
  for (let x = x0; x <= x1; x += step) {
    let y = baseY;
    for (const [f, a, p] of waves) y += Math.sin(x * f + p) * a;
    pts.push([x, y]);
  }
  pts.push([x1, bottom], [x0, bottom]);
  return pts;
}

/** Height of a ridge (same waves) at x, for standing figures on it. */
export function ridgeY(x, baseY, waves) {
  let y = baseY;
  for (const [f, a, p] of waves) y += Math.sin(x * f + p) * a;
  return y;
}

/** Four-point paper star. */
export function sparkle(cx, cy, r) {
  const i = r * 0.28;
  return [
    [cx, cy - r], [cx + i, cy - i], [cx + r, cy], [cx + i, cy + i],
    [cx, cy + r], [cx - i, cy + i], [cx - r, cy], [cx - i, cy - i],
  ];
}

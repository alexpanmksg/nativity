/** Tiny string builder for SVG markup. */

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function h(tag, attrs = {}, ...children) {
  const a = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join('');
  const inner = children
    .flat(Infinity)
    .filter((c) => c !== undefined && c !== null && c !== false && c !== '')
    .join('\n');
  return inner ? `<${tag}${a}>\n${inner}\n</${tag}>` : `<${tag}${a}/>`;
}

export const g = (attrs, ...children) => h('g', attrs, ...children);
export const path = (d, cls, extra = {}) => h('path', { d, class: cls, ...extra });

/**
 * A top-level scene layer. depth 0 (back) .. 1 (front) drives parallax.
 * shadow: 'none' for light/sky layers. amb: whole-layer loop name (amb-*).
 */
export const layer = (id, { depth, shadow, amb }, ...children) =>
  g({ id, 'data-depth': depth, 'data-shadow': shadow, 'data-amb': amb }, ...children);

/**
 * An animatable puppet piece. `pivot` is the joint as a fill-box
 * transform-origin ("50% 100%" = bottom centre). Pieces animated by CSS
 * loops pass `loop` (class name) and get the origin inline; pieces animated by
 * GSAP read data-pivot instead. Never put a transform attribute on a piece:
 * position it with a wrapper group.
 */
export function piece(id, pivot, children, { loop, delay, duration } = {}) {
  const style = loop
    ? [
        `transform-origin:${pivot}`,
        'transform-box:fill-box',
        delay !== undefined && `animation-delay:${delay}s`,
        duration !== undefined && `animation-duration:${duration}s`,
      ]
        .filter(Boolean)
        .join(';')
    : undefined;
  return g({ id, class: loop, 'data-pivot': pivot, style }, children);
}

/** Wrapper that positions its children (translate, then scale/flip). */
export function place(x, y, { s = 1, flip = false, rot = 0 } = {}, ...children) {
  const parts = [`translate(${+x.toFixed(1)} ${+y.toFixed(1)})`];
  if (rot) parts.push(`rotate(${rot})`);
  if (s !== 1 || flip) parts.push(`scale(${flip ? -s : s} ${s})`);
  return g({ transform: parts.join(' ') }, ...children);
}

/**
 * Shared parallax: every .layer[data-depth] in `root` drifts vertically over
 * the timeline, by an amount derived only from its depth (0 = back, 1 = front).
 * Front layers travel `range` percent of the stage height in each direction;
 * a layer at depth 0 does not move.
 *
 * Adds its tweens at position 0 with duration 1, so call it on a timeline
 * whose length is normalised to 1 (as the scene timelines are).
 */
const DRIFT = 0.02; // .amb-drift travels 2% of the layer's width each way
const MARGIN = 0.015; // hover loops, paper shadows, rounding

/**
 * How far each layer must reach past the stage (see mountLayers' bleed) so
 * its edges never come into view. Travel is a fraction p of the layer's own
 * (bled) size, so the bleed b must satisfy b >= p * (1 + 2b).
 */
export function parallaxBleed({ range = 6, rangeX = 0 } = {}) {
  const reach = (p) => (p ? p / (1 - 2 * p) + MARGIN : 0);
  return ({ depth, amb }) => [
    reach((depth * rangeX) / 100 + (amb === 'drift' ? DRIFT : 0)),
    reach((depth * range) / 100 + (amb?.startsWith('hover') ? 0.005 : 0)),
  ];
}

export function addParallax(tl, root, { range = 6, rangeX = 0 } = {}) {
  for (const layer of root.querySelectorAll('.layer[data-depth]')) {
    const depth = parseFloat(layer.dataset.depth) || 0;
    if (!depth) continue;
    tl.fromTo(
      layer,
      { yPercent: depth * range, xPercent: depth * rangeX },
      { yPercent: -depth * range, xPercent: -depth * rangeX, ease: 'none', duration: 1 },
      0,
    );
  }
  return tl;
}

/**
 * Shared parallax: every .layer[data-depth] in `root` drifts vertically over
 * the timeline, by an amount derived only from its depth (0 = back, 1 = front).
 * Front layers travel `range` percent of the stage height in each direction;
 * a layer at depth 0 does not move.
 *
 * Adds its tweens at position 0 with duration 1, so call it on a timeline
 * whose length is normalised to 1 (as the scene timelines are).
 */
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

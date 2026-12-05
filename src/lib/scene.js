/**
 * Shared scene lifecycle. A scene module is:
 *
 *   import svg from '../../scenes-svg/NN-name.svg?raw';
 *   export const { init, destroy } = defineScene(svg, {
 *     parallax: { range, rangeX },     // optional, see lib/parallax.js
 *     motion(s) { ... },              // full motion: s.tl is the scrubbed timeline
 *     reduced(s) { ... },             // reduced motion: set final states (optional)
 *   });
 *
 * motion/reduced may return a cleanup function (e.g. to remove listeners).
 *
 * `s` gives: section, stage, layer(id), part(id), parts(prefix), toStage(x, y),
 * toLayer(layerEl, x, y) (for transform-origins on a whole layer, which may
 * reach past the stage),
 * px(units), onResize(fn), tl (scrubbed, duration 1, motion only), and
 * helpers turn() and once(). Use function values (y: () => px(40)) with px so
 * tweens follow resizes (ScrollTrigger refreshes invalidate them).
 * Everything created inside motion/reduced is reverted by destroy().
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountLayers, pivot } from './layers.js';
import { addParallax, parallaxBleed } from './parallax.js';

/** Tween vars rotating a puppet piece around its joint. */
export const turn = (el, rotation, extra = {}) => ({ rotation, transformOrigin: pivot(el), ...extra });

/**
 * Plays a paused timeline once when the scene comes into view (at `start`),
 * resets it when the visitor scrolls back above the scene, and shows the end
 * state if the page loads already past it.
 */
export function once(section, timeline, start = 'top 35%') {
  const st = ScrollTrigger.create({
    trigger: section,
    start,
    end: 'bottom top',
    onEnter: () => timeline.play(),
    onLeaveBack: () => timeline.pause(0),
  });
  if (st.progress > 0 || window.scrollY > st.end) timeline.progress(1);
  return st;
}

export function defineScene(svg, { parallax, motion, reduced: reducedSetup } = {}) {
  let ctx;
  let art;

  function init(section, { reduced = false } = {}) {
    const stage = section.querySelector('.scene__stage');
    // Reduced motion: nothing moves, so no layer needs to reach past the stage.
    art = mountLayers(section.querySelector('.scene__layers'), svg, reduced ? {} : { bleed: parallaxBleed(parallax) });
    const narration = section.querySelector('.narration');
    const s = {
      section,
      stage,
      narration,
      reduced,
      layer: art.layer,
      part: art.part,
      parts: art.parts,
      toStage: art.toStage,
      toLayer: art.toLayer,
      onResize: art.onResize,
      /** SVG units -> stage pixels, for tweening whole .layer elements. */
      px: (units) => units * art.scale(),
      turn,
      once: (timeline, start) => once(section, timeline, start),
    };

    ctx = gsap.context(() => {
      if (reduced) {
        gsap.fromTo(narration, { autoAlpha: 0 }, {
          autoAlpha: 1,
          duration: 0.8,
          scrollTrigger: { trigger: section, start: 'top 60%', toggleActions: 'play none none reverse' },
        });
        return reducedSetup?.(s);
      }

      s.tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      });
      addParallax(s.tl, section, parallax);
      s.tl.fromTo(narration, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power1.out' }, 0.03);
      const cleanup = motion?.(s);
      // Keep the timeline exactly 1 long so positions read as progress.
      s.tl.set({}, {}, 1);
      return cleanup;
    }, section);
  }

  function destroy() {
    ctx?.revert();
    art?.destroy();
    ctx = art = undefined;
  }

  return { init, destroy };
}

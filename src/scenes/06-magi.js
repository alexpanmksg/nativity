/**
 * Scene 6 — The star and the Magi.
 *  - scroll-driven: the star rises and brightens; the caravan travels across
 *    the dunes (camels walk only while scrolling)
 *  - triggered: the star flares
 *  - ambient: stars twinkle, star light pulses and its rays turn
 */
import { gsap } from 'gsap';
import svg from '../../scenes-svg/06-magi.svg?raw';
import { defineScene } from '../lib/scene.js';

const STAR = [300, 210]; // as in art/scenes/06-magi.mjs

export const { init, destroy } = defineScene(svg, {
  parallax: { range: 3, rangeX: 4 },

  motion({ tl, layer, part, once, px, stage, toLayer }) {
    const star = [layer('star'), layer('star-glow')];
    tl.fromTo(star, { y: () => px(420) }, { y: 0, duration: 0.55, ease: 'power1.out' }, 0)
      .fromTo(layer('star-glow'), { autoAlpha: 0.15 }, { autoAlpha: 1, duration: 0.5 }, 0.05)
      .fromTo(part('star'), { scale: 0.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5 }, 0.05)
      .fromTo(part('caravan'), { x: -420 }, { x: 640, duration: 0.95 }, 0.03);

    const flash = stage.querySelector('.scene__flash');
    once(
      gsap.timeline({ paused: true, delay: 0.2 })
        // Flare the light layer (the star itself is owned by the scrub).
        .fromTo(layer('star-glow'), {
          scale: 1,
          transformOrigin: () => toLayer(layer('star-glow'), ...STAR).map((v) => `${v}px`).join(' '),
        }, { scale: 1.3, duration: 0.4, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
        .fromTo(flash, { opacity: 0 }, { opacity: 0.4, duration: 0.3, ease: 'power2.out' }, 0)
        .to(flash, { opacity: 0, duration: 1.4 }, 0.3),
      'top 20%',
    );
  },

  reduced({ part }) {
    gsap.set(part('caravan'), { x: 120 });
  },
});

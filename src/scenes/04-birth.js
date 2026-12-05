/**
 * Scene 4 — The birth.
 *  - scroll-driven: the star rises into the window, Mary and Joseph bow their
 *    heads, the donkey lowers its head toward the manger
 *  - triggered: warm light swells from the manger
 *  - ambient: animals breathe, the light pulses, straw sways
 */
import { gsap } from 'gsap';
import svg from '../../scenes-svg/04-birth.svg?raw';
import { defineScene } from '../lib/scene.js';

const BOWS = [
  ['mary-head', 14, 0.12],
  ['joseph-head', 12, 0.2],
  ['donkey-head', 16, 0.34],
];

export const { init, destroy } = defineScene(svg, {
  motion({ tl, layer, part, turn, once, stage }) {
    tl.fromTo(part('star'), { y: 90, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power1.out' }, 0);
    BOWS.forEach(([id, deg, at]) => tl.to(part(id), { ...turn(part(id), deg), duration: 0.16, ease: 'power2.inOut' }, at));

    const flash = stage.querySelector('.scene__flash');
    once(
      gsap.timeline({ paused: true })
        .fromTo(layer('glow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: 'power1.out' }, 0)
        .fromTo(part('glow-discs'), { scale: 0.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 0)
        .fromTo(layer('baby-light'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 0.2)
        .fromTo(flash, { opacity: 0 }, { opacity: 0.35, duration: 0.5, ease: 'power2.out' }, 0)
        .to(flash, { opacity: 0, duration: 1.8 }, 0.5),
      'top 40%',
    );
  },

  reduced({ part, turn }) {
    BOWS.forEach(([id, deg]) => gsap.set(part(id), turn(part(id), deg)));
  },
});

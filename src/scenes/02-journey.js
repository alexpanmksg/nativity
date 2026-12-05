/**
 * Scene 2 — The journey.
 *  - scroll-driven: the travellers cross from left to right while the camera
 *    pans (horizontal parallax), Mary looks back toward Nazareth then ahead
 *  - triggered: a shooting star crosses the sky
 *  - ambient: stars, clouds, grass; legs and riders bob only while scrolling
 */
import { gsap } from 'gsap';
import svg from '../../scenes-svg/02-journey.svg?raw';
import { defineScene } from '../lib/scene.js';

export const { init, destroy } = defineScene(svg, {
  parallax: { range: 2, rangeX: 7 },

  motion({ tl, layer, part, turn, once, stage }) {
    tl.fromTo(part('travellers'), { x: -150 }, { x: 760, duration: 0.94 }, 0.03);
    tl.to(part('mary-head'), { ...turn(part('mary-head'), 10), duration: 0.12, ease: 'power1.inOut' }, 0.2)
      .to(part('mary-head'), { ...turn(part('mary-head'), -6), duration: 0.12, ease: 'power1.inOut' }, 0.55);

    const meteor = layer('meteor');
    once(
      gsap.timeline({ paused: true, delay: 0.4 })
        .fromTo(meteor, { autoAlpha: 0, x: 0, y: 0 }, {
          x: () => stage.clientWidth * 0.55,
          y: () => stage.clientHeight * 0.2,
          duration: 1.3,
          ease: 'power1.in',
        })
        .to(meteor, { autoAlpha: 1, duration: 0.25 }, 0)
        .to(meteor, { autoAlpha: 0, duration: 0.45 }, 0.85),
      'top 30%',
    );
  },

  reduced({ layer, part }) {
    gsap.set(part('travellers'), { x: 260 });
    gsap.set(layer('meteor'), { autoAlpha: 0 });
  },
});

/**
 * Scene 1 — The Annunciation.
 *  - scroll-driven: the sun sinks and the first stars come out; Mary lifts
 *    her head from the scroll and turns to Gabriel, raising a hand
 *  - triggered: Gabriel fades in with a soft glow
 *  - ambient: lamp flame and light flicker, Gabriel hovers, stars twinkle
 */
import { gsap } from 'gsap';
import svg from '../../scenes-svg/01-annunciation.svg?raw';
import { defineScene } from '../lib/scene.js';

export const { init, destroy } = defineScene(svg, {
  motion({ tl, layer, part, turn, once, px, stage }) {
    const head = part('mary-head');
    const hand = part('mary-arm-front');

    tl.fromTo(layer('sun'), { y: 0 }, { y: () => px(70), duration: 0.9 }, 0)
      .fromTo(['stars-a', 'stars-b', 'stars-c'].map(layer), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.1 }, 0.1)
      .fromTo(head, turn(head, 24), { ...turn(head, -8), duration: 0.18, ease: 'power2.inOut' }, 0.16)
      .to(hand, { ...turn(hand, -78), duration: 0.16, ease: 'power2.out' }, 0.26);

    const flash = stage.querySelector('.scene__flash');
    once(
      gsap.timeline({ paused: true, delay: 0.3 })
        .fromTo(layer('glow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6, ease: 'power1.out' }, 0)
        .fromTo(part('glow-discs'), { scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
        .fromTo(layer('gabriel'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 2, ease: 'power2.out' }, 0.3)
        .fromTo(flash, { opacity: 0 }, { opacity: 0.25, duration: 0.8 }, 0.2)
        .to(flash, { opacity: 0, duration: 1.6 }, 1),
      'top 70%',
    );
  },

  reduced({ part, turn }) {
    gsap.set(part('mary-head'), turn(part('mary-head'), -8));
  },
});

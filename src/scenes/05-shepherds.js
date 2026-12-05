/**
 * Scene 5 — The shepherds. The reference scene: copy its shape for others.
 *  - scroll-driven: shared parallax, shepherds look up and react, the
 *    heavenly host fills the sky
 *  - triggered: the angel appears in a burst of light
 *  - ambient (CSS, declared in the art): stars, clouds, hover, rays, sheep, grass
 */
import { gsap } from 'gsap';
import svg from '../../scenes-svg/05-shepherds.svg?raw';
import { defineScene } from '../lib/scene.js';

const REACTIONS = [
  ['shepherd-1-head', -14],
  ['shepherd-1-arm-front', -128], // points up at the angel
  ['shepherd-2-head', -18],
  ['shepherd-2-arm-front', -105], // both hands raised in awe
  ['shepherd-2-arm-back', 112],
  ['shepherd-3-head', -12],
];
const HOST = ['host-1', 'host-2', 'host-3'];

export const { init, destroy } = defineScene(svg, {
  motion({ tl, layer, part, turn, once, stage }) {
    REACTIONS.forEach(([id, deg], i) => {
      tl.to(part(id), { ...turn(part(id), deg), duration: 0.18, ease: 'power2.inOut' }, 0.04 + (i % 3) * 0.03);
    });

    HOST.map(layer).forEach((el, i) => {
      tl.fromTo(el, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power1.out' }, 0.3 + i * 0.16);
    });

    const flash = stage.querySelector('.scene__flash');
    once(
      gsap.timeline({ paused: true })
        .fromTo(flash, { opacity: 0 }, { opacity: 0.6, duration: 0.25, ease: 'power2.out' }, 0)
        .to(flash, { opacity: 0, duration: 1.4, ease: 'power1.in' }, 0.25)
        .fromTo(layer('glow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0)
        .fromTo(part('glow-discs'), { scale: 0.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0)
        .fromTo(layer('angel'), { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power3.out' }, 0.15),
    );
  },

  reduced({ part, turn }) {
    REACTIONS.forEach(([id, deg]) => gsap.set(part(id), turn(part(id), deg)));
  },
});

/**
 * Scene 7 — Closing.
 *  - scroll-driven: the windows of Bethlehem light up in three waves
 *  - triggered (tap): the visitor lights the candle; the greeting appears
 *  - ambient: candle flame and light flicker, the star pulses, stars twinkle
 */
import { gsap } from 'gsap';
import svg from '../../scenes-svg/07-closing.svg?raw';
import { defineScene } from '../lib/scene.js';

// Candle on the sill, as in art/scenes/07-closing.mjs: wax top is 116 local
// units above the base and the flame reaches ~172, scaled by s.
const CANDLE = { x: 300, base: 958, s: 1.6 };
const TAP = { x0: CANDLE.x - 40 * CANDLE.s, x1: CANDLE.x + 40 * CANDLE.s, y0: CANDLE.base - 180 * CANDLE.s, y1: CANDLE.base + 6 };

function candle(s, { reduced }) {
  const { stage, layer, part, toStage, onResize } = s;
  const button = stage.querySelector('.candle-button');
  const hint = button.querySelector('.candle-button__hint');
  const greeting = stage.querySelector('.greeting');
  const sill = layer('sill');
  const flame = layer('flame');
  const glow = layer('candle-glow');

  gsap.set([flame, glow], { autoAlpha: 0 });
  gsap.set(greeting, { autoAlpha: 0 });

  // Keep the (invisible) button over the candle, following its parallax.
  const position = () => {
    const [x0, y0] = toStage(TAP.x0, TAP.y0);
    const [x1, y1] = toStage(TAP.x1, TAP.y1);
    // yPercent is a share of the sill layer's own height, which includes its bleed.
    const shift = ((gsap.getProperty(sill, 'yPercent') || 0) / 100) * sill.offsetHeight;
    const w = Math.max(64, x1 - x0);
    Object.assign(button.style, {
      left: `${(x0 + x1) / 2 - w / 2}px`,
      top: `${y0 + shift}px`,
      width: `${w}px`,
      height: `${Math.max(64, y1 - y0)}px`,
    });
  };
  const stopResize = onResize(position);
  s.tl?.eventCallback('onUpdate', position);

  const light = gsap.timeline({ paused: true })
    .to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
    .fromTo(flame, { autoAlpha: 0, y: reduced ? 0 : 6 }, { autoAlpha: 1, y: 0, duration: reduced ? 0.6 : 0.5, ease: 'power2.out' }, 0)
    .fromTo(glow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: 'power1.out' }, 0.1)
    .fromTo(greeting, { autoAlpha: 0, y: reduced ? 0 : 18 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power2.out' }, 0.7);
  if (!reduced) {
    light.fromTo(part('candle-glow-discs'), { scale: 0.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0.1);
  }

  const onClick = () => {
    if (button.classList.contains('is-lit')) return;
    button.classList.add('is-lit');
    button.setAttribute('aria-label', 'The candle is lit');
    button.setAttribute('aria-disabled', 'true');
    light.play();
    document.dispatchEvent(new CustomEvent('nativity:candle-lit'));
  };
  button.addEventListener('click', onClick);

  return () => {
    button.removeEventListener('click', onClick);
    button.classList.remove('is-lit');
    button.setAttribute('aria-label', 'Light the candle');
    button.removeAttribute('aria-disabled');
    button.removeAttribute('style');
    stopResize();
  };
}

export const { init, destroy } = defineScene(svg, {
  motion(s) {
    ['windows-1', 'windows-2', 'windows-3'].forEach((id, i) => {
      s.tl.fromTo(s.layer(id), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.08 + i * 0.12);
    });
    return candle(s, { reduced: false });
  },

  reduced(s) {
    return candle(s, { reduced: true });
  },
});

/**
 * Scene 5 — The shepherds. The template for every other scene:
 *
 *  1. mountLayers() turns the scene SVG into parallax layers.
 *  2. A scrubbed timeline (normalised to duration 1) runs over the section's
 *     sticky scroll distance: shared parallax + this scene's story beats.
 *  3. Triggered moments are separate paused timelines played by a
 *     ScrollTrigger callback.
 *  4. Ambient loops are pure CSS (styles/scenes.css), declared in the art.
 *  5. Reduced motion: no scrubbing or big motion, just fades to the final state.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import svg from '../../scenes-svg/05-shepherds.svg?raw';
import { mountLayers, pivot } from '../lib/layers.js';
import { addParallax } from '../lib/parallax.js';

let ctx;
let art;

export function init(section, { reduced = false } = {}) {
  art = mountLayers(section.querySelector('.scene__layers'), svg);
  const { layer, part } = art;
  const narration = section.querySelector('.narration');
  const flash = section.querySelector('.scene__flash');
  const host = ['host-1', 'host-2', 'host-3'].map(layer);
  const glow = layer('glow');
  const angel = layer('angel');

  // Rotation of a puppet piece around its joint.
  const turn = (id, rotation) => ({ targets: part(id), vars: { rotation, transformOrigin: pivot(part(id)) } });
  const reactions = [
    turn('shepherd-1-head', -14),
    turn('shepherd-1-arm-front', -128), // points up at the angel
    turn('shepherd-2-head', -18),
    turn('shepherd-2-arm-front', -105), // both hands raised in awe
    turn('shepherd-2-arm-back', 112),
    turn('shepherd-3-head', -12),
  ];

  ctx = gsap.context(() => {
    if (reduced) {
      gsap.set([glow, angel, ...host], { autoAlpha: 1 });
      reactions.forEach(({ targets, vars }) => gsap.set(targets, vars));
      gsap.fromTo(narration, { autoAlpha: 0 }, {
        autoAlpha: 1,
        duration: 0.8,
        scrollTrigger: { trigger: section, start: 'top 60%', toggleActions: 'play none none reverse' },
      });
      return;
    }

    /* ---------- Scroll-driven ---------- */
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    });
    addParallax(tl, section);

    tl.fromTo(narration, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power1.out' }, 0.03);

    // The shepherds look up and react.
    reactions.forEach(({ targets, vars }, i) => {
      tl.to(targets, { ...vars, duration: 0.18, ease: 'power2.inOut' }, 0.04 + (i % 3) * 0.03);
    });

    // The heavenly host fills the sky, back rank first.
    host.forEach((el, i) => {
      tl.fromTo(el, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power1.out' }, 0.3 + i * 0.16);
    });

    /* ---------- Triggered: the angel appears in a burst of light ---------- */
    const burst = gsap.timeline({ paused: true })
      .fromTo(flash, { opacity: 0 }, { opacity: 0.6, duration: 0.25, ease: 'power2.out' }, 0)
      .to(flash, { opacity: 0, duration: 1.4, ease: 'power1.in' }, 0.25)
      .fromTo(glow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0)
      .fromTo(part('glow-discs'), { scale: 0.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0)
      .fromTo(angel, { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power3.out' }, 0.15);

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 35%',
      end: 'bottom top',
      onEnter: () => burst.play(),
      onLeaveBack: () => burst.pause(0),
    });
    // Loaded part-way down the page: show the finished state.
    if (trigger.progress > 0 || window.scrollY > trigger.end) burst.progress(1);
  }, section);
}

export function destroy() {
  ctx?.revert();
  art?.destroy();
  ctx = art = undefined;
}

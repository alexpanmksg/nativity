/**
 * Scene 3 — No room at the inn.
 *  - scroll-driven: the door slides shut and the light on the street fades;
 *    Mary and Joseph turn (a paper flip) and walk toward the stable
 *  - triggered: the innkeeper shakes his head and gestures
 *  - ambient: lantern swings and flickers, the stable glows, stars
 */
import { gsap } from 'gsap';
import svg from '../../scenes-svg/03-inn.svg?raw';
import { defineScene } from '../lib/scene.js';

const DOOR_OPEN = -96; // SVG units: slid left, behind the wall

export const { init, destroy } = defineScene(svg, {
  motion({ tl, layer, part, turn, once }) {
    const door = part('inn-door');
    tl.fromTo(door, { x: DOOR_OPEN }, { x: 0, duration: 0.22, ease: 'power2.inOut' }, 0.24)
      .fromTo(layer('spill'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2 }, 0.26)
      .to(part('mary-head'), { ...turn(part('mary-head'), 12), duration: 0.1 }, 0.3);

    // Paper figures turn by flipping, not stretching: a near-instant scaleX.
    for (const id of ['joseph-turn', 'mary-turn']) {
      tl.to(part(id), { scaleX: -1, transformOrigin: '50% 50%', duration: 0.004 }, 0.52);
    }
    tl.to(part('couple'), { x: 380, duration: 0.42, ease: 'power1.in' }, 0.56);

    const head = part('innkeeper-head');
    const arm = part('innkeeper-arm-front');
    once(
      gsap.timeline({ paused: true, delay: 0.3 })
        .to(arm, { ...turn(arm, -70), duration: 0.5, ease: 'power2.out' }, 0)
        .to(head, { ...turn(head, -9), duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 0.1)
        .to(head, { rotation: 0, duration: 0.2 })
        .to(arm, { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, '+=0.2'),
      'top 30%',
    );
  },

  reduced({ layer, part }) {
    gsap.set(part('inn-door'), { x: 0 });
    gsap.set(layer('spill'), { autoAlpha: 0 });
  },
});

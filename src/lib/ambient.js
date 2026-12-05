/**
 * Ambient CSS loops only run while their scene is on screen: this toggles
 * .is-active on each watched scene, and styles/scenes.css pauses every
 * animation inside a scene without it.
 *
 * It also sets html.is-scrolling while the page is moving, which walking
 * loops (.stride, .walk-bob) need in order to run.
 */
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) entry.target.classList.toggle('is-active', entry.isIntersecting);
  },
  { rootMargin: '10% 0px' },
);

export function watchAmbient(sceneEl) {
  observer.observe(sceneEl);
}

export function unwatchAmbient(sceneEl) {
  observer.unobserve(sceneEl);
  sceneEl.classList.remove('is-active');
}

let idle;
window.addEventListener(
  'scroll',
  () => {
    document.documentElement.classList.add('is-scrolling');
    clearTimeout(idle);
    // A little longer than the scrub smoothing, so walking ends with the motion.
    idle = setTimeout(() => document.documentElement.classList.remove('is-scrolling'), 700);
  },
  { passive: true },
);

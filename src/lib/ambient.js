/**
 * Ambient CSS loops only run while their scene is on screen: this toggles
 * .is-active on each watched scene, and styles/scenes.css pauses every
 * animation inside a scene without it.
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

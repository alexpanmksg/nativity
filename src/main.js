import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/scenes.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import content from '../content/scenes.json';
import { watchAmbient } from './lib/ambient.js';
import { initSound } from './lib/audio.js';

gsap.registerPlugin(ScrollTrigger);
// Don't recalculate when the mobile URL bar shows/hides; stages use lvh/svh.
ScrollTrigger.config({ ignoreMobileResize: true });

// ?reduced-motion forces the calm version (handy for testing on a phone).
const reduced =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  new URLSearchParams(location.search).has('reduced-motion');
document.documentElement.classList.toggle('reduce-motion', reduced);
const sceneModules = import.meta.glob('./scenes/*.js');

function fillNarration(section) {
  const scene = content.scenes.find((s) => s.id === section.dataset.scene);
  const band = section.querySelector('.narration');
  if (!scene || !band) return;
  band.querySelector('.narration__text').textContent = scene.narration;
  band.querySelector('.narration__ref').textContent = `${scene.reference} · ${content.translation}`;
}

async function boot(section) {
  if (section.dataset.loaded) return;
  section.dataset.loaded = 'true';
  const load = sceneModules[`./scenes/${section.dataset.scene}.js`];
  if (!load) {
    console.warn(`No module for scene "${section.dataset.scene}"`);
    return;
  }
  const scene = await load();
  scene.init(section, { reduced });
  watchAmbient(section);
  ScrollTrigger.refresh();
}

const sections = [...document.querySelectorAll('.scene[data-scene]')];
sections.forEach(fillNarration);
document.querySelectorAll('[data-scripture-notice]').forEach((el) => (el.textContent = content.copyright));
initSound(document.querySelector('.sound-toggle'));

// Scenes load when they come within two screens of the viewport. Layout does
// not depend on loading (stages are sticky, not pinned), so order is free.
const lazy = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      lazy.unobserve(entry.target);
      boot(entry.target);
    }
  },
  { rootMargin: '200% 0px' },
);

for (const section of sections) {
  if (section.hasAttribute('data-eager')) boot(section);
  else lazy.observe(section);
}

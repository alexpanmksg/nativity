# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Read `PLAN.md` first.** It is the brief: story, art direction, animation rules, performance/accessibility budget, build phases and acceptance checklist. Work phase by phase and stop for review at the end of each one. Log creative choices and deviations from the plan in `NOTES.md`.

## Commands

```bash
npm run dev          # Vite dev server (http://localhost:5173)
npm run dev:phone    # same, exposed on the LAN for testing on a real phone
npm run build        # production build to dist/
npm run preview      # serve dist/ at http://localhost:4173/nativity/ (also on the LAN)
npm run art          # regenerate every scenes-svg/*.svg from art/scenes/*.mjs
npm run art -- 05    # regenerate only scenes whose filename contains "05"
npm run art:watch    # regenerate on change; Vite hot-reloads the page
```

There is no test suite or linter; verify in the browser at phone (375×812) and desktop sizes. Add `?reduced-motion` to the URL to check the calm version.

**Deploy:** every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`) at https://alexpanmksg.github.io/nativity/. Builds use `base: '/nativity/'` (`vite.config.js`), so reference public files with root paths (`/textures/...`) in HTML and CSS and let Vite rebase them; in JS use `import.meta.env.BASE_URL`.

## Architecture

**Art is generated, not hand-edited.** `art/scenes/NN-name.mjs` draws a scene with the toolkit in `art/lib/` (`paper.mjs`: seeded hand-cut outlines and shapes; `svg.mjs`: `layer()`, `piece()`, `place()`; `figures.mjs`: the shared cast (Mary, Joseph, shepherds, angels, sheep, donkey, ox, camels, manger) so figures match across scenes; `scenery.mjs`: stars, clouds, hills, towns, grass, glow, trees). `art/build.mjs` writes the static result to `scenes-svg/NN-name.svg`. Edit the `.mjs` and rerun `npm run art`; never edit `scenes-svg/` by hand. Colours are classes (`f-gold`, `s-ink`) backed by the CSS variables in `styles/tokens.css`, which the build also reads for the SVGs' standalone preview palette.

**Scene SVG contract:**
- Each top-level `<g id data-depth>` is one parallax layer (depth 0 = back, 1 = front). Optional: `data-shadow="none"` for light or sky layers, and `data-amb="<name>"` for a whole-layer CSS loop (`.amb-<name>`).
- The viewBox is the portrait core (600×1300 in every scene). Draw out to `EXTENT` in `scenery.mjs`: landscape screens show the overflow. Keep key action between y≈100 and y≈980, because the narration band covers the bottom on phones.
- Animatable pieces come from `piece(id, pivot, ...)`. A piece never carries its own `transform` attribute; position it with a wrapping `place()`.

**Runtime (`src/`):**
- `main.js` fills narration from `content/scenes.json`, then lazy-imports `src/scenes/<data-scene>.js` (`import.meta.glob`) for each `<section class="scene" data-scene>` in `index.html` (`data-eager` loads immediately).
- `lib/layers.js` `mountLayers()` turns the scene SVG (imported `?raw`) into stacked `div.layer > div.layer__amb > svg.layer__art` elements, one per layer. That keeps parallax and whole-layer loops on the compositor, and each layer's drop-shadow is rasterised once. It rewrites SVG `id`s to `data-id` (use `part(id)`) and recomputes the viewBox on resize to fit the core to `100svh`, anchored bottom-centre.
- Scenes are tall sections with a `position: sticky` stage, not ScrollTrigger pins, so layout never depends on load order. Each scene module is `export const { init, destroy } = defineScene(svg, { parallax, motion(s), reduced(s) })` from `lib/scene.js`. It provides one scrubbed timeline `s.tl` normalised to duration 1 (parallax and narration fade already added), `s.once(timeline)` for triggered moments, `s.px()` and `s.toStage()` for SVG-to-pixel conversion, all inside a `gsap.context`. `motion` and `reduced` may return a cleanup function.
- `lib/ambient.js` toggles `.is-active` on each scene (loops pause off screen) and `html.is-scrolling` while the page moves (walking loops need it). Reduced motion comes from the OS setting or `?reduced-motion`, and sets `html.reduce-motion`, which turns off every loop.
- `lib/audio.js` is the Web Audio synth behind the sound toggle; scene 7 fires `nativity:candle-lit` for its chime.
- `src/scenes/05-shepherds.js` is the reference scene; `07-closing.js` shows HTML (the candle button) kept positioned over the art.

## Rules that are easy to break

- Animate only `transform` and `opacity`. No live filters on moving elements. Loops inside an SVG repaint that layer, so keep them few, and prefer `steps()` timing.
- GSAP-animated pieces get `transformOrigin: pivot(el)` (from `data-pivot`). CSS-looped pieces get their inline origin from `piece(..., { loop })`. Don't animate the same element from both: nest groups instead.
- Narration lives only in `content/scenes.json` and is NKJV text only (verified against Bible Gateway on Dec 5); the NKJV copyright notice in that file is rendered into the footer and must stay. Audio must be CC0/CC BY, public domain or synthesized, and credited in the footer.

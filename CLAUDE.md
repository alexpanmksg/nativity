# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Read `PLAN.md` first.** It is the brief: story, art direction, animation rules, performance/accessibility budget, build phases and acceptance checklist. Work phase by phase and stop for review at the end of each one. Log creative choices and deviations from the plan in `NOTES.md`.

## Commands

```bash
npm run dev          # Vite dev server (http://localhost:5173)
npm run dev:phone    # same, exposed on the LAN for testing on a real phone
npm run build        # production build to dist/
npm run preview      # serve dist/ (also on the LAN)
npm run art          # regenerate every scenes-svg/*.svg from art/scenes/*.mjs
npm run art -- 05    # regenerate only scenes whose filename contains "05"
npm run art:watch    # regenerate on change; Vite hot-reloads the page
```

There is no test suite or linter; verify in the browser at phone (375×812) and desktop sizes.

## Architecture

**Art is generated, not hand-edited.** `art/scenes/NN-name.mjs` draws a scene with the toolkit in `art/lib/` (`paper.mjs`: seeded hand-cut outlines and shapes; `svg.mjs`: `layer()`, `piece()`, `place()`; `figures.mjs`: shared shepherds, sheep and angels so figures match across scenes). `art/build.mjs` writes the static result to `scenes-svg/NN-name.svg`. Edit the `.mjs` and rerun `npm run art`; never edit `scenes-svg/` by hand. Colours are classes (`f-gold`, `s-ink`) backed by the CSS variables in `styles/tokens.css`, which the build also reads for the SVGs' standalone preview palette.

**Scene SVG contract:**
- Each top-level `<g id data-depth>` is one parallax layer (depth 0 = back, 1 = front). Optional: `data-shadow="none"` for light or sky layers, and `data-amb="<name>"` for a whole-layer CSS loop (`.amb-<name>`).
- The viewBox is the portrait core (600×1300 for scene 5). Draw sky and ground far beyond it: landscape screens show the overflow.
- Animatable pieces come from `piece(id, pivot, ...)`. A piece never carries its own `transform` attribute; position it with a wrapping `place()`.

**Runtime (`src/`):**
- `main.js` fills narration from `content/scenes.json`, then lazy-imports `src/scenes/<data-scene>.js` (`import.meta.glob`) for each `<section class="scene" data-scene>` in `index.html` (`data-eager` loads immediately).
- `lib/layers.js` `mountLayers()` turns the scene SVG (imported `?raw`) into stacked `div.layer > div.layer__amb > svg.layer__art` elements, one per layer. That keeps parallax and whole-layer loops on the compositor, and each layer's drop-shadow is rasterised once. It rewrites SVG `id`s to `data-id` (use `part(id)`) and recomputes the viewBox on resize to fit the core to `100svh`, anchored bottom-centre.
- Scenes are tall sections with a `position: sticky` stage, not ScrollTrigger pins, so layout never depends on load order. Each scene module exports `init(section, { reduced })` and `destroy()`, builds one scrubbed timeline normalised to duration 1 (with `lib/parallax.js` `addParallax()`), plus paused timelines for triggered moments, inside a `gsap.context`.
- `lib/ambient.js` toggles `.is-active` on each scene via IntersectionObserver; `styles/scenes.css` pauses all loops in inactive scenes and disables them under `prefers-reduced-motion`.
- `src/scenes/05-shepherds.js` is the reference scene: copy its structure for the others.

## Rules that are easy to break

- Animate only `transform` and `opacity`. No live filters on moving elements. Loops inside an SVG repaint that layer, so keep them few, and prefer `steps()` timing.
- GSAP-animated pieces get `transformOrigin: pivot(el)` (from `data-pivot`). CSS-looped pieces get their inline origin from `piece(..., { loop })`. Don't animate the same element from both: nest groups instead.
- Narration lives only in `content/scenes.json` and is NKJV text only (verified against Bible Gateway on Dec 5); the NKJV copyright notice in that file is rendered into the footer and must stay. Audio must be CC0/CC BY, public domain or synthesized, and credited in the footer.

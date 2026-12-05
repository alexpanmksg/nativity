# Nativity Parallax Site — Build Plan for Claude Code

Dec 5, 2026 · @Alex Pan

## Overview

Build a single-page, scroll-driven parallax website that tells the story of Jesus' birth in 7 scenes, in a paper-cut art style with gently animated layers. It must be live and shareable by **20 December 2026**.

- **Audience:** friends, family and church community, mostly opening a shared link on their phones.
- **Length:** 2 to 4 minutes of scrolling from start to finish.
- **Feel:** quiet, warm and handmade, like a lit paper theatre at night.
- **Done means:** all 7 scenes work on mobile and desktop, scrolling stays smooth on a mid-range phone, and the site is deployed at a public URL.

This document is the brief for Claude Code. Read it in full before writing code, and follow the build phases in order.

## Story and scenes

The story runs as 7 full-screen scenes, each pinned while its layers move, then handing off to the next. Narration uses the **New King James Version (NKJV)** (changed from WEB on Dec 5 at Alex's request; the table below still shows the original WEB drafts). Keep it to one or two short lines per scene, stored in `content/scenes.json`, and check the exact wording against the NKJV text before launch. NKJV is copyrighted: the footer must carry Thomas Nelson's notice.

| # | Scene | Narration (WEB) | Layers, back to front | Key motion |
| --- | --- | --- | --- | --- |
| 1 | The Annunciation | "Don't be afraid, Mary, for you have found favor with God." (Luke 1:30) | Dusk sky, Nazareth rooftops, Mary's room, window frame | Gabriel fades in with a soft glow; Mary turns her head |
| 2 | The journey | Joseph went up from Galilee to David's city, Bethlehem. (Luke 2:4) | Night sky, far hills, near hills, road, grass | Mary on the donkey and Joseph walk across as you scroll; hills move at different speeds |
| 3 | No room at the inn | "...there was no room for them in the inn." (Luke 2:7) | Sky, Bethlehem skyline, inn wall, lantern | Inn door closes; lantern flickers; the couple turns toward a stable |
| 4 | The birth | "She wrapped him in bands of cloth and laid him in a feeding trough." (Luke 2:7) | Night, stable back wall, animals, manger, straw | Warm light swells from the manger; animals breathe slowly |
| 5 | The shepherds | "I bring you good news of great joy which will be to all the people." (Luke 2:10) | Starry sky, hills, shepherds and sheep, foreground grass | Angel appears in a burst of light; the heavenly host fills the sky |
| 6 | The star and the Magi | "When they saw the star, they rejoiced exceedingly with great joy." (Matthew 2:10) | Deep sky, star, desert dunes, Magi on camels | Star rises and brightens; Magi travel along the dunes |
| 7 | Closing | "Glory to God in the highest, on earth peace, good will toward men." (Luke 2:14) | Sky, Bethlehem at night, candle | Visitor taps to light the candle; a "Merry Christmas" greeting appears |

If time runs short, cut scene 1 or 6 before cutting polish on the rest.

## Art direction

Every scene looks like layered sheets of cut card lit from the front. All art is drawn as SVG in code or in a vector tool; no image generation is needed.

**The four ingredients**

1. **Flat colour shapes.** One solid colour per layer, no gradients inside a shape.
2. **Shadows between layers.** A soft `drop-shadow` under each layer so it appears to float a few millimetres above the one behind. This carries most of the effect.
3. **Paper grain.** One full-screen grain overlay above all scenes, generated with SVG `feTurbulence` or a tileable paper texture blended with `mix-blend-mode: multiply`. Do not apply grain per layer.
4. **Hand-cut edges.** Slightly irregular outlines drawn into the paths, or roughened with `feDisplacementMap` and then baked into static assets.

**Palette** (store as CSS custom properties in `styles/tokens.css`)

| Token | Use | Starting value |
| --- | --- | --- |
| `--night-deep` | Sky, darkest back layer | #141a3a |
| `--night` | Far hills, walls | #23305e |
| `--dusk` | Mid layers | #3b4a82 |
| `--earth` | Ground, stable wood | #5a4636 |
| `--sand` | Desert, straw | #c9a46a |
| `--gold` | Star, lantern, angel light | #f2c14e |
| `--cream` | Narration text, highlights | #f6ecd9 |

The values are a starting point to adjust after the first scene is built.

**Figures**

- People and animals are silhouettes or near-silhouettes with no detailed faces.
- Build each character from separate pieces (head, body, arms, staff) so they can move like a paper puppet.
- Keep proportions and outline style consistent across all scenes.

**Type**

Use one serif for narration (for example Cormorant Garamond or EB Garamond, self-hosted) and the system sans for small UI. Narration sits on a soft dark band for legibility.

## Animation

Every scene combines three kinds of motion so it never feels static, and all of it moves like paper: small, pivoting, never stretching.

| Kind | What it does | Examples | Tool |
| --- | --- | --- | --- |
| Scroll-driven | Moves with the scroll position, reverses when scrolling up | Parallax layers, donkey crossing the hills, star rising, inn door closing | GSAP ScrollTrigger with `scrub` |
| Ambient loops | Runs gently while the scene is on screen | Twinkling stars, drifting clouds, swaying grass, flickering lantern, sheep bobbing, angel hovering | CSS `@keyframes` |
| Triggered moments | Plays once when a scene enters, or on tap | Angel burst over the shepherds, star flare, manger glow, candle lighting | GSAP timeline on ScrollTrigger `onEnter` or a click handler |

**Paper-puppet rules**

- Pivot each piece around its joint with `transform-box: fill-box` and a `transform-origin` at the joint (a head at the neck, an arm at the shoulder, grass at its base).
- Keep movement small: about 2 to 5 degrees of rotation and 2 to 6 px of bob.
- No squash, stretch or morphing. Paper only slides, rotates, fades and lifts.
- Optional: `steps()` timing on some loops for a handmade, stop-motion feel. Try it in scene 5 and keep it only if it looks better.

**Parallax speeds**

Give each layer a depth value from 0 (back) to 1 (front) as a `data-depth` attribute, and derive its movement from that one value so every scene behaves consistently.

## Tech stack and structure

Plain HTML, CSS and JavaScript with a small build step. No framework.

| Need | Choice | Why |
| --- | --- | --- |
| Dev server and build | Vite (vanilla JS template) | Fast reload, bundles and minifies for deploy |
| Scroll animation | GSAP + ScrollTrigger | Pinning, scrubbing and timelines for scroll storytelling |
| Smooth scrolling | Lenis (optional) | Add only if native scroll feels jumpy; must sync with ScrollTrigger |
| Art | Inline SVG per scene | Each piece is addressable for animation, and stays sharp at any size |
| Hosting | Vercel (or Netlify / GitHub Pages) | Free static hosting with a shareable URL |

**Project structure**

```
nativity-parallax/
  index.html            one <section class="scene"> per scene
  src/
    main.js             boot: Lenis, ScrollTrigger, load scenes
    scenes/
      01-annunciation.js  each exports init(sectionEl)
      ...
      07-closing.js
    lib/
      parallax.js       data-depth -> movement, shared by all scenes
      ambient.js        start/stop loops via IntersectionObserver
      audio.js          ambient sound toggle
  scenes-svg/           one SVG file per scene, layers as <g id="...">
  styles/
    tokens.css          palette, type, spacing
    base.css            layout, narration band, grain overlay
    scenes.css          per-scene keyframes
  content/scenes.json   narration text and references
  public/               fonts, grain texture, audio
```

**Conventions**

- Each scene's SVG uses named groups (`#sky`, `#hills-far`, `#shepherd-1-arm`) so scripts target pieces by id.
- Every scene module exports `init(el)` and `destroy()`, so scenes can be built and tested one at a time.
- Narration text lives only in `content/scenes.json`, never hard-coded in SVG.

## Performance, accessibility and mobile

Most visitors will open a shared link on a phone, so test on mobile from the first scene, not at the end.

**Performance**

- Animate only `transform` and `opacity`. Never animate `top`, `left`, `width`, `height` or filters.
- No live SVG filters on moving layers. Bake texture and rough edges into static assets, and use one grain overlay for the whole page.
- Pause ambient loops in scenes that are off screen (`IntersectionObserver` + `animation-play-state`).
- Lazy-load scenes 3 to 7; the first scene must render fast.
- Budget: total page weight under 3 MB, smooth scrolling on a mid-range Android phone.

**Accessibility**

- Respect `prefers-reduced-motion`: keep scenes and narration, turn off ambient loops and big triggered motion, and replace scrubbing with simple fades.
- Narration is real text in the DOM, not text inside images, with good contrast on its band.
- Each scene's SVG has a `<title>` describing it; purely decorative pieces are `aria-hidden`.
- Sound is off by default and only starts after the visitor taps the sound toggle.
- Tap targets (sound toggle, candle) are at least 44 x 44 px.

**Mobile**

- Design scenes for portrait first; on landscape and desktop, extend the sky and ground layers sideways.
- Use `svh` / `dvh` units so the mobile address bar does not break pinned scenes.
- Test on iOS Safari and Android Chrome.

## Build phases

Four phases take the site from an empty folder to a live link on 20 December, leaving five days of buffer before Christmas.

&#91;embedded content: build timeline · 4 phases, launch Dec 20\]

1. **Phase 1, Dec 6 to 9: foundation and the shepherds scene.** Set up Vite and GSAP, the grain overlay, `parallax.js` and `ambient.js`, then build scene 5 completely with scroll-driven, ambient and triggered motion. Stop for review: does the paper style work on a phone?
2. **Phase 2, Dec 10 to 13: scenes 2, 3 and 4.** Reuse the scene 5 pattern. Deploy a preview link to check on real phones.
3. **Phase 3, Dec 14 to 16: scenes 1, 6 and 7.** Add the closing candle tap, the greeting and the footer credits.
4. **Phase 4, Dec 17 to 19: polish and test.** Sound toggle, reduced-motion version, performance pass, mobile testing on iOS and Android, final check of scripture wording.
5. **Launch, Dec 20.** Production deploy and share the link.

## Instructions for Claude Code

Save this plan as `PLAN.md` in the project root and add a short `CLAUDE.md` that points to it. Then work through the phases in order.

**How to work**

1. Build one phase at a time and **stop for review at the end of each phase**. Show what was built and how to run it.
2. Get scene 5 (the shepherds) fully working before starting any other scene. It is the template for the rest.
3. Build reusable pieces (`parallax.js`, `ambient.js`, grain overlay) during scene 5, then reuse them; do not copy-paste per scene.
4. Draw the SVG art yourself in the paper-cut style described above. Keep pieces separated and named for animation.
5. Commit after each working scene with a clear message.
6. When unsure about a creative choice, pick the simpler option, note it in `NOTES.md`, and keep going.

**Content rules**

- Scripture text only from the New King James Version, with the publisher's copyright notice in the footer. Check the wording against the NKJV text.
- Audio only from public-domain or Creative Commons (CC0 / CC BY) sources, with credits listed in the footer. No copyrighted carol recordings.
- No photos of real people.

**Credit**

The site footer reads "Made by Alex Pan" linking to [linkedin.com/in/alexpanmk](https://www.linkedin.com/in/alexpanmk/), followed by the audio and font credits.

**Acceptance checklist**

- [ ] All 7 scenes play in order, scrolling down and back up, with no broken pinning
- [ ] Each scene has at least one scroll-driven, one ambient and one triggered animation
- [ ] Paper look present: layer shadows, grain overlay, hand-cut edges
- [ ] Smooth on a mid-range phone; page weight under 3 MB
- [ ] `prefers-reduced-motion` gives a calm, fully readable version
- [ ] Sound off by default; toggle works
- [ ] Narration loads from `content/scenes.json`
- [ ] Footer credit to Alex Pan and all asset credits present
- [ ] Deployed to a public URL and tested on iOS Safari and Android Chrome

# Notes

Creative and technical choices made along the way, per PLAN.md ("pick the simpler option, note it, keep going").

## Phase 1 (Dec 5)

**Structure**
- Project lives in the repo root rather than a `nativity-parallax/` subfolder; otherwise the plan's layout is followed.
- Added `art/` (Node scripts that generate `scenes-svg/`). Drawing in code with a seeded "hand-cut" outline function bakes the rough edges into static path data, as the plan asks, and keeps figures consistent across scenes.

**Pinning: CSS `position: sticky` instead of ScrollTrigger `pin`**
- Each scene is a tall section with a sticky full-screen stage, and ScrollTrigger only scrubs. Layout no longer depends on JS pin-spacers, so lazy-loading scenes in any order can't shift later triggers. Sticky is also steadier with mobile URL bars.
- The stage is `100lvh` tall while the art is fitted to `100svh` and the narration band sits at the bottom of the small viewport, so the URL bar never hides the text.

**Layers as separate elements**
- `mountLayers()` splits each scene SVG into one `<svg>` per layer, wrapped in divs. Parallax and whole-layer loops (stars twinkling, clouds drifting, angels hovering) then run on the compositor without repainting anything, and each layer's paper drop-shadow is rasterised once.
- Stars twinkle as three whole layers fading out of step, not as individual stars. Much cheaper, and it still reads as twinkling.

**Palette additions** (in `styles/tokens.css`): `--hill` #1a2148 (shepherds' ground), `--ink` #0c1029 (silhouettes, foreground), `--wool` #d8ccb4 (sheep), `--cloud` #2b3870. Angel wings use `--sand`, angel robe `--cream`, light `--gold`.

**Grain**: one fixed overlay using an feTurbulence SVG tile, blended with `overlay` at 55% opacity rather than `multiply`. On a mostly dark night palette, multiply grain is nearly invisible; overlay shows on both dark and light paper.

**Stop-motion `steps()`** (plan: try in scene 5): used for grass sway (`steps(4)`) and sheep grazing (`steps(3)`). It looks handmade and also cuts repaints of those layers. The angel hover, star twinkle and cloud drift stay smooth because they are compositor-only and smoothness reads as "heavenly". Keep for review.

**Scene 5 beats**
- Triggered: angel appears in a burst (gold flash, glow discs expanding, angel drops in) when the scene is 35% up the screen. It replays if you scroll back above the scene and down again.
- Scroll-driven: parallax on all layers; the shepherds look up, one points and the kneeling one raises his hands; the heavenly host fades in over three depths.
- Ambient: stars, clouds, angel hover, slow ray rotation, grazing sheep, swaying grass.
- Added a tiny far-off Bethlehem with lit windows on the far hills.

**Intro and footer**: a simple title card ("The Nativity — A story told in paper and light") and a basic footer with the credit were added now so the page scrolls naturally. Both are placeholders until phase 3.

## Open items to check later

- **Scripture wording (phase 4).** `content/scenes.json` holds all 7 lines. Luke 2:4 in the plan was paraphrased, so it now uses the WEB wording with an ellipsis ("Joseph also went up from Galilee… to David's city, which is called Bethlehem."). Luke 2:7 for scene 4 includes WEB's comma ("bands of cloth, and laid him"). Verify every line against the WEB text.
- **Landscape composition.** On wide desktop screens the figures are fairly small and the dark foreground strip is tall. Revisit after more scenes exist (e.g. a larger core scale on landscape).
- **Performance on a real mid-range Android.** Only checked on desktop Chrome so far. Watch the grass layer (many swaying tufts) and the glow rays rotation, the two in-SVG loops with the largest repaint areas.
- The scene SVG is ~143 KB raw / ~46 KB gzipped (inlined in the scene's JS chunk). Fine for now; trim star/tuft counts if the 7 scenes push the total too high.

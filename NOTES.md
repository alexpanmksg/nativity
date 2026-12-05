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

## Scripture: NKJV (Dec 5)

Alex asked to use the NKJV instead of WEB. NKJV is copyrighted (Thomas Nelson), which allows quoting a limited number of verses without written permission as long as its notice appears. The notice lives in `content/scenes.json` (`copyright`) and is rendered into the footer. All seven lines were checked word for word against the NKJV on Bible Gateway on Dec 5. Partial verses use an ellipsis: Luke 2:4 (scene 2), Luke 2:7 (scenes 3 and 4, two halves of the same verse) and Luke 2:10 (starts at "I bring you"). Luke 2:14 keeps NKJV's capital "And".

## Phases 2–4 (Dec 5)

**Shared structure.** `src/lib/scene.js` (`defineScene`) holds the lifecycle every scene shares: mount, scrub timeline, parallax, narration fade, reduced-motion branch, cleanup. `art/lib/scenery.mjs` holds the shared scenery (stars, clouds, hills, towns, grass, glow, rays, trees, palms). Scene 5 was refactored onto both.

**Cast.** Mary got her own lighter blue (`--veil` #6a7fc4) after her dusk-coloured veil vanished against dusk hills. She now reads as the same person in scenes 1–4. Joseph is the shepherd figure with a beard. `--wood` #3a2c22 was added for timber.

**Per-scene choices**
- *1 Annunciation*: we look in through Mary's arched window (the plan's front "window frame"). On desktop the frame becomes a paper-theatre proscenium. Gabriel fades in when the scene is 30% up the screen; Mary lifts her head, turns and raises a hand (the scroll she held was removed on Alex's request); the sun sinks and stars appear.
- *2 Journey*: the camera pans (horizontal parallax) while the travellers cross. A shooting star is the triggered moment. Legs and riders bob only while the visitor scrolls (`html.is-scrolling`), so nobody walks on the spot.
- *3 Inn*: the door slides shut rather than swinging (no stretching). The couple "turn" with an instant paper flip, then walk toward the glowing stable. The innkeeper shaking his head is the triggered moment.
- *4 Birth*: the star rises into the stable window; Mary, Joseph and the donkey bow their heads; warm light swells from the manger when the scene arrives.
- *6 Magi*: the star rises and brightens while the caravan crosses the dunes; the star's light flares when the scene arrives. The three kings wear sand, dusk and cream cloaks.
- *7 Closing*: windows across Bethlehem light up in three waves as you scroll. The candle is a real `<button>` (at least 64×64 px) kept over the art as it moves. Lighting it shows "Merry Christmas — May His peace fill your home" (greeting subtitle is my wording; change freely) and rings a little bell arpeggio if sound is on.

**Sound.** Synthesized in the browser with Web Audio: a soft four-chord pad, occasional bell notes with an echo, and a chime when the candle is lit. There are no audio files, so there is nothing to license, credit or download. Off by default, it starts only from the toggle and pauses when the tab is hidden. The footer says so.

**Reduced motion.** It follows the OS setting, and can also be forced with `?reduced-motion` in the URL for testing on a phone. No loops, no scrubbing: each scene shows its finished state, and narration fades in.

**Performance.** About 380 KB gzipped for the whole page (all seven scenes plus fonts), against a 3 MB budget. Scenes 2–7 lazy-load two screens ahead. Off-screen scenes use `content-visibility: auto`, so phones don't render all ~90 layers at once. In the desktop preview pane, a 20-second full-page scroll held the pane's 30 fps cap with 6 slow frames.

## Open items

- **Real phones.** Not yet tested on iOS Safari or a mid-range Android. Watch the grass/straw layers (many swaying tufts) and the scene 5 rays.
- **Landscape composition.** On wide desktop screens figures are fairly small and the narration band sits over a tall dark foreground. Possible fix: crop a little sky on landscape so the core scales up.
- **Sound.** Not listened to by me (no audio in the test browser); check the volume and the mood.

## Phone fixes (Dec 5)

**Layer edges showing.** On an iPhone, scene 2's layers showed their right and bottom edges as they moved. Each layer is an `<svg>` the size of the stage, and parallax moves the whole box, so its edge slides into view. Now every moving layer reaches past the stage by its maximum travel (parallax + drifting clouds + a small margin). That's `parallaxBleed()` in `src/lib/parallax.js`, applied in `mountLayers`. Only layers that move get it, to keep phone memory down. A test at phone and desktop sizes found no gaps in any scene at 0%, 50% and 100% of its scroll. The only layers that still leave the stage are the ones moved on purpose (scene 1's sun, scene 2's shooting star, scene 6's rising star), and they hold only that object.

**No sound on iPhone.** iOS treats Web Audio as "ambient" sound, which the silent switch mutes. The toggle now asks for media playback (`navigator.audioSession.type = 'playback'` on iOS 17+; a looping silent `<audio>` on older iOS), so sound plays with the switch on silent, like a video would. If iOS interrupts the audio (a call, Siri), the next tap brings it back.

**Mary redrawn.** On the phone she looked like a pale ghost: her veil covered her whole face, the back of the veil was a thin strip hanging past her hips, her seated gown had no chest (a bug in the outline), and her ink gown disappeared against the ink donkey. Now:
- She wears a night-blue gown (`--night`) under a `--veil` blue mantle that covers her shoulders and back.
- The hood frames an ink profile, with a fold over the brow.
- Her sleeves widen at the wrist.
- A new `riding` pose (seated, with legs only down to the donkey's belly) is used in scene 2.
The piece names and the neck pivot are unchanged, so the head turn (scene 1) and bow (scene 4) still work. She is the one figure who isn't pure ink: a little colour so she stands out in every scene.

## Deployment (Dec 5)

GitHub Pages instead of Vercel/Netlify: free, and it uses the GitHub account Alex already has. A GitHub Actions workflow builds and publishes on every push to `main`; the site lives at https://alexpanmksg.github.io/nativity/. The repo is public, which free Pages requires. Trade-off: no per-change preview links, so test on the Wi‑Fi preview (`npm run build; npm run preview`, then `http://<laptop-ip>:4173/nativity/`) before pushing.

/**
 * Turns one scene SVG (scenes-svg/*.svg) into a stack of layer elements.
 *
 * Every top-level <g data-depth> in the source SVG becomes:
 *
 *   div.layer[data-depth][data-layer=<g id>]   parallax/GSAP transforms (compositor)
 *     div.layer__amb.amb-<data-amb>            optional whole-layer ambient loop
 *       svg.layer__art                         the art, with the paper drop-shadow
 *
 * Splitting layers into separate elements means moving a layer never repaints
 * the others, and each layer's shadow is rasterised once.
 *
 * Ids inside the SVG are rewritten to data-id (so seven scenes can all have a
 * "sky" without duplicate ids); use part(name) to find them.
 *
 * Framing: the source viewBox is the portrait "core" of the scene. It is
 * scaled to fit inside the small viewport (100svh) and anchored bottom-centre;
 * any extra width (landscape/desktop) or height (tall phones, URL bar hidden)
 * shows the art drawn outside the core, so scenes must extend their sky and
 * ground well past the viewBox.
 *
 * Bleed: a layer that moves (parallax, drifting loop) would slide its own
 * edge into view, so `bleed({ depth, amb })` returns how far past the stage
 * that layer's box reaches, as fractions [x, y] of the stage width/height on
 * each side. The art in the bleed is drawn from the same scene, so the visitor
 * just sees more of the picture. Stage coordinates (toStage) are unaffected;
 * use toLayer() for transform-origins on a whole .layer.
 */

const NS = 'http://www.w3.org/2000/svg';

let svhProbe;
function smallViewportHeight() {
  if (!svhProbe) {
    svhProbe = document.createElement('div');
    svhProbe.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
    document.body.appendChild(svhProbe);
  }
  return svhProbe.getBoundingClientRect().height || window.innerHeight;
}

export function mountLayers(container, svgText, { bleed = () => [0, 0] } = {}) {
  const src = new DOMParser().parseFromString(svgText, 'image/svg+xml').documentElement;
  const [vx, vy, vw, vh] = src.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);

  const title = src.querySelector(':scope > title')?.textContent.trim();
  if (title) {
    container.setAttribute('role', 'img');
    container.setAttribute('aria-label', title);
  }

  // Shared <defs> (symbols reused with <use>) live once in a hidden svg.
  const defs = src.querySelector(':scope > defs');
  if (defs) {
    const holder = document.createElementNS(NS, 'svg');
    holder.setAttribute('class', 'scene__defs');
    holder.setAttribute('aria-hidden', 'true');
    holder.appendChild(document.importNode(defs, true));
    container.appendChild(holder);
  }

  const arts = [];
  const layers = new Map();
  const bleeds = new Map();

  for (const g of src.querySelectorAll(':scope > g[data-depth]')) {
    const layer = document.createElement('div');
    layer.className = 'layer';
    layer.dataset.depth = g.dataset.depth;
    layer.dataset.layer = g.id;
    if (g.dataset.shadow) layer.dataset.shadow = g.dataset.shadow;

    const amb = document.createElement('div');
    amb.className = 'layer__amb';
    if (g.dataset.amb) amb.classList.add(`amb-${g.dataset.amb}`);

    const art = document.createElementNS(NS, 'svg');
    art.setAttribute('class', 'layer__art');
    art.setAttribute('aria-hidden', 'true');
    art.setAttribute('focusable', 'false');

    const node = document.importNode(g, true);
    for (const attr of ['data-depth', 'data-shadow', 'data-amb']) node.removeAttribute(attr);
    for (const el of [node, ...node.querySelectorAll('[id]')]) {
      if (!el.id) continue;
      el.dataset.id = el.id;
      el.removeAttribute('id');
    }

    const [bx, by] = bleed({ depth: parseFloat(g.dataset.depth) || 0, amb: g.dataset.amb });
    if (bx || by) layer.style.inset = `${-by * 100}% ${-bx * 100}%`;
    bleeds.set(layer, [bx, by]);

    art.appendChild(node);
    amb.appendChild(art);
    layer.appendChild(amb);
    container.appendChild(layer);
    arts.push([art, bx, by]);
    layers.set(g.id, layer);
  }

  let scale = 1;
  let origin = [0, 0];
  const resizeListeners = new Set();

  const fit = () => {
    const W = container.clientWidth;
    const H = container.clientHeight;
    if (!W || !H) return;
    const Hs = Math.min(H, smallViewportHeight());
    scale = Math.min(W / vw, Hs / vh);
    const w = W / scale;
    const h = H / scale;
    origin = [vx + vw / 2 - w / 2, vy + vh - Hs / scale];
    for (const [art, bx, by] of arts) {
      const viewBox = [origin[0] - bx * w, origin[1] - by * h, w * (1 + 2 * bx), h * (1 + 2 * by)];
      art.setAttribute('viewBox', viewBox.join(' '));
    }
    for (const fn of resizeListeners) fn();
  };

  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(container);

  return {
    /** The .layer element made from the SVG group with this id. */
    layer: (id) => layers.get(id),
    /** An element inside the art, by its original SVG id. */
    part: (id) => container.querySelector(`[data-id="${id}"]`),
    /** All parts whose id starts with a prefix, e.g. parts('sheep-'). */
    parts: (prefix) => [...container.querySelectorAll(`[data-id^="${prefix}"]`)],
    /** Convert an SVG point to stage pixels (for CSS transform-origins etc.). */
    toStage: (x, y) => [(x - origin[0]) * scale, (y - origin[1]) * scale],
    /** An SVG point in a .layer's own pixels (its box includes the bleed). */
    toLayer(layer, x, y) {
      const [bx, by] = bleeds.get(layer) ?? [0, 0];
      return [(x - origin[0]) * scale + bx * container.clientWidth, (y - origin[1]) * scale + by * container.clientHeight];
    },
    /** SVG units -> stage pixels. */
    scale: () => scale,
    /** Run fn now and after every refit (e.g. to position HTML over the art). */
    onResize(fn) {
      resizeListeners.add(fn);
      fn();
      return () => resizeListeners.delete(fn);
    },
    destroy() {
      resizeListeners.clear();
      ro.disconnect();
      container.replaceChildren();
      container.removeAttribute('role');
      container.removeAttribute('aria-label');
    },
  };
}

/** The joint a piece pivots on, as written by the art generator. */
export const pivot = (el) => el?.dataset.pivot ?? '50% 50%';

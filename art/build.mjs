/**
 * Builds every scene in art/scenes/*.mjs into scenes-svg/<id>.svg.
 *
 *   npm run art         build once
 *   npm run art:watch   rebuild on change (Vite then hot-reloads the page)
 *
 * The output is static, committed SVG: the hand-cut edges are baked into the
 * path data. Colours are classes (f-gold, ...) resolved by styles/tokens.css;
 * a <style> with the same palette is embedded only so the files preview
 * correctly when opened on their own (lib/layers.js ignores it).
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { resetSeeds } from './lib/paper.mjs';
import { h } from './lib/svg.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scenesDir = join(root, 'art', 'scenes');
const outDir = join(root, 'scenes-svg');

async function palette() {
  const css = await readFile(join(root, 'styles', 'tokens.css'), 'utf8');
  const tokens = [...css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,8});/g)];
  return tokens
    .map(([, name, hex]) => `.f-${name}{fill:${hex}}.s-${name}{stroke:${hex};fill:none}`)
    .join('');
}

const styles = await palette();
await mkdir(outDir, { recursive: true });

const only = process.argv[2];
const files = (await readdir(scenesDir)).filter((f) => f.endsWith('.mjs') && (!only || f.includes(only)));

for (const file of files) {
  resetSeeds(1);
  const scene = await import(pathToFileURL(join(scenesDir, file)).href + `?t=${Date.now()}`);
  const svg = h(
    'svg',
    { xmlns: 'http://www.w3.org/2000/svg', viewBox: scene.viewBox.join(' '), 'data-scene': scene.id },
    h('title', {}, scene.title),
    h('style', {}, styles),
    scene.build(),
  );
  const out = join(outDir, `${scene.id}.svg`);
  await writeFile(out, svg + '\n');
  console.log(`${scene.id}.svg  ${(svg.length / 1024).toFixed(1)} KB`);
}

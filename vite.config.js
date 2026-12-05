import { defineConfig } from 'vite';

// GitHub Pages serves the site from https://alexpanmksg.github.io/nativity/,
// so builds (and `vite preview`) live under /nativity/. The dev server stays at /.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/nativity/' : '/',
}));

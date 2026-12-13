// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages: https://yfgyhtd.github.io/Portf-liFotografiaHugo/
export default defineConfig({
  site: 'https://yfgyhtd.github.io',
  base: '/Portf-liFotografiaHugo',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});

import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };
// base './'：GitHub Pages 的網址在 /abyss-astrolabe/ 底下
export default defineConfig({
  base: './',
  define: { __VER__: JSON.stringify(pkg.version) },
  test: { environment: 'jsdom', setupFiles: ['./test/setup.js'], testTimeout: 120000 },
});

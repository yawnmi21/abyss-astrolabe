import { defineConfig } from 'vite';
// base './'：GitHub Pages 的網址在 /abyss-astrolabe/ 底下
export default defineConfig({
  base: './',
  test: { environment: 'jsdom', setupFiles: ['./test/setup.js'], testTimeout: 120000 },
});

// Codex 繪製的 SVG（art/ 資料夾），建置時直接打包進來
const files = import.meta.glob('../art/*/*.svg', { query: '?raw', import: 'default', eager: true });
export const ART = {};
for (const p in files) {
  const [, g, id] = p.match(/art\/([^/]+)\/([^/]+)\.svg$/);
  (ART[g] ??= {})[id] = files[p];
}

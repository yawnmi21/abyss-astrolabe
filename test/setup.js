// 讓遊戲模組在 Node 裡跑：放進 index.html 的 DOM，canvas 換成什麼都不做的假物件
import fs from 'fs';
import path from 'path';
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
document.body.innerHTML = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script type="module"'));
const noop = new Proxy(() => {}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 0 }) : noop), apply: () => noop });
HTMLCanvasElement.prototype.getContext = () => noop;
// 固定亂數種子，讓平衡測試每次結果一樣（CI 不會隨機失敗）
let seed = 20261222;
Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

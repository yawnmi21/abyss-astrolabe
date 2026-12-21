// 讓遊戲模組在 Node 裡跑：放進 index.html 的 DOM，canvas 換成什麼都不做的假物件
import fs from 'fs';
import path from 'path';
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
document.body.innerHTML = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script type="module"'));
const noop = new Proxy(() => {}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 0 }) : noop), apply: () => noop });
HTMLCanvasElement.prototype.getContext = () => noop;

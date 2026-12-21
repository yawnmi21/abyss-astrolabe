// 無畫面模擬：sim(英雄, 秒數, {route, meta}) → 一局的結果
import { hooks, recommend, startRun, step } from '../src/game.js';
hooks.showOv = () => {};
export function sim(hero, sec, { meta = {}, routeN = 200 } = {}) {
  S.hero = hero; S.meta = { ...meta }; S.route = { [hero]: recommend(hero, routeN) };
  G = null; startRun(1); G.silent = true;
  const layers = [];
  let L = G.L;
  for (let i = 0; i < sec * 60 && !G.dead; i++) { step(1 / 60); if (G.L !== L) { L = G.L; layers.push([L, Math.round(G.t), G.lv]); } }
  const r = { hero, t: Math.round(G.t), dead: G.dead, layer: G.L, lv: G.lv, layers };
  G = null;
  return r;
}

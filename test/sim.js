// 無畫面模擬：sim(英雄, 秒數, {route, meta}) → 一局的結果
import { hooks, recommend, startRun, step } from '../src/game.js';
import { N } from '../src/tree.js';
import { SKK, SUK } from '../src/skills.js';
hooks.showOv = () => {};
export function sim(hero, sec, { meta = {}, routeN = 200, glyphs = {}, map = 0, tier = 0, lvl = null } = {}) {
  S.hero = hero; S.meta = { ...meta }; S.unl = [...SKK, ...SUK]; S.glyphs = { ...glyphs }; S.gsock = {}; S.route = { [hero]: recommend(hero, routeN) };
  // 有星核就依序插進路線上的星核孔
  const gk = Object.keys(glyphs), gs = S.gsock[hero] = {};
  S.route[hero].filter(i => N[i].t === 'glyph').forEach((i, j) => { if (gk[j]) gs[i] = gk[j]; });
  S.lvl = lvl ? { [hero]: lvl } : {}; G = null; startRun(map, tier); G.silent = true;
  const layers = [];
  let L = G.L;
  for (let i = 0; i < sec * 60 && !G.dead; i++) { step(1 / 60); if (G.L !== L) { L = G.L; layers.push([L, Math.round(G.t), G.lv]); } }
  const r = { hero, win: !!G.win, lvAt: { ...G.lvAt }, t: Math.round(G.t), dead: G.dead, layer: G.L, lv: G.lv, layers, cause: G.dead && LAST ? LAST.cause : '', E: G.E.length, slots: G.slots.map(s => s.id + s.lv).join(',') };
  G = null;
  return r;
}

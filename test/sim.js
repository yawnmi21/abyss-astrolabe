// 無畫面模擬：sim(英雄, 秒數, {route, meta}) → 一局的結果
import { ABL } from '../src/maps.js';
import { autoImp, autoRes, hooks, recommend, startRun, step } from '../src/game.js';
import { talPts } from '../src/talent.js';
import { N } from '../src/tree.js';
import { SKK, SUK } from '../src/skills.js';
hooks.showOv = () => {};
// full：模擬Lv 60 測試帳號（地圖全通關、英雄 60 級、印記與共鳴孔照推薦放）
export function sim(hero, sec, { meta = {}, routeN = 200, glyphs = {}, map = 0, tier = 0, lvl = null, full = false, cleared = 0, route = null, fate = null, abyss = false, xp = 0 } = {}) {
  S.hero = hero; S.meta = { ...meta }; S.unl = [...SKK, ...SUK]; S.glyphs = { ...glyphs }; S.gsock = {}; S.imp = {}; S.rsock = {}; S.rsel = {};
  // Lv 60 測試帳號：英雄 60 級、地圖與光譜全通關 → 印記 25 點
  S.mc = full ? { [hero]: [0, 10, 10, 10, 10, 10] } : cleared ? { [hero]: [0, ...[1, 2, 3, 4, 5].map(m => (m <= cleared ? 0 : -1))] } : {};
  S.hxp = { [hero]: full ? 1490 : xp };
  if (full) autoImp(hero, []);
  // fate：指定走哪條星路的宿命，先把三條路點完
  const dom = fate == null ? [] : N.filter(n => n.hk && n.hk !== 'w' && !n.hb && (n.hk !== 'f' || n.hr === fate)).sort((a, b) => a.hk < b.hk ? -1 : a.hk > b.hk ? 1 : 0).map(n => n.id);
  const rt = route || recommend(hero, routeN, dom); S.routes = { [hero]: [rt, [], []] }; S.tal = { [hero]: rt.slice(0, talPts(hero)) };
  if (full) { autoImp(hero, rt); autoRes(hero, rt); }
  // 有星核就依序插進路線上的星核孔
  const gk = Object.keys(glyphs), gs = S.gsock[hero] = {};
  rt.filter(i => N[i].t === 'glyph').forEach((i, j) => { if (gk[j]) gs[i] = gk[j]; });
  S.lvl = lvl ? { [hero]: lvl } : {}; G = null; startRun(map, tier, abyss ? ABL : 0); G.silent = true;
  const layers = [];
  let L = G.L;
  for (let i = 0; i < sec * 60 && !G.dead; i++) { step(1 / 60); if (G.L !== L) { L = G.L; layers.push([L, Math.round(G.t), G.lv]); } }
  const r = { hero, win: !!G.win, lvAt: { ...G.lvAt }, t: Math.round(G.t), dead: G.dead, layer: G.L, lv: G.lv, layers, cause: G.dead && LAST ? LAST.cause : '', E: G.E.length, slots: G.slots.map(s => s.id + s.lv).join(',') };
  G = null;
  return r;
}
// 隨便點：每次從可以點的鄰點裡隨機挑一個
import { blocked } from '../src/tree.js';
export function randomRoute(n) {
  const al = new Set([0]), out = [];
  while (out.length < n) {
    const fr = [];
    for (const x of al) for (const y of N[x].adj) if (!al.has(y) && !blocked(al, y)) fr.push(y);
    if (!fr.length) break;
    const y = fr[Math.floor(Math.random() * fr.length)]; al.add(y); out.push(y);
  }
  return out;
}

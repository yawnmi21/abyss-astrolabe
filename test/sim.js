// 無畫面模擬：sim(英雄, 秒數, {route, meta}) → 一局的結果
import { PRICE, autoImp, autoRes, bleed, buyGem, hooks, leaveEnc, openBox, pickMod, pickSk, recommend, rerollSk, resoAfter, rrCost, sockets, startRun, starable, step, supTo, tagW } from '../src/game.js';
import { EVO, evoWant } from '../src/evo.js';
import { resoLv, resoN } from '../src/reso.js';
import { talPts } from '../src/talent.js';
import { N } from '../src/tree.js';
import { SK, SKK, SU, SUK } from '../src/skills.js';
hooks.showOv = () => {};
// style：'reso' 湊共鳴；標籤名（如 'minion'）專挑那一類；'casual' 隨手選
// 手動玩家：補滿技能槽、專心湊共鳴與升星，沒好牌就用免費重抽。mod：換層選 0 守燈、1 逐暗、2 聽潮
export const player = (mod, style = 'reso') => () => {
  const val = c => {
    if (style === 'casual') return c.rp ? -1 : 7 + Math.random();
    if (c.rp) return -1; // 模擬玩家不替換
    if (c.k === 'ev') return 99; if (c.k === 'up') return 3; if (c.k === 'su' && evoWant(x => x.sup.length < sockets(x)).some(x => EVO[x.id].su === c.id)) return 12;
    if (c.k === 'sk' && !G.slots.some(s => s.id === c.id)) { if (G.slots.length >= G.slotN) return 0; } else if (c.k === 'sk') return 4;
    const a = resoN(G.slots), b = resoAfter(c), s = SK[c.id] || SU[c.id];
    if (s.risk) return 0;
    return (style !== 'reso' && s.tags?.includes(style) ? 4 : 0) + (c.k === 'sk' ? 8 : 4) + tagW(c.id) + { c: 0, r: 0.5, l: 1 }[s.r] + b.reduce((n, x, i) => n + (resoLv(x) - resoLv(a[i])) * 3 + (x > a[i] ? x * 0.4 : 0), 0) + (c.k === 'su' && supTo(c.id)?.up ? 2 : 0);
  };
  for (let n = 0; n < 60 && (G.sko || G.offer || G.enc) && !G.dead; n++) {
    if (G.sko) { const o = G.sko.o, v = o.map(val), b = v.indexOf(Math.max(...v)); if (v[b] < 7 && !rrCost()) rerollSk(); else pickSk(b); }
    else if (G.enc) {
      const e = G.enc;
      if (e.k === 'box') openBox();
      else if (e.k === 'altar') { if ((G.alt || 1) > 0.8) bleed(starable().length - 1); else leaveEnc(); }
      else { const i = e.o.findIndex(c => PRICE[(SK[c.id] || SU[c.id]).r] <= G.xs && val(c) > 5); if (i < 0 || !buyGem(i)) leaveEnc(); }
    } else pickMod(mod);
  }
};
// full：模擬Lv 60 測試帳號（地圖全通關、英雄 60 級、印記與輔星孔照推薦放）
export function sim(hero, sec, { meta = {}, routeN = 200, glyphs = {}, map = 0, tier = 0, full = false, cleared = 0, route = null, fate = null, abyss = false, xp = 0, hand = null } = {}) {
  S.hero = hero; S.meta = { ...meta }; S.unl = [...SKK, ...SUK]; S.glyphs = { ...glyphs }; S.gsock = {}; S.imp = {}; S.rsock = {}; S.rsel = {};
  // Lv 60 測試帳號：英雄 60 級、地圖與光譜全通關 → 印記 25 點
  S.mc = full ? { [hero]: [0, 10, 10, 10, 10, 10] } : cleared ? { [hero]: [0, ...[1, 2, 3, 4, 5].map(m => (m <= cleared ? 0 : -1))] } : {};
  S.hxp = { [hero]: full ? 1490 : xp };
  // fate：指定走哪條星路的宿命，先把三條路點完
  const dom = fate == null ? [] : N.filter(n => n.hk && n.hk !== 'w' && !n.hb && (n.hk !== 'f' || n.hr === fate)).sort((a, b) => a.hk < b.hk ? -1 : a.hk > b.hk ? 1 : 0).map(n => n.id);
  const rt = typeof route === 'function' ? route(routeN, dom) : route || recommend(hero, routeN, dom); S.routes = { [hero]: [rt, [], []] }; S.tal = { [hero]: rt.slice(0, talPts(hero)) };
  if (full) { autoImp(hero); autoRes(hero, rt); }
  // 有星核就依序插進路線上的星核孔
  const gk = Object.keys(glyphs), gs = S.gsock[hero] = {};
  rt.filter(i => N[i].t === 'glyph').forEach((i, j) => { if (gk[j]) gs[i] = gk[j]; });
  // 沒有 drawSk 時遊戲會自動選寶石，hand 永遠等不到卡；手動玩家要先掛上
  const ds = hooks.drawSk, ap = S.autoP; if (hand) { hooks.drawSk = ds || (() => {}); S.autoP = false; }
  G = null; startRun(map, tier); G.silent = !hand;
  const layers = [];
  let L = G.L;
  for (let i = 0; i < sec * 60 && !G.dead; i++) { if (hand) { hand(); G.Fx.length = G.Pt.length = G.Dn.length = 0; } step(1 / 60); if (G.L !== L) { L = G.L; layers.push([L, Math.round(G.t), G.lv]); } }
  const r = { hero, win: !!G.win, lvAt: { ...G.lvAt }, t: Math.round(G.t), dead: G.dead, layer: G.L, lv: G.lv, layers, cause: G.dead && LAST ? LAST.cause : '', E: G.E.length, reso: resoN(G.slots).map(resoLv), alt: G.alt || 1, slots: G.slots.map(s => s.id + s.lv).join(',') };
  G = null; S.autoP = ap; if (!ds) delete hooks.drawSk;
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

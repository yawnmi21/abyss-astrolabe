// 天賦點、永久點亮、退點計費、藍圖、倍速解鎖、舊存檔轉換
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { autoImp, hooks, nextLayer, recommend, startRun } from '../src/game.js';
import { hlv, impCap, impUsed, lit, lvInfo, lvNeed, route, setRoute, spdList, spdMax } from '../src/save.js';
import { extraPts, freePts, impOk, keepValid, lightTo, lightUp, lvPts, refund, refundOf, resetAll, resetCost, swap, swapOf, talPts, trimImp } from '../src/talent.js';
import { N, bfsPath } from '../src/tree.js';
hooks.showOv = () => {};
beforeEach(() => { S.hero = 'ash'; S.meta = {}; S.mc = {}; S.abyss = {}; S.hxp = {}; S.tal = {}; S.frs = {}; S.routes = {}; S.rsel = {}; S.mast = {}; S.imp = {}; S.dust = 0; G = null; });
const linked = ids => keepValid(ids).length === ids.length;
describe('天賦點', () => {
  it('開局 1 點，每級最多 2 點；等級曲線照規劃', () => {
    expect(talPts('ash')).toBe(1); expect(lvPts(30)).toBe(37); expect(lvPts(60)).toBe(73);
    for (let l = 1; l < 100; l++) { const d = lvPts(l) - lvPts(l - 1); expect(d).toBeGreaterThan(0); expect(d).toBeLessThanOrEqual(2); }
    let s = 0; const at = {}; for (let l = 0; l < 80; l++) { s += lvNeed(l); at[l + 1] = Math.round(s); }
    for (const [l, v] of [[10, 43], [30, 278], [60, 1484], [80, 4809]]) expect(Math.abs(at[l] - v)).toBeLessThanOrEqual(2);
    S.hxp.ash = 43; expect(hlv('ash')).toBe(10); expect(lvInfo('ash').need).toBe(7);
  });
  it('舊公式的經驗換算後等級不會變低', () => {
    for (let l = 1; l <= 50; l++) { S.hxp.ash = 2 * l * l; expect(hlv('ash')).toBeGreaterThanOrEqual(l); }
  });
  it('額外點：地圖、光譜、歸墟，全部 35 點', () => {
    S.mc = { ash: [0, 0, -1, -1, -1, -1] }; expect(extraPts('ash')).toBe(2);
    S.mc = { ash: [0, 10, 10, 10, 10, 10] }; expect(extraPts('ash')).toBe(30);
    S.abyss.ash = 40; expect(extraPts('ash')).toBe(35); expect(extraPts('twin')).toBe(0);
  });
});
describe('點亮與退點', () => {
  it('照藍圖點亮，不超過點數，開局就生效', () => {
    S.hxp.ash = 300; setRoute(recommend('ash', 60)); const n = lightUp();
    expect(n).toBe(talPts('ash')); expect(freePts('ash')).toBe(0); expect(linked(lit('ash'))).toBe(true);
    startRun(1, 0); expect(G.alloc.size).toBe(n + 1); G = null;
  });
  it('直接點亮會連路上的一起點；點數不夠就不動', () => {
    S.hxp.ash = 43; const t = N.find(n => n.r === 1 && n.t === 'note' && (bfsPath(new Set([0]), n.id) || []).length > 2), p = bfsPath(new Set([0]), t.id);
    if (p.length <= talPts('ash')) { expect(lightTo(t.id)).toBe(true); expect(lit('ash')).toEqual(p); expect(route()).toEqual(p); }
    S.tal = {}; S.hxp = {}; expect(lightTo(t.id)).toBe(false); expect(lit('ash').length).toBe(0);
  });
  it('第一次整盤重置免費，之後照點數收；星塵不夠不能退', () => {
    S.hxp.ash = 278; const r = recommend('ash', 60); setRoute(r); lightUp(); const n = lit('ash').length;
    expect(resetCost('ash', n)).toBe(0); expect(resetAll()).toBe(true); expect(lit('ash').length).toBe(0);
    lightUp(); expect(resetCost('ash', n)).toBe(n * 6); expect(resetAll()).toBe(false); expect(lit('ash').length).toBe(n);
    S.dust = n * 6; expect(resetAll()).toBe(true); expect(S.dust).toBe(0);
  });
  it('退一個點：斷開的後續一起退，剩下的還連著', () => {
    S.hxp.ash = 278; S.dust = 9999; setRoute(recommend('ash', 60)); lightUp(); const id = lit('ash')[1], r = refundOf(id);
    expect(r.cost).toBe(r.n * 6); expect(refund(id)).toBe(true); expect(S.dust).toBe(9999 - r.cost);
    expect(lit('ash')).not.toContain(id); expect(linked(lit('ash'))).toBe(true); expect(route()).not.toContain(id);
  });
  it('換藍圖只付不一樣的點', () => {
    S.hxp.ash = 278; S.frs.ash = 1; S.dust = 9999; const r = recommend('ash', 60); setRoute(r); lightUp(); const a = lit('ash');
    S.rsel.ash = 1; setRoute(a.slice(0, 20)); const w = swapOf();
    expect(w.n).toBe(a.length - 20); expect(w.cost).toBe(w.n * 6); expect(swap()).toBe(true); expect(lit('ash').length).toBe(20); expect(freePts('ash')).toBe(w.n);
  });
});
it('倍速跟著地圖開放，到 3 倍', () => {
  const m = k => { S.mc = { ash: [0, ...[1, 2, 3, 4, 5].map(i => (i <= k ? 0 : -1))] }; return spdList(); };
  expect(m(0)).toEqual([1]); expect(m(1)).toEqual([1, 1.5]); expect(m(3)).toEqual([1, 1.5, 2]); expect(m(5)).toEqual([1, 1.5, 2, 3]);
});
it('歸墟之下通過第 16 層起，每層最高倍速 +0.1；過層當下就開放，用最高檔時自動跟上', () => {
  S.mc = { ash: [0, 0, 0, 0, 0, 0] }; const m = L => { S.abyss = { ash: L }; return spdMax(); };
  expect([m(16), m(17), m(18), m(35), m(36), m(60)]).toEqual([3, 3.1, 3.2, 4.9, 5, 5]);
  S.abyss = {}; S.spd = 3; startRun(0); G.silent = true; G.L = 16; nextLayer(); expect(spdMax()).toBe(3.1); expect(S.spd).toBe(3);
  S.spd = 3.1; nextLayer(); expect(S.spd).toBe(3.2); S.spd = 1;
});
it('舊存檔：天賦點全退回並送免費重置，取消的強化退星塵，開局寶石補齊', async () => {
  const old = { hero: 'ash', treeV: 8, impV: 2, d4V: 1, metaV: 2, mapV: 1, hxp: { ash: 200 }, mc: { ash: [0, 0, 0, -1, -1, -1] }, unl: ['chain', 'elem'], meta: { pts: 2, pity: 1, aff: 2, dmg: 3 }, dust: 100, spd: 8, frs: { ash: 1 }, routes: { ash: [[5, 6, 7], [], []] }, imp: { ash: { 5: 1 } }, decks: { ash: [{ sk: [], su: Array.from({ length: 50 }, (_, i) => 'x' + i), xp: 5 }] }, dk: {} };
  localStorage.setItem('abyss-astro-p1', JSON.stringify(old)); vi.resetModules();
  const sv = await import('../src/save.js'), tl = await import('../src/talent.js');
  expect(S.dust).toBe(100 + 12 + 26 + 20 + 60 + 160); expect(S.meta).toEqual({ dmg: 3 }); expect(S.unl).toContain('fireball'); expect(S.unl).toContain('chain');
  expect(sv.lit('ash')).toEqual([]); expect(tl.freePts('ash')).toBe(tl.talPts('ash')); expect(tl.resetCost('ash', 10)).toBe(0); expect(sv.impUsed('ash')).toBe(0); expect(S.decks.ash[0].su.length).toBe(35);
  S.tal.ash = [6]; sv.save(); vi.resetModules(); await import('../src/save.js'); expect(S.dust).toBe(378); expect(S.tal.ash).toEqual([6]);
  localStorage.clear();
});
describe('英雄印記直接放', () => {
  const at = hk => N.find(n => n.hk === hk && n.hr === 0 && !n.hb).id, [a, b, c, f] = ['a', 'b', 'c', 'f'].map(at);
  it('點亮的節點都能直接放，不用沿路鋪；沒點亮、點數不夠、一般點滿 3 個不能放', () => {
    S.hxp.ash = 1490; S.mc = {}; S.imp.ash = {}; S.tal.ash = [a, b, c]; expect(impOk('ash', f)).toBe(false); S.tal.ash.push(f); expect(impOk('ash', f)).toBe(true);
    S.imp.ash = { [f]: 3 }; expect(impOk('ash', f)).toBe(true);
    const n = N.find(x => x.t === 'note').id; S.tal.ash.push(n); S.imp.ash = { [n]: 2 }; expect(impOk('ash', n)).toBe(true); S.imp.ash[n] = 3; expect(impOk('ash', n)).toBe(false);
    S.hxp.ash = 0; S.imp.ash = {}; expect(impOk('ash', a)).toBe(false);
  });
  it('退掉天賦只退那些節點上的印記，其他的留著', () => {
    S.hxp.ash = 1490; S.tal.ash = [a, b, c, f]; S.imp.ash = { [a]: 1, [f]: 3 }; trimImp('ash'); expect(S.imp.ash).toEqual({ [a]: 1, [f]: 3 });
    S.dust = 1e6; refund(f); expect(S.imp.ash).toEqual({ [a]: 1 });
  });
});
describe('自動印記', () => {
  it('不超過點數，而且都放在點亮的節點', () => {
    S.hxp.ash = 1490; S.mc = { ash: [0, 10, 10, 10, 10, 10] }; S.tal.ash = recommend('ash', talPts('ash')); autoImp('ash');
    const o = { ...S.imp.ash }; expect(impUsed('ash')).toBe(impCap('ash')); trimImp('ash'); expect(S.imp.ash).toEqual(o);
  });
});

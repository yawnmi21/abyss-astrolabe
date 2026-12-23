// 天賦點、永久點亮、退點計費、藍圖、倍速解鎖、舊存檔轉換
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { autoImp, hooks, recommend, startRun } from '../src/game.js';
import { hlv, impCap, impUsed, lit, lvInfo, lvNeed, route, setRoute, spdList } from '../src/save.js';
import { extraPts, freePts, impPath, impStep, keepValid, lightTo, lightUp, lvPts, refund, refundOf, resetAll, resetCost, swap, swapOf, talPts, trimImp } from '../src/talent.js';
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
it('倍速跟著地圖開放，最高 3 倍', () => {
  const m = k => { S.mc = { ash: [0, ...[1, 2, 3, 4, 5].map(i => (i <= k ? 0 : -1))] }; return spdList(); };
  expect(m(0)).toEqual([1]); expect(m(1)).toEqual([1, 1.5]); expect(m(3)).toEqual([1, 1.5, 2]); expect(m(5)).toEqual([1, 1.5, 2, 3]);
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
describe('英雄印記沿路徑放', () => {
  it('沒點亮不能放；路上缺的星一起算；退點或拿掉中間的星，後面跟著退', () => {
    const at = hk => N.find(n => n.hk === hk && n.hr === 0 && !n.hb).id, [a, b, c, f] = ['a', 'b', 'c', 'f'].map(at);
    S.hxp.ash = 1490; S.tal.ash = [a, b, c]; expect(impPath('ash', f)).toBeNull(); S.tal.ash.push(f);
    expect(impPath('ash', f)).toEqual([a, b, c, f]); S.imp.ash = { [a]: 1, [b]: 1 }; expect(impPath('ash', f)).toEqual([c, f]); expect(impPath('ash', b)).toEqual([b]);
    S.imp.ash = { [a]: 1, [b]: 1, [c]: 2, [f]: 3 }; trimImp('ash'); expect(impUsed('ash')).toBe(7);
    delete S.imp.ash[b]; trimImp('ash'); expect(S.imp.ash).toEqual({ [a]: 1 });
    S.imp.ash = { [a]: 1, [b]: 1, [c]: 2, [f]: 3 }; S.dust = 1e6; refund(b); expect(S.imp.ash).toEqual({ [a]: 1 });
  });
});
describe('印記點數不夠走完整條路', () => {
  it('先加靠核心的前幾顆，不會超過點數', () => {
    const at = hk => N.find(n => n.hk === hk && n.hr === 0 && !n.hb).id, [a, b, c, f] = ['a', 'b', 'c', 'f'].map(at);
    S.imp.ash = {}; S.mc = {}; S.tal.ash = [a, b, c, f];
    S.hxp.ash = 140; const cap = impCap('ash'); expect(cap).toBe(4); expect(impStep('ash', f)).toEqual([a, b, c, f]);
    S.imp.ash = { [a]: cap - 2 }; expect(cap - impUsed('ash')).toBe(2); expect(impStep('ash', f)).toEqual([b, c]);
    S.hxp.ash = 0; S.imp.ash = {}; expect(impStep('ash', f)).toEqual([]); expect(impStep('ash', a)).toEqual([]);
  });
});
describe('自動印記', () => {
  it('不超過點數，而且全部接得上', () => {
    S.hxp.ash = 1490; S.mc = { ash: [0, 10, 10, 10, 10, 10] }; S.tal.ash = recommend('ash', talPts('ash')); autoImp('ash');
    const o = { ...S.imp.ash }; expect(impUsed('ash')).toBe(impCap('ash')); trimImp('ash'); expect(S.imp.ash).toEqual(o);
  });
});

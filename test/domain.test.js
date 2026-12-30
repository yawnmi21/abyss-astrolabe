// 本命星域：開放條件、互斥、每個節點真的有作用
import { beforeEach, describe, expect, it } from 'vitest';
import { DOMAIN } from '../src/domain.js';
import { ST } from '../src/text.js';
import { N, blockWhy, bfsPath, ndesc, nmOf } from '../src/tree.js';
import { heal, hooks, recalc, startRun, step } from '../src/game.js';
import { impCost, impUsed } from '../src/save.js';
import { keepValid } from '../src/talent.js';
hooks.showOv = () => {};
const D = N.filter(n => n.hk), at = (hk, hr, hb = 0) => D.find(n => n.hk === hk && n.hr === hr && (n.hb || 0) === hb).id;
const go = (h, ids, o = {}) => { S.hero = h; S.meta = {}; S.tal = { [h]: ids }; S.imp = {}; S.rsock = {}; S.mast = {}; G = null; startRun(1); G.silent = true; G.still = true; recalc(); Object.assign(G, o); };
const run = (sec, f) => { for (let i = 0; i < sec * 60 && !G.dead; i++) { G.lt = Math.min(G.lt, 20); if (f) f(); step(1 / 60); } };
beforeEach(() => { S.hero = 'ash'; S.hxp = { ash: 1490, twin: 1490, blood: 1490 }; S.abyss = {}; });
describe('本命星域', () => {
  it('每位英雄 16 個節點，都有說明；名字不跟其他節點重複', () => {
    expect(D.length).toBe(16); const other = new Set(N.filter(n => !n.hk).map(n => n.n));
    for (const h in DOMAIN) { const nm = D.map(n => nmOf(n, h)); expect(new Set(nm).size).toBe(16); for (const x of nm) expect(other.has(x), x).toBe(false); for (const n of D) for (const s of ndesc(n, h)) expect(s).toMatch(/[一-龥]/); }
    for (const h in DOMAIN) for (const r of DOMAIN[h]) for (const e of [r.a, ...r.b, r.c, r.f]) for (const [k] of e[1]) expect(ST[k], k).toBeTruthy();
  });
  it('等級開放、承二選一、宿命三選一，Lv 60 全部走完 14 點', () => {
    S.hxp.ash = 0; expect(blockWhy(new Set([0]), at('a', 0))).toMatch('Lv 5'); S.hxp.ash = 1490;
    const s = new Set([0, at('a', 0), at('b', 0)]); S.hxp.ash = 300; expect(blockWhy(s, at('b', 0, 1))).toMatch('已選'); expect(blockWhy(s, at('b', 1, 1))).toBe(null);
    expect(blockWhy(new Set([0, at('f', 0)]), at('f', 1))).toMatch('已選'); S.hxp.ash = 1490; expect(bfsPath(new Set([0]), at('f', 2)).length).toBe(4);
    S.abyss.ash = 25; expect(keepValid(D.map(n => n.id)).length).toBe(14);
  });
  it('30 級後：Lv 40、50、60 可以兼承；印記沒有星數上限，後面越來越貴', () => {
    const s = new Set([0, at('a', 0), at('b', 0)]); S.hxp.ash = 300; expect(blockWhy(s, at('b', 0, 1))).toMatch('Lv 40'); S.hxp.ash = 600; expect(blockWhy(s, at('b', 0, 1))).toBe(null);
    const t = new Set([0, at('b', 0), at('b', 0, 1), at('b', 1)]); expect(blockWhy(t, at('b', 1, 1))).toMatch('Lv 50'); S.hxp.ash = 1490; expect(blockWhy(t, at('b', 1, 1))).toBe(null);
    expect([1, 3, 4, 6, 7].map(impCost)).toEqual([1, 1, 2, 2, 3]); S.imp.ash = { [at('f', 0)]: 4 }; expect(impUsed('ash')).toBe(5);
    go('ash', [at('a', 0), at('b', 0), at('c', 0), at('f', 0)]); const a = P.x_dmg; S.imp.ash = { [at('f', 0)]: 5 }; recalc(); expect(P.x_dmg / a).toBeCloseTo(1.03 ** 5);
  });
  it('餘燼祭司：滿爐、餘溫、長明、傳火', () => {
    go('ash', [at('a', 0), at('b', 0), at('a', 2)], { emb: 11, ekill: 99 }); G.emb = 11; G.E = []; run(3); expect(P.emb_cap).toBe(2);
    G.emb = 11; G.burn = 0; run(20, () => { G.ekill = 99; G.hp = G.mhp; }); expect(G.t).toBeGreaterThan(5);
    G.burn = 0.01; step(1 / 60); expect(G.emb).toBe(3); expect(G.burn).toBe(0);
    go('ash', D.filter(n => n.hr === 2 && !n.hb).map(n => n.id)); step(1 / 60); expect(G.burn).toBe(1); expect(G.hm).toBeCloseTo(2); expect(G.emb).toBe(3);
    go('ash', D.filter(n => n.hr === 0 && !n.hb).map(n => n.id), { emb: 5 }); step(1 / 60); expect(G.slots[0].ob.length).toBeGreaterThanOrEqual(7);
  });
  it('日蝕雙生：輪替、永晝、永夜', () => {
    go('twin', [at('a', 0), at('b', 0)]); step(1 / 60); expect(G.sunOn).toBe(1); expect(G.hm).toBeCloseTo(2.8); const p = P.proj; run(10.1, () => { G.hp = G.mhp; }); expect(G.moonOn).toBe(1); expect(G.sunOn).toBe(0); expect(P.proj).toBe(p - 1);
    go('twin', D.filter(n => n.hr === 0 && !n.hb).map(n => n.id)); run(11, () => { G.hp = G.mhp; }); expect(G.sunOn).toBe(1); expect(G.moonOn).toBe(0);
    go('twin', D.filter(n => n.hr === 1 && !n.hb).map(n => n.id)); step(1 / 60); expect(G.sunOn).toBe(0); expect(G.moonOn).toBe(1);
  });
  it('血誓者：護盾、誓軀、絕境、不死之誓、血海', () => {
    go('blood', [at('a', 2), at('b', 2, 1), at('c', 2)]); G.hp = G.mhp; heal(G.mhp); expect(G.sh).toBeCloseTo(G.mhp * 0.2); const m = G.mhp; G.bst = 100; step(1 / 60); expect(G.mhp / m).toBeGreaterThan(1.15); const m2 = G.mhp; recalc(); expect(G.mhp).toBeCloseTo(m2);
    go('blood', D.filter(n => n.hr === 1 && n.hk !== 'f' && !n.hb).map(n => n.id)); G.hp = G.mhp * 0.2; step(1 / 60); expect(G.inv).toBeGreaterThan(G.t);
    go('blood', D.filter(n => n.hr === 2 && !n.hb).map(n => n.id)); G.bst = 80; G.hp = -1e9; step(1 / 60); expect(G.dead).toBe(false); expect(G.bst).toBe(0); G.bst = 80; G.hp = -1e9; step(1 / 60); expect(G.dead).toBeTruthy();
    go('blood', D.filter(n => n.hr === 0 && !n.hb).map(n => n.id)); G.bst = 500; step(1 / 60); expect(G.bst).toBeGreaterThan(400);
  });
});

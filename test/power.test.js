import { HOLE, SUK, holeOk } from '../src/skills.js';
import { describe, expect, it } from 'vitest';
import { power } from './power.js';
import { eff, startRun, recalc } from '../src/game.js';
import { N } from '../src/tree.js';
// D3b 驗收：天賦樹要有份量。同樣 60 級、同樣的技能，只換路線，比「打木樁傷害 × 有效生命」
// 推薦路線至少是隨便點的 1.5 倍、不點天賦的 3 倍（隨便點取 24 條的幾何平均）
describe('天賦樹強度', () => {
  for (const [nm, o] of [['Lv 60 測試帳號', {}], ['新帳號 40 級', { meta: {}, full: false, lv: 40 }]]) it(nm, () => {
    for (const h of ['ash', 'twin', 'blood']) {
      const rec = power(h, 'rec', o).p, none = power(h, 'none', o).p;
      const rand = Math.exp(Array(24).fill(0).reduce((a) => a + Math.log(power(h, 'rand', o).p), 0) / 24);
      expect(rec / rand, h + ' 推薦 / 隨便點').toBeGreaterThan(1.5);
      expect(rec / none, h + ' 推薦 / 不點').toBeGreaterThan(3);
    }
  }, 120000);
  it('輔星孔：輔助效果 60%，數量類取整數', () => {
    S.hero = 'twin'; S.meta = {}; S.mc = {}; S.imp = {}; G = null; startRun(0); G.silent = true;
    const res = N.find(n => n.t === 'res' && n.s === 1); S.tal = {}; G.alloc.add(res.id); S.rsock = { twin: { [res.id]: 'split' } }; S.unl = ['split']; recalc();
    const e = eff(G.slots[0]);
    expect(e.proj).toBe(1); expect(e.more).toBeCloseTo(1 - 0.25 * 0.6);
    G = null;
  });
  it('輔星孔只收對應分類，每孔至少 8 種；不合的不生效', () => {
    for (let s = 0; s < 8; s++) expect(SUK.filter(u => holeOk(s, u)).length, s).toBeGreaterThanOrEqual(8);
    expect(SUK.filter(u => !HOLE.some((_, s) => holeOk(s, u)))).toEqual([]);
    S.hero = 'twin'; G = null; startRun(0); const res = N.find(n => n.t === 'res' && n.s === 0); G.alloc.add(res.id); S.unl = ['split', 'amp'];
    S.rsock = { twin: { [res.id]: 'split' } }; recalc(); expect(G.rs).toEqual([]); S.rsock.twin[res.id] = 'amp'; recalc(); expect(G.rs).toEqual(['amp']); G = null;
  });
  it('英雄印記：一般點 2 星效果 ×3，本命節點每星 +25%', () => {
    S.hero = 'ash'; S.meta = {}; S.hxp = { ash: 1800 }; S.imp = {}; S.rsock = {}; G = null; startRun(0); G.silent = true;
    const sm = N.find(n => n.t === 'small' && n.od === 0); G.alloc.add(sm.id); recalc(); const base = P.lum0;
    S.imp.ash = { [sm.id]: 2 }; recalc(); expect(P.lum0 - base).toBeCloseTo(2, 5); // 原本 1 點，2 星變成 3 點
    const hn = N.find(n => n.hk === 'a' && n.hr === 0); G.alloc.add(hn.id); recalc(); expect(P.emb_need).toBe(8);
    S.imp.ash[hn.id] = 3; recalc(); expect(P.emb_need).toBe(14);
    G = null;
  });
});

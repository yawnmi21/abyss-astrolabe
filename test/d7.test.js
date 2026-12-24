// 第二批：29 個主技能、123 個輔助與它們的新效果
import { describe, it, expect } from 'vitest';
import { SK, SKK, SU, SUK } from '../src/skills.js';
import { cdOf, hit, hooks, kill, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { N } from '../src/tree.js';
import { ST } from '../src/text.js';
hooks.showOv = () => {};
function setup(ids, sups = [], L = 5) {
  S.hero = 'blood'; S.meta = {}; S.routes = {}; G = null; startRun(0); G.silent = G.defer = true; G.still = true; G.L = L;
  G.slots = ids.map(id => Object.assign(newSlot(id), { lv: 5, sup: sups })); recalc();
}
function run(ids, sups = [], sec = 20, L = 5) {
  setup(ids, sups, L);
  for (let i = 0; i < sec * 60; i++) { G.lt = 0; G.hp = G.mhp; step(1 / 60); }
  return G.kills;
}
// 同一個敵人、關掉暴擊，量一次擊中的傷害
function dmg(sup, prep) {
  setup(['slash'], sup ? [sup] : []); G.E = []; const e = spawn('boss'); e.x = 50; e.y = 0; e.hp = e.mhp = 1e9; e.dr = 0;
  if (prep) prep(e); P.crit = -100; return hit(e, 10, G.slots[0], G.slots[0].ef);
}
describe('第二批技能', () => {
  it('每個輔助都插得上至少一個主技能，而且有說明', () => {
    for (const id of SUK) {
      const u = SU[id]; expect(u.d, id).toBeTruthy();
      if (u.tags) expect(SKK.some(k => u.tags.some(t => SK[k].tags.includes(t))), id).toBe(true);
    }
  });
  it('每個新輔助插在合適的技能上都能正常跑', () => {
    // 搭環斬一起跑，確定會殺怪；輔助兩個技能都插，插不上的會自動略過
    const host = u => !u.tags ? 'nova' : SKK.find(k => !SK[k].ab && k !== 'mirror' && u.tags.some(t => SK[k].tags.includes(t)));
    for (const id of SUK.filter(k => SU[k].k)) expect(run(['slash', host(SU[id])], [id], 15, 1), id).toBeGreaterThan(0);
  });
  it('對狀態敵人的加成：冰火交融只在冰緩時更多傷害', () => {
    const a = dmg('cfire'), b = dmg('cfire', e => { e.ch = 5; });
    // 環斬是物理，冰火交融只插火焰技能，插不上就沒效果
    expect(b).toBe(a);
    setup(['fireball'], ['cfire']); G.E = []; const e = spawn('boss'); e.hp = e.mhp = 1e9; e.dr = 0; P.crit = -100;
    const x = hit(e, 10, G.slots[0], G.slots[0].ef); e.ch = 5; const y = hit(e, 10, G.slots[0], G.slots[0].ef);
    expect(y / x).toBeCloseTo(1.5, 1);
  });
  it('孤高只插一個輔助時才翻倍', () => {
    const one = dmg('lone'), none = dmg(null);
    expect(one / none).toBeCloseTo(2, 1);
    setup(['slash'], ['lone', 'amp']); expect(G.slots[0].ef.more).toBeCloseTo(1.2, 2);
  });
  it('瘟疫：中毒的敵人死亡時毒會擴散', () => {
    setup(['slash'], ['plague']); G.E = [];
    const a = spawn('melee'), b = spawn('melee'); a.x = 50; a.y = 0; b.x = 60; b.y = 0;
    const ef = G.slots[0].ef; a.psT = G.t + 3; a.psN = 4; a.psd = 5; a.psE = ef; a.hp = 0; kill(a, null);
    expect(b.psT).toBeGreaterThan(G.t); expect(b.psN).toBe(4);
  });
  it('共振不會無限連鎖', () => {
    expect(run(['slash', 'nova', 'fireball'], ['sync', 'tlink'], 10)).toBeGreaterThan(0);
    expect(G.kq.length).toBeLessThanOrEqual(4);
  });
  it('護衛降低受到的傷害，玻璃大砲增加', () => {
    setup(['slash'], ['guard']); expect(G.sdr).toBe(6);
    setup(['nova'], []); const v = G.vul; setup(['nova'], ['glass']); expect(G.vul - v).toBe(30);
  });
  it('精進讓技能等級 +2', () => {
    setup(['slash']); const a = G.slots[0].lvm; setup(['slash'], ['hone']);
    expect(G.slots[0].lvm / a).toBeCloseTo(1.21, 2);
  });
  it('天賦樹上每個技能標籤都至少有 8 個加成節點，而且都有說明文字', () => {
    for (const t of new Set(SKK.flatMap(k => SK[k].tags))) {
      const keys = ['dmg_' + t, 'tlv_' + t, 'tsk_' + t];
      expect(N.filter(x => (x.st || []).some(s => keys.includes(s[0]))).length, t).toBeGreaterThanOrEqual(8);
      expect(ST['dmg_' + t], t).toBeTruthy();
    }
  });
  it('每個扇區都有一個形態基石', () => {
    expect(N.filter(x => x.fd).length).toBe(8);
  });
  it('形態基石：刃環固定冷卻、咒王只讓第一個詛咒施放、純元素看屬性', () => {
    setup(['slash']); P.ksf_ring = 1; expect(cdOf(G.slots[0])).toBeLessThan(0.61);
    setup(['weak', 'rot']); P.ksf_curse = 1;
    for (let i = 0; i < 60 * 8; i++) { G.lt = 0; G.hp = G.mhp; step(1 / 60); }
    expect(G.slots[0].nc || 0).toBeGreaterThan(0); expect(G.slots[1].nc || 0).toBe(0);
    setup(['slash', 'whirl']); expect(G.mono).toBe(true);
    setup(['slash', 'fireball']); expect(G.mono).toBe(false);
  });
});

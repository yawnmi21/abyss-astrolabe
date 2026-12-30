// 成就、圖鑑、英雄任務
import { beforeEach, describe, expect, it } from 'vitest';
import { endRun, hooks, newSlot, recalc, startRun, step } from '../src/game.js';
import { FEATS, QDUST, QUEST, claimFeats, qDone, seen, stage, stageN } from '../src/feats.js';
import { HE } from '../src/skills.js';
import { STORY, STORY_ORDER } from '../src/story.js';
import { showOv } from '../src/ui/run.js';
beforeEach(() => { S.hero = 'lamp'; S.hown = ['lamp']; S.hxp = {}; S.tal = {}; S.imp = {}; S.mc = {}; S.abyss = {}; S.unl = []; S.ct = {}; S.cx = {}; S.hq = {}; S.fg = []; S.sq = []; S.story = []; S.dust = 0; S.autoP = true; G = null; LAST = null; hooks.showOv = () => {}; });
const run = f => { startRun(1); G.silent = true; if (f) f(G); endRun(); };
describe('成就', () => {
  it('編號不重複、階數與獎勵對得上', () => { const l = FEATS.map(f => f[0]); expect(new Set(l).size).toBe(l.length); for (const f of FEATS) { expect(f[4].length).toBe(f[5].length); expect([...f[4]].sort((a, b) => a - b)).toEqual(f[4]); } });
  it('達到才給，只給一次，結算頁看得到', () => {
    run(g => { g.kills = 999; }); expect(S.fg).toEqual([]); const d = S.dust;
    run(g => { g.kills = 1; }); expect(S.fg).toEqual(['kill0']); expect(S.dust - d).toBe(10); showOv('res'); expect(document.getElementById('ov').textContent).toContain('成就清潮 1・星塵 +10');
    run(); expect(S.fg.length).toBe(1);
  });
  it('沒有終點的成就照間隔往後推', () => {
    const f = FEATS.find(x => x[0] === 'ab'); expect([0, 2, 3, 5].map(i => stage(f, i))).toEqual([[20, 20], [40, 80], [50, 80], [70, 80]]);
    S.abyss = { lamp: 63 }; const d = S.dust; claimFeats(); expect(stageN(f)).toBe(5); expect(S.dust - d).toBe(20 + 40 + 80 * 3); claimFeats(); expect(S.dust - d).toBe(300);
  });
  it('首領、進化、七顆共鳴記進圖鑑', () => {
    run(g => { g.bks = { 2: 1 }; g.ev = ['homing']; g.slots = ['fireball', 'orb', 'rain'].map(newSlot); g.slots[0].sup = ['fireup', 'elem']; g.slots[1].sup = ['fireup', 'elem']; });
    expect(seen('boss')).toEqual([2]); expect(seen('evo')).toEqual(['homing']); expect(seen('reso')).toContain('fire'); showOv('dex'); const t = document.getElementById('ov').textContent; expect(t).toContain('天狼箭'); expect(t).toContain('？？？'); expect(t).not.toContain('鐵鯨');
  });
  it('打倒首領會計數', () => { startRun(1); G.silent = true; G.god = 1; for (let i = 0; i < 60 * 150 && !G.bks[1]; i++) { step(1 / 60); for (const e of G.E) if (e.k === 2 && e.hp > 1) e.hp = 1; } expect(G.bks[1]).toBeGreaterThan(0); });
});
describe('英雄任務', () => {
  it('六位英雄各 4 項，都有對應的星誌', () => { for (const h of Object.keys(HE)) { expect(QUEST[h].length).toBe(4); expect(STORY['q_' + h]).toBeTruthy(); expect(STORY_ORDER).toContain('q_' + h); } });
  it('全部完成才開放星誌；以前通關過的也算；沒帶回的英雄不發', () => {
    S.hq = { lamp: { evo: 1, mreso: 3, b2: 9 }, ash: { evo: 1 } }; claimFeats(); expect(qDone('lamp')).toBe(2); expect(S.sq).toEqual([]); expect(S.fg.some(x => x.startsWith('q_ash'))).toBe(false);
    S.hq.lamp.b2 = 10; S.mc = { lamp: [0, 0, 0, 0, 0, -1] }; const d = S.dust; claimFeats(); expect(qDone('lamp')).toBe(4); expect(S.sq).toEqual(['q_lamp']); expect(S.dust - d).toBe(QDUST * 2);
  });
  it('四項做完才有後段任務，才發獎勵', () => {
    S.abyss = { lamp: 30 }; S.hq = { lamp: { evo: 1, mreso: 3, b2: 9, ft: [0, 1, 2] } }; S.mc = { lamp: [0, 0, 0, 0, 0, 5] }; claimFeats(); expect(S.fg.filter(x => x.startsWith('q_lampd'))).toEqual([]);
    S.hq.lamp.b2 = 10; claimFeats(); expect(S.fg.filter(x => x.startsWith('q_lampd')).length).toBe(3);
  });
  it('血誓者沒走血海也疊得到 100 層，滿層會引爆血爆', () => {
    S.hero = 'blood'; S.hown = ['blood']; S.hxp = { blood: 900 }; startRun(4); G.silent = true; G.god = 1; let boom = 0, a = 0;
    for (let i = 0; i < 60 * 200; i++) { P.awk = i > 6000 ? 1 : 0; step(1 / 60); const b = G.E.find(e => e.lb); if (b) b.hp = Math.min(b.hp, 1); if ((G.awT || 0) < a) boom++; a = G.awT || 0; }
    expect(P.f_sea).toBeFalsy(); endRun(); expect(S.hq.blood.mbst).toBe(100); expect(boom).toBeGreaterThan(0);
  });
  it('每位英雄的單局紀錄真的會動', () => {
    for (const [h, k, p] of [['ash', 'mburn'], ['blood', 'mbst'], ['twin', 'mph'], ['sleep', 'mmare'], ['walk', 'mmark']]) { S.hero = h; S.hown = [h]; S.hxp = { [h]: 900 }; startRun(1); G.silent = true; G.god = 1; recalc(); for (let i = 0; i < 60 * 150; i++) step(1 / 60); endRun(); expect(S.hq[h][k], h).toBeGreaterThan(0); }
  });
});

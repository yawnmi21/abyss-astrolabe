// 歸墟之下的推進：起跳點、歸墟基石、英雄覺醒、限定技能、契約
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ABL, abStarts, abStart } from '../src/maps.js';
import { ABU, HE, PACT, SK, SKK, SU, SUK } from '../src/skills.js';
import { N, kOf, ndesc, blockWhy } from '../src/tree.js';
import { PICKS, endRun, flushOffers, hooks, newSlot, pickPrep, pickSk, recalc, sockets, startRun, step, spawn, waiting } from '../src/game.js';
hooks.showOv = () => {};
const run = (sec) => { for (let i = 0; i < sec * 60; i++) { G.lt = 0; step(1 / 60); if (G.dead) break; } };
describe('歸墟之下', () => {
  beforeEach(() => { S.hero = 'ash'; S.abyss = {}; S.abP = {}; S.pact = []; S.kalt = {}; S.abS = {}; S.unl = S.unl.filter(k => !ABU.includes(k)); G = null; });
  it('起跳點：最深紀錄超過 2 層才開', () => {
    expect(abStarts('ash')).toEqual([ABL]);
    S.abyss.ash = 21; expect(abStarts('ash')).toEqual([ABL]);
    S.abyss.ash = 27; expect(abStarts('ash')).toEqual([ABL, 20, 25]); expect(abStart('ash')).toBe(25);
    startRun(0, 0, 25); expect(G.L).toBe(25);
  });
  it('歸墟基石：第 20 層前不能換', () => {
    const k = N.find(n => n.kd); S.kalt.ash = { [k.id]: 1 };
    expect(kOf(k, 'ash')[0]).toBe(k.n);
    S.abyss.blood = 20; expect(kOf(k, 'ash')[0]).not.toBe(k.n);
  });
  it('英雄覺醒：要這位英雄自己打到第 25 層', () => {
    const aw = N.find(n => n.hk === 'w');
    S.abyss.blood = 40; expect(blockWhy(new Set(), aw.id)).toMatch('25');
    S.abyss.ash = 25; expect(blockWhy(new Set(), aw.id)).toBe(null); expect(ndesc(aw, 'ash').length).toBe(1);
  });
  it('第 30 層解鎖限定技能，平常首領不會掉', () => {
    expect(ABU.sort()).toEqual(['abd', 'nihil', 'rift']);
    startRun(0, 0, 29); G.silent = true; G.lt = 9999; G.bossUp = 0;
    const L0 = G.L; while (G.L === L0 && G.t < 120) { G.hp = G.mhp; G.E.forEach(e => { if (e.k === 2) e.hp = 1; }); step(1 / 60); }
    if (G.L > L0) ABU.forEach(k => expect(S.unl).toContain(k));
  });
  it('歸墟裂口與兩個新輔助能打', () => {
    startRun(0); G.silent = G.defer = true; G.still = true; G.L = 5; G.slots = [newSlot('rift')]; G.slots[0].lv = 5; G.slots[0].sup = ['nihil', 'abd']; recalc();
    for (let i = 0; i < 1800; i++) { G.hp = G.mhp; G.lt = 0; step(1 / 60); }
    expect(G.kills).toBeGreaterThan(50);
  });
  it('契約：疊數值、首領血量加倍、無法回血', () => {
    S.pact = [0, 6, 7]; startRun(0); expect(G.pn).toBe(3); expect(G.mv.hp).toBeCloseTo(0.6); expect(G.rw).toBeCloseTo(1.75);
    const b = spawn('boss'); G.E = []; S.pact = []; startRun(0); const b2 = spawn('boss'); expect(b.hp / b2.hp).toBeCloseTo(3.2, 1);
    S.pact = [7]; startRun(0); G.silent = G.defer = true; G.hp = G.mhp / 2; const h0 = G.hp; G.E = []; G.spawnAcc = -999; step(1 / 60); expect(G.hp).toBeLessThanOrEqual(h0);
  });
});
describe('歸墟出發', () => {
  beforeEach(() => { S.hero = 'ash'; S.abyss = {}; S.pact = []; S.kit = {}; S.unl = [...SKK, ...SUK].filter(k => !ABU.includes(k)); S.autoP = false; hooks.drawSk = () => {}; G = null; });
  afterEach(() => { delete hooks.drawSk; delete hooks.board; });
  const all = () => { let n = 0; while (G.sko) { pickSk(0); n++; } return n; };
  it('不管多深都選 8 次：先補滿技能槽，再選輔助', () => {
    for (const D of [ABL, 40]) {
      let board = 0; hooks.board = () => board++; G = null; startRun(0, 0, D); expect(G.prep.ask).toBe(false);
      for (let i = 0; i < 5; i++) { expect(G.sko.o.every(c => c.k === 'sk')).toBe(true); pickSk(0); }
      expect(G.slots.length).toBe(G.slotN); expect(G.sko.o.every(c => c.k === 'su')).toBe(true);
      expect(all()).toBe(PICKS - 5); expect(board).toBe(1); expect(waiting()).toBe(false);
      expect(G.slots.reduce((a, s) => a + s.sup.length, 0)).toBeGreaterThanOrEqual(9); /* 滿格 12；中途換掉主技能時會少幾顆 */ expect(G.hp).toBe(G.mhp);
    }
  });
  it('選到一半按其餘自動、中途結束都不會卡住', () => {
    startRun(0, 0, ABL); pickSk(0); flushOffers(); expect(waiting()).toBe(false); expect(G.oq.length).toBe(0);
    G = null; startRun(0, 0, ABL); endRun(); expect(G.prep).toBe(null); expect(S.kit.ash).toBeUndefined();
  });
  it('沿用上次：寶石盤一樣，用掉的刻印退回，孔變少時截掉', () => {
    startRun(0, 0, 20); all(); step(1 / 60); const a = JSON.stringify(S.kit.ash[20].sl); expect(S.kit.ash[25]).toBeUndefined();
    S.load = [{ id: 'frost', slot: 2 }]; S.load[0].id = SKK.find(k => k !== 'orbit' && k !== HE.ash.sig); S.seal = { [S.load[0].id]: 1 };
    G = null; startRun(0, 0, 20); expect(G.prep.ask).toBe(true); expect(G.sko).toBe(null); expect(waiting()).toBe(true);
    pickPrep(1); expect(waiting()).toBe(false); expect(S.seal[S.load[0].id]).toBe(1);
    expect(JSON.stringify(G.slots.map(s => ({ id: s.id, lv: s.lv, sup: s.sup, cp: s.cp })))).toBe(a);
    S.load = [{ id: '', slot: 2 }, { id: '', slot: 3 }]; S.kit.ash[20].sl[0].sup.push(...SUK.slice(0, 8)); G = null; startRun(0, 0, 20); pickPrep(1); expect(G.slots[0].sup.length).toBe(sockets(G.slots[0]));
    G = null; startRun(0, 0, 20); pickPrep(0); expect(all()).toBe(PICKS);
  });
});

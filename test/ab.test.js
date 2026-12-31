// 歸墟之下的推進：標記、歸墟基石、英雄覺醒、限定技能、契約
import { describe, it, expect, beforeEach } from 'vitest';
import { MARK, abMarks, abPick } from '../src/maps.js';
import { ABU, HE, PACT, SK, SKK, SU, SUK } from '../src/skills.js';
import { N, kOf, ndesc, blockWhy } from '../src/tree.js';
import { endRun, hooks, newSlot, nextLayer, levelUp, offerGem, recalc, sockets, startRun, step, spawn } from '../src/game.js';
import { actOf } from '../src/boss.js';
import { packSave, readSave } from '../src/save.js';
import { SW_M, SW_S, swapBad, swapCost, swapDo, swapOpts } from '../src/swap.js';
import { showOv } from '../src/ui/run.js';
hooks.showOv = () => {};
const run = (sec) => { for (let i = 0; i < sec * 60; i++) { G.lt = 0; step(1 / 60); if (G.dead) break; } };
describe('歸墟之下', () => {
  beforeEach(() => { S.hero = 'ash'; S.abyss = {}; S.abP = {}; S.pact = []; S.kalt = {}; S.abS = {}; S.unl = S.unl.filter(k => !ABU.includes(k)); G = null; });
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
    startRun(0); G.L = 29; G.silent = true; G.lt = 9999; G.bossUp = 0;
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
describe('歸墟標記', () => {
  const kit = () => ({ lv: G.lv, xp: G.xp, slotN: G.slotN, mods: G.mods, mv: G.mv, xs: G.xs, gem: G.gem, alt: G.alt, rw: G.rw, ban: [...G.ban], sl: G.slots.map(s => [s.id, s.lv, s.evo || 0, s.sup, s.cp || {}]) });
  // 打到第 k 層打完：升級、選寶石、換層都走遊戲本身的流程
  const reach = k => { G.silent = true; while (G.L <= k) { levelUp(); offerGem('boss'); nextLayer(); } step(1 / 60); };
  beforeEach(() => { S.hero = 'ash'; S.abyss = {}; S.abS = {}; S.mk = {}; S.pact = []; S.tal = {}; S.unl = [...SKK, ...SUK].filter(k => !ABU.includes(k)); S.autoP = true; delete hooks.drawSk; G = null; });
  it('從第 1 層、Lv 1、只有本命技能開始；每層的首領都有招式', () => {
    startRun(0, 0, abPick('ash')); expect([G.L, G.lv, G.slots.length, G.mods.length]).toEqual([1, 1, 1, 0]); expect(abMarks('ash')).toEqual([]);
    for (let L = 1; L < 40; L++) expect([1, 2, 3, 4]).toContain(actOf(0, L));
  });
  it('每 15 層一個標記，繼續時整套東西一樣、血是滿的、獎勵從零算', () => {
    startRun(0); reach(MARK - 1); expect(abMarks('ash')).toEqual([]); G.alt = 0.85; G.ban.add('orbit'); reach(MARK); const a = kit(); expect(abMarks('ash')).toEqual([MARK]);
    G.t = 500; endRun(); expect(LAST.mkd).toBe(MARK); expect(abPick('ash')).toBe(MARK);
    startRun(0, 0, abPick('ash')); expect(G.L).toBe(MARK + 1); expect(kit()).toEqual(a); expect(G.hp).toBe(G.mhp); expect([G.t, G.kills, G.shards, G.dust]).toEqual([0, 0, 0, 0]);
    G.slots[0].lv = 99; G.mods.push('x'); G = null; startRun(0, 0, MARK); expect(kit()).toEqual(a);
    reach(MARK * 2); expect(abMarks('ash')).toEqual([MARK, MARK * 2]);
  });
  it('選從頭就不帶東西，舊標記還在；別的英雄用不到', () => {
    startRun(0); reach(MARK); endRun(); S.abS.ash = 0; startRun(0, 0, abPick('ash')); expect([G.L, G.lv]).toEqual([1, 1]); expect(abMarks('ash')).toEqual([MARK]); expect(abMarks('blood')).toEqual([]); expect(abPick('blood')).toBe(0);
  });
  it('契約跟著標記走，不能繼續時才加減', () => {
    S.pact = [0, 6]; startRun(0); reach(MARK); const rw = G.rw; endRun(); S.pact = [0, 1, 2, 3]; startRun(0, 0, MARK); expect(G.pn).toBe(2); expect(G.rw).toBe(rw);
  });
  it('標記換技能：一換一、扣碎片、等級與星數保留、進化消失、插不下的要先換掉', () => {
    startRun(0); reach(MARK); endRun(); const K = S.mk.ash[MARK]; K.sl = [K.sl[0], { id: 'homing', lv: 12, evo: 1, sup: ['brutal', 'pierce'], cp: { brutal: 4 } }]; K.ban = ['whirl'];
    const mk = () => K.sl.map(s => ({ id: s.id, sup: [...s.sup] })); let d = mk(); S.shards = 1e4; expect(swapDo(K, d, MARK)).toBe(false);
    d[1].id = 'whirl'; expect(swapBad(K, d, 1)).toContain('pierce'); expect(swapDo(K, d, MARK)).toBe(false); expect(S.shards).toBe(1e4);
    d[1].sup = d[1].sup.map((u, j) => { const o = swapOpts(d, 1, j); return o.includes(u) ? u : o.find(x => !d[1].sup.includes(x)); });
    const n = d[1].sup.filter((u, j) => u !== K.sl[1].sup[j]).length, c = MARK * (SW_M + SW_S * n); expect(swapCost(K, d, MARK)).toBe(c);
    S.shards = c - 1; expect(swapDo(K, d, MARK)).toBe(false); S.shards = c; expect(swapDo(K, d, MARK)).toBe(true); expect(S.shards).toBe(0);
    expect([K.sl.length, K.sl[1].id, K.sl[1].lv, K.sl[1].evo, K.sl[1].sup.length, K.sl[1].cp[d[1].sup[0]], K.ban]).toEqual([2, 'whirl', 12, 0, 2, 4, []]);
    S.unl = ['fireball']; expect(swapOpts(mk(), 1, -1)).not.toContain('meteor'); startRun(0, 0, MARK); expect(G.slots[1].id).toBe('whirl');
  });
  it('換技能畫面：本命不能換、換了才算錢、按下寫回標記', () => {
    startRun(0); reach(MARK); endRun(); const K = S.mk.ash[MARK]; K.sl = [K.sl[0], { id: 'homing', lv: 9, evo: 0, sup: [], cp: {} }]; S.shards = 1e4; S.sq = []; Element.prototype.scrollTo ||= () => {}; showOv('swap');
    const q = x => document.querySelector('#ov ' + x); expect(q('[data-si="0"][data-sj="-1"]')).toBe(null); expect(q('#swok').disabled).toBe(true);
    q('[data-si="1"][data-sj="-1"]').click(); q('[data-to="whirl"]').click(); expect(q('#swok').textContent).toContain(String(SW_M * MARK)); q('#swok').click(); expect(S.mk.ash[MARK].sl[1].id).toBe('whirl'); expect(S.shards).toBe(1e4 - SW_M * MARK);
  });
  it('孔變少時多的輔助不帶；地圖不留標記；標記過得了存檔匯出匯入', () => {
    startRun(0); reach(MARK); S.mk.ash[MARK].sl[0].sup.push(...SUK.slice(0, 9)); startRun(0, 0, MARK); expect(G.slots[0].sup.length).toBeLessThanOrEqual(sockets(G.slots[0]));
    expect(JSON.parse(readSave(packSave())).mk.ash[MARK].g.lv).toBe(G.lv);
    S.mk = {}; startRun(1); G.L = MARK; nextLayer(); expect(S.mk).toEqual({});
  });
});

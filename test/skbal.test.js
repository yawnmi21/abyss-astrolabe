// 技能平衡的規則：輔助插不插得上、冷卻懲罰、裂口上限、保底觸發、鏡像
import { beforeEach, describe, expect, it } from 'vitest';
import { eff, hit, hooks, newSlot, recalc, spawn, startRun, step, supSlot } from '../src/game.js';
import { EVO } from '../src/evo.js';
import { SK, SKK, SU, SUK, fits } from '../src/skills.js';
hooks.showOv = () => {};
const setup = (ids, sup = []) => { G = null; startRun(0); G.silent = G.defer = G.still = true; G.slots = ids.map(id => Object.assign(newSlot(id), { lv: 5, sup: [] })); G.slots[0].sup = sup; G.slotN = 6; recalc(); };
const boss = (sec, x = 120) => { const b = spawn('boss'); b.hp = b.mhp = 1e12; b.spd = 0; b.dmg = 0; for (let i = 0; i < sec * 60; i++) { G.lt = 0; G.spawnAcc = -99; G.eliteT = 99; G.E = [b]; b.x = x; b.y = 0; G.hp = G.mhp; step(1 / 60); } return 1e12 - b.hp; };
beforeEach(() => { S.hero = 'lamp'; S.unl = [...SKK, ...SUK]; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'refine', 'hxp', 'mc', 'meta', 'routes']) S[k] = {}; });
describe('技能平衡規則', () => {
  it('靠施放的輔助不給軌道、常駐召喚、觸發技能；每個輔助都還有技能能插', () => {
    for (const u of ['sync', 'tlink', 'twincast', 'hcast', 'lifeburn']) for (const k of ['orb', 'beam', 'skel', 'wolves', 'counter']) expect(fits(u, k), u + k).toBe(false);
    expect(fits('sync', 'nova')).toBe(true); expect(fits('amp', 'orb')).toBe(true);
    for (const u in SU) expect(SKK.some(k => fits(u, k)), u).toBe(true);
    setup(['orb']); expect(supSlot('sync')).toBeUndefined(); expect(supSlot('amp')).toBeTruthy();
  });
  it('軌道插過載：命中間隔變長，不再白拿整份傷害', () => {
    const d = sup => { setup(['voidmoon'], sup); return boss(60); }, r = d(['over']) / d([]);
    expect(r).toBeGreaterThan(1.05); expect(r).toBeLessThan(2);
  });
  it('歸墟裂口同時最多 2 個', () => { setup(['rift']); const sl = G.slots[0]; sl.ef.cd = 0.01; let m = 0; const b = spawn('boss'); b.hp = b.mhp = 1e12; b.dmg = 0; for (let i = 0; i < 600; i++) { G.lt = 0; G.hp = G.mhp; step(1 / 60); m = Math.max(m, G.Tt.length); } expect(m).toBe(2); });
  it('受擊觸發沒受傷也會出手；死亡爆裂、暴擊雷鳴、鏡像、暗月打得到首領', () => {
    for (const id of ['counter', 'frostarmor', 'vengeance']) { setup([id]); expect(boss(15, 70), id).toBeGreaterThan(0); }
    for (const id of ['deathburst', 'critbolt', 'mirror']) { setup([id, 'homing', 'nova']); boss(30); expect(G.ds[id], id).toBeGreaterThan(0); }
    setup(['voidmoon']); expect(boss(15, 45)).toBeGreaterThan(0);
  });
  it('鏡像不複製放置型', () => { setup(['mirror', 'turret']); G.slots[1].cd = 99; boss(10); expect(G.Tt.length).toBe(0); });
  it('插了沒作用的組合不給插；進化要的輔助一定插得進去', () => {
    for (const [u, k] of [['pierce', 'spear'], ['shock', 'turret'], ['chill', 'nova'], ['snipe', 'slash'], ['pulse', 'trail'], ['kcast', 'totem'], ['pain', 'orb'], ['over', 'critbolt']]) expect(fits(u, k), u + k).toBe(false);
    for (const k in EVO) expect(fits(EVO[k].su, k), k).toBe(true);
  });
  it('鏡像分身自己的輔助會套到複製出來的技能', () => {
    const d = sup => { setup(['mirror', 'homing'], sup); boss(20); return G.ds.mirror; }; const a = d([]);
    expect(d(['amp']) / a).toBeGreaterThan(1.1); expect(d(['hone']) / a).toBeGreaterThan(1.1); expect(d(['lone']) / a).toBeGreaterThan(1.7);
  });
  it('鏡像＋衝鋒施放＋星辰衝鋒不會互相觸發到當掉', () => { setup(['mirror', 'dash'], ['dcast']); expect(() => boss(20)).not.toThrow(); });
  it('暴擊施放每 0.1 秒最多一次，不會在一格內無限連鎖', () => {
    setup(['nova'], ['tcrit']); const sl = G.slots[0]; sl.ef.crit = 100; sl.ef.tcrit = 100; for (let j = 0; j < 30; j++) { spawn('n', 60 + j, 0); const e = G.E.at(-1); e.hp = e.mhp = 1e12; e.dmg = 0; }
    for (let i = 0; i < 60; i++) { G.lt = 0; G.hp = G.mhp; step(1 / 60); } expect(sl.nc).toBeGreaterThan(5); expect(sl.nc).toBeLessThan(14);
  });
  it('砲塔類一次放滿，召喚物 +N 真的會多；旋轉光束吃軌道物 +N', () => {
    setup(['ballista'], ['legion']); boss(3); expect(G.Tt.length).toBe(4); setup(['turret']); boss(3); expect(G.Tt.length).toBe(2);
    setup(['beam'], ['orbs']); boss(1); expect(G.slots[0].bm[0].length).toBe(3);
  });
  it('回返：飛到場地邊緣會折返，同一名敵人打得到兩次', () => { const d = sup => { setup(['spear'], sup); return boss(30); }; expect(d(['ret']) / d([])).toBeGreaterThan(1.3); });
  it('生存類：減傷、受傷加成、致命傷復活', () => {
    setup(['homing'], ['guard', 'glass']); expect([G.sdr, G.vul]).toEqual([6, 30]);
    setup(['homing'], ['undying']); G.hp = -1; step(1 / 60); expect(G.dead).toBe(false); expect(G.hp).toBeGreaterThan(G.mhp * 0.4);
  });
  it('多顆疊加：附屬性都算、定時施放次數相加、轉換取加成最高的屬性', () => {
    const ef = (id, sup) => { setup([id], sup); return G.slots[0].ef; };
    expect(ef('homing', ['addfire', 'addcold']).addel.map(x => x[0])).toEqual(['fire', 'cold']);
    expect(ef('nova', ['ttime', 'pulse2']).ttime).toBeCloseTo(1); expect(ef('nova', ['pulse2']).ttime).toBeCloseTo(1.5);
    for (const sup of [['frost', 'scorch'], ['scorch', 'frost']]) { setup(['homing'], sup); P.dmg_cold = 90; P.dmg_fire = 10; expect(eff(G.slots[0]).cvt).toBe('cold'); }
  });
  it('互斥：穩定不配暴擊類；孤高只進空技能，其他輔助優先放別的技能', () => {
    setup(['homing', 'nova'], ['steady']); expect(supSlot('crit').id).toBe('nova'); G.slots[1].sup = ['amp']; expect(supSlot('lone')).toBeUndefined();
    setup(['homing', 'nova'], ['lone']); G.slots[1].sup = ['amp']; G.slots.forEach(s => { s.lv = 20; }); expect(supSlot('cool').id).toBe('nova');
  });
  it('狀態擴散不會被別的技能蓋掉', () => {
    setup(['homing', 'chain'], ['wildfire']); const b = spawn('n', 60, 0), [A, B] = G.slots; b.hp = b.mhp = 1e12; A.ef.ign = B.ef.ign = 100;
    hit(b, 1, A, A.ef); hit(b, 1, B, B.ef); expect(b.igE).toBe(A.ef);
  });
  it('帶近戰技能不會多受傷', () => { setup(['slash', 'orb', 'nova']); expect(G.vul).toBe(0); });
});

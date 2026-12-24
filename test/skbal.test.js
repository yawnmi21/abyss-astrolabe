// 技能平衡的規則：輔助插不插得上、冷卻懲罰、裂口上限、保底觸發、鏡像、近戰代價
import { beforeEach, describe, expect, it } from 'vitest';
import { hooks, newSlot, recalc, spawn, startRun, step, supSlot } from '../src/game.js';
import { MELEE_VUL, SK, SKK, SU, SUK, fits, isMelee } from '../src/skills.js';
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
  it('每帶一個近戰技能受傷加一份', () => { setup(['slash', 'orb', 'homing', 'beam']); expect(G.vul).toBe(MELEE_VUL * 2); expect(SKK.filter(isMelee).every(k => !['proj', 'chain', 'minion'].includes(SK[k].tags[0]))).toBe(true); });
});

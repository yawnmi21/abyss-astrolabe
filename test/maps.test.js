import { describe, expect, it } from 'vitest';
import { sim } from './sim.js';
import { mapClear, spawn, startRun } from '../src/game.js';
import { BASE_SU, MAPN, TIERS, cellReward, mc, tierOpen } from '../src/maps.js';
import { HE, SK, SU } from '../src/skills.js';
const MID = { meta: { dmg: 10, hp: 10, pts: 3, map: 1, aff: 1, xp: 3 }, glyphs: { blaze: 4, hole: 4, gale: 4 } };
describe('地圖與光譜', () => {
  it('首通獎勵表涵蓋所有非本命主技能（隕石留給無盡）與非基本、非傳說輔助，各一次', () => {
    const got = [];
    for (let m = 1; m <= MAPN; m++) for (let t = 0; t < TIERS.length; t++) { const r = cellReward(m, t); if (r.sk || r.su) got.push(r.sk || r.su); }
    const sigs = Object.values(HE).map(h => h.sig);
    const want = [...Object.keys(SK).filter(k => !sigs.includes(k) && k !== 'meteor'), ...Object.keys(SU).filter(k => !BASE_SU.includes(k) && SU[k].r !== 'l')];
    expect(got.sort()).toEqual(want.sort());
  });
  it('光譜 10 的怪物生命是無光的 1.25^10 倍', () => {
    // 同類型的怪比較；光譜 9 起多 30% 生命的護盾
    S.hero = 'ash'; G = null; startRun(1, 0); const n0 = spawn('fast').hp; startRun(1, 10); const n1 = spawn('fast');
    expect((n1.hp + n1.shd) / n0).toBeCloseTo(Math.pow(1.25, 10) * 1.3, 1);
    G = null;
  });
  it('通關超深淵帶開放下一個光譜，並補領較低光譜的首通', () => {
    S.hero = 'twin'; S.mc = {}; S.fc = {}; G = null; startRun(5, 0); G.silent = true; mapClear();
    expect(tierOpen('twin')).toBe(1); expect(LAST.win.nt).toBe(1); expect(LAST.win.got).toEqual([SK.poison.nm]);
    startRun(3, 1); G.silent = true; mapClear();
    expect(mc('twin')[3]).toBe(1); expect(LAST.win.got.length).toBe(2); G = null;
  });
  it('沒有局外升級能通關透光帶（約 5 分鐘）；中度升級能通關前三張地圖', () => {
    const r = sim('ash', 900, { map: 1 });
    expect(r.win).toBe(true); expect(r.t).toBeGreaterThan(240); expect(r.t).toBeLessThan(420);
    for (const m of [2, 3]) expect(sim('blood', 1200, { ...MID, map: m }).win).toBe(true);
  }, 120000);
});

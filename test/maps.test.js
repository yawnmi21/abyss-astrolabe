import { describe, expect, it } from 'vitest';
import { sim } from './sim.js';
import { TH, mapClear, spawn, startRun } from '../src/game.js';
import { BASE_SU, MAPN, MAPS, TIERS, cellOpen, cellReward, mc } from '../src/maps.js';
import { SK, SU } from '../src/skills.js';
import { isSig } from '../src/save.js';
import { showOv } from '../src/ui/run.js';
const MID = { meta: { dmg: 10, hp: 10, xp: 3, tsm: 4, tcl: 4, res: 4 }, glyphs: { blaze: 4, hole: 4, gale: 4 }, cleared: 3, xp: 90 };
describe('地圖與光譜', () => {
  it('首通獎勵表涵蓋所有非本命主技能（隕石留給無盡）與非基本、非傳說輔助，各一次', () => {
    const got = [];
    for (let m = 1; m <= MAPN; m++) for (let t = 0; t < TIERS.length; t++) { const r = cellReward(m, t); if (r.sk || r.su) got.push(r.sk || r.su); }
    const want = [...Object.keys(SK).filter(k => !isSig(k) && k !== 'meteor' && !SK[k].ab && !SK[k].dp), ...Object.keys(SU).filter(k => !BASE_SU.includes(k) && SU[k].r !== 'l' && !SU[k].dp)];
    expect(got.sort()).toEqual(want.sort());
  });
  it('光譜 10 的怪物生命是無光的 TH^10 倍', () => {
    // 同類型的怪比較；光譜 9 起多 35% 生命的護盾
    S.hero = 'ash'; G = null; startRun(1, 0); const n0 = spawn('fast').hp; startRun(1, 10); const n1 = spawn('fast');
    expect((n1.hp + n1.shd) / n0).toBeCloseTo(Math.pow(TH, 10) * 1.35, 1);
    G = null;
  });
  it('每張地圖都從 Lv 1 開始，第一層的怪物是地圖倍率開方', () => {
    S.hero = 'ash'; G = null; startRun(1, 0); const n0 = spawn('fast').hp;
    startRun(3, 0); expect(G.lv).toBe(1); expect(G.slots.length).toBe(1);
    expect(spawn('fast').hp / n0).toBeCloseTo(Math.sqrt(MAPS[3].hk), 1);
    G = null;
  });
  it('一格一格解鎖：地圖與光譜全帳號共用', () => {
    S.mc = {}; S.fc = {}; S.story = []; S.sq = []; G = null;
    const clear = (h, m, t) => { S.hero = h; startRun(m, t); G.silent = true; mapClear(); };
    expect(cellOpen(1, 0)).toBe(true); expect(cellOpen(2, 0)).toBe(false); expect(cellOpen(1, 1)).toBe(false);
    clear('ash', 1, 0);
    expect(LAST.win.open).toEqual(['暮光帶', '透光帶 · Y 幽燼']); expect(S.sq).toEqual(['m1', 't1']);
    expect(cellOpen(2, 0)).toBe(true); expect(cellOpen(1, 1)).toBe(true); expect(mc('twin')[1]).toBe(-1);
    expect(cellOpen(2, 1)).toBe(false); clear('ash', 2, 0); expect(cellOpen(2, 1)).toBe(false);
    clear('ash', 1, 1); expect(cellOpen(2, 1)).toBe(true); expect(cellOpen(1, 2)).toBe(true);
    expect(LAST.win.got).toEqual([SU.split.nm]);
    clear('twin', 3, 0); expect(mc('twin')[3]).toBe(0); expect(LAST.win.got).toEqual([SK.rain.nm]);
    // 新英雄直接打通較高光譜：同一張圖以下都算通過，別張圖不算
    clear('twin', 1, 2); expect(mc('twin').slice(1, 4)).toEqual([2, -1, 0]); expect(mc('ash')[1]).toBe(1); G = null;
  });
  it('沒有局外升級，三位英雄至少兩位能通關透光帶（約 5 分鐘）；中度升級能通關前三張地圖', () => {
    const rs = ['ash', 'twin', 'blood'].map(h => sim(h, 900, { map: 1 })), w = rs.filter(r => r.win);
    expect(w.length).toBeGreaterThanOrEqual(2); for (const r of w) { expect(r.t).toBeGreaterThan(240); expect(r.t).toBeLessThan(420); }
    for (const m of [2, 3]) expect([1, 2, 3].filter(() => sim('blood', 1200, { ...MID, map: m }).win).length, 'M' + m).toBeGreaterThanOrEqual(2);
  }, 120000);
});
it('選關打勾跟著目前英雄：地圖通關過就勾，光譜勾到最高那一級', () => {
  const h = S.hero, c = S.mc, q = S.sq; S.sq = []; S.mc = { lamp: [0, 2, 0, -1, -1, -1], ash: [0, -1, -1, -1, -1, -1] }; S.pick = {}; Element.prototype.scrollTo ||= () => {};
  const n = H => { S.hero = H; showOv('stage'); return ['.mc h3 .ck', '.sr .ck'].map(x => document.querySelectorAll(x).length); };
  expect(n('lamp')).toEqual([2, 3]); expect(n('ash')).toEqual([0, 0]); S.hero = h; S.mc = c; S.sq = q;
});

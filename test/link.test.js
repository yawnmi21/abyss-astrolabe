// 主技能 × 輔助：曾經插了沒作用的搭配
import { describe, expect, it } from 'vitest';
import { SK, SKK, SUK, fits } from '../src/skills.js';
import { hit, hooks, kill, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
hooks.showOv = () => {};
const setup = (id, sup = []) => { S.hero = 'lamp'; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'refine', 'hxp', 'mc', 'meta', 'routes']) S[k] = {}; G = null; startRun(1); G.silent = G.defer = true; G.slots = [Object.assign(newSlot(id), { lv: 5, sup })]; recalc(); G.spawnAcc = -1e9; G.eliteT = 1e9; };
const foe = (x, y, hp = 1e9) => { const e = spawn('n', x, y); Object.assign(e, { ty: 'n', hp, mhp: hp, spd: 0, dr: 0, dmg: 0 }); return e; };
const dps = (id, sup) => { setup(id, sup); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 30 + i % 8 * 18; foe(Math.cos(a) * r, Math.sin(a) * r); } G.ds = {}; for (let i = 0; i < 900; i++) step(1 / 60); return G.ds[id] || 0; };
describe('主技能與輔助的連動', () => {
  it('軌道技能：冷卻縮短轉得更快，冷卻變長要付代價', () => {
    for (const id of SKK.filter(k => SK[k].tags[0] === 'orbit')) { const z = dps(id, []); expect(dps(id, ['cool']) / z, id).toBeGreaterThan(1.08); expect(dps(id, ['over']) / z, id).toBeLessThan(2.5); }
  });
  it('雷霆光環：範圍越大，同時電擊越多名', () => {
    const n = sup => { setup('stormaura', sup); for (let i = 0; i < 12; i++) foe(40 + i * 5, 0); let c = 0; hooks.hitFx = () => c++; for (let i = 0; i < 600; i++) step(1 / 60); hooks.hitFx = null; return c / G.slots[0].nc; };
    expect(n([])).toBeCloseTo(3, 1); expect(n(['giant'])).toBeGreaterThan(3.9);
  });
  it('自帶感電、凍住的技能也能擴散與碎裂', () => {
    setup('spear', ['arcspread']); let a = foe(60, 0), b = foe(90, 0); hit(a, 1, G.slots[0], { ...G.slots[0].ef, shock: 0 }); a.hp = 0; kill(a, null); expect(b.sh).toBeGreaterThan(0);
    setup('frostarmor', ['icecrack']); a = foe(60, 0); for (let i = 0; i < 120; i++) step(1 / 60); expect(a.frE && a.frE.frsh).toBeTruthy();
  });
  it('寒霜護甲本來就會冰緩與凍住，不給同效果的輔助', () => { for (const u of ['chill', 'freeze']) expect(fits(u, 'frostarmor'), u).toBe(false); });
  it('奇數的連鎖也算數：鎖鏈鉤加導電會多鉤', () => {
    const n = sup => { setup('hook', sup); G.slots[0].ef.more = 0; let c = 0; for (let i = 0; i < 3600; i++) { if (i % 60 === 0) { G.E = []; foe(150, 0); foe(-150, 0); } const h = G.hc; step(1 / 60); c += G.hc - h; } return c / G.slots[0].nc; };
    expect(n([])).toBeCloseTo(1, 1); expect(n(['chainup'])).toBeGreaterThan(1.2);
  });
  it('巨大化：範圍加倍', () => { setup('nova', ['giant']); const g = G.slots[0].ef.area; setup('nova'); expect(g - G.slots[0].ef.area).toBe(100); });
});

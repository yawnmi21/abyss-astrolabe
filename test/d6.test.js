// D6：光環、詛咒、觸發技能與輔助
import { describe, it, expect } from 'vitest';
import { SK, SU } from '../src/skills.js';
import { hooks, newSlot, recalc, startRun, step } from '../src/game.js';
hooks.showOv = () => {};
const NEW = ['fireaura', 'frostaura', 'stormaura', 'weak', 'rot', 'mark', 'counter', 'deathburst', 'critbolt', 'frostarmor', 'vengeance', 'combo'];
// 觸發技能要搭一個會自己打怪的技能
function run(ids, sups = [], sec = 30, L = 5) {
  S.hero = 'blood'; S.meta = {}; S.routes = {}; G = null; startRun(0); G.silent = G.defer = true; G.still = true; G.L = L;
  G.slots = ids.map(id => Object.assign(newSlot(id), { lv: 5, sup: sups })); recalc();
  let dmg = 0; for (let i = 0; i < sec * 60; i++) { G.lt = 0; G.hp = G.mhp; step(1 / 60); }
  return G.kills;
}
describe('D6 新技能', () => {
  it('每個新技能都能殺怪', () => {
    for (const id of NEW) { const k = run((SK[id].pas && !['counter', 'frostarmor', 'vengeance'].includes(id)) || id === 'weak' || id === 'mark' ? ['slash', id] : [id]); expect(k, id).toBeGreaterThan(10); }
  });
  it('觸發技能比單帶環斬多殺', () => {
    const base = run(['slash'], [], 30, 6);// 夠深才清不完，比得出差別
    for (const id of ['deathburst', 'critbolt', 'combo']) expect(run(['slash', id], [], 30, 6), id).toBeGreaterThan(base);
  });
  it('新輔助能插上而且不出錯', () => {
    for (const [id, u] of [['fireaura', 'empower'], ['fireaura', 'sanct'], ['rot', 'hex'], ['rot', 'doom'], ['counter', 'retal'], ['counter', 'reson']])
      expect(run([id], [u]), id + '+' + u).toBeGreaterThan(5);
  });
  it('詛咒讓敵人受到更多傷害', () => {
    expect(run(['slash', 'weak'])).toBeGreaterThan(run(['slash']));
  });
});

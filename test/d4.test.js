import { describe, expect, it } from 'vitest';
import { newSlot, recalc, startRun, step } from '../src/game.js';
import { SK, SU } from '../src/skills.js';

const NEWSK = ['boomer', 'spike', 'cloud', 'trail', 'dash', 'totem', 'blackhole', 'beam', 'mirror'];
const NEWSU = ['kcast', 'hcast', 'dcast', 'moving', 'still', 'swift', 'frost', 'scorch', 'melt', 'void', 'frenzy', 'feast', 'ward', 'forkp', 'ret', 'spiral', 'home', 'grav', 'linger', 'pulse', 'giant', 'quick', 'stack', 'cull', 'thunder'];
// 跑 sec 秒，回傳擊殺數；slots：[[技能, [輔助...]], ...]
function run(slots, sec = 40) {
  S.hero = 'ash'; S.meta = {}; S.mc = {}; S.imp = {}; S.rsock = {}; S.routes = {}; G = null; startRun(0); G.silent = G.defer = true; G.god = true;
  G.slots = slots.map(([id, sup]) => Object.assign(newSlot(id), { sup }));
  G.slotN = G.slots.length; recalc();
  for (let i = 0; i < sec * 30; i++) step(1 / 30);
  const k = G.kills; G = null; return k;
}
describe('D4 新技能與輔助', () => {
  it('資料齊全', () => {
    for (const id of NEWSK) expect(SK[id], id).toBeTruthy();
    for (const id of NEWSU) expect(SU[id], id).toBeTruthy();
  });
  it('每個新技能都能打死怪', () => {
    for (const id of NEWSK) expect(run(id === 'mirror' ? [['mirror', []], ['nova', []]] : [[id, []]]), id).toBeGreaterThan(5);
  }, 120000);
  it('每個新輔助插上相符的技能都能正常運作', () => {
    const host = u => { const t = SU[u].tags; if (!t) return 'shot'; return { proj: 'shot', area: 'meteor', ring: 'slash', phys: 'slash', cold: 'nova', fire: 'rain', minion: 'totem', orbit: 'orb' }[t[0]] || 'shot'; };
    for (const u of NEWSU) {
      const sl = u === 'dcast' ? [['dash', []], ['nova', [u]]] : [[host(u), [u]]];
      expect(run(sl, 30), u).toBeGreaterThan(3);
    }
  }, 120000);
  it('轉化：寒鋼讓物理技能吃冰冷加成', () => {
    S.hero = 'ash'; S.meta = {}; G = null; startRun(0); G.silent = G.defer = true;
    G.slots = [Object.assign(newSlot('slash'), { sup: ['frost'] })]; recalc();
    expect(G.slots[0].ef.cvt).toBe('cold'); G = null;
  });
});

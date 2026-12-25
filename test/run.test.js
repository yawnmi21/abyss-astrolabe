// 中途存檔：關掉頁面後從該層開頭繼續
import { beforeEach, describe, expect, it } from 'vitest';
import { bossDrop, endRun, hooks, nextLayer, pickMod, rerollSk, resumeRun, sockets, startRun, step, takeCard } from '../src/game.js';
import { PACT, SKK, SUK } from '../src/skills.js';
hooks.showOv = () => {};
beforeEach(() => { S.hero = 'lamp'; S.unl = [...SKK, ...SUK]; S.pact = []; S.run = null; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'meta', 'routes', 'mk', 'mc']) S[k] = {}; });
const reload = () => { S.run = JSON.parse(JSON.stringify(S.run)); G = null; };
describe('中途存檔', () => {
  it('接回同一層、同樣的寶石、時間與獎勵；還沒選的選項會再出現', () => {
    startRun(1, 0); takeCard({ k: 'su', id: 'multi' }); G.slotN = 3; takeCard({ k: 'sk', id: 'nova' }); G.lv = 12; G.t = 95; G.kills = 77; G.shards = 9; G.dust = 4;
    nextLayer(); const L = G.L, dust = G.dust, sl = G.slots.map(s => [s.id, s.lv, [...s.sup]]), hero = S.hero; reload(); S.hero = 'ash'; S.pact = [1]; resumeRun();
    expect([S.hero, G.L, G.lv, G.t, G.kills, G.shards, G.dust]).toEqual([hero, L, 12, 95, 77, 9, dust]); expect(G.slots.map(s => [s.id, s.lv, s.sup])).toEqual(sl); expect(S.pact).toEqual([1]);
    pickMod(0); const mods = [...G.mods]; step(1 / 60); reload(); resumeRun(); expect(G.mods).toEqual(mods); expect(G.offer).toBeFalsy();
  });
  it('結算只領一次；打完就沒有存檔；歸墟的契約照出發時的', () => {
    startRun(1, 0); nextLayer(); G.dust = 50; pickMod(0); step(1 / 60); reload(); const d = S.dust; resumeRun(1); expect(S.dust).toBeGreaterThanOrEqual(d + 50); expect(S.run).toBe(null); const e = S.dust; resumeRun(1); expect(S.dust).toBe(e);
    S.pact = [0, 6]; startRun(0); const hp = G.mv.hp; nextLayer(); pickMod(0); const mv = { ...G.mv }; step(1 / 60); reload(); S.pact = []; resumeRun(); expect(G.pn).toBe(2); expect(G.mv).toEqual(mv); expect(hp).toBeGreaterThan(0); endRun(); expect(S.run).toBe(null);
  });
});
it('契約：兩隻首領、不能重抽、少一個輔助孔', () => {
  const id = k => PACT.findIndex(c => c[1] === k); S.pact = []; startRun(0); const n = sockets(G.slots[0]); S.pact = ['twin', 'norr', 'sock'].map(id); startRun(0); G.silent = true; G.god = 1; expect(sockets(G.slots[0])).toBe(n - 1); expect(G.pn).toBe(3);
  G.lt = 1e4; step(1 / 60); expect(G.E.filter(e => e.lb).length).toBe(2); G.sko = { o: [], src: 'lv' }; const r = G.rr; rerollSk(); expect(G.rr).toBe(r);
});

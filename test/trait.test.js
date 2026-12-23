// 特質隨英雄等級開放：Lv 0、3、8，由弱到強
import { beforeEach, describe, expect, it } from 'vitest';
import { embCap, endRun, hooks, marks, recalc, startRun, step } from '../src/game.js';
import { lvNeed, traitN } from '../src/save.js';
import { HE } from '../src/skills.js';
import { rHero } from '../src/ui/hero.js';
hooks.showOv = () => {};
const xp = L => { let x = 0; for (let l = 0; l < L; l++) x += lvNeed(l); return x + 0.001; };
const go = (h, L) => { S.hero = h; S.hxp = { [h]: xp(L) }; G = null; startRun(1); G.silent = G.still = G.god = true; };
beforeEach(() => { S.tal = {}; S.imp = {}; S.meta = {}; S.mc = {}; S.rsock = {}; S.hown = Object.keys(HE); G = null; });
describe('特質', () => {
  it('Lv 0、3、8 各開一個，不超過英雄自己的數量', () => {
    const n = h => [0, 2, 3, 7, 8, 60].map(L => { S.hxp = { [h]: xp(L) }; return traitN(h); });
    expect(n('lamp')).toEqual([1, 1, 2, 2, 3, 3]); expect(n('ash')).toEqual([1, 1, 2, 2, 2, 2]);
  });
  it('還沒開的特質沒有作用', () => {
    go('ash', 0); G.emb = 4; G.ekill = 99; expect(embCap()).toBe(5); go('ash', 3); expect(embCap()).toBe(10);
    go('walk', 0); expect(marks()).toBe(0); go('walk', 3); expect(marks()).toBeGreaterThan(0); step(1 / 60); const a = G.hm; go('walk', 8); step(1 / 60); expect(G.hm).toBeGreaterThan(a);
    go('lamp', 3); G.gem = 10; step(1 / 60); const b = G.hm; go('lamp', 8); G.gem = 10; step(1 / 60); expect(G.hm / b).toBeCloseTo(1.4);
    go('twin', 0); for (let i = 0; i < 700; i++) { step(1 / 60); expect(G.sunOn).toBe(0); } expect(G.moonOn).toBe(1); recalc();
  });
  it('英雄頁只寫開放等級；結算會提示新開的特質', () => {
    go('lamp', 0); rHero(); document.querySelector('#he [data-see="lamp"]').click(); const t = document.getElementById('he').textContent; expect(t).toContain('Lv 3 開放'); expect(t).toContain('Lv 8 開放'); expect(t).not.toContain('最多 15 顆');
    S.hxp.lamp = xp(3) - 0.01; G.t = 60; endRun(); expect(LAST.ntr).toEqual(['拾星']); G = null;
  });
});

// 拖曳移動：按住照玩家方向走，放開回到自動；等選寶石、關掉設定時不接管
import { beforeEach, describe, expect, it } from 'vitest';
import { heroMove, hooks, startRun } from '../src/game.js';
import '../src/ui/run.js';
hooks.showOv = () => {};
const cv = document.getElementById('cv'), ev = (t, x, y, id = 1) => cv.dispatchEvent(Object.assign(new Event(t), { clientX: x, clientY: y, pointerId: id }));
beforeEach(() => { ev('pointerup', 0, 0); S.hero = 'lamp'; S.set = {}; G = null; startRun(1, 0); G.E = []; });
describe('拖曳移動', () => {
  it('往右拖就往右走，放開回到自動', () => {
    ev('pointerdown', 100, 100); ev('pointermove', 104, 100); expect(G.mvd).toBeFalsy(); ev('pointermove', 200, 100); expect(G.mvd[0]).toBeCloseTo(1); expect(G.mvd[1]).toBeCloseTo(0);
    const x = G.ax; for (let i = 0; i < 60; i++) heroMove(1 / 60); expect(x - G.ax).toBeGreaterThan(80); expect(Math.abs(G.ay)).toBeLessThan(1);
    ev('pointermove', 101, 100); expect(G.mvd).toEqual([0, 0]); ev('pointerup', 101, 100); expect(G.mvd).toBeNull();
  });
  it('走不出場地；第二根手指不搶', () => {
    ev('pointerdown', 100, 100); ev('pointermove', 200, 100); ev('pointerdown', 50, 50, 2); ev('pointermove', 0, 50, 2); expect(G.mvd[0]).toBeCloseTo(1);
    for (let i = 0; i < 1200; i++) heroMove(1 / 60); expect(-G.ax).toBeLessThanOrEqual(G.aw / 2 - 15);
  });
  it('關掉設定或正在選寶石時不接管', () => {
    S.set.mv = 0; ev('pointerdown', 100, 100); ev('pointermove', 200, 100); expect(G.mvd).toBeFalsy();
    S.set.mv = 1; G.pz = 1; ev('pointerdown', 100, 100); ev('pointermove', 200, 100); expect(G.mvd).toBeFalsy();
  });
});

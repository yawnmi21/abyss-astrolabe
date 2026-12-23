// 首領招式：預兆、傷害、弱點、英雄會閃
import { beforeEach, describe, expect, it } from 'vitest';
import { buildGrid, heroMove, hit, hooks, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { actOf, bossAct, dodge, stagger, stepTl } from '../src/boss.js';
let b;
beforeEach(() => { hooks.showOv = () => {}; S.hero = 'lamp'; S.tal = {}; S.imp = {}; S.meta = {}; S.hxp = {}; S.autoP = true; G = null; startRun(1); G.silent = true; G.E = []; b = spawn('boss', 200, 0); b.act = 0; b.bt = 0; });
const run = (s, f) => { for (let i = 0; i < s * 60; i++) { G.t += 1 / 60; bossAct(b, 1 / 60); const v = stepTl(1 / 60); if (f) f(v); } };
const dmg = id => { const s = newSlot(id); s.lv = 5; G.slots = [s]; recalc(); b.hp = 1e9; b.sh = b.ch = 0; hit(b, 100, s, { ...s.ef, nocrit: 1 }); return 1e9 - b.hp; };
describe('首領招式', () => {
  it('每張地圖一招；超深淵帶前幾層與歸墟輪流', () => { expect([1, 2, 3, 4].map(m => actOf(m, 5))).toEqual([1, 2, 3, 4]); expect([9, 10, 11, 12, 13].map(L => actOf(5, L))).toEqual([1, 2, 3, 4, 1]); expect([17, 18, 21].map(L => actOf(0, L))).toEqual([1, 2, 1]); });
  it('衝撞：0.8 秒預兆後才受傷，撞完停住、受傷 ×1.5', () => {
    b.act = 1; let t = 0, at = 0, sum = 0; run(1.5, v => { t += 1 / 60; if (v && !at) at = t; sum += v; });
    expect(at).toBeGreaterThan(0.75); expect(sum).toBeCloseTo(b.dmg * 1.5); expect(b.wkT).toBeGreaterThan(G.t); expect(b.x).toBeLessThan(0);
    const a = dmg('shot'); b.wkT = 0; expect(a / dmg('shot')).toBeCloseTo(1.5);
  });
  it('誘餌燈：打掉就停住，沒打掉就咬下來', () => {
    b.act = 2; run(0.1); const u = G.E.find(e => e.ty === 'lure'); expect(u).toBeTruthy(); u.hp = 0; run(0.1); expect(b.wkT).toBeGreaterThan(G.t + 2.5); expect(G.Tl).toEqual([]);
    b.wkT = 0; b.bt = 0; run(0.1); const w = G.E.filter(e => e.ty === 'lure').at(-1); w.x = w.y = 0; let sum = 0; run(4.2, v => { sum += v; }); expect(sum).toBeCloseTo(b.dmg * 1.6); expect(w.hp).toBe(0);
  });
  it('詠唱：四道雷；感電打斷', () => {
    b.act = 3; let n = 0; run(3.45, v => { if (v) n++; }); expect(n).toBe(4);
    expect(b.wkT).toBeGreaterThan(G.t - 1); b.wkT = 0; b.bt = 0; run(0.2); expect(b.cs).toBeGreaterThan(0); b.sh = 1; run(0.1); expect(b.wkT).toBeGreaterThan(G.t); expect(G.Tl).toEqual([]);
  });
  it('閉殼：直接傷害 −60%，召喚與區域不受影響；5 秒後張口', () => {
    b.act = 4; run(0.1); const sh = ['shot', 'spike', 'wisps'].map(dmg); b.shl = 0; const no = ['shot', 'spike', 'wisps'].map(dmg);
    expect(sh.map((v, i) => +(v / no[i]).toFixed(2))).toEqual([0.4, 1, 1]); b.shl = 1; run(5.2); expect(b.wkT).toBeGreaterThan(G.t); expect(G.E.length).toBeGreaterThan(3);
  });
  it('首領倒下，預兆跟著消失', () => { b.act = 1; run(0.2); expect(G.Tl.length).toBe(1); b.hp = 0; stepTl(1 / 60); expect(G.Tl).toEqual([]); });
  it('英雄會自己走出直線與圓圈', () => {
    for (const z of [{ k: 'l', x: 200, y: 0, dx: -400, dy: 0, r: 28 }, { k: 'c', x: 0, y: 0, r: 48 }]) {
      G.E = []; G.vx = G.vy = 0; G.Tl = [{ ...z, t: 9, T: 9, dmg: 1, e: b }]; buildGrid(); for (let i = 0; i < 55; i++) heroMove(1 / 60);
      const q = dodge(G.Tl[0]); expect(q === null || Math.hypot(G.Tl[0].x, G.Tl[0].y) > z.r + 6 || Math.abs(G.Tl[0].y) > z.r + 6).toBe(true);
    }
  });
});

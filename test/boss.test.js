// 首領招式：預兆、傷害、弱點、英雄會閃
import { beforeEach, describe, expect, it } from 'vitest';
import { buildGrid, clock, heroMove, hit, hooks, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { MVN, OWN, actOf, bossAct, bossHp, dodge, firstMv, movesOf, stagger, stepTl } from '../src/boss.js';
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
  it('首領在場：只來少量小怪、沒有精英，時間與難度停住；倒下後繼續', () => {
    startRun(1); G.silent = true; G.lt = 59.99; step(1 / 60); const boss = G.E.find(e => e.lb); expect(boss).toBeTruthy(); G.E = [boss]; Object.assign(boss, { hp: 1e12, mhp: 1e12, dmg: 0, bt: 1e9 }); G.slots = []; recalc();
    const t = clock(), d = G.d; G.eliteT = 1; for (let i = 0; i < 600; i++) { G.hp = G.mhp; step(1 / 60); }
    const n = G.E.length - 1; expect(n).toBeGreaterThan(0); expect(G.E.some(e => e.k === 1)).toBe(false); expect(clock()).toBeCloseTo(t); expect(G.d).toBeCloseTo(d, 1); expect(G.surge).toBe(false);
    boss.lb = 0; boss.hp = 0; G.bossUp = 0; G.lt = 0; G.E = []; G.eliteT = 99; for (let i = 0; i < 300; i++) { G.hp = G.mhp; step(1 / 60); } expect(G.E.length).toBeGreaterThan(n); expect(clock()).toBeCloseTo(t + 5);
  });
  it('首領倒下，預兆跟著消失', () => { b.act = 1; run(0.2); expect(G.Tl.length).toBe(1); b.hp = 0; stepTl(1 / 60); expect(G.Tl).toEqual([]); });
  it('英雄會自己走出直線與圓圈', () => {
    for (const z of [{ k: 'l', x: 200, y: 0, dx: -400, dy: 0, r: 28 }, { k: 'c', x: 0, y: 0, r: 48 }]) {
      G.E = []; G.vx = G.vy = 0; G.Tl = [{ ...z, t: 9, T: 9, dmg: 1, e: b }]; buildGrid(); for (let i = 0; i < 55; i++) heroMove(1 / 60);
      const q = dodge(G.Tl[0]); expect(q === null || Math.hypot(G.Tl[0].x, G.Tl[0].y) > z.r + 6 || Math.abs(G.Tl[0].y) > z.r + 6).toBe(true);
    }
  });
  it('每一招都會收尾：停住、預兆清空，再輪到下一招', () => {
    for (let k = 1; k < MVN.length; k++) {
      Object.assign(b, { k: k > 14 ? 1 : 2, x: 100, y: 0, mvs: [k], mi: 0, cur: 0, bt: 0, wkT: 0, ph: 0 }); G.Tl = []; let n = 0;
      run(7, () => { n = Math.max(n, G.Tl.length); }); if (![4, 12].includes(k)) expect(n, MVN[k]).toBeGreaterThan(0);
      if (k !== 2) expect(b.wkT, MVN[k]).toBeGreaterThan(0); for (let j = 0; j < 600 && (b.cur || G.Tl.length); j++) run(1 / 60); expect([b.cur, G.Tl.length], MVN[k]).toEqual([0, 0]);
    }
  });
  it('潮環：貼近首領沒事，外圈受傷', () => {
    const at = x => { Object.assign(b, { x, y: 0, mvs: [5], mi: 0, cur: 0, bt: 0, wkT: 0 }); let sum = 0; run(1.5, v => { sum += v; }); return sum; };
    expect(at(60)).toBe(0); expect(at(200)).toBeCloseTo(b.dmg * 1.2);
  });
  it('熄燈：三盞只有一盞會炸', () => { Object.assign(b, { mvs: [7] }); run(0.1); expect(G.Tl.filter(z => z.fake).length).toBe(2); run(1.2); expect(G.Tl.length).toBe(1); });
  it('沉錨留下泥沙：走得慢、不扣血', () => {
    const go = () => { G.E = []; G.Tl = []; G.vx = 100; G.vy = 0; const x = G.ax; heroMove(1 / 60); return Math.abs(G.ax - x); }, a = go(); G.ax = G.ay = 0; G.Hz = [{ x: 0, y: 0, r: 60, t: 4, dmg: 0, mud: 1 }]; expect(go() / a).toBeLessThan(0.75);
    Object.assign(b, { mvs: [11] }); G.Hz = []; run(1.45); expect(G.Hz[0]).toMatchObject({ mud: 1, dmg: 0 });
  });
  it('平常兩招、最後一層全用；歸墟越深越多', () => {
    startRun(2); expect(movesOf(2, false).length).toBe(2); expect(movesOf(2, true)).toEqual(OWN[2]); expect(movesOf(0, true)).toEqual([13, 14]);
    startRun(0); G.L = 5; expect(movesOf(1, false).length).toBe(2); G.L = 35; const l = movesOf(1, false); expect(l.length).toBe(5); expect(new Set(l).size).toBe(5);
  });
  it('光譜越高：首領生命越多、越早出招；無光不變', () => { startRun(5, 0); expect([bossHp(), firstMv()]).toEqual([3, 3]); startRun(5, 10); expect(bossHp()).toBeGreaterThan(7.5); expect(firstMv()).toBe(1.5); });
  it('精英：淺層一招、深淵帶兩招；同時最多兩隻出招；受傷記在精英', () => {
    startRun(1); G.silent = true; expect(spawn('elite').mvs.length).toBe(1); startRun(4); G.silent = true; expect(spawn('elite').mvs.length).toBe(2);
    G.E = []; for (let i = 0; i < 5; i++) Object.assign(spawn('elite', 100 + i * 10, 0), { bt: 0, mvs: [16] }); for (const e of G.E) bossAct(e, 1 / 60); expect(G.E.filter(e => e.cur).length).toBe(2);
    let hurt = 0; for (let i = 0; i < 70; i++) { G.t += 1 / 60; const v = stepTl(1 / 60); if (v) { hurt += v; expect(G.tlE).toBe(v); } } expect(hurt).toBeGreaterThan(0);
  });
});

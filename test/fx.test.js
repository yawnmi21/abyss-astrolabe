// 戰鬥特效：每個技能都打一輪、每一幀都畫，畫圖的半徑與座標不能是負數或 NaN（畫圖出錯會讓整個遊戲停住）；特效不能改到戰鬥數值
import { describe, expect, it } from 'vitest';
// 假畫布：檢查傳進來的數字，一定要在載入遊戲之前換上
const bad = new Set(), RI = { arc: [2], ellipse: [2, 3], createRadialGradient: [2, 5] }, any = new Proxy(() => {}, { get: () => any, apply: () => any });
const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 0 }) : (...a) => { if (a.some(v => typeof v === 'number' && !Number.isFinite(v)) || (RI[k] || []).some(i => a[i] < 0)) bad.add(k + ' ' + a.join(',')); return any; } });
HTMLCanvasElement.prototype.getContext = () => ctx;
const { hooks, newSlot, recalc, spawn, startRun, step } = await import('../src/game.js');
const { SKK, SUK } = await import('../src/skills.js'), { EVO } = await import('../src/evo.js');
const { drawRun } = await import('../src/ui/run.js');
const cv = document.getElementById('cv'); Object.defineProperty(cv, 'clientWidth', { value: 360 }); Object.defineProperty(cv, 'clientHeight', { value: 740 });
const play = (m, ids, evo, sec) => {
  S.unl = [...SKK, ...SUK]; startRun(m); G.god = true; G.slotN = 6; G.slots = ids.map(id => { const s = newSlot(id); s.lv = 6; if (evo && EVO[id]) s.evo = 1; return s; }); recalc();
  for (let i = 0; i < sec * 60; i++) { G.hp = G.mhp; G.sko = G.offer = G.enc = null; G.oq = []; if (i % 10 === 0 && G.E.length < 60) spawn(i % 200 ? 'x' : 'elite'); if (i === 120) { G.lt = 60; } step(1 / 60); if (G.dead) break; drawRun(1 / 60); }
};
describe('戰鬥特效', () => {
  it('每個技能與每張地圖都畫得出來', () => {
    const ids = SKK.slice(); for (let i = 0; i < ids.length; i += 6) play(i / 6 % 6, ids.slice(i, i + 6), i % 12 === 0, 6);
    expect([...bad].slice(0, 5)).toEqual([]); expect(G.Sh.length).toBeLessThanOrEqual(171); expect(G.So.length).toBeLessThanOrEqual(76); expect(G.Sp.length).toBeLessThanOrEqual(90);
  });
  it('受擊與擊殺特效不改戰鬥數值', () => {
    startRun(1); const e = spawn('elite'), sl = G.slots[0], pick = () => [e.x, e.y, e.hp, e.dmg, e.spd, G.hp, G.xp, G.kills, G.t], a = pick();
    hooks.hitFx(e, 10, true, sl); hooks.killFx(e); expect(pick()).toEqual(a); expect(e.kx || e.ky).not.toBe(0);
  });
  it('連殺：2 秒內接得上，隔太久重新算', () => {
    startRun(1); const k = () => hooks.killFx(spawn('x')); k(); G.t += 1; k(); expect(G.cmb).toBe(2); G.t += 3; k(); expect(G.cmb).toBe(1);
  });
});

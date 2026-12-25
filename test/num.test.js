// 升級寫實際數值：文字上的數字要跟真正的計算一樣
import { describe, it, expect, beforeEach } from 'vitest';
import { SK, SKK, SU, SUK, fits } from '../src/skills.js';
import { N, ndesc, stVal, impMul } from '../src/tree.js';
import { canImp, impMax } from '../src/talent.js';
import { eff, hooks, kill, newSlot, recalc, spawn, startRun, step, supTxt } from '../src/game.js';
import { descStat } from '../src/text.js';
import { glyphNext, glyphText } from '../src/ui/tree.js';
hooks.showOv = () => {};
beforeEach(() => { S.hero = 'lamp'; S.meta = {}; S.routes = {}; S.tal = {}; S.imp = {}; S.mast = {}; S.gsock = {}; S.rsock = {}; S.glyphs = {}; S.unl = [...SKK, ...SUK]; G = null; startRun(1, 0); G.silent = true; recalc(); });
describe('輔助升星', () => {
  it('寫法：實際數值（原本＋升級）', () => {
    expect(supTxt('brutal', 1)).toBe(SU.brutal.d);
    expect(supTxt('brutal', 2)).toBe('傷害 ×1.6（1.4＋0.2）'); expect(supTxt('haste', 3)).toBe('技能速度 +60%（30＋30）');
    expect(supTxt('split', 2)).toBe('投射物 +3（2＋1）・傷害 ×0.75'); expect(supTxt('lastst', 2)).toBe('生命低於 50%：技能速度 +75%（50＋25）');
    expect(supTxt('echo', 3)).toBe('施放三次（2＋1）・傷害 ×0.78'); expect(supTxt('abyss', 2)).toBe('每過一層：傷害 ×1.12（1.08＋0.04）');
    expect(supTxt('storm', 2)).toContain('45%（30＋15）'); expect(supTxt('hcast', 3)).toContain('最短間隔 0.5 秒（1−0.5）');
    expect(supTxt('brutal', 1, 0.6)).toBe('傷害 ×1.24'); expect(supTxt('ttime', 1, 0.6)).toContain('每 5 秒');
  });
  it('每顆輔助的 ×傷害都跟計算結果一樣，沒有多餘的字', () => {
    for (const u of SUK) for (const st of [1, 2, 3]) {
      const t = supTxt(u, st); expect(t, u).not.toMatch(/NaN|undefined|（[^）]*（/); if (SU[u].m.more == null) continue;
      const s = newSlot(SKK.find(k => fits(u, k))); s.sup = [u]; s.cp = { [u]: [0, 1, 2, 4][st] };
      const m = t.split('・').find(x => /^傷害 ×/.test(x)); expect(+m.match(/×([\d.]+)/)[1], u + st).toBeCloseTo(eff(s).more, 2);
    }
  });
  it('每顆輔助升星都有變化，代價不會跟著變大', () => {
    expect(SUK.filter(u => supTxt(u, 2) === SU[u].d || supTxt(u, 3) === supTxt(u, 2))).toEqual([]);
    expect(supTxt('glass', 3)).toBe('傷害 ×2.4（1.7＋0.7）・受傷 +30%'); expect(supTxt('lifeburn', 3)).toContain('失去 1% 目前');
    expect(supTxt('still', 2)).toBe('站定時：減傷 45%（30＋15）'); expect(supTxt('lone', 3)).toContain('×3（2＋1）'); expect(supTxt('addfire', 3)).toBe('多算一次火焰加成・傷害 ×1.3（1.15＋0.15）・擊中時：30%（15＋15）機率點燃');
    expect(supTxt('pulse2', 3)).toContain('每 0.75 秒'); expect(supTxt('dcast', 2)).toContain('再施放一次・50% 機率多放一次'); expect(supTxt('dcast', 3)).toContain('再施放兩次（2'.replace('（2', '（1＋1）'));
    expect(supTxt('echo', 1, 0.6)).toBe('60% 機率多放一次・傷害 ×0.868'); expect(supTxt('echo', 1, 1)).toBe(SU.echo.d);
  });
});
describe('開關類輔助升星', () => {
  const go = (id, u, cp) => { G = null; startRun(1, 0); G.silent = G.defer = G.still = true; const s = newSlot(id); s.sup = [u]; s.cp = { [u]: cp }; G.slots = [s]; recalc(); G.mvg = 0; return s; };
  it('追蹤加傷害', () => { expect([1, 2, 4].map(c => { go('shot', 'home', c); return eff(G.slots[0]).more; })).toEqual([1, 1.25, 1.5]); });
  it('靜止護盾、再起：真的少受傷、多回血', () => {
    const hurt = c => { go('nova', 'still', c); G.slots[0].cd = 99; G.hp = G.mhp; const e = spawn('n', 5, 0); e.dmg = 100; e.hp = e.mhp = 1e9; const h = G.hp; step(1 / 60); return h - G.hp; };
    const [a, b, c] = [1, 2, 4].map(hurt); expect(a).toBeGreaterThan(0); expect(b / a).toBeCloseTo(0.55 / 0.7, 1); expect(c / a).toBeCloseTo(0.4 / 0.7, 1);
    const back = c => { go('nova', 'undying', c); G.slots[0].cd = 99; G.hp = -1; step(1 / 60); return G.hp / G.mhp; };
    expect(back(1)).toBeCloseTo(0.5, 1); expect(back(2)).toBeCloseTo(0.75, 1); expect(back(4)).toBeCloseTo(1, 1);
  });
  it('末日：爆炸傷害跟著星級放大', () => {
    const boom = c => { const s = go('weak', 'doom', c); s.cd = 99; const e = spawn('n', 60, 0), o = spawn('n', 80, 0); e.hp = 0; e.mhp = 1000; e.dm = s.ef.doom; e.cuT = G.t + 9; o.hp = o.mhp = 1e9; o.dr = 0; kill(e, null); step(1 / 60); return 1e9 - o.hp; };
    const [a, b, c] = [1, 2, 4].map(boom); expect(a).toBeGreaterThan(0); expect(b / a).toBeCloseTo(1.5, 1); expect(c / a).toBeCloseTo(2, 1);
  });
});
describe('印記', () => {
  it('一般點、重要天賦：寫出放大後的數值，跟計算一致', () => {
    for (const n of N) if (['star', 'note', 'fork'].includes(n.t)) for (const st of [0, 1, 2, 3]) {
      const d = ndesc(n, 'lamp', st), f = impMul(n, st);
      n.st.forEach(([k, v], i) => expect(d[i], n.n).toBe(descStat(k, stVal(k, v, f(k, v)), v)));
    }
    const n = N.find(n => n.n === '赤刃'); expect(ndesc(n, 'lamp', 1)).toEqual(['近戰環傷害 +62%（31＋31）', '物理傷害 +28%（14＋14）']);
  });
  it('基石：能放的每一級都看得到變化，只有規則的不能放', () => {
    for (const n of N) if (n.t === 'key') { const t = [0, 1, 2, 3].map(s => ndesc(n, 'lamp', s).join()); if (canImp(n, 'lamp')) expect(t[impMax(n, 'lamp')], n.n).not.toBe(t[0]); else expect(new Set(t).size, n.n).toBe(1); t.forEach(x => expect(x).not.toMatch(/NaN|undefined/)); }
    const g = N.find(n => n.n === '孤注一擲'); expect(ndesc(g, 'lamp', 0)).toEqual(['近處敵人：傷害 ×1.63', '遠處敵人：傷害 ×0.38']);
  });
});
it('星核：小數不會被四捨五入掉，並寫出下一級', () => {
  expect(glyphText('blaze', 2)).toContain('傷害 ×1.19（1.15＋0.04）'); expect(glyphNext('blaze', 2)).toContain('傷害 ×1.23（1.15＋0.08）'); expect(glyphNext('hole', 1)).toContain('×1.72');
});

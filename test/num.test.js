// 升級寫實際數值：文字上的數字要跟真正的計算一樣
import { describe, it, expect, beforeEach } from 'vitest';
import { SK, SKK, SU, SUK, fits } from '../src/skills.js';
import { N, ndesc, stVal, impMul } from '../src/tree.js';
import { canImp, impMax } from '../src/talent.js';
import { eff, hooks, newSlot, recalc, startRun, supTxt } from '../src/game.js';
import { descStat } from '../src/text.js';
import { glyphNext, glyphText } from '../src/ui/tree.js';
hooks.showOv = () => {};
beforeEach(() => { S.hero = 'lamp'; S.meta = {}; S.routes = {}; S.tal = {}; S.imp = {}; S.mast = {}; S.gsock = {}; S.rsock = {}; S.glyphs = {}; S.unl = [...SKK, ...SUK]; G = null; startRun(1, 0); G.silent = true; recalc(); });
describe('輔助升星', () => {
  it('寫法：實際數值（原本＋升級）', () => {
    expect(supTxt('brutal', 1)).toBe(SU.brutal.d);
    expect(supTxt('brutal', 2)).toBe('傷害 ×1.6（1.4＋0.2）'); expect(supTxt('haste', 3)).toBe('技能速度 +60%（30＋30）');
    expect(supTxt('split', 2)).toBe('投射物 +3（2＋1）・傷害 ×0.8'); expect(supTxt('lastst', 2)).toBe('生命低於 50%：技能速度 +75%（50＋25）');
    expect(supTxt('echo', 3)).toBe('施放三次（2＋1）・傷害 ×0.7'); expect(supTxt('abyss', 2)).toBe('每過一層：傷害 ×1.12（1.08＋0.04）');
    expect(supTxt('storm', 2)).toContain('30%（20＋10）'); expect(supTxt('hcast', 3)).toContain('最短間隔 0.5 秒（1−0.5）');
    expect(supTxt('brutal', 1, 0.6)).toBe('傷害 ×1.24'); expect(supTxt('ttime', 1, 0.6)).toContain('每 5 秒');
  });
  it('每顆輔助的 ×傷害都跟計算結果一樣，沒有多餘的字', () => {
    for (const u of SUK) for (const st of [1, 2, 3]) {
      const t = supTxt(u, st); expect(t, u).not.toMatch(/NaN|undefined|（[^）]*（/); if (SU[u].m.more == null) continue;
      const s = newSlot(SKK.find(k => fits(u, k))); s.sup = [u]; s.cp = { [u]: [0, 1, 2, 4][st] };
      const m = t.split('・').find(x => /^傷害 ×/.test(x)); expect(+m.match(/×([\d.]+)/)[1], u + st).toBeCloseTo(eff(s).more, 2);
    }
  });
  it('除了只有開關的，3 星的說明都看得到變化', () => {
    expect(SUK.filter(u => supTxt(u, 3) === SU[u].d).sort()).toEqual(['addchaos', 'addcold', 'addfire', 'addlight', 'addphys', 'cull', 'dcast', 'doom', 'forkp', 'home', 'lone', 'pulse', 'pulse2', 'ret', 'sanct', 'stack', 'still', 'undying'].sort());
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

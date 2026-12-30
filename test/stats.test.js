// 能力值表：局外數值跟真的開局一樣，算完不動到進行中的局
import { beforeEach, describe, expect, it } from 'vitest';
import { hooks, newSlot, recalc, startRun } from '../src/game.js';
import { HE, SKK, SUK } from '../src/skills.js';
import { N } from '../src/tree.js';
import { baseStat, snap, statHtml } from '../src/stats.js';
hooks.showOv = () => {};
const ids = N.filter(n => n.id && n.t !== 'res' && n.t !== 'glyph').map(n => n.id);
beforeEach(() => { S.unl = [...SKK, ...SUK]; S.hown = Object.keys(HE); S.hxp = Object.fromEntries(S.hown.map(h => [h, 1e6])); S.tal = {}; S.imp = {}; S.mc = {}; S.meta = {}; S.hero = 'lamp'; G = null; });
const same = (a, b) => { for (const k in b) expect([k, a[k]]).toEqual([k, b[k]]); };
describe('能力值表', () => {
  it('每位英雄：沒開局算出來的，跟真的開局一致', () => {
    for (const h of Object.keys(HE)) {
      S.tal = { [h]: ids.filter((_, i) => i % 7 === 0 && !(N[ids[i]].opts || []).length) }; S.hero = 'lamp'; G = null; const b = baseStat(h);
      expect(G).toBe(null); expect(S.hero).toBe('lamp');
      S.hero = h; startRun(1, 0); same(b, snap(null));
    }
  });
  it('局內：不動到這局，寶石與升級寫在括號裡', () => {
    startRun(1, 0); G.lv = 11; G.slots.push(newSlot('nova')); recalc(); const g = G, p = P, j = JSON.stringify([P, G.mhp, G.hp, G.slots.length]);
    const b = baseStat(); expect(G).toBe(g); expect(P).toBe(p); expect(JSON.stringify([P, G.mhp, G.hp, G.slots.length])).toBe(j);
    expect(snap(G)._hp).toBeGreaterThan(b._hp); expect(statHtml(snap(G), b)).toMatch(/最大生命<b>\d+<\/b><span>（\d+＋\d+）/);
  });
  it('0 的不列，有條件的另外一組；沒有壞掉的字', () => {
    expect(statHtml(baseStat())).not.toContain('混沌傷害');
    S.tal = { lamp: ids }; const t = statHtml(baseStat()); expect(t).toContain('<h4>條件</h4>'); expect(t).toMatch(/<dt>生命低於 30% 的敵人<\/dt><dd>傷害 \+/); expect(t).not.toMatch(/NaN|undefined|\{v\}|<dt><\/dt>/);
  });
});

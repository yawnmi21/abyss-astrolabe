// 技能進化：條件、給卡、每局 2 個、12 種都真的變強
import { beforeEach, describe, expect, it } from 'vitest';
import { hooks, makeCards, newSlot, recalc, spawn, startRun, step, supTo, swapSlot, takeCard } from '../src/game.js';
import { EVO, EVO_LV, EVO_MAX, evoReady, evoWant, skn } from '../src/evo.js';
import { BASE_SU } from '../src/maps.js';
import { SK, SU } from '../src/skills.js';
import { boardHtml } from '../src/ui/skill.js';
beforeEach(() => { hooks.showOv = () => {}; S.hero = 'lamp'; S.unl = [...BASE_SU, 'wisps', 'chain']; S.tal = {}; S.imp = {}; S.meta = {}; S.hxp = {}; S.autoP = false; G = null; startRun(1); G.silent = true; });
const put = (id, lv, sup) => { const s = newSlot(id); s.lv = lv; s.sup = sup || []; G.slots.push(s); recalc(); return s; };
describe('進化條件', () => {
  it('指定的輔助：一開始就有、插得進去、12 個都不重複', () => {
    const l = Object.entries(EVO); expect(new Set(l.map(([, e]) => e.su)).size).toBe(l.length);
    for (const [k, e] of l) { expect(BASE_SU, k).toContain(e.su); const t = SU[e.su].tags; expect(!t || t.some(x => SK[k].tags.includes(x)), k).toBe(true); }
  });
  it('首領先給缺的輔助，Lv 夠了再給進化卡；進化後保留等級與輔助', () => {
    const s = G.slots[0]; s.lv = 1; expect(makeCards('boss')[0]).toEqual({ k: 'su', id: 'brutal' }); expect(makeCards('lv').some(c => c.k === 'ev')).toBe(false);
    expect(supTo('brutal').s).toBe(s); takeCard({ k: 'su', id: 'brutal' }); expect(evoReady()).toEqual([]);
    s.lv = EVO_LV; expect(boardHtml()).toContain('天狼箭'); expect(makeCards('boss')[0]).toEqual({ k: 'ev', id: 'homing' });
    takeCard({ k: 'ev', id: 'homing' }); expect([s.evo, s.lv, s.sup, skn(s)]).toEqual([1, EVO_LV, ['brutal'], '天狼箭']); expect(makeCards('boss').some(c => c.k === 'ev')).toBe(false);
  });
  it(`每局最多 ${EVO_MAX} 個；進化過的不會被取代；孔滿了不給卡`, () => {
    for (const k of ['orb', 'nova', 'rain']) put(k, 10, [EVO[k].su]);
    for (const k of ['orb', 'nova']) takeCard({ k: 'ev', id: k }); expect(evoReady()).toEqual([]);
    G.slots.find(s => s.id === 'orb').lv = 1; expect(swapSlot()[0].id).toBe('rain');
    G.ev = []; const h = G.slots[0]; h.sup = ['amp', 'crit']; expect(evoWant(s => s.sup.length < 2).includes(h)).toBe(false);
  });
});
describe('進化後的傷害', () => {
  const one = (id, evo, sd) => {
    startRun(1); G.silent = true; G.slots = []; const s = put(id, 5, []); s.evo = evo; let seed = sd; const rnd = Math.random; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60 * 20; i++) { G.E = G.E.filter(e => e.x * e.x + e.y * e.y < 180 * 180); while (G.E.length < 40) { const a = Math.random() * 6.283, r = 25 + Math.random() * 150; spawn('n', Math.cos(a) * r, Math.sin(a) * r); const e = G.E.at(-1); e.hp = e.mhp = 1e7; e.dmg = 0; e.spd = 20; } G.hp = G.mhp; G.lt = 0; G.xp = 0; step(1 / 60); }
    Math.random = rnd; return G.ds[id] || 0;
  };
  // 落點隨機的技能單抽一次誤差很大，抽 12 次加總
  const dmg = (id, evo) => { let d = 0; for (let i = 1; i <= 12; i++) d += one(id, evo, i * 7919); return d; };
  for (const id of Object.keys(EVO)) it(`${EVO[id].nm} 比原本強 1.4～2.8 倍`, () => { const a = dmg(id, 0), b = dmg(id, 1); if (process.env.OUTF) console.error(`R ${id} ${(b / a).toFixed(2)} ${Math.round(a)}`); expect(b / a).toBeGreaterThan(1.4); expect(b / a).toBeLessThan(2.8); });
});

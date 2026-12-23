// 路線工具：真的最省、排出來的順序點得到
import { beforeEach, describe, expect, it } from 'vitest';
import { GOAL_MAX, solve } from '../src/route.js';
import { N, bfsPath, tagOf } from '../src/tree.js';
import { FORMT, ROLE } from '../src/notes.js';
import { keepValid, talPts } from '../src/talent.js';
import { starters } from '../src/game.js';
import { META, SKK, refCost } from '../src/skills.js';
import { glyphMat, glyphR } from '../src/talents.js';
const notes = N.filter(n => n.t === 'note' && n.r <= 3), at = i => notes[(i * 37) % notes.length].id;
beforeEach(() => { S.hero = 'ash'; S.mc = {}; S.imp = {}; S.abyss = {}; });
describe('路線工具', () => {
  it('一個目標等於最短路', () => { for (let i = 0; i < 12; i++) expect(solve(new Set([0]), [at(i)]).length).toBe(bfsPath(new Set([0]), at(i)).length); });
  it('兩個目標等於窮舉分岔點的最小值，核心出發、不含進不去的節點', () => {
    // 每個目標到全圖的步數（只走第 3 環以內、不走本命與蟲洞）
    const ok = n => n.r <= 3 && n.t !== 'hero' && n.t !== 'worm';
    const D = g => { const d = new Map([[g, 0]]), q = [g]; for (const x of q) for (const y of N[x].adj) if (ok(N[y]) && !d.has(y)) { d.set(y, d.get(x) + 1); q.push(y); } return d; };
    const d0 = D(0);
    for (let i = 0; i < 10; i++) {
      const a = at(i), b = at(i + 13), da = D(a), db = D(b); let m = 1e9; for (const [v, x] of d0) if (da.has(v) && db.has(v)) m = Math.min(m, x + da.get(v) + db.get(v));
      expect(solve(new Set([0]), [a, b]).length).toBe(m);
    }
  });
  it('八個目標：全部連到、順序可點、不比一個一個接貴，而且夠快', () => {
    const g = [...new Set(Array.from({ length: GOAL_MAX }, (_, i) => at(i * 3 + 1)))], t = performance.now(), r = solve(new Set([0]), g);
    expect(performance.now() - t).toBeLessThan(1500);
    expect(new Set(r).size).toBe(r.length); expect(keepValid(r)).toEqual(r); for (const x of g) expect(r).toContain(x);
    const s = new Set([0]); for (const x of g) for (const y of bfsPath(s, x)) s.add(y); expect(r.length).toBeLessThanOrEqual(s.size - 1);
  });
  it('已有的節點不重複算；還沒開放的回 null', () => {
    const p = solve(new Set([0]), [at(3)]), b = new Set([0, ...p]); expect(solve(b, [at(3)])).toEqual([]); expect(solve(b, [at(4)]).some(i => b.has(i))).toBe(false);
    expect(solve(new Set([0]), [N.find(n => n.r === 5).id])).toBe(null);
  });
});
describe('標籤與起步', () => {
  it('每個狀態都標得出產生與收益，每種形態都有節點', () => {
    for (const t in ROLE) { expect(N.some(n => tagOf(n, t) & 1), t).toBe(true); expect(N.some(n => tagOf(n, t) & 2), t).toBe(true); }
    for (const t in FORMT) expect(N.filter(n => tagOf(n, t)).length, t).toBeGreaterThanOrEqual(3);
  });
  it('每位英雄 6 個起步天賦，8 步內走得到，分散在 3 個以上扇區', () => {
    for (const h of ['ash', 'twin', 'blood']) { const s = starters(h); expect(s.length).toBe(6); for (const i of s) expect(bfsPath(new Set([0]), i).length, h + N[i].n).toBeLessThanOrEqual(8); expect(new Set(s.map(i => N[i].s)).size).toBeGreaterThanOrEqual(3); }
  });
});
it('養成沒有上限：後段價格漲得比效果快', () => {
  const dmg = META.find(m => m.id === 'dmg'); expect(dmg.max).toBe(Infinity); expect(dmg.c(41) / dmg.c(40)).toBeGreaterThan(1.12);
  expect(refCost(4)).toBe(2000); expect(refCost(9) / refCost(8)).toBeGreaterThan(1.35); expect(glyphMat(9)).toBe(19); expect(glyphMat(20) / glyphMat(19)).toBeGreaterThan(1.2); expect(glyphR(50)).toBe(glyphR(10));
  const a = talPts('ash'); S.abyss = { ash: 60 }; expect(talPts('ash') - a).toBe(9);
});

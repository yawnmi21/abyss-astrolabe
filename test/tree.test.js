import { describe, expect, it } from 'vitest';
import { N, CL, bfsPath } from '../src/tree.js';
import { recommend } from '../src/game.js';
describe('天賦樹', () => {
  it('全部連通、名字不重複', () => {
    const seen = new Set([0]), q = [0];
    for (let i = 0; i < q.length; i++) for (const y of N[q[i]].adj) if (!seen.has(y)) { seen.add(y); q.push(y); }
    expect(seen.size).toBe(N.length);
    const names = N.filter(n => n.t !== 'small' && n.t !== 'star').map(n => n.n);
    expect(new Set(names).size).toBe(names.length);
  });
  it('節點組成', () => {
    const ty = {};
    for (const n of N) ty[n.t] = (ty[n.t] || 0) + 1;
    console.log('節點', N.length, JSON.stringify(ty), '星座', CL.length);
    expect(N.length).toBeLessThan(1600);
    expect(ty.gate).toBe(5); expect(ty.res).toBe(8); expect(ty.hero).toBe(3); expect(ty.glyph).toBe(16);
    // 標籤星座：每扇區 2 座
    expect(CL.filter(c => c.st.some(([k]) => k.startsWith('tlv_') || k.startsWith('tsk_'))).length).toBe(16);
  });
  it('推薦路線能拿到 5 個星門以外的前 3 個', () => {
    S.meta = {};
    const r = recommend('ash', 60);
    const gates = r.filter(i => N[i].t === 'gate').length;
    console.log('推薦 60 點：星門', gates, '類型', JSON.stringify(r.reduce((o, i) => (o[N[i].t] = (o[N[i].t] || 0) + 1, o), {})));
    expect(gates).toBeGreaterThanOrEqual(3);
  });
});

import { describe, expect, it } from 'vitest';
import { N, CL, EDGES, clOf, lumOf } from '../src/tree.js';
import { newSlot, recalc, sockets, startRun } from '../src/game.js';
import { SK, SKK } from '../src/skills.js';
import { recommend } from '../src/game.js';
describe('天賦樹', () => {
  it('輔助孔：每個星門、每座標籤星座點了都多一孔，不會被上限吃掉', () => {
    const go = (ids, id = 'homing') => { S.hero = 'lamp'; S.tal = { lamp: ids }; G = null; startRun(1, 0); G.slots = [newSlot(id)]; recalc(); const n = sockets(G.slots[0]); G = null; return n; };
    const gates = N.filter(n => n.t === 'gate').map(n => n.id); for (let i = 0; i <= gates.length; i++) expect(go(gates.slice(0, i))).toBe(2 + i);
    for (const c of CL) { const t = c.st.map(x => x[0]).find(k => k.startsWith('tsk_')); if (t) expect(go([...gates, ...c.m], SKK.find(k => SK[k].tags.includes(t.slice(4))))).toBe(8); }
  });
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
    expect(N.length).toBeGreaterThanOrEqual(1393); expect(N.length).toBeLessThan(1600); expect(ty.note).toBe(95);
    for (let s = 0; s < 8; s++) for (const [t, rs] of [['glyph', [2, 3, 5]], ['res', [3, 4]]]) expect(N.filter(n => n.s === s && n.t === t).map(n => n.r).sort()).toEqual(rs);
    expect(ty.gate).toBe(5); expect(ty.res).toBe(16); expect(ty.hero).toBe(16); expect(ty.glyph).toBe(24);
    // 標籤星座：每扇區 2 座
    expect(CL.filter(c => c.st.some(([k]) => k.startsWith('tlv_') || k.startsWith('tsk_'))).length).toBe(16);
  });
  it('路網：星軌是路口、半數重要天賦可穿過、基石夠近、跨區連線夠多', () => {
    const tk = N.filter(n => n.t === 'small'); expect(tk.filter(n => n.adj.length >= 4).length / tk.length).toBe(1);
    const no = N.filter(n => n.t === 'note'), th = no.filter(n => n.adj.length > 1).length / no.length; expect(th).toBeGreaterThan(0.4); expect(th).toBeLessThan(0.6);
    const D = new Map([[0, 0]]), q = [0]; for (const x of q) for (const y of N[x].adj) if (!D.has(y) && N[y].t !== 'worm') { D.set(y, D.get(x) + 1); q.push(y); }
    const near = Math.min(...N.filter(n => n.t === 'key' && !n.ks2).map(n => D.get(n.id))); expect(near).toBeGreaterThanOrEqual(10); expect(near).toBeLessThanOrEqual(12);
    expect(EDGES.filter(([a, b]) => N[a].s >= 0 && N[b].s >= 0 && N[a].s !== N[b].s).length).toBeGreaterThan(100);
    // 從任何一點出發，5 步內一定有重要節點
    const F = new Map(), f = []; for (const n of N) if (n.t !== 'small' && n.t !== 'star') { F.set(n.id, 0); f.push(n.id); }
    for (const x of f) for (const y of N[x].adj) if (!F.has(y)) { F.set(y, F.get(x) + 1); f.push(y); }
    expect(Math.max(...F.values())).toBeLessThanOrEqual(5);
  });
  it('星軌自選星輝、星輝階、星座半座一半效果', () => {
    S.hero = 'ash'; S.meta = {}; S.mast = {}; S.tal = {}; S.imp = {}; G = null; startRun(0); G.silent = true;
    const tk = N.filter(n => n.t === 'small' && n.od === 0).slice(0, 5); for (const n of tk) G.alloc.add(n.id); recalc();
    expect(lumOf(G.alloc, 'ash')).toEqual([5, 0, 0, 0]); expect(P.dmg).toBeCloseTo(15); // 5 點星輝 + 第一階 10%
    S.mast.ash = { [tk[0].id]: 3 }; recalc(); expect(lumOf(G.alloc, 'ash')).toEqual([4, 0, 0, 1]); expect(P.dmg).toBeCloseTo(4); expect(P['hp%']).toBeCloseTo(1);
    const c = CL[0]; expect(clOf(c, new Set(c.m.slice(0, 1)))).toBe(0); expect(clOf(c, new Set(c.m.slice(0, 3)))).toBe(0.5); expect(clOf(c, new Set(c.m))).toBe(1);
    G = null;
  });
  it('推薦路線能拿到 5 個星門以外的前 3 個', () => {
    S.meta = {};
    const r = recommend('ash', 60);
    const gates = r.filter(i => N[i].t === 'gate').length;
    console.log('推薦 60 點：星門', gates, '類型', JSON.stringify(r.reduce((o, i) => (o[N[i].t] = (o[N[i].t] || 0) + 1, o), {})));
    expect(gates).toBeGreaterThanOrEqual(3);
  });
});

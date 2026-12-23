// 天賦內容：零重複、湊得起來、每個效果都真的有作用
import { describe, expect, it } from 'vitest';
import fs from 'fs';
import { CL, N } from '../src/tree.js';
import { COND, FIXK, KS2, MIX, NOTE, ROLE } from '../src/notes.js';
import { CAP, RMAX, crowd, hit, hooks, kill, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { ST } from '../src/text.js';
hooks.showOv = () => {};
const notes = N.filter(n => n.t === 'note'), byName = n => N.find(x => x.n === n).id;
function setup(ids, al = []) {
  S.hero = 'blood'; S.meta = {}; S.routes = {}; S.tal = {}; S.imp = {}; S.mast = {}; G = null; startRun(0); G.silent = G.defer = G.still = true;
  G.slots = ids.map(id => Object.assign(newSlot(id), { lv: 5 })); for (const n of al) G.alloc.add(byName(n)); recalc();
}
const foe = (k, x = 50, o = {}) => Object.assign(spawn(k), { x, y: 0, hp: 1e9, mhp: 1e9, dr: 0 }, o);
describe('天賦內容', () => {
  it('95 個重要天賦：名字與效果都不重複', () => {
    expect(notes.map(n => n.n).sort()).toEqual(NOTE.flat().map(n => n[0]).sort());
    expect(new Set(NOTE.flat().map(n => JSON.stringify(n[2]))).size).toBe(95);
    // 主要效果（第一個鍵）也不重複
    expect(new Set(NOTE.flat().map(n => n[2][0][0])).size).toBe(95);
  });
  it('星座至少 64 種，同一種最多 4 座，附近沒有一樣的', () => {
    const kind = c => JSON.stringify(c.st.filter(([k]) => !/^t(lv|sk)_/.test(k)).map(([k]) => k)) + (c.mix ? 'm' : N[c.c].s), m = new Map();
    for (const c of CL) m.set(kind(c), [...m.get(kind(c)) || [], c]);
    expect(m.size).toBeGreaterThanOrEqual(64);
    for (const [k, a] of m) { expect(a.length, k).toBeLessThanOrEqual(4); a.forEach((x, i) => a.slice(i + 1).forEach(y => expect(Math.hypot(N[x.c].x - N[y.c].x, N[x.c].y - N[y.c].y), k).toBeGreaterThan(300))); }
  });
  it('每種狀態與資源都有 3 個以上產生、3 個以上收益，分散在 3 個以上扇區', () => {
    const src = [...N.map(n => [n.s, n.st || []]), ...CL.map(c => [N[c.c].s, c.st])];
    for (const [r, [p, g]] of Object.entries(ROLE)) for (const [w, ks] of [['產生', p], ['收益', g]]) {
      const hit = src.filter(([, st]) => st.some(([k, v]) => ks.includes(k) && v > 0));
      expect(hit.length, r + w).toBeGreaterThanOrEqual(3);
    }
    for (const [r, ks] of Object.entries(ROLE)) expect(new Set(src.filter(([, st]) => st.some(([k]) => ks.flat().includes(k))).map(([s]) => s)).size, r).toBeGreaterThanOrEqual(3);
  });
  it('每個效果都有說明文字，而且戰鬥程式真的有用到', () => {
    const code = fs.readFileSync('src/game.js', 'utf8');
    for (const [k] of [...NOTE.flat().map(n => n[2]), ...COND.flat(), ...MIX.flat(), ...KS2.map(n => n[1])].flat()) {
      if (k.startsWith('x_')) continue; expect(ST[k], k).toBeTruthy();
      if (!k.startsWith('dmg_')) expect(code.includes('P.' + k) || code.includes(`P['${k}']`), k).toBe(true);
    }
    expect([...FIXK].filter(k => !ST[k])).toEqual([]);
  });
  it('每個重要天賦單獨點亮都能正常戰鬥', () => {
    for (const n of notes) {
      setup(['slash', 'shot', 'skel', 'trail', 'weak', 'counter'], [n.n]); G.d = 4; G.lt = 59;
      for (let i = 0; i < 180; i++) step(1 / 60);
      expect(Number.isFinite(G.hp) && Number.isFinite(G.mhp) && G.E.every(e => Number.isFinite(e.hp)), n.n).toBe(true); expect(G.kills + G.hc, n.n).toBeGreaterThan(0);
    }
  }, 60000);
});
describe('天賦機制', () => {
  it('破甲：連續命中同一個敵人越來越痛', () => {
    setup(['slash'], ['破甲']); G.E = []; P.crit = -100; const e = foe('boss'), s = G.slots[0], a = hit(e, 10, s, s.ef); let b; for (let i = 0; i < 12; i++) b = hit(e, 10, s, s.ef);
    expect(b).toBeGreaterThan(a * 1.2);
  });
  it('裂骨造成流血；傳染把毒傳開；冰爆引爆', () => {
    setup(['slash'], ['裂骨', '傳染', '冰爆']); P.bld_ring = P.ps_spread = P.ch_blast = 100; G.E = [];
    const e = foe('fast'), o = foe('fast', 70), s = G.slots[0]; hit(e, 1, s, s.ef); expect(e.bdT).toBeGreaterThan(G.t);
    e.psT = G.t + 3; e.psN = 5; e.psd = 1; e.ch = 1; e.hp = 0; kill(e, s.ef); expect(o.psN).toBe(5); expect(G.expQ).toContain(e);
    const k = G.kills; kill(e, s.ef); expect(G.kills).toBe(k); // 同一隻不會死兩次
  });
  it('壁壘的護盾期間不受傷，屹立加護甲，衰弱有上限', () => {
    const take = f => { setup(['skel']); f(); G.E = []; for (let i = 0; i < 5; i++) foe('tank', 20, { spd: 0, dmg: 5 }); G.spawnAcc = -99; G.t = 5; step(1 / 60); return G.dmgIn; };
    const base = take(() => {}); expect(base).toBeGreaterThan(0); expect(take(() => { P.block = 6; G.t = 0; })).toBeGreaterThan(0);
    expect(take(() => { P.sur_arm = 5; })).toBeLessThan(base); expect(take(() => { P.en_dmg = 500; }) / base).toBeCloseTo(0.6, 2);
    setup(['skel']); P.block = 1; G.E = []; foe('tank', 20, { spd: 0, dmg: 5 }); G.t = 0; step(1 / 60); expect(G.dmgIn).toBe(0);
  });
  it('增殖：累積擊殺後多一個召喚物', () => {
    setup(['skel'], ['增殖']); const n = G.Mn.length; G.kw = 199; kill(foe('fast', 300, { hp: 0 }), null); step(1 / 60); expect(G.Mn.length).toBe(n + 1);
  });
});
describe('敵人數量', () => {
  it('越深越多但有上限，少掉的數量換成強度', () => {
    let p = 0; for (const d of [0, 2, 5, 10, 20, 40, 80]) { const [n, q] = crowd(d, 0, 0); expect(n).toBeGreaterThan(p); expect(n).toBeLessThan(RMAX + 0.01); expect(n * q).toBeCloseTo(1.6 + 1.2 * d); p = n; }
  });
  it('打不死敵人時，場上也不會超過上限', () => {
    setup(['slash']); G.god = 1; G.slots = []; G.d = 40; G.L = 41; for (let i = 0; i < 40 * 60; i++) { G.lt = 50; step(1 / 60); } expect(G.E.length).toBeLessThanOrEqual(CAP + 3); expect(Math.max(...G.E.map(e => e.mg || 0))).toBe(6);
  });
});

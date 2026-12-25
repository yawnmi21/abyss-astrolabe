// 階段 4：輔助升星、標籤共鳴、寶石盤、換層奇遇
import { describe, it, expect, beforeEach } from 'vitest';
import { SK, SKK, SU, SUK } from '../src/skills.js';
import { COPY, RESO, copies, resoLv, resoN, starOf } from '../src/reso.js';
import { PRICE, bleed, buyGem, hit, hooks, kill, leaveEnc, makeCards, meet, moveSup, moveTo, newSlot, openBox, pickMod, pickSk, recalc, resoAfter, spawn, startRun, step, supTo, waiting } from '../src/game.js';
hooks.showOv = () => {};
beforeEach(() => { S.hero = 'blood'; S.meta = {}; S.routes = {}; S.tal = {}; S.unl = [...SKK, ...SUK]; G = null; startRun(1, 0); G.silent = true; G.E = []; G.slotN = 6; });
const put = (id, ...sup) => { const s = newSlot(id); s.sup = sup; return s; };
// 湊出某個標籤剛好 n 顆：主技能最多 6 個，不夠再插輔助
const board = (r, n) => {
  const main = SKK.filter(k => !SK[k].pas && r.tags.some(t => SK[k].tags.includes(t))).slice(0, Math.min(n, 5)); G.slots = main.map(k => put(k));
  for (const u of SUK) { if (resoN(G.slots)[RESO.indexOf(r)] >= n) break; if (SU[u].tags && r.tags.some(t => SU[u].tags.includes(t)) && !SU[u].risk) { const s = G.slots.find(s => s.sup.length < 3 && SU[u].tags.some(t => SK[s.id].tags.includes(t))); if (s) s.sup.push(u); } }
  G.sdr = 0; recalc(); return resoN(G.slots)[RESO.indexOf(r)];
};
const foe = (x = 50) => { const e = spawn('elite'); e.x = x; e.y = 0; e.hp = e.mhp = 1e9; e.k = 0; return e; };
describe('標籤共鳴', () => {
  it('3／5／7 顆各升一階', () => { expect([2, 3, 4, 5, 6, 7, 9].map(resoLv)).toEqual([0, 1, 1, 2, 2, 3, 3]); });
  for (const r of RESO) it(`${r.nm}：3、5、7 顆依序生效`, () => {
    const val = n => { expect(board(r, n)).toBe(n); return { p: r.st.map(l => l.map(([k]) => P[k])), rx: r.tags.map(t => G.rx[t]) }; };
    const a = val(2), b = val(3), c = val(5), d = val(7);
    r.st[0].forEach(([k, v], i) => expect(b.p[0][i] - a.p[0][i]).toBeCloseTo(v));
    if (r.st[1].length) r.st[1].forEach(([k, v], i) => expect(c.p[1][i] - b.p[1][i]).toBeCloseTo(v)); else { expect(b.rx[0]).toBe(undefined); c.rx.forEach(x => expect(x).toBe(1.2)); }
    r.st[2].forEach(([k, v], i) => expect(d.p[2][i] - c.p[2][i]).toBeCloseTo(v));
  });
  it('沒有技能標籤的輔助也算：附火、點燃算燎原，強化不算', () => {
    const f = RESO.findIndex(r => r.id === 'fire'), n = (...s) => resoN([put('shot', ...s)])[f];
    expect([n(), n('addfire'), n('addfire', 'ignite'), n('amp')]).toEqual([0, 1, 2, 0]);
  });
  it('7 顆的行為：凍住、毒爆、流血疊層、分裂、餘波', () => {
    G.slots = [put('shot'), put('nova')]; recalc(); const [sh, nv] = G.slots; Object.assign(P, { re_frz: 1, re_psx: 1, re_bld: 1, bld: 1000 });
    const e = foe(); hit(e, 1, nv, nv.ef); expect(e.frz).toBeGreaterThan(G.t); e.frz = 0; hit(e, 1, nv, nv.ef); expect(e.frz).toBe(0);
    for (let i = 0; i < 8; i++) hit(e, 1, nv, nv.ef); expect(e.bdN).toBe(5);
    G.expQ.length = 0; e.psT = G.t + 1; e.hp = 0; kill(e, null); expect(G.expQ).toContain(e);
    const proj = RESO.find(r => r.id === 'proj'), area = RESO.find(r => r.id === 'area');
    board(proj, 7); expect(G.slots[0].ef.fork).toBe(1); board(area, 7); expect(G.slots[0].ef.pulse).toBe(1); expect(sh.ef.fork).toBeFalsy();
  });
});
describe('升星與寶石盤', () => {
  it('第 2 顆升 2 星、第 4 顆升 3 星，效果 ×1／×1.5／×2；滿了就不再出現', () => {
    G.slots = [put('nova', 'wide')]; G.slotN = 1; const s = G.slots[0], ar = () => { recalc(); return s.ef.area; };
    const a = ar(), v = []; for (let i = 0; i < 3; i++) { expect(supTo('wide').up).toBe(1); G.sko = { o: [{ k: 'su', id: 'wide' }], src: 'lv' }; pickSk(0); v.push([copies(s, 'wide'), starOf(s, 'wide'), ar()]); }
    expect(s.sup).toEqual(['wide']); expect(v.map(x => x.slice(0, 2))).toEqual([[2, 2], [3, 2], [4, 3]]); expect(v[0][2] / a).toBeCloseTo(1.5); expect(v[2][2] / a).toBeCloseTo(2);
    expect(supTo('wide')?.up).toBeFalsy(); expect(copies(s, 'wide')).toBe(COPY);
  });
  it('移動輔助會帶著星數，插不下的不能移', () => {
    G.slots = [put('nova', 'wide', 'haste'), put('slash'), put('shot')]; const [a, b, c] = G.slots; a.cp = { wide: 2 };
    expect(moveTo(a, 'wide')).toEqual([b]); expect(moveSup(a, 'wide', c)).toBe(false); expect(moveSup(a, 'wide', b)).toBe(true);
    expect(a.sup).toEqual(['haste']); expect(starOf(b, 'wide')).toBe(2); expect(copies(a, 'wide')).toBe(1);
  });
  it('選卡預覽的共鳴顆數和拿完一樣', () => {
    G.slots = [put('nova', 'wide'), put('shot')]; G.slotN = 3; recalc();
    for (let i = 0; i < 80 && !G.dead; i++) { const o = makeCards('lv'); if (!o.length) break; const c = o[0], want = resoAfter(c); G.sko = { o, src: 'lv' }; pickSk(0); expect(resoN(G.slots)).toEqual(want); }
  });
});
describe('換層奇遇', () => {
  beforeEach(() => { G.slots = [put('nova', 'wide'), put('shot')]; recalc(); });
  it('守燈給星屑、逐暗加收穫、聽潮遇見奇遇並暫停', () => {
    G.offer = { i: 0 }; pickMod(0); expect(G.xs).toBe(5); const w = G.rw; G.offer = { i: 0 }; pickMod(1); expect(G.rw - w).toBeCloseTo(0.3); expect(G.enc).toBeFalsy();
    G.offer = { i: 0 }; pickMod(2); expect(G.enc).toBeTruthy(); expect(waiting()).toBe(true); leaveEnc(); expect(waiting()).toBe(false);
  });
  it('熄燈沒有詞綴、少拿星塵；添油詞綴 ×2、主技能 +1 級；重新整理後還是同樣的選項', () => {
    const w = G.rw, n = G.mods.length, l = G.slots.map(s => s.lv); G.offer = { i: 0, a: 1 }; pickMod(2); expect(G.mods.length).toBe(n); expect(G.rw).toBeCloseTo(w - 0.15); expect(G.enc).toBeFalsy();
    G.offer = { i: 0, a: 2 }; const v = G.mv.spd; pickMod(2); expect(G.mv.spd - v).toBeCloseTo(0.2); expect(G.slots.map(s => s.lv)).toEqual(l.map(x => x + 1)); expect(G.enc).toBeFalsy();
  });
  it('沉船商人：三顆寶石，星屑不夠不能買', () => {
    meet('ship'); expect(G.enc.o.length).toBe(3); expect(G.enc.o.every(c => c.k !== 'up')).toBe(true); const c = G.enc.o[0], p = PRICE[(SK[c.id] || SU[c.id]).r];
    G.xs = p - 1; expect(buyGem(0)).toBe(false); G.xs = p; expect(buyGem(0)).toBe(true); expect(G.xs).toBe(0); expect(G.slots.some(s => s.id === c.id || s.sup.includes(c.id))).toBe(true);
  });
  it('無名祭壇：最大生命 ×0.85，輔助升一星', () => { G.hp = G.mhp; const h = G.mhp; meet('altar'); expect(bleed(0)).toBe(true); expect(G.mhp / h).toBeCloseTo(0.85); expect(starOf(G.slots[0], 'wide')).toBe(2); expect(G.enc).toBe(null); });
  it('封燈之匣：打倒 4 隻精英才給寶石，沒有普通的', () => {
    hooks.drawSk = () => {}; G.silent = false; meet('box'); openBox(); const b = G.E.filter(e => e.bx); expect(b.length).toBe(4);
    b.slice(0, 3).forEach(e => { e.hp = 0; kill(e, null); }); expect(G.sko).toBeFalsy(); b[3].hp = 0; kill(b[3], null); expect(G.sko.src).toBe('box'); expect(G.sko.o.every(c => (SK[c.id] || SU[c.id]).r !== 'c')).toBe(true); delete hooks.drawSk;
  });
});

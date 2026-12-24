// 技能平衡量測（調整用）：ZS 主技能、ZU 輔助、ZR 真實整局；值是分片，例如 ZS=0/8 OUT=結果.json npx vitest run test/bal.tune.test.js
import { it } from 'vitest';
import fs from 'fs';
import { hooks, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { SK, SKK, SUK } from '../src/skills.js';
hooks.showOv = () => {};
const REF = ['homing', 'chain', 'nova', 'orb'], ENV = process.env;
export function run(id, { hero, L, boss, sec = 40, lv = 10, sup = [] }) {
  S.hero = hero; S.meta = {}; S.routes = {}; S.unl = [...SKK, ...SUK]; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'refine', 'hxp', 'mc']) S[k] = {};
  G = null; startRun(0); G.silent = G.defer = true;
  const mk = x => Object.assign(newSlot(x), { lv, sup: [] });
  G.slots = REF.map(mk); let t = null; if (id) { t = Object.assign(mk(id), { sup }); G.slots.push(t); }
  // 測的技能剛好是參考技能時：分開記帳
  G.slotN = G.slots.length; G.L = L; recalc();
  const dup = REF.includes(id); let b;
  if (boss) { b = spawn('boss'); b.hp = b.mhp = 1e13; }
  let en = 0, n = 0, ref0 = null, cnt = 0;
  for (let i = 0; i < sec * 60; i++) {
    G.lt = 0; G.hp = G.mhp; if (boss) { G.spawnAcc = -99; G.eliteT = 99; G.E = G.E.filter(e => e === b); b.hp = 1e13; }
    G.xp = 0; step(1 / 60); n++; en += G.E.length;
    if (i === 10 * 60) ref0 = { ...G.ds };
  }
  const d = k => (G.ds[k] || 0) - (ref0[k] || 0), tot = Object.keys(G.ds).reduce((a, k) => a + d(k), 0);
  const half = dup ? d(id) / 2 : 0, refs = REF.reduce((a, k) => a + d(k), 0) - half;
  const di = Object.values(G.di).reduce((a, b) => a + b, 0) / G.mhp;
  const r = { me: tot - refs, refs, di, tot, en: en / n, kills: G.kills, per: REF.map(d) }; G = null; return r;
}
it.skipIf(!ENV.ZP)('probe', () => {
  const o = []; const t0 = Date.now();
  for (const hero of ['blood', 'lamp']) for (const L of [3, 5, 7, 9, 11]) { const t = Date.now(), r = run(null, { hero, L }); o.push(`${hero} L${L} en ${r.en.toFixed(0)} per ${r.per.map(x => (x / r.refs).toFixed(2))} ${Date.now() - t}ms`); }
  for (const hero of ['blood', 'lamp']) { const r = run(null, { hero, L: 5, boss: 1 }); o.push(`${hero} boss per ${r.per.map(x => (x / r.refs).toFixed(2))}`) }
  fs.writeFileSync(ENV.OUT, o.join('\n'));
}, 600000);

const EN = { few: { L: 5 }, mid: { L: 7 }, many: { L: 9 }, boss: { L: 5, boss: 1 } };
it.skipIf(!ENV.ZS)('skills', () => {
  const [i, n] = ENV.ZS.split('/').map(Number), ids = ['', ...SKK].filter((_, j) => j % n === i), out = {};
  for (const id of ids) { out[id] = {}; for (const hero of ['blood', 'lamp']) for (const e in EN) { const rs = []; for (let s = 0; s < 3; s++) rs.push(run(id, { hero, sec: 60, ...EN[e] })); const m = k => rs.reduce((a, r) => a + r[k], 0) / 3; out[id][hero + '_' + e] = { me: m('me'), refs: m('refs'), di: m('di'), en: m('en'), sd: Math.max(...rs.map(r => r.me)) / Math.max(1, Math.min(...rs.map(r => r.me))) }; }
    fs.writeFileSync(ENV.OUT, JSON.stringify(out)); }
}, 1800000);
import { player, sim } from './sim.js';
import { SU } from '../src/skills.js';
it.skipIf(!ENV.ZU)('supports', () => {
  const [i, n] = ENV.ZU.split('/').map(Number), ids = SKK.filter((_, j) => j % n === i), out = {};
  for (const id of ids) { if (id === 'mirror') continue; const o = out[id] = { b: {}, s: {} };
    const go = (sup, c = 1) => { const q = {}; for (const e of ['mid', 'boss']) { let me = 0, refs = 0, di = 0; for (let s = 0; s < c; s++) { const r = run(id, { hero: 'lamp', sec: 50, sup, ...EN[e] }); me += r.me; refs += r.refs; di += r.di; } q[e] = [me / refs, refs / c, di / c]; } return q; };
    o.b = go([], 4);
    for (const u of SUK) { if (SU[u].tags && !SU[u].tags.some(t => SK[id].tags.includes(t))) continue; o.s[u] = go([u]); }
    const v = u => (o.s[u].mid[0] / o.b.mid[0]) ** .65 * (o.s[u].boss[0] / Math.max(1e-6, o.b.boss[0])) ** .35;
    const top = Object.keys(o.s).filter(u => u !== 'lone').sort((a, b) => v(b) - v(a)); o.t4 = top.slice(0, 4); o.top = go(o.t4, 3);
    fs.writeFileSync(ENV.OUT, JSON.stringify(out)); }
}, 3000000);
it.skipIf(!ENV.ZR)('real', () => {
  const [h, k] = ENV.ZR.split(':'), acc = {}, wins = [];
  const HIGH = { meta: { dmg: 20, hp: 20, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true };
  for (let r = 0; r < +k; r++) { let last = {}, f = 0; const p = player(0);
    const hand = () => { p(); if (++f % 300) return; const n = G.slots.length; if (n > 2) { const d = {}; let tot = 0; for (const s of G.slots) { d[s.id] = (G.ds[s.id] || 0) - (last[s.id] || 0); tot += d[s.id]; } if (tot > 0) for (const s of G.slots) { const a = acc[s.id] || (acc[s.id] = [0, 0, 0]); a[0]++; a[1] += d[s.id] / tot * n; a[2] += s.lv; } } last = { ...G.ds }; };
    const q = sim(h, 1200, { ...HIGH, map: 5, tier: 10, hand, fate: r % 3 }); wins.push((q.win ? 'W' : 'x') + q.layer); fs.writeFileSync(ENV.OUT, JSON.stringify({ acc, wins })); }
}, 3000000);

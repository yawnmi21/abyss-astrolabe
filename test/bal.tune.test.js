// 技能平衡量測（調整用，平常跳過）：ZT 單一技能、ZK 試算倍率、ZB 整套流派、ZW 真實整局、ZU 輔助；用法見 技能平衡架構.md
import { it } from 'vitest';
import fs from 'fs';
import { hooks, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { SK, SKK, SUK } from '../src/skills.js';
hooks.showOv = () => {};
const REF = ['homing', 'chain', 'nova', 'orb'], ENV = process.env;
export function run(id, { hero, L, boss, sec = 40, lv = 10, sup = [], noRef = null }) {
  hero = stand(hero); S.hero = hero; S.meta = {}; S.routes = {}; S.unl = [...SKK, ...SUK]; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'refine', 'hxp', 'mc']) S[k] = {};
  G = null; startRun(0); G.silent = G.defer = true;
  const mk = x => Object.assign(newSlot(x), { lv, sup: [] });
  G.slots = REF.filter(k => k !== noRef).map(mk); let t = null; if (id) { t = Object.assign(mk(id), { sup }); G.slots.push(t); }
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
import { HE, SU, fits } from '../src/skills.js';
import { STARF } from '../src/reso.js';
// 站位只看英雄專屬技能是不是近戰；都用提燈人、只換站位，排除英雄自帶的加成
const stand = h => { HE.lamp.sig = h === 'near' ? 'slash' : 'homing'; return h === 'near' || h === 'away' ? 'lamp' : h; };
it.skipIf(!ENV.ZU)('supports', () => {
  const [i, n] = ENV.ZU.split('/').map(Number), ids = SKK.filter((_, j) => j % n === i), out = {};
  for (const id of ids) { if (id === 'mirror') continue; const o = out[id] = { b: {}, s: {} };
    const go = (sup, c = 1) => { const q = {}; for (const e of ['mid', 'boss']) { let me = 0, refs = 0, di = 0; for (let s = 0; s < c; s++) { const r = run(id, { hero: 'lamp', sec: 50, sup, ...EN[e] }); me += r.me; refs += r.refs; di += r.di; } q[e] = [me / refs, refs / c, di / c]; } return q; };
    o.b = go([], 4);
    for (const u of ENV.US ? ENV.US.split(',') : SUK) { if (!fits(u, id)) continue; o.s[u] = go([u]); }
    const v = u => (o.s[u].mid[0] / o.b.mid[0]) ** .65 * (o.s[u].boss[0] / Math.max(1e-6, o.b.boss[0])) ** .35;
    const top = Object.keys(o.s).filter(u => u !== 'lone').sort((a, b) => v(b) - v(a)); if (!ENV.US) { o.t4 = top.slice(0, 4); o.top = go(o.t4, 3); }
    fs.writeFileSync(ENV.OUT, JSON.stringify(out)); }
}, 3000000);
it.skipIf(!ENV.ZR)('real', () => {
  const [h, k] = ENV.ZR.split(':'), acc = {}, wins = [];
  const HIGH = { meta: { dmg: 20, hp: 20, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true };
  for (let r = 0; r < +k; r++) { let last = {}, f = 0; const p = player(0);
    const hand = () => { p(); if (++f % 300) return; const n = G.slots.length; if (n > 2) { const d = {}; let tot = 0; for (const s of G.slots) { d[s.id] = (G.ds[s.id] || 0) - (last[s.id] || 0); tot += d[s.id]; } if (tot > 0) for (const s of G.slots) { const a = acc[s.id] || (acc[s.id] = [0, 0, 0]); a[0]++; a[1] += d[s.id] / tot * n; a[2] += s.lv; } } last = { ...G.ds }; };
    const q = sim(h, 1200, { ...HIGH, map: 5, tier: 10, hand, fate: r % 3 }); wins.push((q.win ? 'W' : 'x') + q.layer); fs.writeFileSync(ENV.OUT, JSON.stringify({ acc, wins })); }
}, 3000000);
// 流派：同類型的主技能隨機組 5 個，從歸墟之下第 1 層打到死。SU._t_技能 是試算用的倍率
export const TYPE = {
  melee: ['orb', 'nova', 'slash', 'whirl', 'quake', 'frostcleave', 'thunderstomp', 'flamespin', 'reaper', 'dash', 'bladestorm', 'frostorb', 'ballorb', 'voidmoon', 'fireaura', 'frostaura', 'trail', 'counter', 'frostarmor', 'vengeance'],
  far: ['shot', 'boomer', 'homing', 'icelance', 'fireball', 'venom', 'spear', 'barrage', 'shadowknife', 'rift', 'chain', 'searbeam', 'frostchain', 'vine', 'prism', 'hook'],
  minion: ['skel', 'totem', 'turret', 'ballista', 'fireelem', 'golem', 'wisps', 'wolves', 'spider'],
  ground: ['rain', 'poison', 'meteor', 'spike', 'cloud', 'blackhole', 'beam', 'stormaura', 'rot'],
};
// 新技能還沒列進來的，照標籤歸類
for (const k of SKK) if (!Object.values(TYPE).flat().includes(k) && !SK[k].pas && !['deathburst', 'critbolt', 'combo', 'mirror', 'mark', 'weak'].includes(k)) { const t = SK[k].tags, has = (...x) => x.some(y => t.includes(y)); TYPE[has('ring', 'orbit', 'aura') ? 'melee' : has('minion') ? 'minion' : has('proj', 'chain') ? 'far' : 'ground'].push(k); }
// 倍率檔：{技能:[傷害, 首領]}
const B0 = Object.fromEntries(SKK.map(k => [k, SK[k].base])), K0 = Object.fromEntries(SKK.map(k => [k, SK[k].bk || 1]));
const setM = (k, m, b) => { SK[k].base = B0[k] * m; SK[k].bk = K0[k] * b; };
const tuned = f => { if (f) { const t = JSON.parse(fs.readFileSync(f, 'utf8')); for (const k in t) if (!ENV.SKIP?.split(',').includes(k)) setM(k, ...t[k]); } };
export function build(ids, hero) {
  hero = stand(hero); S.hero = hero; S.meta = { dmg: 20, hp: 20 }; S.routes = {}; S.unl = [...SKK, ...SUK]; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'refine', 'hxp', 'mc']) S[k] = {};
  G = null; startRun(0); G.silent = G.defer = true; G.slots = ids.map(x => Object.assign(newSlot(x), { lv: 3, sup: [] })); G.slotN = 5; recalc();
  let lv = 1, di = 0, hurt = 0, n = 0; const by = {};
  for (let i = 0; i < 1500 * 60 && !G.dead; i++) { const L = G.L; step(1 / 60); if (G.dead) break; if (G.lv !== lv) { lv = G.lv; for (const s of G.slots) s.lv = 3 + Math.floor(lv / 3); recalc(); } n++; di += G.dmgIn / G.mhp; hurt += G.dmgIn > 0; by[L] = (by[L] || 0) + G.dmgIn / G.mhp; }
  const r = { L: G.L, t: G.t, dps: di / n * 3600, hurt: hurt / n, kills: G.kills, by, src: { ...G.di } }; G = null; return r;
}
it.skipIf(!ENV.ZB)('builds', () => {
  tuned(ENV.TUNED); const [ty, hero, k] = ENV.ZB.split(':'), out = []; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < +k; i++) { const p = [...TYPE[ty.split('+')[0]]], q = ty.includes('+') ? [...TYPE[ty.split('+')[1]]] : p, ids = []; while (ids.length < 5) { const a = ids.length % 2 ? q : p; ids.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); } out.push({ ids, ...build(ids, hero) }); fs.writeFileSync(ENV.OUT, JSON.stringify(out)); }
}, 3000000);

// 主技能逐一量：近戰站位 near、遠程站位 away；跟參考技能同名時，參考技能先拿掉，避免記在一起
const EV = { few: { L: 5 }, mid: { L: 7 }, many: { L: 8 }, boss: { L: 5, boss: 1 } };
it.skipIf(!ENV.ZT)('solo', () => {
  tuned(ENV.TUNED); const [i, n] = ENV.ZT.split('/').map(Number), out = {}, base = {};
  for (const h of ['near', 'away']) for (const e in EV) for (const nr of [null, ...REF]) { const rs = [0, 1, 2, 3].map(() => run(null, { hero: h, sec: 60, noRef: nr, ...EV[e] })); base[h + e + nr] = rs.reduce((a, r) => a + r.refs, 0) / 4; if (!nr) out[h + '_' + e] = { di: rs.reduce((a, r) => a + r.di, 0) / 4 }; }
  for (const id of SKK.filter((_, j) => j % n === i)) { const o = out[id] = {}, nr = REF.includes(id) ? id : null, sup = [];
    for (const h of ['near', 'away']) for (const e in EV) { let me = 0, refs = 0, di = 0, N = 5; for (let s = 0; s < N; s++) { const r = run(id, { hero: h, sec: 60, sup, noRef: nr, ...EV[e] }); me += r.me / N; refs += r.refs / N; di += r.di / N; }
      // 以四個參考技能的總和當 1；首領戰沒有搶怪，參考技能多出來的傷害算給它（增傷、感電）
      const b = base[h + e + nr], full = base[h + e + 'null']; o[h + '_' + e] = e === 'boss' ? (me + Math.max(0, refs - b)) / full : me / refs * b / full; o[h + '_' + e + '_di'] = di; }
    fs.writeFileSync(ENV.OUT, JSON.stringify(out)); }
}, 3000000);
it.skipIf(!ENV.ZH)('heroes hurt', () => {
  const HIGH = { meta: { dmg: 20, hp: 20, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true };
  HE.lamp.sig = 'homing'; let d = 0, r = 0, n = 0; const p = player(0), hand = () => { p(); d += G.dmgIn ? G.dmgIn / G.mhp : 0; n++; };
  const w = []; for (let i = 0; i < 4; i++) { const q = sim(ENV.ZH, 1200, { ...HIGH, map: 5, tier: 10, hand, fate: i % 3 }); w.push((q.win ? 'W' : 'x') + q.cause); }
  fs.writeFileSync(ENV.OUT, `${ENV.ZH} ${(d / n * 3600 * 100).toFixed(0)}% 生命/分 ${w}`);
}, 3000000);
// 試算：每個技能要乘多少，才會到「類型 × 稀有度」的目標。KT 例如 melee:1.2,far:0.9,minion:1,ground:1；VUL 是每個近戰技能多受的傷害 %
const W = { few: 0.25, mid: 0.25, many: 0.15 }, KR = { c: 1, r: 1.15, l: 1.35 }, NOBOSS = [], TRG = ['deathburst', 'critbolt', 'combo', 'mirror'];
it.skipIf(!ENV.ZK)('solve', () => {
  const [i, n] = ENV.ZK.split('/').map(Number), KT = Object.fromEntries(ENV.KT.split(',').map(x => x.split(':')).map(([a, b]) => [a, +b])), M = ENV.MED ? JSON.parse(fs.readFileSync(ENV.MED, 'utf8')) : { few: 0.093, mid: 0.269, many: 0.278, boss: 0.356 }, // 沒給就用 2026-12-24 的中位數當 1
     out = {}, base = {};
  const ty = id => Object.keys(TYPE).find(t => TYPE[t].includes(id)) || 'ground', all = [...Object.values(TYPE).flat(), ...TRG, 'mark', 'weak'];
  const B = (h, e, nr) => base[h + e + nr] ||= [0, 1, 2, 3].reduce((a) => a + run(null, { hero: h, sec: 60, noRef: nr, ...EV[e] }).refs, 0) / 4;
  for (const id of all.filter((_, j) => j % n === i)) {
    const t = ty(id), h = t === 'melee' ? 'near' : 'away', nr = REF.includes(id) ? id : null, T = KT[t] * KR[SK[id].r], nb = NOBOSS.includes(id); let mo = 1, bo = 1, first = null;
    const ev = N => { setM(id, mo, bo); const v = {}; for (const e in EV) { let me = 0, refs = 0; for (let s = 0; s < N; s++) { const r = run(id, { hero: h, sec: 60, noRef: nr, ...EV[e] }); me += r.me / N; refs += r.refs / N; }
      const b = B(h, e, nr), f = B(h, e, null); v[e] = Math.max(0.03, (e === 'boss' ? (me + Math.max(0, refs - b)) / f : me / refs * b / f) / M[e]); }
      // 怪少時敵人走不到近戰身邊，近戰不看這一項
      const w = t === 'melee' ? { mid: 0.4, many: 0.25 } : W, c = Object.keys(w).reduce((a, e) => a * v[e] ** (w[e] / 0.65), 1); return { c, b: v.boss, s: nb ? c : c ** 0.65 * v.boss ** 0.35 }; };
    for (let k = 0; k < +(ENV.IT ?? 4); k++) { const q = ev(4); first ||= q; const br = nb ? 1 : Math.min(2, Math.max(0.5, q.b / q.c)), dc = nb ? T : T / br ** 0.35, db = T * br ** 0.65, cl = (x, a, b) => Math.min(b, Math.max(a, x));
      const f = cl((dc / q.c) ** 1.1, 0.4, 3); mo = cl(mo * f, 0.3, 4); if (!nb) bo = cl(bo * cl(db / q.b / f, 0.3, 3), 0.3, 8); }
    setM(id, 1, 1); setM(id, mo, bo); out[id] = { t, T, m: [mo, nb ? 1 : bo], was: first || ev(1), now: ev(5) }; setM(id, 1, 1); fs.writeFileSync(ENV.OUT, JSON.stringify(out));
  }
}, 3000000);
// 真實整局：TUNED 有給就把傷害倍率乘進主技能（專屬技能不動，首領倍率不含在內）
it.skipIf(!ENV.ZW)('real win', () => {
  tuned(ENV.TUNED); for (let i = 0; i < 97 * +(ENV.PART || 0); i++) Math.random(); // 每份用不同的亂數
  const HIGH = { meta: { dmg: 20, hp: 20, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 8, hole: 8, gale: 8, umbra: 8, prism: 8, abyss: 8 }, full: true }, o = [];
  for (let i = 0; i < +(ENV.N || 12); i++) { const p = player(0), q = sim(ENV.ZW, 1200, { ...HIGH, map: 5, tier: 10, hand: p, fate: i % 3 }); o.push(q.win ? 1 : 0); }
  fs.writeFileSync(ENV.OUT, `${ENV.ZW} ${[0, 1, 2].map(f => o.filter((_, i) => i % 3 === f).reduce((a, b) => a + b, 0)).join(' ')} ${o.length / 3}`);
}, 3000000);
// ---- 以下由 test/bal.mjs（npm run bal）呼叫 ----
// 輔助：各挑 4 個能插的主技能，量 1 星與 3 星的傷害倍率
it.skipIf(!ENV.CS)('check supports', () => {
  const [i, n] = ENV.CS.split('/').map(Number), out = {}, base = {}, skip = [...REF, 'mirror', 'deathburst', 'critbolt', 'combo'], E2 = { mid: { L: 7 }, boss: { L: 5, boss: 1 } };
  const go = (id, sup, c) => { const v = [0, 0]; for (let k = 0; k < c; k++) Object.values(E2).forEach((e, j) => { const r = run(id, { hero: 'lamp', sec: 45, sup, ...e }); v[j] += r.me / r.refs / c; }); return v; };
  for (const u of SUK.filter((_, j) => j % n === i)) { const F = SKK.filter(k => fits(u, k) && !SK[k].pas && !skip.includes(k)), ids = [...new Set([0, 1, 2, 3].map(k => F[Math.floor((k + 0.5) * F.length / 4)]))].filter(Boolean); if (!ids.length) continue;
    const gm = [1, 2].map(f => { let p = 0; for (const id of ids) { const b = base[id] ||= go(id, [], 3); STARF[1] = f; const r = go(id, [u], 1); STARF[1] = 1; p += 0.65 * Math.log(Math.max(1e-3, r[0] / b[0])) + 0.35 * Math.log(Math.max(1e-3, r[1] / Math.max(1e-6, b[1]))); } return Math.exp(p / ids.length); });
    out[u] = gm; }
  fs.writeFileSync(ENV.OUT, JSON.stringify(out));
}, 3000000);
// 整局：通關率約一半的養成。每位英雄走遍八個扇區，輪流換宿命、換層選項；一半只湊共鳴，一半挑配合扇區的寶石
const FIT = ['ring', 'proj', 'area', 'curse', 'minion', 'aura', 'area', 'crit'];
it.skipIf(!ENV.CG)('check games', () => {
  const [i, n, N] = ENV.CG.split('/').map(Number), out = {}, home = Object.fromEntries(Object.keys(HE).map(h => [h, HE[h].sec])), jobs = [];
  for (let k = 0; k < N; k++) for (let s = 0; s < 8; s++) for (const h in HE) jobs.push([h, s, k]);
  for (let q = 0; q < 97 * i; q++) Math.random();
  for (const [h, s, k] of jobs.filter((_, j) => j % n === i)) { HE[h].sec = s; const f = (s + k) % 3;
    const r = sim(h, 1200, { meta: { dmg: 10, hp: 10, xp: 5, tsm: 10, tcl: 10, res: 10 }, glyphs: { blaze: 1, hole: 1, gale: 1, umbra: 1, prism: 1, abyss: 1 }, full: true, map: 5, tier: 10, hand: player(f, k % 2 ? FIT[s] : 'reso'), fate: f });
    const o = out[h + s] ||= [0, 0]; o[0] += r.win ? 1 : 0; o[1]++; HE[h].sec = home[h]; }
  fs.writeFileSync(ENV.OUT, JSON.stringify(out));
}, 3000000);

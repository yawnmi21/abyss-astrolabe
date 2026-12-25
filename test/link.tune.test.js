// 輔助 × 主技能：每個效果單獨加上去，同一組亂數跑兩次，結果一模一樣就是沒作用（調整用，平常跳過）
// 用法：LK=0/8 OUT=檔案 npx vitest run test/link.tune.test.js
import { it, vi } from 'vitest';
vi.hoisted(() => { const f = Math.random; globalThis.__r = null; Math.random = () => (globalThis.__r || f)(); });// 遊戲在載入時就記住 Math.random，要先換掉才能固定亂數
import fs from 'fs';
import { hooks, newSlot, recalc, spawn, startRun, step } from '../src/game.js';
import { SK, SKK, SU, SUK, fits } from '../src/skills.js';
hooks.showOv = () => {};
const ENV = process.env, rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 正面效果放大，才分得出「有作用」與「誤差」
const BIG = { more: 2, spd: 100, area: 120, proj: 6, pierce: 6, chain: 6, orb: 4, minion: 4, cd: 0.4, ign: 100, chill: 100, shock: 100, psn: 100, bld: 100, crit: 80, critm: 300, leech: 5, explode: 100, cast: 1, near: 3, far: 3, exec: 3, boss: 3, lmore: 20, mv: 3, stl: 3, kcast: 100, tcrit: 100, tlink: 100, ttime: 1, kcd: 1, bspd: 100, lspd: 100, thunder: 100, frz: 50, psz: 20, prng: 2, abd: 20, grow: 50, cdur: 100, cfx: 3, retrig: 100, lv: 8, xpk: 200, shk: 100, lowm: 3, nihil: 100, feast: 1, igm: 4, psm: 4, bdm: 4 };
const NEED = { igm: { ign: 60 }, igsp: { ign: 60 }, shsp: { shock: 60 }, psm: { psn: 60 }, pssp: { psn: 60 }, bdm: { bld: 60 }, frsh: { frz: 60 } };
export function run(id, sup, mode, seed, sec = 20) {
  globalThis.__r = rng(seed); const r2 = rng(seed + 99);
  S.hero = 'lamp'; S.unl = [...SKK, ...SUK]; for (const k of ['tal', 'imp', 'mast', 'gsock', 'rsock', 'glyphs', 'refine', 'hxp', 'mc', 'meta', 'routes']) S[k] = {};
  G = null; startRun(0); G.silent = G.defer = true; G.L = 20; G.T = 0;
  // 搭配的技能：衝鋒（衝鋒施放）、連鎖閃電（共振、觸發、鏡像）
  const mates = ['dash', 'chain', 'nova'].filter(k => k !== id).slice(0, 2);
  G.slots = [id, ...mates].map(k => Object.assign(newSlot(k), { lv: 5, sup: [] })); G.slots[0].sup = sup; G.slotN = 3; recalc(); for (const k of ['fire', 'cold', 'light', 'chaos', 'phys']) P['dmg_' + k] = { fire: 40, cold: 60, light: 80, chaos: 100, phys: 20 }[k]; // 屬性加成不同，看得出轉換與附加
  G.slots[0].kc = 500;
  const sp = mode === 'B', acc = { raw: 0, heal: 0, st: 0, hits: 0 }, sig = []; const sl = G.slots[0]; let b = null;
  hooks.hitFx = (e, v, cr, s) => { if (s === sl || s.as === id) { acc.raw += v; acc.hits++; } };
  for (let i = 0; i < 60 * sec; i++) {
    if (i === 200) { G.bossUp = 0; G.lt = 61; } else { G.lt = 0; G.bossUp = 1; } G.bossN = 99; G.d = 19; acc.xp = (acc.xp || 0) + G.xp; G.xp = 0; G.spawnAcc = -99; G.eliteT = 99; G.still = i % 240 < 90; if (G.still) G.mvg = 0;
    if (!b || b.hp <= 0) { b = spawn('boss'); b.x = 150; b.y = 60; b.lb = 0; } b.hp = b.mhp = 1e12; b.enr = 1; b.sum = -1e9; b.dmg = 0;
    G.E = G.E.filter(e => e === b || Math.hypot(e.x, e.y) < 420);
    while (G.E.length < 45) { const a = r2() * 6.283, r = 40 + r2() * 340; spawn('n', Math.cos(a) * r, Math.sin(a) * r); const e = G.E.at(-1); e.ty = 'n'; e.hp = e.mhp = sp ? 1e9 : 250 * (0.3 + r2()); e.spd = 14; e.dmg = 2; e.xp = 1; e.dr = 0; }
    // 狀態照固定時間表硬塞，讓「對某狀態敵人」的輔助有目標
    if (i % 30 === 0) G.E.forEach((e, j) => { const k = (j + i / 30) % 9; if (k === 0) e.ch = 0.4; if (k === 1) { e.ig = 0.4; e.igd = 1; } if (k === 2) e.sh = 0.4; if (k === 3) { e.psT = G.t + 0.4; e.psN = 1; e.psd = 1; } if (k === 4 && e !== b) e.frz = G.t + 0.4; if (k === 5) { e.bdT = G.t + 0.4; e.bdd = 1; } if (k === 6) { e.cuT = G.t + 0.4; e.cuE = 1.3; } if (sp && e !== b) e.hp = e.mhp * [1, 0.6, 0.2][j % 3]; });
    G.god = 1; if (i === 200) for (const e of G.E) if (e !== b) e.dmg = 0; G.hp = Math.max(1, G.mhp * (i % 360 < 180 ? 0.4 : 0.9)); const h0 = G.hp; step(1 / 60); G.E = G.E.filter(e => e.k !== 2 || e === b); G.Tl = []; if (!G || G.dead) throw Error('dead ' + id); acc.heal += Math.max(0, G.hp - h0); acc.sh = G.shards;
    if (i % 60 === 59) { acc.st += G.E.filter(e => e.ig > 0 || e.ch > 0 || e.sh > 0 || e.frz > G.t || e.psT > G.t || e.bdT > G.t).length; sig.push(acc.heal.toFixed(4), acc.xp.toFixed(3), G.kills, G.shards, G.xp.toFixed(3), G.E.reduce((a, e) => a + e.x + e.y * 3 + (e === b ? 0 : e.hp), 0).toFixed(4), Object.values(G.ds).reduce((a, v) => a + v, 0).toFixed(4)); }
  }
  acc.kills = G.kills; acc.tot = Object.values(G.ds).reduce((a, v) => a + v, 0); acc.own = G.ds[id] || 0; hooks.hitFx = null; globalThis.__r = null; G = null; return { ...acc, sig: sig.join() };
}
it.skipIf(!ENV.LK)('link', () => {
  const [i, n] = ENV.LK.split('/').map(Number), out = {}, avg = (rs, k) => rs.reduce((a, r) => a + r[k], 0) / rs.length;
  const go = (id, sup) => ['K', 'B'].map(m => { const rs = [1].map(s => run(id, sup, m, s * 1009)); return { sig: rs.map(r => r.sig).join('|'), ...Object.fromEntries(['raw', 'heal', 'st', 'hits', 'kills', 'tot', 'own', 'sh', 'xp'].map(k => [k, avg(rs, k)])) }; });
  for (const id of SKK.filter((_, j) => j % n === i)) {
    const o = out[id] = {}, base = go(id, []), keys = {};
    for (const u of SUK) if (fits(u, id)) for (const k in SU[u].m) { const v = SU[u].m[k]; if (k === 'cd' && v > 1 || ['area', 'spd', 'minion'].includes(k) && v < 0 || k === 'more' && v < 1) continue; (keys[k === 'addel' || k === 'cvt' ? k + ':' + v : k] ||= []).push(u); }
    for (const kk in keys) { const [k, v] = kk.split(':'); SU._t = { nm: 't', m: { ...(NEED[k] || {}), [k]: v || BIG[k] || SU[keys[kk][0]].m[k] } }; const r = go(id, ['_t']), bs = NEED[k] ? (SU._t = { nm: 't', m: NEED[k] }, go(id, ['_t'])) : base;
      o[kk] = { u: keys[kk], same: r.every((x, j) => x.sig === bs[j].sig), ...Object.fromEntries(r.flatMap((x, j) => ['raw', 'heal', 'st', 'hits', 'kills', 'tot', 'sh', 'xp'].map(m => ['KB'[j] + m, +(x[m] / (bs[j][m] || 1)).toFixed(3)]))) }; }
    delete SU._t; o._b = base.map(({ sig, ...x }) => x); fs.writeFileSync(ENV.OUT, JSON.stringify(out));
  }
}, 3000000);

// 兩顆一起插：可能互相抵銷、撞上限、互相觸發的輔助兩兩配對。LP=0/12 OUT=檔案；one＝加了第二顆結果完全沒變，r＝對單插較強那顆的倍率，e＝兩顆相乘的預期達成率
const PAIR = 'steady,crit,lethal,tcrit,ttime,pulse2,kcast,tlink,hcast,pain,dcast,echo,twincast,echoproj,reap,frost,scorch,galv,melt,void,addfire,addcold,addphys,linger,scorchearth,pulse,grav,pierce,chainp,forkp,ret,spiral,home,allshot,multi,bigshot,longshot,near,snipe,moving,charge,grow,thrive,stack,elite,legion,over,store,quick,narrow,wideplus,lone,thunder,burst,cull,leech,feast,freeze,icecrack,ignmax,ignite,wildfire,reson,orbs,tboss,hunt'.split(',');
const PSK = ['homing', 'shot', 'slash', 'nova', 'chain', 'orb', 'turret', 'skel', 'mark', 'counter', 'mirror', 'fireaura', 'poison', 'icelance'];
it.skipIf(!ENV.LP)('pair', () => {
  const [i, n] = ENV.LP.split('/').map(Number), out = {}; let c = 0;
  for (const id of PSK) {
    const L = PAIR.filter(u => fits(u, id)), jobs = []; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (c++ % n === i) jobs.push([L[a], L[b]]);
    const memo = {}, go = sup => memo[sup.join('+')] ||= ['K', 'B'].map(m => { try { return run(id, sup, m, 1009, 10); } catch (e) { return { err: String(e.message).slice(0, 60), sig: 'x', raw: 0, kills: 0 }; } });
    const z = go([]);
    for (const [a, b] of jobs) { const A = go([a]), B = go([b]), X = go([a, b]); const same = Y => X.every((x, j) => x.sig === Y[j].sig);
      out[`${id} ${a}+${b}`] = { err: X.find(x => x.err)?.err, one: same(A) && !same(z) ? b : same(B) ? a : 0, r: X.map((x, j) => +(x.raw / Math.max(A[j].raw, B[j].raw, z[j].raw, 1)).toFixed(2)), e: X.map((x, j) => +(x.raw * z[j].raw / (A[j].raw * B[j].raw || 1)).toFixed(2)) }; }
  }
  fs.writeFileSync(ENV.OUT, JSON.stringify(out));
}, 3000000);
// npm run bal 用：指定的技能或輔助，逐一和能配的另一半比，列出完全沒作用的組合。LN=a,b LI=0/8
it.skipIf(!ENV.LN)('new', () => {
  const [i, n] = ENV.LI.split('/').map(Number), out = {}, live = u => Object.keys(SU[u].m).some(m => !['still', 'sdr'].includes(m)), // 純減傷的在這裡量不到
    pairs = ENV.LN.split(',').flatMap(x => SK[x] ? SUK.filter(u => fits(u, x)).map(u => [x, u, x]) : SKK.filter(k => fits(x, k)).map(k => [x, x, k])).filter(([, u]) => live(u));
  for (const [x, u, id] of pairs.filter((_, j) => j % n === i)) if (['K', 'B'].every(m => run(id, [], m, 1009, 10).sig === run(id, [u], m, 1009, 10).sig)) (out[x] ||= []).push(x === u ? id : u);
  fs.writeFileSync(ENV.OUT, JSON.stringify(out));
}, 3000000);

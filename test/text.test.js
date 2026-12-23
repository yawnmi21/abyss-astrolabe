// 文字規範：格式統一、代價放最後、上限與例外放說明頁（局外局內架構.md 第八節）
import { describe, it, expect } from 'vitest';
import { FLV, ST, XN, descStat, isCost } from '../src/text.js';
import { HE, MODS, PACT, SK, SU } from '../src/skills.js';
import { KS5, KSA, KSF } from '../src/talents.js';
import { MUT, N } from '../src/tree.js';
import { DOMAIN } from '../src/domain.js';
import { MAPS, TIERS } from '../src/maps.js';
import { RESO } from '../src/reso.js';
import { ENC, TD, TH } from '../src/game.js';
import { rHelp } from '../src/ui/help.js';
import { rHero } from '../src/ui/hero.js';
import { rMeta } from '../src/ui/meta.js';
import { SKV, openSheet, rSkill } from '../src/ui/skill.js';
import { TV, tInfo } from '../src/ui/tree.js';
import { hooks, meet, newSlot, offerGem, offerMod, recalc, startRun, waiting } from '../src/game.js';
import '../src/ui/run.js';
import { closePause, openPause } from '../src/ui/pause.js';
const eff = {}; const put = (k, s) => { eff[k] = s; };
for (const k in SK) put('SK.' + k, SK[k].d); for (const k in SU) put('SU.' + k, SU[k].d);
for (const K of [KSF, KS5, KSA]) K.forEach(x => put('基石.' + x[0], x[2]));
for (const h in DOMAIN) DOMAIN[h].forEach(r => put('宿命.' + r.f[0], r.f[2]));
for (const h in HE) { put('覺醒.' + HE[h].awk[0], HE[h].awk[1]); HE[h].pt.forEach(p => put(`${h}.${p[0]}`, p[1])); }
RESO.forEach(r => r.d.forEach((d, i) => put(r.nm + i, d))); for (const k in MUT) put('質變.' + k, MUT[k][1]); for (const k in ENC) put('奇遇.' + k, ENC[k][1]);
MODS.concat(PACT).forEach(m => put('詞綴.' + m[0], m[0])); TIERS.slice(1).forEach(t => put('光譜.' + t.nm, t.d));
const stat = {}; for (const k in ST) stat['ST.' + k] = descStat(k, 5); for (const k in XN) stat[k] = descStat(k, 1.2);
describe('文字規範', () => {
  it('不用分號、括號補充、空泛的字，也沒有沒代入的數字', () => {
    const bad = Object.entries({ ...eff, ...stat }).filter(([, s]) => /[；（）。]|\{v\}|undefined|NaN|大幅|強力|額外|立刻|但是|不過|受到的傷害 [−×+]|範圍[內外]的敵人/.test(s));
    expect(bad).toEqual([]);
  });
  it('條件寫成「條件：效果」，不用逗號接', () => { expect(Object.entries({ ...eff, ...stat }).filter(([, s]) => /(時|中|敵人)，/.test(s))).toEqual([]); });
  it('代價一律排在最後', () => {
    const bad = Object.entries(eff).filter(([, s]) => { const c = s.split('・').map(isCost), i = c.indexOf(true); return i >= 0 && c.slice(i).includes(false); });
    expect(bad).toEqual([]);
  });
  it('代價判斷', () => {
    for (const s of ['傷害 ×0.8', '範圍 −30%', '受傷 ×1.2', '受傷 +30%', '冷卻時間 ×2', '無法暴擊', '召喚物 −1']) expect(isCost(s), s).toBe(true);
    for (const s of ['傷害 ×1.4', '所有冷卻 −1 秒', '冷卻時間 ×0.7', '敵人受傷 +20%', '敵人傷害 −5%', '擊殺時：冷卻 −0.3 秒', '敵人移動速度 ×0.85', '傷害隨機 −20%～+30%']) expect(isCost(s), s).toBe(false);
  });
  it('暫停頁：移輔助、結束這局要確認，獎勵照算', () => {
    S.hero = 'ash'; startRun(1, 0); const a = newSlot('nova'), b = newSlot('slash'); a.sup = ['wide']; G.slots = [a, b]; G.slotN = 3; recalc(); G.shards = 40; const had = S.shards, q = s => document.querySelector(s);
    openPause(); q('#pz [data-mv]').click(); q('#pz [data-mt]').click(); expect([a.sup, b.sup]).toEqual([[], ['wide']]);
    q('#pzq').click(); expect(G.dead).toBeFalsy(); q('.dlg .btn.s').click(); expect(q('.dlg')).toBeNull(); expect(G.dead).toBeFalsy();
    q('#pzq').click(); q('.dlg .btn:last-child').click(); expect(G.dead).toBe(true); expect(waiting()).toBe(false); expect(q('#ov .rh').textContent).toBe('撤離'); expect(S.shards).toBeGreaterThan(had); G = null;
  });
  it('意象最多 8 個字；基石、宿命、覺醒、地圖、奇遇、共鳴都有', () => {
    for (const k in FLV) expect(FLV[k].replace(/[，。]/g, '').length, k).toBeLessThanOrEqual(8);
    const need = [...N.filter(n => n.t === 'key').map(n => n.n), ...KSA.map(k => k[0]), ...Object.values(DOMAIN).flat().map(r => r.f[0]), ...Object.values(HE).map(h => h.awk[0]), ...MAPS.slice(1).map(m => m.nm), ...Object.values(ENC).map(e => e[0]), ...RESO.map(r => r.nm), '守燈', '逐暗', '聽潮', '歸墟之下'];
    expect(need.filter(n => !FLV[n])).toEqual([]);
  });
  it('說明頁每一頁都畫得出來，光譜數值跟遊戲一致', () => {
    const el = document.getElementById('hp'); rHelp(); const ks = [...el.querySelectorAll('[data-h]')].map(b => b.dataset.h); expect(ks.length).toBe(6);
    for (const k of ks) { el.querySelector(`[data-h="${k}"]`).click(); expect(el.textContent, k).not.toMatch(/undefined|NaN|\{v\}/); if (k === 'map') expect(el.textContent).toContain(`怪物生命 ×${TH}・傷害 ×${TD}`); }
  });
  it('每一頁、每個天賦節點、每種選項都畫得出來', () => {
    const ok = (id, k) => { const t = document.getElementById(id).textContent; expect(t.length, k).toBeGreaterThan(4); expect(t, k).not.toMatch(/undefined|NaN|\{v\}/); };
    S.unl = [...Object.keys(SK), ...Object.keys(SU)]; S.glyphs = { blaze: 2, hole: 1 }; S.abyss = { ash: 25, twin: 25, blood: 25 }; S.mc = { ash: [0, 3, 3, 3, 3, 3] }; S.dust = 999;
    for (const h in HE) { S.hero = h; S.hxp[h] = 1490; for (const n of N) { TV.sel = n.id; tInfo(); ok('tinfo', h + n.id); } } TV.sel = -1;
    rHero(); ok('he', 'hero'); rMeta(); ok('me', 'meta');
    S.hero = 'ash'; startRun(1, 0); const a = newSlot('nova'); a.sup = ['wide', 'conc']; a.cp = { wide: 2 }; G.slots = [a, newSlot('slash')]; G.slotN = 3; recalc();
    openPause(); ok('pz', 'pause'); expect(waiting()).toBe(true); closePause(); expect(waiting()).toBe(false); for (const t of ['deck', 'main', 'sup', 'seal']) { SKV.tab = t; rSkill(); ok('sk', t); }
    for (const id of [...Object.keys(SK), ...Object.keys(SU)]) { openSheet(id); ok('sheet', id); }
    G.silent = false; offerGem('boss'); ok('skoffer', 'gem'); expect(document.querySelectorAll('#skoffer .by').length).toBe(0); G.xs = 5; const id = G.sko.o[0].id; hooks.drawSk(); document.querySelector('#skoffer .bx').click(); expect(G.ban.has(id)).toBe(true); G.sko = null; G.oq = [];
    for (const k in ENC) { meet(k); ok('skoffer', k); G.enc = null; } offerMod(); ok('offer', 'mod'); G = null; hooks.drawSk();
  });
});

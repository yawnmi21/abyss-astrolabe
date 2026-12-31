// 星譜（技能牌組）、星譜等級、三選一、天賦路線加權
import { describe, it, expect, beforeEach } from 'vitest';
import { SK, SKK, SU, SUK, DECK_MAX, GEM_LV, SELL, SLOT_LV, deckLv, deckMul, fits, supTags } from '../src/skills.js';
import { deck, deckAdd, deckFull, deckPool, decks, isSig, unl } from '../src/save.js';
import { advice } from '../src/ui/run.js';
import { banSk, endRun, flushOffers, hooks, levelUp, makeCards, offerGem, pickMod, pickSk, rerollSk, resoAfter, sellSk, sockets, startRun, supSlot, swTo, tagW, takeCard, waiting } from '../src/game.js';
import { copies, resoN } from '../src/reso.js';
hooks.showOv = () => {};
const ALL = SKK.filter(k => !SK[k].ab);
beforeEach(() => { S.hero = 'ash'; S.decks = {}; S.dk = {}; S.unl = [...ALL, ...SUK]; S.meta = {}; S.routes = {}; G = null; });
describe('星譜（技能牌組）', () => {
  it('只加權、不限制寶石池；等級越高出現率越高，最多 ×2', () => {
    expect(deckMul({ xp: 0 })).toBe(1.5); expect(deckMul({ xp: 999 })).toBeCloseTo(2);
    S.dk.ash = 0; const d = deck('ash'); expect(deckPool('ash')).toBe(null);
    const mains = ALL.filter(k => !isSig(k)); d.xp = 999; d.su = SUK.slice(0, DECK_MAX.su); d.sk = mains.slice(0, DECK_MAX.sk - 1);
    expect(deckFull(d)).toBe(false); expect(deckPool('ash')).toBe(null);// 少一個就不生效
    d.sk = mains.slice(0, DECK_MAX.sk); expect(deckFull(d)).toBe(true); startRun(1, 0);
    let hit = 0, all = 0; for (let i = 0; i < 600; i++) for (const c of makeCards('lv')) if (c.k === 'su') { all++; if (d.su.includes(c.id)) hit++; }
    S.dk.ash = -1; startRun(1, 0); let h0 = 0, a0 = 0; for (let i = 0; i < 600; i++) for (const c of makeCards('lv')) if (c.k === 'su') { a0++; if (d.su.includes(c.id)) h0++; }
    expect(hit / all).toBeGreaterThan(h0 / a0 * 1.3); expect(hit).toBeLessThan(all); expect(DECK_MAX.su).toBe(35);
  });
  it('輔助篩選標籤：每顆至少一個，每個標籤都不會太多', () => {
    const n = {}; for (const u of SUK) { const t = supTags(u); expect(t.length, u).toBeGreaterThan(0); for (const g of t) n[g] = (n[g] || 0) + 1; }
    expect(Math.max(...Object.values(n))).toBeLessThan(SUK.length / 4);
    expect(supTags('ignite')).toEqual(['fire']); expect(supTags('haste')).toEqual(['spd']); expect(supTags('amp')).toEqual(['dmg']); expect(supTags('instup')).toContain('dmg');
  });
  it('打完一局星譜加經驗', () => {
    S.dk.ash = 1; const d = deck('ash'); d.sk = ALL.filter(k => !isSig(k)); d.su = SUK.slice();
    startRun(1, 0); G.silent = true; G.t = 610; endRun(); expect(d.xp).toBe(3);
  });
  it('卡片不重複、輔助一定插得上；有空槽時一定有主技能', () => {
    startRun(1, 0); G.silent = true;
    for (let i = 0; i < 200; i++) { const o = makeCards(i % 2 ? 'boss' : 'lv'); expect(o.length).toBeGreaterThanOrEqual(3); expect(new Set(o.map(c => c.k + c.id)).size).toBe(o.length); for (const c of o) if (c.k === 'su') expect(supSlot(c.id)).toBeTruthy(); }
    G.slotN = 2; for (let i = 0; i < 100; i++) expect(makeCards('lv').some(c => c.k === 'sk')).toBe(true);
    const w0 = tagW('shot'); P.dmg_proj = 80; expect(tagW('shot')).toBeGreaterThan(w0); P.dmg_proj = 9999; expect(tagW('shot')).toBe(1.5);
  });
  it('技能槽照本局等級開；每 5 級選一次，選之前暫停', () => {
    hooks.drawSk = () => {}; startRun(1, 0);
    const seen = []; while (G.lv < 34) { levelUp(); if (G.lv % GEM_LV === 0) { expect(waiting()).toBe(true); seen.push(G.lv); while (G.sko) pickSk(0); } if (SLOT_LV.includes(G.lv)) expect(G.slotN).toBe(SLOT_LV.indexOf(G.lv) + 2); }
    expect(seen).toEqual([5, 10, 15, 20, 25, 30]); expect(G.slotN).toBe(6); expect(waiting()).toBe(false);
    delete hooks.drawSk;
  });
  it('重抽 2 次免費，之後花星屑；排除的不再出現', () => {
    hooks.drawSk = () => {}; startRun(1, 0); offerGem('boss');
    rerollSk(); rerollSk(); expect(G.rr).toBe(2); rerollSk(); expect(G.rr).toBe(2);
    G.xs = 35; rerollSk(); expect(G.xs).toBe(25); rerollSk(); expect(G.xs).toBe(5);
    const id = G.sko.o[0].id; banSk(0); expect(G.xs).toBe(0); expect(G.ban.has(id)).toBe(true);
    for (let i = 0; i < 200; i++) expect(makeCards('boss').some(c => c.id === id && c.k !== 'up')).toBe(false);
    delete hooks.drawSk;
  });
  it('技能槽滿了不會換掉原本的；未解鎖的主技能只解鎖', () => {
    S.hero = 'lamp'; S.fav = []; S.mc = { lamp: [0, 0, 0, 0, 0, 0] }; hooks.drawSk = () => {}; startRun(1, 0); G.slotN = 5;
    for (const id of ['rain', 'orb', 'skel', 'totem']) takeCard({ k: 'sk', id });
    const ids = () => G.slots.map(s => s.id).join(), b = ids(); expect(G.slots.length).toBe(5);
    for (const src of ['lv', 'boss', 'box', 'ship']) for (let i = 0; i < 200; i++) for (const c of makeCards(src)) if (c.k === 'sk') expect(b).toContain(c.id);
    takeCard({ k: 'sk', id: 'shot' }); expect(ids()).toBe(b);
    S.unl = S.unl.filter(k => k !== 'whirl'); let seen = 0; for (let i = 0; i < 2000; i++) if (makeCards('boss').some(c => c.id === 'whirl')) seen++;
    expect(seen).toBeGreaterThan(0); takeCard({ k: 'sk', id: 'whirl' }); expect(unl('whirl')).toBe(true); expect(ids()).toBe(b);
    delete hooks.drawSk; S.mc = {};
  });
  it('輔助孔全滿才給可替換的輔助：換掉指定那顆、從 1 星開始；自動選擇不替換', () => {
    S.hero = 'lamp'; hooks.drawSk = () => {}; startRun(1, 0); G.slotN = 2; takeCard({ k: 'sk', id: 'rain' });
    for (let i = 0; i < 50; i++) expect(makeCards('lv').some(c => c.rp)).toBe(false);
    for (let n = 0; n < 40 && G.slots.some(s => s.sup.length < sockets(s)); n++) { const s = G.slots.find(s => s.sup.length < sockets(s)); s.sup.push(SUK.find(u => fits(u, s.id) && !['lone', 'steady'].includes(u) && !G.slots.some(x => x.sup.includes(u)))); }
    let c; for (let i = 0; i < 50; i++) { const o = makeCards(i % 2 ? 'boss' : 'lv'), r = o.filter(x => x.rp); expect(r.length).toBe(1); expect(o.length).toBeLessThanOrEqual(4); c = r[0]; }
    for (const x of ['ship', 'box']) expect(makeCards(x).some(k => k.rp)).toBe(false);
    const l = swTo(c.id), t = l[l.length - 1], n = t[0].sup.length, at = t[0].sup.indexOf(t[1]); t[0].cp = { [t[1]]: 4 }; G.sko = { o: [c], src: 'lv' }; const want = resoAfter({ ...c, to: t }); pickSk(0, t);
    expect(t[0].sup[at]).toBe(c.id); expect(t[0].sup.length).toBe(n); expect(copies(t[0], c.id)).toBe(1); expect(t[0].cp[t[1]]).toBeUndefined(); expect(resoN(G.slots)).toEqual(want);
    const b = JSON.stringify(G.slots.map(s => s.sup)); G.sko = { o: makeCards('lv').filter(x => x.rp), src: 'lv' }; flushOffers(); expect(JSON.stringify(G.slots.map(s => s.sup))).toBe(b);
    delete hooks.drawSk;
  });
  it('可以換成星屑；沒有寶石可選時也給星屑', () => {
    hooks.drawSk = () => {}; startRun(1, 0); offerGem('lv'); const n = G.slots.length; sellSk(); expect([G.xs, G.sko, G.slots.length, waiting()]).toEqual([SELL, null, n, false]);
    G.ban = new Set([...SKK, ...SUK]); for (const s of G.slots) s.lv = 40; offerGem('lv'); expect([G.xs, G.sko]).toEqual([SELL * 2, null]);
    delete hooks.drawSk;
  });
});
it('這局的寶石加進星譜：先放沒收滿的那副，不會自動改成使用中，不重複、不超過上限', () => {
  S.hero = 'lamp'; S.unl = [...SKK, ...SUK]; S.decks = {}; S.dk = {}; const free = SKK.filter(k => !isSig(k));
  expect(deckAdd('lamp', free.slice(0, 2), SUK.slice(0, 3))).toBe(0); expect(S.dk.lamp).toBe(undefined); expect(decks('lamp')[0].sk).toEqual(free.slice(0, 2));
  expect(deckAdd('lamp', free, SUK)).toBe(0); expect(decks('lamp')[0].sk.length).toBe(Math.min(free.length, DECK_MAX.sk)); expect(new Set(decks('lamp')[0].su).size).toBe(DECK_MAX.su);
  expect(deckAdd('lamp', free.slice(0, 1), [])).toBe(1); for (const d of decks('lamp').slice(1)) { d.sk = free.slice(0, DECK_MAX.sk); d.su = SUK.slice(0, DECK_MAX.su); } expect(deckAdd('lamp', free, SUK)).toBe(-1);
});
it('結算建議：只列針對最大傷害來源、這局沒帶的輔助；通關時不說', () => {
  S.unl = [...SUK]; const L = { di: { ranged: 80, contact: 20 }, su: [] }; expect(advice({ ...L, win: 1 })).toBe('');
  const a = advice(L).split('、'); expect(a[0]).toBeTruthy(); expect(advice({ ...L, su: SUK.filter(u => a.includes(SU[u].nm)) })).not.toContain(a[0]);
});

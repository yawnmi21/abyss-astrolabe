// 星譜（技能牌組）、星譜等級、三選一、天賦路線加權
import { describe, it, expect, beforeEach } from 'vitest';
import { SK, SKK, SUK, DECK_MIN, deckLv } from '../src/skills.js';
import { deck, deckMin, deckPool, isSig, unl } from '../src/save.js';
import { bossDrop, hooks, newSlot, pick3, recalc, startRun, tagW, offerSk, endRun } from '../src/game.js';
hooks.showOv = () => {};
const ALL = SKK.filter(k => !SK[k].ab);
beforeEach(() => { S.hero = 'ash'; S.decks = {}; S.dk = {}; S.unl = [...ALL, ...SUK]; S.meta = {}; S.routes = {}; G = null; });
describe('星譜（技能牌組）', () => {
  it('等級越高，最少要放的越少', () => {
    expect(deckLv({ xp: 0 })).toBe(1); expect(deckLv({ xp: 40 })).toBe(6);
    expect(DECK_MIN.sk[0]).toBeGreaterThan(DECK_MIN.sk[9]); expect(deckLv({ xp: 999 })).toBe(10); expect(DECK_MIN.sk[9]).toBeGreaterThanOrEqual(15); expect(DECK_MIN.su[9]).toBeGreaterThanOrEqual(30);
  });
  it('沒湊滿下限不套用；湊滿後只掉牌組裡的', () => {
    S.dk.ash = 0; const d = deck('ash'); d.xp = 150; d.sk = ['shot', 'chain']; d.su = SUK.slice();
    expect(deckPool('ash')).toBe(null);
    d.sk = ALL.filter(k => !isSig(k)).slice(0, deckMin(d, 'sk')); expect(deckPool('ash')).not.toBe(null);
    startRun(1, 0); G.silent = true; G.slotN = 9;
    for (let i = 0; i < 40; i++) bossDrop(true);
    for (const s of G.slots.slice(1)) expect(d.sk).toContain(s.id);
  });
  it('打完一局星譜加經驗', () => {
    S.dk.ash = 1; const d = deck('ash'); d.sk = ALL.filter(k => !isSig(k)); d.su = SUK.slice();
    startRun(1, 0); G.silent = true; G.t = 610; endRun(); expect(d.xp).toBe(3);
  });
  it('三選一不重複，天賦路線投資的標籤權重比較高', () => {
    startRun(1, 0); G.silent = true;
    const o = pick3(ALL); expect(new Set(o).size).toBe(3);
    const w0 = tagW('shot'); P.dmg_proj = 80; expect(tagW('shot')).toBeGreaterThan(w0); expect(tagW('nova')).toBe(tagW('nova'));
  });
});

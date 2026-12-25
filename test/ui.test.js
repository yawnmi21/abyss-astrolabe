// 介面：重置進度、按鈕的隱形點擊範圍
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { dnum, startRun } from '../src/game.js';
import { SAVE, save, wipe } from '../src/save.js';
import { bulk } from '../src/util.js';
describe('介面', () => {
  it('重置進度：重新整理前的自動存檔不能把舊進度寫回去', () => {
    save(); expect(localStorage.getItem(SAVE)).toBeTruthy();
    try { wipe(); } catch (e) { /* jsdom 沒有 reload */ }
    save(); expect(localStorage.getItem(SAVE)).toBe(null);
  });
  it('撐滿父層的 ::after／::before 只能用在特定按鈕，或不接點擊', () => {
    // 「.lk」是全站共用的上鎖樣式，曾經因此蓋住整個選關頁
    const css = fs.readFileSync('src/style.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const bad = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, s, b]) => /::(after|before)/.test(s) && /inset:/.test(b) && !/pointer-events:none/.test(b)).map(([, s]) => s.trim());
    expect(bad).toEqual(['.mc.ab::before', 'button.ire::after', '.hb::after']);
  });
});
it('傷害數字：短時間內同一隻合成一個，畫面上有數量上限', () => {
  S.hero = 'lamp'; S.tal = {}; startRun(1); G.silent = false; G.Dn = []; const e = { x: 0, y: 0, r: 5, k: 0 };
  dnum(e, 10, false); dnum(e, 5, true); expect(G.Dn.length).toBe(1); expect(G.Dn[0]).toMatchObject({ v: 15, cr: true });
  for (let i = 0; i < 60; i++) dnum({ x: 0, y: 0, r: 5, k: 0 }, 1, false); expect(G.Dn.length).toBe(20); dnum({ x: 0, y: 0, r: 9, k: 2 }, 1, false); expect(G.Dn.length).toBe(21); G = null;
});
it('連續強化：錢夠幾級升幾級，不超過上限；不夠一級時列出一級的價錢', () => {
  const c = l => 10 * (l + 1);
  expect(bulk(0, 1, c, 999)).toEqual([1, 10]); expect(bulk(0, 10, c, 65)).toEqual([3, 60]); expect(bulk(3, 10, c, 5)).toEqual([1, 40]); expect(bulk(8, 10, c, 1e9, 10)).toEqual([2, 190]);
});

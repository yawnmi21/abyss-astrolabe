// 介面：重置進度、按鈕的隱形點擊範圍
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { SAVE, save, wipe } from '../src/save.js';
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

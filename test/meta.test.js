// 戰報、存檔匯出匯入、下一步提示
import { beforeEach, describe, expect, it } from 'vitest';
import { endRun, hooks, startRun, step } from '../src/game.js';
import { SAVE, hasBak, lvNeed, packSave, readSave } from '../src/save.js';
import { nextSteps } from '../src/next.js';
import { rHelp } from '../src/ui/help.js';
import { reportHtml } from '../src/ui/skill.js';
import { showOv } from '../src/ui/run.js';
const xp = L => { let x = 0; for (let l = 0; l < L; l++) x += lvNeed(l); return x + 0.001; };
beforeEach(() => { S.hero = 'lamp'; S.hown = ['lamp']; S.hxp = { lamp: xp(4) }; S.tal = {}; S.imp = {}; S.mc = {}; S.meta = {}; S.shards = S.dust = 0; S.sq = []; G = null; LAST = null; hooks.showOv = () => {}; });
describe('戰報', () => {
  it('傷害記到技能上、不算溢出；受傷有來源；結算頁畫得出來', () => {
    startRun(1); G.silent = true; let killed = 0; const n = G.kills; for (let i = 0; i < 60 * 40 && !G.dead; i++) step(1 / 60); killed = G.kills - n;
    expect(killed).toBeGreaterThan(0); expect(G.ds.homing).toBeGreaterThan(0); expect(Object.keys(G.ds).filter(k => !(G.ds[k] >= 0))).toEqual([]);
    G.di = { contact: 60, boss: 40 }; endRun(); showOv('res'); const t = document.getElementById('ov').textContent; expect(t).toContain('追蹤箭'); expect(t).toContain('怪物貼身 60%');
  });
  it('只列前 5 名，其餘合併；佔比加起來 100', () => {
    const el = document.createElement('div'); el.innerHTML = reportHtml({ orb: 40, shot: 20, chain: 15, nova: 10, slash: 6, rain: 5, _ig: 4 }, {});
    expect(el.querySelectorAll('.rp').length).toBe(6); expect([...el.querySelectorAll('.rp b')].reduce((a, b) => a + parseInt(b.textContent), 0)).toBe(100);
  });
});
describe('存檔碼', () => {
  it('匯出再讀回來一樣；中文、換行都沒問題', () => { S.shards = 1234; expect(JSON.parse(readSave(packSave().replace(/(.{60})/g, '$1\n')))).toEqual(JSON.parse(JSON.stringify(S))); });
  it('壞掉、型別不對、帶標籤的都不收', () => {
    const enc = o => 'ABYSS1.' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    for (const t of ['', 'abc', 'ABYSS1.%%%', packSave().slice(0, -30), enc([]), enc({ hero: 'nobody' }), enc({ hero: 'lamp', dust: '9' }), enc({ hero: 'lamp', unl: {} }), enc({ hero: 'lamp', x: '<img src=x>' })]) expect(readSave(t), t.slice(0, 30)).toBeNull();
    expect(readSave(enc({ hero: 'lamp' }))).toBeTruthy();
  });
  it('匯入會留一份原本的進度', () => {
    S.shards = 7; const code = packSave(); S.shards = 99; rHelp(); document.querySelector('#hp [data-h="set"]').click(); document.getElementById('svt').value = code; document.getElementById('svi').click();
    try { document.querySelector('.dlg .btn:last-child').click(); } catch (e) { /* jsdom 沒有 reload */ }
    expect(JSON.parse(localStorage.getItem(SAVE)).shards).toBe(7); expect(hasBak()).toBe(true); expect(JSON.parse(localStorage.getItem(SAVE + '-bak')).shards).toBe(99); localStorage.clear();
  });
});
describe('下一步', () => {
  it('先講能馬上做的，再講最近的等級目標', () => {
    expect(nextSteps('lamp').map(x => x[1])).toEqual(['tree', 'hero']); expect(nextSteps('lamp')[1][0]).toMatch(/^Lv \d+ 開放/);
    S.hxp.lamp = xp(7); expect(nextSteps('lamp')[1][0]).toBe('Lv 8 開放特質「燈火」');
  });
  it('滿級後改講帶回英雄；全都有了就不佔位置', () => {
    S.hxp.lamp = xp(60); expect(nextSteps('lamp')[1][0]).toContain('通關透光帶'); S.mc = { lamp: [0, 0, -1, -1, -1, -1] }; expect(nextSteps('lamp')[1][0]).toBe('帶回餘燼祭司 · 還差 300 碎片');
  });
});

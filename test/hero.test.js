// 英雄解鎖、追趕、舊存檔，和提燈人的機制
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hooks, endRun, hit, mapClear, mareCap, mareN, markCap, marks, nextLayer, newSlot, recalc, spawn, startRun, step, takeCard } from '../src/game.js';
import { buyHero, chase, hown, unl } from '../src/save.js';
import { HE } from '../src/skills.js';
import { N } from '../src/tree.js';
import { resoN } from '../src/reso.js';
import { STORY, STORY_ORDER } from '../src/story.js';
import { rHero } from '../src/ui/hero.js';
hooks.showOv = () => {};
const at = (hk, hr, hb = 0) => N.find(n => n.hk === hk && n.hr === hr && (n.hb || 0) === hb).id;
const route = hr => [at('a', hr), at('b', hr), at('c', hr), at('f', hr)];
beforeEach(() => { S.hero = 'lamp'; S.hown = ['lamp']; S.mc = {}; S.hxp = { lamp: 1490 }; S.tal = {}; S.imp = {}; S.meta = {}; S.shards = 0; S.unl = []; S.abyss = {}; S.fc = {}; G = null; });
const go = ids => { S.tal = { lamp: ids }; G = null; startRun(1); G.silent = G.still = true; };
const put = (...a) => { G.slots = a.map(([id, sup]) => Object.assign(newSlot(id), { sup })); recalc(); };
describe('解鎖英雄', () => {
  it('要先通關地圖、再花碎片；兩個條件缺一不可，不會重複扣', () => {
    S.shards = 1000; expect(buyHero('ash')).toBe(false); S.mc = { lamp: [0, 0, -1, -1, -1, -1] }; S.shards = 299; expect(buyHero('ash')).toBe(false);
    S.shards = 1000; expect(buyHero('ash')).toBe(true); expect(S.shards).toBe(700); expect(hown('ash')).toBe(true); expect(buyHero('ash')).toBe(false); expect(S.shards).toBe(700); expect(S.sq).toContain('h_ash');
  });
  it('每位都有圖示、星誌；地圖由淺到深、越後面越貴', () => {
    const l = Object.entries(HE).filter(([, h]) => h.un); expect(l.length).toBe(Object.keys(HE).length - 1);
    for (const [k] of l) { expect(STORY['h_' + k]).toBeTruthy(); expect(STORY_ORDER).toContain('h_' + k); }
    const u = l.map(([, h]) => h.un); expect(u).toEqual([...u].sort((a, b) => a[0] - b[0])); expect(u).toEqual([...u].sort((a, b) => a[1] - b[1]));
  });
  it('第一次通關地圖時，結算提示可以帶回誰；第二次不提示', () => {
    go([]); mapClear(); expect(LAST.win.nh).toEqual(['ash']); go([]); mapClear(); expect(LAST.win.nh).toEqual([]);
  });
  it('英雄頁：沒帶回的不能選，條件夠了才能按', () => {
    const b = s => document.querySelector(`#he [data-${s}]`); rHero(); expect(document.querySelectorAll('#he [data-see]').length).toBe(Object.keys(HE).length); b('see="ash"').click(); expect(b('hero="ash"')).toBeNull(); expect(b('buy="ash"').disabled).toBe(true); expect(document.querySelectorAll('#he img').length).toBe(1);
    S.shards = 300; S.mc = { lamp: [0, 0, -1, -1, -1, -1] }; rHero(); b('buy="ash"').click(); document.querySelector('.dlg .btn:last-child').click(); expect(hown('ash')).toBe(true); expect(b('hero="ash"')).not.toBeNull();
  });
  it('追趕：不到最高那位一半等級，英雄經驗 ×1.5', () => {
    S.hown = ['lamp', 'ash']; expect(chase('lamp')).toBe(1); expect(chase('ash')).toBe(1.5); S.hxp.ash = 278; expect(chase('ash')).toBe(1);
    S.hxp.ash = 0; S.hero = 'ash'; G = null; startRun(1); G.t = 60; endRun(); expect(S.hxp.ash).toBeCloseTo(1.1 * 1.5);
  });
  it('舊存檔送的三位收回並歸零，只做一次；其他進度不動；照條件帶回的不受影響', async () => {
    const load = async o => { localStorage.clear(); localStorage.setItem('abyss-astro-p1', JSON.stringify(o)); vi.resetModules(); await import('../src/save.js'); return S; }, keep = S, kp = P;
    const prog = { runs: 12, treeV: 9, impV: 2, shards: 777, dust: 55, glyphs: { a: 2 }, mc: { blood: [0, 3, 1, 0, -1, -1] }, hxp: { lamp: 9, ash: 5, twin: 6, blood: 900, sleep: 7 }, tal: { lamp: [1], blood: [1, 2] }, imp: { blood: { 3: 1 } } };
    for (const old of [{ ...prog, hero: 'blood', story: [] }, { ...prog, hero: 'blood', hown: ['lamp', 'ash', 'twin', 'blood', 'sleep'], story: ['h_ash', 'h_twin', 'h_blood', 'i', 'h_sleep'] }]) {
      const raw = JSON.stringify(old), s = await load(old), paid = old.hown ? ['sleep'] : [];
      expect(s.hown).toEqual(['lamp', ...paid]); expect(s.hero).toBe('lamp'); expect(s.hxp).toEqual({ lamp: 9, sleep: 7 }); expect(s.tal).toEqual({ lamp: [1] }); expect(s.imp).toEqual({});
      expect([s.shards, s.dust, s.glyphs, s.mc.blood]).toEqual([777, 55, { a: 2 }, [0, 3, 1, 0, -1, -1]]); expect(s.story.filter(x => x.startsWith('h_'))).toEqual(paid.map(x => 'h_' + x)); expect(localStorage.getItem('abyss-astro-p1-h1')).toBe(raw);
      const again = await load({ ...s, hown: ['lamp', 'ash', 'twin', 'blood'], hxp: { ash: 50 } }); expect(again.hown.length).toBe(4); expect(again.hxp.ash).toBe(50);
    }
    let s = await load({ runs: 30, hero: 'ash', hown: ['lamp', 'ash', 'blood', 'twin'], hxp: { ash: 50 }, story: ['h_ash'] }); expect(s.hown.length).toBe(4); expect(s.hero).toBe('ash'); expect(s.hxp.ash).toBe(50); expect(s.story).toContain('h_ash');
    s = await load({}); expect(s.hown).toEqual(['lamp']); expect(s.hero).toBe('lamp'); expect(s.sq).toEqual(['i']);
    localStorage.clear(); S = keep; P = kp;
  });
});
describe('沉眠者', () => {
  const start = ids => { S.hero = 'sleep'; S.hxp.sleep = 1490; S.tal = { sleep: ids }; G = null; startRun(1); G.silent = G.still = G.god = true; G.eliteT = 1e9; G.spawnAcc = -1e9; G.E = []; G.Mn = []; };
  const foe = (k = 'tank') => { const e = spawn(k); e.x = 250; e.y = 0; e.hp = e.mhp = 1e9; e.dr = e.reg = 0; return e; };
  const doze = e => { P.slp_ch = 100; hit(e, 1, G.slots[0], G.slots[0].ef); P.slp_ch = 0; };
  const slay = () => { const e = foe(); e.slp = G.t + 9; e.hp = 1; hit(e, 1e6, G.slots[0], G.slots[0].ef); };
  it('骷髏戰士仍是地圖獎勵，不會一開始就送', () => { expect(unl('skel')).toBe(false); expect(unl('orb')).toBe(true); });
  it('沉睡：停住、受傷更多；醒來 2 秒內不再睡；首領要永眠才會睡', () => {
    start([]); G.slots[0].cd = 1e9; const e = foe(), b = foe('boss'); b.y = 200; doze(e); doze(b); expect(e.slp).toBeCloseTo(G.t + 2); expect(b.slp).toBeUndefined();
    const x = e.x; G.Mn = []; e.hp = 1e9; step(1 / 60); expect(Math.abs(e.x - x)).toBeLessThan(0.01); const u = e.slp; G.t = u + 1; doze(e); expect(e.slp).toBe(u); G.t = u + 2.1; doze(e); expect(e.slp).toBeGreaterThan(u);
    start(route(0)); const c = foe('boss'); doze(c); expect(c.slp).toBeGreaterThan(G.t); expect(c.slI - c.slp).toBe(15);
  });
  it('夢魘：睡著死掉才有，最多 6 隻、會消失；每隻減傷', () => {
    start([]); const a = foe(); a.hp = 1; P.slp_ch = -99; hit(a, 1e6, G.slots[0], G.slots[0].ef); expect(mareN()).toBe(0);
    for (let i = 0; i < 9; i++) slay(); expect(mareN()).toBe(6); recalc(); expect(mareN()).toBe(6); step(1 / 60); expect(G.hm).toBeCloseTo(1.48); for (const m of G.Mn) if (m.k === 'mare') m.l = 0.001; step(1 / 60); expect(mareN()).toBe(0);
  });
  it('百夢最多 40 隻；夢主只有一隻、越吃越強', () => {
    start(route(1)); for (let i = 0; i < 60; i++) slay(); expect(mareCap()).toBe(40); expect(mareN()).toBe(40);
    start(route(2)); for (let i = 0; i < 40; i++) slay(); expect(G.Mn.filter(m => m.k === 'mare').length).toBe(1); expect(G.lord).toBe(30); expect(mareN()).toBe(6);
  });
  it('大夢：每 20 秒全場沉睡，首領除外', () => {
    S.abyss.sleep = 25; start([N.find(n => n.hk === 'w').id]); const e = foe(), b = foe('boss'); G.awT = 19.99; step(1 / 60); expect(e.slp).toBeGreaterThan(G.t); expect(b.slp).toBeUndefined();
  });
});
describe('深淵行者', () => {
  const start = ids => { S.hero = 'walk'; S.hxp.walk = 1490; S.tal = { walk: ids }; G = null; startRun(2); G.silent = G.still = true; G.eliteT = 1e9; G.spawnAcc = -1e9; G.E = []; };
  const foe = (x = 250) => { const e = spawn('tank'); e.x = x; e.y = 0; e.hp = e.mhp = 1e9; e.dr = e.reg = 0; return e; };
  it('刻痕：從出發那層算 1 枚，每下一層 +1，有上限；傷害跟著加', () => {
    start([]); expect(marks()).toBe(1); step(1 / 60); expect(G.hm).toBeCloseTo(1.15); nextLayer(); expect(marks()).toBe(2); G.L += 50; expect(marks()).toBe(10);
    start([at('a', 0), at('b', 0, 1)]); expect(marks()).toBe(4); start(route(0)); expect(marks()).toBe(14); expect(markCap()).toBe(14);
  });
  it('碑文的生命：換層會補上；滿刻最大生命 ×0.8', () => { start([at('a', 0), at('b', 0), at('c', 0)]); const m = G.mhp; nextLayer(); expect(G.mhp).toBeGreaterThan(m * 1.02); });
  it('耳語不會蓋掉更強的詛咒；萬語死亡時傳出去', () => {
    start(route(1)); P.wsp_ch = 100; const e = foe(), o = foe(300); e.cuT = G.t + 9; e.cuE = 2; hit(e, 1, G.slots[0], G.slots[0].ef); expect(e.cuE).toBe(2); expect(e.cuT).toBe(G.t + 9);
    e.hp = 1; hit(e, 1e6, G.slots[0], G.slots[0].ef); expect(o.cuT).toBeGreaterThan(G.t); expect(o.cuE).toBeGreaterThan(1.2);
  });
  it('無影：每 12 秒有 2 秒不受傷', () => {
    start(route(2)); const e = foe(0); e.dmg = 100; G.t = 12; step(1 / 60); expect(G.dmgIn).toBe(0); G.t = 15; e.x = e.y = 0; step(1 / 60); expect(G.dmgIn).toBeGreaterThan(0);
  });
  it('歸途：每枚刻痕一道暗影', () => { S.abyss.walk = 25; start([N.find(n => n.hk === 'w').id]); G.slots[0].cd = 1e9; foe(); G.L += 3; G.awT = 9.99; step(1 / 60); expect(G.Del.length).toBe(4); });
});
describe('提燈人', () => {
  it('燈火：拿寶石才算，升級卡不算', () => {
    go([]); step(1 / 60); expect(G.hm).toBeCloseTo(1); S.unl = ['nova', 'wide']; G.slotN = 3; takeCard({ k: 'sk', id: 'nova' }); takeCard({ k: 'su', id: 'wide' }); takeCard({ k: 'up', id: 'nova' }); expect(G.gem).toBe(2); step(1 / 60); expect(G.hm).toBeCloseTo(1.2); G.gem = 99; step(1 / 60); expect(G.hm).toBeCloseTo(2.5);
  });
  it('拾星：最多的共鳴多算 1 顆；換英雄就沒有', () => {
    go([]); put(['homing', ['pierce', 'split']]); const a = resoN(G.slots); S.hero = 'ash'; const b = resoN(G.slots); S.hero = 'lamp'; expect(Math.max(...a)).toBe(Math.max(...b) + 1); expect(a.filter((x, i) => x !== b[i]).length).toBe(1);
  });
  it('專精：跟著顆數最多的共鳴走', () => { go([]); expect(G.slots[0].lv).toBe(3); put(['nova', ['chill']]); expect(newSlot('icelance').lv).toBe(newSlot('fireball').lv + 2); });
  it('回光：每層一次；不滅燈改成每 30 秒', () => {
    const low = () => { G.hp = G.mhp * 0.2; step(1 / 60); return G.hp / G.mhp > 0.4; };
    go([]); expect(low()).toBe(true); expect(low()).toBe(false); G.L++; expect(low()).toBe(true);
    go(route(2)); expect(low()).toBe(true); expect(low()).toBe(false); G.t += 31; expect(low()).toBe(true); step(1 / 60); expect(G.hm).toBeCloseTo(1.3);
  });
  it('獨明只留最多的共鳴，每顆 +6%；群星每種生效的 ×1.08', () => {
    go(route(0)); put(['homing', ['pierce', 'split']]); const n = resoN(G.slots); expect(n.filter(x => x).length).toBe(1); const k = P.x_dmg; expect(k / (1 + 0.06 * Math.max(...n))).toBeCloseTo(1);
    go(route(1)); put(['homing', ['pierce', 'split']]); const c = resoN(G.slots).filter(x => x >= 3).length; expect(c).toBeGreaterThan(0); expect(P.x_dmg).toBeCloseTo(1.08 ** c);
  });
  it('燈塔：一圈內每名敵人各中一次', () => {
    S.abyss.lamp = 25; go([N.find(n => n.hk === 'w').id]); G.awT = 7.99; G.slots[0].cd = 1e9; G.eliteT = 1e9;
    G.E = []; G.spawnAcc = -1e9; G.god = true; const es = [0.1, 1.7, 3, 4.4, 6.2].map(a => { const e = spawn('tank'); e.x = Math.cos(a) * 200; e.y = Math.sin(a) * 200; e.hp = e.mhp = 1e9; e.spd = e.dr = e.reg = 0; e.n = 0; e.last = e.hp; return e; });
    for (let i = 0; i < 90; i++) { step(1 / 60); for (const e of es) { if (e.hp < e.last - 1) e.n++; e.last = e.hp; } } expect(G.swp).toBeNull(); expect(es.map(e => e.n)).toEqual([1, 1, 1, 1, 1]);
  });
});

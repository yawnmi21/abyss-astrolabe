// 天賦樹每一顆節點點下去，都要有能按的按鈕，不然要寫出原因；做完的提示要消失
import { beforeEach, describe, expect, it } from 'vitest';
import { hooks, recommend } from '../src/game.js';
import { impCap, impUsed, lit, setRoute } from '../src/save.js';
import { canImp, lightUp, talPts } from '../src/talent.js';
import { nextSteps } from '../src/next.js';
import { N } from '../src/tree.js';
import { TV, drawTree, lockedN, tInfo } from '../src/ui/tree.js';
import { showOv } from '../src/ui/run.js';
import { go } from '../src/main.js';
Element.prototype.scrollTo = () => {};
const $ = id => document.getElementById(id), box = () => $('tinfo').textContent, open = id => { TV.sel = id; tInfo(); };
beforeEach(() => { Object.assign(S, { hero: 'lamp', hown: ['lamp'], hxp: { lamp: 278 }, mc: { lamp: [0, 1, 0, 0, -1, -1] }, tal: {}, imp: {}, routes: {}, rsel: {}, dust: 0, shards: 0, sq: [] }); G = null; TV.sel = -1; TV.goals = []; });
const fill = () => { setRoute(recommend('lamp', talPts('lamp'))); lightUp(); };
const scan = () => { const bad = []; for (const n of N) { if (lockedN(n)) continue; open(n.id); const t = box(), on = n.id === 0 || lit('lamp').includes(n.id);
  if (on ? canImp(n) && !$('iup') && !/已滿/.test(t) : !$('tlit') && !/需更換藍圖|開放|已選「/.test(t)) bad.push(`${n.t}${n.hk || ''} ${n.id} ${t.slice(0, 60)}`);
  if (on && $('iup')?.disabled && !/還差/.test(t) || $('tlit')?.disabled && !/剩 \d+ 點/.test(t)) bad.push('按鈕不能按又沒寫原因 ' + n.id); } return bad.slice(0, 5); };
describe('點節點', () => {
  it('不管點到哪一顆、在哪種狀態，都有按鈕或原因', () => {
    expect(scan()).toEqual([]); fill(); expect(lit('lamp').length).toBe(talPts('lamp')); expect(scan()).toEqual([]);
    for (const i of lit('lamp')) S.imp.lamp = { ...S.imp.lamp, [i]: 3 }; expect(scan()).toEqual([]);
    S.imp = {}; S.rsel = { lamp: 1 }; setRoute([9, 160]); expect(scan()).toEqual([]);
  });
  it('最靠近起點的本命星可以一路加到點數用完', () => {
    fill(); let k = 0; for (;;) { open(6); const b = $('iup'); if (!b || b.disabled) break; b.click(); k++; } expect(k).toBeGreaterThan(3); expect(impCap('lamp') - impUsed('lamp')).toBeLessThan(2); expect(box()).toMatch(/還差/);
  });
});
describe('點核心', () => {
  it('總覽時點核心先放大，放大後就選得到；不會一直重複放大', () => {
    const tc = $('tc'), tap = i => { const e = t => Object.assign(new Event(t), { pointerId: 1, clientX: (N[i].x - TV.x) * TV.z + 180, clientY: (N[i].y - TV.y) * TV.z + 320 }); tc.dispatchEvent(e('pointerdown')); tc.dispatchEvent(e('pointerup')); };
    tc.setPointerCapture = () => {}; tc.getBoundingClientRect = () => ({ left: 0, top: 0, width: 360, height: 640 }); for (const [k, v] of [['clientWidth', 360], ['clientHeight', 640]]) Object.defineProperty(tc, k, { value: v, configurable: true });
    fill(); TV.x = TV.y = 0; TV.z = 0.2; tap(1); expect(TV.sel).toBe(-1); expect(TV.z).toBeGreaterThan(0.4); tap(6); expect(TV.sel).toBe(6); expect($('iup').disabled).toBe(false); tap(1); expect(TV.sel).toBe(1); expect($('iup')).toBeNull();
  });
});
describe('三張藍圖', () => {
  const pick = k => { document.querySelector(`[data-rt="${k}"]`).click(); drawTree(); };
  it('空藍圖從核心重新規劃，不會接在已點亮的天賦上；換過去才退點', () => {
    fill(); drawTree(); const a = [...lit('lamp')], far = N.find(n => n.t === 'note' && n.r === 1 && !a.includes(n.id) && !a.some(i => N[i].s === n.s)); expect($('trs').textContent).toBe('藍圖123');
    open(a[0]); pick(1); expect(TV.sel).toBe(-1); expect($('tact').textContent).toMatch(/藍圖 2 · 未規劃/);
    open(far.id); expect($('tlit')).toBeNull(); expect(box()).toContain('需更換藍圖'); $('tadd').click(); drawTree(); [...$('tact').querySelectorAll('button')].find(b => b.dataset.a === 'plan').click(); drawTree();
    const r = S.routes.lamp[1]; expect(r).toContain(far.id); expect(r.length).toBeLessThan(a.length); expect(lit('lamp')).toEqual(a); expect($('tact').textContent).toMatch(/更換藍圖/);
    [...$('tact').querySelectorAll('button')].find(b => b.dataset.a === 'swap').click(); expect([...lit('lamp')].sort()).toEqual([...r].sort());
    pick(0); expect(S.routes.lamp[0]).toEqual(expect.arrayContaining(a)); S.rsel = {};
  });
});
describe('還沒開放的本命節點', () => {
  it('等級不到：只寫開放條件，不寫名字與效果；到了就正常顯示', () => {
    S.hxp.lamp = 0; const a = N.find(n => n.hk === 'a'), w = N.find(n => n.hk === 'w'); open(a.id); expect(box()).toBe('未開放英雄 Lv 5 開放關閉'); open(w.id); expect(box()).toBe('未開放歸墟第 25 層開放關閉');
    S.hxp.lamp = 278; open(a.id); expect(box()).toContain('聚光'); expect($('tlit')).not.toBeNull();
  });
  it('印記的按鈕寫清楚花多少、收回多少', () => {
    fill(); open(6); expect($('iup').textContent).toBe('強化 · 印記 −1'); $('iup').click(); expect(box()).toContain('印記 1 · 可用 '); expect($('idn').textContent).toBe('收回 · 印記 +1'); expect(box()).not.toMatch(/[★☆]|加星|一星/);
  });
});
describe('印記扣除', () => {
  it('每顆節點：都能直接強化自己，按鈕寫多少就扣多少；收回也一樣', () => {
    fill(); const num = b => +b.textContent.match(/[−+](\d+)$/)[1], used = () => impUsed('lamp'); let k = 0;
    for (const lv of [278, 100, 26]) { S.hxp.lamp = lv; for (const i of lit('lamp')) { S.imp.lamp = {}; open(i); let b = $('iup'); if (!b || b.disabled) continue;
      const n = num(b); b.click(); k++; expect(used(), 'node ' + i).toBe(n); expect(S.imp.lamp).toEqual({ [i]: 1 });
      open(i); b = $('idn'); if (b) { const u = used(), m = num(b); b.click(); expect(u - used(), 'back ' + i).toBe(m); } } }
    expect(k).toBeGreaterThan(20);
    S.hxp.lamp = 278; S.imp.lamp = {}; for (;;) { open(6); const b = $('iup'); if (b.disabled) break; const n = num(b), u = used(); b.click(); expect(used() - u).toBe(n); }
  });
});
describe('提示做完就消失', () => {
  it('點完天賦、放完印記，回到戰鬥頁提示就換掉', () => {
    const txt = () => [...document.querySelectorAll('.nxt')].map(b => b.textContent).join(); go('run'); showOv('stage'); expect(txt()).toMatch(/可點天賦/);
    go('tree'); fill(); go('run'); expect(txt()).not.toMatch(/可點天賦/); expect(txt()).toMatch(/可用印記/);
    go('tree'); for (let i = 0; i < 40; i++) { open(6); if ($('iup') && !$('iup').disabled) $('iup').click(); } open(9); if ($('iup') && !$('iup').disabled) $('iup').click(); go('run'); expect(txt()).not.toMatch(/可用印記/);
  });
  it('剩的點數哪裡都放不了時，不提示放印記', () => {
    S.tal = { lamp: [6] }; S.imp = { lamp: { 6: 3 } }; S.hxp.lamp = 100; S.mc = { lamp: [0, -1, -1, -1, -1, -1] }; S.imp.lamp[6] = impCap('lamp'); expect(nextSteps('lamp').some(x => /印記/.test(x[0]))).toBe(false);
  });
  it('藍圖全部點亮後，底部那條收起來；目標排進藍圖後也收掉', () => {
    setRoute([6, 7]); open(-1); drawTree(); expect($('tact').style.display).toBe('flex'); lightUp(); drawTree(); expect($('tact').style.display).toBe('none');
    TV.goals = [6]; TV.gk = 'lamp0'; drawTree(); expect($('tact').style.display).toBe('none'); expect(TV.goals).toEqual([]);
  });
  it('戰鬥中切頁再回來，不會跳出選關畫面', () => { go('run'); document.getElementById('v-run').classList.remove('ovon'); $('ov').innerHTML = 'x'; go('tree'); go('run'); expect($('ov').innerHTML).toBe('x'); });
});

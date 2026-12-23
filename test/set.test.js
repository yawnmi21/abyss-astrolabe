// 設定、音效、震動、切回時先暫停
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/main.js';
import { burst, dnum, endRun, hooks, startRun, waiting } from '../src/game.js';
import { opt } from '../src/save.js';
import { sfx, wake } from '../src/sfx.js';
import { closePause } from '../src/ui/pause.js';
import { rHelp } from '../src/ui/help.js';
const $$ = s => [...document.querySelectorAll(s)], tap = (k, v) => document.querySelector(`[data-o="${k}"][data-n="${v}"]`).click();
const open = () => { rHelp(); document.querySelector('#hp [data-h="set"]').click(); };
let made = 0, clock = 0;
const param = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime(v) { if (!(v > 0)) throw Error('音量與頻率不能是 0'); } });
globalThis.AudioContext = class { state = 'running'; get currentTime() { return clock; } createOscillator() { made++; return { frequency: param(), connect: x => x, start() {}, stop() {} }; } createGain() { return { gain: param(), connect: x => x }; } };
beforeEach(() => { S.set = {}; S.mc = {}; S.spd = 1; S.autoP = false; S.hero = 'lamp'; G = null; VIEW = 'run'; });
describe('設定', () => {
  it('預設值；點了就存、選中的亮起來', () => {
    open(); expect([opt('snd'), opt('bg'), opt('fx')]).toEqual([1, 1, 1]); expect($$('[data-o="spd"]').length).toBe(0); expect($$('[data-o="vib"]').length).toBe(0);
    for (const [k, v] of [['snd', 3], ['shk', 0], ['dn', 0], ['fx', 0], ['bg', 0]]) { tap(k, v); expect(opt(k)).toBe(v); expect(document.querySelector(`[data-o="${k}"].on`).dataset.n).toBe('' + v); }
    expect(JSON.parse(localStorage.getItem('abyss-astro-p1')).set).toEqual({ snd: 3, shk: 0, dn: 0, fx: 0, bg: 0 });
  });
  it('倍速與自選通關後才出現，跟戰鬥按鈕同一個值', () => {
    S.mc = { lamp: [0, 0, -1, -1, -1, -1] }; open(); tap('spd', 1.5); tap('auto', 1);
    expect(document.getElementById('b-spd').textContent).toBe('×1.5'); expect(S.autoP).toBe(true);
  });
  it('傷害數字與精簡特效', () => {
    startRun(1); const e = { x: 0, y: 0, r: 5 }; S.set.dn = 0; dnum(e, 5); expect(G.Dn.length).toBe(0); S.set.dn = 1; dnum(e, 5); expect(G.Dn.length).toBe(1);
    S.set.fx = 0; burst(0, 0, '#fff', 5); expect(G.Pt.length).toBe(0); burst(0, 0, '#fff', 24); expect(G.Pt.length).toBe(24);
  });
  it('切走時先暫停；關掉就不會', () => {
    const hide = () => document.dispatchEvent(new Event('visibilitychange')); const sp = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    startRun(1); S.set.bg = 0; hide(); expect(waiting()).toBe(false); S.set.bg = 1; hide(); expect(waiting()).toBe(true);
    expect(document.getElementById('pz').style.display).toBe('flex'); closePause(); expect(waiting()).toBe(false);
    G = null; hide(); sp.mockRestore();
  });
});
describe('音效與震動', () => {
  it('每種音都放得出來；關掉、模擬時不出聲', () => {
    wake(); clock = 5; for (const k of ['pick', 'lv', 'crit', 'boss', 'win', 'dead']) { made = 0; sfx(k); expect(made, k).toBeGreaterThan(0); }
    made = 0; sfx('crit'); expect(made).toBe(0); S.set.snd = 0; sfx('boss'); G = { silent: true }; S.set.snd = 3; sfx('win'); expect(made).toBe(0);
  });
  it('支援震動的裝置才震，而且可以關', () => {
    const v = navigator.vibrate = vi.fn(); hooks.showOv = () => {}; startRun(1); endRun(); expect(v).toHaveBeenCalledTimes(1);
    S.set.vib = 0; startRun(1); endRun(); expect(v).toHaveBeenCalledTimes(1);
    S.set.vib = 1; startRun(1); G.quit = 1; endRun(); expect(v).toHaveBeenCalledTimes(1);
    open(); expect($$('[data-o="vib"]').length).toBe(2); navigator.vibrate = undefined;
  });
});

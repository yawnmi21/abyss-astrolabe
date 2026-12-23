import { it } from 'vitest';
import fs from 'fs';
import { autoImp, autoRes, hooks, recommend, startRun, step } from '../src/game.js';
import { META } from '../src/skills.js';
import { N } from '../src/tree.js';
import { MAPN, cellOpen, mc } from '../src/maps.js';
import { lightUp, talPts } from '../src/talent.js';
import { ML, hlv, impCap } from '../src/save.js';
hooks.showOv = () => {};
// TUNE_RUN=1：新帳號從頭玩，每局打最新開放的地圖（無光），結束後把星塵花在最便宜的局外升級上。
// 英雄等級、印記、星核、技能解鎖都照真實結算累積。記錄每張地圖花幾局才通關。
const FRESH = JSON.parse(JSON.stringify(S));
const BUY = (process.env.BUY || 'dmg,hp,xp,tsm,tcl,res').split(',');
function buy() {
  for (;;) {
    let best = null, bc = 1e9;
    for (const id of BUY) { const m = META.find(x => x.id === id); const l = ML(id); if (l >= m.max) continue; const c = m.c(l); if (c < bc) { bc = c; best = id; } }
    if (!best || S.dust < bc) return; S.dust -= bc; S.meta[best] = ML(best) + 1;
  }
}
it.skipIf(!process.env.TUNE_RUN)('campaign', () => {
  const out = []; const MAX = Number(process.env.RUNS || 40);
  for (let k = 0; k < Number(process.env.SEED || 0) * 7919; k++) Math.random();
  for (const h of (process.env.HEROES || 'lamp,ash,twin,blood').split(',')) {
    S = JSON.parse(JSON.stringify(FRESH)); S.hero = h;
    const log = []; let m = 1, tries = 0;
    for (let run = 1; run <= MAX && m <= MAPN; run++) {
      const rt = recommend(h, 200, S.tal[h] || []); S.routes = { [h]: [rt, [], []] }; lightUp(); S.rsel = {};
      autoImp(h, rt); autoRes(h, rt);
      const gk = Object.keys(S.glyphs), gs = S.gsock[h] = {}; rt.filter(i => N[i].t === 'glyph').forEach((i, j) => { if (gk[j]) gs[i] = gk[j]; });
      G = null; startRun(m, 0); G.silent = true;
      for (let i = 0; i < 1500 * 60 && !G.dead; i++) step(1 / 60);
      const r = LAST; tries++;
      log.push(`${run}:M${m}${r.win ? 'W' : 'x' + (r.layer - [0, 1, 3, 5, 7, 9][m] + 1) + (process.env.WHY ? r.cause + Math.round(r.t) + 's' : '')}`);
      buy();
      if (r.win) { out.push(`${h} M${m} 第 ${tries} 次通關（第 ${run} 局）meta=${JSON.stringify(S.meta)} 英雄Lv${hlv(h)} 天賦${talPts(h)} 印記${impCap(h)}`); m++; tries = 0; }
      while (m <= MAPN && !cellOpen(h, m, 0)) m++;
    }
    out.push(`${h} ${log.join(' ')}`);
    fs.writeFileSync(process.env.TUNE_OUT, out.join('\n'));
  }
}, 3600000);

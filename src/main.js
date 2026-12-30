'use strict';
import './state.js';
import './style.css';
import './art.js';
import { $, mmss } from './util.js';
import './text.js';
import './sectors.js';
import { SK, holeOk } from './skills.js';
import { opt, save } from './save.js';
import { N } from './tree.js';
import { TQ, hooks, startRun, step, waiting } from './game.js';
import { freePts, trimImp } from './talent.js';
import { drawRun, hud, showOv } from './ui/run.js';
import { timeScale } from './ui/fx.js';
import { drawTree, tInfo } from './ui/tree.js';
import { closeSheet, rSkill } from './ui/skill.js';
import { openPause } from './ui/pause.js';
import { rMeta } from './ui/meta.js';
import { rHero } from './ui/hero.js';
import { rHelp } from './ui/help.js';
import { rTop } from './ui/top.js';

// ================= 分頁與主迴圈 =================
VIEW='run';
export function go(v){const back=v==='run'&&VIEW!=='run';VIEW=v;$('app').classList.toggle('run',v==='run');document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
 if(v==='tree'){treeDirty=true;tInfo()}if(v==='skill'){closeSheet();rSkill()}if(v==='hero')rHero();if(v==='meta')rMeta();if(v==='help')rHelp();if(back)hooks.restage()}
hooks.go=go;$('top').onclick=e=>{if(e.target.closest('#t-he'))go('hero')};
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.v));$('app').classList.add('run');
$('slots').onclick=$('b-pz').onclick=openPause;
export let last=performance.now(),acc=0,hudT=0,topT=1,dotOn=false;
export function frame(now){
 const rdt=Math.min(0.1,(now-last)/1000);last=now;
 // 有選項要選、或切到其他頁時暫停
 if(G&&!G.dead&&VIEW==='run'&&!waiting()){acc+=rdt*(G.mvd?1:S.spd)*timeScale(rdt);let n=0;while(acc>=1/60&&n<20){step(1/60);acc-=1/60;n++;if(G.dead||waiting()){acc=0;break}}if(n>=20)acc=0}
 if((toastT-=rdt)<=0&&TQ.length){const[s,c,sm]=TQ.shift();const t=$('toast');t.innerHTML='';const d=document.createElement('div');d.textContent=s;d.style.color=c||'#fff';if(sm)d.className='s';t.appendChild(d);toastT=0.9}
 if(VIEW==='run'){drawRun(rdt);if((hudT+=rdt)>0.1){hudT=0;hud()}}
 if(VIEW==='tree'&&treeDirty)drawTree();
 if((topT+=rdt)>0.2){topT=0;rTop();const f=freePts(S.hero)>0;if(f!==dotOn){dotOn=f;document.querySelectorAll('[data-v=tree]').forEach(b=>b.classList.toggle('dot',f))}}
 requestAnimationFrame(frame);
}
window.addEventListener('resize',()=>{treeDirty=true});
// iOS 會直接凍結/關閉背景分頁：切走時先存檔
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(opt('bg')&&VIEW==='run'&&!waiting())openPause();save()});window.addEventListener('pagehide',save);
document.addEventListener('gesturestart',e=>e.preventDefault());
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
for(const h in S.rsock)for(const i in S.rsock[h])if(!N[i]||!holeOk(N[i].s,S.rsock[h][i]))delete S.rsock[h][i];// 輔星孔不收的輔助退出來
for(const h in S.imp)trimImp(h);// 沒點亮的節點不留印記
showOv();requestAnimationFrame(frame);
// 測試用：__probe(英雄, 秒數, 起始層) 快速模擬一局
window.__probe=(hero,sec,m,t)=>{const oh=S.hero;S.hero=hero||S.hero;G=null;startRun(m??0,t);const out=[];const so=[];let lastL=G.L;
 for(let i=0;i<sec*60&&!G.dead;i++){const sn=G.slotN;step(1/60);if(G.slotN!==sn)so.push(`槽${G.slotN}@${mmss(G.t)}/Lv${G.lv}`);if(G.L!==lastL){lastL=G.L;out.push(`L${G.L} ${mmss(G.t)} Lv${G.lv} E${G.E.length} thr${(G.thr*100).toFixed(1)} ${G.slots.map(s=>SK[s.id].nm+s.lv+'['+s.sup.length+']').join(',')}`)}}
 const r={end:`第${G.L}層 ${mmss(G.t)} Lv${G.lv}${G.dead?' 死亡':''}`,so:so.join(' '),out};S.hero=oh;G=null;return r};

'use strict';
import './state.js';
import { BMV } from './boss.js';
import { EVO } from './evo.js';
import { abBest, mc, topTier } from './maps.js';
import { RESO, resoLv, resoN } from './reso.js';
import { hlv } from './save.js';
import { HE, SKK, SUK } from './skills.js';
import { storyAdd } from './story.js';
import { N } from './tree.js';

// ================= 圖鑑、成就、英雄任務 =================
// S.ct 全帳號累計；S.cx 看過的共鳴（七顆）、進化、首領；S.hq[英雄] 任務進度；S.fg 領過的成就與任務。每局結束時一次結算
const heroes=()=>Object.keys(HE),own=h=>S.hown.includes(h);
export const seen=k=>S.cx[k]||[];
const best=f=>Math.max(0,...heroes().map(f));
// [編號, 名稱, 目標說明, 目前數值, 各階目標, 各階星塵, 之後每階加多少]；有第七項的沒有終點
export const FEATS=[
 ['kill','清潮','擊殺',()=>S.ct.kill||0,[1000,10000,100000,500000],[10,20,40,80],500000],
 ['boss','斷首','打倒首領',()=>S.ct.boss||0,[20,100,500],[10,30,60],500],
 ['win','返航','通關地圖次數',()=>S.ct.win||0,[5,25,100],[10,30,60],100],
 ['bk','五座王座','打倒不同的首領',()=>seen('boss').length,[BMV.length-1],[40]],
 ['evo','蛻變','不同的進化',()=>seen('evo').length,[1,6,Object.keys(EVO).length],[10,30,60]],
 ['reso','滿弦','不同的七顆共鳴',()=>seen('reso').length,[1,4,RESO.length],[10,40,80]],
 ['tier','追光','光譜',()=>Math.max(0,best(topTier)),[3,6,10],[20,40,80]],
 ['hero','同行','英雄人數',()=>S.hown.length,[3,Object.keys(HE).length],[20,60]],
 ['lv','深根','英雄等級',()=>best(hlv),[10,30,60],[10,30,60],10],
 ['ab','墜落','歸墟層數',()=>best(abBest),[20,30,40],[20,40,80],10],
 ['sk','萬象','解鎖主技能',()=>SKK.filter(k=>S.unl.includes(k)).length,[20,40,SKK.length],[10,30,60]],
 ['su','繁星','解鎖輔助',()=>SUK.filter(k=>S.unl.includes(k)).length,[40,80,SUK.length],[10,30,60]],
];
// 第 i 階的 [目標, 星塵]；超過列出的階數時照固定間隔往後推
export const stage=([,,,,g,d,st],i)=>i<g.length?[g[i],d[i]]:[g.at(-1)+st*(i-g.length+1),d.at(-1)];
export const stageN=f=>{let i=0;while((f[6]||i<f[4].length)&&S.fg.includes(f[0]+i))i++;return i};
// 英雄任務：[說明, 進度的鍵, 目標]；m 取單局最高，其他累計
const Q=(...a)=>a;
export const QDUST=15,QUEST={
 lamp:[Q('進化出天狼箭','evo',1),Q('單局配出 3 種共鳴','mreso',3),Q('打倒燈顎 10 隻','b2',10),Q('通關深淵帶','w4',1)],
 ash:[Q('進化出日輪','evo',1),Q('單局焚身 12 次','mburn',12),Q('打倒潮痕看守 15 隻','b1',15),Q('通關深淵帶','w4',1)],
 blood:[Q('進化出月蝕斬','evo',1),Q('血誓疊到 100 層','mbst',100),Q('打倒鐵鯨 10 隻','b4',10),Q('通關深淵帶','w4',1)],
 twin:[Q('進化出雙向星雨','evo',1),Q('單局日月交替 50 次','mph',50),Q('打倒盲眼祭司 10 隻','b3',10),Q('通關超深淵帶','w5',1)],
 sleep:[Q('進化出骸骨禁軍','evo',1),Q('單局喚出夢魘 1000 隻','mmare',1000),Q('打倒燈顎 15 隻','b2',15),Q('通關超深淵帶','w5',1)],
 walk:[Q('進化出深淵沼澤','evo',1),Q('單局刻痕 10 道','mmark',10),Q('打倒歸墟之心','b5',1),Q('到達歸墟第 20 層','mab',20)]};
// 通關與歸墟層數直接看存檔，以前打過的也算
// 四項做完才出現的後段任務，每位英雄都一樣
export const QDEEP=[Q('通關超深淵帶 · 光譜 5','t5',5),Q('三種宿命各通關一次','fate',3),Q('到達歸墟第 30 層','mab',30)],QDEEP_DUST=40;
export const qv=(h,k)=>k==='t5'?Math.max(0,mc(h)[5]):k==='fate'?((S.hq[h]||{}).ft||[]).length:k==='w4'||k==='w5'?+(mc(h)[k[1]]>=0):k==='mab'?abBest(h):(S.hq[h]||{})[k]||0;
export const qDone=h=>QUEST[h].filter(q=>qv(h,q[1])>=q[2]).length;
// 發還沒領的獎勵；回傳這次完成的名稱
export function claimFeats(){
 const out=[],give=(id,d,nm)=>{if(S.fg.includes(id))return;S.fg.push(id);S.dust+=d;out.push([nm,d])};
 for(const f of FEATS){const x=f[3]();for(let i=0;i<f[4].length||f[6];i++){const[g,d]=stage(f,i);if(x<g)break;give(f[0]+i,d,f[4].length>1?`${f[1]} ${i+1}`:f[1])}}
 for(const h of heroes().filter(own)){QUEST[h].forEach((q,i)=>{if(qv(h,q[1])>=q[2])give(`q_${h}${i}`,QDUST,q[0])});if(qDone(h)===QUEST[h].length){storyAdd('q_'+h);QDEEP.forEach((q,i)=>{if(qv(h,q[1])>=q[2])give(`q_${h}d${i}`,QDEEP_DUST,q[0])})}}
 return out}
// 一局結束：把這局的紀錄加進去
export function recordRun(g,h,mk){
 const c=S.ct,q=S.hq[h]||(S.hq[h]={}),add=(o,k,n)=>{o[k]=(o[k]||0)+n},top=(k,n)=>{q[k]=Math.max(q[k]||0,Math.floor(n))},see=(k,v)=>{const a=S.cx[k]||(S.cx[k]=[]);if(!a.includes(v))a.push(v)};
 const rl=resoN(g.slots).map(resoLv);
 add(c,'kill',g.kills);for(const a in g.bks){add(c,'boss',g.bks[a]);add(q,'b'+a,g.bks[a]);see('boss',+a)}
 if(g.win){add(c,'win',1);for(const n of N)if(n.hk==='f'&&g.alloc.has(n.id)){const a=q.ft||(q.ft=[]);if(!a.includes(n.hr))a.push(n.hr)}}
 for(const id of g.ev){see('evo',id);if(id===HE[h].sig)add(q,'evo',1)}
 rl.forEach((l,i)=>{if(l>=3)see('reso',RESO[i].id)});
 top('mreso',rl.filter(Boolean).length);top('mburn',g.nBurn||0);top('mbst',g.mBst||0);top('mph',g.pn2||0);top('mmare',g.nMare||0);top('mmark',mk);
 return claimFeats()}

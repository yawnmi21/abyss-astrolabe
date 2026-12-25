'use strict';
import './state.js';
import { hlv, imp, impCap, impCost, impUsed, lit, route, save, setLit, setRoute } from './save.js';
import { abBest, mc } from './maps.js';
import { N, bfsPath, blocked, isNeg, kOf } from './tree.js';
import { IMPT } from './talents.js';

// ================= 天賦點與點亮 =================
// 天賦永久保留：S.tal[英雄] 是已點亮的節點（依點亮順序），藍圖（route）只是規劃
// 等級給的點：開局 1 點，每級 1 點，逢 5 的倍數那一級 2 點
export const lvPts=l=>1+l+Math.floor(l/5);
// 額外點：無光通關地圖各 2、每級光譜 1、每級光譜的超深淵帶再 1、歸墟第 20 層起每 5 層 1
export const extraPts=h=>{const c=mc(h).slice(1);let n=c.filter(x=>x>=0).length*2+Math.max(0,...c)+Math.max(0,c[4]);return n+Math.max(0,Math.floor(abBest(h)/5)-3)};
export const talPts=h=>lvPts(hlv(h))+extraPts(h);
export const freePts=h=>Math.max(0,talPts(h)-lit(h).length);
// 依序重新接起來：接不上或條件不符的節點會被去掉
export function keepValid(ids){
 const set=new Set([0]),out=[];let rest=[...ids],go=true;
 while(go){go=false;const next=[];for(const id of rest){if(N[id]&&!set.has(id)&&N[id].adj.some(y=>set.has(y))&&!blocked(set,id)){set.add(id);out.push(id);go=true}else if(!set.has(id))next.push(id)}rest=next}
 return out;
}
// 照藍圖順序把剩下的點數點完，回傳點了幾個
export function lightUp(){
 const h=S.hero,a=[...lit(h)],set=new Set([0,...a]);let left=freePts(h),n=0,go=true;
 while(left>0&&go){go=false;for(const id of route()){if(left<=0)break;if(set.has(id)||!N[id].adj.some(y=>set.has(y))||blocked(set,id))continue;set.add(id);a.push(id);left--;n++;go=true}}
 if(n){setLit(h,a);save()}
 return n;
}
// 直接點亮到某個節點（路上的一起點），同時記進藍圖
export function lightTo(id){
 const h=S.hero,p=bfsPath(new Set([0,...lit(h)]),id);if(!p||!p.length||p.length>freePts(h))return false;
 if(!route().length)setRoute([...lit(h)]);const r=route();for(const i of p)if(!r.includes(i))r.push(i);
 setLit(h,[...lit(h),...p]);save();return true;
}
// 英雄印記：已點亮的節點都能直接放；星門、各種孔不能放
// 只有規則、沒有數值的基石（千刃、時之骰這類）放了也不會變，不能放；沒有好處數值的到 2 星為止
const ksOf=(n,h)=>kOf(n,h)[1].filter(([k])=>!k.startsWith('ks'));
export const canImp=(n,h)=>!!IMPT[n.t]&&n.hk!=='w'&&(n.t!=='key'||ksOf(n,h).length>0);
export const IMP_MAX=3,impMax=(n,h)=>n.t==='key'&&ksOf(n,h).every(([k,v])=>isNeg(k,v))?2:IMP_MAX,impFull=(n,st,h)=>!n.hk&&st>=impMax(n,h);// 本命節點沒有上限
export function impOk(h,id){const n=N[id],st=imp(h)[id]||0;return canImp(n,h)&&lit(h).includes(id)&&!impFull(n,st,h)&&impCost(st+1)<=impCap(h)-impUsed(h)}
// 天賦退掉的節點，上面的印記一起退回
export function trimImp(h){const im=imp(h),on=new Set(lit(h));for(const id in im)if(!on.has(+id))delete im[id]}
// 退點計費：第一次整盤重置（或換藍圖）免費，之後每點收「等級 ÷ 5」星塵
export const unitPrice=h=>Math.max(1,Math.ceil(hlv(h)/5));
export const resetCost=(h,n)=>S.frs[h]?n*unitPrice(h):0;
// 已選過的精通／星門換選項算 1 點
export const optCost=(h,id)=>lit(h).includes(id)&&(S.mast[h]||{})[id]!=null?unitPrice(h):0;
// 戰鬥中改天賦馬上生效
export const syncRun=()=>{if(G&&!G.dead)G.alloc=new Set([0,...lit(S.hero)])};
const drop=(h,ids)=>{for(const id of ids)if(S.mast[h])delete S.mast[h][id]};
const settle=(h,keep,cost)=>{if(S.dust<cost)return false;const k=new Set(keep);drop(h,lit(h).filter(i=>!k.has(i)));S.dust-=cost;setLit(h,keep);trimImp(h);save();return true};
// 退一個點：接不上的後續節點會一起退
export const refundOf=id=>{const a=lit(S.hero),keep=keepValid(a.filter(x=>x!==id));return{keep,n:a.length-keep.length,cost:(a.length-keep.length)*unitPrice(S.hero)}};
export function refund(id){const r=refundOf(id),k=new Set(r.keep),was=new Set(lit(S.hero));if(!settle(S.hero,r.keep,r.cost))return false;setRoute(keepValid(route().filter(i=>!was.has(i)||k.has(i))));save();return true}
// 換成目前的藍圖：不在藍圖上的點退掉
export const swapOf=()=>{const s=new Set(lit(S.hero)),keep=keepValid(route().filter(i=>s.has(i))),n=s.size-keep.length;return{keep,n,cost:resetCost(S.hero,n)}};
export function swap(){const h=S.hero,r=swapOf();if(!r.n||!settle(h,r.keep,r.cost))return false;S.frs[h]=1;lightUp();save();return true}
export function resetAll(){const h=S.hero,n=lit(h).length;if(!n||!settle(h,[],resetCost(h,n)))return false;S.frs[h]=1;save();return true}

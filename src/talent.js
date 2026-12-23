'use strict';
import './state.js';
import { hlv, imp, impCap, impCost, impUsed, lit, route, save, setLit, setRoute } from './save.js';
import { abBest, mc } from './maps.js';
import { N, bfsPath, blocked } from './tree.js';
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
// 英雄印記跟天賦一樣沿路徑放：只能放在已點亮的節點，從核心到它的路上都要有星；不能放印記的節點（星門、各種孔）直接通過
export const canImp=n=>!!IMPT[n.t]&&n.hk!=='w';
// 回傳還沒有星的節點，依序到 id 為止（id 一定算在內）；沒點亮回傳 null
export function impPath(h,id,im=imp(h)){
 const on=new Set([0,...lit(h)]),need=y=>canImp(N[y])&&!im[y]?1:0;if(!on.has(id)||!canImp(N[id]))return null;
 const D=new Map([[0,0]]),prev=new Map(),q=[0];// 0/1 權重：不用花點的排前面
 while(q.length){const x=q.shift();for(const y of N[x].adj){const d=D.get(x)+need(y);if(!on.has(y)||d>=(D.get(y)??1e9))continue;D.set(y,d);prev.set(y,x);need(y)?q.push(y):q.unshift(y)}}
 const p=[id];for(let x=prev.get(id);x;x=prev.get(x))if(need(x))p.unshift(x);return p;
}
// 這次實際能加的節點：點數不夠走完整條路時，先加靠核心的前幾顆
export function impStep(h,id){const p=impPath(h,id),left=impCap(h)-impUsed(h);if(!p)return[];return p.length>1?p.slice(0,Math.max(0,left)):impCost((imp(h)[id]||0)+1)<=left?p:[]}
// 接不上的印記拿掉，點數自動退回
export function trimImp(h){
 const im=imp(h),on=new Set(lit(h)),ok=new Set([0]);for(const x of ok)for(const y of N[x].adj)if(on.has(y)&&(im[y]||!canImp(N[y])))ok.add(y);
 for(const id in im)if(!ok.has(+id))delete im[id];
}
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

'use strict';
import './state.js';
import { DLV } from './domain.js';
import { HE, META, PT_LV } from './skills.js';
import { MAPS, mapDone } from './maps.js';
import { ML, hlv, hown, impCap, impUsed, lit } from './save.js';
import { freePts, impStep } from './talent.js';

// ================= 下一步提示 =================
// 回傳最多兩行 [文字, 要去的分頁]：現在就能做的、下一個目標
const STEP={a:'起',b:'承',c:'合',f:'宿命'};
export function nextSteps(h){
 const out=[],L=hlv(h),lockd=Object.keys(HE).filter(k=>!hown(k)),pts=freePts(h),left=impCap(h)-impUsed(h),imps=left>0&&lit(h).some(i=>impStep(h,i).length)?left:0;
 const buy=lockd.find(k=>mapDone(HE[k].un[0])&&S.shards>=HE[k].un[1]),up=META.find(m=>ML(m.id)<m.max&&S.dust>=m.c(ML(m.id)));
 if(pts)out.push([`${pts} 點天賦還沒點`,'tree']);
 else if(buy)out.push([`碎片夠了，可以帶回${HE[buy].nm}`,'hero']);
 else if(imps)out.push([`${imps} 點印記還沒放`,'tree']);
 else if(up)out.push([`星塵夠了，可以強化${up.nm}`,'meta']);
 // 等級開放的東西，取最近的一個
 const lv=[...HE[h].pt.map((p,i)=>[PT_LV[i],`特質「${p[0]}」`]),...Object.keys(DLV).map(k=>[DLV[k],`星路的${STEP[k]}`]),...[40,50,60].map(x=>[x,'再兼一條承'])].filter(([x])=>x>L).sort((a,b)=>a[0]-b[0])[0];
 const k=lockd.find(k=>mapDone(HE[k].un[0]));
 if(lv)out.push([`再 ${lv[0]-L} 級，開放${lv[1]}`,'hero']);
 else if(k&&k!==buy)out.push([`再 ${(HE[k].un[1]-S.shards).toLocaleString()} 碎片，帶回${HE[k].nm}`,'hero']);
 else if(lockd.length&&!k)out.push([`通關${MAPS[HE[lockd[0]].un[0]].nm}，就能帶回${HE[lockd[0]].nm}`,'hero']);
 return out;
}

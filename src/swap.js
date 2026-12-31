'use strict';
import './state.js';
import { SK, SKK, SU, SUK, clash, fits } from './skills.js';
import { save, unl } from './save.js';
import { copies } from './reso.js';

// ================= 歸墟標記換技能 =================
// K 是標記，d 是草稿 [{id,sup}]：格數與輔助數跟標記一樣，只能一個換一個
// 每換一個的碎片：乘上標記層數；參考打 15 層約得 500 碎片、合成普通刻印 600
export const SW_M=40,SW_S=15;
const n=(K,d,f)=>d.reduce((a,s,i)=>a+f(K.sl[i],s),0);
export const swapCost=(K,d,L)=>L*(SW_M*n(K,d,(o,s)=>+(o.id!==s.id))+SW_S*n(K,d,(o,s)=>s.sup.filter((u,j)=>u!==o.sup[j]).length));
const okSup=(s,j,u)=>{const r=s.sup.filter((_,k)=>k!==j);return fits(u,s.id)&&!r.includes(u)&&!clash(u,r)};
// j<0 換主技能，否則換第 j 個輔助
export const swapOpts=(d,i,j)=>j<0?SKK.filter(k=>unl(k)&&SK[k]&&!d.some((s,x)=>x!==i&&s.id===k)):SUK.filter(u=>unl(u)&&SU[u]&&okSup(d[i],j,u));
// 主技能換掉後插不下的輔助；主技能沒換就照舊
export const swapBad=(K,d,i)=>K.sl[i].id===d[i].id?[]:d[i].sup.filter(u=>!fits(u,d[i].id));
export function swapDo(K,d,L){const c=swapCost(K,d,L);
 if(!c||S.shards<c||d.some((_,i)=>swapBad(K,d,i).length))return false;
 S.shards-=c;K.sl=K.sl.map((o,i)=>{const s=d[i];return{...o,id:s.id,sup:[...s.sup],evo:s.id===o.id?o.evo:0,cp:Object.fromEntries(s.sup.map((u,j)=>[u,copies(o,o.sup[j])]))}});
 // 換上的東西不能還在「不再出現」名單，否則升不了級
 const has=new Set(K.sl.flatMap(s=>[s.id,...s.sup]));K.ban=K.ban.filter(x=>!has.has(x));save();return true}

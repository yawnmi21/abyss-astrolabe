'use strict';
import './state.js';
import { ART } from './art.js';

// 圖示：Codex 繪製的 SVG，轉成 data URL 供 <img> 與 canvas 使用
// 第二批輔助沒有專屬圖示時，用類別底圖（skills.js 會把類別寫進 globalThis.SUCAT）
const artSrc=(g,id)=>ART[g]&&(ART[g][id]||g==='supports'&&globalThis.SUCAT&&ART[g]['k_'+globalThis.SUCAT[id]]);
// 英雄大頭照（tools/hero_art.py 產生）；有就取代線條圖示
const HEAD={};{const f=import.meta.glob('../art/heads/*.webp',{eager:true,query:'?url',import:'default'});for(const p in f)HEAD[p.match(/([^/]+)\.webp$/)[1]]=f[p]}
export const artURL=(g,id)=>{const hd=g==='heroes'&&HEAD[id.split('_')[0]];if(hd)return hd;const a=artSrc(g,id);return a?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(a):''};
export const IMG={};export const artImg=(g,id)=>{const k=g+'/'+id;let o=IMG[k];if(!o){o=IMG[k]={c:null};const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;c.getContext('2d').drawImage(i,0,0,96,96);o.c=c;treeDirty=true};i.src=artURL(g,id)}return o.c};
export const ico=(g,id,px,st)=>`<img class="ai" alt="" src="${artURL(g,id)}" style="width:${px}px;height:${px}px;${st||''}">`;
export const $=id=>document.getElementById(id);
export const R=Math.random;
export const fmt=n=>{n=Math.floor(n);if(n<1e4)return ''+n;const u=['k','M','B','T','aa','ab','ac','ad'];let i=-1;while(n>=1e3&&i<u.length-1){n/=1e3;i++}return(n<100?n.toFixed(1):Math.floor(n))+u[i]};
export const mmss=t=>{t=Math.floor(t);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
export const NUMC='一二三四五六七八九';
export const cn=n=>n>=100?NUMC[Math.floor(n/100)-1]+'百'+(n%100?(n%100<10?'零':n%100<20?'一':'')+cn(n%100):''):n<10?NUMC[n-1]:n===10?'十':n<20?'十'+NUMC[n-11]:NUMC[Math.floor(n/10)-1]+'十'+(n%10?NUMC[n%10-1]:'');
export function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 遊戲內的確認視窗；沒有 fn 時只有「知道了」
// 橫向分頁列重畫後會跳回最左邊：把選中的那顆捲回看得到的位置
export const showOn=el=>el.querySelectorAll('.chips .on').forEach(b=>{const c=b.parentElement;c.scrollLeft=b.offsetLeft-c.offsetLeft-(c.clientWidth-b.offsetWidth)/2});
// 連續強化：從 l 級最多升 n 級，錢夠幾級算幾級（至少列 1 級的價錢）→ [級數, 總價]
export function bulk(l,n,cost,have,max=Infinity){let k=1,c=cost(l);while(k<n&&l+k<max&&c+cost(l+k)<=have){c+=cost(l+k);k++}return[k,c]}
export function ask(msg,ok,fn){const o=document.createElement('div');o.className='ov dlg';o.setAttribute('role','dialog');
 const p=document.createElement('p');p.textContent=msg;const c=document.createElement('div');c.className='card';const r=document.createElement('div');r.className='r2';
 const btn=(t,k,f)=>{const b=document.createElement('button');b.className=k;b.textContent=t;b.onclick=()=>{o.remove();if(f)f()};r.append(b)};
 if(fn)btn('取消','btn s');btn(ok||'知道了','btn',fn);c.append(p,r);o.append(c);document.body.append(o)}

'use strict';
import './state.js';
import { DECK_MAX, DECK_N, HE, PT_LV, SKK, SUK, deckLv, deckMul } from './skills.js';
import { BASE_SK, BASE_SU, MAPN, MAPS, MARK, cellReward, claim, mapDone, mc } from './maps.js';
import { storyAdd } from './story.js';

// ================= 存檔 =================
export const SAVE='abyss-astro-p1';
S=(()=>{try{return JSON.parse(localStorage.getItem(SAVE))}catch(e){return null}})()||{};
S=Object.assign({hero:'lamp',route:{},unl:[],fav:[],shards:0,seal:{},load:[{id:'',slot:2},{id:'',slot:3}],best:{},mk:{},set:{},hxp:{},startD:{},runs:0,spd:1,dust:0,meta:{},pact:[],refine:{},mast:{},gsock:{},glyphs:{},mc:{},fc:{},pick:{},story:[],sq:[],routes:{},rsel:{},imp:{},rsock:{},gmat:0,tal:{},frs:{},ct:{},cx:{},hq:{},fg:[],run:null,autoP:false},S);
export const ML=id=>S.meta[id]||0;
// 星譜：deck(h) 使用中的那副（沒有回傳 null）；主技能與輔助都收滿 DECK_MAX 才會生效
export const decks=h=>S.decks[h]||(S.decks[h]=Array.from({length:DECK_N},()=>({sk:[],su:[],xp:0})));
export const deck=h=>{const i=S.dk[h];return i>=0&&i<DECK_N?decks(h)[i]:null};
// 第 4 張地圖起，英雄的本命技能本來就是那張地圖的首通獎勵，不能一開始就送
export const isSig=id=>Object.values(HE).some(h=>h.sig===id&&!(h.un&&h.un[0]>=4));
export const deckFull=d=>['sk','su'].every(k=>d[k].filter(unl).length>=DECK_MAX[k]);
export const deckPool=h=>{const d=deck(h);if(!d||!deckFull(d))return null;const ids=[...d.sk.slice(0,DECK_MAX.sk),...d.su.slice(0,DECK_MAX.su)].filter(unl);return ids.length?{ids:new Set(ids),mul:deckMul(d)}:null};
// 天賦樹改版：舊路線、精通、星核孔與輔星孔的選擇失效
// 天賦點全部退回，每位英雄送一次免費重置；星辰親和取消，退還星塵
if(S.treeV!==9){S.routes={};S.mast={};S.gsock={};S.rsock={};S.msock={};S.imp={};S.kalt={};S.tal={};S.frs={};delete S.route;
 for(let i=0;i<(S.meta.aff||0);i++)S.dust+=[60,160,320][i];delete S.meta.aff;S.treeV=9}
// 離線收益拿掉：星核共振退還星塵
for(let i=0;i<(S.meta.idle||0);i++)S.dust+=20+30*i*i;delete S.meta.idle;
if(!S.msock)S.msock={};if(!S.decks)S.decks={};if(!S.dk)S.dk={};
// 星塵改制：傷害、生命改成每級 ×1.05、最多 20 級；星圖擴展改成通關地圖開放。超出的等級與星圖擴展退還星塵
// 印記規則改了：已放的印記退回重放
if(S.impV!==2){S.imp={};S.impV=2}
// D4：以前只給星塵、現在給新技能的格子，已經通關的直接解鎖（之前拿的星塵不收回）
if(S.d4V!==1){for(const k in S.fc){const[m,t]=k.split('-').map(Number),r=cellReward(m,t),id=r.sk||r.su;if(id&&!S.unl.includes(id))S.unl.push(id)}S.d4V=1}
if(S.metaV!==2){const oc=l=>Math.round(6+4*Math.pow(l,1.6));
 for(const k of['dmg','hp']){const l=S.meta[k]||0;for(let i=20;i<l;i++)S.dust+=oc(i);if(l>20)S.meta[k]=20}
 const mp=S.meta.map||0;for(let i=0;i<mp;i++)S.dust+=[40,150,400][i];delete S.meta.map;S.metaV=2}
// 改成關卡制：依舊紀錄補上已通過的地圖與首通獎勵；起始層與深淵契約拿掉，深潛退還星塵
if(S.mapV!==1){
 for(const id of BASE_SU)if(!S.unl.includes(id))S.unl.push(id);
 for(const h in S.best)for(let m=1;m<=MAPN;m++)if(S.best[h]>MAPS[m].L0+MAPS[m].n-1){mc(h)[m]=Math.max(0,mc(h)[m]);claim(m,0)}
 const dp=S.meta.depth||0;for(let l=0;l<dp;l++)S.dust+=25+25*l*l;delete S.meta.depth;S.pact=[];S.mapV=1;
}
// 天賦改局外、寶石改手動選：開局寶石變多；開局天賦點與保底掉落兩項強化取消，退還星塵
if(S.gemV!==1){for(const id of[...BASE_SK,...BASE_SU])if(!S.unl.includes(id))S.unl.push(id);
 const rc={pts:l=>Math.round(12+14*Math.pow(l,1.5)),pity:l=>20+20*l*l};for(const k in rc){for(let i=0;i<(S.meta[k]||0);i++)S.dust+=rc[k](i);delete S.meta[k]}
 for(const h in S.decks)for(const d of S.decks[h])for(const k of['sk','su'])if(d[k].length>DECK_MAX[k])d[k]=[...d[k]].sort((a,b)=>S.fav.includes(b)-S.fav.includes(a)).slice(0,DECK_MAX[k]);
 S.gemV=1}
// 英雄一律照條件解鎖：舊存檔以前直接送的三位收回，等級、天賦、印記歸零；地圖通關、碎片、星核、星塵不動
// 送的存檔開頭固定是這個順序，照條件帶回的不會動。改之前先留一份原檔
if(S.hownV!==1){const gift=['ash','twin','blood'];
 if(S.hown?S.hown.slice(1,4).join()===gift.join():S.runs){
  try{localStorage.setItem(SAVE+'-h1',localStorage.getItem(SAVE))}catch(e){}
  for(const h of gift)for(const k of['hxp','tal','imp','gsock','msock','rsock','mast','frs','hq','mk'])if(S[k])delete S[k][h];
  const no=x=>!gift.includes(x.slice(2));S.story=S.story.filter(no);S.sq=S.sq.filter(no);S.hown=S.hown?S.hown.filter(h=>!gift.includes(h)):['lamp'];}
 S.hown=S.hown||['lamp'];S.hownV=1}
if(!S.hown.includes(S.hero))S.hero='lamp';
delete S.kit;delete S.lvl;
storyAdd('i');
// 重置進度：重新整理前瀏覽器會觸發離開頁面的自動存檔，要擋掉，不然又寫回去
let wiped=false;
export const wipe=()=>{wiped=true;localStorage.removeItem(SAVE);localStorage.removeItem(BAK);location.reload()};
// 匯出匯入：JSON 轉成 base64，貼到通訊軟體也不會被改掉引號
const BAK=SAVE+'-bak',HEAD='ABYSS1.';
export const packSave=()=>HEAD+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(S))));
// 讀存檔碼；格式不對回傳 null。內容會直接畫到頁面上，所以不收帶角括號的（正常存檔不會有）
export function readSave(t){try{t=t.trim();if(!t.startsWith(HEAD))return null;const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(HEAD.length).replace(/\s/g,'')),c=>c.charCodeAt(0))));
 const j=JSON.stringify(o),kind=x=>Array.isArray(x)?'a':x===null?'n':typeof x;if(!o||kind(o)!=='object'||!HE[o.hero]||/[<>]/.test(j))return null;
 for(const k in o)if(k in S&&kind(o[k])!==kind(S[k]))return null;return j}catch(e){return null}}
// 換掉存檔前先留一份，按錯可以換回來
const swapSave=j=>{const old=localStorage.getItem(SAVE)||JSON.stringify(S);localStorage.setItem(BAK,old);localStorage.setItem(SAVE,j);wiped=true;location.reload()};
export const loadSave=j=>{save();swapSave(j)};
export const hasBak=()=>!!localStorage.getItem(BAK);
export const undoLoad=()=>{const b=localStorage.getItem(BAK);if(b)loadSave(b)};
export const save=()=>{if(wiped)return;try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
// 把一局用過的寶石加進星譜：使用中的那副優先，再來是第一副還沒收滿的。回傳星譜編號，沒地方放是 -1
export const deckSlot=h=>{const l=decks(h),i=S.dk[h]??-1;return i>=0&&!deckFull(l[i])?i:l.findIndex(d=>!deckFull(d))};
export function deckAdd(h,sk,su){const i=deckSlot(h);if(i<0)return -1;const d=decks(h)[i],put=(k,l)=>{for(const x of l)if(!d[k].includes(x)&&d[k].length<DECK_MAX[k])d[k].push(x)};
 put('sk',sk.filter(x=>unl(x)&&!isSig(x)));put('su',su.filter(unl));save();return i}
// 每位英雄可以存 3 條路線
export const routes=h=>S.routes[h]||(S.routes[h]=[[],[],[]]);
export const route=()=>routes(S.hero)[S.rsel[S.hero]||0];
export const setRoute=a=>{routes(S.hero)[S.rsel[S.hero]||0]=a};
// 設定：沒改過的用預設值。snd 音效 0～3；其他 0 關 1 開（fx 是 0 精簡 1 完整）
const OPT={snd:1,vib:1,shk:1,dn:1,fx:1,bg:1,mv:1};
export const opt=k=>S.set[k]??OPT[k];
export const unl=id=>S.unl.includes(id)||isSig(id);
export const fav=id=>S.fav.includes(id);
// 第 4、5 環：通關午夜帶、超深淵帶後開放
export const ringCap=()=>3+(mapDone(3)?1:0)+(mapDone(5)?1:0);
// 已點亮的天賦（永久保留）
export const lit=h=>S.tal[h]||(S.tal[h]=[]);
export const setLit=(h,a)=>{S.tal[h]=a};
// 英雄等級：沒有上限，第 60 級起每級需求 ×1.09（軟牆）
export const lvNeed=L=>L<30?2+0.5*L:L<60?17+1.6*(L-30):65*Math.pow(1.09,L-60);
export const lvInfo=h=>{let x=S.hxp[h]||0,l=0;for(;;){const n=lvNeed(l);if(x<n)return{lv:l,cur:x,need:n};x-=n;l++}};
export const hlv=h=>lvInfo(h).lv;
// 已開放幾個特質
export const traitN=h=>{const l=hlv(h);return PT_LV.filter((x,i)=>i<HE[h].pt.length&&l>=x).length};
// 帶回英雄：先通關對應的地圖（任何英雄都算），再花碎片
export const hown=h=>S.hown.includes(h);
export function buyHero(h){const u=HE[h].un;if(hown(h)||!mapDone(u[0])||S.shards<u[1])return false;S.shards-=u[1];S.hown.push(h);storyAdd('h_'+h);save();return true}
// 追趕：等級不到最高那位的一半時，英雄經驗 ×1.5
export const chase=h=>hlv(h)<Math.max(...S.hown.map(hlv))/2?1.5:1;
// 英雄印記：跟著這位英雄的進度慢慢拿，最多 25 點
// 英雄等級每 5 級 1 點（10）＋ 無光通關一張地圖 1 點（5）＋ 最高通關光譜每級 1 點（10）
export const imp=h=>S.imp[h]||(S.imp[h]={});
export const impSrc=h=>{const c=mc(h).slice(1);return[Math.floor(hlv(h)/5),c.filter(x=>x>=0).length,Math.max(0,...c)]};
export const impCap=h=>impSrc(h).reduce((a,b)=>a+b,0);
// 第 k 星的花費：前 3 星各 1 點，之後每 3 星貴 1 點
export const impCost=k=>Math.max(1,Math.ceil(k/3));
const impSum=st=>{let c=0;for(let k=1;k<=st;k++)c+=impCost(k);return c};
export const impUsed=h=>Object.values(imp(h)).reduce((a,b)=>a+impSum(b),0);
export const bestL=h=>S.best[h]||0;
// 倍速跟著通關進度開放；歸墟之下通過第 16 層起每層再 +0.1，最高 5 倍（第 35 層）；只列出目前最高的那一檔。這局打到的層數要等結束才寫進紀錄，所以另外看
export const spdList=()=>{const n=Math.max(0,G&&!G.m?G.L:0,...Object.values(S.abyss||{}))-1-MARK;return[1,...[[1,1.5],[3,2],[5,3]].filter(([m])=>mapDone(m)).map(x=>x[1]),...n>0?[Math.min(50,30+n)/10]:[]]};
export const spdMax=()=>Math.max(...spdList());

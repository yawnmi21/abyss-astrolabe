'use strict';
import './state.js';
import { DECK_MIN, DECK_N, HE, SKK, SUK, deckLv } from './skills.js';
import { BASE_SU, MAPN, MAPS, cellReward, claim, mapDone, mc } from './maps.js';
import { storyAdd } from './story.js';

// ================= 存檔 =================
export const SAVE='abyss-astro-p1';
S=(()=>{try{return JSON.parse(localStorage.getItem(SAVE))}catch(e){return null}})()||{};
S=Object.assign({hero:'ash',route:{},unl:[],fav:[],onlyFav:false,shards:0,seal:{},load:[{id:'',slot:2},{id:'',slot:3}],best:{},lvl:{},hxp:{},startD:{},runs:0,spd:1,auto:false,dust:0,meta:{},pact:[],refine:{},seen:0,mast:{},gsock:{},glyphs:{},mc:{},fc:{},pick:{},story:[],sq:[],routes:{},rsel:{},imp:{},rsock:{},gmat:0},S);
export const ML=id=>S.meta[id]||0;
// 牌組：deck(h) 目前選的那副（沒選回傳 null）；deckMin 是最少要放幾個（已解鎖的不夠時，就是全部已解鎖的）
export const decks=h=>S.decks[h]||(S.decks[h]=Array.from({length:DECK_N},()=>({sk:[],su:[],xp:0})));
export const deck=h=>{const i=S.dk[h];return i>=0&&i<DECK_N?decks(h)[i]:null};
export const deckMin=(d,k)=>Math.min(DECK_MIN[k][deckLv(d)-1],(k==='sk'?SKK:SUK).filter(id=>unl(id)&&!(k==='sk'&&isSig(id))).length);
export const isSig=id=>Object.values(HE).some(h=>h.sig===id);
// 牌組要湊滿下限才會套用；回傳這局可用的 {sk,su}（Set），不套用時回傳 null
export const deckPool=h=>{const d=deck(h);if(!d)return null;const sk=d.sk.filter(unl),su=d.su.filter(unl);if(sk.length<deckMin(d,'sk')||su.length<deckMin(d,'su'))return null;return{sk:new Set(sk),su:new Set(su)}};
// 天賦樹改版：舊路線、精通與星核孔的選擇失效
// 天賦樹改版：舊路線、精通、星核孔與共鳴孔的選擇失效
if(S.treeV!==7){S.routes={};S.mast={};S.gsock={};S.rsock={};S.msock={};S.imp={};delete S.route;S.treeV=7}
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
storyAdd('i');
export const save=()=>{S.seen=Date.now();try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
// 每位英雄可以存 3 條路線
export const routes=h=>S.routes[h]||(S.routes[h]=[[],[],[]]);
export const route=()=>routes(S.hero)[S.rsel[S.hero]||0];
export const setRoute=a=>{routes(S.hero)[S.rsel[S.hero]||0]=a};
export const unl=id=>S.unl.includes(id)||Object.values(HE).some(h=>h.sig===id);
export const fav=id=>S.fav.includes(id);
// 第 4、5 環：通關午夜帶、超深淵帶後開放
export const ringCap=()=>3+(mapDone(3)?1:0)+(mapDone(5)?1:0);
export const hlv=h=>Math.min(50,Math.floor(Math.sqrt((S.hxp[h]||0)/2)));
// 英雄印記：跟著這位英雄的進度慢慢拿，最多 25 點
// 英雄等級每 5 級 1 點（10）＋ 無光通關一張地圖 1 點（5）＋ 最高通關光譜每級 1 點（10）
export const imp=h=>S.imp[h]||(S.imp[h]={});
export const impSrc=h=>{const c=mc(h).slice(1);return[Math.floor(hlv(h)/5),c.filter(x=>x>=0).length,Math.max(0,...c)]};
export const impCap=h=>impSrc(h).reduce((a,b)=>a+b,0);
export const impUsed=h=>Object.values(imp(h)).reduce((a,b)=>a+b,0);
export const bestL=h=>S.best[h]||0;
export const spdList=()=>Object.values(S.best).some(b=>b>=6)?[1,2,4,8]:[1,2,4];

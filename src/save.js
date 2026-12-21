'use strict';
import './state.js';
import { HE } from './skills.js';

// ================= 存檔 =================
export const SAVE='abyss-astro-p1';
S=(()=>{try{return JSON.parse(localStorage.getItem(SAVE))}catch(e){return null}})()||{};
S=Object.assign({hero:'ash',route:{},unl:[],fav:[],onlyFav:false,shards:0,seal:{},load:[{id:'',slot:2},{id:'',slot:3}],best:{},lvl:{},hxp:{},startD:{},runs:0,spd:1,auto:false,dust:0,meta:{},pact:[],refine:{},seen:0,mast:{},gsock:{},glyphs:{}},S);
export const ML=id=>S.meta[id]||0;
// 天賦樹改版：舊路線、精通與星核孔的選擇失效
if(S.treeV!==4){S.route={};S.mast={};S.gsock={};S.treeV=4}
export const save=()=>{S.seen=Date.now();try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
export const route=()=>S.route[S.hero]||(S.route[S.hero]=[]);
export const unl=id=>S.unl.includes(id)||Object.values(HE).some(h=>h.sig===id);
export const fav=id=>S.fav.includes(id);
export const ringCap=()=>3+Math.min(2,ML('map'));
export const hlv=h=>Math.min(50,Math.floor(Math.sqrt((S.hxp[h]||0)/2)));
export const bestL=h=>S.best[h]||0;
export const maxStart=h=>Math.max(1,Math.floor(bestL(h)/2)+ML('depth'));
export const spdList=()=>Object.values(S.best).some(b=>b>=6)?[1,2,4,8]:[1,2,4];

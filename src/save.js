'use strict';
import './state.js';
import { HE } from './skills.js';
import { BASE_SU, MAPN, MAPS, claim, mc } from './maps.js';
import { storyAdd } from './story.js';

// ================= 存檔 =================
export const SAVE='abyss-astro-p1';
S=(()=>{try{return JSON.parse(localStorage.getItem(SAVE))}catch(e){return null}})()||{};
S=Object.assign({hero:'ash',route:{},unl:[],fav:[],onlyFav:false,shards:0,seal:{},load:[{id:'',slot:2},{id:'',slot:3}],best:{},lvl:{},hxp:{},startD:{},runs:0,spd:1,auto:false,dust:0,meta:{},pact:[],refine:{},seen:0,mast:{},gsock:{},glyphs:{},mc:{},fc:{},pick:{},story:[],sq:[]},S);
export const ML=id=>S.meta[id]||0;
// 天賦樹改版：舊路線、精通與星核孔的選擇失效
if(S.treeV!==4){S.route={};S.mast={};S.gsock={};S.treeV=4}
// 改成關卡制：依舊紀錄補上已通過的地圖與首通獎勵；起始層與深淵契約拿掉，深潛退還星塵
if(S.mapV!==1){
 for(const id of BASE_SU)if(!S.unl.includes(id))S.unl.push(id);
 for(const h in S.best)for(let m=1;m<=MAPN;m++)if(S.best[h]>MAPS[m].L0+MAPS[m].n-1){mc(h)[m]=Math.max(0,mc(h)[m]);claim(m,0)}
 const dp=S.meta.depth||0;for(let l=0;l<dp;l++)S.dust+=25+25*l*l;delete S.meta.depth;S.pact=[];S.mapV=1;
}
storyAdd('i');
export const save=()=>{S.seen=Date.now();try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
export const route=()=>S.route[S.hero]||(S.route[S.hero]=[]);
export const unl=id=>S.unl.includes(id)||Object.values(HE).some(h=>h.sig===id);
export const fav=id=>S.fav.includes(id);
export const ringCap=()=>3+Math.min(2,ML('map'));
export const hlv=h=>Math.min(50,Math.floor(Math.sqrt((S.hxp[h]||0)/2)));
export const bestL=h=>S.best[h]||0;
export const spdList=()=>Object.values(S.best).some(b=>b>=6)?[1,2,4,8]:[1,2,4];

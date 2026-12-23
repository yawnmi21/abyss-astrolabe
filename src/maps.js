'use strict';
import './state.js';
import { SK, SU } from './skills.js';

// ================= 地圖與光譜難度 =================
// 5 張地圖照海洋深度命名；L0 是起始層數（顯示與獎勵用），n 是層數
// 每張地圖都從 Lv 1 開始，怪物照地圖內的層數成長；hk、dk 是這張地圖怪物生命與傷害的基礎倍率，靠局外成長追上
export const MAPS=[null,
 {nm:'透光帶',boss:'潮痕看守',dep:'0–200 公尺',ac:'#4fc3f7',n:4,L0:1,hk:1,dk:1,bg:'#0b1a2c',min:5,rng:.03,bomb:0},
 {nm:'暮光帶',boss:'燈顎',dep:'200–1000 公尺',ac:'#a78bfa',n:5,L0:3,hk:2.8,dk:2,bg:'#17112a',min:6,bomb:.13},
 {nm:'午夜帶',boss:'盲眼祭司',dep:'1000–4000 公尺',ac:'#6e7cf0',n:6,L0:5,hk:5.5,dk:3,bg:'#05070f',min:7,rng:.14,dark:1},
 {nm:'深淵帶',boss:'鐵鯨',dep:'4000–6000 公尺',ac:'#e0457b',n:7,L0:7,hk:11,dk:4.6,bg:'#140616',min:8,elite:1.7,af2:1},
 {nm:'超深淵帶',boss:'歸墟之心',dep:'6000 公尺以下',ac:'#ff2d55',n:8,L0:9,hk:25,dk:7,bg:'#060208',min:10,fin:1}];
export const MAPN=5,TMAX=10;
// 歸墟之下：通關超深淵帶後開放的無盡模式，從超深淵帶的下一層開始
export const ABL=MAPS[5].L0+MAPS[5].n,abyssOpen=()=>Object.values(S.mc).some(a=>a[5]>=0);
// 起跳點：第 17 層，以及每 5 層一個（20、25、30…）；最深紀錄超過它 2 層以上才能從那裡出發
export const abBest=h=>(S.abyss||{})[h]||0;
export const abStarts=h=>{const b=abBest(h),o=[ABL];for(let L=20;L<=b-2;L+=5)o.push(L);return o};
export const abNext=h=>{const s=abStarts(h),l=s[s.length-1];return l===ABL?20:l+5};
export const abStart=h=>{const s=abStarts(h),v=(S.abS||{})[h];return s.includes(v)?v:s[s.length-1]};
// 光譜等級：每級怪物生命 ×1.28、傷害 ×1.13、數量 +8%、速度 +3%，獎勵 +20%；並且多一條懲罰（往上累積）
export const TIERS=[
 {k:'',nm:'無光',c:'#8e8e93'},
 {k:'Y',nm:'幽燼',c:'#9b7bb8',p:'疾行',d:'怪物移動速度再 +15%'},
 {k:'T',nm:'冥霜',c:'#b07cc6',p:'枯癒',d:'生命回復 −30%'},
 {k:'L',nm:'緋淵',c:'#d0453a',p:'裂殖',d:'精英死亡時分裂成 3 隻快速怪'},
 {k:'M',nm:'赤曜',c:'#ff5a3c',p:'焚跡',d:'怪物死亡時可能留下火池，精英必定留下'},
 {k:'K',nm:'琥炎',c:'#ff9f0a',p:'速怒',d:'首領提早在 25 秒狂暴'},
 {k:'G',nm:'金陽',c:'#ffd60a',p:'異變',d:'15% 的普通怪物帶詞綴'},
 {k:'F',nm:'曦白',c:'#fff1c2',p:'箭雨',d:'遠程怪加倍，子彈更快'},
 {k:'A',nm:'蒼輝',c:'#dce9ff',p:'潮湧',d:'深淵潮每 60 秒一次'},
 {k:'B',nm:'藍熾',c:'#7cc4ff',p:'護盾',d:'怪物帶 35% 生命的護盾'},
 {k:'O',nm:'天穹烈陽',c:'#5ac8fa',p:'雙王',d:'最後一層出現兩隻首領'}];
export const tierName=t=>t?`${TIERS[t].k} ${TIERS[t].nm}`:TIERS[0].nm;
// 首通獎勵：地圖 × 光譜 55 格，全帳號共用
const MAPSK=[null,'chain','nova','rain','skel','poison'];
const TSU=[null,'chainp','legion','burst','shock','lethal','leech','near','snipe','exec','boss'];
const XSU={'1-1':'split','2-1':'ignite','3-1':'chill','4-1':'orbs','1-2':'conc'};
// 開局就有的輔助；傳說輔助只會從首領掉落
export const BASE_SK=['fireball','frostcleave','whirl','homing','turret'];
export const BASE_SU=['brutal','elem','haste','wide','pierce','crit','fireup','amp','ringup','bigshot','orbitfast','addcold','sear','rend','claw','vital'];
// D4 的新技能與輔助：依格子的難度（地圖 + 光譜）排進原本只給星塵的格子，最難的 5 格留給星塵
const D4R=['boomer','frost','spike','moving','cloud','swift','quick','trail','ret','giant','dash','home','linger','kcast','totem','spiral','frenzy','blackhole','scorch','melt','grav','beam','pulse','feast','ward','mirror','hcast','still','dcast','thunder'];
const D4C={};(()=>{const c=[];for(let m=1;m<MAPN;m++)for(let t=1;t<=TMAX;t++)if(!XSU[m+'-'+t])c.push([m,t]);c.sort((a,b)=>a[0]+a[1]-b[0]-b[1]||a[1]-b[1]);D4R.forEach((id,i)=>D4C[c[i].join('-')]=id)})();
export function cellReward(m,t){
 if(t===0)return{sk:MAPSK[m]};
 if(m===MAPN)return{su:TSU[t]};
 if(XSU[m+'-'+t])return{su:XSU[m+'-'+t]};
 const d=D4C[m+'-'+t];if(d)return SK[d]?{sk:d}:{su:d};
 return{dust:Math.round(3*m*(1+0.5*t))*5};
}
// 每位英雄各自的進度：mc[m] = 這張地圖通關過的最高光譜（-1 = 沒通過）
export const mc=h=>S.mc[h]||(S.mc[h]=[0,-1,-1,-1,-1,-1]);
// 地圖整個帳號共用：任何英雄通關前一張就開放
export const mapOpen=m=>m===1||Object.values(S.mc).some(a=>a[m-1]>=0);
// 光譜每位英雄各自一格一格往上：要先通關同地圖低一級；第 2 張起還要通關前一張地圖的同光譜
// 帳號裡有任何英雄在無光通關過這張地圖
export const mapDone=m=>Object.values(S.mc).some(a=>a[m]>=0);
export const cellOpen=(h,m,t)=>t===0?mapOpen(m):mc(h)[m]>=t-1&&(m===1||mc(h)[m-1]>=t);
export const topTier=h=>Math.max(-1,...mc(h).slice(1));
export const claimed=(m,t)=>!!S.fc[m+'-'+t];
export const rewardText=r=>r.sk?SK[r.sk].nm:r.su?SU[r.su].nm:`星塵 ${r.dust}`;
// 領取首通獎勵：解鎖技能或給星塵，回傳顯示用文字；已領過回傳空字串
export function claim(m,t){
 const k=m+'-'+t;if(S.fc[k])return'';S.fc[k]=1;const r=cellReward(m,t),id=r.sk||r.su;
 if(id&&!S.unl.includes(id))S.unl.push(id);if(r.dust)S.dust+=r.dust;
 return rewardText(r);
}
// 技能從哪裡解鎖（技能頁顯示用）
export function whereUnl(id){
 if((SK[id]||SU[id]||{}).ab)return'歸墟之下第 30 層';
 const dp=(SK[id]||SU[id]||{}).dp;if(dp)return`首領掉落（${MAPS[dp].nm}通關後）`;
 if(SU[id]&&SU[id].r==='l')return'首領掉落';
 for(let t=0;t<=TMAX;t++)for(let m=1;m<=MAPN;m++){const r=cellReward(m,t);if(r.sk===id||r.su===id)return`${MAPS[m].nm} · ${tierName(t)} 首通`}
 return'無盡模式';
}

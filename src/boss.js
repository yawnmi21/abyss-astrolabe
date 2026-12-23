'use strict';
import './state.js';
import { ABL, MAPS } from './maps.js';
import { adds, spawn } from './game.js';

// ================= 首領專屬招式 =================
// G.Tl 是地上的預兆：c 圓形、l 直線（x,y 起點，dx,dy 向量）；時間到，站在裡面就受傷。英雄會自己閃（heroMove）
export const BMV=[null,
 {mv:'直線衝撞',wk:'撞完停住 2 秒'},
 {mv:'放出誘餌燈，把你吸過去再咬下',wk:'先打掉燈，牠停住 3 秒'},
 {mv:'詠唱後連落四道雷',wk:'唸完停住 1 秒・感電打斷則停住 3 秒'},
 {mv:'閉殼 5 秒，直接傷害 −60%',wk:'召喚、區域、持續傷害無視硬殼・張口 3 秒會受傷更多'},
 {mv:'血量剩 2/3、1/3 時變換型態',wk:'變換時停住 2 秒'}];
export const WEAK=1.5;
// 哪一隻用哪一招：各地圖自己的；超深淵帶的前幾層與歸墟輪流用前四招
export const actOf=(m,L)=>m>0&&m<5?m:(L-(m?MAPS[m].L0:ABL))%4+1;
export const stagger=(e,s)=>{e.wkT=G.t+s;e.cs=0;e.dsh=null;e.shl=0;G.Tl=G.Tl.filter(z=>z.e!==e)};
const fx=(k,x,y,r,c,l)=>{if(!G.silent)G.Fx.push({k,x,y,r,c,t:0,l,f:1})};
const inZ=(z,x,y,p)=>{if(z.k==='c')return(x-z.x)**2+(y-z.y)**2<(z.r+p)**2;const q=z.dx*z.dx+z.dy*z.dy,s=Math.max(0,Math.min(1,((x-z.x)*z.dx+(y-z.y)*z.dy)/q));return(x-z.x-z.dx*s)**2+(y-z.y-z.dy*s)**2<(z.r+p)**2};
// 英雄要往哪閃：[x, y] 單位向量乘上急迫程度；不在範圍裡回傳 null
export function dodge(z){
 const m=26;if(!inZ(z,0,0,m))return null;
 let x=-z.x,y=-z.y;if(z.k==='l'){const L=Math.hypot(z.dx,z.dy)||1,nx=-z.dy/L,ny=z.dx/L,s=nx*x+ny*y>=0?1:-1;x=nx*s;y=ny*s}
 const d=Math.hypot(x,y);if(d<1)return[4,0];return[x/d*4,y/d*4]}
// 每一幀：回傳 true 代表這一幀站著不動、也不咬人
export function bossAct(e,dt){
 const g=G;if(e.wkT>g.t)return true;if(!e.act)return false;
 const d=Math.hypot(e.x,e.y)||1;
 if(e.act===1){
  if(e.dsh){const k=Math.min(dt,e.dsh.t);e.x+=e.dsh.vx*k;e.y+=e.dsh.vy*k;if((e.dsh.t-=dt)<=0)stagger(e,2);return true}
  if(e.cs>0){if((e.cs-=dt)<=0){e.cs=0;e.dsh={vx:e.aim[0]/0.25,vy:e.aim[1]/0.25,t:0.25}}return true}
  if((e.bt-=dt)<=0&&d<360){e.bt=6;e.cs=0.8;const L=Math.min(d+140,440),k=Math.random()*0.7,ax=(g.vx||0)*k-e.x,ay=(g.vy||0)*k-e.y,q=Math.hypot(ax,ay)||1;e.aim=[ax/q*L,ay/q*L];g.Tl.push({k:'l',x:e.x,y:e.y,dx:e.aim[0],dy:e.aim[1],r:e.r+8,t:0.8,T:0.8,dmg:e.dmg*1.5,e})}
  return e.cs>0}
 if(e.act===2){
  if((e.bt-=dt)<=0){e.bt=8;const a=Math.random()*6.283,W=g.aw/2-40,H=g.ah/2-40,x=Math.max(g.ax-W,Math.min(g.ax+W,Math.cos(a)*120)),y=Math.max(g.ay-H,Math.min(g.ay+H,Math.sin(a)*120));
   const u=spawn('n',x,y);Object.assign(u,{ty:'lure',r:12,hp:e.mhp*0.05,mhp:e.mhp*0.05,spd:0,dmg:0,xp:0,w:0,af:null,af2:null,reg:0,dr:0,shd:0,c:'#ffe08a'});g.Tl.push({k:'c',x,y,r:75,t:4,T:4,dmg:e.dmg*1.6,e,lu:u})}
  return false}
 if(e.act===3){
  if(e.cs){if(e.sh>0){fx('ring',e.x,e.y,60,'#ffd60a',0.4);stagger(e,3);return true}
   e.cs-=dt;while(e.bn<4&&e.cs<1.05-e.bn*0.35){e.bn++;g.Tl.push({k:'c',x:(g.vx||0)*0.6*Math.random(),y:(g.vy||0)*0.6*Math.random(),r:52,t:0.9,T:0.9,dmg:e.dmg*1.2,e,bolt:1})}if(e.cs<=-1)stagger(e,1);return true}
  if((e.bt-=dt)<=0){e.bt=6;e.cs=2.4;e.bn=0}
  return e.cs>0}
 if((e.bt-=dt)<=0){if(!(e.shl>0)){e.shl=1;e.bt=5}
  else{stagger(e,3);e.bt=2;adds(4,'fast',e.x,e.y);const a0=Math.atan2(-e.y,-e.x);for(let j=-2;j<=2;j++)g.Bo.push({x:e.x,y:e.y,vx:Math.cos(a0+j*0.28)*160,vy:Math.sin(a0+j*0.28)*160,dmg:e.dmg*0.6})}}
 return false}
// 預兆倒數；回傳這一幀打在英雄身上的傷害
export function stepTl(dt){
 const g=G;let v=0;
 for(const z of g.Tl){
  if(z.e.hp<=0){z.t=-1;if(z.lu)z.lu.hp=0;continue}
  if(z.lu){if(z.lu.hp<=0){z.t=-1;z.won=1;continue}z.x=z.lu.x;z.y=z.lu.y}
  if((z.t-=dt)>0)continue;
  if(inZ(z,0,0,6))v+=z.dmg;if(z.lu)z.lu.hp=0;
  if(z.k==='c'){fx('ring',z.x,z.y,z.r,z.bolt?'#ffd60a':'#ff2d55',0.35);if(z.bolt&&!g.silent)g.Fx.push({k:'line',pts:[[z.x+20,z.y-300],[z.x-10,z.y-120],[z.x,z.y]],c:'#ffd60a',t:0,l:0.25})}
  if(!g.silent)g.shake=Math.max(g.shake,6)}
 const won=g.Tl.filter(z=>z.won);g.Tl=g.Tl.filter(z=>z.t>0);for(const z of won)stagger(z.e,3);
 return v}

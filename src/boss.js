'use strict';
import './state.js';
import { MAPS } from './maps.js';
import { adds, spawn } from './game.js';

// ================= 首領專屬招式 =================
// G.Tl 是地上的預兆：c 圓形、o 環形（r 以內安全）、l 直線（x,y 起點，dx,dy 向量）；時間到，站在裡面就受傷。英雄會自己閃（heroMove）
export const BMV=[null,
 {mv:'直線衝撞',wk:'撞完停住 2 秒'},
 {mv:'放出誘餌燈，把你吸過去再咬下',wk:'先打掉燈，牠停住 3 秒'},
 {mv:'詠唱後連落四道雷',wk:'唸完停住 1 秒・感電打斷則停住 3 秒'},
 {mv:'閉殼 5 秒，直接傷害 −60%',wk:'召喚、區域、持續傷害無視硬殼・張口 3 秒會受傷更多'},
 {mv:'血量剩 2/3、1/3 時變換型態',wk:'變換時停住 2 秒'}];
export const WEAK=1.5;
// 哪一隻的招牌招式：各地圖自己的；超深淵帶的前幾層與歸墟輪流用前四招
export const actOf=(m,L)=>m>0&&m<5?m:(L-(m?MAPS[m].L0:1))%4+1;
// 招式名稱：1–4 是四位首領的招牌，後面兩招跟著同一位；13、14 是歸墟之心，15、16 是精英
export const MVN=[null,'衝撞','誘餌燈','詠唱','閉殼','潮環','裂浪','熄燈','撕咬','雷柵','回聲','沉錨','噴潮','塌縮','群星','撲擊','震地'];
export const OWN=[[13,14],[1,5,6],[2,7,8],[3,9,10],[4,11,12]];
// 難度 0–5：光譜幾級就是幾，歸墟每 4 層算一級。首領與精英的生命、第一招與出招間隔都看它
export const hard=()=>G.m?Math.min(5,G.T):Math.min(5,G.L/4);
// 首領生命倍率：無光 ×3，光譜前面加得快、後面放緩，最多約 ×7.7。首領戰小怪很少、分攤不了傷害，血要夠厚才打得完一輪招式
export const bossHp=()=>3*(1+0.7*Math.sqrt(hard()));
export const firstMv=()=>Math.max(1.5,3-0.5*hard());
const gap=e=>e.k===1?5:Math.max(3,4.5-0.5*hard());
// 首領這一層會用的招：平常兩招，地圖最後一層全用；歸墟每 10 層多混一招別人的
export function movesOf(act,fin){
 const o=OWN[act];if(!act||fin)return[...o];
 const l=[o[0],o[1+G.L%2]];if(!G.m){const rest=OWN.slice(1).flat().filter(x=>!l.includes(x));for(let n=Math.min(3,Math.floor(G.L/10));n--;)l.push(rest.splice(Math.floor(Math.random()*rest.length),1)[0])}
 return l}
export const stagger=(e,s)=>{e.wkT=G.t+s;e.cs=0;e.dsh=null;e.shl=0;if(e.cur){e.cur=0;e.bt=gap(e)}G.Tl=G.Tl.filter(z=>z.e!==e)};
const fx=(k,x,y,r,c,l)=>{if(!G.silent)G.Fx.push({k,x,y,r,c,t:0,l,f:1,en:1})};
const inZ=(z,x,y,p)=>{if(z.k==='o'){const d=Math.hypot(x-z.x,y-z.y);return d>z.r-p&&d<z.r2+p}if(z.k==='c')return(x-z.x)**2+(y-z.y)**2<(z.r+p)**2;const q=z.dx*z.dx+z.dy*z.dy,s=Math.max(0,Math.min(1,((x-z.x)*z.dx+(y-z.y)*z.dy)/q));return(x-z.x-z.dx*s)**2+(y-z.y-z.dy*s)**2<(z.r+p)**2};
// 英雄要往哪閃：[x, y] 單位向量乘上急迫程度；不在範圍裡回傳 null
export function dodge(z){
 const m=26;if(!inZ(z,0,0,m))return null;
 let x=-z.x,y=-z.y;if(z.k==='o'){const d=Math.hypot(x,y);if(d<(z.r+z.r2)/2){x=-x;y=-y}}if(z.k==='l'){const L=Math.hypot(z.dx,z.dy)||1,nx=-z.dy/L,ny=z.dx/L,s=nx*x+ny*y>=0?1:-1;x=nx*s;y=ny*s}
 const d=Math.hypot(x,y);if(d<1)return[4,0];return[x/d*4,y/d*4]}
// 預兆：dm 是首領傷害的倍率
const tl=(e,z,dm)=>G.Tl.push({...z,T:z.t,dmg:e.dmg*dm,e});
const circ=(e,x,y,r,t,dm,o)=>tl(e,{k:'c',x,y,r,t,...o},dm);
const beam=(e,x,y,a,L,r,t,dm,o)=>tl(e,{k:'l',x,y,dx:Math.cos(a)*L,dy:Math.sin(a)*L,r,t,...o},dm);
const RD=Math.random,inArena=(x,y)=>{const g=G,W=g.aw/2-40,H=g.ah/2-40;return[Math.max(g.ax-W,Math.min(g.ax+W,x)),Math.max(g.ay-H,Math.min(g.ay+H,y))]};
// 瞄準英雄前方，直線預兆 t 秒後衝過去
const aim=(e,L,t,dm)=>{const g=G,k=RD()*0.7,ax=(g.vx||0)*k-e.x,ay=(g.vy||0)*k-e.y,q=Math.hypot(ax,ay)||1;e.cs=t;e.aim=[ax/q*L,ay/q*L];beam(e,e.x,e.y,Math.atan2(ay,ax),L,e.r+8,t,dm)};
// 回傳 true 代表衝完了
const dashing=(e,dt)=>{
 if(e.dsh){const k=Math.min(dt,e.dsh.t);e.x+=e.dsh.vx*k;e.y+=e.dsh.vy*k;if((e.dsh.t-=dt)<=0){e.dsh=null;return true}return false}
 if((e.cs-=dt)<=0){e.cs=0;e.dsh={vx:e.aim[0]/0.25,vy:e.aim[1]/0.25,t:0.25}}return false};
const fan=e=>{const a0=Math.atan2(-e.y,-e.x);for(let j=-2;j<=2;j++)G.Bo.push({x:e.x,y:e.y,vx:Math.cos(a0+j*0.28)*160,vy:Math.sin(a0+j*0.28)*160,dmg:e.dmg*0.42})};
// 站著等預兆落完再停住 st 秒；dur 要比預兆久一點，不然停住時會把還沒落下的一起清掉
const cast=(go,dur,st,tick)=>({go(e,d){e.cs=dur;e.bn=0;go(e,d)},run(e,dt){e.cs-=dt;if(tick)tick(e,dur-e.cs,dt);if(e.cs<=0)stagger(e,st);return true}});
// 每招：go 起手、run 每一幀（回傳 true 代表站著不動）、far 超過這個距離就先不出
const MV={
 1:{far:360,go(e,d){aim(e,Math.min(d+140,440),0.8,1.5)},run(e,dt){if(dashing(e,dt))stagger(e,2);return true}},
 2:{go(e){const a=RD()*6.283,[x,y]=inArena(Math.cos(a)*120,Math.sin(a)*120),hp=e.mhp*0.05/bossHp(),u=spawn('n',x,y);
   Object.assign(u,{ty:'lure',r:12,hp,mhp:hp,spd:0,dmg:0,xp:0,w:0,af:null,af2:null,reg:0,dr:0,shd:0,c:'#ffe08a'});circ(e,x,y,75,4,1.6,{lu:u});e.cs=4.1},
  run(e,dt){if((e.cs-=dt)<=0){e.cs=0;e.cur=0;e.bt=gap(e)}return false}},
 3:{go(e){e.cs=2.4;e.bn=0},run(e,dt){if(e.sh>0){fx('ring',e.x,e.y,60,'#ffd60a',0.4);stagger(e,3);return true}
   e.cs-=dt;while(e.bn<4&&e.cs<1.05-e.bn*0.35){e.bn++;circ(e,(G.vx||0)*0.6*RD(),(G.vy||0)*0.6*RD(),52,0.9,1.2,{bolt:1})}if(e.cs<=-1)stagger(e,1);return true}},
 4:{go(e){e.shl=1;e.cs=5},run(e,dt){if((e.cs-=dt)<=0){stagger(e,3);adds(4,'fast',e.x,e.y);fan(e)}return false}},
 5:{far:300,...cast(e=>tl(e,{k:'o',x:e.x,y:e.y,r:105,r2:270,t:1.3},1.2),1.4,1.5)},
 6:{far:360,...cast(e=>{const a=Math.atan2(-e.y,-e.x);for(const j of[-0.55,0,0.55])beam(e,e.x,e.y,a+j,420,26,1,1.2)},1.1,1.5)},
 // 三盞燈有兩盞是假的，快炸時才熄掉
 7:cast(e=>{const a=RD()*6.283,n=Math.floor(RD()*3);for(let j=0;j<3;j++){const[x,y]=inArena(Math.cos(a+j*2.094)*75,Math.sin(a+j*2.094)*75);circ(e,x,y,62,j===n?2:1.1,1.4,j===n?{}:{fake:1})}},2.1,1.5),
 8:{far:240,go(e,d){e.bn=0;aim(e,Math.min(d+60,240),0.55,1)},run(e,dt){if(dashing(e,dt)){if(e.bn++)stagger(e,2);else aim(e,Math.min(Math.hypot(e.x,e.y)+60,240),0.55,1)}return true}},
 9:cast(e=>{const a=RD()*6.283,x=(G.vx||0)*0.4,y=(G.vy||0)*0.4;for(const b of[a,a+1.571])beam(e,x-Math.cos(b)*300,y-Math.sin(b)*300,b,600,20,1.1,1.05,{bolt:1})},1.2,1.5),
 10:cast(()=>{},2.1,1.5,(e,t)=>{while(e.bn<3&&t>e.bn*0.5){e.bn++;circ(e,0,0,46,0.9,0.9,{bolt:1})}}),
 11:cast(e=>circ(e,(G.vx||0)*0.5,(G.vy||0)*0.5,92,1.3,1.5,{mud:1}),1.4,2),
 // 推的力道在 heroMove 裡
 12:cast(e=>{e.psh=1},1.3,1.5,(e,t)=>{if(t>=0.8&&!e.bn){e.bn=1;fan(e)}}),
 13:cast(e=>circ(e,e.x,e.y,125,1.8,1.6,{pull:1}),1.9,2),
 14:cast(()=>{},2.5,1.5,(e,t)=>{while(e.bn<6&&t>e.bn*0.28){e.bn++;const a=RD()*6.283,r=RD()*70;circ(e,Math.cos(a)*r,Math.sin(a)*r,38,0.95,1)}}),
 15:{far:200,go(e,d){aim(e,Math.min(d+50,220),0.7,1.5)},run(e,dt){if(dashing(e,dt))stagger(e,1);return true}},
 16:{far:200,...cast(e=>circ(e,0,0,58,0.95,1.3),1.05,1)}};
// 同時最多兩隻精英出招，免得滿地都是預兆
const EMAX=2;
// 每一幀：回傳 true 代表這一幀站著不動、也不咬人
export function bossAct(e,dt){
 const g=G;if(e.wkT>g.t)return true;const l=e.mvs||(e.act?[e.act]:[]);if(!l.length)return false;
 const d=Math.hypot(e.x,e.y)||1;
 if(!e.cur){
  if((e.bt-=dt)>0)return false;
  const k=l[(e.mi||0)%l.length],m=MV[k];if(m.far&&d>m.far)return false;
  if(e.k===1&&g.E.reduce((n,o)=>n+(o.k===1&&o.hp>0&&o.cur?1:0),0)>=EMAX){e.bt=0.5;return false}
  e.mi=(e.mi||0)+1;e.cur=k;e.psh=0;m.go(e,d)}
 return MV[e.cur].run(e,dt)}
// 預兆倒數；回傳這一幀打在英雄身上的傷害，其中精英的部分記在 G.tlE
export function stepTl(dt){
 const g=G;let v=0;g.tlE=0;
 for(const z of g.Tl){
  if(z.e.hp<=0){z.t=-1;if(z.lu)z.lu.hp=0;continue}
  if(z.lu){if(z.lu.hp<=0){z.t=-1;z.won=1;continue}z.x=z.lu.x;z.y=z.lu.y}
  if((z.t-=dt)>0)continue;
  if(z.fake)continue;if(inZ(z,0,0,6)){v+=z.dmg;if(z.e.k===1)g.tlE+=z.dmg}if(z.lu)z.lu.hp=0;
  if(z.mud)g.Hz.push({x:z.x,y:z.y,r:z.r*0.8,t:4,dmg:0,mud:1});
  if(z.k==='c'){fx('ring',z.x,z.y,z.r,z.bolt?'#ffd60a':'#ff2d55',0.35);if(z.bolt&&!g.silent)g.Fx.push({k:'line',pts:[[z.x+20,z.y-300],[z.x-10,z.y-120],[z.x,z.y]],c:'#ffd60a',t:0,l:0.25,en:1})}
  if(!g.silent)g.shake=Math.max(g.shake,6)}
 const won=g.Tl.filter(z=>z.won);g.Tl=g.Tl.filter(z=>z.t>0);for(const z of won)stagger(z.e,3);
 return v}

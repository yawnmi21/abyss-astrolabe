'use strict';
import '../state.js';
import { imp, impCap, impCost, impUsed, lit, ringCap, route, save, setRoute } from '../save.js';
import { mapDone } from '../maps.js';
import { HOLE, SKK, SU, SUK, holeOk, supTags } from '../skills.js';
import { unl } from '../save.js';
import { starters } from '../game.js';
import { FORMT, ROLE } from '../notes.js';
import { GOAL_MAX, solve } from '../route.js';
import { DOMAIN } from '../domain.js';
import { canImp, freePts, impFull, impMax, impOk, keepValid, lightTo, lightUp, optCost, refund, refundOf, resetAll, resetCost, swap, swapOf, syncRun, talPts, trimImp } from '../talent.js';
import { SEC, W8, secAng } from '../sectors.js';
import { TN, descStat, flv, fx, nb, num, plus } from '../text.js';
import { BAND, CL, CORE, EDGES, HKN, MUT, N, ORB, RING_WHY, clMul, mastMul, stVal, TR, TYN, abMax, bfsPath, blockWhy, closed, kAlt, kOf, ndesc, nmOf, optLock, optsOf, clOf, lumOf, lumSel, resPct, tagOf } from '../tree.js';
import { AFF, GLYPH, KSA, LUMB, LUMT, SECAFF, glyphR, holeMul } from '../talents.js';
import { recalc, supTxt } from '../game.js';
import { fit } from './run.js';
import { $, artImg, ask, showOn } from '../util.js';

// ================= 天賦樹畫面 =================
export const tc=$('tc'),tx=tc.getContext('2d');
export const TV={x:0,y:0,z:0.2,sel:-1,q:'',tag:'',goals:[],pv:[],gk:'',rt:'all',hp:null};treeDirty=true;
export const curAlloc=()=>new Set([0,...lit(S.hero)]);
// 藍圖的範圍：核心＋藍圖上的節點；已點亮的都在藍圖裡時，點亮就不用先換藍圖
const plan=()=>new Set([0,...route()]),inPlan=()=>{const p=plan();return lit(S.hero).every(i=>p.has(i))};
// 目標：連到全部目標最省點的走法，算好放在 TV.pv；換英雄或換藍圖就清掉
function setGoals(g){TV.goals=g;TV.gk=S.hero+(S.rsel[S.hero]||0);TV.pv=g.length?solve(plan(),g)||[]:[];treeDirty=true}
const goals=()=>{if(TV.goals.length&&TV.gk!==S.hero+(S.rsel[S.hero]||0))setGoals([]);return TV.goals};
const START_N=8;// 點亮不到 8 點時，圈出適合的起步天賦
export function star(ctx,x,y,r,n,inner){ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,rr=i%2?r*inner:r;i?ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):ctx.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath()}
export const LBP={key:4,gate:3,res:3,hero:3,mu:3,fork:3,mast:3,glyph:3,note:2,conv:2,prism:2,worm:1};
export const TYC={res:'#64d2ff',hero:'#ffd60a',mast:'#6cf2a0',glyph:'#5ac8fa',conv:'#ff7a45',fork:'#ff9f0a',mu:'#bf5af2',aura:'#ffd60a',prism:'#ffffff',grow:'#6cf2a0',tide:'#64d2ff',edge:'#ff453a',meteor:'#ffd60a',worm:'#e040fb'};
export const TART={res:'socket',hero:'keystone',mast:'growth',glyph:'socket',star:'star',note:'notable',key:'keystone',gate:'gate',sock:'socket',mu:'mutate',conv:'convert',aura:'aura',prism:'prism',fork:'fork',worm:'wormhole',grow:'growth',edge:'edge',tide:'tide',meteor:'meteor'};
export const TSZ={res:34,hero:30,mast:36,glyph:36,star:16,note:32,key:48,gate:44,sock:28,mu:36,conv:36,aura:38,prism:36,fork:36,worm:26,grow:24,edge:24,tide:24,meteor:24};
export const BIGT=new Set(['conv','fork','mu','aura','prism']);
const STARS=new Set(['small','star','note','key']);
export const LBY=n=>n.t==='key'||n.hk==='f'?36:BIGT.has(n.t)||n.t==='note'||n.t==='gate'||n.t==='sock'?26:20;
// 深海裡的浮游光點：固定位置，只算一次
const DUST=(()=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;return Array.from({length:700},()=>{const a=r()*6.283,d=Math.sqrt(r())*2400;return[Math.cos(a)*d,Math.sin(a)*d,0.6+r()*1.6,0.08+r()*0.3]})})();
// 節點顏色：沒有扇區的（起點、本命）用青白色
const nc=n=>n.s<0?'#c8fffb':n.t==='small'?AFF[lumSel(n,S.hero)].c:n.t==='root'?AFF[SECAFF[n.s]].c:SEC[n.s].c;
// 點亮的光暈（兩圈淡色，不用漸層，畫很多個也不卡）
function halo(x,y,r,c){tx.fillStyle=c+'14';tx.beginPath();tx.arc(x,y,r*2,0,7);tx.fill();tx.fillStyle=c+'2e';tx.beginPath();tx.arc(x,y,r*1.25,0,7);tx.fill()}
export function drawTree(){
 treeDirty=false;rRoutes();const[w,h]=fit(tc);tx.setTransform(DPR,0,0,DPR,0,0);tx.fillStyle='#02070b';tx.fillRect(0,0,w,h);
 const z=TV.z;tx.setTransform(DPR*z,0,0,DPR*z,DPR*(w/2-TV.x*z),DPR*(h/2-TV.y*z));
 // 星雲
 // 每個扇區一團色雲（外圈大而淡、內圈小而亮），再撒上浮游光點
 SEC.forEach((s,i)=>{const a=secAng(i);for(const[d,R,al]of[[1150,1150,'16'],[900,520,'12']]){const x=Math.cos(a)*d,y=Math.sin(a)*d,g=tx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,s.c+al);g.addColorStop(1,s.c+'00');tx.fillStyle=g;tx.beginPath();tx.arc(x,y,R,0,7);tx.fill()}});
 for(const[x,y,r,a]of DUST){tx.fillStyle=`rgba(159,255,250,${a})`;tx.beginPath();tx.arc(x,y,Math.max(r,0.8/z),0,7);tx.fill()}
 // 只畫這張藍圖：已點亮但不在這張藍圖上的，留一條淡線
 const lt=curAlloc(),rt=route(),pl=plan(),al=new Set([...lt].filter(i=>pl.has(i))),gls=new Set(goals()),qs=new Set([...rt,...TV.pv]),sts=new Set(al.size<=START_N&&!TV.tag&&!TV.q&&!gls.size?starters(S.hero):[]),ps=new Set([...al,...rt]);
 const minx=TV.x-w/2/z-40,maxx=TV.x+w/2/z+40,miny=TV.y-h/2/z-40,maxy=TV.y+h/2/z+40;
 const vis=n=>n.x>minx&&n.x<maxx&&n.y>miny&&n.y<maxy;
 const pass=(f,c,lw)=>{tx.strokeStyle=c;tx.lineWidth=lw;tx.beginPath();for(const[a,b]of EDGES){const A=N[a],B=N[b];if(A.t==='worm'&&B.t==='worm')continue;if(!vis(A)&&!vis(B))continue;if(!f(a,b))continue;tx.moveTo(A.x,A.y);if(A.rk!=null&&A.rk===B.rk){const p=Math.atan2(A.y,A.x),q=Math.atan2(B.y,B.x);tx.arc(0,0,TR[A.rk],p,q,Math.sin(q-p)<0)}else tx.lineTo(B.x,B.y)}tx.stroke()};
 // 連線：沒點的幾乎透明；路線用扇區色虛線；點過的用扇區色實線加光暈（依顏色分批畫）
 pass(()=>true,'rgba(255,255,255,.1)',Math.max(1.2,0.9/z));
 const ec=(a,b)=>{const B=N[b].s>=0?N[b]:N[a];return B.s<0?'#c8fffb':SEC[B.s].c};
 const cols=[...SEC.map(s=>s.c),'#c8fffb'];
 tx.setLineDash([8/z,6/z]);for(const c of cols)pass((a,b)=>ec(a,b)===c&&(qs.has(a)||al.has(a))&&(qs.has(b)||al.has(b))&&!(al.has(a)&&al.has(b)),c+'99',Math.max(2.2,1.6/z));tx.setLineDash([]);
 if(lt.size>al.size)for(const c of cols)pass((a,b)=>ec(a,b)===c&&lt.has(a)&&lt.has(b)&&!(al.has(a)&&al.has(b)),c+'55',Math.max(1.6,1.2/z));
 for(const c of cols)pass((a,b)=>ec(a,b)===c&&al.has(a)&&al.has(b),c+'33',Math.max(9,6/z));
 for(const c of cols)pass((a,b)=>ec(a,b)===c&&al.has(a)&&al.has(b),c,Math.max(2.6,1.8/z));
 // 蟲洞：選取或已點時才畫出遠方連線
 for(const n of N)if(n.t==='worm'&&n.id<n.wp&&(TV.sel===n.id||TV.sel===n.wp||al.has(n.id)||al.has(n.wp))){const B=N[n.wp];tx.strokeStyle='#e040fb88';tx.lineWidth=Math.max(2,1.5/z);tx.setLineDash([10/z,8/z]);tx.beginPath();tx.moveTo(n.x,n.y);tx.quadraticCurveTo((n.x+B.x)*0.15,(n.y+B.y)*0.15,B.x,B.y);tx.stroke();tx.setLineDash([])}
 // 完成的星座：外圈光暈
 for(const c of CL){const C=N[c.c];if(!vis(C)||!c.m.every(i=>al.has(i)))continue;tx.strokeStyle=SEC[C.s].c+'55';tx.lineWidth=3;tx.beginPath();tx.arc(C.x,C.y,ORB[C.r-1]+12,0,7);tx.stroke()}
 // 選取的黑洞：顯示作用半徑
 const gs=S.gsock[S.hero]||{};
 for(const n of N)if(n.t==='glyph'&&gs[n.id]&&(TV.sel===n.id||ps.has(n.id))&&vis(n)){const g=GLYPH[gs[n.id]],c=g.c<0?'#ffd60a':AFF[g.c].c;tx.fillStyle=c+'0d';tx.strokeStyle=c+'66';tx.lineWidth=1.5/z;tx.setLineDash([6/z,6/z]);tx.beginPath();tx.arc(n.x,n.y,glyphR(S.glyphs[gs[n.id]]||1),0,7);tx.fill();tx.stroke();tx.setLineDash([])}
 const q=TV.q,lbl=z>0.55,gly=z>0.3;
 tx.textAlign='center';tx.textBaseline='middle';
 const labs=[];
 for(const n of N){if(!vis(n))continue;
  const col=nc(n);const on=al.has(n.id),inq=qs.has(n.id);
  // 規劃中（已點＋路線）還點不到：變暗
  const why=!on&&!inq&&blockWhy(ps,n.id);let im=null;
  // 還沒開放：只留一個黑圓，名字與圖示都不畫
  if(!on&&!inq&&(closed(n)||n.t==='gate'&&why||n.t==='worm'&&n.r<=ringCap()&&lockedN(n))){tx.beginPath();tx.arc(n.x,n.y,n.t==='worm'?9:12,0,7);tx.fillStyle='#050509';tx.fill();tx.strokeStyle='rgba(255,255,255,.13)';tx.lineWidth=2;tx.stroke();
   if(n.id===TV.sel){tx.strokeStyle='#fff';tx.lineWidth=2/z;tx.beginPath();tx.arc(n.x,n.y,20,0,7);tx.stroke()}continue}
  // 小點、星座星、重要天賦、基石用星形；其他特殊節點用圖示
  if(!STARS.has(n.t)&&TART[n.t]&&(im=artImg('nodes',TART[n.t]))){const z=n.hk?({f:46,w:36}[n.hk]||30):TSZ[n.t]||22,tc=TYC[n.t]||col;
   if(on)halo(n.x,n.y,z*0.6,tc);
   else if(inq){tx.strokeStyle='#d4a514';tx.lineWidth=2.5;tx.beginPath();tx.arc(n.x,n.y,z*0.62,0,7);tx.stroke()}
   tx.globalAlpha=on?1:why?0.18:inq?0.75:0.42;tx.drawImage(im,n.x-z/2,n.y-z/2,z,z);tx.globalAlpha=1;
   if(n.t==='note'&&gly){tx.fillStyle=on?'#fff':col;tx.font='bold 13px sans-serif';tx.fillText(n.g,n.x,n.y+1)}}
  else if(n.t==='small'){if(on)halo(n.x,n.y,9,col);tx.fillStyle=on?col:'#02070b';tx.strokeStyle=on||inq?col:col+'88';tx.lineWidth=2;tx.beginPath();tx.arc(n.x,n.y,on?7:6,0,7);tx.fill();tx.stroke()}
  else if(n.t==='star'){if(on)halo(n.x,n.y,9,col);star(tx,n.x,n.y,on?9:7,4,0.32);tx.fillStyle=on?col:inq?col+'aa':'rgba(230,230,240,.55)';tx.fill()}
  else if(TYC[n.t]){const big=BIGT.has(n.t),r=big?14:10,tc=TYC[n.t];
   if(on){tx.fillStyle=tc+'33';tx.beginPath();tx.arc(n.x,n.y,r+8,0,7);tx.fill()}
   tx.beginPath();if(n.t==='prism'){tx.moveTo(n.x,n.y-r-2);tx.lineTo(n.x+r+1,n.y+r*0.8);tx.lineTo(n.x-r-1,n.y+r*0.8);tx.closePath()}else if(n.t==='edge'||n.t==='mu'){star(tx,n.x,n.y,r+2,n.t==='mu'?8:4,n.t==='mu'?0.82:0.62)}else tx.arc(n.x,n.y,r,0,7);
   tx.fillStyle=on?tc:'#101018';tx.fill();tx.strokeStyle=inq&&!on?'#d4a514':tc;tx.lineWidth=2.5;tx.stroke();
   if(gly){tx.fillStyle=on?'#000':tc;tx.font=`bold ${big?13:10}px sans-serif`;tx.fillText(n.g,n.x,n.y+(n.t==='prism'?3:1))}}
  else if(n.t==='note'){
   // 重要天賦：四芒星，中間一個深色圓放主題字
   if(on)halo(n.x,n.y,18,col);
   star(tx,n.x,n.y,on?24:21,4,0.42);tx.fillStyle=on?col:inq?col+'99':'rgba(216,216,224,.5)';tx.fill();
   tx.fillStyle='#02070b';tx.beginPath();tx.arc(n.x,n.y,9,0,7);tx.fill();
   if(gly){tx.fillStyle=on?col:'#c7c7cc';tx.font='bold 12px sans-serif';tx.fillText(n.g,n.x,n.y+1)}}
  else if(n.t==='key'){
   // 基石：八芒星；歸墟基石用紫色
   const kc=kAlt(n,S.hero)?'#bf5af2':'#ffd60a';
   if(on)halo(n.x,n.y,26,kc);
   star(tx,n.x,n.y,30,8,0.45);tx.fillStyle=on?kc:inq?kc+'aa':'rgba(242,242,247,.55)';tx.fill();
   tx.fillStyle='#02070b';tx.beginPath();tx.arc(n.x,n.y,8,0,7);tx.fill();
   if(gly){tx.fillStyle=on?kc:'#f2f2f7';tx.font='bold 11px sans-serif';tx.fillText('◆',n.x,n.y+1)}}
  else if(n.t==='gate'){
   if(on){tx.fillStyle=col+'40';tx.beginPath();tx.arc(n.x,n.y,30,0,7);tx.fill()}
   star(tx,n.x,n.y,20,4,0.42);tx.fillStyle=on?col:'#101018';tx.fill();tx.strokeStyle=inq&&!on?'#d4a514':col;tx.lineWidth=2.5;tx.stroke()}
  else if(n.t==='sock'){tx.fillStyle=on?'#5ac8fa':'#0f1a20';tx.strokeStyle=inq&&!on?'#d4a514':'#5ac8fa';tx.lineWidth=2.5;tx.beginPath();tx.rect(n.x-10,n.y-10,20,20);tx.fill();tx.stroke();
   if(gly){tx.fillStyle=on?'#000':'#5ac8fa';tx.font='bold 11px sans-serif';tx.fillText('孔',n.x,n.y+1)}}
  else if(n.t==='root'){tx.fillStyle='#04040a';tx.strokeStyle=col;tx.lineWidth=2;tx.beginPath();tx.arc(n.x,n.y,8,0,7);tx.fill();tx.stroke()}
  else{const g=tx.createRadialGradient(0,0,0,0,0,44);g.addColorStop(0,'#fff');g.addColorStop(0.35,'rgba(200,255,250,.7)');g.addColorStop(1,'rgba(95,242,230,0)');tx.fillStyle=g;tx.beginPath();tx.arc(0,0,40,0,7);tx.fill()}
  const mark=(c,r,d)=>{tx.strokeStyle=c;tx.lineWidth=Math.max(2.5,2/z);if(d)tx.setLineDash([7,5]);tx.beginPath();tx.arc(n.x,n.y,r,0,7);tx.stroke();tx.setLineDash([])};
  if(sts.has(n.id))mark('#64d2ff',30,1);
  if(TV.tag&&!lockedN(n)){const k=tagOf(n,TV.tag);if(k&1)mark('#30d158',27);if(k&2)mark('#ff9f0a',k&1?33:27)}
  if(gls.has(n.id)){mark('#fff',30);mark('#ffd60a',35)}
  if(q&&!lockedN(n)&&(nmOf(n).includes(q)||ndesc(n).some(s=>s.includes(q))||n.cl!=null&&CL[n.cl].c===n.id&&CL[n.cl].st.some(([k,v])=>descStat(k,v).includes(q)))){tx.strokeStyle='#ff375f';tx.lineWidth=3/z;tx.beginPath();tx.arc(n.x,n.y,26,0,7);tx.stroke()}
  const ist=imp(S.hero)[n.id];if(ist&&gly){tx.fillStyle='#ffd60a';tx.font='bold 10px sans-serif';tx.fillText('+'+ist,n.x,n.y-(n.t==='small'||n.t==='star'?11:22))}
  if(n.id===TV.sel){tx.strokeStyle='#fff';tx.lineWidth=2/z;tx.beginPath();tx.arc(n.x,n.y,n.t==='small'||n.t==='star'?11:28,0,7);tx.stroke()}
  if(lbl&&LBP[n.t]&&!lockedN(n))labs.push(n);
 }
 // 尚未擴展的外環蓋上暗幕
 if(ringCap()<5){const r0=BAND[ringCap()][0]-6;tx.fillStyle='rgba(2,7,11,.8)';tx.beginPath();tx.arc(0,0,2300+CORE,0,Math.PI*2);tx.moveTo(r0,0);tx.arc(0,0,r0,0,Math.PI*2,true);tx.fill('evenodd');
  tx.fillStyle='#8e8e93';tx.font=`${Math.max(14,13/z)}px sans-serif`;tx.fillText(`第 ${ringCap()+1} 環以外：${RING_WHY[ringCap()+1]}`,0,-r0-30)}
 // 標籤：依重要度排序，在螢幕座標避開重疊與頂部工具列
 labs.sort((A,B)=>LBP[B.t]-LBP[A.t]||(TV.sel===B.id)-(TV.sel===A.id));const placed=[];
 for(const n of labs){const nm=nmOf(n),fs=n.t==='key'||n.hk==='f'?13:11;tx.font=`${fs}px sans-serif`;const tw=tx.measureText(nm).width*z,th=fs*z+2;
  const sx=(n.x-TV.x)*z+w/2,sy=(n.y+LBY(n)-TV.y)*z+h/2;const r=[sx-tw/2-2,sy-th/2,sx+tw/2+2,sy+th/2];
  if(r[1]<92)continue;if(placed.some(p=>r[0]<p[2]&&r[2]>p[0]&&r[1]<p[3]&&r[3]>p[1]))continue;placed.push(r);
  tx.fillStyle=n.t==='key'||n.hk==='f'?'#ffd60a':'#c7c7cc';tx.fillText(nm,n.x,n.y+LBY(n))}
 if(z<0.2){tx.font=`bold ${22/z}px sans-serif`;SEC.forEach((s,i)=>{const a=secAng(i),r=2150+CORE;tx.fillStyle=s.c+'cc';tx.fillText(s.n,Math.cos(a)*r,Math.sin(a)*r)})}
 tx.textAlign='left';tx.textBaseline='alphabetic';
 const lum=lumOf(pl,S.hero);
 $('tpts').innerHTML=`${AFF.map((A,i)=>`<b style="color:${A.c}">${A.n} ${lum[i]}</b>`).join(' ')} <br>天賦 <b style="color:${freePts(S.hero)?'#ffd60a':'#fff'}">${lt.size-1}/${talPts(S.hero)}</b> · 印記 ${impUsed(S.hero)}/${impCap(S.hero)}`;
 rAct();
}
// 沒選節點時，底部顯示這張藍圖現在能做的事
const act=f=>()=>{f();save();syncRun();if(G&&!G.dead)recalc();treeDirty=true;tInfo()};
function rAct(){
 const el=$('tact'),h=S.hero,rt=route(),a=lit(h),ls=new Set(a),free=freePts(h),sw=swapOf();let t='',b='';
 if(TV.sel>=0){el.style.display='none';return}
 if(goals().length&&goals().every(i=>plan().has(i)))setGoals([]);// 目標都排進藍圖就收起來
 const gs=goals();
 if(gs.length)t=TV.pv.length?`${gs.length} 個目標 · 最少 ${TV.pv.length} 點`:'目標無法到達',b=`<button class="btn s" data-a="nog">清除</button>${TV.pv.length?'<button class="btn s p" data-a="plan">排入藍圖</button>':''}`;
 else if(TV.tag){let p=0,g=0;for(const n of N)if(!lockedN(n)){const k=tagOf(n,TV.tag);p+=k&1;g+=k>>1}t=FORMT[TV.tag]?`${TV.tag} <b style="color:#ff9f0a">${g} 處</b>`:`${TV.tag} · <b style="color:#30d158">產生 ${p}</b> · <b style="color:#ff9f0a">收益 ${g}</b>`;b='<button class="btn s" data-a="notag">清除</button>'}
 else if(!rt.length)t=a.length?`藍圖 ${(S.rsel[h]||0)+1} · 未規劃`:'藍圈：建議起點',b=a.length?'<button class="btn s p" data-a="copy">複製已點亮</button>':'';
 else if(sw.n)t=`更換藍圖 · 退 ${sw.n} 點`,b=`<button class="btn s p" data-a="swap" ${S.dust<sw.cost?'disabled':''}>更換 · ${sw.cost?sw.cost+' 星塵':'免費'}</button>`;
 else{const left=rt.filter(i=>!ls.has(i)).length;if(!left){el.style.display='none';return}t=`藍圖剩 ${left} 點`;b=`<button class="btn s" data-a="unplan">清空規劃</button>`+(free?`<button class="btn s p" data-a="lit">點亮 ${Math.min(left,free)} 點</button>`:'')}
 el.style.display='flex';el.innerHTML=`<span>${t}</span>${b}`;
 const F={copy:()=>setRoute([...a]),lit:lightUp,swap,nog:()=>setGoals([]),notag:()=>pickTag(''),unplan:()=>setRoute([...a]),
  // 有些節點要先點夠數量（星門），排不進去的留在目標裡
  plan:()=>{const r=keepValid([...rt,...TV.pv]),s=new Set(r),miss=gs.filter(i=>!s.has(i));setRoute(r);setGoals([]);if(miss.length)ask('無法排入：'+miss.map(i=>`${nmOf(N[i])}（${blockWhy(new Set([0,...r]),i)||'前置節點未開放'}）`).join('、'))}};
 el.querySelectorAll('button').forEach(x=>x.onclick=act(F[x.dataset.a]));
}
// 外環（需星圖擴展）與蟲洞（需星圖擴展 3 級）未開放前看不到內容
export const lockedN=n=>n.r>ringCap()||(n.t==='worm'&&!mapDone(4));
// 孔裡目前的效果；選了別顆就並排列出換上後的效果
const sel=id=>TV.hp&&TV.hp[0]===id?TV.hp[1]:'';
const swapBox=(id,c,t)=>{const k=sel(id),row=(l,x)=>`<div class="ty" style="margin-top:8px">${l}<b>${t(x)[0]}</b>　${t(x)[1]}</div>`;return!c?'':!k?row('',c):`${row('目前　',c)}<div style="color:#fff">${row('換上　',k)}</div><div class="bt"><button class="btn s p" id="hin">換上</button></div>`};
export function tInfo(){
 const el=$('tinfo');const n=N[TV.sel];if(!n){el.style.display='none';return}
 const close=()=>{TV.sel=-1;treeDirty=true;tInfo()};
 const shut=closed(n)&&!curAlloc().has(n.id)&&!route().includes(n.id);
 if(lockedN(n)||shut){el.style.display='block';el.innerHTML=`<h4 style="color:#8e8e93">未開放</h4><div class="ty">${shut?blockWhy(new Set([0]),n.id):n.t==='worm'&&n.r<=ringCap()?RING_WHY.worm:RING_WHY[n.r]}</div><div class="bt"><button class="btn s" id="tx">關閉</button></div>`;$('tx').onclick=close;return}
 const h=S.hero,rt=route(),qi=rt.indexOf(n.id),al=curAlloc();
 // 點亮：從已點亮的地方接過去；排入藍圖：只規劃，不花點
 const free=freePts(h),lp=!al.has(n.id)&&inPlan()?bfsPath(al,n.id):null,pl=plan(),pp=qi<0&&!al.has(n.id)?bfsPath(pl,n.id):null,rf=al.has(n.id)&&n.id?refundOf(n.id):null;
 const why=lp||al.has(n.id)?'':!inPlan()?'需更換藍圖':blockWhy(al,n.id)||'前置節點未開放';
 let st=al.has(n.id)?'已點亮':qi>=0?'已排入藍圖'+(why&&' · '+why):'',acts='';
 if(rf)acts=`<button class="btn s" id="trf" ${S.dust<rf.cost?'disabled':''}>退回 ${rf.n} 點 · ${rf.cost} 星塵</button>`;
 else if(n.id){if(!st)st=lp?`需要 ${lp.length} 點${free<lp.length?` · 剩 ${free} 點`:''}`:pp?`離藍圖 ${pp.length} 點 · ${why}`:blockWhy(pl,n.id)||'無法到達';
  if(lp)acts=`<button class="btn s p" id="tlit" ${free<lp.length?'disabled':''}>點亮 · ${lp.length} 點</button>`;if(goals().includes(n.id))acts+='<button class="btn s" id="tadd">取消目標</button>';else if(pp||n.t==='gate'&&qi<0)acts+=`<button class="btn s" id="tadd" ${TV.goals.length>=GOAL_MAX?'disabled':''}>${TV.goals.length>=GOAL_MAX?`目標最多 ${GOAL_MAX} 個`:'設為目標'}</button>`;if(qi>=0)acts+='<button class="btn s" id="trm">移出藍圖</button>'}
 const col=n.s<0?'#fff':n.t==='key'?'#ffd60a':SEC[n.s].c;
 let extra='';
 // 精通／星門：選一個效果
 const ist=imp(h)[n.id]||0;
 if(n.opts){const cur=optsOf(n,h),two=n.t==='mast'&&ist>=2,oc=optCost(h,n.id);extra+=`<div class="ty" style="color:#fff;margin-top:8px">${n.t==='small'?'選擇星輝':two?'選擇兩個效果':'選擇一個效果'}${oc?` · 更換 ${oc} 星塵`:''}</div><div class="bt${n.t==='small'?' g4':''}">${n.opts.map((o,i)=>{const lk=optLock(n,i,h);return`<button class="btn s${cur.includes(o)?' p':''}" data-op="${i}" ${lk||S.dust<oc&&!cur.includes(o)?'disabled':''} style="height:auto;min-height:34px;padding:4px 10px;text-align:left;line-height:1.35">${o[0]}<br><small style="opacity:.8">${n.t==='small'?AFF[i].e:lk||o[1].map(([k,v])=>fx(descStat(k,stVal(k,v,mastMul(n,ist)),v))).join('・')}</small></button>`}).join('')}</div>`}
 // 第 5 環基石：打到歸墟之下第 20 層後可以換成歸墟基石
 if(n.kd){const ab=abMax()>=20,alt=kAlt(n,h);
  extra+=ab?`<div class="ty" style="color:#fff;margin-top:8px">選擇版本</div><div class="bt"><button class="btn s${alt?'':' p'}" data-ka="0">${n.n}</button><button class="btn s${alt?' p':''}" data-ka="1" style="${alt?'':'color:#bf5af2'}">${KSA[n.s][0]}</button></div>`:`<div class="ty" style="margin-top:6px;color:#bf5af2">歸墟第 20 層開放歸墟基石</div>`}
 // 質變孔：插一個已解鎖技能的質變（同一個技能只能插一個孔）
 if(n.t==='mu'){const ms=S.msock[h]||{},own=SKK.filter(k=>MUT[k]&&unl(k));
  extra+=`<div class="ty" style="color:#fff;margin-top:8px">插入質變</div><div class="bt">${own.map(k=>{const on=ms[n.id]===k,else1=!on&&Object.values(ms).includes(k);return`<button class="btn s${on?' p':''}" data-mu="${k}" ${else1?'disabled':''}>${MUT[k][0]}</button>`}).join('')}${ms[n.id]?'<button class="btn s" data-mu="">拔出</button>':''}</div>`}
 // 輔星孔：插一個已解鎖的輔助
 if(n.t==='res'){const rk=S.rsock[h]||{},own=SUK.filter(u=>unl(u)&&holeOk(n.s,u)),tg=['all',...HOLE[n.s].filter(t=>own.some(u=>supTags(u).includes(t)))],cur=tg.includes(TV.rt)?TV.rt:'all';
  extra+=`<div class="ty" style="color:#fff;margin-top:8px">插入輔助</div>${swapBox(n.id,rk[n.id],u=>[SU[u].nm,fx(supTxt(u,1,resPct()/100))])}<div class="chips" style="margin-top:8px;padding-bottom:2px">${tg.map(t=>`<button data-rt="${t}" class="${cur===t?'on':''}">${TN[t]}</button>`).join('')}</div><div class="bt">${own.filter(u=>cur==='all'||supTags(u).includes(cur)).map(u=>{const on=(sel(n.id)||rk[n.id])===u,else1=!on&&rk[n.id]!==u&&Object.values(rk).includes(u);return`<button class="btn s${on?' p':''}" data-rs="${u}" ${else1?'disabled':''}>${SU[u].nm}</button>`}).join('')}${rk[n.id]?'<button class="btn s" data-rs="">拔出</button>':''}</div>`;}
 // 英雄印記
 if(canImp(n,h)||ist){const on=lit(h).includes(n.id),left=impCap(h)-impUsed(h),cap=impCap(h),cost=impCost(ist+1);
  // 下一星會變的數值；整數的要累積幾星才會變，就寫到會變的那一星
  const cut=k=>ndesc(n,h,k).flatMap(x=>x.trim().split('・')),now=cut(),nextOf=()=>{if(n.t==='mast'&&ist<2)return['開放第 5 個選項','同時選 2 個'][ist];
   for(let k=ist+1;k<=(n.hk?ist+4:impMax(n,h));k++){const d=cut(k).filter(x=>!now.includes(x));if(d.length)return(k>ist+1?`印記 ${k}　`:'')+d.join('・')}return''};
  const next=canImp(n,h)&&!impFull(n,ist,h)?nextOf():'';
  const sub=!next?'已滿':!on?'點亮後可強化':`強化後：${fx(next)}${cost>left?` · 還差 ${cost-left}`:''}`;
  extra+=`<div class="ty" style="color:#ffd60a;margin-top:8px">印記 ${n.hk?ist:`${ist}/${impMax(n,h)}`} · 可用 ${left}/${cap}<br><span style="color:#c7c7cc">${sub}</span></div><div class="bt">${next&&on?`<button class="btn s p" id="iup" ${left<cost?'disabled':''}>強化 · 印記 −${cost}</button>`:''}${ist?`<button class="btn s" id="idn">收回 · 印記 +${impCost(ist)}</button>`:''}</div>`}
 // 星核孔：插入星核
 if(n.t==='glyph'){const gs=S.gsock[h]||{},own=Object.keys(S.glyphs).filter(g=>S.glyphs[g]>0);
  extra+=own.length?`<div class="ty" style="color:#fff;margin-top:8px">插入星核</div>${swapBox(n.id,gs[n.id],g=>[GLYPH[g].nm,nb(glyphText(g,S.glyphs[g]))])}<div class="bt">${own.map(g=>{const on=(sel(n.id)||gs[n.id])===g,else1=!on&&gs[n.id]!==g&&Object.values(gs).includes(g);return`<button class="btn s${on?' p':''}" data-gl="${g}" ${else1?'disabled':''}>${GLYPH[g].nm} Lv ${S.glyphs[g]}</button>`}).join('')}${gs[n.id]?'<button class="btn s" data-gl="">拔出</button>':''}</div>`:`<div class="ty" style="margin-top:8px">尚無星核 · 於星核頁鑄造</div>`}
 // 星輝階：這一色目前到哪一階
 if(n.t==='small'||n.t==='root'){const c=n.t==='small'?lumSel(n,h):SECAFF[n.s],v=lumOf(al,h)[c];extra+=`<div class="ty" style="margin-top:8px"><span style="color:${AFF[c].c}">${AFF[c].n}星輝 ${v}</span></div>`+LUMT.map((t,j)=>`<div class="ty" style="${v>=t?'color:#fff':''}">${t} 點：${LUMB[c][j].map(([k,x])=>descStat(k,x)).join('・')}</div>`).join('')}
 el.style.display='block';
 el.innerHTML=`<h4 style="color:${kAlt(n,h)?'#bf5af2':col}">${nmOf(n,h)}</h4><div class="ty">${TYN[n.t]}${n.s>=0?' · '+SEC[n.s].n+' · 第 '+n.r+' 環':n.hr!=null?` · ${DOMAIN[h][n.hr].nm} · ${HKN[n.hk]}`:''} · ${st}</div>${n.t==='key'||n.hk==='f'||n.hk==='w'?flv(nmOf(n,h)):''}${n.t==='small'||n.t==='mast'?'':`<ul>${ndesc(n,h).map(s=>`<li>${fx(s)}</li>`).join('')||(n.id?'':'<li>起點</li>')}</ul>`}${n.cl!=null?(()=>{const c=CL[n.cl],k=c.m.filter(i=>al.has(i)).length,f=clOf(c,al);return`<div class="ty" style="color:#fff">✦ ${c.nm}　${k}/${c.m.length}${f===1?' · 已完成':f?` · 一半效果${c.st.some(([a])=>/^t(lv|sk)_/.test(a))?'・技能等級與輔助孔點滿才有':''}`:''}</div><div class="ty">點滿：${c.st.map(([a,b])=>descStat(a,b*clMul(a),b)).join('・')}・${AFF[c.af].n}星輝 +${c.av}</div>`})():''}${extra}<div class="bt">${acts}<button class="btn s" id="tx">關閉</button></div>`;
 const live=act(()=>{});
 // 孔：先選，看過差異再插入；沒插東西時直接插
 const pickIn=(all,k)=>{const o=all[h]||(all[h]={}),c=o[n.id];TV.hp=null;if(!k)delete o[n.id];else if(!c)o[n.id]=k;else if(c!==k){TV.hp=[n.id,k];tInfo();return}live()};
 el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const m=S.mast[h]||(S.mast[h]={}),i=+b.dataset.op,v0=JSON.stringify(optsOf(n,h)),old=m[n.id],oc=optCost(h,n.id);
  if(n.t==='mast'&&ist>=2){let v=optsOf(n,h).map(o=>n.opts.indexOf(o));v=v.includes(i)?v.filter(x=>x!==i):[...v,i].slice(-2);m[n.id]=v.length?v:[i]}else m[n.id]=i;
  if(JSON.stringify(optsOf(n,h))!==v0){if(S.dust<oc){m[n.id]=old;return}S.dust-=oc}live()});
 el.querySelectorAll('[data-ka]').forEach(b=>b.onclick=()=>{const o=(S.kalt||(S.kalt={}))[h]||(S.kalt[h]={});if(b.dataset.ka==='1')o[n.id]=1;else delete o[n.id];live()});
 el.querySelectorAll('[data-mu]').forEach(b=>b.onclick=()=>{const ms=S.msock[h]||(S.msock[h]={});if(b.dataset.mu)ms[n.id]=b.dataset.mu;else delete ms[n.id];live()});
 showOn(el);el.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{TV.rt=b.dataset.rt;tInfo()});
 el.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>pickIn(S.rsock,b.dataset.rs));
 if($('iup'))$('iup').onclick=()=>{if(!impOk(h,n.id))return;const o=imp(h);o[n.id]=(o[n.id]||0)+1;live()};
 if($('idn'))$('idn').onclick=()=>{const o=imp(h);if(o[n.id]<=1)delete o[n.id];else o[n.id]--;live()};
 el.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>pickIn(S.gsock,b.dataset.gl));
 if($('hin'))$('hin').onclick=()=>{const o=n.t==='res'?S.rsock:S.gsock;(o[h]||(o[h]={}))[n.id]=TV.hp[1];TV.hp=null;live()};
 if($('tlit'))$('tlit').onclick=act(()=>lightTo(n.id));
 if($('trf'))$('trf').onclick=act(()=>refund(n.id));
 if($('tadd'))$('tadd').onclick=()=>{const g=goals();setGoals(g.includes(n.id)?g.filter(i=>i!==n.id):[...g,n.id]);close()};
 // 移出藍圖：接不上的後續節點一起移出
 if($('trm'))$('trm').onclick=act(()=>setRoute(keepValid(route().filter(i=>i!==n.id))));
 $('tx').onclick=close;
}
// 升級後會變的部分
export function glyphNext(g,lv,n=1){const G1=GLYPH[g],r=glyphR(lv+n),b=G1.base;
 return[b&&descStat(b[0],b[1]+b[2]*(lv+n-1),b[1]),G1.hole&&`一般天賦效果 ×${holeMul(lv+n).toFixed(2)}`,r>glyphR(lv)&&`半徑 ${r}`].filter(Boolean).join('・')}
export function glyphText(g,lv){const G1=GLYPH[g];if(G1.hole)return`半徑 ${glyphR(lv)} 內：一般天賦效果 ×${holeMul(lv).toFixed(2)}${plus(num(holeMul(lv)),num(holeMul(1)))}`;
 const cn=G1.c<0?'':AFF[G1.c].n;
 return[G1.base&&descStat(G1.base[0],G1.base[1]+G1.base[2]*(lv-1),G1.base[1]),G1.per&&`半徑 ${glyphR(lv)} 每顆${cn}星：${descStat(G1.per[0],G1.per[1])}`,G1.thr&&`滿 ${G1.thr[0]} 點：${G1.thr[1].map(([k,v])=>descStat(k,v)).join('・')}`].filter(Boolean).join('・')}
(function treeInput(){
 const pts=new Map();let moved=0,pd=0,pz=0;
 tc.addEventListener('pointerdown',e=>{tc.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(pts.size===2){const[a,b]=[...pts.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);pz=TV.z}});
 tc.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId);const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===1){moved+=Math.abs(dx)+Math.abs(dy);TV.x-=dx/TV.z;TV.y-=dy/TV.z;treeDirty=true}
  else if(pts.size===2){moved=99;const[a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);TV.z=Math.max(0.06,Math.min(3,pz*d/pd));treeDirty=true}});
 const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);
  if(moved<8&&pts.size===0){const r=tc.getBoundingClientRect();const wx=TV.x+(e.clientX-r.left-r.width/2)/TV.z,wy=TV.y+(e.clientY-r.top-r.height/2)/TV.z;
   let best=-1,bd=Math.max(24,18/TV.z)**2;for(const n of N){const d=(n.x-wx)**2+(n.y-wy)**2;if(d<bd){bd=d;best=n.id}}
   // 總覽時核心的星門與本命星域擠在一起，先放大讓人看清楚再選
   if(best>=0&&TV.z<domZ()*.8&&Math.hypot(N[best].x,N[best].y)<200){$('tdom').onclick();return}
   TV.sel=best;treeDirty=true;tInfo()}};
 tc.addEventListener('pointerup',up);tc.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
 tc.addEventListener('wheel',e=>{e.preventDefault();const r=tc.getBoundingClientRect();const mx=e.clientX-r.left-r.width/2,my=e.clientY-r.top-r.height/2;const wx=TV.x+mx/TV.z,wy=TV.y+my/TV.z;TV.z=Math.max(0.06,Math.min(3,TV.z*Math.exp(-e.deltaY*0.0015)));TV.x=wx-mx/TV.z;TV.y=wy-my/TV.z;treeDirty=true},{passive:false});
})();
// 標籤篩選：10 種狀態與資源、8 種技能形態
function pickTag(t){TV.tag=t;treeDirty=true;$('ttag').classList.toggle('p',!!t);$('tch').innerHTML=[...Object.keys(ROLE),...Object.keys(FORMT)].map(k=>`<button class="${k===t?'on':''}" data-tg="${k}">${k}</button>`).join('')}
pickTag('');
$('ttag').onclick=()=>{const c=$('tch');c.hidden=!c.hidden;$('ttag').setAttribute('aria-expanded',String(!c.hidden));if(c.hidden)pickTag('')};
$('tch').onclick=e=>{const b=e.target.closest('[data-tg]');if(!b)return;const x=$('tch').scrollLeft;pickTag(b.dataset.tg===TV.tag?'':b.dataset.tg);$('tch').scrollLeft=x;if(TV.tag&&TV.z>0.3){TV.z=0.2;TV.x=TV.y=0}TV.sel=-1;tInfo()};
$('tq').oninput=e=>{TV.q=e.target.value.trim();treeDirty=true};
$('tcen').onclick=()=>{TV.x=0;TV.y=0;TV.z=0.2;treeDirty=true};
// 放大到核心旁的本命星域
function domZ(){return Math.min(...fit(tc))/620}
$('tdom').onclick=()=>{TV.x=TV.y=0;TV.z=domZ();TV.sel=-1;treeDirty=true;tInfo()};
$('tclr').onclick=()=>{const h=S.hero,n=lit(h).length,c=resetCost(h,n);if(!n&&!route().length){ask('尚未點天賦');return}
 if(S.dust<c){ask(`重置需要 ${c} 星塵`);return}
 ask(n?`退回全部 ${n} 點，並清空藍圖？\n費用：${c?c+' 星塵':'第一次免費'}`:'清空這張藍圖？','重置',act(()=>{resetAll();setRoute([])}))};
// 三張藍圖切換
export function rRoutes(){const i=S.rsel[S.hero]||0;$('trs').innerHTML='<span>藍圖</span>'+[0,1,2].map(k=>`<button class="btn s${k===i?' p':''}" data-rt="${k}" aria-label="藍圖 ${k+1}">${k+1}</button>`).join('')}
$('trs').onclick=e=>{const b=e.target.closest('[data-rt]');if(!b)return;S.rsel[S.hero]=+b.dataset.rt;TV.sel=-1;act(rRoutes)()};

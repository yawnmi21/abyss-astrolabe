'use strict';
import '../state.js';
import { ENC, LAMP, LAYER, PRICE, TD, TH, autoOK, banSk, bleed, buyGem, embCap, flushOffers, freeRR, hooks, lampN, leaveEnc, mareCap, mareN, markCap, marks, openBox, onlyUnl, phLen, pickSk, rerollSk, resoAfter, resumeRun, rrCost, setArena, sockets, starable, startRun, supTo, supTxt, swTo, sellSk, toast, tr, vowN, xpNeed, zone } from '../game.js';
import { deckAdd, deckSlot, fav, hlv, opt, save, spdList, unl } from '../save.js';
import { BAN, HE, PACT, PACT_MAX, SELL, SK, SU, SUK } from '../skills.js';
import { abMax } from '../tree.js';
import { MAPN, MAPS, MARK, TIERS, TMAX, abMarks, abPick, abyssOpen, cellOpen, cellReward, claimed, mapOpen, mc, mcAll, rewardText, tierName } from '../maps.js';
import { STORY, storySeen } from '../story.js';
import { RESO, copies, resoLv, resoN, starOf } from '../reso.js';
import { drawDrag } from './drag.js';
import { $, artImg, artURL, ask, fmt, ico, mmss } from '../util.js';
import { TAGN, flv, fx, num, plus } from '../text.js';
import { bindSwap, swapHtml } from './swap.js';
import { nextSteps } from '../next.js';
import { stage, stageN, FEATS, claimFeats, seen } from '../feats.js';
import { BMV, MVN, OWN } from '../boss.js';
import { reportHtml } from './skill.js';
import { EVO, evoWant, skn } from '../evo.js';
import { BLEND, ELC, soft, afterBoss, drawBg, drawBits, drawFall, drawFx, drawGround, drawLight, drawPj, drawScars, drawTop, enemyImg, tune } from './fx.js';
const MNR={golem:11,fireelem:8,wolves:6.5,wisp:4,spi:3.5};

// ================= 戰鬥畫面 =================
export const cv=$('cv'),cx=cv.getContext('2d');DPR=1;
export function fit(c){const w=c.clientWidth,h=c.clientHeight;DPR=Math.min(2,window.devicePixelRatio||1);if(c.width!==Math.round(w*DPR)||c.height!==Math.round(h*DPR)){c.width=Math.round(w*DPR);c.height=Math.round(h*DPR)}return[w,h]}
// 敵人：深紅/紫系，形狀代表類型（圓=普通、三角=快速、方=坦克、菱=遠程、尖刺=自爆）
export function epath(ty,r,k){cx.beginPath();
 if(k===2){for(let i=0;i<16;i++){const a=i*Math.PI/8,rr=i%2?r*0.78:r;i?cx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):cx.moveTo(rr,0)}cx.closePath();return}
 if(ty==='fast'){cx.moveTo(r*1.3,0);cx.lineTo(-r*0.8,r*0.85);cx.lineTo(-r*0.4,0);cx.lineTo(-r*0.8,-r*0.85);cx.closePath()}
 else if(ty==='tank'){cx.rect(-r*0.85,-r*0.85,r*1.7,r*1.7)}
 else if(ty==='rng'){cx.moveTo(r*1.2,0);cx.lineTo(0,r*0.8);cx.lineTo(-r*1.2,0);cx.lineTo(0,-r*0.8);cx.closePath()}
 else if(ty==='bomb'){for(let i=0;i<12;i++){const a=i*Math.PI/6,rr=i%2?r*0.55:r*1.15;i?cx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):cx.moveTo(rr,0)}cx.closePath()}
 else cx.arc(0,0,r,0,7)}
// 光暈貼圖：每種顏色畫一次放進快取，疊加模式畫出去就是發光
const GLOW={};
export function glow(c){let o=GLOW[c];if(!o){o=GLOW[c]=document.createElement('canvas');o.width=o.height=64;const g=o.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c);r.addColorStop(0.25,c);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}return o}
const gl=(c,x,y,r,a)=>{cx.globalAlpha=a;cx.drawImage(glow(c),x-r,y-r,r*2,r*2)};
// 首領預兆：外框標出範圍，裡面的紅色填滿時就打下來
function drawTl(z,sc){const k=1-z.t/z.T;cx.save();cx.translate(z.x,z.y);cx.strokeStyle=z.bolt?'#ffd60a':'#ff4d6a';cx.fillStyle=z.bolt?'#ffd60a':'#ff2d55';cx.lineWidth=2/sc;
 if(z.k==='c'){cx.globalAlpha=0.14;cx.beginPath();cx.arc(0,0,z.r,0,7);cx.fill();cx.globalAlpha=0.9;cx.stroke();cx.globalAlpha=0.32;cx.beginPath();cx.arc(0,0,z.r*k,0,7);cx.fill()}
 else if(z.k==='o'){const q=(a,b)=>{cx.beginPath();cx.arc(0,0,b,0,6.2832);cx.moveTo(a,0);cx.arc(0,0,a,0,6.2832,true)};cx.globalAlpha=0.14;q(z.r,z.r2);cx.fill();cx.globalAlpha=0.9;cx.stroke();cx.globalAlpha=0.32;q(z.r2-(z.r2-z.r)*k,z.r2);cx.fill()}
 else{const L=Math.hypot(z.dx,z.dy);cx.rotate(Math.atan2(z.dy,z.dx));cx.globalAlpha=0.14;cx.fillRect(0,-z.r,L,z.r*2);cx.globalAlpha=0.9;cx.strokeRect(0,-z.r,L,z.r*2);cx.globalAlpha=0.32;cx.fillRect(0,-z.r,L*k,z.r*2)}
 cx.restore();cx.globalAlpha=1}
// 首領腳下的字：破綻，或正在用的招式名
const bossSay=e=>e.wkT>G.t?['破綻','#6ee7a0']:e.shl>0?['閉殼','#9fc4e8']:e.cur?[MVN[e.cur],'#ffd60a']:null;
export function drawEnemy(e,sc){
 if(e.ty==='lure'){cx.globalCompositeOperation='lighter';gl('#ffe08a',e.x,e.y,46+6*Math.sin(G.t*6),0.8);gl('#ffffff',e.x,e.y,14,1);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(e.x-14,e.y-24,28,4);cx.fillStyle='#ffe08a';cx.fillRect(e.x-14,e.y-24,28*Math.max(0,e.hp/e.mhp),4);return}
 if(e.k){cx.globalCompositeOperation='lighter';gl(e.k===2?'#ff2d55':'#d4a514',e.x,e.y,e.r*2.6,e.k===2?0.5+0.2*Math.sin(G.t*6):0.35);cx.globalCompositeOperation='source-over';cx.globalAlpha=1}
 cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(e.x,e.y+e.r*0.8,e.r,e.r*0.4,0,0,7);cx.fill();
 // 受擊後退與擠壓、走路搖擺：只有畫面，位置沒有真的動
 const ph=e.age*(e.ty==='fast'?14:8)+e.mhp%7,sq=e.sq||0,wob=e.frz>G.t||e.wkT>G.t?0:1;cx.save();cx.translate(e.x+(e.kx||0),e.y+(e.ky||0));cx.rotate(Math.atan2(-e.y,-e.x)+wob*Math.sin(ph)*(e.k?.05:.12));cx.scale(1-.24*sq+wob*.04*Math.sin(ph*2),1+.2*sq-wob*.04*Math.sin(ph*2));
 if(e.k===2&&e.enr){cx.fillStyle='rgba(255,45,85,.25)';cx.beginPath();cx.arc(0,0,e.r+10+3*Math.sin(G.t*14),0,7);cx.fill()}
 const st=e.fl>0?'#fff':e.ig>0?'#ff7043':e.ch>0?'#7fd3ff':e.c;
 const im=enemyImg(e);
 if(im){const z=e.r*(e.k===2?3.3:e.k?3.1:2.9);cx.drawImage(im,-z/2,-z/2,z,z)}
 else{epath(e.ty,e.r,e.k);cx.fillStyle=e.fl>0?'#fff':'#14060c';cx.fill();cx.strokeStyle=st;cx.lineWidth=e.k?3:2.2;cx.stroke()}
 if(e.ty==='bomb'&&e.fz!=null){cx.strokeStyle='#ff9f0a';cx.lineWidth=2/sc;cx.globalAlpha=0.4+0.4*Math.sin(G.t*40);cx.beginPath();cx.arc(0,0,e.r+44*(1-e.fz/0.5),0,7);cx.stroke();cx.globalAlpha=1}
 if(e.ty==='bomb'){cx.globalAlpha=0.45+0.35*Math.sin(G.t*(e.fz!=null?40:12));cx.fillStyle='#ff3b30';cx.beginPath();cx.arc(0,0,e.r*0.45,0,7);cx.fill();cx.globalAlpha=1}
 cx.restore();
 if(e.shd>0){cx.strokeStyle='#7cc4ff';cx.lineWidth=2.5;cx.beginPath();cx.arc(e.x,e.y,e.r+3,-1.57,-1.57+6.283*e.shd/e.mshd);cx.stroke()}
 if(e.k===1||e.af){cx.strokeStyle=e.af==='護盾'?'#5ac8fa':e.af==='分裂'?'#30d158':e.af==='再生'?'#ff375f':e.af==='疾速'?'#fff':'#d4a514';cx.lineWidth=2;cx.setLineDash([4,3]);cx.lineDashOffset=-G.t*20;cx.beginPath();cx.arc(e.x,e.y,e.r+5,0,7);cx.stroke();cx.setLineDash([])}
 {const s=e.k===2&&bossSay(e);if(s){if(e.shl>0||e.wkT>G.t){cx.strokeStyle=s[1];cx.lineWidth=(e.shl>0?5:2.5)/sc;cx.beginPath();cx.arc(e.x,e.y,e.r+6,0,7);cx.stroke()}cx.font='700 12px -apple-system,sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.85)';cx.strokeText(s[0],e.x,e.y+e.r+20);cx.fillStyle=s[1];cx.fillText(s[0],e.x,e.y+e.r+20)}}
 if(e.nm){cx.font='700 12px -apple-system,sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.85)';cx.strokeText(e.nm,e.x,e.y-e.r-17);cx.fillStyle='#ffb3c1';cx.fillText(e.nm,e.x,e.y-e.r-17)}
 if(e.k){const w=e.k===2?e.r*3:e.r*2;cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(e.x-w/2,e.y-e.r-12,w,5);cx.fillStyle=e.k===2?'#ff2d55':'#ffb340';cx.fillRect(e.x-w/2,e.y-e.r-12,w*Math.max(0,e.hp/e.mhp),5)}
}
// 英雄：白金核心 + 金色符文環 + 地面光圈，敵人永遠不用這組顏色
export function drawHero(sc){
 const ac=G.burn?'#ff9f0a':'#ffd60a';
 cx.globalCompositeOperation='lighter';gl(G.burn?'#ff7a00':'#ffcf5a',0,0,58,0.45+0.1*Math.sin(G.t*3));cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 cx.save();cx.rotate(G.t*0.8);cx.strokeStyle=ac;cx.lineWidth=1.6;cx.beginPath();cx.arc(0,0,24,0,7);cx.stroke();
 cx.fillStyle=ac;for(let i=0;i<3;i++){const a=i*Math.PI*2/3;cx.save();cx.translate(Math.cos(a)*24,Math.sin(a)*24);cx.rotate(a);cx.beginPath();cx.moveTo(4,0);cx.lineTo(0,3);cx.lineTo(-4,0);cx.lineTo(0,-3);cx.closePath();cx.fill();cx.restore()}cx.restore();
 cx.save();cx.rotate(-G.t*0.5);cx.strokeStyle='rgba(255,214,10,.35)';cx.setLineDash([2,6]);cx.beginPath();cx.arc(0,0,32,0,7);cx.stroke();cx.setLineDash([]);cx.restore();
 const tok=artImg('heroes',S.hero+'_token');
 if(tok){cx.globalAlpha=G.hid?0.3:1;cx.drawImage(tok,-21,-21,42,42);cx.globalAlpha=1}else{cx.fillStyle='#fffdf5';cx.strokeStyle=ac;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,14,0,7);cx.fill();cx.stroke()}
 if(G.hp<G.mhp*0.35){cx.strokeStyle=`rgba(255,45,85,${0.4+0.4*Math.sin(G.t*10)})`;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,30,0,7);cx.stroke()}
}
function jag(pts,j){cx.beginPath();pts.forEach(([x,y],i)=>{if(!i){cx.moveTo(x,y);return}const[px,py]=pts[i-1];for(let k=1;k<=5;k++){const t=k/5,o=k<5?(Math.random()-.5)*j:0;cx.lineTo(px+(x-px)*t+(py-y)*o/60,py+(y-py)*t+(x-px)*o/60)}})}
export function drawRun(rdt){
 // 選關與星圖整頁蓋住戰場，不用畫
 if((ovMode==='stage'||ovMode==='grid'||ovMode==='dex')&&$('v-run').classList.contains('ovon'))return;
 const[w,h]=fit(cv);cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 const bc=G?zone()[1]:'#0d0b16';tune(rdt);
 cx.fillStyle=bc;cx.fillRect(0,0,w,h);
 const t=G?G.t:performance.now()/1000;
 drawBg(cx,w,h,G?w/(G.aw||w):1,t);
 if(!G)return;
 if(w&&h)setArena(w/h);
 const sc=w/G.aw;G.shake=Math.max(0,G.shake-rdt*40);const sk=opt('shk')?G.shake*(S.spd>1?0.5:1):0,ox=(Math.random()-.5)*sk,oy=(Math.random()-.5)*sk;
 cx.setTransform(DPR*sc,0,0,DPR*sc,DPR*(w/2-G.ax*sc+ox),DPR*(h/2-G.ay*sc+oy));
 // 場地邊界：一圈發光的符文框
 const W=G.aw/2,H=G.ah/2;cx.save();cx.translate(G.ax,G.ay);
 cx.strokeStyle=G.surge?'rgba(255,60,60,.5)':'rgba(170,120,255,.28)';cx.lineWidth=3/sc;cx.strokeRect(-W+4/sc,-H+4/sc,W*2-8/sc,H*2-8/sc);
 cx.setLineDash([10,14]);cx.lineDashOffset=-t*30;cx.strokeStyle=G.surge?'rgba(255,90,90,.35)':'rgba(191,90,242,.18)';cx.strokeRect(-W+12/sc,-H+12/sc,W*2-24/sc,H*2-24/sc);cx.setLineDash([]);
 cx.strokeStyle='rgba(255,255,255,.035)';cx.lineWidth=1/sc;for(const r of[140,280]){cx.beginPath();cx.arc(-G.ax,-G.ay,r,0,7);cx.stroke()}
 cx.restore();
 cx.globalCompositeOperation='lighter';
 for(const z of G.Hz)gl(z.mud?'#3f7fa8':'#ff4a14',z.x,z.y,z.r*1.35,0.5*Math.min(1,z.t)*(0.85+0.15*Math.sin(t*9+z.x)));
 for(const gq of G.Gr)gl(soft(gq.c?'#ff6e28':gq.bh?'#bf5af2':'#8c5adc'),gq.x,gq.y,gq.r*1.25,0.35+0.08*Math.sin(t*5+gq.x));
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 for(const gq of G.Gr)if(gq.bh){cx.fillStyle='#000';cx.beginPath();cx.arc(gq.x,gq.y,gq.r*0.22,0,7);cx.fill();cx.strokeStyle=soft('#bf5af2');cx.lineWidth=2/sc;for(let j=0;j<3;j++){const an=t*4+j*2.09;cx.beginPath();cx.arc(gq.x,gq.y,gq.r*(0.4+0.2*j),an,an+1.6);cx.stroke()}}
 for(const d of G.Del){const k=Math.max(0,1-d.t/0.8);const dc=soft(d.c);if(d.sp){cx.fillStyle=dc;cx.globalAlpha=0.25+0.5*k;cx.beginPath();cx.moveTo(d.x-d.r*0.5,d.y+d.r*0.4);cx.lineTo(d.x,d.y-d.r*(0.3+0.9*k));cx.lineTo(d.x+d.r*0.5,d.y+d.r*0.4);cx.fill();continue}cx.strokeStyle=dc;cx.lineWidth=2/sc;cx.globalAlpha=0.5+0.5*k;cx.beginPath();cx.arc(d.x,d.y,d.r,0,7);cx.stroke();cx.fillStyle=dc;cx.globalAlpha=0.12+0.2*k;cx.beginPath();cx.arc(d.x,d.y,d.r*k,0,7);cx.fill();
  if(!d.nf&&!d.pz&&d.sl.id!=='quake')drawFall(cx,d)}cx.globalAlpha=1;
 cx.strokeStyle='rgba(255,120,40,.55)';cx.lineWidth=1.5/sc;for(const z of G.Hz){cx.strokeStyle=z.mud?'rgba(120,190,230,.6)':'rgba(255,120,40,.55)';cx.globalAlpha=Math.min(1,z.t);cx.beginPath();cx.arc(z.x,z.y,z.r,0,7);cx.stroke()}cx.globalAlpha=1;
 // 光環：英雄身邊一圈淡淡的光
 const AC={fireaura:'232,133,93',frostaura:'172,227,244',stormaura:'242,211,58'};
 for(const sl of G.slots)if(sl.ar&&AC[sl.id]){const p=0.5+0.5*Math.sin(G.t*3);cx.fillStyle=`rgba(${AC[sl.id]},${0.05+0.03*p})`;cx.strokeStyle=`rgba(${AC[sl.id]},${0.25+0.15*p})`;cx.lineWidth=2/sc;cx.beginPath();cx.arc(0,0,sl.ar,0,7);cx.fill();cx.stroke()}
 drawScars(cx,rdt);drawLight(cx,gl);
 for(const e of G.E){const d=Math.exp(-13*rdt);if(e.kx||e.ky){e.kx*=d;e.ky*=d}if(e.sq)e.sq=Math.max(0,e.sq-rdt*8);drawEnemy(e,sc)}
 // 詛咒（紫）、腐化（綠）、印記（白色準星）
 for(const e of G.E){if(e.hp<=0)continue;const r=e.r+5;
  if(e.cuT>G.t||e.rtT>G.t){cx.strokeStyle=e.cuT>G.t?'rgba(191,90,242,.8)':'rgba(126,224,129,.8)';cx.lineWidth=2/sc;cx.beginPath();cx.arc(e.x,e.y,r,0,7);cx.stroke()}
  if(e.mkT>G.t){const a=G.t*2;cx.strokeStyle='#f2f2f7';cx.lineWidth=2.5/sc;cx.beginPath();for(let k=0;k<4;k++){const b=a+k*Math.PI/2;cx.moveTo(e.x+Math.cos(b)*(r+2),e.y+Math.sin(b)*(r+2));cx.lineTo(e.x+Math.cos(b)*(r+10),e.y+Math.sin(b)*(r+10))}cx.stroke()}
  if(e.frz>G.t){cx.fillStyle='rgba(159,232,255,.35)';cx.beginPath();cx.arc(e.x,e.y,e.r+2,0,7);cx.fill()}
  // 沉睡：淡藍罩子加一個 z
  if(e.slp>G.t){cx.fillStyle='rgba(127,211,255,.28)';cx.beginPath();cx.arc(e.x,e.y,e.r+3,0,7);cx.fill();cx.fillStyle='#d8f1ff';cx.font='700 11px sans-serif';cx.fillText('z',e.x+e.r*0.6,e.y-e.r-3-3*Math.sin(G.t*3))}
  // 中毒：層數越多綠圈越粗
  if(e.psT>G.t){cx.strokeStyle='rgba(126,224,129,.7)';cx.lineWidth=(1+e.psN*0.35)/sc;cx.beginPath();cx.arc(e.x,e.y,e.r+4,0,7);cx.stroke()}}
 cx.strokeStyle='#fff';cx.lineWidth=1.2/sc;for(const m of G.Mn){if(m.k==='mare'){drawMare(m,sc);continue}cx.fillStyle=m.k&&m.k!=='skel'?ELC[SK[m.sl.id].tags[1]]:soft('#6cf2a0');cx.beginPath();cx.arc(m.x,m.y,MNR[m.k]||5.5,0,7);cx.fill();cx.stroke()}
 // 我方發光
 cx.globalCompositeOperation=BLEND;
 drawGround(cx,gl,sc);drawPj(cx,gl);
 for(const m of G.Mn)gl(m.k==='mare'?soft('#7fd3ff'):m.k&&m.k!=='skel'?ELC[SK[m.sl.id].tags[1]]:soft('#2ee28a'),m.x,m.y,(MNR[m.k]||5.5)*2.5,0.5);
 for(const sl of G.slots)if(sl.bm)for(const a of sl.bm[0]){const L=sl.bm[1],ux=Math.cos(a),uy=Math.sin(a);cx.strokeStyle='rgba(242,211,58,.35)';cx.lineWidth=16/sc;cx.beginPath();cx.moveTo(0,0);cx.lineTo(ux*L,uy*L);cx.stroke();cx.strokeStyle=soft('#fff6c0');cx.lineWidth=3/sc;cx.beginPath();cx.moveTo(0,0);cx.lineTo(ux*L,uy*L);cx.stroke();gl(soft('#ffd60a'),ux*L,uy*L,18,0.8)}
 for(const o of G.Tt){if(o.tt){const c=ELC[SK[o.tt].tags[1]];gl(c,o.x,o.y,22,0.6);cx.globalCompositeOperation='source-over';cx.fillStyle='#14141c';cx.strokeStyle=c;cx.lineWidth=2/sc;cx.beginPath();cx.rect(o.x-7,o.y-7,14,14);cx.fill();cx.stroke();cx.globalCompositeOperation=BLEND;continue}if(o.rf){const w=1+0.15*Math.sin(G.t*9);gl(soft('#bf5af2'),o.x,o.y,30*w,0.55);gl(soft('#ff2d55'),o.x,o.y,10,0.9);continue}gl(soft('#ff7a45'),o.x,o.y,20,0.6);gl(soft('#fff2c0'),o.x,o.y-8,6,1)}
 for(const sl of G.slots)if(sl.ob){const c=sl.oc?ELC[SK[sl.oc].tags[1]]:soft(G.burn?'#fff3b0':'#ff8a00'),big=(sl.oc==='voidmoon'?2.2:sl.oc==='bladestorm'?0.6:1)*(sl.oz||1);for(const[x,y]of sl.ob){gl(c,x,y,26*big,0.75);gl(soft('#fff2c0'),x,y,9*big,1)}}
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 drawHero(sc);
 cx.globalCompositeOperation=BLEND;
 // 精簡特效：只留最新的 12 個
 if(!opt('fx')&&G.Fx.length>12)G.Fx.splice(0,G.Fx.length-12);
 // 我方特效第一次畫時調柔，f.o 留原色判斷樣式；en 是敵人的
 for(const f of G.Fx){if(!f.o){f.o=f.c;if(!f.en)f.c=soft(f.c)}f.t+=rdt;const k=f.t/f.l,a=Math.max(0,1-k);cx.globalAlpha=a;cx.strokeStyle=f.c;
  if(drawFx(cx,f,Math.min(1,k),a,gl,sc))continue;
  if(f.k==='line'){cx.lineWidth=7/sc;cx.globalAlpha=a*0.35;jag(f.pts,30);cx.stroke();cx.globalAlpha=a;cx.lineWidth=2/sc;cx.strokeStyle=soft('#eaf6ff');jag(f.pts,22);cx.stroke();for(const[x,y]of f.pts)gl(f.c,x,y,16,a)}
  else if(f.k==='ray'){cx.globalAlpha=a*0.22;cx.fillStyle=f.c;cx.beginPath();cx.moveTo(f.x,f.y);cx.arc(f.x,f.y,f.r,f.a0-0.09,f.a0+0.03);cx.closePath();cx.fill()}
  else if(f.k==='portal'){cx.lineWidth=3/sc;cx.setLineDash([6,6]);cx.beginPath();cx.arc(f.x,f.y,f.r*(1-k*0.7),k*6,k*6+6.28);cx.stroke();cx.setLineDash([]);gl(f.c,f.x,f.y,f.r*(1-k*0.5),a*0.6)}
  else if(f.k==='pop'){gl(f.c,f.x,f.y,f.r*(0.6+k),a*0.8);cx.lineWidth=2/sc;cx.beginPath();cx.arc(f.x,f.y,f.r*(0.4+k*1.1),0,7);cx.stroke()}
 }
 cx.globalAlpha=1;G.Fx=G.Fx.filter(f=>f.t<f.l);
 for(const p of G.Pt){p.t+=rdt;p.x+=p.vx*rdt;p.y+=p.vy*rdt;p.vx*=0.94;p.vy*=0.94;gl(soft(p.c),p.x,p.y,5,Math.max(0,1-p.t/p.l))}
 drawBits(cx,rdt,gl,sc);
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;G.Pt=G.Pt.filter(p=>p.t<p.l);
 // 敵方的攻擊最後畫，特效再多也蓋不掉
 for(const z of G.Tl)drawTl(z,sc);
 cx.globalCompositeOperation='lighter';for(const b of G.Bo)gl('#ff2d55',b.x,b.y,12,0.7);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 cx.lineWidth=1.6/sc;cx.strokeStyle='#ff2d55';cx.fillStyle='#1a0006';for(const b of G.Bo){cx.beginPath();cx.arc(b.x,b.y,4.5,0,7);cx.fill();cx.stroke()}
 // 傷害數字：一般淡白小字、首領大一點、暴擊金色
 cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=2.5/sc;cx.strokeStyle='rgba(0,0,0,.7)';
 // 小傷害變淡：跟最近看過的最大一筆比
 G.dmx=(G.dmx||0)*Math.exp(-.3*rdt);for(const n of G.Dn){G.dmx=Math.max(G.dmx,n.v);n.t+=rdt;n.y-=32*rdt;const a=Math.min(1,(0.8-n.t)/0.3);if(a<=0)continue;const pop=n.t<.13?1+.7*(1-n.t/.13):1,weak=!n.cr&&!n.b&&n.v<G.dmx*.06;cx.globalAlpha=a*(n.cr||n.b?1:weak?.4:.8);cx.font=`${n.cr?800:700} ${(n.cr?19:n.b?14:weak?9:12)*pop/Math.min(1.2,sc)}px -apple-system,sans-serif`;const v=fmt(Math.max(1,n.v));cx.strokeText(v,n.x,n.y);cx.fillStyle=n.cr?'#ffd60a':'#fff';cx.fillText(v,n.x,n.y)}
 cx.globalAlpha=1;G.Dn=G.Dn.filter(n=>n.t<0.8);
 if(G.trans>0){const k=G.trans/1.4;cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=Math.sin(k*Math.PI)*0.6;cx.fillStyle='#000';cx.fillRect(0,0,w,h);cx.globalAlpha=Math.min(1,k);cx.strokeStyle='#bf5af2';cx.lineWidth=3;const R0=Math.hypot(w,h)/2;for(let j=0;j<4;j++){const r=(j*R0/4+(1-k)*R0)%R0;cx.beginPath();cx.arc(w/2,h/2,R0-r,0,7);cx.stroke()}cx.globalAlpha=1}
 cx.setTransform(DPR,0,0,DPR,0,0);
 // 午夜帶：只有英雄周圍看得清楚
 if(MAPS[G.m]&&MAPS[G.m].dark){const r0=(G.E.some(e=>e.cur===3)?150:230)*sc,hx=w/2-G.ax*sc,hy=h/2-G.ay*sc,v=cx.createRadialGradient(hx,hy,r0*0.55,hx,hy,r0*1.6);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,8,.82)');cx.fillStyle=v;cx.fillRect(0,0,w,h)}
 // 螢幕邊緣：低血量紅暈、深淵潮紅框
 const lowHp=G.hp<G.mhp*0.35;
 if(lowHp||G.surge){const v=cx.createRadialGradient(w/2,h/2,Math.min(w,h)*0.35,w/2,h/2,Math.max(w,h)*0.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,lowHp?`rgba(255,20,50,${0.35+0.15*Math.sin(t*8)})`:'rgba(255,40,40,.18)');cx.fillStyle=v;cx.fillRect(0,0,w,h)}
 drawTop(cx,w,h,rdt);drawDrag(cx);
}
// 夢魘：黑色圓球加兩顆白眼睛；夢主越吃越大
function drawMare(m,sc){const r=P.f_lord?11+(G.lord||0)*0.35:6.5;cx.save();cx.fillStyle='#0a0814';cx.strokeStyle='#7fd3ff';cx.lineWidth=1.5/sc;cx.beginPath();cx.arc(m.x,m.y,r,0,7);cx.fill();cx.stroke();cx.fillStyle='#fff';for(const s of[-1,1]){cx.beginPath();cx.arc(m.x+s*r*0.36,m.y-r*0.1,r*0.2,0,7);cx.fill()}cx.restore()}
export const skIcon=id=>ico('skills',id,38,'border-radius:9px');
slotSig='';
export function hud(){
 if(!G)return;
 const mp=MAPS[G.m];$('h-layer').textContent=mp?`${G.L-mp.L0+1}/${mp.n}`:G.L;const hb0=$('h-bio');hb0.textContent=zone()[0]+(G.T?' · '+TIERS[G.T].nm:'');hb0.style.color=G.T?TIERS[G.T].c:'';
 const hb=$('h-boss');hb.className=G.bossUp?'up':'';hb.textContent=G.bossUp?(G.Lend&&G.L>=G.Lend?'最終首領':'首領'):`首領 ${mmss(LAYER-G.lt)}`;
 $('h-lv').textContent=G.lv;
 $('hpb').firstChild.style.width=Math.max(0,G.hp/G.mhp*100)+'%';$('hpb').lastChild.textContent=`${fmt(Math.max(0,G.hp))} / ${fmt(G.mhp)}${G.sh>=1?` +${fmt(G.sh)}`:''}`;
 $('xpb').firstChild.style.width=(G.xp/xpNeed(G.lv)*100)+'%';
 const sub=[];
 if(S.hero==='lamp'&&tr(2))sub.push(`<span style="color:#ffd60a">燈火 ${lampN()}/${LAMP}</span>`);
 if(S.hero==='sleep'&&tr(1))sub.push(`<span style="color:#7fd3ff">${P.f_lord?`夢主 ×${G.lord||0}`:`夢魘 ${mareN()}/${mareCap()}`}</span>`);
 if(S.hero==='walk'&&tr(1))sub.push(`<span style="color:#8fabff">刻痕 ${marks()}/${markCap()}</span>`);
 if(S.hero==='ash')sub.push(P.f_ever?'<b style="color:#ff9f0a">長明</b>':G.burn?`<b style="color:#ff9f0a">焚身 ${Math.ceil(G.burn)}</b>`:`餘燼 ${G.emb}/${embCap()}`);
 if(S.hero==='blood'&&tr(2))sub.push(`<span style="color:#ff375f">血誓 ${vowN()}</span>`);
 if(S.hero==='twin')sub.push(P.f_sun?'☀ 永晝':P.f_moon?'☾ 永夜':G.sunOn&&G.moonOn?'日月同輝':(G.sunOn?'☀ 日相 ':G.moonOn?'☾ 月相 ':'☾ 等待 ')+Math.ceil(phLen()-(G.pt||0)));
 if(G.surge)sub.push('<b style="color:#ff453a">深淵潮</b>');
 if(G.ero>0)sub.push(`<b style="color:#ff453a">侵蝕 ${Math.round(G.ero*8)}%</b>`);
 sub.push(`星屑 ${G.xs}`);
 const ab=$('b-auto'),ok=autoOK();ab.hidden=!ok;$('b-spd').hidden=spdList().length<2;ab.classList.toggle('on',ok&&!!S.autoP);
 $('h-sub').innerHTML=sub.map(x=>`<span>${x}</span>`).join('');
 let html='';for(let i=0;i<6;i++){const sl=G.slots[i];
  if(sl){
   html+=`<div class="sq${sl.evo?' evo':''}" data-i="${i}">${skIcon(sl.id)}<span class="dots">${sl.sup.length}/${sockets(sl)}</span><span class="lv">${sl.lv}</span></div>`}
  else if(i<G.slotN)html+='<div class="sq e">空</div>'}
 if(html!==slotSig){slotSig=html;$('slots').innerHTML=html}
}
document.querySelectorAll('#tabs button').forEach(b=>{b.querySelector('i').innerHTML=ico('ui','tab_'+b.dataset.v,22).replace(' class="ai"','')});
hooks.aspect=()=>cv.clientWidth&&cv.clientHeight?cv.clientWidth/cv.clientHeight:0;

// ================= 開局：結算 → 劇情 → 選關（滑動地圖卡 + 光譜星列），星圖總覽 =================
let ovMode='';
const firstOpenT=(m,t)=>{if(cellOpen(m,t))return t;for(let k=TMAX;k>=0;k--)if(cellOpen(m,k))return k;return 0};
// 卡片 1～5 是地圖，第 6 張（AB）是歸墟之下
const AB=6,open=m=>m===AB?abyssOpen():mapOpen(m),can=(m,t)=>m===AB?abyssOpen():cellOpen(m,t);
function pick(){const H=S.hero,p=S.pick[H]||{m:1,t:0};let m=p.m;if(m===AB&&abyssOpen())return{m,t:0};if(m>MAPN)m=MAPN;while(m>1&&!mapOpen(m))m--;return{m,t:firstOpenT(m,p.t)}}
const go=s=>s.m===AB?startRun(0,0,abPick(S.hero)):startRun(s.m,s.t);
let sel={m:1,t:0};
const tierLine=t=>t?`生命 ×${(TH**t).toFixed(1)} · 傷害 ×${(TD**t).toFixed(1)} · 獎勵 +${20*t}%`:'基本難度';
// 選關與星圖共用的切換列；地圖卡上的怪物是那張地圖的特色
const segH=k=>`<div class="seg"><button id="gback" class="${k?'':'on'}">選關</button><button id="ggrid" class="${k===1?'on':''}">星圖</button><button id="gdex" class="${k===2?'on':''}">圖鑑</button></div>`;
const bindSeg=()=>{$('gback').onclick=()=>showOv('stage');$('ggrid').onclick=()=>showOv('grid');$('gdex').onclick=()=>showOv('dex')};
// 圖鑑：成就進度，加上看過的共鳴、進化、首領；沒看過的只留問號
function dexHtml(){
 const row=f=>{const[,nm,d,v]=f,n=stageN(f),done=!f[6]&&n===f[4].length,[g,dust]=stage(f,done?n-1:n),x=Math.min(v(),g);
  return`<div class="fr ${done?'ok':''}"><b>${nm}</b><span>${d} ${fmt(x)}/${fmt(g)}</span><em>${done?'完成':`星塵 ${dust}`}</em><i><u style="width:${x/g*100}%"></u></i></div>`};
 const sec=(t,l)=>`<div class="box"><h3>${t} ${l.filter(x=>x[2]).length}/${l.length}</h3><div class="dx">${l.map(([nm,d,on])=>`<div class="${on?'on':''}"><b>${on?nm:'？？？'}</b><small>${d}</small></div>`).join('')}</div></div>`;
 const got=FEATS.reduce((a,f)=>a+stageN(f),0);
 return`<div class="box"><h3>成就 ${got} 階</h3>${FEATS.map(row).join('')}</div>`+
  sec('首領',MAPS.slice(1).map((m,i)=>[m.boss,seen('boss').includes(i+1)?(i===4?'變換型態・':'')+OWN[(i+1)%5].map(x=>MVN[x]).join('・'):m.nm,seen('boss').includes(i+1)]))+
  sec('進化',Object.entries(EVO).map(([k,e])=>[e.nm,unl(k)?SK[k].nm:'未解鎖的主技能',seen('evo').includes(k)]))+
  sec('七顆共鳴',RESO.map(r=>[r.nm,r.tags.map(t=>TAGN[t]).join('、'),seen('reso').includes(r.id)]))}

const foe=k=>`<div class="foe"><img alt="" src="${artURL('enemies','boss'+k)}"></div>`;
// 還缺哪一格沒通關
function need(m,t){const o=[];
 if(t===0){if(!mapOpen(m))o.push(MAPS[m-1].nm)}
 else{if(mcAll(m)<t-1)o.push(`${MAPS[m].nm} · ${tierName(t-1)}`);if(m>1&&mcAll(m-1)<t)o.push(`${MAPS[m-1].nm} · ${tierName(t)}`)}
 return o.join('、')}
// 倒下時：針對傷最多的來源，列出已解鎖、這局沒帶的輔助
const FIX={contact:['frz','chill','sdr'],ranged:['sdr','leech'],bomb:['sdr','leech'],boss:['boss','sdr'],elite:['boss','sdr'],fire:['sdr','sreg']};
export function advice(L){const l=Object.entries(L.di||{}).filter(x=>FIX[x[0]]&&x[1]>0).sort((a,b)=>b[1]-a[1]);if(L.win||L.quit||!l.length)return'';
 const c=FIX[l[0][0]].flatMap(m=>SUK.filter(u=>unl(u)&&!(L.su||[]).includes(u)&&SU[u].m[m]&&!SU[u].risk));
 return[...new Set(c)].slice(0,3).map(u=>SU[u].nm).join('、')}
function resHtml(){
 const L=LAST,mp=MAPS[L.m],w=L.win,ex=[],ad=advice(L),ft=L.ft||[];
 // 收穫：一律「項目｜內容」一列一件，沒有的不列
 const add=(k,v,c)=>{if(v)ex.push(`<dt>${k}</dt><dd${c?` style="color:${c}"`:''}>${v}</dd>`)};
 if(w){add('首通',w.got.join('、'),'#30d158');add('開放',w.open.join('、'),'#30d158');add('可帶回',w.nh.map(k=>`${HE[k].nm} · ${HE[k].un[1].toLocaleString()} 碎片`).join('、'),'#30d158')}
 add('解鎖',L.unl.join('、'),'#30d158');add('英雄',[L.hup&&`Lv ${hlv(S.hero)}`,L.tp>0&&`天賦 +${L.tp}`,L.ipt>0&&`印記 +${L.ipt}`,L.ntr&&L.ntr.length&&`特質「${L.ntr.join('、')}」`].filter(Boolean).join('・'));
 add('成就',ft.length?`${ft.length>2?`${ft.length} 項`:ft.map(x=>x[0]).join('、')}・星塵 +${ft.reduce((a,x)=>a+x[1],0)}`:'');add('星核材料',L.gmat?'+'+L.gmat:'');
 add('星譜',L.dkU&&L.dkU.up?`星譜 ${L.dkU.i+1} 升到 Lv ${L.dkU.lv}`:'');add('標記',L.mkd?`第 ${L.mkd} 層`:'');add('對策輔助',ad,'#ffb340');
 const where=mp?`${mp.nm} ${Math.min(mp.n,L.layer-mp.L0+1)}/${mp.n}${L.T?' · '+tierName(L.T):''}`:`歸墟之下 · 第 ${L.layer} 層${L.pn?` · 契約 ${L.pn}`:''}${L.ab||L.abp?' · 新紀錄':''}`;
 return`<div class="card res ${w?'w':''}"><div class="rh">${w?'通關':L.quit?'撤離':'倒下'}</div><div class="ty" style="text-align:center">${where}${L.cause?' · '+L.cause:''}</div>
 <div class="kv k3"><div>時間<b>${mmss(L.t)}</b></div><div>等級<b>${L.lv}</b></div><div>擊殺<b>${fmt(L.k)}</b></div><div>碎片<b>+${L.sh}</b></div><div>星塵<b>+${L.dust||0}</b></div><div>首領<b>${L.boss}</b></div></div>${reportHtml(L.ds,L.di,L.ev)}
 ${ex.length?`<dl class="pts gain">${ex.join('')}</dl>`:''}
 <div class="r2"><button class="btn s" id="rsel">選關</button>${deckSlot(S.hero)>=0?`<button class="btn s" id="rdk">加進星譜 ${deckSlot(S.hero)+1}</button>`:''}<button class="btn" id="go">${L.m||!abPick(S.hero)?'再來一次':`從第 ${abPick(S.hero)+1} 層繼續`}</button></div></div>`}
function storyHtml(id){const[t,x]=STORY[id];return`<div class="card sty"><div class="sk">星誌</div><h3>${t}</h3><p>${x.replace(/\n/g,'<br>')}</p><button class="btn" id="snext">繼續</button></div>`}
function gridHtml(){
 const H=S.hero,c=mc(H);let n=0;for(let m=1;m<=MAPN;m++)for(let t=0;t<=TMAX;t++)if(claimed(m,t))n++;
 let h=`<div class="box pad"><h3>首通獎勵 ${n}/${MAPN*(TMAX+1)}</h3><div class="gd"><span></span>${MAPS.slice(1).map(mp=>`<span class="gm">${mp.nm}</span>`).join('')}`;
 TIERS.forEach((T,t)=>{h+=`<span class="gt" style="color:${T.c}">${T.nm}</span>`;for(let m=1;m<=MAPN;m++){const r=cellReward(m,t),op=cellOpen(m,t),cl=c[m]>=t;
  h+=`<button class="gc ${cl?'ok':op?'op':'lk'} ${sel.m===m&&sel.t===t?'cur':''} ${r.sk?'sk':r.su?'su':''}" data-g="${m},${t}" ${op?'':'disabled'}>${cl?'✓':claimed(m,t)?'—':rewardText(r)}</button>`}});
 return h+`</div><div class="sub" style="margin-top:10px;text-align:center">綠：已通關・亮框：可挑戰</div></div>`}
// 歸墟之下：下一個里程碑＋深淵契約
const MS=[[20,'歸墟基石'],[25,'英雄覺醒'],[30,'歸墟限定技能'],[40,'歸墟之眼']];
function abInfo(H){const cur=abPick(H),K=cur&&S.mk[H][cur],b=abMax(),bh=(S.abyss||{})[H]||0,pc=K?K.pact:S.pact||[],pr=(S.abP||{})[H]||{};
 const nx=MS.find(([L,n],i)=>(i===1?bh:b)<L);
 return`<div><b style="color:#bf5af2">歸墟之下</b> · ${nx?`第 ${nx[0]} 層：${nx[1]}`:(n=>`第 ${n} 層：星塵 ${stage(FEATS.find(f=>f[0]==='ab'),n/10-2)[1]}`)(Math.floor(Math.max(b,40)/10)*10+10)}</div>
 ${K?`<div class="mki"><b>Lv ${K.g.lv}</b>${K.sl.filter(s=>SK[s.id]).map(s=>ico('skills',s.id,28)).join('')}<button class="btn s" id="swp">換技能</button></div>`:''}
 <div class="pn">契約 ${pc.length}/${PACT_MAX}${pc.length?` · 獎勵 +${pc.length*25}% · 紀錄 ${pr[pc.length]?`第 ${pr[pc.length]} 層`:'—'}`:' · 每條獎勵 +25%'}</div>
 <div class="pcs">${PACT.map((c,i)=>{const on=pc.includes(i);if(K&&!on)return'';return`<button class="pc${on?' on':''}" data-pc="${i}" ${K||!on&&pc.length>=PACT_MAX?'disabled':''}>${c[0]}</button>`}).join('')}</div>`}
function abCard(){const op=abyssOpen(),b=(S.abyss||{})[S.hero]||0;
 return`<div class="mc ab ${op?'':'lk'}" data-m="${AB}" style="--bg:#030106;--ac:#bf5af2;--ray:0"><div class="dep">？？？ 公尺</div><div class="no">∞</div><h3>歸墟之下</h3>${flv('歸墟之下')}<div class="bn">${op?(b?`最深 第 ${b} 層`:'尚無紀錄'):'？？？'}</div><div class="ms">每 ${MARK} 層標記一次</div>${op?'':`<div class="lkm">🔒 通關${MAPS[MAPN].nm}後開放</div>`}</div>`}
// 通關標記：點亮的星，地圖卡與光譜共用
const CLR='<svg class="ck" viewBox="0 0 24 24" role="img" aria-label="已通關"><path d="M12 .5C12.9 8 16 11.1 23.5 12 16 12.9 12.9 16 12 23.5 11.1 16 8 12.9 .5 12 8 11.1 11.1 8 12 .5Z"/><circle cx="12" cy="12" r="2.6"/></svg>';
// 上一局沒打完：先繼續或結算，才能開新的一局
const runBar=()=>{const r=S.run;if(!r)return'';const m=MAPS[r.m];return`<div class="rbar"><span><b>未完成的一局</b><small>${HE[r.h].nm} · ${m?`${m.nm} ${r.g.L-m.L0+1}/${m.n}`:`歸墟之下 · 第 ${r.g.L} 層`} · Lv ${r.g.lv}</small></span><button class="btn s" id="rq">結算</button><button class="btn s p" id="rc">繼續</button></div>`};
function stageHtml(){
 const H=S.hero,c=mc(H);
 const cards=MAPS.slice(1).map((mp,i)=>{const k=i+1,op=mapOpen(k);
  return`<div class="mc ${op?'':'lk'}" data-m="${k}" style="--bg:${mp.bg};--ac:${mp.ac};--ray:${(5-k)/4}"><div class="dep">${mp.dep}</div>${foe(k)}<h3>${mp.nm}${c[k]>=0?CLR:''}</h3>${flv(mp.nm)}<div class="bn">首領 · ${op?mp.boss:'？？？'}</div><div class="ms">${mp.n} 層 · 約 ${mp.min} 分</div>
  <div class="pr">${TIERS.map((T,t)=>`<i style="${c[k]>=t?`background:${T.c};box-shadow:0 0 6px ${T.c}`:''}"></i>`).join('')}</div>${op?'':`<div class="lkm">🔒 通關${MAPS[k-1].nm}後開放</div>`}</div>`}).join('');
 return`<div class="stg">${segH(0)}
 <div class="car" id="car">${cards}${abCard()}</div><div class="cdots">${[...MAPS.slice(1),0].map((_,i)=>`<i data-d="${i+1}"></i>`).join('')}</div>
 <div class="box pad"><div class="stars" id="stars"></div><div class="tinf" id="tinf"></div></div>
 ${runBar()}<button class="btn go" id="go">開始</button>
 ${nextSteps(H).map(([x,v])=>`<button class="nxt" data-go="${v}">${x}<i>›</i></button>`).join('')}</div>`}
// 只更新選中的地圖／光譜相關部分，地圖卡不重畫（不然滑動位置會跳）
function renderSel(){
 const H=S.hero,{m,t}=sel;
 document.querySelectorAll('.mc').forEach(e=>e.classList.toggle('on',+e.dataset.m===m));
 document.querySelectorAll('.cdots i').forEach(e=>e.classList.toggle('on',+e.dataset.d===m));
 if(m===AB){const op=abyssOpen(),st=$('stars'),cur=abPick(H),ms=abMarks(H),nx=(ms[ms.length-1]||0)+MARK;
  // 出發點：沿用光譜那一排按鈕，最後一顆是下一個標記
  st.innerHTML=op?[0,...ms].map(k=>`<button class="sr ${k===cur?'on':''} cl" data-ab="${k}" style="--tc:#bf5af2"><i>${k||1}</i><span>${k?'標記':'從頭'}</span></button>`).join('')+`<button class="sr lk" style="--tc:#bf5af2" disabled><i>${nx}</i><span>下個標記</span></button>`:'';
  st.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>{(S.abS||(S.abS={}))[H]=+b.dataset.ab;save();renderSel()});
  $('tinf').onclick=ev=>{if(ev.target.closest('#swp')){showOv('swap');return}const b=ev.target.closest('[data-pc]');if(!b||abPick(H))return;const i=+b.dataset.pc,pc=S.pact||(S.pact=[]);const j=pc.indexOf(i);if(j>=0)pc.splice(j,1);else if(pc.length<PACT_MAX)pc.push(i);save();renderSel()};
  $('tinf').innerHTML=op?abInfo(H):`<div style="color:#ff9f0a">先通關 ${MAPS[MAPN].nm}</div>`;
  const g=$('go');g.disabled=!op;g.textContent=op?`${cur?`從第 ${cur+1} 層繼續`:'從第 1 層開始'}`:'未開放';return}
 const c=mc(H),op=cellOpen(m,t);
 const st=$('stars');st.innerHTML=TIERS.map((T,k)=>{const o=cellOpen(m,k);return`<button class="sr ${k===t?'on':''} ${c[m]>=k?'cl':''} ${o?'':'lk'}" data-t="${k}" style="--tc:${T.c}"><i>${o?T.k||'○':'🔒'}${c[m]>=k?CLR:''}</i><span>${T.nm}</span></button>`}).join('');
 const on=st.querySelector('.on');if(on)st.scrollTo({left:on.offsetLeft-st.offsetLeft-(st.clientWidth-on.offsetWidth)/2,behavior:'smooth'});
 st.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sel.t=+b.dataset.t;if(cellOpen(sel.m,sel.t))S.pick[H]={...sel},save();renderSel()});
 const T=TIERS[t],pens=TIERS.slice(1,t+1).map((P,k)=>`<span style="color:${P.c}" class="${k+1===t?'nw':''}">${P.p}</span>`).join('');
 const rws=[];if(op)for(let k=0;k<=t;k++)if(!claimed(m,k))rws.push(rewardText(cellReward(m,k)));
 $('tinf').innerHTML=`<div>${t?`<b style="color:${T.c}">${tierName(t)}</b> · `:''}${tierLine(t)}</div>${pens?`<div class="pn">${pens}</div>`:''}${op?(rws.length?`<div class="rwl">★ 首通 ${rws.join('、')}</div>`:''):`<div style="color:#ff9f0a">先通關 ${need(m,t)}</div>`}`;
 const g=$('go');g.disabled=!op;g.textContent=op?'開始':'未開放';
}
function bindStage(){
 const car=$('car'),cs=[...car.children];
 const center=(k,sm)=>{const e=cs[k-1];car.scrollTo({left:e.offsetLeft-(car.clientWidth-e.offsetWidth)/2,behavior:sm?'smooth':'auto'})};
 center(sel.m,false);renderSel();
 let tm=0;car.onscroll=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(!car.clientWidth)return;const mid=car.scrollLeft+car.clientWidth/2;let b=1,bd=1e9;cs.forEach((e,i)=>{const d=Math.abs(e.offsetLeft+e.offsetWidth/2-mid);if(d<bd){bd=d;b=i+1}});
  if(b!==sel.m){sel={m:b,t:b===AB?0:firstOpenT(b,sel.t)};if(open(b))S.pick[S.hero]={...sel},save();renderSel()}},90)};
 cs.forEach((e,i)=>e.onclick=()=>{if(i+1!==sel.m)center(i+1,true)});
 document.querySelectorAll('.cdots i').forEach(e=>e.onclick=()=>center(+e.dataset.d,true));
 document.querySelectorAll('.nxt').forEach(b=>b.onclick=()=>hooks.go(b.dataset.go));
 bindSeg();
 if($('rc')){$('go').hidden=true;$('rc').onclick=()=>resumeRun();$('rq').onclick=()=>ask('結算上一局？獎勵保留','結算',()=>resumeRun(1))}
 $('go').onclick=()=>{if(!can(sel.m,sel.t))return;go(sel)};
}
export function showOv(mode){
 const o=$('ov');o.style.display='flex';$('v-run').classList.add('ovon');
 if(!mode)mode=LAST&&!LAST.seen?'res':S.sq.length?'story':'stage';ovMode=mode;
 if(mode!=='grid'&&mode!=='dex')sel=pick();
 o.className='ov '+mode;
 if(mode==='res'){o.innerHTML=resHtml();const done=()=>{LAST.seen=true};$('rsel').onclick=()=>{done();showOv()};if($('rdk'))$('rdk').onclick=()=>{$('rdk').textContent=`已加進星譜 ${deckAdd(S.hero,LAST.sl,LAST.su)+1}`;$('rdk').disabled=true};$('go').onclick=()=>{done();pickRun()};return}
 if(mode==='story'){const id=S.sq[0];o.innerHTML=storyHtml(id);$('snext').onclick=()=>{storySeen(id);save();showOv()};return}
 if(mode==='grid'){o.innerHTML=`<div class="stg">${segH(1)}${gridHtml()}</div>`;bindSeg();
  o.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const[m,t]=b.dataset.g.split(',').map(Number);S.pick[S.hero]={m,t};save();showOv('stage')});return}
 if(mode==='swap'){o.innerHTML=swapHtml();bindSwap(()=>showOv('stage'));return}
 if(mode==='dex'){claimFeats();save();o.innerHTML=`<div class="stg">${segH(2)}${dexHtml()}</div>`;bindSeg();return}
 o.innerHTML=stageHtml();bindStage();
}
export const pickRun=()=>go(pick());
export function syncBtns(){$('b-spd').textContent='×'+S.spd;$('b-auto').textContent='自選'}
$('b-spd').onclick=()=>{const l=spdList();S.spd=l[(l.indexOf(S.spd)+1)%l.length]||1;save();syncBtns()};
$('b-auto').onclick=()=>{S.autoP=!S.autoP;save();if(S.autoP)flushOffers()};
S.spd=Math.max(1,...spdList().filter(x=>x<=S.spd));hooks.spd=syncBtns;syncBtns();

// 從別頁回到選關畫面時重畫，做完的提示才會消失；戰鬥中、結算與星誌不動
hooks.restage=()=>{if((ovMode==='stage'||ovMode==='swap')&&$('v-run').classList.contains('ovon'))showOv('stage')};
hooks.showOv=()=>{if(!afterBoss(showOv))showOv()};
// 選寶石：每張卡寫清楚效果與會放到哪裡
// 這張卡會改變的共鳴：會升階的亮色，其他灰色
const resoHint=c=>{const a=resoN(G.slots);return resoAfter(c).map((n,i)=>n===a[i]?'':`<u class="${resoLv(n)>resoLv(a[i])?'on':''}">${RESO[i].nm} ${a[i]}→${n}</u>`).join('')};
const starTo=(s,u)=>{const n=copies(s,u);return n===2?'2 星 · 再一顆升 3 星':`升為 ${n<2?2:3} 星`};
// 等級上限 40；每級傷害 ×1.1
const lvUp=(id,v)=>{const l=G.slots.find(s=>s.id===id).lv,n=Math.min(40,l+v);return`Lv ${n}${plus(n,l)}${n>l?`・傷害 ×${num(1.1**(n-l))}`:''}`};
const cardRow=(c,i,buy)=>{if(c.k==='ev'){const e=EVO[c.id];return`<div class="skw"><button class="sk ev" data-i="${i}">${ico('skills',c.id,44)}<span class="sx"><b>${e.nm}<i>進化</i></b><small>${fx(e.d)}</small><em>${SK[c.id].nm} 進化・等級與輔助保留</em></span></button></div>`}
 const isM=c.k!=='su',s=isM?SK[c.id]:SU[c.id],own=G.slots.some(x=>x.id===c.id),nw=!unl(c.id);
 const ut=!isM&&supTo(c.id),us=ut&&ut.up?starOf({cp:{[c.id]:copies(ut.s,c.id)+1}},c.id):1;
 const to=c.rp?'孔已滿 · 選一顆替換':c.k==='up'?lvUp(c.id,2):!isM?(t=>t.up?`${skn(t.s)} · ${starTo(t.s,c.id)}`:`插進 ${skn(t.s)}${EVO[t.s.id]&&!t.s.evo&&EVO[t.s.id].su===c.id&&evoWant(()=>1).includes(t.s)?` <u class="on">進化所需</u>`:''}`)(supTo(c.id)):own?`已裝備 · ${lvUp(c.id,3)}`:onlyUnl(c)?'只解鎖・技能槽已滿':'放進空槽';
 const kd=c.k==='up'?'淬鍊':isM?'主技能':'輔助';
 return`<div class="skw"><button class="sk r${s.r}${nw?' nw':''}" data-i="${i}">${ico(isM?'skills':'supports',c.id,44)}<span class="sx"><b>${fav(c.id)?'★ ':''}${s.nm}<i>${nw?'新 · ':''}${kd}</i></b>${c.k==='up'?'':`<small>${fx(isM?s.d:supTxt(c.id,us))}</small>`}<em>${to}</em>${(r=>r?`<em class="rh2">${r}</em>`:'')(c.rp?'':resoHint(c))}</span></button>${buy?`<button class="bx by" data-i="${i}" ${G.xs<PRICE[s.r]?'disabled':''}>買<br>${PRICE[s.r]}</button>`:c.k==='up'?'':`<button class="bx" data-b="${i}" aria-label="排除 ${s.nm}" ${G.xs<BAN?'disabled':''}>排除<br>${BAN}</button>`}</div>`};
// 奇遇：沉船商人、無名祭壇、封燈之匣
const drawEnc=el=>{const e=G.enc,[nm,d]=ENC[e.k];el.style.display='block';
 const rows=e.k==='ship'?e.o.map((c,i)=>cardRow(c,i,1)):e.k==='altar'?starable().map(([s,u],j)=>`<div class="skw"><button class="sk r${SU[u].r}" data-i="${j}">${ico('supports',u,44)}<span class="sx"><b>${SU[u].nm}<i>${SK[s.id].nm}</i></b><small>${fx(supTxt(u,starOf(s,u)+1))}</small><em>升為 ${starOf(s,u)+1} 星</em></span></button></div>`):[];
 el.innerHTML=`<div class="oh"><b>${nm}</b><span class="ty">${e.k==='ship'?`星屑 ${G.xs}`:'奇遇'}</span></div>${flv(nm)}<p class="sub">${fx(d)}</p><div class="sc">${rows.join('')}</div><div class="of"><button class="btn s" id="enx">離開</button>${e.k==='box'?'<button class="btn s p" id="eno">打開</button>':''}</div>`;
 $('enx').onclick=leaveEnc;if($('eno'))$('eno').onclick=openBox;
 el.querySelectorAll('.sk,.by').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(e.k==='altar')bleed(i);else if(!buyGem(i))toast('星屑不夠','#ff9f0a',1)})};
// 替換輔助：先選要換掉哪一顆，再按替換
let RP=null;
const drawRp=(el,s)=>{const c=s.o[RP.i],l=swTo(c.id),x=RP.t,on=(a,u)=>x&&x[0]===a&&x[1]===u,st=(a,u)=>'★'.repeat(starOf(a,u)),h=x&&resoHint({...c,to:x});
 el.innerHTML=`<div class="oh"><b>換上 ${SU[c.id].nm}</b><span class="ty">從 1 星開始</span></div><p class="sub">${fx(supTxt(c.id,1))}</p>
 <div class="sc">${G.slots.filter(a=>l.some(t=>t[0]===a)).map(a=>`<div class="rpl"><b>${ico('skills',a.id,28)}${skn(a)}</b><div class="gb">${l.map(([b,u],i)=>b!==a?'':`<button data-r="${i}" class="${on(b,u)?'on':''}" aria-pressed="${!!on(b,u)}">${SU[u].nm} <b>${st(b,u)}</b></button>`).join('')}</div></div>`).join('')}</div>
 ${x?`<div class="mvb"><small>換掉 ${SU[x[1]].nm}</small><small class="fxl">${fx(supTxt(x[1],starOf(x[0],x[1])))}</small>${h?`<small class="rh2">${h}</small>`:''}</div>`:''}
 <div class="of"><button class="btn s" id="rpx">返回</button><button class="btn s p" id="rpo" ${x?'':'disabled'}>替換</button></div>`;
 el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const y=el.scrollTop;RP.t=l[+b.dataset.r];drawRp(el,s);el.scrollTop=y});
 $('rpx').onclick=()=>{RP=null;hooks.drawSk()};$('rpo').onclick=()=>{const{i,t}=RP;RP=null;pickSk(i,t)}};
hooks.drawSk=()=>{const el=$('skoffer'),s=G&&G.sko;if(s&&!G.dead&&afterBoss(hooks.drawSk))return;if(G&&G.enc&&!G.dead&&!s)return drawEnc(el);if(!s||G.dead){el.style.display='none';return}
 el.style.display='block';if(RP&&RP.o===s.o)return drawRp(el,s);RP=null;
 const c=rrCost(),left=G.oq.length;
 el.innerHTML=`<div class="oh"><b>${s.src==='boss'?'首領的寶石':`Lv ${G.lv} 選寶石`}${left?`<small>還有 ${left} 次</small>`:''}</b><span class="ty">星屑 ${G.xs}</span></div><div class="sc">${s.o.map((c,i)=>cardRow(c,i)).join('')}</div><div class="of"><button class="btn s" id="skb">寶石盤</button>${left>2?'<button class="btn s" id="ska">其餘自動</button>':''}<button class="btn s" id="sks">換星屑 +${SELL}</button>${G.p_norr?'':`<button class="btn s" id="skr" ${G.xs<c?'disabled':''}>重抽 ${c?`−${c}`:`免費 ${freeRR()-G.rr}`}</button>`}</div>`;
 el.querySelectorAll('.sk').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(s.o[i].rp){RP={o:s.o,i,t:null};hooks.drawSk()}else pickSk(i)});el.querySelectorAll('.bx').forEach(b=>b.onclick=()=>banSk(+b.dataset.b));
 if($('ska'))$('ska').onclick=flushOffers;
 $('sks').onclick=sellSk;if($('skr'))$('skr').onclick=rerollSk;$('skb').onclick=()=>$('b-pz').click()};

'use strict';
import '../state.js';
import { LAYER, hooks, setArena, sockets, startRun, xpNeed, zone } from '../game.js';
import { hlv, save, spdList } from '../save.js';
import { HE, SK } from '../skills.js';
import { MAPN, MAPS, TIERS, cellReward, claimed, mapOpen, mc, rewardText, tierName, tierOpen } from '../maps.js';
import { $, artImg, fmt, ico, mmss } from '../util.js';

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
export const EIMG={n:'normal',fast:'fast',tank:'tank',rng:'ranged',bomb:'bomb'};
// 光暈貼圖：每種顏色畫一次放進快取，疊加模式畫出去就是發光
const GLOW={};
export function glow(c){let o=GLOW[c];if(!o){o=GLOW[c]=document.createElement('canvas');o.width=o.height=64;const g=o.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c);r.addColorStop(0.25,c);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}return o}
const gl=(c,x,y,r,a)=>{cx.globalAlpha=a;cx.drawImage(glow(c),x-r,y-r,r*2,r*2)};
export function drawEnemy(e,sc){
 if(e.k){cx.globalCompositeOperation='lighter';gl(e.k===2?'#ff2d55':'#d4a514',e.x,e.y,e.r*2.6,e.k===2?0.5+0.2*Math.sin(G.t*6):0.35);cx.globalCompositeOperation='source-over';cx.globalAlpha=1}
 cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(e.x,e.y+e.r*0.8,e.r,e.r*0.4,0,0,7);cx.fill();
 cx.save();cx.translate(e.x,e.y);cx.rotate(Math.atan2(-e.y,-e.x));
 if(e.k===2&&e.enr){cx.fillStyle='rgba(255,45,85,.25)';cx.beginPath();cx.arc(0,0,e.r+10+3*Math.sin(G.t*14),0,7);cx.fill()}
 const st=e.fl>0?'#fff':e.ig>0?'#ff7043':e.ch>0?'#7fd3ff':e.c;
 const im=artImg('enemies',e.k===2?'boss':e.k===1?'elite':EIMG[e.ty]);
 if(im){const z=e.r*2.7;cx.drawImage(im,-z/2,-z/2,z,z);if(st!==e.c){cx.globalAlpha=e.fl>0?0.7:0.4;cx.fillStyle=st;cx.beginPath();cx.arc(0,0,e.r*0.9,0,7);cx.fill();cx.globalAlpha=1}}
 else{epath(e.ty,e.r,e.k);cx.fillStyle=e.fl>0?'#fff':'#14060c';cx.fill();cx.strokeStyle=st;cx.lineWidth=e.k?3:2.2;cx.stroke()}
 if(e.ty==='bomb'){cx.globalAlpha=0.45+0.35*Math.sin(G.t*12);cx.fillStyle='#ff3b30';cx.beginPath();cx.arc(0,0,e.r*0.45,0,7);cx.fill();cx.globalAlpha=1}
 cx.restore();
 if(e.shd>0){cx.strokeStyle='#7cc4ff';cx.lineWidth=2.5;cx.beginPath();cx.arc(e.x,e.y,e.r+3,-1.57,-1.57+6.283*e.shd/e.mshd);cx.stroke()}
 if(e.k===1||e.af){cx.strokeStyle=e.af==='護盾'?'#5ac8fa':e.af==='分裂'?'#30d158':e.af==='再生'?'#ff375f':e.af==='疾速'?'#fff':'#d4a514';cx.lineWidth=2;cx.setLineDash([4,3]);cx.lineDashOffset=-G.t*20;cx.beginPath();cx.arc(e.x,e.y,e.r+5,0,7);cx.stroke();cx.setLineDash([])}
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
 if(tok)cx.drawImage(tok,-21,-21,42,42);else{cx.fillStyle='#fffdf5';cx.strokeStyle=ac;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,14,0,7);cx.fill();cx.stroke()}
 if(G.hp<G.mhp*0.35){cx.strokeStyle=`rgba(255,45,85,${0.4+0.4*Math.sin(G.t*10)})`;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,30,0,7);cx.stroke()}
}
// 背景星點：戰場座標的比例位置，固定在場地上
const STARS=Array.from({length:120},()=>[Math.random()-.5,Math.random()-.5,Math.random()*1.4+0.3,Math.random()*6.28]);
function jag(pts,j){cx.beginPath();pts.forEach(([x,y],i)=>{if(!i){cx.moveTo(x,y);return}const[px,py]=pts[i-1];for(let k=1;k<=5;k++){const t=k/5,o=k<5?(Math.random()-.5)*j:0;cx.lineTo(px+(x-px)*t+(py-y)*o/60,py+(y-py)*t+(x-px)*o/60)}})}
export function drawRun(rdt){
 const[w,h]=fit(cv);cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 const bc=G?zone()[1]:'#0d0b16';
 const gr=cx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*0.75);gr.addColorStop(0,bc);gr.addColorStop(1,'#020203');cx.fillStyle=gr;cx.fillRect(0,0,w,h);
 const t=G?G.t:performance.now()/1000;
 for(const[sx,sy,r,ph]of STARS){cx.globalAlpha=0.25+0.25*Math.sin(t*1.3+ph);cx.fillStyle='#cfd8ff';cx.fillRect((sx+.5)*w,(sy+.5)*h,r,r)}cx.globalAlpha=1;
 if(!G)return;
 if(w&&h)setArena(w/h);
 const sc=w/G.aw;G.shake=Math.max(0,G.shake-rdt*40);const sk=G.shake*(S.spd>1?0.5:1),ox=(Math.random()-.5)*sk,oy=(Math.random()-.5)*sk;
 cx.setTransform(DPR*sc,0,0,DPR*sc,DPR*(w/2-G.ax*sc+ox),DPR*(h/2-G.ay*sc+oy));
 // 場地邊界：一圈發光的符文框
 const W=G.aw/2,H=G.ah/2;cx.save();cx.translate(G.ax,G.ay);
 cx.strokeStyle=G.surge?'rgba(255,60,60,.5)':'rgba(170,120,255,.28)';cx.lineWidth=3/sc;cx.strokeRect(-W+4/sc,-H+4/sc,W*2-8/sc,H*2-8/sc);
 cx.setLineDash([10,14]);cx.lineDashOffset=-t*30;cx.strokeStyle=G.surge?'rgba(255,90,90,.35)':'rgba(191,90,242,.18)';cx.strokeRect(-W+12/sc,-H+12/sc,W*2-24/sc,H*2-24/sc);cx.setLineDash([]);
 cx.strokeStyle='rgba(255,255,255,.035)';cx.lineWidth=1/sc;for(const r of[140,280]){cx.beginPath();cx.arc(-G.ax,-G.ay,r,0,7);cx.stroke()}
 cx.restore();
 cx.globalCompositeOperation='lighter';
 for(const z of G.Hz)gl('#ff4a14',z.x,z.y,z.r*1.35,0.5*Math.min(1,z.t)*(0.85+0.15*Math.sin(t*9+z.x)));
 for(const gq of G.Gr)gl(gq.c?'#ff6e28':'#8c5adc',gq.x,gq.y,gq.r*1.25,0.35+0.08*Math.sin(t*5+gq.x));
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 for(const d of G.Del){const k=Math.max(0,1-d.t/0.8);cx.strokeStyle=d.c;cx.lineWidth=2/sc;cx.globalAlpha=0.5+0.5*k;cx.beginPath();cx.arc(d.x,d.y,d.r,0,7);cx.stroke();cx.fillStyle=d.c;cx.globalAlpha=0.12+0.2*k;cx.beginPath();cx.arc(d.x,d.y,d.r*k,0,7);cx.fill();
  cx.globalAlpha=0.8;cx.lineWidth=4/sc;cx.beginPath();cx.moveTo(d.x+d.t*120,d.y-d.t*420);cx.lineTo(d.x+d.t*100,d.y-d.t*350);cx.stroke()}cx.globalAlpha=1;
 cx.strokeStyle='rgba(255,120,40,.55)';cx.lineWidth=1.5/sc;for(const z of G.Hz){cx.globalAlpha=Math.min(1,z.t);cx.beginPath();cx.arc(z.x,z.y,z.r,0,7);cx.stroke()}cx.globalAlpha=1;
 for(const e of G.E)drawEnemy(e,sc);
 cx.globalCompositeOperation='lighter';for(const b of G.Bo)gl('#ff2d55',b.x,b.y,12,0.7);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 cx.lineWidth=1.6/sc;cx.strokeStyle='#ff2d55';cx.fillStyle='#1a0006';for(const b of G.Bo){cx.beginPath();cx.arc(b.x,b.y,4.5,0,7);cx.fill();cx.stroke()}
 cx.strokeStyle='#fff';cx.lineWidth=1.2/sc;cx.fillStyle='#6cf2a0';for(const m of G.Mn){cx.beginPath();cx.arc(m.x,m.y,5.5,0,7);cx.fill();cx.stroke()}
 // 我方：疊加發光
 cx.globalCompositeOperation='lighter';
 cx.strokeStyle='rgba(255,200,120,.45)';cx.lineWidth=4/sc;cx.beginPath();for(const p of G.Pj){cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*0.04,p.y-p.vy*0.04)}cx.stroke();
 for(const p of G.Pj)gl('#ffb347',p.x,p.y,11,0.9);
 for(const m of G.Mn)gl('#2ee28a',m.x,m.y,14,0.5);
 for(const sl of G.slots)if(sl.ob)for(const[x,y]of sl.ob){gl(G.burn?'#fff3b0':'#ff8a00',x,y,26,0.75);gl('#fff2c0',x,y,9,1)}
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 drawHero(sc);
 cx.globalCompositeOperation='lighter';
 for(const f of G.Fx){f.t+=rdt;const k=f.t/f.l,a=Math.max(0,1-k);cx.globalAlpha=a;cx.strokeStyle=f.c;
  if(f.k==='line'){cx.lineWidth=7/sc;cx.globalAlpha=a*0.35;jag(f.pts,30);cx.stroke();cx.globalAlpha=a;cx.lineWidth=2/sc;cx.strokeStyle='#eaf6ff';jag(f.pts,22);cx.stroke();for(const[x,y]of f.pts)gl(f.c,x,y,16,a)}
  else if(f.k==='arc'){cx.lineWidth=(14*a+2)/sc;cx.beginPath();cx.arc(f.x,f.y,f.r*(0.75+0.25*k),0,7);cx.stroke();cx.lineWidth=2/sc;for(let i=0;i<8;i++){const an=i*0.785+k*2.4;cx.beginPath();cx.arc(f.x,f.y,f.r*0.9,an,an+0.5);cx.stroke()}}
  else if(f.k==='portal'){cx.lineWidth=3/sc;cx.setLineDash([6,6]);cx.beginPath();cx.arc(f.x,f.y,f.r*(1-k*0.7),k*6,k*6+6.28);cx.stroke();cx.setLineDash([]);gl(f.c,f.x,f.y,f.r*(1-k*0.5),a*0.6)}
  else if(f.k==='pop'){gl(f.c,f.x,f.y,f.r*(0.6+k),a*0.8);cx.lineWidth=2/sc;cx.beginPath();cx.arc(f.x,f.y,f.r*(0.4+k*1.1),0,7);cx.stroke()}
  else if(f.k==='lvl'){cx.lineWidth=4/sc;cx.beginPath();cx.arc(f.x,f.y,f.r*k,0,7);cx.stroke();for(let i=0;i<12;i++){const an=i*0.5236;cx.beginPath();cx.moveTo(f.x+Math.cos(an)*f.r*k*0.6,f.y+Math.sin(an)*f.r*k*0.6);cx.lineTo(f.x+Math.cos(an)*f.r*k*1.1,f.y+Math.sin(an)*f.r*k*1.1);cx.stroke()}}
  else{const r=f.r*(f.f?0.7+0.3*k:0.5+0.5*k);if(f.f)gl(f.c,f.x,f.y,r*1.3,a*0.7);cx.lineWidth=(f.f?6*a+1.5:10*a+2)/sc;cx.beginPath();cx.arc(f.x,f.y,r,0,7);cx.stroke()}}
 cx.globalAlpha=1;G.Fx=G.Fx.filter(f=>f.t<f.l);
 for(const p of G.Pt){p.t+=rdt;p.x+=p.vx*rdt;p.y+=p.vy*rdt;p.vx*=0.94;p.vy*=0.94;gl(p.c,p.x,p.y,5,Math.max(0,1-p.t/p.l))}
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;G.Pt=G.Pt.filter(p=>p.t<p.l);
 // 傷害數字：暴擊是金色大字
 cx.textAlign='center';cx.lineJoin='round';
 for(const n of G.Dn){n.t+=rdt;n.y-=40*rdt;const a=n.t<0.6?1:Math.max(0,1-(n.t-0.6)/0.3);cx.globalAlpha=a;cx.font=`800 ${(n.cr?17:12)*(n.t<0.1?1.4-n.t*4:1)/Math.min(1.2,sc)}px -apple-system,sans-serif`;cx.lineWidth=3/sc;cx.strokeStyle='rgba(0,0,0,.8)';cx.strokeText(fmt(n.v),n.x,n.y);cx.fillStyle=n.c;cx.fillText(fmt(n.v),n.x,n.y)}
 cx.globalAlpha=1;G.Dn=G.Dn.filter(n=>n.t<0.9);
 if(G.trans>0){const k=G.trans/1.4;cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=Math.sin(k*Math.PI)*0.6;cx.fillStyle='#000';cx.fillRect(0,0,w,h);cx.globalAlpha=Math.min(1,k);cx.strokeStyle='#bf5af2';cx.lineWidth=3;const R0=Math.hypot(w,h)/2;for(let j=0;j<4;j++){const r=(j*R0/4+(1-k)*R0)%R0;cx.beginPath();cx.arc(w/2,h/2,R0-r,0,7);cx.stroke()}cx.globalAlpha=1}
 cx.setTransform(DPR,0,0,DPR,0,0);
 // 午夜帶：只有英雄周圍看得清楚
 if(MAPS[G.m]&&MAPS[G.m].dark){const r0=230*sc,hx=w/2-G.ax*sc,hy=h/2-G.ay*sc,v=cx.createRadialGradient(hx,hy,r0*0.55,hx,hy,r0*1.6);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,8,.82)');cx.fillStyle=v;cx.fillRect(0,0,w,h)}
 // 螢幕邊緣：低血量紅暈、深淵潮紅框
 const lowHp=G.hp<G.mhp*0.35;
 if(lowHp||G.surge){const v=cx.createRadialGradient(w/2,h/2,Math.min(w,h)*0.35,w/2,h/2,Math.max(w,h)*0.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,lowHp?`rgba(255,20,50,${0.35+0.15*Math.sin(t*8)})`:'rgba(255,40,40,.18)');cx.fillStyle=v;cx.fillRect(0,0,w,h)}
}
export const skIcon=id=>ico('skills',id,38,'border-radius:9px');
slotSig='';
export function hud(){
 if(!G)return;
 const mp=MAPS[G.m];$('h-layer').textContent=mp?`${G.L-mp.L0+1}/${mp.n}`:G.L;const hb0=$('h-bio');hb0.textContent=zone()[0]+(G.T?' · '+TIERS[G.T].nm:'');hb0.style.color=G.T?TIERS[G.T].c:'';
 if(G.offer){const t=$('offer').querySelector('.oh .ty');if(t)t.textContent=Math.ceil(G.offer.t)}
 const hb=$('h-boss');hb.className=G.bossUp?'up':'';hb.textContent=G.bossUp?(G.Lend&&G.L>=G.Lend?'最終首領':'首領'):`首領 ${mmss(LAYER-G.lt)}`;
 $('h-t').textContent=mmss(G.t);$('h-lv').textContent=G.lv;
 $('hpb').firstChild.style.width=Math.max(0,G.hp/G.mhp*100)+'%';$('hpb').lastChild.textContent=`${fmt(Math.max(0,G.hp))} / ${fmt(G.mhp)}`;
 $('xpb').firstChild.style.width=(G.xp/xpNeed(G.lv)*100)+'%';
 const sub=[];
 if(S.hero==='ash')sub.push(G.burn?`<b style="color:#ff9f0a">焚身 ${Math.ceil(G.burn)}</b>`:`餘燼 ${G.emb}/10`);
 if(S.hero==='twin')sub.push(P.twin_both?'日月同輝':Math.floor(G.t/10)%2===0?'☀ 日相':'☾ 月相');
 if(G.surge)sub.push('<b style="color:#ff453a">深淵潮</b>');
 if(G.mods.length)sub.push(`詞綴 ${G.mods.length}`);
 if(G.ero>0)sub.push(`<b style="color:#ff453a">侵蝕 ${Math.round(G.ero*8)}%</b>`);
 if(G.pts>0)sub.push(`<b style="color:#ffd60a">天賦點 ${G.pts}</b>`);
 $('h-sub').innerHTML=sub.map(x=>`<span>${x}</span>`).join('');
 let html='';for(let i=0;i<6;i++){const sl=G.slots[i];
  if(sl){
   html+=`<div class="sq" data-i="${i}">${skIcon(sl.id)}<span class="dots">${'●'.repeat(sl.sup.length)}<span style="color:#48484a">${'●'.repeat(Math.max(0,sockets()-sl.sup.length))}</span></span><span class="lv">${sl.lv}</span></div>`}
  else if(i<G.slotN)html+='<div class="sq e">空</div>'}
 if(html!==slotSig){slotSig=html;$('slots').innerHTML=html}
}
document.querySelectorAll('#tabs button').forEach(b=>{b.querySelector('i').innerHTML=ico('ui','tab_'+b.dataset.v,22).replace(' class="ai"','')});
document.querySelectorAll('#fnav button').forEach(b=>{b.innerHTML=ico('ui','tab_'+b.dataset.v,22).replace(' class="ai"','')});
hooks.aspect=()=>cv.clientWidth&&cv.clientHeight?cv.clientWidth/cv.clientHeight:0;

// 開局卡片：選地圖與光譜難度；上一局結果；首通獎勵表
let ovGrid=false;
const pick=()=>{const p=S.pick[S.hero]||{m:1,t:0};const t=Math.min(p.t,tierOpen(S.hero));let m=p.m;while(m>1&&!mapOpen(S.hero,m))m--;return{m,t}};
const tierLine=t=>t?`怪物生命 ×${Math.pow(1.25,t).toFixed(2)} · 傷害 ×${Math.pow(1.15,t).toFixed(2)} · 獎勵 +${20*t}%`:'基本難度';
function lastBox(){
 if(!LAST)return'';const L=LAST,mp=MAPS[L.m],w=L.win;
 const head=w?`<span style="color:#ffd60a">通關</span> · ${mp.nm}${L.T?' · '+tierName(L.T):''}`:`${mp?mp.nm+' '+(L.layer-mp.L0+1)+'/'+mp.n:'第 '+L.layer+' 層'}${L.cause?' · '+L.cause:''}`;
 const ex=[];if(w&&w.got.length)ex.push(`<span style="color:#30d158">首通 ${w.got.join('、')}</span>`);if(w&&w.nt)ex.push(`<span style="color:${TIERS[w.nt].c}">開放 ${tierName(w.nt)}</span>`);
 if(L.unl.length)ex.push(`解鎖 ${L.unl.join('、')}`);if(L.gl&&L.gl.length)ex.push(`<span style="color:#5ac8fa">星核 ${L.gl.join('、')}</span>`);if(L.hup)ex.push(`<span style="color:#ffd60a">英雄 Lv ${hlv(S.hero)}</span>`);
 return`<div class="lr"><div class="ty">${head}</div><div class="kv k3"><div>時間<b>${mmss(L.t)}</b></div><div>等級<b>${L.lv}</b></div><div>擊殺<b>${fmt(L.k)}</b></div><div>碎片<b>+${L.sh}</b></div><div>星塵<b>+${L.dust||0}</b></div><div>首領<b>${L.boss}</b></div></div>${ex.map(x=>`<div class="sub">${x}</div>`).join('')}</div>`;
}
function gridHtml(){
 let n=0;for(let m=1;m<=MAPN;m++)for(let t=0;t<TIERS.length;t++)if(claimed(m,t))n++;
 let h=`<div class="gh"><button class="btn s" id="gback">返回</button><b>首通獎勵</b><span class="ty">${n} / ${MAPN*TIERS.length}</span></div><div class="gd"><span></span>${MAPS.slice(1).map(mp=>`<span class="gm">${mp.nm}</span>`).join('')}`;
 TIERS.forEach((T,t)=>{h+=`<span class="gt" style="color:${T.c}">${T.k||'—'}</span>`;for(let m=1;m<=MAPN;m++){const r=cellReward(m,t),c=claimed(m,t);h+=`<span class="gc ${c?'ok':''} ${r.sk?'sk':r.su?'su':''}">${rewardText(r).replace('星塵 ','✦')}</span>`}});
 return h+`</div><div class="sub" style="margin-top:8px">綠色＝已領取 · 規則見說明</div>`;
}
export function showOv(){
 const o=$('ov');o.style.display='flex';const H=S.hero,h=HE[H],{m,t}=pick(),c=mc(H),to=tierOpen(H);
 if(ovGrid){o.innerHTML=`<div class="card">${gridHtml()}</div>`;$('gback').onclick=()=>{ovGrid=false;showOv()};return}
 const maps=MAPS.slice(1).map((mp,i)=>{const k=i+1,op=mapOpen(H,k),cl=c[k]>=t,rw=!claimed(k,t);
  return`<button class="mi ${k===m?'on':''} ${op?'':'lk'}" data-m="${k}" ${op?'':'disabled'}><b>${k}</b><span>${mp.nm}<small>${op?`${mp.n} 層 · 約 ${mp.min} 分`:`通關${MAPS[k-1].nm}後開放`}</small></span><i>${op?(cl?'<em class="ok">✓</em>':'')+(rw?'<em class="rw">★</em>':''):'🔒'}</i></button>`}).join('');
 const tiers=TIERS.map((T,k)=>k>to+1?'':`<button class="${k===t?'on':''} ${k>to?'lk':''}" data-t="${k}" ${k>to?'disabled':''} style="--tc:${T.c}">${k>to?'🔒 ':''}${T.k?T.k+' ':''}${T.nm}</button>`).join('');
 const pens=TIERS.slice(1,t+1).map((T,k)=>`<span style="color:${T.c}" class="${k+1===t?'nw':''}">${T.p}</span>`).join('');
 const rws=[];for(let k=0;k<=t;k++)if(!claimed(m,k))rws.push(rewardText(cellReward(m,k)));
 let ng=0;for(let a=1;a<=MAPN;a++)for(let b=0;b<TIERS.length;b++)if(claimed(a,b))ng++;
 o.innerHTML=`<div class="card"><span class="ver">v${__VER__}</span><h2>${h.nm}</h2><div class="ty">Lv ${hlv(H)} · 碎片 ${fmt(S.shards)} · 星塵 ${fmt(S.dust)}</div>${lastBox()}
  <div class="mp">${maps}</div>
  <div class="chips tr">${tiers}</div>
  <div class="ti"><div>${tierLine(t)}</div>${pens?`<div class="pn">${pens}</div>`:''}${rws.length?`<div class="rwl">★ 首通 ${rws.join('、')}</div>`:''}</div>
  <div class="row"><button class="btn s" id="ggrid">首通獎勵 ${ng}/${MAPN*TIERS.length}</button><span style="flex:1"></span><span class="ty">自動重開</span><button class="tg ${S.auto?'on':''}" id="atg"></button></div>
  <button class="btn" id="go" style="width:100%;margin-top:14px">${autoT>0?`${Math.ceil(autoT)} 秒後開始`:'開始'}</button></div>`;
 const tr=o.querySelector('.tr'),on=tr.querySelector('.on');if(on)tr.scrollLeft=on.offsetLeft-tr.offsetLeft-(tr.clientWidth-on.offsetWidth)/2;
 $('go').onclick=()=>{autoT=0;startRun(m,t)};
 o.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.pick[H]={m:+b.dataset.m,t};save();showOv()});
 o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.pick[H]={m,t:+b.dataset.t};save();showOv()});
 $('ggrid').onclick=()=>{ovGrid=true;showOv()};
 $('atg').onclick=()=>{S.auto=!S.auto;save();if(!S.auto)autoT=0;showOv();syncBtns()};
}
export const pickRun=()=>{const p=pick();startRun(p.m,p.t)};
export function syncBtns(){$('b-spd').textContent='×'+S.spd;$('b-auto').textContent='自動';$('b-auto').classList.toggle('on',!!S.auto)}
$('b-spd').onclick=()=>{const l=spdList();S.spd=l[(l.indexOf(S.spd)+1)%l.length]||1;save();syncBtns()};
$('b-auto').onclick=()=>{S.auto=!S.auto;save();syncBtns()};
if(!spdList().includes(S.spd))S.spd=1;syncBtns();

hooks.showOv=showOv;

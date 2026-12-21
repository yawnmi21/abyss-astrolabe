'use strict';
import '../state.js';
import { LAYER, biome, hooks, sockets, startRun, xpNeed } from '../game.js';
import { bestL, hlv, maxStart, save, spdList } from '../save.js';
import { HE, PACT, SK } from '../skills.js';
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
export function drawEnemy(e,sc){
 cx.save();cx.translate(e.x,e.y);cx.rotate(Math.atan2(-e.y,-e.x));
 if(e.k===2&&e.enr){cx.fillStyle='rgba(255,45,85,.22)';cx.beginPath();cx.arc(0,0,e.r+10,0,7);cx.fill()}
 const st=e.fl>0?'#fff':e.ig>0?'#ff7043':e.ch>0?'#7fd3ff':e.c;
 const im=artImg('enemies',e.k===2?'boss':e.k===1?'elite':EIMG[e.ty]);
 if(im){const z=e.r*2.7;cx.drawImage(im,-z/2,-z/2,z,z);if(st!==e.c){cx.globalAlpha=e.fl>0?0.7:0.4;cx.fillStyle=st;cx.beginPath();cx.arc(0,0,e.r*0.9,0,7);cx.fill();cx.globalAlpha=1}}
 else{epath(e.ty,e.r,e.k);cx.fillStyle=e.fl>0?'#fff':'#14060c';cx.fill();cx.strokeStyle=st;cx.lineWidth=e.k?3:2.2;cx.stroke()}
 if(e.ty==='bomb'){cx.globalAlpha=0.45+0.35*Math.sin(G.t*12);cx.fillStyle='#ff3b30';cx.beginPath();cx.arc(0,0,e.r*0.45,0,7);cx.fill();cx.globalAlpha=1}
 cx.restore();
 if(e.k===1){cx.strokeStyle=e.af==='護盾'?'#5ac8fa':e.af==='分裂'?'#30d158':e.af==='再生'?'#ff375f':e.af==='疾速'?'#fff':'#d4a514';cx.lineWidth=2;cx.setLineDash([4,3]);cx.beginPath();cx.arc(e.x,e.y,e.r+5,0,7);cx.stroke();cx.setLineDash([])}
 if(e.k){cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(e.x-e.r,e.y-e.r-10,e.r*2,4);cx.fillStyle=e.k===2?'#e040fb':'#ff2d55';cx.fillRect(e.x-e.r,e.y-e.r-10,e.r*2*Math.max(0,e.hp/e.mhp),4)}
}
// 英雄：白金核心 + 金色符文環 + 地面光圈，敵人永遠不用這組顏色
export function drawHero(sc){
 const ac=G.burn?'#ff9f0a':'#ffd60a';
 const hg=cx.createRadialGradient(0,0,6,0,0,46);hg.addColorStop(0,G.burn?'rgba(255,160,10,.55)':'rgba(255,230,150,.35)');hg.addColorStop(1,'rgba(255,230,150,0)');cx.fillStyle=hg;cx.beginPath();cx.arc(0,0,46,0,7);cx.fill();
 cx.save();cx.rotate(G.t*0.8);cx.strokeStyle=ac;cx.lineWidth=1.6;cx.beginPath();cx.arc(0,0,24,0,7);cx.stroke();
 cx.fillStyle=ac;for(let i=0;i<3;i++){const a=i*Math.PI*2/3;cx.save();cx.translate(Math.cos(a)*24,Math.sin(a)*24);cx.rotate(a);cx.beginPath();cx.moveTo(4,0);cx.lineTo(0,3);cx.lineTo(-4,0);cx.lineTo(0,-3);cx.closePath();cx.fill();cx.restore()}cx.restore();
 const tok=artImg('heroes',S.hero+'_token');
 if(tok)cx.drawImage(tok,-21,-21,42,42);else{cx.fillStyle='#fffdf5';cx.strokeStyle=ac;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,14,0,7);cx.fill();cx.stroke()}
 // 低血量警示
 if(G.hp<G.mhp*0.35){cx.strokeStyle=`rgba(255,45,85,${0.4+0.4*Math.sin(G.t*10)})`;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,30,0,7);cx.stroke()}
}
export function drawRun(rdt){
 const[w,h]=fit(cv);cx.setTransform(DPR,0,0,DPR,0,0);
 const gr=cx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*0.7);gr.addColorStop(0,G?biome(G.L)[1]:'#0d0b16');gr.addColorStop(1,'#030305');cx.fillStyle=gr;cx.fillRect(0,0,w,h);
 if(G&&G.surge){cx.fillStyle='rgba(255,40,40,.05)';cx.fillRect(0,0,w,h)}
 if(!G)return;
 const sc=Math.min(w,h-150)/2/360;cx.setTransform(DPR*sc,0,0,DPR*sc,DPR*w/2,DPR*(h/2+10));
 cx.lineWidth=1/sc;cx.strokeStyle='rgba(255,255,255,.04)';for(const r of[130,260]){cx.beginPath();cx.arc(0,0,r,0,7);cx.stroke()}
 for(const gq of G.Gr){cx.fillStyle=gq.c?'rgba(255,110,40,.16)':'rgba(140,90,220,.16)';cx.beginPath();cx.arc(gq.x,gq.y,gq.r,0,7);cx.fill()}
 for(const d of G.Del){cx.strokeStyle=d.c;cx.lineWidth=2/sc;cx.beginPath();cx.arc(d.x,d.y,d.r*(1-d.t),0,7);cx.stroke()}
 for(const e of G.E)drawEnemy(e,sc);
 // 敵方子彈：暗核 + 洋紅外框，一眼可辨「要躲」
 cx.lineWidth=1.6/sc;cx.strokeStyle='#ff2d55';cx.fillStyle='#1a0006';for(const b of G.Bo){cx.beginPath();cx.arc(b.x,b.y,4.5,0,7);cx.fill();cx.stroke()}
 cx.strokeStyle='#fff';cx.lineWidth=1.2/sc;cx.fillStyle='#6cf2a0';for(const m of G.Mn){cx.beginPath();cx.arc(m.x,m.y,5.5,0,7);cx.fill();cx.stroke()}
 // 我方投射物：亮暖色 + 拖尾
 cx.strokeStyle='rgba(255,233,196,.35)';cx.lineWidth=3/sc;cx.beginPath();for(const p of G.Pj){cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*0.03,p.y-p.vy*0.03)}cx.stroke();
 cx.fillStyle='#fff6e0';for(const p of G.Pj){cx.beginPath();cx.arc(p.x,p.y,3.2,0,7);cx.fill()}
 for(const sl of G.slots)if(sl.ob){cx.fillStyle=G.burn?'#fff3b0':'#ff9f0a';for(const[x,y]of sl.ob){cx.beginPath();cx.arc(x,y,10,0,7);cx.fill()}}
 drawHero(sc);
 if(G.trans>0){const k=G.trans/1.4;cx.globalAlpha=Math.sin(k*Math.PI)*0.55;cx.fillStyle='#000';cx.fillRect(-2000,-2000,4000,4000);cx.globalAlpha=Math.min(1,k);cx.strokeStyle='#bf5af2';cx.lineWidth=3;for(let j=0;j<4;j++){const r=(1-k)*0+((j*120+(1-k)*480)%480);cx.beginPath();cx.arc(0,0,480-r,0,7);cx.stroke()}cx.globalAlpha=1}
 for(const f of G.Fx){f.t+=rdt;const a=Math.max(0,1-f.t/f.l);cx.globalAlpha=a;cx.strokeStyle=f.c;cx.lineWidth=(f.k==='arc'?6:2.5)/sc;
  if(f.k==='line'){cx.beginPath();f.pts.forEach(([x,y],j)=>j?cx.lineTo(x,y):cx.moveTo(x,y));cx.stroke()}
  else{cx.beginPath();cx.arc(f.x,f.y,f.r*(f.f?1:0.6+0.4*f.t/f.l),0,7);cx.stroke()}}
 cx.globalAlpha=1;G.Fx=G.Fx.filter(f=>f.t<f.l);
 for(const p of G.Pt){p.t+=rdt;p.x+=p.vx*rdt;p.y+=p.vy*rdt;cx.globalAlpha=Math.max(0,1-p.t/p.l);cx.fillStyle=p.c;cx.fillRect(p.x-1.5,p.y-1.5,3,3)}
 cx.globalAlpha=1;G.Pt=G.Pt.filter(p=>p.t<p.l);
}
export const skIcon=id=>ico('skills',id,40,'border-radius:9px');
slotSig='';
export function hud(){
 if(!G)return;
 $('h-layer').textContent=`第 ${G.L} 層`;if(G.offer){const t=$('offer').querySelector('.ty');if(t)t.textContent=`選擇本層的深淵詞綴 · ${Math.ceil(G.offer.t)} 秒後自動選「穩」`}$('h-t').textContent=mmss(G.t);$('h-lv').textContent=G.lv;
 const th=G.thr*100,tc=th<3?['#30d158','低']:th<10?['#ffd60a','中']:['#ff453a','高'];
 $('h-thr').firstChild.style.background=tc[0];$('h-thr').lastChild.textContent='威脅 '+tc[1];
 $('hpb').firstChild.style.width=Math.max(0,G.hp/G.mhp*100)+'%';$('hpb').lastChild.textContent=`${fmt(Math.max(0,G.hp))} / ${fmt(G.mhp)}`;
 $('xpb').firstChild.style.width=(G.xp/xpNeed(G.lv)*100)+'%';
 const sub=[`<span style="color:#d4b0ff">${biome(G.L)[0]}</span>`,G.bossUp?'<span style="color:#ff453a">擊敗首領以下潛</span>':`首領 ${mmss(LAYER-G.lt)}`];
 if(S.hero==='ash')sub.push(G.burn?`焚身 ${Math.ceil(G.burn)} 秒`:`餘燼 ${G.emb}/10`);
 if(S.hero==='twin')sub.push(P.twin_both?'日月同輝':Math.floor(G.t/10)%2===0?'日相':'月相');
 if(G.mods.length)sub.push(`深淵詞綴 ×${G.mods.length}`);
 if(G.ero>0)sub.push(`<span style="color:#ff453a">深淵侵蝕 ${Math.round(G.ero*8)}%</span>`);
 if(G.pts>0)sub.push(`<span style="color:#ffd60a">${G.pts} 天賦點未分配</span>`);
 sub.push(`碎片 ${G.shards}`);
 $('h-sub').innerHTML=sub.join('<span style="opacity:.3">·</span>');
 let html='';for(let i=0;i<6;i++){const sl=G.slots[i];
  if(sl){
   html+=`<div class="sq" data-i="${i}">${skIcon(sl.id)}<span class="dots">${'●'.repeat(sl.sup.length)}<span style="color:#48484a">${'●'.repeat(Math.max(0,sockets()-sl.sup.length))}</span></span><span class="lv">${sl.lv}</span></div>`}
  else html+=`<div class="sq e">${i<G.slotN?'空':ico('ui','lock',20,'opacity:.35')}</div>`}
 if(html!==slotSig){slotSig=html;$('slots').innerHTML=html}
}
document.querySelectorAll('#tabs button').forEach(b=>{b.querySelector('i').innerHTML=ico('ui','tab_'+b.dataset.v,22).replace(' class="ai"','')});

export function showOv(){
 const o=$('ov');o.style.display='flex';const h=HE[S.hero];const bl=bestL(S.hero);
 const maxD=maxStart(S.hero);const lv=S.lvl[S.hero]||{};
 const opts=[];for(let d=1;d<=maxD;d++)if(d===1||lv[d])opts.push(d);
 const cur=Math.min(S.startD[S.hero]||1,opts[opts.length-1]);
 let r='';
 if(LAST)r=`<div class="ty" style="margin-top:12px">上一局${LAST.rec?' · <span style="color:#ffd60a">新紀錄</span>':''}${LAST.cause?' · '+LAST.cause:''}</div><div class="kv"><div>到達<b>第 ${LAST.layer} 層</b></div><div>存活<b>${mmss(LAST.t)}</b></div><div>等級<b>${LAST.lv}</b></div><div>碎片<b>+${LAST.sh}</b></div><div>星塵<b>+${LAST.dust||0}</b></div><div>擊殺<b>${fmt(LAST.k)}</b></div></div>${LAST.unl.length?`<div class="sub">新解鎖：${LAST.unl.join('、')}</div>`:''}${LAST.gl&&LAST.gl.length?`<div class="sub" style="color:#5ac8fa">獲得星核：${LAST.gl.join('、')}（到天賦樹的星核孔插入）</div>`:''}${LAST.hup?`<div class="sub" style="color:#ffd60a">英雄等級提升到 ${hlv(S.hero)}</div>`:''}`;
 o.innerHTML=`<div class="card"><h2>${h.nm}</h2><div class="ty">英雄等級 ${hlv(S.hero)} · 最深第 ${bl} 層 · 碎片 ${S.shards} · 星塵 ${S.dust}</div>${r}
  <div class="row"><span style="flex:1">起始層數</span><select id="sd">${opts.map(d=>`<option value="${d}" ${d===cur?'selected':''}>第 ${d} 層${d>1?`（碎片 +${(d-1)*10}%）`:''}</option>`).join('')}</select></div>
  <div class="row" style="align-items:flex-start"><span style="flex:1">深淵契約<small class="sub">每條：星塵 +40%、碎片 +25%</small></span></div><div class="chips" style="padding:6px 0 0">${PACT.map((p,i)=>`<button class="${S.pact.includes(i)?'on':''}" data-pc="${i}" title="${p[1]}">${p[0]}・${p[1]}</button>`).join('')}</div>
  <div class="row"><span style="flex:1">死亡後自動開始下一局</span><button class="tg ${S.auto?'on':''}" id="atg"></button></div>
  <button class="btn" id="go" style="width:100%;margin-top:16px">${autoT>0?`${Math.ceil(autoT)} 秒後開始`:'開始'}</button></div>`;
 $('go').onclick=()=>{autoT=0;startRun(+$('sd').value)};
 o.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pc;S.pact=S.pact.includes(i)?S.pact.filter(x=>x!==i):[...S.pact,i];save();showOv()});
 $('atg').onclick=()=>{S.auto=!S.auto;save();if(!S.auto)autoT=0;showOv();syncBtns()};
}
export function syncBtns(){$('b-spd').textContent='×'+S.spd;$('b-auto').textContent='自動 '+(S.auto?'開':'關');$('b-auto').style.color=S.auto?'#30d158':'#fff'}
$('b-spd').onclick=()=>{const l=spdList();S.spd=l[(l.indexOf(S.spd)+1)%l.length]||1;save();syncBtns()};
$('b-auto').onclick=()=>{S.auto=!S.auto;save();syncBtns()};
if(!spdList().includes(S.spd))S.spd=1;syncBtns();

hooks.showOv=showOv;

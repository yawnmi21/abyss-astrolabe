'use strict';
import '../state.js';
import { ART } from '../art.js';
import { hooks } from '../game.js';
import { MAPS } from '../maps.js';
import { opt } from '../save.js';
import { sfx } from '../sfx.js';
import { SK } from '../skills.js';

// ================= 戰鬥特效 =================
// 只管畫面和聲音：讀 G，不改傷害、位置、冷卻。怪的受擊位移 kx、ky 只有畫的時候用
// 我方技能的顏色：飽和度與亮度都調低；敵人的攻擊預告不經過這裡
const SOFT={},SAT=.7,LUM=.78;
// 我方特效取較亮的一層，不相加：疊再多也不會變成一片白
export const BLEND='lighten';
export const soft=c=>SOFT[c]||(SOFT[c]=/^#[0-9a-f]{6}$/i.test(c)?(v=>{const y=v[0]*.3+v[1]*.59+v[2]*.11;return'#'+v.map(x=>Math.round((y+(x-y)*SAT)*LUM).toString(16).padStart(2,'0')).join('')})([1,3,5].map(i=>parseInt(c.slice(i,i+2),16))):c);
export const ELC={fire:'#ff9f45',cold:'#8fe3ff',light:'#ffe066',chaos:'#c77dff',phys:'#f2f2f7'};for(const k in ELC)ELC[k]=soft(ELC[k]);
export const elOf=sl=>sl.ef&&sl.ef.cvt||SK[sl.id].tags[1];
const fr=v=>v-Math.floor(v);
const R=Math.random,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// 畫質：最近的平均一幀太久就減量，順了再加回來；「精簡特效」固定用最少的量
let ema=.016,q=1,live=0,nSp=0;
export function tune(rdt){live=performance.now();nSp=0;if(rdt<.09)ema+=(rdt-ema)*.03;q=ema>.036?.3:ema>.026?.6:ema<.02?1:q}
export const fxq=()=>opt('fx')?q:Math.min(q,.3);
// 畫面有在跑（測試與模擬不會有）
const onAir=()=>performance.now()-live<250;

// 停頓與慢動作：回傳這一幀遊戲時間要乘多少；倍速時停頓照比例縮短
export function timeScale(rdt){if(!G)return 1;if(G.stop>0){G.stop-=rdt*S.spd;return 0}if(G.slo>0){G.slo-=rdt;return .3}return 1}
// 首領剛倒下：結算與選寶石晚一點蓋上來，先看牠碎開
export const afterBoss=fn=>{if(!G||!(G.bkT>performance.now())||!onAir())return false;setTimeout(fn,Math.max(30,G.bkT-performance.now()));return true};

// ---------- 受擊與擊殺 ----------
hooks.hitFx=(e,v,cr,sl)=>{
 if(G.silent)return;const d=Math.hypot(e.x,e.y)||1,p=(e.k===2?1.2:e.k?3:6)*(cr?1.5:1);
 e.kx=clamp((e.kx||0)+e.x/d*p,-12,12);e.ky=clamp((e.ky||0)+e.y/d*p,-12,12);e.sq=1;
 if(cr&&!(G.crS>G.t)&&e.hp<=0){G.crS=G.t+1.2;G.stop=.03}
 if(nSp<7*fxq()&&!(e.spT>G.t)){nSp++;e.spT=G.t+.12;G.Sp.push({x:e.x-e.x/d*e.r*.5,y:e.y-e.y/d*e.r*.5,el:elOf(sl),r:cr?24:13,a:Math.atan2(e.y,e.x),t:0,l:cr?.26:.18});if(G.Sp.length>90)G.Sp.shift()}
 sfx('hit')};
const MARKS=[50,100,200,500,1000,2000];
hooks.killFx=e=>{
 const g=G;if(g.silent)return;e.c=colOf(e);const Q=fxq(),a=Math.atan2(e.y,e.x);
 // 連殺：2 秒沒擊殺就歸零
 g.cmb=g.t-(g.cmT??-9)<2?g.cmb+1:1;g.cmT=g.t;g.cmP=1;
 if(MARKS.includes(g.cmb)){g.cmM=1.4;g.cmN=g.cmb;wave('#ffd60a',160+Math.min(260,g.cmb),.6);sfx('mark')}
 // 0.3 秒內清掉一大群：震波加亮場
 if(g.t-(g.swT??-9)>.3){g.swT=g.t;g.swN=0}if(++g.swN===14&&!(g.swC>g.t)){g.swC=g.t+2;g.lit=Math.max(g.lit||0,.5);g.shake=Math.max(g.shake,6);wave('#ffffff',300,.45);sfx('boom')}
 for(let n=Math.round((e.k===2?34:e.k?14:4)*Q);n-->0&&g.Sh.length<170*Q;){const b=a+(R()-.5)*(e.k?6.28:1.7),s=(e.k?90:110)+R()*(e.k===2?260:150);g.Sh.push({x:e.x+(R()-.5)*e.r,y:e.y+(R()-.5)*e.r,vx:Math.cos(b)*s,vy:Math.sin(b)*s,a:R()*6.28,va:(R()-.5)*18,s:e.r*(.22+R()*.3),c:e.c,t:0,l:.35+R()*(e.k===2?.9:.3)})}
 for(let n=e.k===2?16:e.k?6:1;n-->0&&g.So.length<60*Q;)g.So.push({x:e.x+(R()-.5)*e.r,y:e.y+(R()-.5)*e.r,t:-R()*.25,c:e.k?'#ffd98a':'#9fd8ff'});
 if(e.k===1){g.stop=Math.max(g.stop||0,.05);g.shake=Math.max(g.shake,5);sfx('boom')}
 else if(e.k===2){g.slo=.9;g.bkT=performance.now()+900;g.lit=1;wave('#ff9ab0',420,.9);wave('#ffd60a',260,.6);sfx('boom')}
 else sfx('kill',1+Math.min(1,g.cmb/60))};
// 以英雄為中心的大圈
const wave=(c,r,l)=>G.Fx.push({k:'wave',x:0,y:0,r,c,t:0,l});
// 進化與首領登場的字卡
const title=(s,sub,c)=>{G.ttl={s,sub,c,t:0,l:1.7}};
hooks.evoFx=(a,b)=>{if(G.silent)return;title(b,`${a} 進化`,'#ffd60a');wave('#ffd60a',380,.9);G.lit=.7;sfx('mark')};
hooks.bossFx=(nm,sub)=>{if(!G.silent)title(nm,sub,'#ff6b81')};

// ---------- 貼圖 ----------
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// 小怪換色：每張地圖一組 [最暗, 身體, 亮邊, 高光, 眼睛]；遠程與自爆固定用粉與紅，危險的怪一眼認得
const BASE=['#1c0812','#5a1a30','#d0455e','#ff9aa8','#ffe9a0'];
const PAL=[['#130720','#432063','#b36bff','#e6c8ff','#ffe9a0'],['#04161c','#0f4650','#2fb8b0','#a8fff0','#ffe9a0'],['#110a26','#3b2a70','#9a7bff','#d9ccff','#ffe08a'],['#070b1f','#232c66','#6f86ff','#cbd5ff','#e8f0ff'],['#1c0812','#5a1a30','#e0457b','#ff9ab8','#ffcf7a'],['#1a0406','#5c1016','#ff3b4e','#ff9a9a','#fff0b0']];
const FIX={rng:['#200616','#631440','#ff4fa0','#ffb3d6','#fff2c0'],bomb:['#240505','#7a1410','#ff4a30','#ffb38a','#fff6c0']};
const MID={n:'m_normal',fast:'m_fast',tank:'m_tank',rng:'m_ranged',bomb:'m_bomb'};
const palOf=e=>FIX[e.ty]&&!e.k?FIX[e.ty]:PAL[G.m]||PAL[0];
const colOf=e=>e.k===2?BC[G.m||6]:palOf(e)[2];
const BC=['','#4fc3f7','#a78bfa','#6e7cf0','#e0457b','#ff2d55','#bf5af2'];
const SPR={};
function sprite(id,pal,px){const key=id+pal;let o=SPR[key];if(o)return o;o=SPR[key]={c:null,v:{}};let s=ART.enemies&&ART.enemies[id];if(!s)return o;
 if(pal)BASE.forEach((b,i)=>{s=s.replaceAll(b,pal[i]).replaceAll(b.toUpperCase(),pal[i])});
 const i=new Image();i.onload=()=>{const[c,x]=mk(px,px);x.drawImage(i,0,0,px,px);o.c=c};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);return o}
// 整隻染色的版本（受擊全白、冰緩偏藍、點燃偏橘），每種只做一次
function tinted(o,c,a){if(!o.c||!c)return o.c;let t=o.v[c];if(!t){const[k,x]=mk(o.c.width,o.c.height);x.drawImage(o.c,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=a;x.fillStyle=c;x.fillRect(0,0,k.width,k.height);t=o.v[c]=k}return t}
const bossId=e=>'boss'+(G.m||(e.act||6));
export function enemyImg(e){const o=e.k===2?sprite(bossId(e),'',256):sprite(e.k===1?'m_elite':MID[e.ty]||'m_normal',palOf(e),128);
 return e.fl>0?tinted(o,'#ffffff',.3):e.frz>G.t?tinted(o,'#bfefff',.6):e.ig>0?tinted(o,'#ff7a30',.32):e.ch>0?tinted(o,'#5cc8ff',.38):o.c}

// 投射物：朝右畫好，頭在右邊
const PJ={};
function pj(el){let c=PJ[el];if(c)return c;const[k,x]=mk(96,48),m=ELC[el];PJ[el]=k;x.translate(0,24);
 const g=x.createLinearGradient(4,0,72,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,m+'88');g.addColorStop(1,m);x.fillStyle=g;
 x.beginPath();x.moveTo(4,0);x.quadraticCurveTo(50,-(el==='phys'?3:el==='light'?3:9),74,-(el==='phys'||el==='light'?3:9));x.lineTo(74,el==='phys'||el==='light'?3:9);x.quadraticCurveTo(50,el==='phys'||el==='light'?3:9,4,0);x.fill();
 const h=x.createRadialGradient(72,0,0,72,0,22);h.addColorStop(0,m);h.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.55;x.fillStyle=h;x.fillRect(48,-24,48,48);x.globalAlpha=1;x.lineJoin='round';
 if(el==='fire'){x.fillStyle=soft('#ffd27a');x.beginPath();x.moveTo(42,0);x.quadraticCurveTo(64,-12,82,-6);x.quadraticCurveTo(90,0,82,6);x.quadraticCurveTo(64,12,42,0);x.fill();x.fillStyle=soft('#fffbe6');x.beginPath();x.arc(78,0,5,0,7);x.fill()}
 else if(el==='cold'){x.fillStyle=soft('#d9f6ff');x.strokeStyle=soft('#5cc8ff');x.lineWidth=2;x.beginPath();x.moveTo(92,0);x.lineTo(74,-8);x.lineTo(46,-3);x.lineTo(40,0);x.lineTo(46,3);x.lineTo(74,8);x.closePath();x.fill();x.stroke();x.strokeStyle=soft('#ffffff');x.beginPath();x.moveTo(88,0);x.lineTo(50,0);x.stroke()}
 else if(el==='light'){for(const[w,c]of[[7,'#ffe06666'],[2.5,soft('#fffdf0')]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(20,2);x.lineTo(36,-7);x.lineTo(44,5);x.lineTo(60,-6);x.lineTo(68,4);x.lineTo(90,0);x.stroke()}}
 else if(el==='chaos'){x.strokeStyle=soft('#e2b8ff');x.lineWidth=2.5;for(const s of[-1,1]){x.beginPath();x.moveTo(24,s*2);x.bezierCurveTo(40,s*14,52,-s*8,68,s*7);x.stroke()}x.fillStyle='#5a1c8c';x.beginPath();x.arc(74,0,9,0,7);x.fill();x.strokeStyle=soft('#f0d8ff');x.stroke()}
 else{x.fillStyle=soft('#ffffff');x.beginPath();x.moveTo(92,0);x.lineTo(70,-8);x.lineTo(76,0);x.lineTo(70,8);x.closePath();x.fill();x.fillRect(38,-1.2,38,2.4)}
 return k}
const BLD=(()=>{let c;return()=>{if(c)return c;const[k,x]=mk(64,64);c=k;x.translate(32,32);x.fillStyle=soft('#e9eefb');x.strokeStyle=soft('#ffffff');x.lineWidth=2;for(let i=0;i<3;i++){x.rotate(TAU/3);x.beginPath();x.moveTo(0,-4);x.quadraticCurveTo(16,-24,28,-6);x.quadraticCurveTo(14,-10,4,4);x.closePath();x.fill();x.stroke()}return c}})();
const PZ={fireball:1.55,spear:1.6,icelance:1.3,barrage:.7,shadowknife:1.05,venom:.85};
export function drawPj(cx,gl){for(const p of G.Pj){const el=elOf(p.sl),z=(PZ[p.sl.id]||1)*(p.sl.evo?1.3:1)*(1+Math.min(1.6,(p.sl.ef.psz||0)/10)),v=Math.hypot(p.vx,p.vy);
 // 天狼箭一次很多支，疊在一起會變成一片白，光暈與箭身都減弱
 const wolf=p.sl.evo&&p.sl.id==='homing';if(p.sl.evo)gl(soft('#ffe08a'),p.x,p.y,18*z,wolf?.2:.45);
 cx.save();cx.translate(p.x,p.y);cx.globalAlpha=wolf?.65:1;
 if(p.bo||p.sl.id==='boomer'){gl(ELC[el],0,0,18*z,.35);cx.globalAlpha=1;cx.rotate(G.t*22);cx.drawImage(BLD(),-15*z,-15*z,30*z,30*z)}
 else{const w=46*z*clamp(v/450,.8,1.6),h=22*z;cx.rotate(Math.atan2(p.vy,p.vx));cx.drawImage(pj(el),-w*.78,-h/2,w,h)}
 cx.restore()}}

// 從天上掉下來的火雨與隕石：頭落在目標點
export function drawFall(cx,d){const z=clamp(d.r/34,.9,3.2),w=60*z,h=26*z;cx.save();cx.translate(d.x+d.t*120,d.y-d.t*420);cx.rotate(Math.atan2(420,-120));cx.globalCompositeOperation=BLEND;cx.globalAlpha=1;cx.drawImage(pj(elOf(d.sl)),-w*.78,-h/2,w,h);cx.restore()}

// ---------- 命中火花、碎片、光點 ----------
function spark(cx,f,gl,sc){const k=f.t/f.l,a=1-k,r=f.r,c=ELC[f.el];gl(c,f.x,f.y,r*(1.1-k*.4),a*.75);cx.globalAlpha=a;cx.strokeStyle=c;cx.lineWidth=(f.el==='phys'?2.6:2)*(a+.3)/sc;cx.beginPath();
 if(f.el==='phys'){for(const o of[-.5,0,.5]){const b=f.a+o,x=Math.cos(b),y=Math.sin(b);cx.moveTo(f.x+x*r*k*.6,f.y+y*r*k*.6);cx.lineTo(f.x+x*r*(.5+k*1.1),f.y+y*r*(.5+k*1.1))}cx.strokeStyle=soft('#ffffff')}
 else if(f.el==='cold'){for(let i=0;i<6;i++){const b=f.a+i*TAU/6,x=Math.cos(b),y=Math.sin(b);cx.moveTo(f.x+x*r*.2,f.y+y*r*.2);cx.lineTo(f.x+x*r*(.4+k*.6),f.y+y*r*(.4+k*.6))}cx.strokeStyle=soft('#d9f6ff')}
 else if(f.el==='light'){for(let i=0;i<3;i++){const b=f.a+i*2.1+k;let x=f.x,y=f.y;cx.moveTo(x,y);for(let j=1;j<4;j++){x+=Math.cos(b+(R()-.5)*1.8)*r*.42;y+=Math.sin(b+(R()-.5)*1.8)*r*.42;cx.lineTo(x,y)}}cx.strokeStyle=soft('#fff6c0')}
 else if(f.el==='chaos'){cx.arc(f.x,f.y,r*(1-k*.8),f.a+k*4,f.a+k*4+4.2)}
 else for(let i=0;i<5;i++){const b=f.a+(i-2)*.6,s=r*(.4+k*(.9+i%2*.4));cx.moveTo(f.x+Math.cos(b)*s,f.y+Math.sin(b)*s-k*7);cx.lineTo(f.x+Math.cos(b)*s*1.18,f.y+Math.sin(b)*s*1.18-k*9)}
 cx.stroke()}
export function drawBits(cx,rdt,gl,sc){
 for(const f of G.Sp){f.t+=rdt;if(f.t<f.l)spark(cx,f,gl,sc)}G.Sp=G.Sp.filter(f=>f.t<f.l);
 // 碎片：不發光的實心小三角，才看得出是「碎開」
 cx.globalCompositeOperation='source-over';
 for(const p of G.Sh){p.t+=rdt;const d=Math.exp(-4*rdt);p.x+=p.vx*rdt;p.y+=p.vy*rdt;p.vx*=d;p.vy*=d;p.a+=p.va*rdt;const a=1-p.t/p.l;if(a<=0)continue;const s=p.s*(.5+.5*a);cx.globalAlpha=Math.min(1,a*1.6);cx.fillStyle=p.c;cx.beginPath();for(let i=0;i<3;i++){const b=p.a+i*2.1,z=s*(i?1:1.6);i?cx.lineTo(p.x+Math.cos(b)*z,p.y+Math.sin(b)*z):cx.moveTo(p.x+Math.cos(b)*z,p.y+Math.sin(b)*z)}cx.fill()}
 G.Sh=G.Sh.filter(p=>p.t<p.l);cx.globalCompositeOperation=BLEND;
 // 光點：停一下再吸向英雄
 G.So=G.So.filter(p=>{p.t+=rdt;if(p.t>.2){const k=1-Math.exp(-rdt*(p.t-.1)*14);p.x-=p.x*k;p.y-=p.y*k}if(p.x*p.x+p.y*p.y<200||p.t>2.5){G.sip=1;return false}gl(soft(p.c),p.x,p.y,6,.8);gl(soft('#ffffff'),p.x,p.y,2.4,1);return true});
 G.sip=Math.max(0,(G.sip||0)-rdt*5);if(G.sip)gl('#9fd8ff',0,0,34,G.sip*.35)}
// 地面焦痕：畫在怪的腳下
export function drawScars(cx,rdt){for(const s of G.Sc){s.t+=rdt;cx.globalAlpha=.42*clamp((s.l-s.t)/1.2,0,1);cx.fillStyle=s.c;cx.beginPath();cx.ellipse(s.x,s.y,s.r,s.r*.9,0,0,TAU);cx.fill()}G.Sc=G.Sc.filter(s=>s.t<s.l);cx.globalAlpha=1}

// ---------- 範圍特效 ----------
// 刀光：一道往前掃、尾端收細的弧
function blade(cx,f,k,sc){const full=f.a0==null,span=full?5.6:f.a1-f.a0,e=1-(1-k)**3;if(f.sd==null)f.sd=R()*6.28;
 const s0=full?f.sd:f.a0,head=s0+span*e*(full?1.25:1),len=Math.min(head-s0,span*(full?.85:1)*(1-k*.5)),tail=head-len,a=1-k*k,N=18,r=f.r;
 for(const[th,c,o]of[[.34,f.c,.28],[.2,f.c,.6],[.07,soft('#ffffff'),.8]]){cx.globalAlpha=a*o;cx.fillStyle=c;cx.beginPath();cx.arc(f.x,f.y,r,tail,head);
  for(let i=N;i>=0;i--){const u=i/N,b=tail+len*u,q=r*(1-th*u*Math.sqrt(Math.max(0,1-u*u*.96))*1.9*(1-k*.4));cx.lineTo(f.x+Math.cos(b)*q,f.y+Math.sin(b)*q)}cx.closePath();cx.fill()}}
const RSTY={'#9fe8ff':'ice','#e6fbff':'ice','#ffd60a':'bolt','#c9a26b':'crack','#bf5af2':'hex','#7ee081':'hex'},HOT=new Set(['#ff9f0a','#ff453a','#ff6b3d','#ff7a45']);
// 圓圈類：爆炸（f.f）有閃光、火球、焦痕；其他依顏色加冰刺、電弧、裂痕、符圈
function ring(cx,f,k,a,gl,sc){const st=RSTY[f.o||f.c],hot=HOT.has(f.o||f.c),r=f.r*(f.f?.55+.45*Math.sqrt(k):.3+.7*Math.sqrt(k));
 if(!f.on){f.on=1;if(f.sd==null)f.sd=R()*6.28;if(f.f&&f.r>30){if(hot&&G.Sc.length<26*fxq())G.Sc.push({x:f.x,y:f.y,r:f.r*.55,c:'#120503',t:0,l:3});sfx('boom')}}
 if(f.f){gl(f.c,f.x,f.y,r*1.35,a*.85);if(k<.3){const w=1-k/.3;gl(soft('#ffffff'),f.x,f.y,f.r*.6,w*.6)}if(hot&&f.r>30)for(let i=0;i<5;i++){const b=f.sd+i*1.257;gl(soft('#ffb45a'),f.x+Math.cos(b)*r*.55,f.y+Math.sin(b)*r*.55,f.r*.3*a,a*.7)}}
 else gl(f.c,f.x,f.y,r*1.25,a*.3);
 cx.globalAlpha=a;cx.strokeStyle=f.c;cx.lineWidth=(f.f?7*a+1.5:6*a+1.5)/sc;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke();
 if(!f.f||st==='ice'){cx.lineWidth=2/sc;cx.strokeStyle=soft('#ffffff');cx.globalAlpha=a*.7;cx.beginPath();const n=st==='crack'?11:16;
  if(st==='ice')for(let i=0;i<n;i++){const b=f.sd+i*TAU/n,o=r*(i%2?1.02:1.14),i0=r*.86,w=.07;cx.moveTo(f.x+Math.cos(b-w)*i0,f.y+Math.sin(b-w)*i0);cx.lineTo(f.x+Math.cos(b)*o,f.y+Math.sin(b)*o);cx.lineTo(f.x+Math.cos(b+w)*i0,f.y+Math.sin(b+w)*i0)}
  else if(st==='bolt')for(let i=0;i<=28;i++){const b=i*TAU/28,o=r*(1+(R()-.5)*.13);i?cx.lineTo(f.x+Math.cos(b)*o,f.y+Math.sin(b)*o):cx.moveTo(f.x+Math.cos(b)*o,f.y+Math.sin(b)*o)}
  else if(st==='crack')for(let i=0;i<n;i++){const b=f.sd+i*TAU/n;cx.moveTo(f.x+Math.cos(b)*r*.25,f.y+Math.sin(b)*r*.25);cx.lineTo(f.x+Math.cos(b+.1)*r*.6,f.y+Math.sin(b+.1)*r*.6);cx.lineTo(f.x+Math.cos(b-.04)*r*.95,f.y+Math.sin(b-.04)*r*.95)}
  else if(st==='hex')for(let i=0;i<8;i++){const b=f.sd+k+i*TAU/8;cx.moveTo(f.x+Math.cos(b)*r*.86,f.y+Math.sin(b)*r*.86);cx.arc(f.x,f.y,r*.86,b,b+.45)}
  cx.stroke()}}
// 畫 G.Fx 裡的一個特效；回傳 false 代表這裡不管，由呼叫端畫
export function drawFx(cx,f,k,a,gl,sc){
 if(f.k==='arc'){blade(cx,f,k,sc);return true}
 if(f.k==='ring'){ring(cx,f,k,a,gl,sc);return true}
 if(f.k==='wave'){const r=f.r*(1-(1-k)**3);cx.strokeStyle=f.c;cx.globalAlpha=a*.35;cx.lineWidth=26*a+1;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke();cx.globalAlpha=a;cx.lineWidth=3/sc;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke();return true}
 // 升級：兩圈光加一道往上的光柱
 if(f.k==='lvl'){for(const d of[0,.18]){const u=clamp((k-d)/(1-d),0,1),r=f.r*(1-(1-u)**3);cx.globalAlpha=(1-u)*.9;cx.lineWidth=(10*(1-u)+1.5)/sc;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke()}cx.save();cx.translate(f.x,f.y);cx.scale(.2,1);gl(f.c,0,-50,95,a*.8);cx.restore();gl(f.c,f.x,f.y,60,a*.7);return true}
 if(f.k==='beam'){const[[x0,y0],[x1,y1]]=f.pts;for(const[w,c,o]of[[22*a,f.c,.3],[9*a,f.c,.7],[3,soft('#ffffff'),1]]){cx.globalAlpha=a*o;cx.strokeStyle=c;cx.lineWidth=(w+1)/sc;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke()}gl(f.c,x1,y1,20,a);return true}
 if(f.k==='chn'){const[[x0,y0],[x1,y1]]=f.pts,L=Math.hypot(x1-x0,y1-y0)*(1-k*.6),b=Math.atan2(y1-y0,x1-x0),X=x0+Math.cos(b)*L,Y=y0+Math.sin(b)*L;cx.globalAlpha=Math.min(1,a*1.5);cx.strokeStyle=f.c;cx.lineWidth=4/sc;cx.setLineDash([7,4]);cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(X,Y);cx.stroke();cx.setLineDash([]);cx.lineWidth=3/sc;cx.beginPath();cx.arc(X,Y,8,b-2.2,b+1.2);cx.stroke();gl('#ffffff',X,Y,12,a*.7);return true}
 return false}
// 地上的火舌與毒泡
export function drawGround(cx,gl,sc){const t=G.t,n=fxq()>.5?1:0;if(!n)return;
 for(const o of G.Gr){if(o.bh)continue;const s=o.x*.13+o.y*.07;if(o.c)for(let i=0;i<4;i++){const u=fr(t*1.6+i*.25+s),b=s*9+i*1.9;gl(soft(i%2?'#ffd27a':'#ff7a30'),o.x+Math.cos(b)*o.r*.6,o.y+Math.sin(b)*o.r*.55-u*16,o.r*.26*(1-u)+2,.75*(1-u))}
  else{cx.strokeStyle=soft('#d6a8ff');cx.lineWidth=1.4/sc;for(let i=0;i<4;i++){const u=fr(t*.8+i*.25+s),b=s*7+i*2.3;cx.globalAlpha=.7*(1-u);cx.beginPath();cx.arc(o.x+Math.cos(b)*o.r*.65,o.y+Math.sin(b)*o.r*.6,2+u*5,0,TAU);cx.stroke()}}}}

// ---------- 場地 ----------
const BG={};
// 遠景與近景各轉成一張點陣圖，視窗大小變了才重畫
function bgImg(id,w,h){let o=BG[id];const W=Math.round(w*DPR),H=Math.round(h*DPR);if(!o){o=BG[id]={i:new Image()};const s=ART.bg&&ART.bg[id];if(s){o.i.onload=()=>{o.ok=1};o.i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace(/<svg /,'<svg width="720" height="1480" '))}}
 if(!o.ok||!W||!H)return null;if(!o.c||o.c.width!==W||o.c.height!==H){const[c,x]=mk(W,H),z=Math.max(W/720,H/1480);x.drawImage(o.i,(W-720*z)/2,(H-1480*z)/2,720*z,1480*z);o.c=c}return o.c}
let SF=null;const shaft=()=>{if(SF)return SF;const[c,x]=mk(64,64);SF=c;let g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(120,210,255,0)');g.addColorStop(.5,'rgba(120,210,255,.17)');g.addColorStop(1,'rgba(120,210,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.globalCompositeOperation='destination-in';g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c};
const MOTE=Array.from({length:46},()=>[R(),R(),R()*1.6+.5,R()*6.28,.4+R()]);
export function drawBg(cx,w,h,sc,t){const m=G?G.m||6:1,ax=G?G.ax*sc:0,ay=G?G.ay*sc:0;
 for(const[s,p,z]of[['_far',.1,1.1],['_near',.26,1.12]]){const c=bgImg(m+s,w,h);if(!c)continue;const x=clamp(ax*p,-w*(z-1)/2,w*(z-1)/2),y=clamp(ay*p,-h*(z-1)/2,h*(z-1)/2);cx.globalAlpha=1;cx.drawImage(c,-w*(z-1)/2-x,-h*(z-1)/2-y,w*z,h*z)}
 const c=G&&G.m?MAPS[G.m].ac:G?'#bf5af2':MAPS[1].ac;
 // 透光帶：緩慢擺動的光束（邊緣用左右漸層淡掉）
 if(m===1){cx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){cx.save();cx.translate(w*(.2+.32*i)+Math.sin(t*.25+i*2)*w*.06,-20);cx.rotate(-.16-.03*i);cx.scale(w*(.09+.03*i),h*.95);cx.globalAlpha=.5+.25*Math.sin(t*.5+i*1.7);cx.drawImage(shaft(),-1,0,2,1);cx.restore()}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 // 懸浮微粒：淺海往上飄，深處往下沉
 cx.fillStyle=c;const n=Math.round(MOTE.length*Math.max(.35,fxq())),dir=m<=2?-1:1;for(let i=0;i<n;i++){const[a,b,r,ph,v]=MOTE[i],y=((b+dir*t*.012*v)%1+1)%1,x=a+Math.sin(t*.3*v+ph)*.02;cx.globalAlpha=.22+.2*Math.sin(t*1.1+ph);cx.fillRect(((x*w-ax*.4*v)%w+w)%w,((y*h-ay*.4*v)%h+h)%h,r,r)}cx.globalAlpha=1}
// 英雄腳下的光，燒身、進化技能越多越亮
export function drawLight(cx,gl){const n=G.slots.filter(s=>s.evo).length;cx.globalCompositeOperation='lighter';gl(G.burn?'#ff7a00':'#8fb4ff',0,0,150+n*16,.13+.02*n+.02*Math.sin(G.t*2));cx.globalCompositeOperation='source-over';cx.globalAlpha=1}

// ---------- 畫面層：亮場、連殺、字卡 ----------
export function drawTop(cx,w,h,rdt){const g=G;
 if(g.lit>0){g.lit-=rdt*3.2;if(opt('fx')){cx.globalAlpha=clamp(g.lit,0,1)*.14;cx.fillStyle='#fff';cx.fillRect(0,0,w,h);cx.globalAlpha=1}}
 cx.textAlign='center';cx.lineJoin='round';
 // 連殺數：10 以上才出現，擊殺時跳一下
 g.cmP=Math.max(0,(g.cmP||0)-rdt*7);const left=2-(g.t-(g.cmT??-9));
 if(g.cmb>=10&&left>0){const z=1+.22*g.cmP,big=g.cmb>=200?'#ff5a7a':g.cmb>=100?'#ff9f0a':g.cmb>=50?'#ffd60a':'#e8ecff';cx.save();cx.globalAlpha=Math.min(1,left*1.6);cx.translate(w-46,h*.27);cx.scale(z,z);cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.6)';cx.font='800 26px -apple-system,sans-serif';cx.strokeText(g.cmb,0,0);cx.fillStyle=big;cx.fillText(g.cmb,0,0);cx.font='600 11px -apple-system,sans-serif';cx.lineWidth=3;cx.strokeText('連殺',0,16);cx.fillStyle='#c7c7cc';cx.fillText('連殺',0,16);cx.fillStyle='rgba(255,255,255,.16)';cx.fillRect(-20,22,40,2);cx.fillStyle=big;cx.fillRect(-20,22,20*left,2);cx.restore()}
 if(g.cmM>0&&!g.ttl){g.cmM-=rdt;const k=1.4-g.cmM,a=Math.min(1,g.cmM*2.5),z=k<.16?2-k/.16:1;cx.save();cx.globalAlpha=a;cx.translate(w/2,h*.36);cx.scale(z,z);cx.font='800 30px -apple-system,sans-serif';cx.lineWidth=6;cx.strokeStyle='rgba(40,16,0,.75)';cx.strokeText(g.cmN+' 連殺',0,0);cx.fillStyle='#ffd60a';cx.fillText(g.cmN+' 連殺',0,0);cx.restore()}
 const T=g.ttl;if(T){T.t+=rdt;if(T.t>T.l){g.ttl=null;return}const k=T.t/T.l,o=clamp(T.t/.18,0,1),a=k>.8?(1-k)/.2:1,y=h*.4;cx.save();cx.globalAlpha=a;const H=74*o,b=cx.createLinearGradient(0,0,w,0);b.addColorStop(0,'rgba(0,0,0,0)');b.addColorStop(.5,'rgba(0,0,0,.72)');b.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=b;cx.fillRect(0,y-H/2,w,H);
  const l=cx.createLinearGradient(0,0,w,0);l.addColorStop(0,T.c+'00');l.addColorStop(.5,T.c);l.addColorStop(1,T.c+'00');cx.fillStyle=l;cx.fillRect(w/2*(1-o),y-H/2,w*o,1.5);cx.fillRect(w/2*(1-o),y+H/2,w*o,1.5);
  cx.globalAlpha=a*o;const dx=(1-o)*50;cx.font='800 26px -apple-system,sans-serif';cx.fillStyle=T.c;cx.fillText(T.s,w/2+dx,y+4);cx.font='500 13px -apple-system,sans-serif';cx.fillStyle='#d8d8de';cx.fillText(T.sub,w/2-dx,y+25);cx.restore()}}

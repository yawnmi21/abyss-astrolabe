'use strict';
import './state.js';
import { ML, bestL, chase, deckPool, decks, fav, hlv, hown, imp, impCap, lit, opt, save, spdMax, traitN, unl } from './save.js';
import { SEC } from './sectors.js';
import { BMV, WEAK, actOf, bossAct, bossHp, dodge, firstMv, hard, movesOf, stagger, stepTl } from './boss.js';
import { EVO, evoReady, evoWant, skn } from './evo.js';
import { ABU, AFX, BAN, FREE_RR, GEM_LV, HE, MODS, NOCAST, PACT, PERM, PLACED, REF_MAX, RR_COST, SELL, SK, SKK, SLOT_LV, SU, SUK, TOWER, clash, deckLv, fits, holeOk } from './skills.js';
import { MAPN, MAPS, MARK, TIERS, TMAX, abBest, cellOpen, claim, mapDone, mc, tierName, topTier } from './maps.js';
import { storyAdd } from './story.js';
import { recordRun } from './feats.js';
import { sfx } from './sfx.js';
import { EL, ST, XN, flv, num, plus } from './text.js';
import { impOk, talPts } from './talent.js';
import { FIMP, dimp } from './domain.js';
import { COPY, RESO, STARF, copies, resoLv, resoN, starOf, topOf } from './reso.js';
import { CL, INTS, N, blocked, clMul, clOf, holes, hst, impMul, mastMul, stVal, lumOf, lumSel, kOf, MUT, optsOf, resPct } from './tree.js';
import { GLYPH, IMPT, LUMB, LUMT, METP, REF_LUM, SECAFF, glyphR } from './talents.js';
import { $, R } from './util.js';

export const hooks={};
// ================= 戰鬥 =================
export const LAYER=60,BOSS_CROWD=0.25;
// 首領在場時時間停住：畫面上的時間、深淵潮、難度都不走；技能與狀態照常用 G.t
export const clock=()=>G.t-(G.bT||0);
// 戰場：固定面積的長方形，長寬比跟著螢幕走，所以不同裝置的難度一樣
export const AREA=540*960;
export function setArena(asp){const g=G;asp=Math.min(2.2,Math.max(0.45,asp||0.5625));const w=Math.sqrt(AREA*asp);if(g.aw&&Math.abs(w-g.aw)<4)return;g.aw=w;g.ah=AREA/w}
const clampE=(g,o,r)=>{const x0=g.ax-g.aw/2+r,x1=g.ax+g.aw/2-r,y0=g.ay-g.ah/2+r,y1=g.ay+g.ah/2-r;if(o.x<x0)o.x=x0;else if(o.x>x1)o.x=x1;if(o.y<y0)o.y=y0;else if(o.y>y1)o.y=y1};
const outA=(g,o,m)=>Math.abs(o.x-g.ax)>g.aw/2+m||Math.abs(o.y-g.ay)>g.ah/2+m;
// 英雄自動走位：躲怪、閃子彈、離牆；近戰流貼近怪群，遠程流拉開距離。座標系永遠以英雄為原點，移動時整個世界反向平移
export function heroMove(dt){
 const g=G,sp=110*(1+((P.mspd||0)+g.slots.reduce((a,s)=>a+(s.ef.mspd||0),0))/100),hx=-g.ax,hy=-g.ay;
 const melee=['ring','orbit'].includes(SK[HE[S.hero].sig].tags[0]),pref=melee?55:165;
 let fx=0,fy=0,nb=null,nd=1e9;
 for(const e of g.E){if(e.hp<=0)continue;const d=Math.hypot(e.x,e.y)||1;if(d>300)continue;
  if(e.ty!=='bomb'&&d<nd){nd=d;nb=e}
  const R0=pref+e.r+(e.ty==='bomb'?70:0)+(e.k===2&&!melee?60:0);if(d<R0){const w=(R0-d)/R0*(e.ty==='bomb'?2.5:e.k===2?2:1);fx-=e.x/d*w;fy-=e.y/d*w}}
 for(const b of g.Bo){const d=Math.hypot(b.x,b.y)||1;if(d>110||b.vx*-b.x+b.vy*-b.y<=0)continue;const vl=Math.hypot(b.vx,b.vy)||1,px=-b.vy/vl,py=b.vx/vl,s=px*-b.x+py*-b.y>=0?1:-1,w=(110-d)/110*3;fx+=px*s*w;fy+=py*s*w}
 for(const z of g.Hz){const d=Math.hypot(z.x,z.y)||1,R0=z.r+40;if(d<R0){fx-=z.x/d*(R0-d)/R0*2.5;fy-=z.y/d*(R0-d)/R0*2.5}}
 for(const z of g.Tl){const q=dodge(z);if(q){fx+=q[0];fy+=q[1]}}
 if(melee&&nb&&nd>pref+50){fx+=nb.x/nd*0.7;fy+=nb.y/nd*0.7}
 const M=120,W=g.aw/2,H=g.ah/2;
 if(hx<-W+M)fx+=(-W+M-hx)/M*2;if(hx>W-M)fx-=(hx-W+M)/M*2;if(hy<-H+M)fy+=(-H+M-hy)/M*2;if(hy>H-M)fy-=(hy-H+M)/M*2;
 fx-=hx/W*0.35;fy-=hy/H*0.35;
 // 玩家按住拖曳時照玩家的方向走，放開就回到自動
 if(g.mvd)[fx,fy]=g.mvd;
 const m=Math.hypot(fx,fy),k=Math.min(1,dt*7),tx=m>0.08?fx/m*sp*Math.min(1,m):0,ty=m>0.08?fy/m*sp*Math.min(1,m):0;
 g.vx+=(tx-g.vx)*k;g.vy+=(ty-g.vy)*k;
 // 沉錨留下的泥沙：走得慢
 const mud=g.Hz.some(z=>z.mud&&z.x*z.x+z.y*z.y<z.r*z.r)?0.6:1;
 let mx=g.vx*dt*mud,my=g.vy*dt*mud;
 // 燈顎的誘餌燈：把英雄往燈那邊拉
 for(const z of g.Tl)if(z.lu){const d=Math.hypot(z.x,z.y);if(d>8&&d<240){mx+=z.x/d*90*dt;my+=z.y/d*90*dt}}
  // 塌縮往首領身上拉；噴潮起手後把英雄推開
  else if(z.pull){const d=Math.hypot(z.x,z.y);if(d>8&&d<320){mx+=z.x/d*60*dt;my+=z.y/d*60*dt}}
 for(const e of g.E)if(e.psh&&e.cur===12&&e.hp>0){const d=Math.hypot(e.x,e.y)||1;if(d<300){mx-=e.x/d*110*dt;my-=e.y/d*110*dt}}
 const nx=Math.max(-W+16,Math.min(W-16,hx+mx)),ny=Math.max(-H+16,Math.min(H-16,hy+my));mx=nx-hx;my=ny-hy;
 g.mvg=Math.hypot(mx,my)>dt*40;
 if(!mx&&!my)return;
 shiftW(mx,my);
}
// 英雄永遠在原點：英雄移動 = 整個世界反向位移
function shiftW(mx,my){const g=G;
 g.ax-=mx;g.ay-=my;
 for(const a of[g.E,g.Pj,g.Bo,g.Del,g.Gr,g.Pt,g.Mn,g.Dn,g.Hz,g.Tl,g.Tt,g.Sp,g.Sh,g.So,g.Sc])for(const o of a){o.x-=mx;o.y-=my}
 for(const f of g.Fx){if(f.pts)for(const p of f.pts){p[0]-=mx;p[1]-=my}else{f.x-=mx;f.y-=my}}
}
G=null,P={},LAST=null;
export const XKEYS=Object.keys(XN);
export function calcP(){
 P={};for(const k in ST)P[k]=0;for(const k of XKEYS)P[k]=1;
 const addSt=(st,f=1)=>{for(const[k,v]of st){const m=typeof f==='function'?f(k,v):f;const x=stVal(k,v,m);if(k.startsWith('x_'))P[k]*=x;else P[k]+=x}};
 const al=G.alloc,h=S.hero,mul=holes(al,h),gs=S.gsock[h]||{},im=imp(h),rk=S.rsock[h]||{};
 // 輔星孔：插著的輔助這局套用到所有相符的主技能；精煉滿的輔助另外給 5 點星輝
 G.rs=[];const rsLum=new Set();for(const id of al){const n=N[id];if(n.t!=='res')continue;const u=rk[id];if(!u||!unl(u)||!holeOk(n.s,u))continue;G.rs.push(u);if((S.refine[u]||0)>=REF_MAX){rsLum.add(id);P['lum'+SECAFF[n.s]]+=REF_LUM}}
 // 星核孔裡插著的星核
 const gl=[];for(const id of al){const n=N[id];if(n.t!=='glyph')continue;const gid=gs[id],lv=S.glyphs[gid];if(gid&&lv)gl.push([n,GLYPH[gid],lv])}
 for(const id of al){const n=N[id],st=im[id]||0,it=IMPT[n.t],hm=mul.get(id)||1;
  if(n.t==='mu'){const u=(S.msock[h]||{})[id];if(u&&unl(u))P['mu_'+u]=1;continue}
  if(n.hk==='w'){P.awk=1;continue}
  if(n.hk){addSt(hst(n,h)[1],n.hk==='f'?1:dimp(st));if(n.hk==='f'){const v=FIMP**st;P.x_dmg*=v;P.x_hp*=v;P.layer_more+=4}continue}
  addSt(it==='k'?kOf(n,h)[1]:n.t==='small'?optsOf(n,h)[0][1]:n.st,impMul(n,st,hm));if(it==='n'&&st>=3&&n.sm)addSt([n.sm]);
  if(n.t==='prism'&&al.has(n.cp))addSt(N[n.cp].st,1+st);
  if(n.opts&&n.t!=='small'){const os=optsOf(n,h),of=mastMul(n,st);
   os.forEach((o,oi)=>{o=o[1];addSt(o.filter(([k])=>k!=='meteor'),of);const mt=o.find(([k])=>k==='meteor');
    if(mt)for(let j=0;j<mt[1];j++){const key=id+':'+oi+':'+j;if(!G.met[key])G.met[key]=METP[Math.floor(R()*METP.length)];addSt(G.met[key])}})}}
 for(const c of CL){const f=clOf(c,al);if(!f)continue;addSt(c.st,k=>k.startsWith('tlv_')||k.startsWith('tsk_')?Math.floor(f):clMul(k)*f);if(f===1)P['lum'+c.af]+=c.av}
 // 星輝階
 lumOf(al,h).forEach((v,i)=>LUMT.forEach((t,j)=>{if(v>=t)addSt(LUMB[i][j])}));
 for(const[n,g,lv]of gl){if(g.hole)continue;const r=glyphR(lv);let cnt=0;
  for(const[o,d]of n.near){if(d>r||!al.has(o))continue;const m=N[o],lc=m.t==='small'?lumSel(m,h):m.t==='star'||m.t==='root'||m.t==='worm'?SECAFF[m.s]:-9;if(lc>=0&&(g.c<0||lc===g.c))cnt++;if(rsLum.has(o)&&(g.c<0||SECAFF[m.s]===g.c))cnt+=REF_LUM}
  if(g.base)addSt([[g.base[0],g.base[1]+g.base[2]*(lv-1)]]);if(g.per)addSt([[g.per[0],g.per[1]*cnt]]);if(g.thr&&cnt>=g.thr[0])addSt(g.thr[1])}
 P.minion+=G.mg||0;
 // 標籤共鳴：rx 是 5 顆時的傷害倍率
 G.rx={};const rn=resoN(G.slots);rn.forEach((n,i)=>{const r=RESO[i],l=resoLv(n);for(let j=0;j<l;j++)addSt(r.st[j]);if(l>=2&&!r.st[1].length)for(const t of r.tags)G.rx[t]=1.2});
 // 星輝的基礎效果
 P.dmg+=P.lum0;P.aspd+=P.lum1*0.6;P.area+=P.lum2*0.8;P['hp%']+=P.lum3;
 // 光譜歷練：這位英雄每通關一級光譜（任何地圖），傷害與生命 ×1.05
 const tt=Math.max(0,topTier(S.hero));P.x_dmg*=Math.pow(1.05,ML('dmg')+tt);P.x_hp*=Math.pow(1.05,ML('hp')+tt);P.xp+=ML('xp')*10;P.shard+=ML('shard')*10;P.bossdrop+=ML('drop')*5;
 if(h==='lamp'){const i=topOf(rn),k=rn.filter(resoLv).length;if(rn[i])for(const t of RESO[i].tags)P['dmg_'+t]+=P.lamp_spot;P['hp%']+=P.lamp_hp*lampN();P.aspd+=P.lamp_kind*k;if(P.f_each)P.x_dmg*=1.08**k;if(P.f_only)P.x_dmg*=1+0.06*rn[i]}
 if(h==='twin'){if(G.sunOn){P.proj+=P.sun_proj;P.crit+=P.sun_crit}if(G.moonOn)P.chill+=P.moon_chill}
}
// 標籤星座的加成：技能每個標籤各算一次
const tagB=(sl,pre)=>SK[sl.id].tags.reduce((a,t)=>a+(P[pre+t]||0),0);
// 不設上限：五個星門加標籤星座最多 10 個左右，設了上限後面點的就沒作用
export const sockets=sl=>Math.max(1,2+P.socket+(sl?tagB(sl,'tsk_'):0)-(G&&G.p_sock?1:0));
// 第二批輔助：vs_* 是對有某狀態的敵人更多傷害；igm／psm／bdm 是持續傷害倍率
const VSK=['vs_ch','vs_ig','vs_sh','vs_ps','vs_frz','vs_cu','vs_bd','vs_any','vs_full','igm','psm','bdm','prng','lowm','stl','cfx'];
const MULK=new Set(['more','cd','near','far','exec','boss','mv',...VSK]),INTK=new Set(['proj','pierce','chain','orb','minion','lv']);
// 開關類輔助：升星放大它附帶的數值，插著或在輔星孔都不會低於原本；數字是說明文字裡的原值
const GROW={still:30,stack:1,fork:50,pulse:50,cull:10,sanct:.1,cheat:50,lone:2,add:15,ret:0,home:0,doom:0,dcast:0},GCAP={still:2,cull:2,cheat:2};
const supMul=id=>(1+(G?P.supamp:0)/100)*(1+((G?P:{})['sx_'+id]||0)/100);
// 一顆輔助某個效果的實際變化量。f：插在技能上是 1，輔星孔是 60% 起；負面效果不吃增幅，精通可以減半
function supAmt(id,k,f,star){if(k in GROW)return Math.min(GCAP[k]||9,Math.max(1,supMul(id)*star*f));
 const mk=MULK.has(k);let d=mk?SU[id].m[k]-1:SU[id].m[k];const bad=k==='cd'||k==='hpPen'||k==='hpc'||k==='vuln'?d>0:d<0;
 d*=(bad?((G?P:{})['np_'+id]>0?0.5:1):supMul(id)*star)*f;return INTK.has(k)?Math.round(d):d}
// 次數有小數時，小數的部分是多放一次的機率
const times=n=>Math.floor(n)+(n%1&&R()<n%1?1:0);
const timesTxt=(n,o,again)=>{const w=Math.floor(n+1e-9),p=num((n-w)*100);return[w>o||!p&&w!==o?`${again}施放${'一兩三四五'[w-1]}次${plus(w,o)}`:w===o?`${again}施放${'一兩三四五'[w-1]}次`:'',p&&`${p}% 機率多放一次`].filter(Boolean).join('・')};
// 輔助說明換成實際數值，後面附（原本＋升級）；只有開關、沒有數值的鍵不動
const ONK=new Set(['pull','spiral','igsp','shsp','pssp','frsh','tboss','all','psz']);
export function supTxt(id,star=1,f=1){
 const u=SU[id],rep=[],find=(re,g)=>{for(const m of u.d.matchAll(re))if(!rep.some(r=>r[0]===m.index)){rep.push([m.index,m[0].length,g(m)]);return 1}},esc=x=>String(x).replace('.','\\.');
 const pf=(n,o)=>f<1?'':plus(n,o);
 for(const k in u.m){if(ONK.has(k)||k==='cvt')continue;
  if(k==='addel'){const v=supAmt(id,'add',f,STARF[star]);if(v>1){find(/×1\.15/g,()=>`×${num(1+.15*v)}${pf(num(1+.15*v),1.15)}`);find(/15%/g,()=>`${num(15*v)}%${pf(num(15*v),15)}`)}continue}
  const b=u.m[k],d=k==='ttime'?b/(f*supMul(id)*STARF[star]):supAmt(id,k,f,STARF[star]);let o=b,n=d,x=0;
  if(k==='cast'){find(/施放兩次/g,()=>timesTxt(1+d,2,''));continue}
  if(k==='dcast'){find(/再施放一次/g,()=>timesTxt(d,1,'再'));continue}
  if(GROW[k]===0){const v=num(d);if(v!==1)find(/去回都命中|自動追蹤敵人|必定爆炸/g,m=>m[0]+{ret:`・折返傷害 ×${v}${pf(v,1)}`,home:`・傷害 ×${num((1+d)/2)}${pf(num((1+d)/2),1)}`,doom:`・爆炸傷害 ×${v}${pf(v,1)}`}[k]);continue}
  if(k==='hcast'){const v=num(1/d);if(v!==1)find(/再施放一次/g,m=>`${m[0]}・最短間隔 ${v} 秒${plus(v,1)}`);continue}
  if(k==='prng'){o=(b-1)*100;n=d*100}else if(k==='linger'){o=30;n=30*d}else if(k==='lone'){o=2;n=1+d;x=1}else if(k in GROW){o=GROW[k];n=o*d}else if(k==='lmore'){o=1+b/100;n=1+d/100;x=1}else if(MULK.has(k)){n=1+d;x=1}
  o=num(Math.abs(o));n=num(Math.abs(n));if(o===n)continue;
  const p=pf(n,o),g=m=>m[1]+n+(m[2]||'')+p;
  if(x)find(new RegExp(`(×)${esc(o)}(?![\\d.])`,'g'),g);
  else if(k==='ttime')find(new RegExp(`(每 )${esc(o)}( 秒)`,'g'),g);
  // 先找有正負號的，「生命低於 50%」這種條件才不會被換掉
  else find(new RegExp(`([+−])${esc(o)}(?![\\d.])(%| 秒)?`,'g'),g)||find(new RegExp(`(?<![\\d.])()${esc(o)}(%)`,'g'),g)}
 return rep.sort((a,b)=>b[0]-a[0]).reduce((s,[i,l,t])=>s.slice(0,i)+t+s.slice(i+l),u.d).replaceAll('） ','）')}
// ex：鏡像分身自己的輔助，直接套在複製出來的技能上
export function eff(sl,ex){
 const sk=SK[sl.id];const e={more:1,spd:0,area:0,proj:0,pierce:0,chain:0,orb:0,minion:0,cd:1,ign:0,chill:0,shock:0,crit:0,critm:0,leech:0,explode:0,cast:1,near:1,far:1,exec:1,boss:1,hpPen:0,lmore:0,mv:1,sl};for(const k of VSK)e[k]=1;
 if(P.ks_blades&&sk.tags.includes('ring')){e.cast+=1;e.cd*=1.6}
 if(P.ksa0&&sk.tags.includes('ring')){e.cast+=2;e.area-=40;e.more*=0.75}
 const app=(id,f,star=1,any)=>{const u=SU[id];if(!any&&u.tags&&!u.tags.some(t=>sk.tags.includes(t)))return;
  for(const k in u.m){
   if(k==='cvt'){const v=u.m[k];if(!e.cvt||(P['dmg_'+v]||0)>(P['dmg_'+e.cvt]||0))e.cvt=v;continue} // 多顆轉換：用加成最高的屬性
   if(k==='addel'){e.addel=[...(e.addel||[]),[u.m[k],supAmt(id,'add',f,star)]];continue}
   if(k==='ttime'){e.ttime=1/((e.ttime?1/e.ttime:0)+f*supMul(id)*star/u.m[k]);continue} // 多顆定時：次數相加，不是秒數相加
   const d=supAmt(id,k,f,star);
   if(k==='home')e.more*=(1+d)/2; // 怪本來就貼得近，加追蹤範圍沒有感覺，升星改加傷害
   if(MULK.has(k))e[k]*=1+d;else e[k]=(e[k]||0)+d}};
 for(const id of sl.sup)app(id,1,STARF[starOf(sl,id)]);
 if(P.re_fork&&sk.tags.includes('proj'))e.fork=Math.max(e.fork||0,1);if(P.re_wave&&(sk.tags.includes('area')||sk.tags.includes('ring')))e.pulse=Math.max(e.pulse||0,1);
 const F=resPct()/100;for(const id of G.rs||[])if(!sl.sup.includes(id))app(id,F);
 if(e.lone&&sl.sup.length===1)e.more*=1+e.lone;
 if(ex){const l0=e.lv||0;for(const id of ex.sup)app(id,1,STARF[starOf(ex,id)],1);e.more*=1.1**((e.lv||0)-l0);if(ex.sup.length===1&&ex.sup[0]==='lone')e.more*=1+supAmt('lone','lone',1,STARF[starOf(ex,'lone')]);e.more*=SK.mirror.base;e.sl=ex;e.bi=sl.id}
 if(P.ksf_proj&&sk.tags[0]==='proj'){e.proj+=3;e.all=1}
 return e;
}
// 血誓每一格都在消退，滿層時也只有 99.95；看層數一律無條件進位
export const vowN=()=>Math.ceil(G.bst||0);
// 血誓者「誓軀」：每 10 層血誓加一次最大生命
const vowHp=()=>P.vow_hp/100*(G.vk||0);
// 擊殺回復每秒的上限：2% 最大生命，血誓者的回復加成會一起放寬
const kcap=()=>G.mhp*0.02*(1+P.blood_heal/0.3)*lowL();
const lowL=()=>P.low_leech&&G.hp<G.mhp*0.5?1+P.low_leech/100:1;
// 回血；「凝血」把溢出的變成護盾
export function heal(v){const g=G,o=g.hp+v-g.mhp;if(o>0&&P.over_sh)g.sh=Math.min(g.mhp*P.over_sh/100,(g.sh||0)+o);g.hp=Math.min(g.mhp,g.hp+v)}
// ---- 餘燼祭司 ----
// 特質開放到第幾個（開局時記下來）；tr(1) 是第 2 個
export const tr=i=>G.tr>i;
export const embCap=()=>tr(1)?10+P.emb_cap:5;
function gainEmb(n){const g=G;if(g.burn||P.f_ever)return;if(!tr(1)){g.emb=Math.min(embCap(),g.emb+n);return}g.emb+=n;if(g.emb<embCap())return;
 g.emb=0;g.bex=0;g.burn=(8+P.burn_dur+P.emb_cap)*(P.f_ash?0.75:1);g.nBurn=(g.nBurn||0)+1;toast('焚身','#ff9f0a');
 if(P.burn_blast)g.blast=[SK.orb.base*P.burn_blast,'#ff9f0a']}
// 傳火：餘燼化成的火球；焚身期間維持滿的
const embOrb=()=>P.f_pass&&S.hero==='ash'?(G.burn&&!P.f_ever?embCap():G.emb):0;
// ---- 日蝕雙生 ----
export const phLen=()=>Math.max(3,10-P.ph_len);
// 日相、月相哪個生效；改變時重算數值
function phase(dt){const g=G;g.pt=(g.pt||0)+dt;
 if(g.pt>=phLen()){g.pt=0;g.pn2=(g.pn2||0)+1;g.sk=0;
  if(P.ph_cd)for(const s of g.slots)if(s.cd>0)s.cd-=P.ph_cd;
  if(P.moon_store&&g.mst>0){g.blast=[SK.shot.base*P.moon_store*Math.min(1,g.mst/(g.mhp*0.5)),'#9fe8ff'];g.mst=0}}
 const odd=(g.pn2||0)%2,both=P.twin_both||P.ph_both&&g.pn2&&g.pt<P.ph_both,sun=!tr(1)?0:P.f_sun?1:P.f_moon?0:both||!odd?1:0,moon=P.f_moon?1:P.f_sun?0:both||odd?1:0;
 if(sun!==g.sunOn||moon!==g.moonOn){g.sunOn=sun;g.moonOn=moon;recalc()}}
// ---- 沉眠者 ----
export const MARE=40,LORD=30,MAREB=1.5;
export const mareCap=()=>P.f_many?MARE:6+P.mare_cap;
// 場上的夢魘數；「夢主」的巨獸每吃 3 隻算 1 隻
export const mareN=()=>P.f_lord?Math.min(mareCap(),Math.ceil((G.lord||0)/3)):G.Mn.reduce((n,m)=>n+(m.k==='mare'),0);
// 沉睡：醒來後 2 秒（首領 15 秒）內不會再睡，不然一直睡就沒有危險了
function doze(e,t){e.slp=G.t+t;e.slI=e.slp+(e.k===2?15:2)}
const canDoze=e=>(e.k!==2||P.f_slp)&&!(e.slI>G.t);
// 沉睡的敵人死掉變成夢魘；滿了就替最快消失的那隻續時間
function mare(e){const g=G;g.nMare=(g.nMare||0)+1;const l=12+P.mare_dur,sl=g.slots.find(s=>s.id===HE.sleep.sig)||g.slots[0],ms=g.Mn.filter(m=>m.k==='mare');
 if(P.slp_sp){let n=0;around(e.x,e.y,120,o=>{if(n<P.slp_sp&&o!==e&&canDoze(o)){doze(o,2+P.slp_dur);n++}})}
 if(P.mare_heal&&g.khb<kcap()){const v=Math.min(g.mhp*P.mare_heal/100,kcap()-g.khb);g.khb+=v;heal(v)}
 if(P.f_lord){g.lord=Math.min(LORD,(g.lord||0)+1);if(ms.length)return}
 if(!P.f_lord&&ms.length>=mareCap())return void(ms.reduce((a,b)=>b.l<a.l?b:a).l=l);
 g.Mn.push({k:'mare',sl,l:P.f_lord?Infinity:l,x:e.x,y:e.y,cd:0,tg:null})}
// ---- 深淵行者 ----
// 刻痕：每到一層 1 枚（從出發的那層算起）
export const markCap=()=>10+P.wk_cap,marks=()=>!tr(1)?0:P.f_full?markCap():Math.min(markCap(),G.L-(G.dl||0)+P.wk_st);
// 耳語：跟詛咒技能共用狀態，取比較強的那個
function whisper(e){const live=e.cuT>G.t;e.cuE=Math.max(live?e.cuE||1.3:0,1+(0.3+P.wsp_dmg/100)*(1+P.curse_eff/100));e.cuT=Math.max(e.cuT||0,G.t+(4+P.wsp_dur)*(1+P.dur/100))}
export const Lc=()=>G.L-1-(G.dl||0);
export function recalc(){
 calcP();
 G.tg={};let pen=0;G.sdr=G.sreg=G.vul=0;G.chp=1;G.slots.forEach(sl=>{sl.ef=eff(sl);if(TRIG[sl.id])G.tg[TRIG[sl.id]]=1;pen+=sl.ef.hpPen;G.sdr+=sl.ef.sdr||0;G.sreg+=sl.ef.sreg||0;G.vul+=sl.ef.vuln||0;if(sl.ef.cheat){P.cheat_death=1;G.chp=Math.max(G.chp||1,sl.ef.cheat)}sl.lvm=Math.pow(1.1,sl.lv-1+(sl.ef.lv||0)+P.sklv+tagB(sl,'tlv_')+sl.sup.reduce((a,u)=>a+(S.refine[u]||0),0))});
 G.mono=new Set(G.slots.map(o=>o.ef.cvt||SK[o.id].tags[1])).size===1;
 G.eln=new Set(G.slots.map(o=>o.ef.cvt||SK[o.id].tags[1])).size;G.aur=G.slots.some(o=>SK[o.id].tags[0]==='aura');
 const old=G.mhp||1;G.mhp=Math.max(10,(100+P.hp+G.lv*5)*Math.max(0.1,1+P['hp%']/100)*P.x_hp*(P.f_low?0.7:1)*(P.f_full?0.8:1)*(1+P.wk_hp*marks()/100)*(1+vowHp())*Math.pow(1+P.layer_hp/100,Lc())*(1-Math.min(60,pen)/100)*(G.alt||1));
 G.hp=G.hp?G.hp*G.mhp/old:G.mhp;
 syncMinions();
}
// 提燈人「燈火」的顆數
export const LAMP=15,lampN=()=>Math.min(LAMP,G.gem);
// 專精：新拿的主技能 +2 級；提燈人看目前顆數最多的共鳴，本命一定有
function affTags(){if(S.hero!=='lamp')return HE[S.hero].aff;const n=resoN(G.slots),i=topOf(n);return n[i]?RESO[i].tags:SK.homing.tags}
export function newSlot(id){const af=affTags();const lv=Math.max(1,Math.floor(G.lv/5))+(SK[id].tags.some(t=>af.includes(t))?2:0);return{id,lv:Math.min(30,lv),sup:[],cd:0.5,cdm:1,ef:null,lvm:1}}
export function openSlot(k){
 if(!G.silent)toast(`技能槽 ${k} 開啟`,'#5ac8fa');
 for(const L of S.load){if(L.slot===k&&L.id&&(S.seal[L.id]||0)>0&&!G.slots.some(s=>s.id===L.id)){S.seal[L.id]--;G.slots.push(newSlot(L.id));toast(`刻印 → ${SK[L.id].nm}`,'#ff9f0a');save();break}}
}
// m=0 是歸墟之下；mk 是從哪個標記繼續（0 = 從第 1 層開始）
export function startRun(m,t,mk){
 const h=HE[S.hero];m=m??1;t=t||0;const mp=MAPS[m],K=!mp&&mk&&(S.mk[S.hero]||{})[mk],D=mp?mp.L0:K?mk+1:1;
 G={ds:{},di:{},ev:[],bks:{},m,T:t,tr:traitN(S.hero),Lend:mp?mp.L0+mp.n-1:0,bossN:0,Hz:[],Tl:[],win:0,t:0,lt:0,bossUp:0,d0:D-1,dl:mp?D-1:0,d:mp?0:D-1,L:D,lv:1,xp:0,kills:0,alloc:new Set([0,...lit(S.hero)]),E:[],Pj:[],Bo:[],Fx:[],Pt:[],Del:[],Gr:[],Mn:[],Tt:[],kq:[],tg:{},cc:0,vg:0,slots:[],slotN:1,bst:0,eliteT:20,spawnAcc:0,shards:0,bossKill:0,newUnl:[],emb:0,ekill:0,burn:0,sur:0,hm:1,dead:false,expQ:[],mhp:0,hp:0,gmat:0,mods:[],mv:{spd:0,rng:0,elite:0,hp:0,dmg:0,bomb:0,cnt:0},lvAt:{},thr:0,cz:{contact:0,ranged:0,bomb:0,boss:0,fire:0},cheated:false,surge:false,silent:false,met:{},dice:R()*1.5,hc:0,htT:0,dtg:Math.floor(R()*60),dust:0,rw:1,shB:1,offer:null,trans:0,aw:0,ah:0,ax:0,ay:0,vx:0,vy:0,Dn:[],Sp:[],Sh:[],So:[],Sc:[],shake:0};setArena(hooks.aspect?hooks.aspect():0);
 G.rw=1+0.2*t;G.oic=impCap(S.hero);G.otp=talPts(S.hero);
 G.dkp=deckPool(S.hero);G.dki=G.dkp?S.dk[S.hero]:-1;G.ban=new Set();G.sko=null;G.oq=[];G.rr=0;G.xs=0;
 G.gem=0;G.pn=0;if(!m)for(const i of G.pact=K?K.pact:[...S.pact||[]]){const c=PACT[i];if(!c)continue;G.pn++;if(c[1]in G.mv)G.mv[c[1]]+=c[2];else G['p_'+c[1]]=1;G.rw+=0.25;G.shB=(G.shB||0)+0.25}
 G.slots.push(newSlot(h.sig));
 recalc();
 if(K)useMark(K);G.mk0=K?mk:0;G.rnW=1;S.run=null;
 G.lvAt[D]=G.lv;
 recalc();G.hp=G.mhp;S.runs++;S.pick[S.hero]=m?{m,t}:{m:6,t:0};save();
 $('ov').style.display='none';$('v-run').classList.remove('ovon');
 toast(mp?(t?`${mp.nm} · ${tierName(t)}`:mp.nm):`歸墟之下 · 第 ${D} 層`,mp?TIERS[t].c:'#bf5af2');
 if(G.oq.length)nextOffer();
}
export function addMod(i,f){const m=MODS[i!=null?i:Math.floor(R()*MODS.length)];f=f||1;const t=f>1?`${m[0]}（×${f}）`:m[0];G.mods.push(t);G.mv[m[1]]+=m[2]*f;return t}
// 歸墟之下的地貌：每層換一個
export const BIOME=[['歸墟外環','#0a0614'],['沉星之海','#060a18'],['碎光迴廊','#120a10'],['無聲冰原','#071016'],['逆流裂谷','#100c06'],['骨潮','#0e0a0a'],['星骸墳場','#0a0810'],['歸墟之眼','#030106']];
export const biome=L=>BIOME[Math.max(0,L-1)%BIOME.length];
// 目前場地的名稱與背景色：地圖模式用地圖，無盡模式每層換地貌
export const zone=()=>G&&G.m?[MAPS[G.m].nm,MAPS[G.m].bg]:biome(G?G.L:1);
// 第三個選項每次換層輪替：聽潮、熄燈（沒有詞綴，本局星塵 −15%）、添油（詞綴 ×2，全部主技能 +1 級）
export const ALT3=[['聽潮',m=>m,'遇見一場奇遇'],['熄燈',()=>'沒有詞綴','本局星塵 −15%'],['添油',m=>m+' ×2','全部主技能 +1 級']];
// 換層時三選一：守燈（詞綴 ×1，星屑 +5）、逐暗（詞綴 ×2，本局星塵 +30%、碎片 +20%）、聽潮（詞綴 ×1，遇見一場奇遇）；選之前戰鬥暫停
export function offerMod(){G.offer={i:Math.floor(R()*MODS.length),a:Math.floor(R()*3)};if(handsOff())pickMod(false);else drawOffer()}
// 不用手選：模擬測試，或已通關的關卡開了自動選擇
export const autoOK=()=>!!G&&(G.m?mc(S.hero)[G.m]>=G.T:G.L<abBest(S.hero));
export const handsOff=()=>G.silent||!hooks.drawSk||S.autoP&&autoOK();
// 有選項要選時暫停
export const waiting=()=>!!G&&!!(G.sko||G.offer||G.enc||G.pz);
export function pickMod(k){const o=G.offer;if(!o)return;k=+k;G.offer=null;if(k===2&&o.a===1){G.rw=Math.max(0.4,G.rw-0.15);tick('熄燈','#5ac8fa');recalc();drawOffer();return}
 const t=addMod(o.i,k===1||k===2&&o.a===2?2:1);if(k===2&&o.a===2)for(const s of G.slots)s.lv=Math.min(40,s.lv+1);if(k===1){G.rw+=0.3;G.shB+=0.2}else if(!k)G.xs+=5;tick(`詞綴 ${t}`,k===1?'#ff9f0a':'#ff6482');recalc();if(k===2&&!o.a)meet();drawOffer()}
// ---- 奇遇 ----
export const ENC={
 ship:['沉船商人','用星屑買寶石'],
 altar:['無名祭壇','一顆輔助升一星・最大生命 −15%'],
 box:['封燈之匣','打倒 4 隻精英：選一顆稀有寶石'],
};
export const PRICE={c:8,r:16,l:32};
// 可以升星的輔助 [技能槽, 輔助]
export const starable=()=>G.slots.flatMap(s=>s.sup.filter(u=>copies(s,u)<COPY).map(u=>[s,u]));
export function meet(k){const l=Object.keys(ENC).filter(x=>x!=='altar'||starable().length);k=k||l[Math.floor(R()*l.length)];const o=k==='ship'?makeCards(k):null;G.enc={k:o&&!o.length?'box':k,o};if(hooks.drawSk)hooks.drawSk()}
export function leaveEnc(){G.enc=null;nextOffer()}
export function buyGem(i){const e=G.enc,c=e&&e.o&&e.o[i];if(!c)return false;const p=PRICE[(SK[c.id]||SU[c.id]).r];if(G.xs<p)return false;G.xs-=p;e.o.splice(i,1);takeCard(c);
 // 買了之後，插不下的就下架
 e.o=e.o.filter(x=>x.k==='su'?supTo(x.id):skOk(x.id));if(!e.o.length)leaveEnc();else if(hooks.drawSk)hooks.drawSk();return true}
export function bleed(j){const t=G.enc&&G.enc.k==='altar'&&starable()[j];if(!t)return false;const[s,u]=t,a=starOf(s,u);while(starOf(s,u)===a)addCopy(s,u);G.alt=(G.alt||1)*0.85;recalc();tick(`${SU[u].nm} ${'★'.repeat(starOf(s,u))}`,'#ffd60a');leaveEnc();return true}
export function openBox(){if(!G.enc||G.enc.k!=='box')return false;G.box=4;for(let j=0;j<4;j++)spawn('elite').bx=1;leaveEnc();return true}
export function drawOffer(){const el=$('offer');const o=G&&G.offer;if(!o||G.silent||G.sko||G.enc){el.style.display='none';return}const m=MODS[o.i],x=ALT3[o.a||0];
 el.style.display='block';el.innerHTML=`<div class="oh"><b>深淵詞綴</b></div><div class="oc"><button data-k="0"><b>守燈</b>${flv('守燈')}${m[0]}<small>星屑 +5</small></button><button data-k="1" class="rk"><b>逐暗</b>${flv('逐暗')}${m[0]} ×2<small>星塵 +30% · 碎片 +20%</small></button><button data-k="2" class="td"><b>${x[0]}</b>${flv(x[0])}${x[1](m[0])}<small>${x[2]}</small></button></div>`;
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>pickMod(b.dataset.k))}
export const TQ=[];
export function toast(s,c,small){if(G&&G.silent)return;TQ.push([s,c,small]);if(TQ.length>4)TQ.splice(0,TQ.length-4)}
toastT=0;
export function tick(s,c){if(G&&G.silent)return;const t=$('tick');const d=document.createElement('div');d.textContent=s;d.style.color=c||'#ccc';t.appendChild(d);while(t.children.length>4)t.firstChild.remove();setTimeout(()=>d.remove(),2300)}

// 第 6 層後成長率放緩，讓有複利成長的配置追得上；之後靠深淵侵蝕收尾
// 光譜每級的怪物生命與傷害倍率
export const TH=1.34,TD=1.155;
export const hpM=d=>Math.pow(1.55,d)*(1+0.25*Math.min(d,4));
// 第 9 層（d=8）以後傷害成長放慢，不然超深淵帶和歸墟之下的傷害漲得比英雄快
export const dmgM=d=>Math.pow(1.4,Math.min(d,8))*Math.pow(1.3,Math.max(0,d-8))*(1+0.2*Math.min(d,4));
// 怪物數量有上限：每秒生成最多趨近 RMAX 隻，少生的部分折成每隻的強度（回傳 [每秒幾隻, 每隻抵幾隻]）
// 血誓每層的傷害加成（%）
export const VOW=1.3;
export const CAP=300,RMAX=24;
export const crowd=(d,T,cnt)=>{const raw=(1.6+1.2*d)*(1+cnt)*Math.pow(1.08,T),n=RMAX*(1-Math.exp(-raw/RMAX));return[n,raw/n]};
// 額外召出來的小怪（分裂、首領召喚）也算在上限內
export const adds=(n,k,x,y)=>{for(let i=0;i<n&&G.E.length<CAP;i++)spawn(k,x==null?x:x+(R()-.5)*40,y==null?y:y+(R()-.5)*40)};
export const xpNeed=L=>Math.floor(12*Math.pow(1.12,L));
export function spawn(kind,x,y){
 const g=G,d=g.d,M=g.mv,T=g.T,mp=MAPS[g.m];
 // 地圖倍率在第一層只有一半（開方），打到最後一層才全額，新地圖的開頭不會直接秒殺 Lv 1 的英雄
 const mk=k=>mp?Math.pow(mp[k],0.5+0.5*Math.min(1,d/(mp.n-1))):1;
 // 從戰場四邊的傳送門進場
 if(x==null){const W=g.aw,H=g.ah,p=R()*(W+H)*2;if(p<W){x=p-W/2;y=-H/2}else if(p<W*2){x=p-W*1.5;y=H/2}else if(p<W*2+H){x=-W/2;y=p-W*2-H/2}else{x=W/2;y=p-W*2-H*1.5}x+=g.ax;y+=g.ay}
 let e={x,y,k:0,ty:'n',r:9,hp:14*hpM(d)*mk('hk')*(1+M.hp)*Math.pow(TH,T),spd:55*(1+M.spd)*Math.pow(1.03,T)*(T>=1?1.15:1),dmg:2.1*dmgM(d)*mk('dk')*(1+M.dmg)*Math.pow(TD,T),xp:1+0.6*d,c:'#d0455e',hc:{},ch:0,sh:0,ig:0,igd:0,fl:0,dr:0,reg:0,fcd:2,age:0};
 if(kind==='elite'){Object.assign(e,{k:1,r:16,hp:e.hp*8,spd:e.spd*0.85,dmg:e.dmg*1.5,xp:e.xp*15});
  if(d>=1||mp&&mp.af2){addAf(e,AFX[Math.floor(R()*4)]);if(mp&&mp.af2){const a=AFX.filter(x=>x!==e.af);e.af2=a[Math.floor(R()*a.length)];addAf(e,e.af2,1)}}}
 else if(kind==='boss')Object.assign(e,{k:2,r:28,hp:e.hp*23*(g.p_boss?2:1),spd:e.spd*0.7,dmg:e.dmg*2.5,xp:e.xp*100,c:'#e040fb'});
 else if(kind==='fast')Object.assign(e,{ty:'fast',r:7,hp:e.hp*0.6,spd:e.spd*1.8,c:'#b45cff'});
 else{const q=R(),pr=((mp&&mp.rng!=null?mp.rng:d>=1?.06:0)+M.rng)*(T>=7?2:1),pb=(mp&&mp.bomb!=null?mp.bomb:d>=2?.04:0)+M.bomb;
  if(q<pr)Object.assign(e,{ty:'rng',c:'#ff2d78',spd:e.spd*0.9,fcd:1+R()*2});
  else if(q<pr+pb)Object.assign(e,{ty:'bomb',r:8,hp:e.hp*0.7,spd:e.spd*2.1,c:'#ff3b30'});
  else if(q<pr+pb+.15)Object.assign(e,{ty:'fast',r:7,hp:e.hp*0.6,spd:e.spd*1.8,c:'#b45cff'});
  else if(q<pr+pb+.25)Object.assign(e,{ty:'tank',r:13,hp:e.hp*3,spd:e.spd*0.67,c:'#c8602e',dmg:e.dmg*1.5,xp:e.xp*2})}
 const q=g.cw||1;if(!e.k){e.w=q;e.hp*=q;e.xp*=q;e.dmg*=Math.sqrt(q)}else if(e.k===1)e.hp*=Math.sqrt(q);
 // 精英每隻一招，深淵帶與歸墟第 10 層起兩招都會；血量跟著難度加，不然還沒出招就倒了
 if(e.k===1){e.mvs=mp?mp.L0>=7:g.L>=10;e.mvs=e.mvs?(R()<0.5?[15,16]:[16,15]):[R()<0.5?15:16];e.bt=1;e.hp*=1+0.12*hard()}
 if(e.k===2){e.hp*=bossHp();e.dmg*=1.4}
 if(!e.k&&T>=6&&R()<0.15)addAf(e,AFX[[0,1,3][Math.floor(R()*3)]]);
 if(T>=9){e.shd=e.mshd=e.hp*0.35}
 e.mhp=e.hp;clampE(g,e,e.r);g.E.push(e);if(e.k&&!g.silent){g.Fx.push({k:'portal',x:e.x,y:e.y,r:e.k===2?90:45,c:e.k===2?'#ff2d55':'#d4a514',t:0,l:0.9,f:1,en:1});if(e.k===2)g.shake=Math.max(g.shake,10)}return e;
}
function addAf(e,a,second){if(!second)e.af=a;if(a==='疾速')e.spd*=1.5;if(a==='護盾')e.dr=0.5;if(a==='再生')e.reg=0.03}
export const GS=48;export const grid=new Map();
export function buildGrid(){grid.clear();for(const e of G.E){if(e.hp<=0)continue;const k=(Math.floor(e.x/GS)+500)*2048+Math.floor(e.y/GS)+500;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}}
export function around(x,y,r,f){const x0=Math.floor((x-r-30)/GS),x1=Math.floor((x+r+30)/GS),y0=Math.floor((y-r-30)/GS),y1=Math.floor((y+r+30)/GS);
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const a=grid.get((gx+500)*2048+gy+500);if(!a)continue;for(const e of a){if(e.hp<=0)continue;const dx=e.x-x,dy=e.y-y,rr=r+e.r;if(dx*dx+dy*dy<=rr*rr)f(e)}}}
export function nearest(x,y,range,skip){let b=null,bd=range*range;for(const e of G.E){if(e.hp<=0||(skip&&skip.has(e)))continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e}}return b}

// 中毒：疊層，最多 10 層，每層每秒造成擊中傷害的 20%
// 狀態擴散：身上的狀態已經帶擴散，就不被沒有擴散的技能蓋掉
const own=(old,live,ef,k)=>live&&old&&old[k]?old:ef;
function psn(e,v,ef){const live=e.psT>G.t;e.psN=Math.min(10+P.ps_cap,(live?e.psN:0)+1);e.psd=Math.max(live?e.psd:0,v*0.2*(1+P.dot/100)*ef.psm);e.psT=G.t+4*(1+P.dur/100);e.psE=own(e.psE,live,ef,'pssp')}
// 天賦的條件傷害，全部加算
function tinc(e,sl,ef,sk,fm,d){
 let v=0;const b=e.k>0;
 if(e.ig>0)v+=P.vs_ig+(e.ch>0?P.meltdmg:0);if(e.psT>G.t)v+=P.vs_ps;if(e.bdT>G.t)v+=P.vs_bd;
 if(b)v+=P.vs_boss+(fm==='minion'?P.mn_boss:0);if(P.fresh&&e.hp>=e.mhp)v+=P.fresh;if(P.cu_dmg)v+=P.cu_dmg*((e.cuT>G.t)+(e.rtT>G.t)+(e.mkT>G.t));if(e.grT>G.t)v+=P.gr_vul;
 if(P.lowdmg)v+=P.lowdmg*(1-Math.max(0,G.hp)/G.mhp);if(P.hitramp){e.hn=e.hn||0;v+=P.hitramp*e.hn;if(e.hn<10)e.hn++}
 if(P.calm3&&G.t-(G.htT||0)>3)v+=P.calm3;v+=P.projdmg*P.proj+P.eltype*(G.eln-1)+P.hp_dmg*Math.min(30,G.mhp/100)+P.arm_dmg*P.armor/5;
 if(P.mn_self)v+=P.mn_self*mnN();if(P.cast_ramp)v+=P.cast_ramp*Math.min(20,Math.floor((sl.nc||0)/10));if(P.bell&&G.bossUp)v+=P.bell*Math.min(30,Math.max(0,G.lt-LAYER));
 if(P.dice_tag&&sl===G.slots[G.dtg%G.slots.length])v+=P.dice_tag;if(P.gamble)v+=R()*(P.gamble+20)-20;
 return v}
const mnN=()=>Math.min(12,G.Mn.length+G.Tt.length);
// 傷害數字：同一隻敵人 0.35 秒內的傷害合成一個數字，畫面上最多 20 個（暴擊、首領可到 32 個）
export function dnum(e,v,cr){
 if(G.silent)return;if(cr)sfx('crit');if(!opt('dn'))return;const n=e.dn;if(n&&n.t<0.35){n.v+=v;n.cr=n.cr||cr;return}
 if(G.Dn.length<(cr||e.k===2?32:20))G.Dn.push(e.dn={x:e.x,y:e.y-e.r,v,t:0,cr,b:e.k===2})}
// 點燃、中毒、流血、反傷每一幀都在扣，湊滿 0.5 秒才顯示一次
const dotHit=(e,v,k)=>{G.ds[k]=(G.ds[k]||0)+Math.max(0,Math.min(v,e.hp));e.hp-=v;e.da=(e.da||0)+v;if(!e.daT)e.daT=G.t+0.5;else if(e.daT<=G.t){dnum(e,e.da,false);e.da=e.daT=0}};
export function hit(e,base,sl,ef){
 if(e.hp<=0)return 0;
 const sk=SK[sl.id],fm=sk.tags[0],el=ef.cvt||sk.tags[1];const d=Math.hypot(e.x,e.y);const lc=Lc();
const nr=P.nr_wide?200:130;
 let inc=P.dmg+(P['dmg_'+el]||0)+(el==='fire'?P.emb_dmg*G.emb:0)+(EL.has(el)?P.dmg_elem:0)+(P['dmg_'+fm]||0)+P.layer_inc*lc;
 // 機制標籤（瞬發／持續／觸發）也各自吃一次加成
 for(let j=2;j<sk.tags.length;j++)if(sk.tags[j]!==fm)inc+=P['dmg_'+sk.tags[j]]||0;
 if(d<nr)inc+=P.near;if(d>260)inc+=P.far;if(e.hp<e.mhp*.3)inc+=P.exec;if(G.sur>=15)inc+=P.surround;
 inc+=Math.min(200,P.growth*Math.floor((G.kw||0)/100));if(G.t+(G.t0||0)>600)inc+=P.late;
 if(P.cv_pf&&el==='phys')inc+=P.dmg_fire;if(P.cv_fc){if(el==='fire')inc+=P.dmg_cold;if(el==='cold')inc+=P.dmg_fire}
 if(P.cv_ec&&EL.has(el))inc+=P.dmg_chaos;if(P.cv_mn&&fm==='minion')inc+=P.dmg_ring+P.dmg_proj+P.dmg_area;
 if(P.cv_spd)inc+=spdB()*0.5;if(P.cv_armor)inc+=P.armor/5;if(P.cv_cdr)inc+=Math.min(60,P.cdr)*2;
 inc+=tinc(e,sl,ef,sk,fm,d);
 let m=ef.more*P.x_dmg*G.hm*Math.pow((1+P.layer_more/100)*(1+ef.lmore/100),lc);
 m*=(G.rx[el]||1)*(G.rx[fm]||1);
 if(G.surge)m*=1+P.tide_more/100;if(P.f_moon&&el==='cold')m*=2.5;
 if(P.ks_tri&&EL.has(el))m*=el===['fire','cold','light'][Math.floor(G.t/6)%3]?1.6:0.7;
 if(P.ks_throne&&fm==='minion')m*=1+0.6*Math.max(0,SK.skel.n0+P.minion+ef.minion-1);
 if(P.ks_dice)m*=1+G.dice;
 if(EL.has(el))m*=P.x_elem;if(el==='phys')m*=P.x_phys;if(fm==='proj')m*=P.x_proj;if(fm!=='minion')m*=P.x_nonminion;
 // 範圍、近戰環技能打大型的首領會多段命中
 if(e.k===2)m*=(fm==='area'||fm==='ring'?2.5:1)*(sk.bk||1);
 if(G.mvg)m*=ef.mv;if(ef.stack)m*=1+Math.min(0.6,0.01*(sl.nc||0))*ef.stack;
 if(d<nr)m*=P.x_near*ef.near;if(e.ch>0&&P.chill_shatter)m*=1+P.chill_shatter/100;if(d>260)m*=P.x_far*ef.far;if(e.hp<e.mhp*.3)m*=ef.exec;if(e.k>0)m*=ef.boss;
 if(ef.nihil&&R()*100<ef.nihil)e.nhT=G.t+3;if(e.nhT>G.t)m*=1.5;
 if(e.wkT>G.t)m*=WEAK;else if(e.shl>0&&fm!=='area'&&fm!=='minion')m*=0.4;
 if(e.slp>G.t)m*=(1.5+P.slp_dmg/100)*(P.f_slp?1.8:1);
 if(e.cuT>G.t)m*=(e.cuE||1.3)*(P.f_wsp?1.5:1);if(e.mkT>G.t)m*=1+0.6*(1+P.curse_eff/100);
 if(ef.abd&&G.m===0)m*=1+ef.abd/100*Math.max(0,G.L-MARK);
 // 第二批輔助：附加屬性、對狀態敵人、低血、站立、成長
 if(ef.addel)for(const[k,s]of ef.addel){inc+=P['dmg_'+k]||0;m*=1+0.15*s}
 const live=e.ch>0||e.ig>0||e.sh>0||e.psT>G.t||e.bdT>G.t||e.frz>G.t;
 m*=(e.ch>0?ef.vs_ch:1)*(e.ig>0?ef.vs_ig:1)*(e.sh>0?ef.vs_sh:1)*(e.psT>G.t?ef.vs_ps:1)*(e.frz>G.t?ef.vs_frz:1)*(e.cuT>G.t||e.mkT>G.t?ef.vs_cu:1)*(e.bdT>G.t?ef.vs_bd:1)*(live?ef.vs_any:1)*(e.hp>=e.mhp?ef.vs_full:1)*(G.hp<G.mhp*0.5?ef.lowm:1)*(G.mvg?1:ef.stl);
 if(ef.grow)m*=1+Math.min(0.5,ef.grow*0.01*Math.floor((sl.kc||0)/100));
 // 形態基石
 if(P.ksf_ring&&fm==='ring')m*=0.65;if(P.ksf_proj&&fm==='proj')m*=0.8;if(P.ksf_mono)m*=G.mono?1.6:0.75;if(P.ksf_aura&&fm==='aura')m*=1.5;
 if(P.ksf_dur)m*=sk.tags.includes('dur')?1.4:sk.tags.includes('inst')?0.7:1;if(P.ksf_trig&&fm==='trig')m*=0.5;if(P.ksf_totem&&PERM.has(sl.id))m*=0.6;
 const vd=P.ksa3&&el==='chaos';if(vd)m*=1.3;if(P.ksa7)m*=R()<0.12?5:0.65;
 let v=base*sl.lvm*Math.max(0.1,1+inc/100)*m*(1+P.weaken/100+(e.sh>0?.2+P.shock_up/100:0))*(vd?1:1-e.dr);
 if(ef.thunder&&R()*100<ef.thunder){v*=2;if(!G.silent)G.Fx.push({k:'line',pts:[[e.x+(R()-.5)*30,e.y-160],[e.x,e.y]],c:'#ffd60a',t:0,l:0.18})}
 if(ef.cull&&e.k!==2&&e.hp-v<e.mhp*0.1*ef.cull)v=Math.max(v,e.hp+(e.shd||0));
 let cr=false;if(!P.ks_venom&&!ef.nocrit&&R()*100<5+P.crit+ef.crit+(d>260?P.far_crit:0)+(fm==='minion'?P.mn_crit:0)+(G.pit||0)){v*=(150+P.critm+ef.critm+(P.cv_shard?P.shard:0))/100;cr=true;G.pit=0;if(P.tri_crit&&R()*100<P.tri_crit)v*=2}else if(P.pity)G.pit=Math.min(100,(G.pit||0)+P.pity);
 if(cr&&sl.id!=='critbolt'&&G.tg.crit)trig('crit',e.x,e.y,e);
 if(cr&&ef.tcrit&&G.kq.length<4&&R()*100<ef.tcrit)G.kq.push(ef.sl);
 dnum(e,v,cr);
 if(P.cull&&e.k!==2&&e.hp-v<e.mhp*Math.min(20,P.cull)/100)v=Math.max(v,e.hp+(e.shd||0));
 G.hc++;let hv=v;if(e.shd>0&&!vd){const a=Math.min(e.shd,hv);e.shd-=a;hv-=a}
 G.ds[sl.as||sl.id]=(G.ds[sl.as||sl.id]||0)+Math.min(hv,e.hp);e.hp-=hv;e.fl=0.08;if(hooks.hitFx)hooks.hitFx(e,v,cr,sl);
 const ae=ef.addel,ac=k=>ae?ae.reduce((a,x)=>x[0]===k?a+15*x[1]:a,0):0;
 if(R()*100<P.ignite+ef.ign+ac('fire')+(P.ks_venom?20:0)){e.igE=own(e.igE,e.ig>0,ef,'igsp');e.ig=3;e.igd=Math.max(e.igd,v*0.4/3*(1+(P.dot+P.ig_dmg)/100)*(P.ks_venom?2.5:1)*ef.igm);if(P.ig_ps&&R()*100<P.ig_ps)psn(e,v,ef)}
 if(sl.id==='nova'||R()*100<P.chill+ef.chill+ac('cold')){if(P.re_frz&&!e.fz1&&e.k!==2){e.fz1=1;e.frE=own(e.frE,e.frz>G.t,ef,'frsh');e.frz=G.t+1}e.ch=2*(1+P.dur/100)}
 if(R()*100<P.shock+ef.shock+ac('light')){e.shE=own(e.shE,e.sh>0,ef,'shsp');e.sh=3*(1+P.dur/100)}
 if(ef.frz&&e.k!==2&&R()*100<ef.frz){e.frE=own(e.frE,e.frz>G.t,ef,'frsh');e.frz=G.t+1}
 if(S.hero==='sleep'&&canDoze(e)&&R()*100<8+P.slp_ch)doze(e,2+P.slp_dur);
 if(S.hero==='walk'&&R()*100<15+P.wsp_ch)whisper(e);
 const mn=fm==='minion';if(R()*100<(ef.bld||0)+ac('phys')+P.bld+(fm==='ring'?P.bld_ring:0)+(mn?P.mn_bld:0)){const lv=e.bdT>G.t;e.bdd=Math.max(lv?e.bdd:0,v*0.3*ef.bdm*(1+P.dot/100));e.bdN=P.re_bld?Math.min(5,(lv?e.bdN||1:0)+1):1;e.bdT=G.t+3*(1+P.dur/100)}
 if(R()*100<(ef.psn||0)+ac('chaos')+P.psn+(mn?P.mn_psn:0))psn(e,v,ef);
 // 第二批技能自帶的狀態
 const sid=sl.id;
 if(sid==='icelance'||sid==='frostcleave'){if(sid==='icelance'&&e.ch>0&&e.k!==2){e.frE=own(e.frE,e.frz>G.t,ef,'frsh');e.frz=G.t+0.8}e.ch=2*(1+P.dur/100)}
 else if(sid==='thunderstomp'||sid==='spear'||sid==='ballorb'||sid==='turret'){e.shE=own(e.shE,e.sh>0,ef,'shsp');e.sh=3*(1+P.dur/100)}
 else if(sid==='frostchain'||sid==='frostorb')e.ch=2*(1+P.dur/100);
 else if(sid==='venom'||sid==='spider')psn(e,v,ef);
 if(P.ksa2&&(e.ig>0)+(e.ch>0)+(e.sh>0)>=2){e.ig=e.ch=e.sh=0;G.expQ.push(e)}
 if(e.k===2&&G.tg.kill&&sid!=='deathburst'&&(G.dbT||0)<=G.t){for(const o of G.slots)if(o.id==='deathburst'){G.dbT=G.t+o.ef.cd/(1+spE(o.ef)/100);fireTrig(o,e.x,e.y,e)}}
 const lch=(P.leech+ef.leech)*lowL();if(lch>0&&G.lb<G.mhp*0.04){const h=Math.min(v*lch/100,G.mhp*0.04-G.lb);G.lb+=h;heal(h)}
 // 跳電與召喚物爆炸不會再連鎖
 if(!G.sub){
  if(P.sh_arc&&e.sh>0&&R()*100<P.sh_arc){const o=nearest(e.x,e.y,150,new Set([e]));if(o){G.sub=1;hit(o,base*0.5,sl,ef);G.sub=0;if(!G.silent)G.Fx.push({k:'line',pts:[[e.x,e.y],[o.x,o.y]],c:'#ffd60a',t:0,l:0.15})}}
  if(mn&&P.mn_burst&&R()*100<P.mn_burst){G.sub=1;around(e.x,e.y,60,o=>{if(o!==e)hit(o,base*0.8,sl,ef)});G.sub=0;if(!G.silent)G.Fx.push({k:'ring',x:e.x,y:e.y,r:60,c:'#6cf2a0',t:0,l:0.25,f:1})}
 }
 if(e.hp<=0&&!e.kd){if(cr&&P.crit_exp&&R()*100<P.crit_exp)G.expQ.push(e);kill(e,ef)}
 return v;
}
export function kill(e,ef){
 if(e.kd)return;e.kd=1;const g=G,w=e.w||1;g.kills++;g.kw=(g.kw||0)+w;g.xp+=e.xp*(1+P.xp/100);
 if(S.hero==='ash'){
  if(!g.burn&&(g.ekill+=w)>=20-P.emb_need){g.ekill=0;gainEmb(1)}
  else if(g.burn&&P.burn_kill&&!P.f_ever&&g.bex<4){const v=Math.min(P.burn_kill,4-g.bex);g.bex+=v;g.burn+=v}
  if(P.ig_ground&&e.ig>0&&g.Gr.length<40&&R()*100<P.ig_ground)g.Gr.push({x:e.x,y:e.y,r:45,t:2,tk:0,b:SK.orb.base*0.6,sl:g.slots[0],c:1})}
 if(S.hero==='sleep'&&tr(1)&&e.slp>g.t)mare(e);
 if(S.hero==='twin'&&g.sunOn&&P.sun_ramp)g.sk=Math.min(60,(g.sk||0)+1);
 // shortcut: 擊殺回復每秒上限 2% 最大生命，避免高擊殺數直接無敵
 if(S.hero==='blood'&&tr(2))g.bst=Math.min(P.f_sea?Infinity:100+P.blood_cap,(g.bst||0)+w);
 const kh=((S.hero==='blood'?0.3+P.blood_heal:0)+P.onkill_heal)*lowL();if(kh>0&&g.khb<kcap()){const v=Math.min(g.mhp*kh*w/100,kcap()-g.khb);g.khb+=v;heal(v)}
 if(ef!==0&&R()*100<P.explode+(ef?ef.explode:0))g.expQ.push(e);
 if(ef&&ef.kcast&&R()*100<ef.kcast&&g.kq.length<4)g.kq.push(ef.sl);
 if(ef&&ef.sl){const s=ef.sl;s.kc=(s.kc||0)+1;if(ef.xpk)g.xp+=e.xp*(1+P.xp/100)*ef.xpk/100;if(ef.kcd){if(s.cd>0)s.cd-=ef.kcd;else s.cr=(s.cr||0)+ef.kcd}if(ef.shk&&R()*100<ef.shk)g.shards++}
 // 狀態擴散：看當初上狀態的技能有沒有對應的輔助
 const near3=f=>{let n=0;for(const o of g.E){if(n>=3)break;if(o!==e&&o.hp>0&&(o.x-e.x)**2+(o.y-e.y)**2<120*120){f(o);n++}}};
 if(e.ig>0&&(e.igE&&e.igE.igsp||R()*100<P.ig_spread))near3(o=>{o.ig=3;o.igd=Math.max(o.igd||0,e.igd);o.igE=e.igE});
 if(e.sh>0&&e.shE&&e.shE.shsp)near3(o=>{o.sh=e.sh;o.shE=e.shE});
 if(e.psT>g.t&&(e.psE&&e.psE.pssp||R()*100<P.ps_spread))near3(o=>{o.psN=Math.max(o.psN||0,e.psN);o.psd=Math.max(o.psT>g.t?o.psd:0,e.psd);o.psT=e.psT;o.psE=e.psE});
 if(e.frz>g.t&&e.frE&&e.frE.frsh&&g.slots.includes(e.frE.sl))g.Del.push({x:e.x,y:e.y,r:70,t:0.05,b:SK[e.frE.bi||e.frE.sl.id].base*1.5,sl:e.frE.sl,c:'#9fe8ff'});
 if(e.rtT>g.t){let n=0;for(const o of g.E){if(n>=3)break;if(o!==e&&o.hp>0&&!(o.rtT>g.t)&&(o.x-e.x)**2+(o.y-e.y)**2<110*110){o.rtT=e.rtT;o.rtS=e.rtS;n++}}}
 if(e.dm&&e.cuT>g.t){e.dx=e.dm;g.expQ.push(e)}
 if(P.f_wsp&&e.cuT>g.t)near3(whisper);
 if(e.mkT>g.t){for(const s of g.slots)if(s!==e.mkS&&s.cd>0)s.cd-=1;if(e.mkS.as||g.slots.includes(e.mkS))g.Del.push({x:e.x,y:e.y,r:100*Math.sqrt(Math.max(.25,1+(P.area+e.mkS.ef.area)/100)),t:0.05,b:SK.mark.base*1.5,sl:e.mkS,c:'#d1d1d6'})}
 // 天賦：擊殺時的效果
 if(P.re_psx&&e.psT>g.t)g.expQ.push(e);
 if(P.ch_blast&&e.ch>0&&R()*100<P.ch_blast)g.expQ.push(e);
 if(e.k===1&&P.elk_cd)for(const s of g.slots)if(s.cd>0)s.cd-=P.elk_cd;
 if(P.kill_xs&&R()*100<P.kill_xs*w)g.xs++;
 if(P.kill_shot&&ef&&ef.sl&&g.Pj.length<120&&R()*100<P.kill_shot){const a=R()*6.283;for(let j=0;j<3;j++)proj(ef.sl,a+j*2.094,460,0.6,{x:e.x,y:e.y,bm:0.5,hit:new Set([e])})}
 {const hl=(P.cu_heal&&(e.cuT>g.t||e.rtT>g.t||e.mkT>g.t)?P.cu_heal:0)+(P.mn_heal&&ef&&ef.sl&&SK[ef.sl.id].tags[0]==='minion'?P.mn_heal*w:0);if(hl&&g.khb<kcap()){const v=Math.min(g.mhp*hl/100,kcap()-g.khb);g.khb+=v;heal(v)}}
 if(P.mn_grow&&(g.mg||0)<P.mn_grow&&g.kw>=200*((g.mg||0)+1)){g.mg=(g.mg||0)+1;g.rcl=1}
 if(g.tg.kill)trig('kill',e.x,e.y,e);
 if(P.ksa4&&ef&&ef.sl&&SK[ef.sl.id].tags[0]==='minion')for(const s of g.slots)if(s!==ef.sl&&s.cd>0)s.cd-=0.3;
 if(ef&&ef.feast&&g.khb<kcap()){const v=g.mhp*ef.feast/100;g.khb+=v;heal(v)}
 if(hooks.killFx)hooks.killFx(e);burst(e.x,e.y,e.c,e.k?24:5);if(!g.silent){g.Fx.push({k:'pop',x:e.x,y:e.y,r:e.r*2.2,c:e.c,t:0,l:e.k?0.45:0.22,f:1});if(e.k===2)g.shake=Math.max(g.shake,14)}
 if(G.T>=4&&e.k!==2&&(e.k===1||R()<0.06&&g.Hz.length<25))g.Hz.push({x:e.x,y:e.y,r:e.k?50:32,t:3,dmg:e.dmg*0.84});
 if(e.af==='分裂'||e.af2==='分裂'||e.k===1&&g.T>=3)adds(3,'fast',e.x,e.y);
 if(e.k===1){g.shards+=2;g.xs++;if(e.bx&&--g.box<=0)offerGem('box')}
 if(e.k===2){const a=e.act||(e.act===0?5:0);if(a)g.bks[a]=(g.bks[a]||0)+1}
 if(e.k===2)bossDrop(false,e.lb&&g.bossN<=1&&g.Lend&&g.L>=g.Lend);
 if(e.lb&&--g.bossN<=0){if(g.Lend&&g.L>=g.Lend)mapClear();else nextLayer()}
}
export function nextLayer(){
 const g=G,sp=spdMax();g.L++;g.lt=0;g.bossUp=0;if(spdMax()>sp){if(S.spd>3)S.spd=spdMax();toast(`倍速 ×${spdMax()} 開放`,'#ffd60a');if(hooks.spd)hooks.spd()}if(g.m===0){if(g.L>=30)for(const k of ABU)unlock(k,(SK[k]||SU[k]).nm);if(g.L%5===0&&g.L>=20&&g.L<=40)storyAdd('a'+g.L)}if(P.ksa5||g.p_noheal){g.hp=g.mhp;g.hpRef=1}g.lvAt[g.L]=g.lv;if(!g.m&&(g.L-1)%MARK===0){saveMark();g.mkW=1;g.mkd=g.L-1}g.dice=R()*1.5;g.dtg=Math.floor(R()*60);
 g.dust+=Math.round((2+g.L)*g.rw*(g.m?1+0.6*(g.m-1):1));
 if(g.offer)pickMod(false);g.trans=1.4;
 toast(g.m?`${MAPS[g.m].nm} ${g.L-MAPS[g.m].L0+1}/${MAPS[g.m].n}`:`歸墟之下 · 第 ${g.L} 層 · ${biome(g.L)[0]}`,'#bf5af2');offerMod();recalc();saveRun();g.rnW=1;if(P.dice_tag)tick('本層加成 → '+SK[g.slots[g.dtg%g.slots.length].id].nm,'#ffa95c');
}
export function burst(x,y,c,n){if(G.silent||n<=5&&!opt('fx'))return;if(G.Pt.length>350)n=Math.min(n,1);for(let i=0;i<n;i++){const a=R()*6.28,s=40+R()*120;G.Pt.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,l:0.4+R()*0.3,c})}}

export function unlock(id,nm){if(!unl(id)){S.unl.push(id);G.newUnl.push(nm);toast(`解鎖：${nm}`,'#30d158')}}
export function bossDrop(quiet,last){
 G.bossKill++;if(!quiet){G.shards+=Math.round(15*(1+0.15*Lc()));G.xs+=5;G.dust+=Math.round(1*G.rw);G.gmat+=1+(G.pn||0)+Math.floor(G.T/2)+(G.m?0:Math.floor(Math.max(0,G.L-MARK)/2))}
 // 最後一隻首領不用再選寶石，改成 50% 機率直接解鎖一個新的
 if(last){const l=[...lockSk(),...lockSu()];if(l.length&&R()<0.5){const id=rollW(l,true);unlock(id,(SK[id]||SU[id]).nm)}}else offerGem('boss');
 save();
}
// 天賦投資越多的標籤越常出現，最多 ×1.5（標籤傷害、技能等級、輔助孔都算）
export function tagW(id){const s=SK[id]||SU[id];if(!s.tags)return 1;let v=0;for(const t of s.tags)v+=(P['dmg_'+t]||0)+((P['tlv_'+t]||0)+(P['tsk_'+t]||0))*15;return 1+Math.min(0.5,v/200)}
// ---- 選寶石：每 GEM_LV 級一次、每隻首領一次 ----
const RW={c:70,r:25,l:5},RB={c:1,r:2,l:2.5};
const gemW=(id,boss)=>{const r=(SK[id]||SU[id]).r;return RW[r]*(boss?RB[r]:1)*tagW(id)*(fav(id)?1.5:1)*(G.dkp&&G.dkp.ids.has(id)?G.dkp.mul:1)};
export function rollW(pool,boss){let tot=0;const w=pool.map(id=>{const x=gemW(id,boss);tot+=x;return x});let x=R()*tot;for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0)return pool[i]}return pool[pool.length-1]}
const freeHole=s=>s.sup.length<sockets(s);
// 輔助會插到哪一格：進化缺的那格優先；再來是標籤相符、有空孔、沒插過；偏好的技能優先，再來是孔最空的
export const supSlot=id=>{const w=evoWant(freeHole).find(s=>EVO[s.id].su===id);if(w)return w;const ok=G.slots.filter(s=>s.sup.length<sockets(s)&&!s.sup.includes(id)&&fits(id,s.id)&&!clash(id,s.sup));const lone=s=>s.sup.length===1&&s.sup[0]==='lone';return ok.sort((a,b)=>(lone(a)-lone(b))||(fav(b.id)-fav(a.id))||(a.sup.length-b.sup.length))[0]};
// 拿到這顆輔助會放到哪：已經有的先升星，不然插進空孔
export const supTo=id=>{const s=G.slots.filter(s=>s.sup.includes(id)&&copies(s,id)<COPY).sort((a,b)=>copies(b,id)-copies(a,id))[0];return s?{s,up:1}:(s=>s?{s,up:0}:null)(supSlot(id))};
// 寶石盤：把輔助移到另一個插得下的主技能，星數跟著走
export const moveTo=(from,id)=>G.slots.filter(s=>s!==from&&!s.sup.includes(id)&&s.sup.length<sockets(s)&&fits(id,s.id)&&!clash(id,s.sup));
export function moveSup(from,id,to){if(!from.sup.includes(id)||!moveTo(from,id).includes(to))return false;from.sup=from.sup.filter(u=>u!==id);to.sup.push(id);const n=copies(from,id);if(from.cp)delete from.cp[id];(to.cp||(to.cp={}))[id]=n;recalc();return true}
// 孔全滿時的替換：可以換掉哪些 [主技能, 原本的輔助]；換上的從 1 星開始
export const swTo=id=>G.slots.flatMap(s=>s.sup.includes(id)||!fits(id,s.id)?[]:s.sup.filter(u=>!clash(id,s.sup.filter(x=>x!==u))).map(u=>[s,u]));
const rpAt=c=>{const l=swTo(c.id);return c.to&&l.find(([s,u])=>s===c.to[0]&&u===c.to[1])||l[0]};
const addCopy=(s,id)=>{(s.cp||(s.cp={}))[id]=Math.min(COPY,copies(s,id)+1)};
// 主技能拿得了：有空槽，或已裝備還沒滿級。槽滿後不給新的主技能，不會換掉原本的
const skOk=id=>{const s=G.slots.find(s=>s.id===id);return s?s.lv<40:G.slots.length<G.slotN};
// 槽滿時首領給的未解鎖主技能：只解鎖，不裝備
export const onlyUnl=c=>c.k==='sk'&&!unl(c.id)&&!skOk(c.id);
// 首領限定：還沒解鎖、但條件已達成的寶石；選了就永久解鎖
const lockSk=()=>SKK.filter(k=>SK[k].dp&&!unl(k)&&mapDone(SK[k].dp)),lockSu=()=>SUK.filter(k=>!unl(k)&&(SU[k].dp?mapDone(SU[k].dp):SU[k].r==='l'&&!SU[k].ab));
export function makeCards(src){
 const box=src==='box',boss=box||src==='boss',n=3+(src==='boss'&&R()*100<P.bossdrop?1:0),out=[],has=(k,id)=>out.some(c=>c.k===k&&c.id===id),need=G.slots.length<G.slotN;
 const own=id=>G.slots.some(s=>s.id===id),ok=id=>!G.ban.has(id)&&(!box||(SK[id]||SU[id]).r!=='c');
 const main=()=>{let p=SKK.filter(id=>unl(id)&&ok(id)&&!has('sk',id)&&(!need||!own(id))&&skOk(id));if(boss&&R()<0.25){const l=lockSk().filter(id=>ok(id)&&!has('sk',id));if(l.length)p=l}
  if(p.length)out.push({k:'sk',id:rollW(p,boss)});return p.length};
 const sup=()=>{const f=id=>ok(id)&&!has('su',id)&&supTo(id);let p=SUK.filter(id=>unl(id)&&f(id));if(boss&&R()<0.4){const l=lockSu().filter(f);if(l.length)p=l}
  if(p.length)out.push({k:'su',id:rollW(p,boss)});return p.length};
 const up=()=>{if(box||src==='ship')return 0;const p=G.slots.filter(s=>s.lv<40&&!has('up',s.id));if(p.length)out.push({k:'up',id:p[Math.floor(R()*p.length)].id});return p.length};
 // 首領：可以進化就給進化卡，不然給最高等那個主技能缺的輔助
 if(src==='boss'){const e=evoReady()[0],w=evoWant(freeHole).find(s=>!G.ban.has(EVO[s.id].su));if(e)out.push({k:'ev',id:e.id});else if(w)out.push({k:'su',id:EVO[w.id].su})}
 if(need)main();
 while(out.length<n){const x=R();if(!boss&&x<0.3&&up())continue;if(R()<(need?0.5:0.15)&&main())continue;if(sup()||main()||up())continue;break}
 // 輔助孔全滿：多給一張可替換的輔助，最多 4 張
 if((src==='lv'||src==='boss')&&!G.slots.some(freeHole)){const p=SUK.filter(id=>unl(id)&&ok(id)&&!has('su',id)&&!supTo(id)&&swTo(id).length);if(p.length){if(out.length>3)out.pop();out.push({k:'su',id:rollW(p,boss),rp:1})}}
 // 稀有的都拿完時，匣子改給首領的寶石
 return box&&!out.length?makeCards('boss'):out;
}
// 拿了這張卡之後的共鳴顆數（升星、升級、只解鎖不增加顆數）
export const resoAfter=c=>{if(c.rp){const t=rpAt(c);return resoN(t?G.slots.map(s=>s===t[0]?{...s,sup:s.sup.map(u=>u===t[1]?c.id:u)}:s):G.slots)}
 if(c.k==='up'||c.k==='ev'||c.k==='su'&&supTo(c.id)?.up||c.k==='sk'&&(G.slots.some(s=>s.id===c.id)||!skOk(c.id)))return resoN(G.slots);
 return resoN(G.slots,c.id)};
const resoUp=c=>{const a=resoN(G.slots);return resoAfter(c).reduce((n,x,i)=>n+resoLv(x)-resoLv(a[i]),0)};
// 自動選擇：偏好 → 補空槽 → 稀有度與天賦標籤；有生存代價的輔助要設成偏好才拿
const cardVal=c=>{if(c.k==='ev')return 99;if(c.k==='up')return 3;if(c.k==='su'&&evoWant(freeHole).some(s=>EVO[s.id].su===c.id))return 12;const s=SK[c.id]||SU[c.id],f=fav(c.id)?3:0;
 if(c.k==='sk')return(G.slots.some(o=>o.id===c.id)?4:G.slots.length<G.slotN?10:0)+f+tagW(c.id);
 return s.risk&&!f?0:4+{c:0,r:0.5,l:1}[s.r]+f+tagW(c.id)*(s.tags?1:0.8)+resoUp(c)*1.5};
const bestCard=cs=>cs.reduce((a,b)=>cardVal(b)>cardVal(a)?b:a);
export function takeCard(c){
 if(c.k==='ev'){const s=G.slots.find(s=>s.id===c.id);s.evo=1;G.ev.push(c.id);toast(`${SK[c.id].nm} 進化為 ${skn(s)}`,'#ffd60a');if(hooks.evoFx)hooks.evoFx(SK[c.id].nm,skn(s));recalc();return}
 if(onlyUnl(c)){unlock(c.id,SK[c.id].nm);return}
 if(c.k!=='up'){G.gem++;if(S.hero==='lamp')G.xs+=P.lamp_xs}
 const sk=SK[c.id],have=G.slots.find(s=>s.id===c.id);
 if(c.k!=='up'&&!unl(c.id))unlock(c.id,(sk||SU[c.id]).nm);
 if(c.rp){const t=rpAt(c);if(t){const[s,u]=t;s.sup[s.sup.indexOf(u)]=c.id;if(s.cp){delete s.cp[u];delete s.cp[c.id]}tick(`${SU[u].nm} → ${SU[c.id].nm}`,'#bf5af2')}}
 else if(c.k==='su'){const t=supTo(c.id);if(t&&t.up){addCopy(t.s,c.id);tick(`${SU[c.id].nm} ${'★'.repeat(starOf(t.s,c.id))}`,'#ffd60a')}else if(t){t.s.sup.push(c.id);tick(`${SU[c.id].nm} → ${SK[t.s.id].nm}`,'#bf5af2')}}
 else if(have){const v=c.k==='up'?2:3;have.lv=Math.min(40,have.lv+v);tick(`${sk.nm} 等級 +${v}`,'#5ac8fa')}
 else if(G.slots.length<G.slotN){G.slots.push(newSlot(c.id));toast(sk.nm,'#ff9f0a')}
 if(c.k==='su'&&P.lamp_star&&R()*100<P.lamp_star){const s=G.slots.find(s=>s.sup.includes(c.id)&&copies(s,c.id)<COPY);if(s){const n=copies(s,c.id)<2?2:COPY;(s.cp||(s.cp={}))[c.id]=n;tick(`${SU[c.id].nm} ${'★'.repeat(starOf(s,c.id))}`,'#ffd60a')}}
 recalc();
}
// 沒有寶石可選或不想選時，換成星屑
const sell=()=>{G.xs+=SELL;tick(`星屑 +${SELL}`,'#ffd60a')};
export function sellSk(){if(!G.sko)return;G.sko=null;sell();nextOffer()}
// 自動選擇不替換已插好的輔助
const autoTake=l=>{const c=l.filter(x=>!x.rp);if(c.length)takeCard(bestCard(c));else sell()},autoCard=src=>autoTake(makeCards(src));
export function offerGem(src){if(G.defer){G.oq.push(src);return}if(handsOff()){autoCard(src);return}G.oq.push(src);nextOffer()}
// ---- 歸墟標記：每英雄每個標記存一份整局的狀態；時間、擊殺、獎勵不存，避免重複領 ----
const KEEP=['lv','xp','slotN','gem','xs','rr','alt','kw','mg','lord','bst','emb','ekill','pn2','mods','mv','rw','shB','box'];
// 到達時先記一次（中途關掉也不會丟），選完寶石與詞綴後的第一步再記成最後的樣子
function saveMark(){const o={};for(const k of KEEP)if(G[k]!==undefined)o[k]=G[k];
 (S.mk[S.hero]||(S.mk[S.hero]={}))[G.L-1]=JSON.parse(JSON.stringify({g:o,sl:G.slots.map(s=>({id:s.id,lv:s.lv,evo:s.evo,sup:s.sup,cp:s.cp})),ban:[...G.ban],pact:G.pact,t:clock()+(G.t0||0)}));
 (S.abS||(S.abS={}))[S.hero]=G.L-1;save()}
// 局外改過天賦、孔變少時，多的輔助不帶
function useMark(K){const c=JSON.parse(JSON.stringify(K));Object.assign(G,c.g);G.ban=new Set(c.ban);G.t0=c.t;
 G.slots=c.sl.filter(s=>SK[s.id]).map(s=>({...newSlot(s.id),...s,evo:s.evo&&EVO[s.id]?1:0,sup:s.sup.filter(u=>SU[u])}));G.ev=G.slots.filter(s=>s.evo).map(s=>s.id);
 recalc();for(const s of G.slots)s.sup.length=Math.min(s.sup.length,sockets(s));for(let j=0;j<(G.box||0);j++)spawn('elite').bx=1}
// ---- 中途存檔：每層開始記下整局（含獎勵），關掉頁面後可以從這一層的開頭繼續；結束時清掉，不會重複領 ----
const RUNK=[...KEEP,'L','bT','kills','shards','dust','gmat','bossKill','newUnl','ds','di','bks','cz','lvAt','d0','dl','hp','met','nBurn','mBst','nMare','mkd','vk','cheated','otp','oic'];
function saveRun(){if(G.silent)return;const g=G,o={};for(const k of RUNK)if(g[k]!==undefined)o[k]=g[k];
 S.run=JSON.parse(JSON.stringify({h:S.hero,m:g.m,T:g.T,mk:g.mk0,dk:g.dki,pact:g.pact||[],rt:g.t,t:g.t0||0,of:g.offer,oq:[...g.sko?[g.sko.src]:[],...g.oq],g:o,ban:[...g.ban],
  sl:g.slots.map(s=>({id:s.id,lv:s.lv,evo:s.evo,sup:s.sup,cp:s.cp,kc:s.kc}))}));save()}
export function resumeRun(quit){const r=S.run;if(!r)return;S.hero=r.h;
 // 契約與星譜用出發當時的，開局後還原成現在的選擇
 const pk=S.pact,dk=S.dk[r.h];S.pact=r.pact;S.dk[r.h]=r.dk;startRun(r.m,r.T,r.mk);S.pact=pk;S.dk[r.h]=dk;S.runs--;
 useMark(r);G.t=r.rt;G.hp=Math.min(G.mhp,r.g.hp);
 if(quit){G.quit=1;endRun();return}
 G.oq=r.oq;S.run=r;save();nextOffer();if(r.of){G.offer=r.of;if(handsOff())pickMod(false);else drawOffer()}}
export function nextOffer(){while(!G.sko&&!G.enc&&G.oq.length){const src=G.oq.shift(),o=makeCards(src);if(o.length)G.sko={o,src};else sell()}if(hooks.drawSk)hooks.drawSk();drawOffer()}
export function pickSk(i,to){const s=G.sko;if(!s||!s.o[i])return;G.sko=null;sfx('pick');takeCard(to?{...s.o[i],to}:s.o[i]);nextOffer()}
// 重抽：每局免費 2 次，之後花星屑；排除：這局不再出現，換一張新的
export const freeRR=()=>FREE_RR+P.free_rr;
export const rrCost=()=>G.rr<freeRR()?0:RR_COST[Math.min(G.rr-freeRR(),RR_COST.length-1)];
export function rerollSk(){const s=G.sko,c=rrCost();if(!s||G.p_norr||G.xs<c)return;G.xs-=c;G.rr++;s.o=makeCards(s.src);hooks.drawSk()}
export function banSk(i){const s=G.sko,c=s&&s.o[i];if(!c||c.k==='up'||c.k==='ev'||G.xs<BAN)return;G.xs-=BAN;G.ban.add(c.id);const cur=new Set(s.o.map(o=>o.k+o.id)),n=makeCards(s.src).find(o=>!cur.has(o.k+o.id));if(n)s.o[i]=n;else s.o.splice(i,1);if(!s.o.length){G.sko=null;nextOffer()}else hooks.drawSk()}
// 把等著選的寶石一次自動選完；開了自動選擇時連詞綴一起
export function flushOffers(){if(!G||G.dead)return;if(G.sko){const c=G.sko.o;G.sko=null;autoTake(c)}while(G.oq.length)autoCard(G.oq.shift());if(G.offer&&handsOff())pickMod(false);else drawOffer();if(hooks.drawSk)hooks.drawSk()}

// 推薦路線：從起點貪婪挑分數最低（最划算）的節點，回傳依序要點的節點
// 節點價值：對這位英雄有用的數值越多越好（本命技能的標籤、通用傷害、防禦）；點完一座星座也加分
const DEF=new Set(['hp%','armor','regen','leech','onkill_heal','hp','x_hp','x_taken','calm_dr','layer_hp','lum3','rng_dr','en_dmg','full_dr','aura_dr','block','sur_arm','mn_dr']);
const GEN=new Set(['dmg','aspd','crit','critm','x_dmg','layer_more','cdr','supamp','lum0','lum1','growth','late','surround','vs_boss','fresh','hitramp','el_spd','calm3','echo','cd_pulse','gamble','bell','dice_tag','tri_crit','pity','crit_exp','far_crit','cull','lowdmg','cast_ramp','hp_dmg','elk_cd','mob_cd','bld','psn','ignite','chill','shock']);
function nval(st,tg){let v=0;for(const[k]of st){if(DEF.has(k))v+=2.4;else if(k.startsWith('mn_')||k==='tt_dur')v+=tg.includes('minion')?1:0;else if(GEN.has(k))v+=1;else if(tg.some(t=>k==='dmg_'+t||k==='x_'+t)||(k==='dmg_elem'||k==='x_elem')&&tg.some(t=>EL.has(t))||k===({proj:'proj',chain:'chain',minion:'minion',area:'area',ring:'area',orbit:'area'})[tg[0]]||k==='lum2'&&tg[0]!=='proj'||k===(tg[0]==='proj'?'projdmg':'near')||tg[0]==='ring'&&(k==='bld_ring'||k==='ring4'||k==='x_near'))v+=1}return v}
// base：已點亮的節點，推薦只往外接，不用付錢退點
export function recommend(hero,n,base=[]){
 const hs=HE[hero].sec,sig=HE[hero].sig,tg=SK[sig].tags,al=new Set([0,...base]),out=[...base],gn=Object.keys(S.glyphs).length;
 while(out.length<n){const hasG=out.filter(i=>N[i].t==='glyph').length<gn;
  const dist=new Map(),prev=new Map(),q=[];for(const s of al){dist.set(s,0);q.push(s)}
  let best=null,bs=1e9;
  for(let i=0;i<q.length;i++){const x=q[i],d=dist.get(x);if(d>60)break;
   if(!al.has(x)){const nd=N[x];let sc=d+(nd.s>=0&&nd.s!==hs?2:0)+({gate:-40,mast:-6,glyph:hasG?-12:15,res:-10,hero:-30,note:-4,key:40,conv:-3,fork:-3,mu:nd.sk===sig?-8:30,prism:al.has(nd.cp)?-4:6,worm:2}[nd.t]||0);
    sc-=2.5*nval(nd.st,tg);
    if(nd.cl!=null){const c=CL[nd.cl];if(al.has(c.c))sc-=3;if(c.m.every(i=>i===x||al.has(i)))sc-=2*nval(c.st,tg)+4}
    if(sc<bs){bs=sc;best=x}}
   for(const y of N[x].adj)if(!dist.has(y)&&!blocked(al,y)){dist.set(y,d+1);prev.set(y,x);q.push(y)}}
  if(best==null)break;let x=best;const path=[x];while(!al.has(prev.get(x))){x=prev.get(x);path.unshift(x)}
  for(const id of path){if(out.length>=n)break;al.add(id);out.push(id)}
 }
 return out;
}
// 新手起步：離核心近、適合這位英雄的 6 個重要天賦，同一扇區最多 2 個
export function starters(hero){
 const tg=SK[HE[hero].sig].tags,D=new Map([[0,0]]),q=[0];for(const x of q)for(const y of N[x].adj)if(!D.has(y)){D.set(y,D.get(x)+1);q.push(y)}
 const c=N.filter(n=>n.t==='note'&&n.r<=2&&D.get(n.id)<=8).map(n=>[n,3*nval(n.st,tg)+nval(CL[n.cl].st,tg)-D.get(n.id)+(n.s===HE[hero].sec?2:0)]).sort((a,b)=>b[1]-a[1]||a[0].id-b[0].id),k={};
 return c.filter(([n])=>(k[n.s]=(k[n.s]||0)+1)<=2).slice(0,6).map(([n])=>n.id)}
// 推薦印記：已點亮的節點裡，每次挑效果最高的
export function autoImp(hero){
 const o=S.imp[hero]={},V={m:[2,3,1.5],n:[1,1,1.2],k:[.6,.6,.6],s:[.15,.15,.15]};
 for(;;){let b=0,bs=0;
  for(const id of lit(hero)){const n=N[id],v=n.hk?0:V[IMPT[n.t]]?.[o[id]||0]||0;if(v>bs&&impOk(hero,id)){bs=v;b=id}}
  if(!b)return o;o[b]=(o[b]||0)+1}
}
// 推薦輔星孔：通用的輔助優先（所有技能都吃得到）
export const RES_PRI=['boss','blood','abyss','exec','lethal','haste','crit','near','over','brutal','elem','wide','burst'];
export function autoRes(hero,rt){const o={},used=new Set(),sig=HE[hero].sig,pri=[...RES_PRI,...SUK.filter(u=>!RES_PRI.includes(u)&&fits(u,sig)&&!SU[u].risk&&!['eco','cost'].includes(SU[u].k)).sort((a,b)=>'lrc'.indexOf(SU[a].r)-'lrc'.indexOf(SU[b].r))];for(const id of rt)if(N[id].t==='res'){const u=pri.find(k=>unl(k)&&!used.has(k)&&holeOk(N[id].s,k));if(u){o[id]=u;used.add(u)}}S.rsock[hero]=o;
 // 質變孔：本命技能優先，再來是最愛
 const mq=[HE[hero].sig,...S.fav].filter((k,i,a)=>MUT[k]&&unl(k)&&a.indexOf(k)===i),m={};for(const id of rt)if(N[id].t==='mu'&&mq.length)m[id]=mq.shift();S.msock[hero]=m;return o}
export function levelUp(){
 G.lv++;if(!G.silent)sfx('lv'),G.Fx.push({k:'lvl',x:0,y:0,r:110,c:'#ffd60a',t:0,l:0.7});
 while(G.slotN<=SLOT_LV.length&&G.lv>=SLOT_LV[G.slotN-1]){G.slotN++;openSlot(G.slotN)}
 if(G.lv%5===0)G.slots.forEach(s=>{if(s.lv<30)s.lv++});
 recalc();if(G.lv%GEM_LV===0)offerGem('lv');
}
// 常駐的召喚物：跟著技能槽，數量看召喚加成

export function syncMinions(){
 const keep=[];
 G.slots.forEach((sl,i)=>{if(!PERM.has(sl.id))return;const n=P.ks_throne&&sl.id==='skel'?1:Math.max(1,SK[sl.id].n0+P.minion+sl.ef.minion);const mine=G.Mn.filter(m=>m.si===i&&(m.k||'skel')===sl.id);
  for(let j=0;j<n;j++){const m=mine[j]||{si:i,k:sl.id,x:(R()-.5)*40,y:(R()-.5)*40,cd:0,tg:null};m.sl=sl;keep.push(m)}});
 // 有時效的召喚物（幽魂、小蜘蛛）留著，直到時間到
 for(const m of G.Mn)if(m.l!=null&&G.slots.includes(m.sl))keep.push(m);
 G.Mn=keep;
}
export const spdB=()=>P.aspd+(P.el_spd&&G.elU?P.el_spd:0)+(G.burn?50:0)+(S.hero==='blood'&&(G.bst||0)>=80?P.blood_spd:0);
const spE=ef=>ef.spd+(ef.bspd&&G.bossUp?ef.bspd:0)+(ef.lspd&&G.hp<G.mhp*0.5?ef.lspd:0);
export function cdOf(sl){const ef=sl.ef,xs=spE(ef)+(SK[sl.id].tags[0]==='minion'?P.mn_spd:0),f0=SK[sl.id].tags[0];
 if(P.ksf_ring&&f0==='ring')return 0.6/(1+(spdB()+xs)/100);if(P.ksf_trig&&SK[sl.id].pas)return 0.05;return SK[sl.id].cd*(TOWER.has(sl.id)?1:ef.cd)/(1+(spdB()+xs)/100)*(1-Math.min(60,P.cdr)/100)}
// 聖域：光環打到敵人時回血（跟擊殺回復共用每秒 2% 的上限）
function sanct(ef,n){if(!ef.sanct||!n||G.khb>=kcap())return;const v=Math.min(G.mhp*0.001*ef.sanct*n,kcap()-G.khb);G.khb+=v;heal(v)}
// 觸發技能：hurt 受傷、kill 擊殺、crit 暴擊、cast 施放 6 次；G.tg 記錄這局有哪些觸發要檢查
const HURT_MAX=3;
const TRIG={counter:'hurt',frostarmor:'hurt',vengeance:'hurt',deathburst:'kill',critbolt:'crit',combo:'cast'};
export function trig(kind,x,y,e,amt){
 for(const sl of G.slots){if(TRIG[sl.id]!==kind||sl.id==='vengeance'||(sl.tc||0)>G.t)continue;
  if(sl.id==='deathburst'&&R()*100>=25+P.trig_ch)continue;
  fireTrig(sl,x,y,e)}
 if(kind==='hurt')G.vg=(G.vg||0)+amt;
}
export function fireTrig(sl,x,y,e){
 const sk=SK[sl.id],ef=sl.ef,am=Math.sqrt(Math.max(0.25,1+(P.area+ef.area)/100));sl.tc=G.t+cdOf(sl);
 const n=ef.retrig&&R()*100<ef.retrig?2:1;let ok=false;
 for(let k=0;k<n;k++)switch(sl.id){
  case 'counter':{const r=sk.rad*am;around(0,0,r,o=>{hit(o,sk.base,sl,ef);ok=true});if(P.mu_counter)for(let j=0;j<8;j++)proj(sl,j*Math.PI/4,420,0.6,{bm:0.5,pr:1});if(!G.silent)G.Fx.push({k:'ring',x:0,y:0,r,c:'#ffb3a8',t:0,l:0.25,f:1});break}
  case 'frostarmor':{const r=sk.rad*am;around(0,0,r,o=>{o.ch=3;if(o.k!==2){o.frE=own(o.frE,o.frz>G.t,ef,'frsh');o.frz=G.t+1}hit(o,sk.base,sl,ef);ok=true});if(!G.silent)G.Fx.push({k:'ring',x:0,y:0,r,c:'#9fe8ff',t:0,l:0.35,f:1});break}
  case 'deathburst':{const r=sk.rad*am;around(x,y,r,o=>{hit(o,sk.base,sl,ef);ok=true});if(!G.silent)G.Fx.push({k:'pop',x,y,r,c:'#ff9f0a',t:0,l:0.25,f:1});break}
  case 'critbolt':{if(!e)break;const hs=new Set(),pts=[[e.x,e.y]];let t=e,c=sk.n0+ef.chain+P.chain;
   while(t&&c-->0){hs.add(t);pts.push([t.x,t.y]);hit(t,sk.base,sl,ef);ok=true;t=nearest(t.x,t.y,200,hs)}if(!G.silent&&pts.length>1)G.Fx.push({k:'line',pts,c:'#ffd60a',t:0,l:0.18});break}
  case 'vengeance':{const r=sk.rad*am,b=sk.base*(1+6*Math.min(1,(G.vg||0)/G.mhp));G.vg=0;around(0,0,r,o=>{hit(o,b,sl,ef);ok=true});if(!G.silent)G.Fx.push({k:'ring',x:0,y:0,r,c:'#bf5af2',t:0,l:0.4,f:1});break}
  case 'combo':{if(!G.E.length)break;for(let j=0;j<sk.n0+ef.proj;j++){const o=G.E[Math.floor(R()*G.E.length)];if(o.hp>0){G.Del.push({x:o.x,y:o.y,r:sk.rad*am,t:0.3,b:sk.base,sl,c:'#ffd60a'});ok=true}}break}
 }
 if(ok&&P.trig_cd)for(const o of G.slots)if(o!==sl&&o.cd>0)o.cd-=P.trig_cd;
 return ok;
}
const PULSE=new Set(['slash','whirl','frostcleave','thunderstomp','flamespin','reaper']);
// 施放：計數（疊勢）、脈衝（以你為中心的技能 0.4 秒後再爆一次）
export function cast(sl,i){
 // 迴刃：第 4 次近戰環範圍放大；亂舞：一次命中 5 名以上
 const big=P.ring4&&SK[sl.id].tags[0]==='ring'&&((sl.nc||0)+1)%4===0?P.ring4:0,h0=G.hc;P.area+=big;const ok=cast0(sl,i);P.area-=big;if(!ok)return false;
 sl.mob=G.hc-h0>=5;if(P.tt_dur)for(const o of G.Tt)if(o.sl===sl&&!o.td){o.td=1;o.t*=1+P.tt_dur/100}
 sl.nc=(sl.nc||0)+1;const sk=SK[sl.id],ef=sl.ef;
 if(ef.hpc)G.hp-=G.hp*ef.hpc/100;
 // 共振：其他技能施放時跟著施放（佇列裡的施放不再連動，避免無限連鎖）
 if(!G.inKq)for(const o of G.slots)if(o!==sl&&o.ef.tlink&&G.kq.length<4&&R()*100<o.ef.tlink*Math.min(1,2/(SK[o.id].cd||1)))G.kq.push(o);
 if(!sk.pas&&G.tg.cast)for(const o of G.slots)if(o.id==='combo'&&(o.cc=(o.cc||0)+1)>=Math.max(2,Math.round(6*o.ef.cd/(1+spE(o.ef)/100)))){o.cc=0;fireTrig(o,0,0,null)}
 if(ef.pulse&&PULSE.has(sl.id))G.Del.push({x:0,y:0,r:sk.rad*Math.sqrt(Math.max(0.25,1+(P.area+ef.area)/100)),t:0.4,b:sk.base*0.5*ef.pulse,sl,c:'#64d2ff',pz:1,nf:1});
 return true;
}
// 範圍爆發後：重力把敵人拉向中心、殘留地面、脈衝再爆一次
function afterBlast(x,y,r,b,sl,pz){const ef=sl.ef;
 if(ef.pull)around(x,y,r*1.4,e=>{if(e.k!==2){e.x+=(x-e.x)*0.35;e.y+=(y-e.y)*0.35}});
 if(ef.linger)G.Gr.push({x,y,r,t:1.5,tk:0,b:b*0.3*ef.linger,sl,c:1});
 if(ef.pulse&&!pz)G.Del.push({x,y,r,t:0.4,b:b*0.5*ef.pulse,sl,c:'#64d2ff',pz:1,nf:1})}
// 投射物：分岔、回返、螺旋、追蹤都看 p.sl.ef
const proj=(sl,a,sp,l,o)=>G.Pj.push(Object.assign({x:0,y:0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:l*sl.ef.prng,pr:3+P.pierce+sl.ef.pierce,cn:P.chain+sl.ef.chain,sl,hit:new Set(),sw:R()<0.5?1:-1},o));
function cast0(sl,i){
 const sk=SK[sl.id],ef=sl.ef,f0=sk.tags[0],one=P.ksf_curse&&f0==='curse'||P.ksf_aura&&f0==='aura';
 // 咒王、唯一光環：只有第一個同形態的技能生效，範圍 ×2
 if(one&&G.slots.find(o=>SK[o.id].tags[0]===f0)!==sl)return false;
 const am=Math.sqrt(Math.max(0.25,1+(P.area+ef.area)/100))*(one?2:1),cdm=P.ksf_curse&&f0==='curse'?2:1;
 if(sk.pas){const t=nearest(0,0,300);return fireTrig(sl,t?t.x:0,t?t.y:0,t)}
 switch(sl.id){
 // 光環：每次施放就是一次跳動
 case 'fireaura':case 'frostaura':{const r=sk.rad*am*(1+P.aura_r/100);sl.ar=r;let n=0;around(0,0,r,e=>{if(sl.id==='frostaura')e.ch=Math.max(e.ch,0.8);if(sl.id==='fireaura'&&P.mu_fireaura){e.ig=3;e.igd=Math.max(e.igd||0,sk.base*sl.lvm*0.6)}hit(e,sk.base,sl,ef);if(sl.evo&&sl.id==='frostaura'&&(sl.nc||0)%6===5&&e.k!==2)e.frz=Math.max(e.frz||0,G.t+0.8);n++});
  if(n&&sl.evo&&(sl.nc||0)%6===5)G.Del.push({x:0,y:0,r:r*1.2,t:0.1,b:sk.base*4,sl,c:sl.id==='frostaura'?'#9fe8ff':'#ff7a45',pz:1});sanct(ef,n);return n>0}
 case 'stormaura':{const r=sk.rad*am*(1+P.aura_r/100);sl.ar=r;const c=[];around(0,0,r,e=>c.push(e));if(!c.length)return false;const n=Math.min(c.length,times(sk.n0*Math.max(1,am)));// 範圍變大，同時電擊的敵人也變多
  for(let j=0;j<n;j++){const e=c.splice(c.reduce((b,o,k)=>o.hp<c[b].hp?k:b,0),1)[0];hit(e,sk.base,sl,ef);if(!G.silent)G.Fx.push({k:'line',pts:[[0,0],[e.x*0.5+(R()-.5)*30,e.y*0.5+(R()-.5)*30],[e.x,e.y]],c:'#ffd60a',t:0,l:0.15})}sanct(ef,n);return true}
 // 詛咒
 case 'weak':case 'rot':{const r=sk.rad*am,T=G.t+sk.dur*(1+P.dur/100)*(1+(ef.cdur||0)/100)*cdm;let n=0;
  around(0,0,r,e=>{n++;if(sl.id==='weak'){e.cuT=T;e.cuE=1+0.3*(1+P.curse_eff/100)*ef.cfx}else{e.rtT=T;e.rtS=sl}if(ef.doom){e.dm=ef.doom;e.cuT=Math.max(e.cuT||0,T)}hit(e,sk.base,sl,ef)});
  if(n&&!G.silent)G.Fx.push({k:'ring',x:0,y:0,r,c:sl.id==='weak'?'#bf5af2':'#7ee081',t:0,l:0.35});return n>0}
 case 'mark':{let b=null;for(const e of G.E)if(e.hp>0&&e.x*e.x+e.y*e.y<420*420&&!(e.mkT>G.t)&&(!b||e.k>b.k||e.k===b.k&&e.hp>b.hp))b=e;if(!b)return false;
  b.mkT=G.t+sk.dur*(1+P.dur/100)*(1+(ef.cdur||0)/100)*cdm;b.mkS=sl;if(ef.doom){b.dm=ef.doom;b.cuT=Math.max(b.cuT||0,b.mkT)}hit(b,sk.base,sl,ef);return true}
 // 散射一半機率先瞄射程內的遠程怪，不然遠程英雄會一直被牠們消耗
 case 'shot':{let t=null;if(R()<0.5){let bd=320*320;for(const e of G.E)if(e.ty==='rng'&&e.hp>0){const d=e.x*e.x+e.y*e.y;if(d<bd){bd=d;t=e}}}t=t||nearest(0,0,480);if(!t)return false;const n=sk.n0+P.proj+ef.proj+(S.hero==='twin'&&tr(2)?3:0);let N1=n,bm=1;if(P.ks_onearrow){bm=1+0.4*(n-1);N1=1}const ev=sl.evo?2:0,a0=Math.atan2(t.y,t.x),spr=ef.all?6.283*(N1-1)/N1:Math.min(1.4,0.13*(N1-1));
  for(let j=0;j<(ev?N1*2:N1);j++){const a=a0+(j>=N1?Math.PI:0)+(N1>1?-spr/2+spr*(j%N1)/(N1-1):0);G.Pj.push({x:0,y:0,vx:Math.cos(a)*480,vy:Math.sin(a)*480,l:1.1*ef.prng,pr:3+ev+P.pierce+ef.pierce,cn:P.chain+ef.chain,sl,hit:new Set(),rt:P.mu_shot?1:0,bm})}return true}
 case 'chain':{let t=nearest(0,0,320);if(!t)return false;let hitS=new Set(),again=sl.evo?1:0;const pts=[[0,0]],n1=1+sk.n0+P.chain+ef.chain;let n=n1;
  while(t&&n-->0){hitS.add(t);pts.push([t.x,t.y]);const px=t.x,py=t.y;hit(t,sk.base,sl,ef);
   if(P.mu_chain){const x2=nearest(px,py,120,hitS);if(x2){hitS.add(x2);hit(x2,sk.base*0.7,sl,ef);G.Fx.push({k:'line',pts:[[px,py],[x2.x,x2.y]],c:'#9fd8ff',t:0,l:0.18})}}
   t=nearest(px,py,170,hitS);if(again&&(!t||!n)){again=0;n=n1;hitS=new Set([hitS.size>1?[...hitS].pop():null]);t=nearest(px,py,170,hitS)}}
  G.Fx.push({k:'line',pts,c:'#9fd8ff',t:0,l:0.18});return true}
 case 'nova':{const r=sk.rad*am;around(0,0,r,e=>{hit(e,sk.base,sl,ef);if(sl.evo&&e.k!==2){e.frE=own(e.frE,e.frz>G.t,ef,'frsh');e.frz=Math.max(e.frz||0,G.t+0.5)}});if(sl.evo)G.Del.push({x:0,y:0,r,t:0.35,b:sk.base,sl,c:'#e6fbff',pz:1});if(P.mu_nova)for(let j=0;j<6;j++){const a=j*Math.PI/3+R();G.Pj.push({x:0,y:0,vx:Math.cos(a)*420,vy:Math.sin(a)*420,l:0.7,pr:1,cn:0,sl,hit:new Set(),bm:0.5})}G.Fx.push({k:'ring',x:0,y:0,r,c:'#9fe8ff',t:0,l:0.35});afterBlast(0,0,r,sk.base,sl);return true}
 case 'slash':{const r=sk.rad*am;if(sl.evo)G.Del.push({x:0,y:0,r:r*1.4,t:0.2,b:sk.base*0.6,sl,c:'#ff8f7a',pz:1});around(0,0,r,e=>hit(e,sk.base,sl,ef));if(P.mu_slash){around(0,0,r*1.8,e=>{if(Math.hypot(e.x,e.y)>r)hit(e,sk.base*0.5,sl,ef)});G.Fx.push({k:'arc',x:0,y:0,r:r*1.8,c:'#ffb3a8',t:0,l:0.2})}G.Fx.push({k:'arc',x:0,y:0,r,c:'#ffb3a8',t:0,l:0.2});return true}
 case 'rain':{const n=(sk.n0+ef.proj)*(sl.evo?2:1);if(!G.E.length)return false;for(let j=0;j<n;j++){const e=G.E[Math.floor(R()*G.E.length)];if(e.hp>0)G.Del.push({x:e.x,y:e.y,r:sk.rad*am,t:0.5,b:sk.base,sl,c:'#ff9f0a',fire:P.mu_rain>0})}return true}
 case 'meteor':{const e=nearest(0,0,420);if(!e)return false;G.Del.push({x:e.x,y:e.y,r:sk.rad*am,t:0.8,b:sk.base,sl,c:'#ff453a'});
  if(P.mu_meteor)for(let j=0;j<4;j++){const o=G.E[Math.floor(R()*G.E.length)];G.Del.push({x:o.x,y:o.y,r:sk.rad*am*0.6,t:0.8+R()*0.4,b:sk.base*0.35,sl,c:'#ff453a'})}return true}
 case 'boomer':{const t=nearest(0,0,420);if(!t)return false;const n=sk.n0+P.proj+ef.proj,a0=Math.atan2(t.y,t.x),spr=ef.all?6.283*(n-1)/n:Math.min(1.2,0.2*(n-1));
  for(let k=sl.evo?3:1;k--;)for(let j=0;j<n;j++)proj(sl,a0+k*2.094+(n>1?-spr/2+spr*j/(n-1):0),380,0.85,{pr:999,rt:1,bo:1,bm:k?0.6:1});return true}
 case 'spike':{const t=nearest(0,0,380);if(!t)return false;const n=sk.n0+P.proj+ef.proj,d=Math.hypot(t.x,t.y)||1,ux=t.x/d,uy=t.y/d,r=sk.rad*am;
  for(let j=0;j<n;j++){const s=40+j*r*1.5;G.Del.push({x:ux*s,y:uy*s,r:r*(0.8+0.4*j/n),t:0.08+0.07*j,b:sk.base,sl,c:'#d1d1d6',sp:1});if(sl.evo)for(const q of[-0.6,0.6]){const c=Math.cos(q),i=Math.sin(q);G.Del.push({x:(ux*c-uy*i)*s,y:(ux*i+uy*c)*s,r:r*(0.8+0.4*j/n),t:0.08+0.07*j,b:sk.base*0.6,sl,c:'#d1d1d6',sp:1})}}return true}
 case 'cloud':{const r=sk.rad*am;const c=[];around(0,0,280,e=>c.push(e));if(!c.length)return false;const e=c[Math.floor(R()*c.length)];
  if(sl.evo)G.Del.push({x:e.x,y:e.y,r:r*1.8,t:0.25,b:sk.base*0.5,sl,c:'#ffd60a',pz:1});
  around(e.x,e.y,r,o=>hit(o,sk.base,sl,ef));if(!G.silent){G.Fx.push({k:'line',pts:[[e.x+(R()-.5)*40,e.y-190],[e.x+(R()-.5)*16,e.y-90],[e.x,e.y]],c:'#ffd60a',t:0,l:0.2});G.Fx.push({k:'ring',x:e.x,y:e.y,r,c:'#ffd60a',t:0,l:0.25,f:1})}
  afterBlast(e.x,e.y,r,sk.base,sl);return true}
 // 站著不動時，腳下那塊火會慢慢擴大到 3.5 倍
 case 'trail':{const r=sk.rad*am;if(!G.mvg){const o=G.Gr.find(g=>g.sl===sl&&Math.hypot(g.x,g.y)<r*0.6);if(o){o.t=Math.max(o.t,sk.dur*(1+P.dur/100));o.r=Math.min(r*3.5,o.r+r*0.12);return true}}
  G.Gr.push({x:0,y:0,r,t:sk.dur*(1+P.dur/100),tk:0,b:sk.base,sl,c:1});return true}
 case 'dash':{const t=nearest(0,0,300);if(!t)return false;const d=Math.hypot(t.x,t.y)||1,L=Math.min(d+30,220),ux=t.x/d,uy=t.y/d,r=sk.rad*am;
  const W=G.aw/2-16,H=G.ah/2-16,hx=-G.ax,hy=-G.ay,mx=Math.max(-W,Math.min(W,hx+ux*L))-hx,my=Math.max(-H,Math.min(H,hy+uy*L))-hy;
  for(const e of G.E){if(e.hp<=0)continue;const s=Math.max(0,Math.min(1,(e.x*mx+e.y*my)/(mx*mx+my*my||1))),qx=e.x-mx*s,qy=e.y-my*s;if(qx*qx+qy*qy<(r+e.r)**2)hit(e,sk.base,sl,ef)}
  if(!G.silent)G.Fx.push({k:'beam',pts:[[0,0],[mx,my]],c:'#fffdf5',t:0,l:0.22});shiftW(mx,my);
  if(!G.inDc){G.inDc=1;G.slots.forEach((o,j)=>{if(o!==sl&&o.ef.dcast)for(let c=times(o.ef.dcast);c>0;c--)cast(o,j)});G.inDc=0}return true}
 // 第二批：近戰環
 case 'whirl':{const r=sk.rad*am*(sl.evo?1.2:1),b=sk.base*(G.mvg?1.5:1);let n=0;around(0,0,r,e=>{hit(e,b,sl,ef);n++});if(n&&!G.silent)G.Fx.push({k:'arc',x:0,y:0,r,c:'#e5e5ea',t:0,l:0.15});if(sl.evo&&(sl.nc||0)%4===3)for(let j=0;j<6;j++)proj(sl,G.t+j*1.047,460,0.7,{bm:3.2,pr:2+P.pierce+ef.pierce});return n>0}
 case 'quake':{const r=sk.rad*am;let n=0;around(0,0,r,e=>{n++;hit(e,sk.base,sl,ef);if(e.k!==2&&e.hp>0){const d=Math.hypot(e.x,e.y)||1;e.x+=e.x/d*40;e.y+=e.y/d*40}});if(!n)return false;
  G.Del.push({x:0,y:0,r:r*1.5,t:0.3,b:sk.base*0.5,sl,c:'#c9a26b'});G.Fx.push({k:'ring',x:0,y:0,r,c:'#c9a26b',t:0,l:0.3});return true}
 case 'frostcleave':{const r=sk.rad*am,t=nearest(0,0,r+40);if(!t)return false;const a=Math.atan2(t.y,t.x),ux=Math.cos(a),uy=Math.sin(a);around(0,0,r,e=>{if(e.x*ux+e.y*uy>-e.r)hit(e,sk.base,sl,ef)});
  if(!G.silent)G.Fx.push({k:'arc',x:0,y:0,r,c:'#9fe8ff',t:0,l:0.2,a0:a-Math.PI/2,a1:a+Math.PI/2});return true}
 case 'thunderstomp':case 'reaper':{const r=sk.rad*am;let n=0;around(0,0,r,e=>{n++;hit(e,sk.base,sl,ef);if(sl.id==='reaper'&&e.hp>0&&e.k!==2&&e.hp<e.mhp*0.15){e.hp=0;kill(e,ef)}});
  if(n&&!G.silent)G.Fx.push({k:sl.id==='reaper'?'arc':'ring',x:0,y:0,r,c:sl.id==='reaper'?'#bf5af2':'#ffd60a',t:0,l:0.3});return n>0}
 case 'flamespin':{const r=sk.rad*am;let n=0;around(0,0,r,e=>{hit(e,sk.base,sl,ef);n++});G.Gr.push({x:0,y:0,r:r*0.5,t:1.2,tk:0,b:sk.base,sl,c:1});if(n&&!G.silent)G.Fx.push({k:'arc',x:0,y:0,r,c:'#ff7a45',t:0,l:0.2});return true}
 // 第二批：投射物（n 是基本數量＋投射物加成）
 case 'homing':case 'icelance':case 'fireball':case 'venom':case 'spear':case 'barrage':case 'shadowknife':{
  const t=nearest(0,0,sl.id==='spear'?560:440);if(!t)return false;const a0=Math.atan2(t.y,t.x),xp=P.proj+ef.proj;
  const C={homing:[sk.n0+xp+(S.hero==='lamp'&&tr(1)?2:0),1.6,420,1.6,{hm:1}],icelance:[sk.n0+xp,0.15*(xp),620,0.9,{pr:999}],fireball:[sk.n0+xp,0.2*xp,420,1.2,{ex:(sk.rad||55)*am,pr:P.pierce+ef.pierce}],
   venom:[sk.n0+xp,0.9,460,0.8,{}],spear:[sk.n0+xp,0.12*xp,950,0.75,{pr:999}],barrage:[1+times(xp/2),0.25,600,0.8,{}],shadowknife:[sk.n0+xp,0.5,520,0.8,{sk:1}]}[sl.id];
  const n=C[0],spr=ef.all?6.283*(n-1)/n:C[1];for(let j=0;j<n;j++){const a=a0+(n>1?-spr/2+spr*j/(n-1):(sl.id==='barrage'?(R()-.5)*0.2:0));proj(sl,a,C[2],C[3],Object.assign({},C[4]))}return true}
 // 第二批：光束、連鎖
 case 'searbeam':{const t=nearest(0,0,280);if(!t){sl.bt=null;return false}if(t===sl.bt)sl.br=Math.min(3,(sl.br||1)+0.1);else{sl.bt=t;sl.br=1}const L=280*am,d=Math.hypot(t.x,t.y)||1,ux=t.x/d,uy=t.y/d;around(ux*L/2,uy*L/2,L/2,e=>{const q=e.x*ux+e.y*uy;if(q>=0&&q<=L&&Math.abs(e.x*uy-e.y*ux)<14*am+e.r)hit(e,sk.base*sl.br,sl,ef)});
  // 連鎖：從主目標再跳出去，每跳一次 50% 傷害
  {const hs=new Set([t]);let q=t;for(let c=P.chain+ef.chain;c-->0;){const o=nearest(q.x,q.y,170,hs);if(!o)break;hs.add(o);hit(o,sk.base*sl.br*0.5,sl,ef);if(!G.silent)G.Fx.push({k:'line',pts:[[q.x,q.y],[o.x,o.y]],c:'#ff7a45',t:0,l:0.2});q=o}}
  if(!G.silent)G.Fx.push({k:'beam',pts:[[0,0],[ux*L,uy*L]],c:sl.br>2?'#fff2c0':'#ff7a45',t:0,l:0.22});return true}
 case 'frostchain':{let t=nearest(0,0,320);if(!t)return false;const hs=new Set(),pts=[[0,0]];let n=sk.n0+P.chain+ef.chain,r=sk.rad*am;
  while(t&&n-->0){hs.add(t);pts.push([t.x,t.y]);const x=t.x,y=t.y;around(x,y,r,e=>hit(e,sk.base,sl,ef));if(!G.silent)G.Fx.push({k:'ring',x,y,r,c:'#9fe8ff',t:0,l:0.25,f:1});r*=1.15;t=nearest(x,y,180,hs)}
  G.Fx.push({k:'line',pts,c:'#9fe8ff',t:0,l:0.18});return true}
 case 'vine':{const T=G.t;sl.vn=(sl.vn||[]).filter(e=>{if(e.hp>0)return true;sl.vb=(sl.vb||0)+1;return false});
  if(sl.vb&&sl.vn.length){for(const e of sl.vn)hit(e,sk.base*3*sl.vb,sl,ef);sl.vb=0}else sl.vb=0;
  if(!sl.vn.length||T>sl.vT){const t=nearest(0,0,300);if(!t){sl.vn=[];return false}const hs=new Set([t]);let c=t;const n=sk.n0+P.chain+ef.chain;while(hs.size<n){const o=nearest(c.x,c.y,160,hs);if(!o)break;hs.add(o);c=o}sl.vn=[...hs];sl.vT=T+sk.dur*(1+P.dur/100)}
  for(const e of sl.vn)hit(e,sk.base,sl,ef);if(!G.silent&&sl.vn.length>1)G.Fx.push({k:'line',pts:sl.vn.map(e=>[e.x,e.y]),c:'#7ee081',t:0,l:0.5});return true}
 case 'prism':{const t=nearest(0,0,340);if(!t)return false;hit(t,sk.base,sl,ef);const hs=new Set([t]),pts=[[0,0],[t.x,t.y]];
  for(let j=0;j<sk.n0+P.chain+ef.chain;j++){const o=nearest(t.x,t.y,220,hs);if(!o)break;hs.add(o);hit(o,sk.base*0.7,sl,ef);if(!G.silent)G.Fx.push({k:'line',pts:[[t.x,t.y],[o.x,o.y]],c:'#fff6c0',t:0,l:0.18})}
  G.Fx.push({k:'line',pts,c:'#ffd60a',t:0,l:0.2});return true}
 case 'hook':{let n=sk.n0+times((P.chain+ef.chain)/2),ok=false;const hs=new Set();
  while(n-->0){let t=null,bd=0;for(const e of G.E){if(e.hp<=0||hs.has(e))continue;const d=Math.hypot(e.x,e.y);if(d>90&&d<340&&(!t||d<bd)){t=e;bd=d}}if(!t)t=nearest(0,0,340,hs);if(!t)break;hs.add(t);ok=true;
   const tx=t.x,ty=t.y,d=Math.hypot(tx,ty)||1,k=Math.max(0,(d-40)/d);hit(t,sk.base,sl,ef);around(tx,ty,45,e=>{if(e!==t)hit(e,sk.base*0.5,sl,ef);if(e.k!==2&&e.hp>0){e.x-=tx*k;e.y-=ty*k}});
   if(!G.silent)G.Fx.push({k:'chn',pts:[[0,0],[tx,ty]],c:'#d1d1d6',t:0,l:0.2})}return ok}
 // 第二批：放置型與幽魂（常駐的狼、傀儡、火焰元素不用施放）
 case 'turret':case 'ballista':case 'spider':case 'totem':{const n0=sk.n0+(P.ksf_totem?2:0),n=Math.max(1,n0+P.minion+ef.minion);G.Tt=G.Tt.filter(o=>o.sl!==sl);
  for(let j=0;j<n;j++){const a=j*6.283/n+G.slots.indexOf(sl)*0.7,d=n>1?34:0;G.Tt.push({x:Math.cos(a)*d,y:Math.sin(a)*d,ox:Math.cos(a)*d,oy:Math.sin(a)*d,sl,t:sk.dur*(1+P.dur/100)*(P.ksf_totem?2:1),cd:0.2+j*0.1,tt:sl.id==='totem'?undefined:sl.id,bm:j<n0?1:0.4})}return true}
 case 'wisps':{if(!nearest(0,0,420))return false;const n=Math.max(1,sk.n0+P.minion+ef.minion);for(let j=0;j<n;j++)G.Mn.push({k:'wisp',sl,l:4,x:(R()-.5)*20,y:(R()-.5)*20,cd:0,tg:null});return true}
 case 'rift':{let b=null,bc=-1;for(let j=0;j<6&&G.E.length;j++){const c=G.E[Math.floor(R()*G.E.length)];if(c.hp<=0||Math.hypot(c.x,c.y)>380)continue;let k=0;around(c.x,c.y,120,()=>k++);if(k>bc){bc=k;b=c}}
  if(!b)return false;G.Tt.push({x:b.x,y:b.y,sl,t:sk.dur*(1+P.dur/100),cd:0,rf:1});const mine=G.Tt.filter(o=>o.sl===sl);if(mine.length>2)G.Tt.splice(G.Tt.indexOf(mine[0]),1);return true}
 case 'blackhole':{const t=nearest(0,0,360);if(!t)return false;const r=sk.rad*am,T=sk.dur*(1+P.dur/100);G.Gr.push({x:t.x,y:t.y,r,t:T,T,tk:0,b:sk.base,sl,bh:1});return true}
 case 'mirror':{const os=G.slots.map((o,j)=>[o,j]).filter(([o])=>o!==sl&&o.id!=='mirror'&&!NOCAST(o.id)&&!PLACED.has(o.id)&&!SK[o.id].pas);let ok=false;
  for(let k=0;k<2&&os.length;k++){const[o,j]=os.splice(Math.floor(R()*os.length),1)[0];const c=Object.assign({},o,{as:'mirror',ef:eff(o,sl),nc:Math.max(o.nc||0,sl.nc||0),kc:Math.max(o.kc||0,sl.kc||0)});ok=cast0(c,j)||ok}
  if(ok&&!G.silent)G.Fx.push({k:'portal',x:0,y:0,r:34,c:'#bf5af2',t:0,l:0.35});return ok}
 case 'poison':{if(!G.E.length)return false;
  // 深淵行者：刻痕越多毒池越多，其中一池落在最近的敵人腳下
  const wk=S.hero==='walk';const r=sk.rad*am*(sl.evo?1.2:1);for(let n=(wk?1+Math.floor(marks()/4):1)*(sl.evo?2:1);n--;){const e=wk&&!n&&nearest(0,0,400)||G.E[Math.floor(R()*G.E.length)];const T=sk.dur*(1+P.dur/100)*(P.mu_poison?2:1);G.Gr.push({x:e.x,y:e.y,r,r0:r,t:T,T,gw:P.mu_poison>0,tk:0,b:sk.base,sl})}return true}
 }
 return false;
}

export function step(dt){if(G.mkW){G.mkW=0;saveMark()}if(G.rnW){G.rnW=0;saveRun()}
 const g=G;g.t+=dt;g.lt+=dt;if(g.bossUp)g.bT=(g.bT||0)+dt;const hp0=g.hp;
 // 歸墟基石：蝕命每秒扣 1% 生命；時之裂隙每 20 秒把生命拉回 5 秒前
 if(P.ksa3)g.hp-=g.mhp*0.01*dt;
 if(P.ksa6){g.hh=g.hh||[];if((g.hhT=(g.hhT||0)+dt)>=1){g.hhT=0;g.hh.push(g.hp/g.mhp);if(g.hh.length>5)g.hh.shift()}if((g.rift=(g.rift||0)+dt)>=20){g.rift=0;const v=g.hh[0]*g.mhp;if(v>g.hp){g.hp=v;if(!g.silent)g.Fx.push({k:'portal',x:0,y:0,r:60,c:'#5cf0e6',t:0,l:0.6})}}}
 // 每層 LAYER 秒後出現首領，擊敗才會下潛；首領在場時不再生成敵人，難度也不上升
 if(!g.bossUp&&g.lt>=LAYER){g.bossUp=1;if(P.boss_stop)g.stT=g.t+Math.min(8,P.boss_stop);const fin=g.Lend&&g.L>=g.Lend;g.bossN=fin&&g.T>=10||g.p_twin?2:1;
  const nm=fin&&MAPS[g.m].boss;
  for(const s of g.slots)if(s.ef.tboss)for(let k=0;k<3;k++)g.kq.push(s);
  for(let i=0;i<g.bossN;i++){const b=spawn('boss');b.lb=1;b.act=fin&&MAPS[g.m].fin?0:actOf(g.m,g.L);b.mvs=movesOf(b.act,fin);b.bt=firstMv()+i*2;if(nm)b.nm=i?nm+'・影':nm;if(fin&&MAPS[g.m].fin&&!i){b.fin=1;b.hp=b.mhp*=1.5}}{const a=g.E.find(e=>e.lb),T=nm?(g.bossN>1?nm+' ×2':nm):'首領現身';if(hooks.bossFx)hooks.bossFx(T,a&&a.act&&BMV[a.act]?BMV[a.act].mv:nm?'最終首領':'擊敗才能下潛');else toast(T,'#ff453a',1)}sfx('boss')}
 g.d=(g.L-1-g.dl)+0.5*Math.min(1,g.lt/LAYER);
 if(g.trans>0)g.trans-=dt;
 // 英雄機制
 if(S.hero==='ash'){if(P.f_ever){g.burn=1;g.emb=P.emb_keep}else if(g.burn>0&&(g.burn-=dt)<=0){g.burn=0;g.emb=P.emb_keep+(P.f_ash?5:0)}
  if(P.emb_boss&&g.bossUp&&(g.ebT=(g.ebT||0)+dt*P.emb_boss/10)>=1){g.ebT=0;gainEmb(1)}}
 if(S.hero==='twin')phase(dt);
 g.khb=Math.max(0,(g.khb||0)-kcap()*dt);g.lb=Math.max(0,(g.lb||0)-g.mhp*0.04*dt);
 let hm=1,tk=1;
 if(S.hero==='ash'){tk*=1-Math.min(0.6,0.04*(P.f_pass?embOrb():g.emb));if(g.burn){hm*=(P.f_ever?2:P.f_ash?6:2)+P.burn_more/100;tk*=1-Math.min(80,P.burn_dr)/100}}
 let md=0;// 月相的減傷
 if(S.hero==='twin'){const k=P.twin_both?0.8:1;if(g.sunOn)hm*=(1+((P.f_sun?1.8:1.4)+P.sun_more/100)*k)*(1+P.sun_ramp*(g.sk||0)/100);if(g.moonOn){md=Math.min(0.8,((P.f_moon?0.7:0.5)+P.moon_dr/100)*k);tk*=1-md}if(P.f_sun)tk*=1.25;if(P.f_moon)hm*=2;hm*=1+P.ph_ramp*Math.min(10,g.pn2||0)/100}
 if(S.hero==='lamp'&&tr(2)){hm*=(1+lampN()*(10+P.lamp_gem)/100)*(P.f_undy&&g.lpB>g.t?1.3:1);tk*=1-0.035*lampN()}
 if(S.hero==='sleep'){const n=mareN(),q=Math.min(10,n);hm*=1+(P.mare_all*Math.min(20,n)+(tr(2)?8*q:0))/100;tk*=1-Math.min(0.6,q*((tr(2)?5:0)+P.mare_dr)/100)}
 if(S.hero==='walk'){const n=marks(),q=P.f_fade?g.t%12:99;hm*=(1+n*((tr(2)?15:0)+P.wk_dmg)/100)*(q<6?2:1);tk*=1-Math.min(0.6,n*((tr(2)?5:0)+P.wk_dr)/100);g.hid=q<2}
 // 血誓者：血誓每層傷害更多、受傷更少；背水看失去的生命
 if(S.hero==='blood'){g.bst=Math.max(0,(g.bst||0)-(g.bossUp?-P.vow_boss:Math.max(0,3-P.vow_keep)+(P.f_sea?g.bst*0.1:0))*dt);if(!P.f_sea)g.bst=Math.min(g.bst,100+P.blood_cap);g.mBst=Math.max(g.mBst||0,vowN());
  hm*=(1+g.bst*VOW/100)*(1+((tr(1)?0.5:0)+P.low_max/100)*(P.f_low?1:1-g.hp/g.mhp))*(1+P.vow_pay/100);tk*=1-Math.min(0.25,g.bst*0.002);
  const vk=Math.min(20,Math.floor(vowN()/10));if(P.vow_hp&&vk!==g.vk){const o=1+vowHp();g.vk=vk;const f=(1+vowHp())/o;g.mhp*=f;g.hp*=f}
  if(P.last_stand&&g.hp<g.mhp*0.3&&(g.lsT||0)<=g.t){g.lsT=g.t+20;g.inv=g.t+P.last_stand;toast('絕境','#ff375f')}}
 tk*=P.x_taken*(1-Math.min(25,g.sdr||0)/100)*(1+(g.vul||0)/100);if(!g.mvg)tk*=1-0.3*g.slots.reduce((a,s)=>Math.max(a,s.ef.still||0),0);if(!g.surge)tk*=1-Math.min(50,P.calm_dr)/100;
 g.hm=hm;
 // 英雄覺醒（歸墟之下第 25 層）
 if(P.awk){const sl=g.slots.find(s=>s.id===HE[S.hero].sig)||g.slots[0];
  if(S.hero==='lamp'){if((g.awT=(g.awT||0)+dt)>=8){g.awT=0;g.swp=0}
   if(g.swp!=null){const a=g.swp,b=a+dt*5;g.swp=b>=6.283?null:b;for(const e of g.E)if(e.hp>0){let q=Math.atan2(e.y,e.x);if(q<0)q+=6.283;if(q>=a&&q<b)hit(e,SK.homing.base*20,sl,sl.ef)}
    if(!g.silent)g.Fx.push({k:'ray',x:0,y:0,r:900,a0:b,c:'#ffd60a',t:0,l:0.18})}}
  if(S.hero==='ash'&&g.burn>0&&(g.awT=(g.awT||0)+dt)>=0.5){g.awT=0;around(0,0,140,e=>hit(e,SK.orb.base*4,sl,sl.ef));if(!g.silent)g.Fx.push({k:'ring',x:0,y:0,r:140,c:'#ff9f0a',t:0,l:0.3,f:1})}
  if(S.hero==='walk'&&g.E.length&&(g.awT=(g.awT||0)+dt)>=10){g.awT=0;for(let j=marks();j--;){const e=g.E[Math.floor(R()*g.E.length)];g.Del.push({x:e.x,y:e.y,r:75,t:0.3+j*0.06,b:SK.poison.base*8,sl,c:'#5f86ff',nf:1})}}
  if(S.hero==='sleep'&&(g.awT=(g.awT||0)+dt)>=20){g.awT=0;for(const e of g.E)if(e.hp>0&&e.k!==2)doze(e,2);if(!g.silent)g.Fx.push({k:'lvl',x:0,y:0,r:420,c:'#7fd3ff',t:0,l:0.8})}
  if(S.hero==='twin'&&(g.awT=(g.awT||0)+dt)>=10){g.awT=0;for(let j=0;j<16;j++)proj(sl,j*Math.PI/8,520,1.0,{pr:99,bm:3});if(!g.silent)g.Fx.push({k:'lvl',x:0,y:0,r:200,c:'#ffd60a',t:0,l:0.5})}
  if(S.hero==='blood'&&vowN()>=(P.f_sea?200:100+P.blood_cap)&&(g.awT=(g.awT||0)+dt)>=2){g.awT=0;g.bst*=P.f_sea?0.8:0.5;around(0,0,180,e=>hit(e,SK.slash.base*12,sl,sl.ef));if(!g.silent){g.Fx.push({k:'ring',x:0,y:0,r:180,c:'#ff375f',t:0,l:0.4,f:1});g.shake=Math.max(g.shake,10)}}}
 // 生成：深淵潮每 90 秒的最後 30 秒
 const per=g.T>=8?60:90,surge=!g.bossUp&&(clock()%per)>=per-(g.T>=8?25:30);if(surge&&!g.surge)toast('深淵潮','#ff453a',1);g.surge=surge;
 const[cr,cw]=crowd(g.d,g.T,g.mv.cnt);g.cw=cw;// 首領戰只來少量小怪：靠擊殺累積的效果不會斷，場面還是以首領為主
 g.spawnAcc+=dt*cr*(g.bossUp?BOSS_CROWD:surge?1+Math.min(1,(g.d/3)**2):1);
 // 場上滿了：新來的併進現有的敵人，變大變強，最多併 6 次
 while(g.spawnAcc>=1){g.spawnAcc--;if(g.E.length<CAP)spawn();else{const o=g.E[Math.floor(R()*g.E.length)];if(!o.k&&o.hp>0&&o.ty!=='lure'&&(o.mg||0)<6){const f=1/(1+(o.mg||0));o.mg=(o.mg||0)+1;o.hp+=o.mhp*f;o.mhp*=1+f;o.xp*=1+f;o.w*=1+f;o.dmg*=1.12;o.r+=2.3}}}
 if(!g.bossUp&&(g.eliteT-=dt)<=0){g.eliteT=20/(1+g.mv.elite);spawn('elite')}
 if(g.Fx.length>220)g.Fx.splice(0,g.Fx.length-220);
 if(!g.still)heroMove(dt);
 buildGrid();
 const es=P.x_enemyspd,stopT=P.ks_stop&&(g.t%15)<2||(g.stT||0)>g.t,cc=P.dot_crit&&!P.ks_venom?1+Math.min(100,P.dot_crit)/100*Math.min(1,(5+P.crit)/100)*(50+P.critm)/100:1,dk=e=>cc*(e.hp<e.mhp*0.5?1+P.dot_low/100:1);let elU=0;let sur=0,dmgIn=0;const cz=g.cz,hb=(k,v)=>{cz[k]=(cz[k]||0)+v;g.di[k]=(g.di[k]||0)+v};for(const k in cz)cz[k]*=Math.pow(0.5,dt/2);
 for(const e of g.E){
  if(e.hp<=0)continue;e.age+=dt;if(e.k)elU=1;
  if(e.ig>0){e.ig-=dt;e.iga=Math.min(10,(e.iga||0)+dt);dotHit(e,e.igd*(1+P.ig_ramp/100*e.iga)*dk(e)*dt,'_ig');if(e.hp<=0){kill(e,null);continue}}
  else e.iga=0;
  if(e.psT>g.t){dotHit(e,e.psd*e.psN*dk(e)*dt,'_ps');if(e.hp<=0){kill(e,null);continue}}
  if(e.bdT>g.t){dotHit(e,e.bdd*(e.bdN||1)*dk(e)*dt,'_bd');if(e.hp<=0){kill(e,null);continue}}
  if(e.reg)e.hp=Math.min(e.mhp,e.hp+e.mhp*e.reg*dt);
  if(e.ch>0)e.ch-=dt;if(e.sh>0)e.sh-=dt;if(e.fl>0)e.fl-=dt;
  if(e.rtT>g.t&&(e.rtK=(e.rtK||0)+dt)>=0.5){e.rtK=0;if(e.rtS.as||g.slots.includes(e.rtS)){hit(e,SK.rot.base*0.5,e.rtS,e.rtS.ef);if(e.hp<=0)continue}}
  if(stopT||e.frz>g.t||e.slp>g.t)continue;
  if(e.fin&&!(e.wkT>g.t))finBoss(e,dt);
  if(e.k===2&&!e.enr&&e.age>(g.T>=5?45:60)){e.enr=1;e.dmg*=2;e.spd*=1.5;toast('首領狂暴','#ff453a',1)}
  if(e.enr&&(e.sum=(e.sum||0)+dt)>5){e.sum=0;adds(6)}
  if(e.k&&bossAct(e,dt))continue;
  const d=Math.hypot(e.x,e.y)||1;if(d<160)sur++;
  const stop=14+e.r;
  if(P.ks_thorn&&d<=stop+2){dotHit(e,g.mhp*0.4*dt*(1+P.dmg/100),'_th');e.fl=.05;if(e.hp<=0){kill(e,null);continue}}
  if(e.ty==='rng'&&d<230&&(e.fcd-=dt)<=0){e.fcd=2.5;const bs=g.T>=7?240:170;g.Bo.push({x:e.x,y:e.y,vx:-e.x/d*bs,vy:-e.y/d*bs,dmg:e.dmg*0.84})}
  // 自爆怪貼身後點燃 0.5 秒引信，原地爆炸；英雄走開就能躲掉
  if(e.fz!=null){if((e.fz-=dt)<=0){if(d<e.r+44){const v=e.dmg*3;dmgIn+=v;hb('bomb',v)}e.hp=0;g.shake=Math.max(g.shake,8);g.Fx.push({k:'ring',x:e.x,y:e.y,r:44,c:'#ff9f0a',t:0,l:0.3,f:1,en:1});burst(e.x,e.y,'#ff9f0a',8)}continue}
  if(d>stop){const v=e.spd*es*(e.ch>0?0.7:1)*(P.mu_weak&&e.cuT>g.t?0.6:1)*(P.ps_slow&&e.psT>g.t?1-Math.min(0.4,P.ps_slow*e.psN/100):1)*(e.ty==='rng'&&d<230?0.6:1)*dt;const mv=Math.min(v,d-stop);e.x-=e.x/d*mv;e.y-=e.y/d*mv}
  else if(e.ty==='bomb')e.fz=0.5;
  else{const v=e.dmg*dt*(e.cuT>g.t?0.8:1);dmgIn+=v;hb(e.k===2?'boss':'contact',v)}
 }
 g.sur=sur;g.elU=elU;
 for(const z of g.Hz){z.t-=dt;if(z.dmg&&z.x*z.x+z.y*z.y<z.r*z.r){const v=z.dmg*dt;dmgIn+=v;hb('fire',v)}}
 g.Hz=g.Hz.filter(z=>z.t>0);
 {const v=stepTl(dt);if(v){dmgIn+=v;if(g.tlE)hb('elite',g.tlE);if(v>g.tlE)hb('boss',v-g.tlE)}}
 // 環繞火球可以擋下遠程彈
 const obs=[];for(const sl of g.slots)if(sl.ob)for(const o of sl.ob)obs.push(o);
 for(const b of g.Bo){if(stopT)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x*b.x+b.y*b.y<196){const v=b.dmg*(1-Math.min(60,P.rng_dr)/100);dmgIn+=v;hb('ranged',v);b.dead=1}else for(const o of obs)if((o[0]-b.x)**2+(o[1]-b.y)**2<196){b.dead=1;break}}
 g.Bo=g.Bo.filter(b=>!b.dead&&!outA(g,b,0));
 for(const e of g.E){if(e.hp<=0)continue;around(e.x,e.y,e.r,o=>{if(o===e)return;const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy)||.01,ov=e.r+o.r-d;if(ov>0){const p=ov*0.6;e.x+=dx/d*p;e.y+=dy/d*p}});clampE(g,e,e.r)}
 // 深淵侵蝕：第 20 層起
 const ero=Math.max(0,g.d-20);g.ero=ero;
 const red=armorRed(Math.max(0,P.armor+P.sur_arm*Math.min(25,sur)-ero*4));
 if(g.blast){const[b,c]=g.blast;g.blast=null;const s=g.slots[0];around(0,0,200,e=>hit(e,b,s,s.ef));if(!g.silent)g.Fx.push({k:'ring',x:0,y:0,r:200,c,t:0,l:0.4,f:1})}
 // 天賦減傷：各自有上限，相乘
 const tdr=(1-Math.min(40,P.en_dmg)/100)*(1-Math.min(20,P.mn_dr*mnN())/100)*(g.hp>g.mhp*0.8?1-Math.min(40,P.full_dr)/100:1)*(g.aur?1-Math.min(40,P.aura_dr)/100:1)*(P.block&&g.t%10<Math.min(3,P.block)?0:1);
 let taken=g.inv>g.t||g.hid?0:dmgIn*(1-red)*tk*tdr;if(md&&P.moon_store)g.mst=(g.mst||0)+taken*md/(1-md);
 if(g.sh>0){const a=Math.min(g.sh,taken);g.sh-=a;taken-=a}
 if(taken>0)g.htT=g.t;
 if(P.reflect&&taken>0&&(g.rfT||0)<g.t){g.rfT=g.t+1;const s=g.slots[0];around(0,0,130,e=>hit(e,SK[s.id].base*P.armor*P.reflect/100,s,s.ef));if(!g.silent)g.Fx.push({k:'ring',x:0,y:0,r:130,c:'#d6d6dc',t:0,l:0.25,f:1})}
 if(P.cd_pulse&&(g.cpT=(g.cpT||0)+dt)>=8){g.cpT=0;for(const s of g.slots)if(s.cd>0)s.cd-=P.cd_pulse}
 if(!g.god)g.hp-=taken;g.dmgIn=taken;
 g.thr=g.thr*0.98+0.02*(taken/dt/g.mhp);
 heal(g.mhp*(0.006+(regenEff()+(g.moonOn?P.moon_regen:0)+Math.min(2,g.sreg||0))/100)*P.x_regen*(g.T>=2?0.7:1)*Math.max(0,1-ero*0.08)*dt);
 // 提燈人「回光」：每層一次；「不滅燈」改成每 30 秒一次
 if(S.hero==='lamp'&&g.hp>0&&g.hp<g.mhp*0.3&&(P.f_undy?(g.lpT||0)<=g.t:g.lpL!==g.L)){g.lpL=g.L;g.lpT=g.t+30;g.lpB=g.t+10;heal(g.mhp*(0.3+P.lamp_heal/100));if(P.lamp_inv)g.inv=g.t+P.lamp_inv;toast('回光','#ffd60a')}
 if(g.hp<=0&&P.cheat_death&&!g.cheated){g.cheated=true;g.hp=g.mhp*0.5*(g.chp||1);toast('不死之誓','#ff453a')}
 if(g.hp<=0&&P.f_oath&&g.bst>=20&&(g.oaT||0)<=g.t){g.oaT=g.t+30;g.hp=g.mhp*Math.min(0.8,0.2+g.bst*0.005);g.bst=0;toast('不死之誓','#ff453a')}
 if(g.hp<=0){endRun();return}
 // 技能
 g.slots.forEach((sl,i)=>{
  if(sl.id==='orb'){const sk=SK.orb,ef=sl.ef;const n=sk.n0+ef.orb+P.orb_bonus+embOrb();const am=Math.sqrt(Math.max(.25,1+(P.area+ef.area)/100));const rr=20+(sk.rad*am*(P.mu_orb?1.8:1)-20)*(0.5+0.5*Math.sin(g.t*2)),spd=3.4*(1+(spdB()+spE(ef))/100)/ef.cd*(P.mu_orb?0.7:1);
   sl.ob=[];sl.oz=am;for(let j=0;j<(sl.evo?n*2:n);j++){const out=j>=n,a=(out?-1:1)*g.t*spd+j*6.283/n,q=out?rr*0.6+sk.rad*am*0.9:rr;const ox=Math.cos(a)*q,oy=Math.sin(a)*q;sl.ob.push([ox,oy]);
    around(ox,oy,18*am,e=>{const hk=out?1000+i*64+j:i*16+j;if((e.hc[hk]||0)<g.t){e.hc[hk]=g.t+0.45*ef.cd;hit(e,out?sk.base*0.6:sk.base,sl,ef)}})}
   return}
  // 第二批軌道技能：[半徑倍率, 轉速, 命中半徑, 同一敵人命中間隔]
  // 冷卻時間改算在轉速：同一敵人的命中間隔比一圈短，只改間隔沒有作用；暗月會一直蓋著敵人，間隔才有用
  const OB={bladestorm:[1,6,12,0.3],frostorb:[1,2.4,16,0.45],ballorb:[1,2,18,0.4],voidmoon:[1,0.9,44,0.35]}[sl.id];
  if(OB){const sk=SK[sl.id],ef=sl.ef,am=Math.sqrt(Math.max(.25,1+(P.area+ef.area)/100)),n=sk.n0+ef.orb+P.orb_bonus,rr=sk.rad*am,sm=1+(spdB()+spE(ef))/100,spd=OB[1]*sm/(sl.id==='voidmoon'?1:ef.cd);
   sl.ob=[];sl.oz=am;sl.oc=sl.id;for(let j=0;j<n;j++){const a=g.t*spd+j*6.283/n,ox=Math.cos(a)*rr,oy=Math.sin(a)*rr;sl.ob.push([ox,oy]);
    if(sl.id==='voidmoon')around(ox,oy,90*am,e=>{if(e.k===2)return;const dx=ox-e.x,dy=oy-e.y,d=Math.hypot(dx,dy)||1;if(d>10){const v=Math.min(d,90*dt);e.x+=dx/d*v;e.y+=dy/d*v}});
    around(ox,oy,OB[2]*am,e=>{const hk=i*16+j;if((e.hc[hk]||0)<g.t){e.hc[hk]=g.t+OB[3]*ef.cd/(sl.id==='voidmoon'?sm:1);hit(e,sk.base,sl,ef);
     if(sl.id==='ballorb'){const o=nearest(e.x,e.y,150,new Set([e]));if(o){hit(o,sk.base*0.6,sl,ef);if(!g.silent)g.Fx.push({k:'line',pts:[[e.x,e.y],[o.x,o.y]],c:'#ffd60a',t:0,l:0.15})}}}})}
   if(sl.id==='voidmoon')for(const e of g.E)if(e.k===2&&e.hp>0&&Math.hypot(e.x,e.y)<rr&&(e.hc[i*16+15]||0)<g.t){e.hc[i*16+15]=g.t+1.2/n*ef.cd/sm;hit(e,sk.base,sl,ef)}
   if(sl.id==='frostorb'&&(sl.st=(sl.st||0)-dt)<=0){sl.st=ef.cd/sm;for(const[x,y]of sl.ob){const a=Math.atan2(y,x);proj(sl,a,380,0.6,{x,y,pr:1+P.pierce+ef.pierce})}}
   return}
  // 旋轉光束：兩道反向的光束
  if(sl.id==='beam'){const sk=SK.beam,ef=sl.ef,am=Math.sqrt(Math.max(.25,1+(P.area+ef.area)/100)),L=sk.rad*am,a=g.t*1.5*(1+(spdB()+spE(ef))/100),nb=2+Math.ceil(ef.orb/2),bs=Array.from({length:nb},(_,j)=>a+j*6.283/nb);sl.bm=[bs,L];
   for(const b of bs){const ux=Math.cos(b),uy=Math.sin(b);around(ux*L/2,uy*L/2,L/2,e=>{const s=e.x*ux+e.y*uy;if(s<0||s>L)return;if(Math.abs(e.x*uy-e.y*ux)<12+e.r&&(e.hc[99+i]||0)<g.t){e.hc[99+i]=g.t+0.2*ef.cd;hit(e,sk.base,sl,ef)}})}return}
  if(sl.id==='skel'){const sk=SK.skel;for(const m of g.Mn){if(m.si!==i)continue;
    if(!m.tg||m.tg.hp<=0||R()<dt*2)m.tg=nearest(m.x,m.y,500);
    if(m.cd>0)m.cd-=dt;
    if(m.tg){const dx=m.tg.x-m.x,dy=m.tg.y-m.y,d=Math.hypot(dx,dy)||1;if(d>m.tg.r+6){const v=Math.min(170*dt,d);m.x+=dx/d*v;m.y+=dy/d*v}else if(m.cd<=0){m.cd=cdOf(sl);const tg=m.tg;hit(tg,sk.base,sl,sl.ef);
     // 骷髏揮砍會掃到目標身旁的敵人
     around(tg.x,tg.y,sl.evo?46:34,e=>{if(e!==tg)hit(e,sk.base*(sl.evo?0.8:0.4),sl,sl.ef)});if(sl.evo&&!g.silent)g.Fx.push({k:'arc',x:tg.x,y:tg.y,r:46,c:'#ffe9a8',t:0,l:0.18});if(P.mu_skel){around(tg.x,tg.y,40,e=>{if(e!==tg)hit(e,sk.base*0.5,sl,sl.ef)});G.Fx.push({k:'ring',x:tg.x,y:tg.y,r:40,c:'#6cf2a0',t:0,l:0.2,f:1})}}}
    else{m.x*=0.98;m.y*=0.98}}return}
  if(PERM.has(sl.id))return;
  if(SK[sl.id].pas){if(TRIG[sl.id]==='hurt'&&(sl.tc||0)+(sl.id==='vengeance'?0:HURT_MAX-SK[sl.id].cd)<=g.t&&nearest(0,0,SK[sl.id].rad))fireTrig(sl,0,0,null);return}
  if(sl.ef.ttime&&(sl.tt2=(sl.tt2||0)+dt)>=sl.ef.ttime){sl.tt2=0;cast(sl,i)}
  sl.cd-=dt;if(sl.cd<=0){let ok=false;sl.cr=0;for(let c=times(sl.ef.cast);c>0;c--)ok=cast(sl,i)||ok;if(ok&&P.vow_pay&&(g.vpT||0)<=g.t&&g.hp>g.mhp*0.1){g.vpT=g.t+0.5;g.hp-=g.mhp*0.01}sl.cd=sl.cdm=ok?(P.echo&&R()*100<Math.min(50,P.echo)?0.1:cdOf(sl)*(sl.mob?1-Math.min(60,P.mob_cd)/100:1)):0.2;if(ok&&sl.cr)sl.cd-=Math.min(sl.cd/2,sl.cr)}
 });
 // 圖騰慢慢跟上英雄，每次射出 3 發會穿透的火彈
 for(const o of g.Tt){o.t-=dt;o.cd-=dt;
  // 第二批：砲塔、弩砲、蛛巢不會跟著走
  if(o.tt){const as=(1+(spdB()+spE(o.sl.ef))/100)/o.sl.ef.cd;if(o.cd>0)continue;
   if(o.tt==='spider'){o.cd=0.5/as;g.Mn.push({k:'spi',sl:o.sl,bm:o.bm,l:5,x:o.x,y:o.y,cd:0,tg:null});continue}
   const tg=nearest(o.x,o.y,o.tt==='ballista'?460:300);if(!tg)continue;const tg2=o.sl.evo&&nearest(o.x,o.y,300,new Set([tg]));const a=Math.atan2(tg.y-o.y,tg.x-o.x),xp=Math.floor((P.proj+o.sl.ef.proj)/2);
   if(o.tt==='turret'){o.cd=0.45/as;for(const a of tg2?[Math.atan2(tg.y-o.y,tg.x-o.x),Math.atan2(tg2.y-o.y,tg2.x-o.x)]:[Math.atan2(tg.y-o.y,tg.x-o.x)])for(let j=0;j<=xp;j++)proj(o.sl,a+(j-xp/2)*0.15,560,0.6,{x:o.x,y:o.y,bm:o.bm,pr:P.pierce+o.sl.ef.pierce,cn:2+P.chain+o.sl.ef.chain})}
   else{o.cd=0.9/as;for(let j=0;j<=xp;j++)proj(o.sl,a+(j-xp/2)*0.1,720,0.75,{x:o.x,y:o.y,bm:o.bm,pr:999})}continue}
  if(o.rf){if(o.cd<=0){o.cd=0.18/(1+(spdB()+spE(o.sl.ef))/100);const n=3+times((P.proj+o.sl.ef.proj)/2);const tg=nearest(o.x,o.y,260);if(!tg){const d=Math.hypot(o.x,o.y);if(d>60){o.x-=o.x/d*80*dt;o.y-=o.y/d*80*dt}}for(let j=0;j<n;j++){proj(o.sl,tg&&!o.sl.ef.all?Math.atan2(tg.y-o.y,tg.x-o.x)+(R()-.5)*0.3:R()*Math.PI*2,380,0.7,{x:o.x,y:o.y})}}continue}
  const qx=o.x-o.ox,qy=o.y-o.oy,d=Math.hypot(qx,qy);if(d>50){o.x-=qx/d*90*dt;o.y-=qy/d*90*dt}
  if(o.cd<=0){const tg=nearest(o.x,o.y,320);if(tg){o.cd=0.7*o.sl.ef.cd/(1+(spdB()+spE(o.sl.ef))/100);const a=Math.atan2(tg.y-o.y,tg.x-o.x);for(const s of[-0.2,0,0.2])proj(o.sl,a+s,420,0.8,{x:o.x,y:o.y,bm:o.bm,pr:2+P.pierce+o.sl.ef.pierce})}}}
 g.Tt=g.Tt.filter(o=>o.t>0&&g.slots.includes(o.sl));
 // 第二批召喚物
 for(const m of g.Mn){if(!m.k||m.k==='skel')continue;const sl=m.sl,ef=sl.ef;if(m.l!=null)m.l-=dt;if(m.cd>0)m.cd-=dt;
  if(m.k==='golem'||m.k==='fireelem'){const sk=SK[m.k],am=Math.sqrt(Math.max(.25,1+(P.area+ef.area)/100)),tg=nearest(0,0,m.k==='fireelem'?260:170);
   const gx=tg?tg.x*(m.k==='golem'?0.7:1):(m.k==='golem'?30:-30),gy=tg?tg.y*(m.k==='golem'?0.7:1):-20,dx=gx-m.x,dy=gy-m.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,(m.k==='golem'?150:210)*dt);m.x+=dx/d*v;m.y+=dy/d*v;
   if(m.cd<=0&&tg){m.cd=cdOf(sl);const r=sk.rad*am;around(m.x,m.y,r,e=>{hit(e,sk.base,sl,ef);if(m.k==='golem')e.ch=2*(1+P.dur/100)});if(sl.evo)g.Del.push({x:m.x,y:m.y,r:r*1.5,t:0.3,b:sk.base*0.7,sl,c:'#9fe8ff',pz:1});
    if(m.k==='fireelem')g.Gr.push({x:m.x,y:m.y,r:r*0.5,t:1,tk:0,b:sk.base*0.6,sl,c:1});if(!g.silent)g.Fx.push({k:'ring',x:m.x,y:m.y,r,c:m.k==='golem'?'#9fe8ff':'#ff7a45',t:0,l:0.25,f:1})}continue}
  if(m.k==='mare'){if(!m.tg||m.tg.hp<=0||R()<dt*2)m.tg=nearest(m.x,m.y,500);if(!m.tg)continue;
   const dx=m.tg.x-m.x,dy=m.tg.y-m.y,d=Math.hypot(dx,dy)||1,v=Math.min(240*dt,d);if(d>m.tg.r+8){m.x+=dx/d*v;m.y+=dy/d*v;continue}
   if(m.cd<=0){m.cd=0.8/(1+(spdB()+P.mn_spd)/100);const b=SK.skel.base*MAREB*(1+P.mare_dmg/100)*(P.f_many?0.5:1)*(P.f_lord?3*(1+0.2*(g.lord||0)):1);
    around(m.tg.x,m.tg.y,(P.f_lord?60:34)*(1+P.mare_area/100),e=>hit(e,b*(e.k?1+P.mare_boss/100:1)*(e===m.tg?1:0.5),sl,ef))}continue}
  const wolf=m.k==='wolves';if(!m.tg||m.tg.hp<=0||R()<dt*2)m.tg=nearest(m.x,m.y,wolf?500:400);
  if(!m.tg){if(wolf){m.x*=0.97;m.y*=0.97}continue}
  const dx=m.tg.x-m.x,dy=m.tg.y-m.y,d=Math.hypot(dx,dy)||1,sp=wolf?280:m.k==='wisp'?320:200;
  if(d>m.tg.r+6){const v=Math.min(sp*dt,d);m.x+=dx/d*v;m.y+=dy/d*v;continue}
  if(m.k==='wisp'){const wr=sl.evo?65:45;around(m.x,m.y,wr,e=>hit(e,SK.wisps.base*(m.re?0.7:1),sl,ef));if(sl.evo&&!m.re){m.re=1;m.l=Math.max(m.l||0,1.5);m.tg=null;m.x*=0.6;m.y*=0.6}else m.l=0;if(!g.silent)g.Fx.push({k:'ring',x:m.x,y:m.y,r:wr,c:'#bf5af2',t:0,l:0.25,f:1});continue}
  if(m.cd<=0){m.cd=wolf?cdOf(sl):0.5;const tg=m.tg,b=SK[wolf?'wolves':'spider'].base*(m.bm||1);hit(tg,b,sl,ef);if(wolf)around(tg.x,tg.y,36,e=>{if(e!==tg)hit(e,b*0.5,sl,ef)})}}
 g.Mn=g.Mn.filter(m=>m.l==null||m.l>0);
 g.inKq=1;for(const sl of g.kq.splice(0)){const j=g.slots.indexOf(sl);if(j<0||NOCAST(sl.id)||SK[sl.id].pas)continue;if((sl.kqT||0)>g.t)g.kq.push(sl);else{sl.kqT=g.t+0.1;cast(sl,j)}}g.inKq=0;
 if(taken>0){g.slots.forEach((sl,j)=>{if(sl.ef.hcast&&(sl.hct||0)<g.t){sl.hct=g.t+1/sl.ef.hcast;cast(sl,j)}});if(g.tg.hurt)trig('hurt',0,0,null,taken)}
 for(const p of g.Pj){const pe=p.sl.ef;
  if(pe.spiral){p.ph=(p.ph||0)+dt;const w=7*Math.cos(p.ph*9)*(p.sw||1)*dt,c=Math.cos(w),s=Math.sin(w),vx=p.vx;p.vx=vx*c-p.vy*s;p.vy=vx*s+p.vy*c}
  if((pe.home||p.hm)&&!p.bk){const nt=nearest(p.x,p.y,p.hm?300:180,p.hit);if(nt){const sp=Math.hypot(p.vx,p.vy),a=Math.atan2(p.vy,p.vx),b=Math.atan2(nt.y-p.y,nt.x-p.x);let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));const na=a+Math.max(-4*dt,Math.min(4*dt,d));p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp}}
  // 迴旋刃與回返：飛到盡頭後朝英雄折返
  if(p.bk){const d=Math.hypot(p.x,p.y)||1,sp=Math.hypot(p.vx,p.vy);p.vx=-p.x/d*sp;p.vy=-p.y/d*sp;if(d<14)p.l=0}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if((pe.ret||p.rt)&&!p.bk&&outA(g,p,0)){p.l=0;p.x-=p.vx*dt;p.y-=p.vy*dt}
  if(p.l<=0&&p.rt&&!p.bo){p.rt=0;p.vx=-p.vx;p.vy=-p.vy;p.l=1.1;p.hit=new Set();p.pr=Math.max(p.pr,1)}
  else if(p.l<=0&&!p.bk&&(p.bo||pe.ret)){p.bk=1;p.l=3;if(pe.ret)p.bm=(p.bm||1)*pe.ret;p.hit=new Set();p.pr=Math.max(p.pr,p.bo?999:1)}
  if(p.l<=0)continue;
  let tgt=null;around(p.x,p.y,5+(pe.psz||0),e=>{if(!tgt&&!p.hit.has(e))tgt=e});
  if(tgt){p.hit.add(tgt);hit(tgt,SK[p.sl.id].base*(p.bm||1),p.sl,p.sl.ef);
   if(p.sl.evo&&!p.ev&&p.sl.id==='icelance'){p.ev=1;g.Del.push({x:tgt.x,y:tgt.y,r:60*Math.sqrt(Math.max(.25,1+(P.area+pe.area)/100)),t:0.05,b:SK.icelance.base*0.3*(p.bm||1),sl:p.sl,c:'#9fe8ff',pz:1})}
   if(p.sl.evo&&!p.ev&&(p.hm||p.ex)){p.ev=1;const a=R()*6.283,nw=p.ex?4:3;for(let j=0;j<nw;j++)proj(p.sl,a+j*6.283/nw,400,p.ex?0.5:0.9,{x:p.x,y:p.y,bm:(p.bm||1)*(p.ex?0.5:0.7),ev:1,hm:p.hm,ex:p.ex?p.ex*0.7:0,pr:0,cn:0,fk:1,ec:1,hit:new Set([tgt])})}
   if(p.ex){around(p.x,p.y,p.ex,o=>{if(o!==tgt)hit(o,SK[p.sl.id].base*(p.bm||1)*0.6,p.sl,pe)});afterBlast(p.x,p.y,p.ex,SK[p.sl.id].base,p.sl);if(!g.silent)g.Fx.push({k:'ring',x:p.x,y:p.y,r:p.ex,c:'#ff9f0a',t:0,l:0.25,f:1})}
   if(p.sk)g.Del.push({x:tgt.x+p.vx*0.04,y:tgt.y+p.vy*0.04,r:24,t:0.3,b:SK[p.sl.id].base*0.7*(p.bm||1),sl:p.sl,c:'#bf5af2'});
   if(P.ksa1&&!p.ec&&R()<0.5){const nt=nearest(p.x,p.y,260,p.hit);if(nt){proj(p.sl,Math.atan2(nt.y-p.y,nt.x-p.x),480,0.7,{x:p.x,y:p.y,ec:1,pr:0,cn:0,bm:p.bm,hit:new Set([tgt])})}}
   if(pe.fork&&!p.fk){p.fk=1;const a=Math.atan2(p.vy,p.vx),sp=Math.hypot(p.vx,p.vy);for(const s of[-0.45,0.45])proj(p.sl,a+s,sp,0.6,{x:p.x,y:p.y,bm:(p.bm||1)*0.5*pe.fork,fk:1,pr:0,cn:0,hit:new Set(p.hit)})}
   if(p.pr>0){p.pr--;if(P.pierce_ramp)p.bm=(p.bm||1)*(1+P.pierce_ramp/100)}else if(p.cn>0){p.cn--;const nt=nearest(p.x,p.y,220,p.hit);if(nt){const a=Math.atan2(nt.y-p.y,nt.x-p.x);p.vx=Math.cos(a)*480;p.vy=Math.sin(a)*480;p.l=0.8}else p.l=0}else p.l=0}}
 g.Pj=g.Pj.filter(p=>p.l>0&&!outA(g,p,10));
 for(const d of g.Del){d.t-=dt;if(d.t<=0){around(d.x,d.y,d.r,e=>hit(e,d.b,d.sl,d.sl.ef));if(d.fire)g.Gr.push({x:d.x,y:d.y,r:d.r,t:2,tk:0,b:d.b*0.3,sl:d.sl,c:1});afterBlast(d.x,d.y,d.r,d.b,d.sl,d.pz);g.Fx.push({k:'ring',x:d.x,y:d.y,r:d.r,c:d.c,t:0,l:0.3,f:1})}}
 g.Del=g.Del.filter(d=>d.t>0);
 for(const gr of g.Gr){gr.t-=dt;gr.tk-=dt;
  if(gr.bh||gr.sl.ef.pull&&!gr.c)around(gr.x,gr.y,gr.r*1.3,e=>{const dx=gr.x-e.x,dy=gr.y-e.y,d=Math.hypot(dx,dy)||1;if(d<8)return;const v=Math.min(d,(e.k===2?25:110)*dt);e.x+=dx/d*v;e.y+=dy/d*v});if(gr.gw)gr.r=gr.r0*(1+0.6*(1-gr.t/gr.T));if(gr.tk<=0){gr.tk=0.25;around(gr.x,gr.y,gr.r,e=>{e.grT=g.t+0.4;hit(e,gr.b*0.25,gr.sl,gr.sl.ef)})}}
 g.Gr=g.Gr.filter(x=>x.t>0);
 let guard=0;while(g.expQ.length&&guard++<120){const e=g.expQ.shift();const dm=e.mhp*0.1*(e.dx||1);g.Fx.push({k:'ring',x:e.x,y:e.y,r:70,c:'#ff6b3d',t:0,l:0.25,f:1});
  around(e.x,e.y,70,o=>{if(o.hp<=0)return;const v=dm*(1+P.weaken/100)*(1-o.dr);g.ds._ex=(g.ds._ex||0)+Math.min(v,o.hp);o.hp-=v;o.fl=.08;if(o.hp<=0)kill(o,P.burst_chain?null:0)})}
 g.expQ.length=0;
 g.E=g.E.filter(e=>e.hp>0);
 if(g.rcl){g.rcl=0;recalc()}
 while(g.xp>=xpNeed(g.lv)){g.xp-=xpNeed(g.lv);levelUp()}
 // 血肉堡壘：這一幀的回復全部作廢（換層回滿除外）
 if((P.ksa5||g.p_noheal)&&!g.hpRef&&g.hp>hp0)g.hp=hp0;g.hpRef=0;
}
// 護甲與回復有遞減效果，數值越高效益越低
export const armorRed=a=>0.6*(1-Math.exp(-a/50));
export const regenEff=()=>3*(1-Math.exp(-P.regen/3));
export const CAUSE={contact:'被怪物包圍',ranged:'被遠程怪擊倒',bomb:'被自爆怪炸死',boss:'被首領擊倒',elite:'被精英擊倒',fire:'被火池燒死'};
// 最終首領：血量掉到 2/3、1/3 時換招（彈幕環 → 彈幕加召喚 → 旋轉彈幕）
function finBoss(e,dt){const g=G,ph=e.hp>e.mhp*0.66?0:e.hp>e.mhp*0.33?1:2;
 if(ph!==e.ph){if(e.ph!=null){toast('首領變換型態','#ff453a',1);stagger(e,2);g.shake=Math.max(g.shake,12);g.Fx.push({k:'portal',x:e.x,y:e.y,r:120,c:'#ff2d55',t:0,l:1,f:1,en:1})}e.ph=ph}
 // 出招時彈幕先停，不讓兩邊疊在一起
 if(e.cur||(e.fa=(e.fa||1)-dt)>0)return;
 const shot=(a,s)=>g.Bo.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,dmg:e.dmg*0.42});
 if(ph===0){e.fa=2.4;const a0=R()*6.28;for(let j=0;j<14;j++)shot(a0+j*6.283/14,150)}
 else if(ph===1){e.fa=3.2;const a0=R()*6.28;for(let j=0;j<10;j++)shot(a0+j*6.283/10,170);adds(6,'fast',e.x,e.y)}
 else{e.fa=0.2;e.sp=(e.sp||0)+0.45;for(let j=0;j<3;j++)shot(e.sp+j*2.094,160)}
}
// 打完地圖最後一層的首領：記錄通關、領首通獎勵（這張地圖到目前光譜為止沒領過的都補領），然後結算
export function mapClear(){
 const g=G,h=S.hero,c=mc(h),m=g.m,t=g.T;
 const was=[[m+1,t],[m,t+1]].filter(([a,b])=>a<=MAPN&&b<=TMAX&&!cellOpen(a,b)),nh=mapDone(m)?[]:Object.keys(HE).filter(k=>HE[k].un&&HE[k].un[0]===m&&!hown(k));c[m]=Math.max(c[m],t);
 const got=[];for(let k=0;k<=t;k++){const r=claim(m,k);if(r)got.push(r)}
 const open=was.filter(([a,b])=>cellOpen(a,b)).map(([a,b])=>b===t?MAPS[a].nm:`${MAPS[a].nm} · ${tierName(b)}`);
 if(t===0)storyAdd('m'+m);if(m===MAPN&&t===0)storyAdd('ab');if(m===1&&t<TMAX)storyAdd('t'+(t+1));if(m===MAPN&&t===TMAX)storyAdd('end');
 g.shards+=Math.round(30*m*(1+0.2*t));g.gmat+=Math.round(2*m*(1+0.3*t));g.win={got,open,nh};
 tick('通關','#ffd60a');endRun();
}
export function endRun(){
 const g=G;g.dead=true;S.run=null;const h=S.hero;if(!g.quit)sfx(g.win?'win':'dead');
 const layer=g.L,ob=bestL(h);
 g.offer=null;drawOffer();let sh=(g.shards+3*Math.floor(g.t/60))*(1+P.shard/100)*g.shB*(1+0.1*g.d0)*(1+0.2*g.T);S.dust+=g.dust;S.gmat=(S.gmat||0)+g.gmat;
 let ab=false,abp=false;if(!g.m){S.abyss=S.abyss||{};ab=layer>(S.abyss[h]||0);if(ab)S.abyss[h]=layer;
  // 契約紀錄：帶 n 條契約打到的最深層數（帶越多條，也算進比較少條的紀錄）
  const pr=(S.abP||(S.abP={}))[h]||(S.abP[h]={});if(g.pn&&layer>(pr[g.pn]||0))abp=true;for(let k=1;k<=g.pn;k++)pr[k]=Math.max(pr[k]||0,layer)}
 const rec=layer>ob;if(rec)sh+=50*(layer-ob);sh=Math.floor(sh);
 S.shards+=sh;S.best[h]=Math.max(ob,layer);
 const ohl=hlv(h),otr=traitN(h),otp=(g.otp??talPts(h));S.hxp[h]=(S.hxp[h]||0)+g.t/60*(1+0.1*layer)*chase(h);
 const ft=recordRun(g,h,h==='walk'?marks():0);
 let cz='contact';for(const k in g.cz)if(g.cz[k]>g.cz[cz])cz=k;
 // 牌組經驗：用這副牌組打完一局 +1，每 5 分鐘再 +1
 let dkU=null;if(g.dki>=0){const d=decks(h)[g.dki],l0=deckLv(d);d.xp+=1+Math.floor(g.t/300);dkU={i:g.dki,lv:deckLv(d),up:deckLv(d)>l0}}
 g.sko=g.enc=null;g.oq=[];if(hooks.drawSk)hooks.drawSk();
 LAST={sl:g.slots.map(s=>s.id),su:[...new Set(g.slots.flatMap(s=>s.sup))],ft,mkd:g.mkd,ds:g.ds,di:g.di,ev:g.ev,dkU,t:clock(),layer,lv:g.lv,k:g.kills,sh,dust:g.dust,gmat:g.gmat,boss:g.bossKill,unl:g.newUnl,rec,quit:g.quit,cause:g.win||g.quit?'':CAUSE[cz],win:g.win,m:g.m,T:g.T,ab,abp,pn:g.pn,hup:hlv(h)>ohl,ntr:HE[h].pt.slice(otr,traitN(h)).map(x=>x[0]),tp:talPts(h)-otp,ipt:impCap(h)-(g.oic||0)};
 save();hooks.showOv();
}

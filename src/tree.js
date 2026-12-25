'use strict';
import './state.js';
import { ML, hlv, imp, lit, ringCap } from './save.js';
import { DLV, DOMAIN, FIMP, bothN, dimp } from './domain.js';
import { abBest, mapDone } from './maps.js';
import { COND, ENTRY, FIXK, FORMT, KS2, MIX, NOTE, ROLE, STARU } from './notes.js';
import { SEC, W8, secAng } from './sectors.js';
import { HE, HOLE, REF_MAX, SK, SU } from './skills.js';
import { TN as TGN, descStat, num, plus } from './text.js';
import { cn, mulberry } from './util.js';
import { AFF, CL_AFF, GATE_OPT, GATE_REQ, GLYPH, GLYPH_MAX, IMPT, KS5, KSF, KSA, LUMO, MAST, MAST5, REF_LUM, SECAFF, TAGCL, glyphR, holeMul } from './talents.js';

// ================= 天賦樹產生（星軌版型 v5） =================
// 星軌：4 圈環軌 ＋ 8 條放射，每個點自己選一種星輝，連接所有扇區
// 星座：一圈小星圍著中心節點。中心連兩顆星＝可以穿過去；只連一顆＝在盡頭，效果較強
export const BAND=[[165,410],[450,780],[820,1170],[1210,1600],[1640,2040]];
export const TR=[430,800,1190,1620];
// 產生完整棵樹後，扇區整體往外推 CORE，空出核心旁的本命星域
export const CORE=160;
const TN=[2,4,5,6],SPN=2;// 每扇區的環軌點數、每一環的放射點數
// 每個扇區半邊的星座位置：[離放射的比例, 徑向比例]，另一半鏡射；CROSS 起的格子靠近扇區邊界，會連到隔壁扇區
const CELLS=[[[.55,.55]],[[.62,.25],[.62,.75]],[[.3,.5],[.75,.24],[.75,.76]],[[.27,.5],[.74,.22],[.74,.78]],[[.2,.3],[.45,.74],[.79,.22],[.79,.78]]];
export const ORB=[38,42,45,48,50],MSM=[4,4,5,5,5];
// 各扇區的特殊內容：星座效果、轉化、分岔、質變技能
export const SPX=[
 {conv:['焚鋼',[['cv_pf',1]]],fork:[['狂刃之路',[['x_near',1.3],['aspd',10]]],['守刃之路',[['armor',10],['hp%',15]]]],mu:['slash']},
 {conv:['疾勢',[['cv_spd',1]]],fork:[['速射之路',[['aspd',20]]],['重弩之路',[['x_proj',1.3],['aspd',-10]]]],mu:['shot']},
 {conv:['霜焰',[['cv_fc',1]]],fork:[['烈陽之路',[['dmg_fire',40],['ignite',15]]],['寒月之路',[['dmg_cold',40],['chill',20]]]],mu:['orb','nova','chain']},
 {conv:['蝕元',[['cv_ec',1]]],fork:[['疫潮之路',[['explode',12]]],['蝕骨之路',[['dmg_chaos',40],['weaken',5]]]],mu:['poison']},
 {conv:['骨軍',[['cv_mn',1]]],fork:[['萬骸之路',[['minion',2]]],['精骸之路',[['dmg_minion',60]]]],mu:['skel']},
 {conv:['鋼化',[['cv_armor',1]]],fork:[['鐵壁之路',[['armor',20]]],['生生之路',[['regen',0.5]]]],mu:[]},
 {conv:['時之力',[['cv_cdr',1]]],fork:[['迅時之路',[['cdr',10],['aspd',10]]],['遲暮之路',[['late',80]]]],mu:['rain']},
 {conv:['運化',[['cv_shard',1]]],fork:[['豪運之路',[['crit',10],['critm',40]]],['財運之路',[['shard',40],['bossdrop',30]]]],mu:['meteor']},
];
export const MUT={orb:['離心軌道','環繞火球：軌道半徑 ×1.8・轉速 −30%'],shot:['回力鏢','散射：飛到盡頭後折返・去回都命中'],chain:['分岔閃電','連鎖閃電：每次命中分岔到旁邊 1 名敵人・70% 傷害'],nova:['冰棘','冰環：同時射出 6 根冰棘・各 50% 傷害'],slash:['雙月斬','環斬：多一道 1.8 倍半徑的外環・50% 傷害'],rain:['火毯','火雨：爆炸後留下 2 秒火焰'],skel:['骨爆','骷髏戰士：每次攻擊都爆炸・50% 傷害'],poison:['瘟疫蔓延','毒池：時間 ×2・逐漸擴大到 1.6 倍'],meteor:['流星群','隕石：多 4 顆小隕石・各 35% 傷害'],fireaura:['烈焰之心','灼熱光環：必定點燃'],weak:['虛脫','衰弱詛咒：敵人移動速度 −40%'],counter:['荊棘反彈','反擊新星：同時射出 8 根尖刺・各 50% 傷害']};
// 數量類的數值放大後取整數
export const INTS=new Set(['proj','pierce','chain','minion','socket','orb_bonus','meteor','sklv','ps_cap','mn_grow','free_rr','emb_need','emb_cap','emb_keep','sun_proj','lamp_top','lamp_xs','slp_sp','mare_cap','wk_cap','wk_st']);
// 黑洞雕文不影響的節點
export const NOAURA=new Set(['key','gate','fork','mu','conv','glyph','prism','mast','start','root','res','hero']);
export const N=[],CL=[];
(function genTree(){
 const rnd=mulberry(20261222);const used=new Set();
 const add=o=>{o.id=N.length;o.adj=[];N.push(o);return o};
 const link=(a,b)=>{if(a===b||a.adj.includes(b.id))return;a.adj.push(b.id);b.adj.push(a.id)};
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const words=s=>s.match(/../g);
 const uniq=n=>{let m=n,k=2;while(used.has(m))m=n+'・'+cn(k++);used.add(m);return m};
 const uname=(A,B)=>{for(let i=0;i<40;i++){const n=pick(A)+pick(B);if(!used.has(n)){used.add(n);return n}}return uniq(A[0]+B[0])};
 const sc=(st,f)=>st.map(([k,v])=>[k,FIXK.has(k)||k.startsWith('x_')||k.startsWith('cv_')?v:v*f>=3?Math.round(v*f):Math.round(v*f*100)/100]);
 const near=(c,o)=>c.ent.reduce((b,p)=>((p.x-o.x)**2+(p.y-o.y)**2<(b.x-o.x)**2+(b.y-o.y)**2?p:b));
 NOTE.flat().forEach(n=>used.add(n[0]));KS2.forEach(n=>used.add(n[0]));
 const start=add({x:0,y:0,s:-1,r:0,t:'start',n:'深淵核心',st:[],g:''});
 // 星門之道：環繞核心的一條路
 let pg=start;
 for(let k=0;k<5;k++){const a=-Math.PI/2+k*2*Math.PI/5;const g=add({x:Math.cos(a)*62,y:Math.sin(a)*62,s:-1,r:0,t:'gate',gi:k,n:`第${cn(k+1)}星門`,st:[],g:'門',opts:GATE_OPT[k]});link(pg,g);pg=g}
 // 本命星域的 3 個起點；其餘 12 個放在最後產生，其他節點的編號不變
 for(let k=0;k<3;k++){const a=(112.5+45*k)*Math.PI/180;const h=add({x:Math.cos(a)*34,y:Math.sin(a)*34,s:-1,r:0,t:'hero',hk:'a',hr:k,n:`本命・${cn(k+1)}`,st:[],g:'起'});link(start,h)}
 const ALL=[],RK=[[],[],[],[]];let noteN=0,tkN=0;
 for(let s=0;s<8;s++){
  const sec=SEC[s],sx=SPX[s],a0=secAng(s),suf=sec.suf.split(' '),af=SECAFF[s];
  const root=add({x:Math.cos(a0)*120,y:Math.sin(a0)*120,s,r:0,t:'root',n:`${sec.n}之門`,st:[['lum'+af,1],...ENTRY[s]],g:''});link(start,root);
  const muQ=[...sx.mu];const tagDone={};let bag=[],ni=0;// 主題輪流用，每種出現次數差不多
  for(let k=0;k<5;k++){
   const[r0,r1]=BAND[k],cells=[];
   for(const sd of[-1,1])CELLS[k].forEach((_,j)=>cells.push([sd,j]));
   const free=[...cells];
   const role=new Map();const put=r=>{if(free.length)role.set(free.splice(Math.floor(rnd()*free.length),1)[0],r)};
   // 奇數扇區的第一個星核孔放在第 2 環，一局裡比較點得到
   if(k===1){put('mast0');put('conv');if(s%2)put('glyph')}
   if(k===2){put('key');put('forkA');put('forkB');if(!(s%2))put('glyph')}
   if(k===3){put('keyF');put('mast1');put('prism')}
   if(k===4){put('key5');put('glyph');put('prism')}
   if(k===(s%2?3:2))put('res');
   if(k===2||k===3){const want=k===2?Math.floor(muQ.length/2):muQ.length;for(let q=0;q<want;q++)put('mu')}
   for(const c of cells){
    const[sd,j]=c,[u,v]=CELLS[k][j];
    const rad=r0+(r1-r0)*v+(rnd()-.5)*26,ang=a0+sd*W8/2*u+(rnd()-.5)*26/rad;
    const cx=Math.cos(ang)*rad,cy=Math.sin(ang)*rad;
    if(!bag.length)bag=[...sec.th];let th=bag.splice(Math.floor(rnd()*bag.length),1)[0];const f=1+0.2*k;const ro=role.get(c);let ctr;
    if(ro==='key')ctr={t:'key',n:sec.ks[0],st:sec.ks[1],g:'◆'};
    else if(ro==='keyF'){const K=KSF[s];ctr={t:'key',n:K[0],st:K[1],g:'◆',fd:K[2]}}
    else if(ro==='key5'){const K=KS5[s];ctr={t:'key',n:K[0],st:K[1],g:'◆',kd:K[2]}}
    else if(ro==='mast0'||ro==='mast1'){const ti=ro==='mast0'?0:1;ctr={t:'mast',n:`${sec.n}之精通・${cn(ti+1)}`,st:[],g:'精',opts:[...MAST[s][ti],MAST5[s][ti]]}}
    else if(ro==='glyph')ctr={t:'glyph',n:uniq(`${sec.n}之星核孔`),st:[],g:'核'};
    else if(ro==='conv')ctr={t:'conv',n:uniq(sx.conv[0]),st:sx.conv[1],g:'轉'};
    else if(ro==='forkA'||ro==='forkB'){const fk=sx.fork[ro==='forkA'?0:1];ctr={t:'fork',n:uniq(fk[0]),st:fk[1],g:'岔'}}
    else if(ro==='mu'){muQ.shift();ctr={t:'mu',n:uniq(sec.n+'之質變'),st:[],g:'變'}}
    else if(ro==='res')ctr={t:'res',n:uniq(`${sec.n}之輔星孔`),st:[],g:'輔'};
    else if(ro==='prism')ctr={t:'prism',n:uname(words(th[1]),['稜鏡']),st:[],g:'△'};
    else{const o=NOTE[s][ni++];ctr={t:'note',n:o[0],st:o[2],g:o[1],fs:f};th=sec.th.find(t=>o[2].some(([k])=>k===t[3][0]))||th}
    // 重要天賦一半可以穿過去、一半在盡頭（效果較強）；基石都在盡頭
    const thru=ctr.t==='note'?noteN++%2===0:ctr.t!=='key'&&rnd()<0.5;
    if(ctr.t==='note'){ctr.sm=th[3];if(ctr.fs){ctr.st=sc(ctr.st,ctr.fs*(thru?1.4:1.7));delete ctr.fs}}
    const C=add(Object.assign({x:cx,y:cy,s,r:k+1},ctr));
    // 星座：每顆星只有小效果，點一半有一半的星座效果，點滿才完整並給星輝
    const ci=CL.length;C.cl=ci;
    const m=MSM[k],off=rnd()*6.283,ring=[];
    for(let q=0;q<m;q++){const a=off+q*6.283/m;ring.push(add({x:cx+Math.cos(a)*ORB[k],y:cy+Math.sin(a)*ORB[k],s,r:k+1,t:'star',n:`${C.n}・${cn(q+1)}`,st:sc([[th[3],STARU[s][0],STARU[s][1]][q%3]],1.5*[1.3,1.1,1,1,1][k]),g:'',cl:ci}))}
    ring.forEach((p,q)=>link(p,ring[(q+1)%m]));
    const cst=[];
    // 標籤星座：第 2 環與第 4 環各一座
    if((k===1||k===3)&&C.t==='note'&&!tagDone[k]){tagDone[k]=1;cst.push(k===1?['tlv_'+TAGCL[s][0],2]:['tsk_'+TAGCL[s][1],1])}
    CL.push({c:C.id,nm:C.n+'座',m:[C.id,...ring.map(p=>p.id)],st:cst,af,av:CL_AFF[k]});
    ALL.push({x:cx,y:cy,s,ring:k+1,ent:ring,C,thru,sd,cj:j,cl:CL[ci],f,edge:u>0.5,nm:C.t==='note'?C.n:uname(words(th[1]),suf),out:new Set()});
   }
  }
  // 放射星軌：從扇區入口一路往外
  let pv=root;for(let k=0;k<5;k++){for(let q=1;q<=SPN;q++){const b0=k?TR[k-1]:120,b1=k<4?TR[k]:1960;const nd=track(a0,b0+(b1-b0)*q/(k<4?SPN+1:SPN),s,k+1);link(pv,nd);pv=nd}
   if(k<4){const nd=track(a0,TR[k],s,k+1);nd.rk=k;RK[k][s*TN[k]]=nd;link(pv,nd);pv=nd}}
 }
 // 環狀星軌：每圈頭尾相接，交會點就是放射上的點
 TR.forEach((r,k)=>{const n=8*TN[k];for(let i=0;i<n;i++)if(!RK[k][i]){const s=Math.round(i/TN[k]-0.01)%8;const nd=track(secAng(0)+i*W8/TN[k],r,s,k+1);nd.rk=k;RK[k][i]=nd}
  for(let i=0;i<n;i++)link(RK[k][i],RK[k][(i+1)%n])});
 // 星座接上星軌：每座先接最近的點，再接另一個方向的點
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TK=N.filter(n=>n.t==='small'||n.t==='root');
 const reach=(c,t)=>t.r<=c.ring&&t.r>=c.ring-1;
 const join=(c,t)=>{const p=near(c,t);link(p,t);c.out.add(p)};
 for(const c of ALL){const ts=TK.filter(t=>reach(c,t)).sort((a,b)=>dist(a,c)-dist(b,c)),a=ts[0];join(c,a);
  const b=ts.find(t=>dist(t,c)<330&&((t.x-c.x)*(a.x-c.x)+(t.y-c.y)*(a.y-c.y))<0);if(b)join(c,b)}
 // 交界：相鄰扇區靠邊的星座直接相連
 for(const c of ALL)if(c.sd>0&&c.edge){const d=ALL.find(o=>o.s===(c.s+1)%8&&o.sd<0&&o.ring===c.ring&&o.cj===c.cj),p=near(c,d),q=near(d,p);link(p,q);c.out.add(p);d.out.add(q)}
 // 路口：連線不到 4 條的星軌點，再接旁邊的星座
 for(const t of TK){if(t.t==='root')continue;for(const c of ALL.filter(c=>reach(c,t)&&dist(c,t)<(t.r===5?420:300)).sort((a,b)=>dist(a,t)-dist(b,t))){if(t.adj.length>=4)break;if(!c.ent.some(p=>t.adj.includes(p.id)))join(c,t)}}
 // 星座中心：可穿過的接在兩個出入口之間，盡頭的接在離出入口最遠的星上
 for(const c of ALL){const m=c.ent.length,ex=[...c.out].map(p=>c.ent.indexOf(p)),rd=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,m-d)};
  if(c.thru){let bp=[ex[0],(ex[0]+2)%m];for(const a of ex)for(const b of ex)if(a!==b&&rd(a,b)>=(ex.includes(bp[1])?rd(...bp)+1:1))bp=[a,b];link(c.C,c.ent[bp[0]]);link(c.C,c.ent[bp[1]])}
  else{let b=0,bd=-1;for(let q=0;q<m;q++){const d=Math.min(...ex.map(e=>rd(e,q)));if(d>bd){bd=d;b=q}}link(c.C,c.ent[b])}}
 // 星座效果：靠邊界的用交界主題，其他輪流用扇區的 8 種；優先跟中心的重要天賦呼應，340 內不重複
 const role=st=>Object.keys(ROLE).filter(r=>st.some(([k])=>ROLE[r].flat().includes(k))),usedK=new Map();
 for(const c of ALL){const mix=c.ring>=3&&c.cj===CELLS[c.ring-1].length-1,L=mix?MIX[c.sd>0?c.s:(c.s+7)%8]:COND[c.s],ro=role(c.C.st);
  const cost=K=>2*(usedK.get(K)||0)+(ALL.some(o=>o.kd===K&&dist(o,c)<340)?9:0)-(role(K).some(x=>ro.includes(x))?1:0);
  c.kd=L.reduce((a,b)=>cost(b)<cost(a)?b:a);usedK.set(c.kd,(usedK.get(c.kd)||0)+1);c.cl.st.unshift(...sc(c.kd,c.f*2));c.cl.mix=mix}
 // 蟲洞：成對連通遠方的扇區
 const portal=c=>{const d=Math.hypot(c.x,c.y);const p=add({x:c.x+c.x/d*82,y:c.y+c.y/d*82,s:c.s,r:c.ring,t:'worm',n:uniq(c.nm+'之蟲洞'),st:[['lum'+SECAFF[c.s],1]],g:'◉'});link(p,near(c,p));return p};
 const wpair=(A,B)=>{const a=portal(A),b=portal(B);link(a,b);a.wp=b.id;b.wp=a.id};
 const at=(s,k)=>pick(ALL.filter(c=>c.s===s&&c.ring===k));
 for(let s=0;s<4;s++)wpair(at(s,5),at(s+4,5));
 for(let s=1;s<8;s+=2)wpair(at(s,3),at((s+3)%8,4));
 // 稜鏡：複製最近的重要天賦
 for(const n of N)if(n.t==='prism'){let b=null,bd=1e18;for(const o of N)if(o.t==='note'){const d=(o.x-n.x)**2+(o.y-n.y)**2;if(d<bd){bd=d;b=o}}n.cp=b.id}
 // 星軌點：四種星輝選一種，沒選時是所屬扇區的顏色
 function track(a,r,s,k){return add({x:Math.cos(a)*r,y:Math.sin(a)*r,s,r:k,t:'small',n:`星軌・${cn(++tkN)}`,st:[],g:'',opts:LUMO,od:SECAFF[s]})}
 {const a=247.5*Math.PI/180;const aw=add({x:Math.cos(a)*34,y:Math.sin(a)*34,s:-1,r:0,t:'hero',hk:'w',n:'本命・覺醒',st:[],g:'覺'});link(start,aw)}
 // 初階基石：放在第 2 環星座與放射之間，接在最近的星上
 KS2.forEach(([n,st],s)=>{const sd=s%2?1:-1,a=secAng(s)+sd*W8/2*.27,q=add({x:Math.cos(a)*615,y:Math.sin(a)*615,s,r:2,t:'key',ks2:1,n,st,g:'◆'});
  const p=N.filter(o=>o.t==='star'&&o.s===s&&o.r===2).reduce((b,o)=>dist(o,q)<dist(b,q)?o:b);link(q,p)});
 // 本命星域：三條星路各在一個扇區夾縫，從核心往外排
 {const at=(o,r,a)=>{o.x=Math.cos(a)*r;o.y=Math.sin(a)*r;return o},mk=(hk,k,g,b)=>add({x:0,y:0,s:-1,r:0,t:'hero',hk,hr:k,hb:b,n:`本命・${cn(k+1)}${g}${b?'二':''}`,st:[],g});
  [292.5,22.5,157.5].forEach((d,k)=>{const a=d*Math.PI/180,A=at(N.find(n=>n.hk==='a'&&n.hr===k),102,a),b0=at(mk('b',k,'承',0),148,a-.24),b1=at(mk('b',k,'承',1),148,a+.24),C=at(mk('c',k,'合'),194,a),F=at(mk('f',k,'宿'),246,a);
   for(const b of[b0,b1]){link(A,b);link(b,C)}link(C,F)});
  at(N.find(n=>n.hk==='w'),102,247.5*Math.PI/180);
  for(const n of N)if(n.s>=0){const r=Math.hypot(n.x,n.y),f=(r+CORE)/r;n.x*=f;n.y*=f}
  for(const b of BAND){b[0]+=CORE;b[1]+=CORE}TR.forEach((r,i)=>{TR[i]=r+CORE})}
 const segD=(p,a,b)=>{const x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y)));return Math.hypot(a.x+t*x-p.x,a.y+t*y-p.y)};
 // 補孔：每個扇區第 2、3、5 環各一個星核孔，第 3、4 環各一個輔星孔；放在同一環最空的位置，加在最後，原本節點的編號不變
 for(let s=0;s<8;s++)for(const[t,rs,nm,g]of[['glyph',[2,3,5],'星核孔','核'],['res',[3,4],'輔星孔','輔']])for(const r of rs){
  if(N.some(n=>n.t===t&&n.s===s&&n.r===r))continue;
  let b=null,bd=-1;const[r0,r1]=BAND[r-1],nr=N.filter(n=>Math.abs(n.r-r)<2&&[0,1,7].includes((n.s-s+8)%8));
  for(let i=1;i<8;i++)for(let j=1;j<24;j++){const a=secAng(s)+(j/24-.5)*W8,p={x:Math.cos(a)*(r0+(r1-r0)*i/8),y:Math.sin(a)*(r0+(r1-r0)*i/8)};
   let d=1e9;for(const n of nr){d=Math.min(d,dist(n,p));for(const y of n.adj)if(y>n.id)d=Math.min(d,1.6*segD(p,n,N[y]))}if(d>bd){bd=d;b=p}}
  const h=add({...b,s,r,t,n:uniq(`${SEC[s].n}之${nm}`),st:[],g});
  link(h,N.filter(o=>o.s===s&&o.r===r&&(o.t==='star'||o.t==='small')).reduce((x,o)=>dist(o,h)<dist(x,h)?o:x))}
 // 星核孔：預先算好半徑內的節點，計算時不用每次掃全樹
 const RMAX=glyphR(GLYPH_MAX);
 for(const g of N)if(g.t==='glyph'){g.near=[];for(const o of N){const d=Math.hypot(o.x-g.x,o.y-g.y);if(d<=RMAX&&o!==g)g.near.push([o.id,d])}}
})();
export const EDGES=[];N.forEach(n=>n.adj.forEach(b=>{if(b>n.id)EDGES.push([n.id,b])}));
export const HKN={a:'起',b:'承',c:'合',f:'宿命',w:'覺醒'};
export const TYN={res:'輔星孔',hero:'本命星域',start:'起點',root:'扇區入口',small:'星軌',star:'星座星',note:'重要天賦',key:'基石',gate:'星門',conv:'轉化',fork:'分岔',mu:'質變',prism:'稜鏡',worm:'蟲洞',mast:'精通',glyph:'星核孔'};
export const NOTES=N.filter(n=>n.t!=='small'&&n.t!=='star'&&n.t!=='root'&&n.t!=='start').length;

// ---- 某組已點節點的星輝、點數 ----
// 星軌點選的星輝：0 烈、1 疾、2 元、3 冥
export const lumSel=(n,h)=>{const v=((S.mast||{})[h]||{})[n.id];return v!=null&&LUMO[v]?v:n.od};
// 四色星輝：星軌點與入口各 1、點滿的星座、精煉滿的輔星孔
export function lumOf(set,h){
 const a=[0,0,0,0];
 for(const i of set){const n=N[i];if(n.t==='small')a[lumSel(n,h)]++;else if(n.t==='root'||n.t==='worm')a[SECAFF[n.s]]++;else if(n.t==='res'&&(S.refine[(S.rsock[h]||{})[i]]||0)>=REF_MAX)a[SECAFF[n.s]]+=REF_LUM}
 for(const k of CL)if(k.m.every(i=>set.has(i)))a[k.af]+=k.av;
 return a;
}
// 星座完成度：0 沒有、0.5 點了一半、1 點滿
export const clOf=(c,set)=>{let k=0;for(const i of c.m)if(set.has(i))k++;return k===c.m.length?1:k*2>=c.m.length?0.5:0};
export const ptsOf=set=>{let p=0;for(const i of set)if(N[i].t!=='start'&&N[i].t!=='gate')p++;return p};
export const RING_WHY={4:'通關午夜帶後開放',5:'通關超深淵帶後開放',worm:'通關深淵帶後開放'};
export function blockWhy(set,y){
 const n=N[y];
 if(n.r>ringCap())return'未解鎖';
 if(n.t==='worm'&&!mapDone(4))return'未解鎖';
 if(n.hk==='w')return closed(n)?'歸墟第 25 層開放':null;
 if(n.t==='hero'){if(closed(n))return`英雄 Lv ${DLV[n.hk]} 開放`;
  // 承二選一、宿命三選一
  const c=[0,0,0];let sib=null;for(const i of set){const o=N[i];if(i===y||o.hk!==n.hk)continue;if(n.hk==='f')return`已選「${hst(o)[0]}」`;if(n.hk==='b'){c[o.hr]++;if(o.hr===n.hr)sib=o}}
  // 已經兼承的星路數到上限，就只能二選一
  if(sib){const have=c.filter(x=>x>1).length;if(have>=bothN(hlv(S.hero)))return`已選「${hst(sib)[0]}」`+(have<3?` · Lv ${40+10*have} 可兼選`:'')}}
 if(n.t==='gate'&&ptsOf(set)<GATE_REQ[n.gi])return`天賦 ${GATE_REQ[n.gi]} 點開放`;
 return null;
}
// 還沒開放的本命節點（等級或歸墟層數不到）：畫面反黑、不寫內容
export const closed=n=>n.hk==='w'?abBest(S.hero)<25:n.t==='hero'&&hlv(S.hero)<DLV[n.hk];
export const blocked=(set,y)=>blockWhy(set,y)!=null;
// 精通選項：一開始 2 個，通關暮光帶、深淵帶各多 1 個；第 5 個要 1 星印記
// 歸墟之下的全帳號最深層數；第 20 層起第 5 環基石可以換成歸墟基石
export const abMax=()=>Math.max(0,...Object.values(S.abyss||{}));
export const kAlt=(n,h)=>!!(n.kd&&abMax()>=20&&((S.kalt||{})[h]||{})[n.id]);
export const kOf=(n,h)=>kAlt(n,h)?KSA[n.s]:[n.n,n.st,n.kd];
export const optLock=(n,i,hero)=>{if(n.t!=='mast')return'';const st=imp(hero)[n.id]||0;
 if(i===4)return st>=1?'':'印記 1 開放';
 if(i===2&&!mapDone(2))return'通關暮光帶後開放';if(i===3&&!mapDone(4))return'通關深淵帶後開放';return''};
// 目前選的精通／星門效果：2 星印記的精通可以同時選 2 個
export const optsOf=(n,hero)=>{const m=S.mast&&S.mast[hero];let v=m&&m[n.id]!=null?m[n.id]:n.od||0;v=(Array.isArray(v)?v:[v]).filter(i=>n.opts[i]&&!optLock(n,i,hero));
 const max=n.t==='mast'&&(imp(hero)[n.id]||0)>=2?2:1;if(!v.length)v=[0];return v.slice(0,max).map(i=>n.opts[i])};
export const optOf=(n,hero)=>optsOf(n,hero)[0];
// 本命節點的內容 [名字, 效果, 說明]
export const hst=(n,hero)=>{hero=hero||S.hero;if(n.hk==='w'){const A=HE[hero].awk;return[A[0],[],A[1]]}const e=DOMAIN[hero][n.hr][n.hk];return n.hk==='b'?e[n.hb]:e};
export const nmOf=(n,hero)=>n.hk?hst(n,hero)[0]:n.kd?kOf(n,hero||S.hero)[0]:n.n;
// ---- 節點的實際倍率（game.js 計算與天賦頁的文字共用） ----
export const stVal=(k,v,m)=>k.startsWith('x_')?1+(v-1)*m:INTS.has(k)?Math.round(v*m):v*m;
// 基石的好處與代價：x_ 鍵小於 1（受到的傷害、敵人速度則是大於 1）或一般鍵為負，算代價
export const isNeg=(k,v)=>k==='x_taken'||k==='x_enemyspd'?v>1:k.startsWith('x_')?v<1:v<0;
// 印記：一般點、重要天賦每星 +1 倍；基石代價 −25%/−50%、3 星好處 +25%。hm 是黑洞星核的倍率
export function impMul(n,st,hm=1){const it=IMPT[n.t];
 if(it==='k')return(k,v)=>1.25*(isNeg(k,v)?[1,0.75,0.5,0.5][st]:st>=3?1.25:1);
 const m=hm*(it==='s'?(1+0.05*ML('tsm'))*(1+st):it==='n'?1+st:1);return()=>m}
export const mastMul=(n,st)=>n.t==='mast'&&st>=3?1.5:1;
export const clMul=k=>k.startsWith('tlv_')||k.startsWith('tsk_')?1:1+0.1*ML('tcl');
// 黑洞星核：半徑內每個已點亮節點的倍率
export function holes(al,h){const r=new Map(),gs=(S.gsock||{})[h]||{};
 for(const id in gs){const lv=S.glyphs[gs[id]];if(!lv||!GLYPH[gs[id]].hole||!al.has(+id)||N[id].t!=='glyph')continue;
  for(const[o,d]of N[id].near)if(d<=glyphR(lv)&&al.has(o)&&!NOAURA.has(N[o].t))r.set(o,Math.max(r.get(o)||1,holeMul(lv)))}
 return r}
// 說明文字裡的數字換成實際數值：st 是 [鍵, 原本, 實際]
const kText=(d,l)=>l.reduce((s,[k,b,o,v])=>{const x=k.startsWith('x_'),f=x?y=>+y.toFixed(2):y=>num(Math.abs(y)),a=x?`×${f(b)}`:`${b<0?'−':'+'}${f(b)}`;
 return s.replace(new RegExp(a.replace(/[.+]/g,'\\$&')+'(?![\\d.])(%?)'),(_,u)=>a[0]+f(v)+u+plus(f(v),f(o)))},d);
const stx=(st,f=1)=>st.map(([k,v])=>descStat(k,stVal(k,v,f),v)).join('・');
// st 不給就用目前的印記；給了就是「放到幾星」的樣子
export const ndesc=(n,hero,st)=>{
 hero=hero||S.hero;st=st??(imp(hero)[n.id]||0);
 const hm=Object.values((S.gsock||{})[hero]||{}).includes('hole')?holes(new Set(lit(hero)),hero).get(n.id)||1:1,mf=impMul(n,st,hm),
  list=l=>l.map(([k,v])=>descStat(k,stVal(k,v,mf(k,v)),v));
 if(n.t==='gate')return[`需要天賦 ${GATE_REQ[n.gi]} 點`,`${optOf(n,hero)[0]}｜${stx(optOf(n,hero)[1])}`];
 if(n.t==='small')return list(optsOf(n,hero)[0][1]);
 if(n.t==='mast')return optsOf(n,hero).map(o=>`${o[0]}｜${stx(o[1],mastMul(n,st))}`);
 if(n.t==='glyph'){const g=S.gsock&&S.gsock[hero]&&S.gsock[hero][n.id];return[g?`星核：${GLYPH[g].nm}`:'可插入星核']}
 if(n.t==='res'){const u=S.rsock&&S.rsock[hero]&&S.rsock[hero][n.id];return[u?`輔助：${SU[u].nm}`:'尚未插入',`可插：${HOLE[n.s].map(t=>TGN[t]).join('、')}`,`標籤相符的主技能生效・效果 ${resPct()}%`]}
 if(n.hk==='w')return[hst(n,hero)[2],...(abBest(hero)>=25?[]:[`歸墟第 25 層開放・目前 ${abBest(hero)||'—'}`])];
 if(n.hk){const[,e,d]=hst(n,hero),s=st,f=dimp(s);return d?[d,...(s?[`印記：傷害與生命 ×${num(FIMP**s)}`]:[])]:e.map(([k,v])=>descStat(k,stVal(k,v,f),v))}
 if(n.t==='prism')return[`複製「${N[n.cp].n}」・需同時點亮`,...N[n.cp].st.map(([k,v])=>'　'+descStat(k,stVal(k,v,1+st),v))];
 if(n.t==='mu'){const u=S.msock&&S.msock[hero]&&S.msock[hero][n.id];return u?[`質變：${MUT[u][0]}`,MUT[u][1],`需裝備「${SK[u].nm}」`]:['可插入質變']}
 // 基石的說明是手寫的，把裡面的數字換掉
 if(n.t==='key'){const[,ks,d]=kOf(n,hero),b=impMul(n,0),l=ks.map(([k,v])=>[k,v,stVal(k,v,b(k,v)),stVal(k,v,mf(k,v))]);
  return d||n.fd?[kText(d||n.fd,l)]:l.map(([k,,o,v])=>descStat(k,v,o))}
 const a=list(n.st);if(st>=3&&n.sm&&IMPT[n.t]==='n')a.push(descStat(...n.sm));
 if(n.t==='worm')a.push(`連到「${N[n.wp].n}」`);
 return a};
export const resPct=()=>60+4*ML('res');

// 篩選：這個節點（或它的星座、選項）跟標籤的關係。1 產生、2 收益、3 兩者都有
export function tagOf(n,t){
 if(n.t==='small'||n.t==='star')return 0;
 const ks=[...(n.hk?hst(n)[1]:n.st),...(n.opts||[]).flatMap(o=>o[1]),...(n.cl!=null&&CL[n.cl].c===n.id?CL[n.cl].st:[])].filter(([,v])=>v>0).map(([k])=>k);
 const F=FORMT[t];if(F)return ks.some(k=>F.slice(1).includes(k)||k==='dmg_'+F[0]||k==='tlv_'+F[0]||k==='tsk_'+F[0])?2:0;
 const[p,g]=ROLE[t];return(ks.some(k=>p.includes(k))?1:0)+(ks.some(k=>g.includes(k))?2:0)}
export function bfsPath(src,target){
 if(src.has(target))return[];
 const prev=new Int32Array(N.length).fill(-2);const q=[];
 for(const s of src){prev[s]=-1;q.push(s)}
 for(let i=0;i<q.length;i++){const x=q[i];if(x===target)break;for(const y of N[x].adj)if(prev[y]===-2&&!blocked(src,y)){prev[y]=x;q.push(y)}}
 if(prev[target]===-2)return null;
 const p=[];for(let x=target;!src.has(x);x=prev[x])p.push(x);return p.reverse();
}

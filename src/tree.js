'use strict';
import './state.js';
import { ML, imp, ringCap } from './save.js';
import { abBest, mapDone } from './maps.js';
import { DEEP, SEC, W8, secAng } from './sectors.js';
import { HE, SK, SU } from './skills.js';
import { descStat } from './text.js';
import { cn, mulberry } from './util.js';
import { AFF, CL_AFF, GATE_OPT, GATE_REQ, GLYPH, GLYPH_MAX, KS5, KSF, KSA, MAST, MAST5, SECAFF, SKAFF, TAGCL, glyphR } from './talents.js';

// ================= 天賦樹產生（星座版型 v4） =================
// 每個點都有用途：路徑點給星輝（星核孔的計數），星座完成給親和（高階星座的門檻），
// 精通 4 選 1、星核孔插雕文、星門之道在核心一條路上
export const BAND=[[165,410],[450,780],[820,1170],[1210,1600],[1640,2040]];
export const GRIDC=[[2,1],[2,2],[3,2],[3,2],[4,2]];
export const ORB=[26,30,33,35,37],MSM=[2,2,2,3,3];
export const SPACING=[66,68,72,74,76];
// 各扇區的特殊內容：星座效果、轉化、互斥分岔、質變技能
export const SPX=[
 {cond:[[['surround',25]],[['exec',30]],[['near',25]]],conv:['焚鋼',[['cv_pf',1]]],fork:[['狂刃之路',[['x_near',1.3],['aspd',10]]],['守刃之路',[['armor',10],['hp%',15]]]],mu:['slash']},
 {cond:[[['far',25]],[['dmg_chain',25]],[['crit',5]]],conv:['疾勢',[['cv_spd',1]]],fork:[['速射之路',[['aspd',20]]],['重弩之路',[['x_proj',1.3],['aspd',-10]]]],mu:['shot']},
 {cond:[[['dmg_elem',20]],[['explode',5]],[['dur',25]]],conv:['霜焰',[['cv_fc',1]]],fork:[['烈陽之路',[['dmg_fire',40],['ignite',15]]],['寒月之路',[['dmg_cold',40],['chill',20]]]],mu:['orb','nova','chain']},
 {cond:[[['weaken',5]],[['dot',30]],[['explode',6]]],conv:['蝕元',[['cv_ec',1]]],fork:[['疫潮之路',[['explode',12]]],['蝕骨之路',[['dmg_chaos',40],['weaken',5]]]],mu:['poison']},
 {cond:[[['aspd',8]],[['dmg_minion',25]],[['onkill_heal',0.1]]],conv:['骨軍',[['cv_mn',1]]],fork:[['萬骸之路',[['minion',2]]],['精骸之路',[['dmg_minion',60]]]],mu:['skel']},
 {cond:[[['armor',8]],[['hp%',15]],[['regen',0.15]]],conv:['鋼化',[['cv_armor',1]]],fork:[['鐵壁之路',[['armor',20]]],['生生之路',[['regen',0.5]]]],mu:[]},
 {cond:[[['cdr',5]],[['growth',2]],[['late',35]]],conv:['時之力',[['cv_cdr',1]]],fork:[['迅時之路',[['cdr',10],['aspd',10]]],['遲暮之路',[['late',80]]]],mu:['rain']},
 {cond:[[['critm',35]],[['shard',15]],[['bossdrop',15]]],conv:['運化',[['cv_shard',1]]],fork:[['豪運之路',[['crit',10],['critm',40]]],['財運之路',[['shard',40],['bossdrop',30]]]],mu:['meteor']},
];
export const MUT={orb:['離心軌道','環繞火球的軌道半徑 ×1.8，轉速 −30%'],shot:['回力鏢','散射的投射物停下後折返，回程可再次命中'],chain:['分岔閃電','連鎖閃電每次命中時，額外分岔擊中旁邊 1 名敵人（70% 傷害）'],nova:['冰棘','冰環同時向外射出 6 根冰棘（50% 傷害，穿透 1）'],slash:['雙月斬','環斬多揮出一道 1.8 倍半徑的外環（50% 傷害）'],rain:['火毯','火雨爆炸後留下 2 秒燃燒地面'],skel:['骨爆','骷髏每次攻擊都在目標處爆炸，波及周圍（50% 傷害）'],poison:['瘟疫蔓延','毒池持續時間 ×2，並逐漸擴大到 1.6 倍'],meteor:['流星群','隕石落下時另外分出 4 顆小隕石（35% 傷害）'],fireaura:['烈焰之心','灼熱光環必定點燃範圍內的敵人'],weak:['虛脫','被衰弱詛咒的敵人移動速度 −40%'],counter:['荊棘反彈','反擊新星同時向四周射出 8 根尖刺（50% 傷害）']};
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
 const sc=(st,f)=>st.map(([k,v])=>[k,['proj','pierce','chain','minion','socket'].includes(k)||k.startsWith('x_')||k.startsWith('cv_')?v:v*f>=3?Math.round(v*f):Math.round(v*f*100)/100]);
 const near=(c,o)=>c.ent.reduce((b,p)=>((p.x-o.x)**2+(p.y-o.y)**2<(b.x-o.x)**2+(b.y-o.y)**2?p:b));
 const start=add({x:0,y:0,s:-1,r:0,t:'start',n:'深淵核心',st:[],g:''});
 // 星門之道：環繞核心的一條路
 let pg=start;
 for(let k=0;k<5;k++){const a=-Math.PI/2+k*2*Math.PI/5;const g=add({x:Math.cos(a)*62,y:Math.sin(a)*62,s:-1,r:0,t:'gate',gi:k,n:`第${cn(k+1)}星門`,st:[],g:'門',opts:GATE_OPT[k]});link(pg,g);pg=g}
 // 本命節點：核心旁的 3 個點，要先花英雄印記喚醒
 let ph=start;
 for(let k=0;k<3;k++){const a=(112.5+45*k)*Math.PI/180;const h=add({x:Math.cos(a)*34,y:Math.sin(a)*34,s:-1,r:0,t:'hero',hi:k,n:`本命・${cn(k+1)}`,st:[],g:'命'});link(ph,h);ph=h}
 const ALL=[];
 for(let s=0;s<8;s++){
  const sec=SEC[s],sx=SPX[s],a0=secAng(s),suf=sec.suf.split(' '),af=SECAFF[s];
  const root=add({x:Math.cos(a0)*120,y:Math.sin(a0)*120,s,r:0,t:'root',n:`${sec.n}之門`,st:[['lum'+af,1]],g:''});link(start,root);
  const cl=[{x:root.x,y:root.y,ring:0,ent:[root],nm:root.n,tc:0}];
  const muQ=[...sx.mu];const forks=[];const tagDone={};
  // 扇區有防禦主題的話，第 2 環第一座一般星座固定用它，免得整個扇區抽不到防禦
  let dth=sec.th.find(t=>t[2].some(([k])=>k==='armor'||k==='hp%'||k==='regen'));
  // 其他親和：第 5 環的門檻要第二種親和
  const oth=[0,1,2,3].filter(a=>a!==af);
  for(let k=0;k<5;k++){
   const[na,nr]=GRIDC[k],[r0,r1]=BAND[k];const cells=[];
   for(let i=0;i<na;i++)for(let j=0;j<nr;j++)cells.push([i,j]);
   const free=[...cells];
   const role=new Map();const put=r=>{if(free.length)role.set(free.splice(Math.floor(rnd()*free.length),1)[0],r)};
   // 奇數扇區的第一個星核孔放在第 2 環，一局裡比較點得到
   if(k===1){put('mast0');put('conv');if(s%2)put('glyph')}
   if(k===2){put('forkA');put('forkB');if(!(s%2))put('glyph')}
   if(k===3){put('key');put('keyF');put('mast1');put('prism')}
   if(k===4){put('key5');put('glyph');put('prism')}
   if(k===(s%2?3:2))put('res');
   if(k===2||k===3){const want=k===2?Math.ceil(muQ.length/2):muQ.length;for(let q=0;q<want;q++)put('mu')}
   for(const c of cells){
    const[i,j]=c;
    const ang=a0-W8/2+W8*(i+0.5)/na+(rnd()-.5)*W8*0.22/na;
    const rad=r0+(r1-r0)*(j+0.5)/nr+(rnd()-.5)*(r1-r0)/nr*0.3;
    const cx=Math.cos(ang)*rad,cy=Math.sin(ang)*rad;
    let th=pick(sec.th);const f=1+0.2*k;const ro=role.get(c);let ctr;
    if(ro==='key')ctr={t:'key',n:sec.ks[0],st:sec.ks[1],g:'◆',req:[[af,5],[pick(oth),3]]};
    else if(ro==='keyF'){const K=KSF[s];ctr={t:'key',n:K[0],st:K[1],g:'◆',fd:K[2],req:[[af,5],[pick(oth),3]]}}
    else if(ro==='key5'){const K=KS5[s];ctr={t:'key',n:K[0],st:K[1],g:'◆',kd:K[2],req:[[af,8],[pick(oth),4]]}}
    else if(ro==='mast0'||ro==='mast1'){const ti=ro==='mast0'?0:1;ctr={t:'mast',n:`${sec.n}之精通・${cn(ti+1)}`,st:[],g:'精',opts:[...MAST[s][ti],MAST5[s][ti]]}}
    else if(ro==='glyph')ctr={t:'glyph',n:uniq(`${sec.n}之星核孔`),st:[],g:'核'};
    else if(ro==='conv')ctr={t:'conv',n:uniq(sx.conv[0]),st:sx.conv[1],g:'轉'};
    else if(ro==='forkA'||ro==='forkB'){const fk=sx.fork[ro==='forkA'?0:1];ctr={t:'fork',n:uniq(fk[0]),st:fk[1],g:'岔'}}
    else if(ro==='mu'){muQ.shift();ctr={t:'mu',n:uniq(sec.n+'之質變'),st:[],g:'變'}}
    else if(ro==='res')ctr={t:'res',n:uniq(`${sec.n}之共鳴孔`),st:[],g:'鳴'};
    else if(ro==='prism')ctr={t:'prism',n:uname(words(th[1]),['稜鏡']),st:[],g:'△'};
    else if(k>=2&&rnd()<0.18){const A=words(DEEP[1]);const v=k===2?pick([[['layer_more',5]],[['layer_hp',5]]]):k===3?pick([[['layer_more',7]],[['layer_hp',6]]]):pick([[['layer_more',9]],[['layer_hp',8]]]);ctr={t:'note',n:uname(A,suf),st:v,g:DEEP[0]}}
    else if(k>=1&&rnd()<0.12)ctr={t:'note',n:uname(words('共振和鳴諧音迴響合奏同頻'),suf),st:[['supamp',10+5*k]],g:'鳴'};
    else{if(k===1&&dth){th=dth;dth=null}ctr={t:'note',n:uname(words(th[1]),suf),st:sc(th[2],f*1.5),g:th[0]}}
    if(ctr.t==='note')ctr.sm=th[3];
    // 高階星座的親和門檻
    if(!ctr.req&&ctr.t!=='mu'&&ctr.t!=='fork'){if(k===3)ctr.req=[[af,4]];if(k===4)ctr.req=[[af,6],[pick(oth),2]]}
    const C=add(Object.assign({x:cx,y:cy,s,r:k+1},ctr));
    if(C.t==='fork')forks.push(C);
    // 星座：衛星星單顆只有小效果，整座點滿才觸發星座效果與親和
    const ci=CL.length;C.cl=ci;
    const m=MSM[k],off=rnd()*6.283,ring=[];
    for(let q=0;q<m;q++){const a=off+q*6.283/m;ring.push(add({x:cx+Math.cos(a)*ORB[k],y:cy+Math.sin(a)*ORB[k],s,r:k+1,t:'star',n:`${C.n}・${cn(q+1)}`,st:sc([th[3]],1.5*[1.3,1.1,1,1,1][k]),g:'',cl:ci}))}
    ring.forEach((p,q)=>{if(m>2||q===0)link(p,ring[(q+1)%m])});link(C,ring[0]);
    const cst=sc(pick(sx.cond),f*2);
    // 標籤星座：第 2 環與第 4 環各一座
    if((k===1||k===3)&&C.t==='note'&&!tagDone[k]){tagDone[k]=1;cst.push(k===1?['tlv_'+TAGCL[s][0],2]:['tsk_'+TAGCL[s][1],1])}
    CL.push({c:C.id,nm:C.n+'座',m:[C.id,...ring.map(p=>p.id)],st:cst,af,av:CL_AFF[k]});
    cl.push({x:cx,y:cy,ring:k+1,ent:ring,nm:C.t==='note'?C.n:uname(words(th[1]),suf),tc:0,ci:i,cj:j});
   }
  }
  if(forks.length===2){forks[0].ex=forks[1].id;forks[1].ex=forks[0].id}
  const ok=(a,b)=>Math.abs(a.ring-b.ring)<=1;
  const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  const inT=new Set([0]),E=[];
  while(inT.size<cl.length){let best=null,bd=1e18;for(const a of inT)for(let b=0;b<cl.length;b++){if(inT.has(b)||!ok(cl[a],cl[b]))continue;const d=d2(cl[a],cl[b]);if(d<bd){bd=d;best=[a,b]}}inT.add(best[1]);E.push(best)}
  const has=new Set(E.map(([a,b])=>a<b?a+'-'+b:b+'-'+a));
  for(let b=1;b<cl.length;b++){let best=-1,bd=1e18;for(let a=1;a<cl.length;a++){if(a===b||!ok(cl[a],cl[b])||has.has(a<b?a+'-'+b:b+'-'+a))continue;const d=d2(cl[a],cl[b]);if(d<bd){bd=d;best=a}}
   if(best>0&&rnd()<0.45&&Math.sqrt(bd)<520){has.add(best<b?best+'-'+b:b+'-'+best);E.push([best,b])}}
  for(const[a,b]of E)trunk(cl[a],cl[b],s);
  ALL[s]=cl;
 }
 for(let s=0;s<8;s++){const t=(s+1)%8;for(let k=1;k<=5;k++){const[na,nr]=GRIDC[k-1];const j=Math.floor(rnd()*nr);
  const A=ALL[s].find(c=>c.ring===k&&c.ci===na-1&&c.cj===j),B=ALL[t].find(c=>c.ring===k&&c.ci===0&&c.cj===j);if(A&&B)trunk(A,B,s)}}
 // 蟲洞：成對連通遠方的扇區
 const portal=c=>{const d=Math.hypot(c.x,c.y);const s=ALL.findIndex(a=>a.includes(c));const p=add({x:c.x+c.x/d*62,y:c.y+c.y/d*62,s,r:c.ring,t:'worm',n:uniq(c.nm+'之蟲洞'),st:[['lum'+SECAFF[s],1]],g:'◉'});link(p,near(c,p));return p};
 const wpair=(A,B)=>{const a=portal(A),b=portal(B);link(a,b);a.wp=b.id;b.wp=a.id};
 for(let s=0;s<4;s++)wpair(pick(ALL[s].filter(c=>c.ring===5)),pick(ALL[s+4].filter(c=>c.ring===5)));
 for(let s=1;s<8;s+=2)wpair(pick(ALL[s].filter(c=>c.ring===3)),pick(ALL[(s+3)%8].filter(c=>c.ring===4)));
 // 稜鏡：複製最近的重要天賦
 for(const n of N)if(n.t==='prism'){let b=null,bd=1e18;for(const o of N)if(o.t==='note'){const d=(o.x-n.x)**2+(o.y-n.y)**2;if(d<bd){bd=d;b=o}}n.cp=b.id}
 // 路徑點：給所屬扇區親和色的星輝
 function trunk(A,B,s){
  const pa=near(A,B),pb=near(B,A);const dx=pb.x-pa.x,dy=pb.y-pa.y,dist=Math.hypot(dx,dy);
  const ring=Math.max(A.ring,B.ring);const sp=SPACING[Math.max(0,Math.min(A.ring,B.ring)-1)];const n=Math.max(0,Math.round(dist/sp)-1);
  const bend=(rnd()-.5)*0.35*dist;const mx=(pa.x+pb.x)/2-dy/dist*bend,my=(pa.y+pb.y)/2+dx/dist*bend;
  let prev=pa;const af=SECAFF[s];
  for(let q=1;q<=n;q++){const t=q/(n+1),u=1-t;const x=u*u*pa.x+2*u*t*mx+t*t*pb.x,y=u*u*pa.y+2*u*t*my+t*t*pb.y;
   A.tc++;const nd=add({x,y,s,r:ring,t:'small',n:`${A.nm}之徑・${cn(A.tc)}`,st:[['lum'+af,1]],g:'',tr:1});link(prev,nd);prev=nd}
  link(prev,pb);
 }
 // 第 4 個本命節點「覺醒」：放在最後產生，其他節點的編號不變
 {const h3=N.find(n=>n.t==='hero'&&n.hi===2),a=247.5*Math.PI/180;const aw=add({x:Math.cos(a)*34,y:Math.sin(a)*34,s:-1,r:0,t:'hero',hi:3,n:'本命・覺醒',st:[],g:'覺'});link(h3,aw)}
 // 星核孔：預先算好半徑內的節點，計算時不用每次掃全樹
 const RMAX=glyphR(GLYPH_MAX);
 for(const g of N)if(g.t==='glyph'){g.near=[];for(const o of N){const d=Math.hypot(o.x-g.x,o.y-g.y);if(d<=RMAX&&o!==g)g.near.push([o.id,d])}}
})();
export const EDGES=[];N.forEach(n=>n.adj.forEach(b=>{if(b>n.id)EDGES.push([n.id,b])}));
export const TYN={res:'共鳴孔',hero:'本命節點',start:'起點',root:'扇區入口',small:'路徑',star:'星座星',note:'重要天賦',key:'基石',gate:'星門',conv:'轉化',fork:'互斥分岔',mu:'質變',prism:'稜鏡',worm:'蟲洞',mast:'精通',glyph:'星核孔'};
export const NOTES=N.filter(n=>n.t!=='small'&&n.t!=='star'&&n.t!=='root'&&n.t!=='start').length;

// ---- 規劃用：某組已點節點的親和、點數 ----
// 裝備的主技能也給親和；不在戰鬥中時只算本命技能
export const skillAff=()=>{const a=[0,0,0,0],ids=G&&!G.dead?G.slots.map(s=>s.id):[HE[S.hero].sig];for(const id of ids){const k=SKAFF[SK[id].tags[1]];if(k!=null)a[k]++}return a};
const INFO=new WeakMap();
export function setInfo(set){
 const sa=skillAff(),sig=sa.join();
 let c=INFO.get(set);if(c&&c.size===set.size&&c.sig===sig)return c;
 const aff=[0,1,2,3].map(i=>ML('aff')+sa[i]);for(const k of CL)if(k.m.every(i=>set.has(i)))aff[k.af]+=k.av;
 let pts=0;for(const i of set)if(N[i].t!=='start'&&N[i].t!=='gate')pts++;
 c={size:set.size,sig,aff,pts};INFO.set(set,c);return c;
}
export const reqOK=(set,req)=>{const a=setInfo(set).aff;return req.every(([k,v])=>a[k]>=v)};
// 星門 4、5 對應第 5、6 個技能槽，要先開放第 4、5 環
export const gateMap=gi=>Math.max(0,gi-2);
export const RING_WHY={4:'通關午夜帶後開放',5:'通關超深淵帶後開放',worm:'通關深淵帶後開放'};
export function blockWhy(set,y){
 const n=N[y];
 if(n.r>ringCap())return'未解鎖';
 if(n.t==='worm'&&!mapDone(4))return'未解鎖';
 if(n.t==='hero'&&n.hi===3&&abBest(S.hero)<25)return'這位英雄要在歸墟之下打到第 25 層';
 if(n.t==='hero'&&!imp(S.hero)[n.id])return'先花英雄印記喚醒';
 if(n.ex!=null&&set.has(n.ex))return'已選了互斥的另一條路';
 if(n.req&&!reqOK(set,n.req))return'親和不足：需要 '+n.req.map(([k,v])=>`${AFF[k].n} ${v}`).join('、');
 if(n.t==='gate'){if(ringCap()<3+gateMap(n.gi))return RING_WHY[3+gateMap(n.gi)];if(setInfo(set).pts<GATE_REQ[n.gi])return`需要先點 ${GATE_REQ[n.gi]} 個天賦`}
 return null;
}
export const blocked=(set,y)=>blockWhy(set,y)!=null;
// 精通選項：一開始 2 個，通關暮光帶、深淵帶各多 1 個；第 5 個要 1 星印記
// 歸墟之下的全帳號最深層數；第 20 層起第 5 環基石可以換成歸墟基石
export const abMax=()=>Math.max(0,...Object.values(S.abyss||{}));
export const kAlt=(n,h)=>!!(n.kd&&abMax()>=20&&((S.kalt||{})[h]||{})[n.id]);
export const kOf=(n,h)=>kAlt(n,h)?KSA[n.s]:[n.n,n.st,n.kd];
export const optLock=(n,i,hero)=>{if(n.t!=='mast')return'';const st=imp(hero)[n.id]||0;
 if(i===4)return st>=1?'':'英雄印記 1 星開放';
 if(i===2&&!mapDone(2))return'通關暮光帶後開放';if(i===3&&!mapDone(4))return'通關深淵帶後開放';return''};
// 目前選的精通／星門效果：2 星印記的精通可以同時選 2 個
export const optsOf=(n,hero)=>{const m=S.mast&&S.mast[hero];let v=m&&m[n.id]!=null?m[n.id]:0;v=(Array.isArray(v)?v:[v]).filter(i=>n.opts[i]&&!optLock(n,i,hero));
 const max=n.t==='mast'&&(imp(hero)[n.id]||0)>=2?2:1;if(!v.length)v=[0];return v.slice(0,max).map(i=>n.opts[i])};
export const optOf=(n,hero)=>optsOf(n,hero)[0];
// 本命節點：英雄的 8 個昇華分成 3 段
export const heroAsc=(hi,hero)=>HE[hero].asc.slice([0,3,6][hi],[3,6,8][hi]);
const stx=st=>st.map(([k,v])=>descStat(k,v)).join('、');
export const ndesc=(n,hero)=>{
 hero=hero||S.hero;
 if(n.t==='gate')return[`開啟第 ${n.gi+2} 個技能槽`,`需要先點 ${GATE_REQ[n.gi]} 個天賦${gateMap(n.gi)?`，以及開放第 ${3+gateMap(n.gi)} 環`:''}`,`選擇：${optOf(n,hero)[0]}（${stx(optOf(n,hero)[1])}）`];
 if(n.t==='mast')return optsOf(n,hero).map(o=>`選擇：${o[0]}（${stx(o[1])}）`);
 if(n.t==='glyph'){const g=S.gsock&&S.gsock[hero]&&S.gsock[hero][n.id];return[g?`插著星核：${GLYPH[g].nm}`:'可以插入一個星核（到星核頁取得）']}
 if(n.t==='res'){const u=S.rsock&&S.rsock[hero]&&S.rsock[hero][n.id];return[u?`插著輔助：${SU[u].nm}`:'可以插入一個已解鎖的輔助技能',`這局所有標籤相符的主技能都吃到這個輔助，效果 ${resPct()}%`]}
 if(n.t==='hero'&&n.hi===3){const A=HE[hero].awk;return[`${A[0]}：${A[1]}`,abBest(hero)>=25?'花 2 點英雄印記喚醒':`這位英雄在歸墟之下打到第 25 層後才能喚醒（目前最深 ${abBest(hero)||'—'} 層）`]}
 if(n.t==='hero')return heroAsc(n.hi,hero).map(a=>`${a[0]}：${stx(a[1].map(([k,v])=>[k,k.startsWith('x_')?1+(v-1)*2:v*2]))}`);// 本命節點效果 ×2（game.js calcP）
 if(n.t==='prism')return[`複製最近的重要天賦「${N[n.cp].n}」的效果（該天賦也要點）`,...N[n.cp].st.map(([k,v])=>'　'+descStat(k,v))];
 if(n.t==='mu'){const u=S.msock&&S.msock[hero]&&S.msock[hero][n.id];return u?[`插著質變：${MUT[u][0]}`,MUT[u][1],`需要裝備「${SK[u].nm}」才有效`]:['可以插入一個已解鎖技能的質變']}
 if(n.kd)return[kOf(n,hero)[2]];if(n.fd)return[n.fd];
 const a=n.st.map(([k,v])=>descStat(k,v));
 if(n.t==='fork')a.push(`與「${N[n.ex].n}」互斥，只能二選一`);
 if(n.t==='worm')a.push(`連通遠方的「${N[n.wp].n}」`);
 return a};
export const resPct=()=>60+4*ML('res');

export function bfsPath(src,target){
 if(src.has(target))return[];
 const prev=new Int32Array(N.length).fill(-2);const q=[];
 for(const s of src){prev[s]=-1;q.push(s)}
 for(let i=0;i<q.length;i++){const x=q[i];if(x===target)break;for(const y of N[x].adj)if(prev[y]===-2&&!blocked(src,y)){prev[y]=x;q.push(y)}}
 if(prev[target]===-2)return null;
 const p=[];for(let x=target;!src.has(x);x=prev[x])p.push(x);return p.reverse();
}

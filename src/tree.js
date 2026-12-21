'use strict';
import './state.js';
import { ML, ringCap } from './save.js';
import { DEEP, SEC, W8, secAng } from './sectors.js';
import { SK } from './skills.js';
import { descStat } from './text.js';
import { cn, mulberry } from './util.js';

// ================= 天賦樹產生（星座版型） =================
// 小點少而有意義：星團的衛星星組成「星座」，點滿整座才觸發星座效果；路徑上穿插特殊節點
export const BAND=[[85,330],[370,700],[740,1090],[1130,1520],[1560,1960]];
export const GRIDC=[[2,1],[2,2],[3,2],[3,3],[4,3]];
export const ORB=[26,30,33,35,37],MSM=[3,3,4,4,5];
export const SPACING=[34,34,36,36,38];
export const AURA_R=300;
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
export const MUT={orb:['離心軌道','環繞火球的軌道半徑 ×1.8，轉速 −30%'],shot:['回力鏢','散射的投射物停下後折返，回程可再次命中'],chain:['分岔閃電','連鎖閃電每次命中時，額外分岔擊中旁邊 1 名敵人（70% 傷害）'],nova:['冰棘','冰環同時向外射出 6 根冰棘（50% 傷害，穿透 1）'],slash:['雙月斬','環斬多揮出一道 1.8 倍半徑的外環（50% 傷害）'],rain:['火毯','火雨爆炸後留下 2 秒燃燒地面'],skel:['骨爆','骷髏每次攻擊都在目標處爆炸，波及周圍（50% 傷害）'],poison:['瘟疫蔓延','毒池持續時間 ×2，並逐漸擴大到 1.6 倍'],meteor:['流星群','隕石落下時另外分出 4 顆小隕石（35% 傷害）']};
export const EDGE=[['血刃',[['x_dmg',1.35],['x_regen',0]]],['狂速',[['aspd',30],['x_taken',1.15]]],['孤注',[['crit',15],['hp%',-15]]],['貪婪',[['x_dmg',1.25],['shard',-40]]]];
export const METP=[[['dmg',20]],[['aspd',12]],[['hp%',20]],[['crit',8]],[['area',20]],[['proj',1]],[['armor',8]],[['xp',20]],[['cdr',6]],[['dmg_elem',25]]];
export const NOAURA=new Set(['key','gate','fork','edge','sock','mu','conv','aura','prism','start','root']);
export const N=[],CL=[];
(function genTree(){
 const rnd=mulberry(20261222);const used=new Set();
 const add=o=>{o.id=N.length;o.adj=[];N.push(o);return o};
 const link=(a,b)=>{if(a===b||a.adj.includes(b.id))return;a.adj.push(b.id);b.adj.push(a.id)};
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const words=s=>s.match(/../g);
 const uniq=n=>{let m=n,k=2;while(used.has(m))m=n+'・'+cn(k++);used.add(m);return m};
 const uname=(A,B)=>{for(let i=0;i<40;i++){const n=pick(A)+pick(B);if(!used.has(n)){used.add(n);return n}}return uniq(A[0]+B[0])};
 const sc=(st,f)=>st.map(([k,v])=>[k,['proj','pierce','chain','minion','socket'].includes(k)||k.startsWith('x_')||k.startsWith('cv_')?v:Math.round(v*f*100)/100]);
 const near=(c,o)=>c.ent.reduce((b,p)=>((p.x-o.x)**2+(p.y-o.y)**2<(b.x-o.x)**2+(b.y-o.y)**2?p:b));
 const start=add({x:0,y:0,s:-1,r:0,t:'start',n:'深淵核心',st:[],g:''});
 const ALL=[];
 for(let s=0;s<8;s++){
  const sec=SEC[s],sx=SPX[s],a0=secAng(s),suf=sec.suf.split(' ');
  const root=add({x:Math.cos(a0)*48,y:Math.sin(a0)*48,s,r:0,t:'root',n:`${sec.n}之門`,st:[],g:''});link(start,root);
  const cl=[{x:root.x,y:root.y,ring:0,ent:[root],nm:root.n,tc:0}];
  const muQ=[...sx.mu];const forks=[];
  for(let k=0;k<5;k++){
   const[na,nr]=GRIDC[k],[r0,r1]=BAND[k];const cells=[];
   for(let i=0;i<na;i++)for(let j=0;j<nr;j++)cells.push([i,j]);
   const gi=Math.floor(na/2);
   const free=cells.filter(([i,j])=>!(i===gi&&j===nr-1));
   const role=new Map();const put=r=>{if(free.length)role.set(free.splice(Math.floor(rnd()*free.length),1)[0],r)};
   if(k===3)put('key');
   if(k>=1)put('sock');
   if(k===1)put('conv');
   if(k===2){put('forkA');put('forkB')}
   if(k===2||k===3){const want=k===2?Math.ceil(muQ.length/2):muQ.length;for(let q=0;q<want;q++)put('mu')}
   if(k===3)put('prism');
   if(k===4){put('aura');put('prism')}
   for(const c of cells){
    const[i,j]=c;
    const ang=a0-W8/2+W8*(i+0.5)/na+(rnd()-.5)*W8*0.22/na;
    const rad=r0+(r1-r0)*(j+0.5)/nr+(rnd()-.5)*(r1-r0)/nr*0.3;
    const cx=Math.cos(ang)*rad,cy=Math.sin(ang)*rad;
    const th=pick(sec.th);const f=1+0.2*k;const ro=role.get(c);let ctr;
    if(i===gi&&j===nr-1)ctr={t:'gate',n:`${sec.n}・第${cn(k+1)}星門`,st:[],g:'門'};
    else if(ro==='key')ctr={t:'key',n:sec.ks[0],st:sec.ks[1],g:'◆'};
    else if(ro==='sock')ctr={t:'sock',n:`${sec.n}之孔・${cn(k)}`,st:[['socket',1]],g:'孔'};
    else if(ro==='conv')ctr={t:'conv',n:uniq(sx.conv[0]),st:sx.conv[1],g:'轉'};
    else if(ro==='forkA'||ro==='forkB'){const fk=sx.fork[ro==='forkA'?0:1];ctr={t:'fork',n:uniq(fk[0]),st:fk[1],g:'岔'}}
    else if(ro==='mu'){const id=muQ.shift();ctr={t:'mu',n:uniq(MUT[id][0]),st:[['mu_'+id,1]],g:'變',sk:id}}
    else if(ro==='aura')ctr={t:'aura',n:uniq(`${sec.n}域黑洞`),st:[],g:'◎'};
    else if(ro==='prism')ctr={t:'prism',n:uname(words(th[1]),['稜鏡']),st:[],g:'△'};
    else if(k>=2&&rnd()<0.18){const A=words(DEEP[1]);const v=k===2?pick([[['layer_more',5]],[['layer_hp',5]]]):k===3?pick([[['layer_more',7]],[['layer_hp',6]]]):pick([[['layer_more',9]],[['layer_hp',8]]]);ctr={t:'note',n:uname(A,suf),st:v,g:DEEP[0]}}
    else ctr={t:'note',n:uname(words(th[1]),suf),st:sc(th[2],f),g:th[0]};
    const C=add(Object.assign({x:cx,y:cy,s,r:k+1},ctr));
    if(C.t==='fork')forks.push(C);
    // 星座：衛星星單顆只有小效果，整座點滿才觸發星座效果
    const ci=CL.length;C.cl=ci;
    const m=MSM[k],off=rnd()*6.283,ring=[];
    for(let q=0;q<m;q++){const a=off+q*6.283/m;ring.push(add({x:cx+Math.cos(a)*ORB[k],y:cy+Math.sin(a)*ORB[k],s,r:k+1,t:'star',n:`${C.n}・${cn(q+1)}`,st:sc([th[3]],1.5*[1.3,1.1,1,1,1][k]),g:'',cl:ci}))}
    ring.forEach((p,q)=>link(p,ring[(q+1)%m]));link(C,ring[0]);
    CL.push({c:C.id,nm:C.n+'座',m:[C.id,...ring.map(p=>p.id)],st:sc(pick(sx.cond),f)});
    cl.push({x:cx,y:cy,ring:k+1,ent:ring,nm:C.t==='note'?C.n:uname(words(th[1]),suf),tc:0,ci:i,cj:j,sm:th[3]});
   }
  }
  if(forks.length===2){forks[0].ex=forks[1].id;forks[1].ex=forks[0].id}
  const ok=(a,b)=>Math.abs(a.ring-b.ring)<=1;
  const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  const inT=new Set([0]),E=[];
  while(inT.size<cl.length){let best=null,bd=1e18;for(const a of inT)for(let b=0;b<cl.length;b++){if(inT.has(b)||!ok(cl[a],cl[b]))continue;const d=d2(cl[a],cl[b]);if(d<bd){bd=d;best=[a,b]}}inT.add(best[1]);E.push(best)}
  const has=new Set(E.map(([a,b])=>a<b?a+'-'+b:b+'-'+a));
  for(let b=1;b<cl.length;b++){let best=-1,bd=1e18;for(let a=1;a<cl.length;a++){if(a===b||!ok(cl[a],cl[b])||has.has(a<b?a+'-'+b:b+'-'+a))continue;const d=d2(cl[a],cl[b]);if(d<bd){bd=d;best=a}}
   if(best>0&&rnd()<0.45&&Math.sqrt(bd)<480){has.add(best<b?best+'-'+b:b+'-'+best);E.push([best,b])}}
  for(const[a,b]of E)trunk(cl[a],cl[b],s);
  ALL[s]=cl;
 }
 for(let s=0;s<8;s++){const t=(s+1)%8;for(let k=1;k<=5;k++){const[na,nr]=GRIDC[k-1];const j=Math.floor(rnd()*nr);
  const A=ALL[s].find(c=>c.ring===k&&c.ci===na-1&&c.cj===j),B=ALL[t].find(c=>c.ring===k&&c.ci===0&&c.cj===j);if(A&&B)trunk(A,B,s)}}
 // 蟲洞：成對連通遠方的扇區
 const portal=c=>{const d=Math.hypot(c.x,c.y);const p=add({x:c.x+c.x/d*62,y:c.y+c.y/d*62,s:SEC.findIndex((_,i)=>ALL[i].includes(c)),r:c.ring,t:'worm',n:uniq(c.nm+'之蟲洞'),st:[['dmg',5]],g:'◉'});link(p,near(c,p));return p};
 const wpair=(A,B)=>{const a=portal(A),b=portal(B);link(a,b);a.wp=b.id;b.wp=a.id};
 for(let s=0;s<4;s++)wpair(pick(ALL[s].filter(c=>c.ring===5)),pick(ALL[s+4].filter(c=>c.ring===5)));
 for(let s=1;s<8;s+=2)wpair(pick(ALL[s].filter(c=>c.ring===3)),pick(ALL[(s+3)%8].filter(c=>c.ring===4)));
 // 稜鏡：複製最近的重要天賦
 for(const n of N)if(n.t==='prism'){let b=null,bd=1e18;for(const o of N)if(o.t==='note'){const d=(o.x-n.x)**2+(o.y-n.y)**2;if(d<bd){bd=d;b=o}}n.cp=b.id}
 function trunk(A,B,s){
  const pa=near(A,B),pb=near(B,A);const dx=pb.x-pa.x,dy=pb.y-pa.y,dist=Math.hypot(dx,dy);
  const ring=Math.max(A.ring,B.ring);const sp=SPACING[Math.max(0,Math.min(A.ring,B.ring)-1)];const n=Math.max(0,Math.round(dist/sp)-1);
  const bend=(rnd()-.5)*0.35*dist;const mx=(pa.x+pb.x)/2-dy/dist*bend,my=(pa.y+pb.y)/2+dx/dist*bend;
  const mids=new Set(n>=2?[Math.floor((n+1)/2)]:[]);if(n>=5)mids.add(Math.max(1,Math.floor((n+1)/4)));
  let prev=pa;const smp=A.sm||B.sm||SEC[s].th[0][3];const f=1+0.2*(ring-1);
  for(let q=1;q<=n;q++){const t=q/(n+1),u=1-t;const x=u*u*pa.x+2*u*t*mx+t*t*pb.x,y=u*u*pa.y+2*u*t*my+t*t*pb.y;
   A.tc++;let o={x,y,s,r:ring,t:'small',n:`${A.nm}之徑・${cn(A.tc)}`,st:[[smp[0],Math.round(smp[1]*1.5*100)/100]],g:'',tr:1};
   let leaf=null;
   if(mids.has(q)){const u2=rnd();
    if(u2<0.35)Object.assign(o,{t:'grow',n:uniq(A.nm+'・新芽'),st:pick([[['layer_inc',Math.round(3*f)]],[['growth',Math.round(10*f)/10]]]),g:'芽'});
    else if(u2<0.65)Object.assign(o,{t:'tide',n:uniq(A.nm+'・潮汐'),st:[['tide_more',Math.round(10*f)],['calm_dr',3]],g:'潮'});
    else if(u2<0.85){const e=pick(EDGE);leaf={x:x-dy/dist*30,y:y+dx/dist*30,s,r:ring,t:'edge',n:uniq(A.nm+'・'+e[0]),st:e[1],g:'刃'}}
    else Object.assign(o,{t:'meteor',n:uniq(A.nm+'・流星'),st:[],g:'★'})}
   const nd=add(o);link(prev,nd);prev=nd;if(leaf)link(nd,add(leaf))}
  link(prev,pb);
 }
})();
export const EDGES=[];N.forEach(n=>n.adj.forEach(b=>{if(b>n.id)EDGES.push([n.id,b])}));
export const ndesc=n=>{
 if(n.t==='gate')return[`開啟第 ${n.r+1} 個技能槽（同一環的星門只算一次）`];
 if(n.t==='aura')return[`半徑 ${AURA_R} 內已點的一般天賦，效果 ×1.5（不影響基石、星門、分岔、雙刃等特殊節點）`];
 if(n.t==='prism')return[`複製最近的重要天賦「${N[n.cp].n}」的效果（該天賦也要點）`,...N[n.cp].st.map(([k,v])=>'　'+descStat(k,v))];
 if(n.t==='mu')return[MUT[n.sk][1],`需要裝備「${SK[n.sk].nm}」才有效`];
 if(n.t==='meteor'){const m=G&&!G.dead&&G.met&&G.met[n.id];return['每局隨機獲得以下其中一種效果'+(m?`，本局：${m.map(([k,v])=>descStat(k,v)).join('、')}`:'')]}
 const a=n.st.map(([k,v])=>descStat(k,v));
 if(n.t==='fork')a.push(`與「${N[n.ex].n}」互斥，只能二選一`);
 if(n.t==='worm')a.push(`連通遠方的「${N[n.wp].n}」`);
 return a};
export const TYN={start:'起點',root:'扇區入口',small:'路徑',star:'星座星',note:'重要天賦',key:'基石',gate:'星門',sock:'輔助孔',conv:'轉化',fork:'互斥分岔',mu:'質變',aura:'黑洞',prism:'稜鏡',grow:'成長星',tide:'潮汐',edge:'雙刃',meteor:'流星',worm:'蟲洞'};
export const NOTES=N.filter(n=>n.t!=='small'&&n.t!=='star'&&n.t!=='root'&&n.t!=='start').length;
export const blocked=(set,y)=>N[y].r>ringCap()||(N[y].t==='worm'&&ML('map')<3)||(N[y].ex!=null&&set.has(N[y].ex));

export function bfsPath(src,target){
 if(src.has(target))return[];
 const prev=new Int32Array(N.length).fill(-2);const q=[];
 for(const s of src){prev[s]=-1;q.push(s)}
 for(let i=0;i<q.length;i++){const x=q[i];if(x===target)break;for(const y of N[x].adj)if(prev[y]===-2&&!blocked(src,y)){prev[y]=x;q.push(y)}}
 if(prev[target]===-2)return null;
 const p=[];for(let x=target;!src.has(x);x=prev[x])p.push(x);return p.reverse();
}

'use strict';
import './state.js';
import { N, blockWhy } from './tree.js';

// ================= 路線工具 =================
// 從已有的節點出發，連到所有目標，總共花最少點（精確解：Dreyfus–Wagner 斯坦納樹）
export const GOAL_MAX=8;// shortcut: 目標數每多 1 個，計算量約 3 倍；要更多得改用近似解
// 星門的「先點幾個」在實際點亮時才檢查，規劃時不擋
const shut=(base,y)=>N[y].t!=='gate'&&blockWhy(base,y)!=null;
// 回傳要新增的節點（依可點的順序，近的目標先完成），連不到就回 null
export function solve(base,goals){
 goals=goals.filter(g=>!base.has(g));const K=goals.length,n=N.length;if(!K)return[];if(K>GOAL_MAX||goals.some(g=>shut(base,g)))return null;
 const w=N.map(o=>base.has(o.id)?0:shut(base,o.id)?-1:1),full=(1<<K)-1,INF=9999,D=[],B=[];
 for(let m=1;m<=full;m++){const d=D[m]=new Uint16Array(n).fill(INF),b=B[m]=new Int32Array(n);// b>0：從節點 b-1 來；b<0：兩個子集在此會合
  const lone=Math.log2(m);if(Number.isInteger(lone))d[goals[lone]]=1;
  for(let s=(m-1)&m;s>m-s;s=(s-1)&m){const x=D[s],y=D[m^s];for(let v=0;v<n;v++){const c=x[v]+y[v]-w[v];if(w[v]>=0&&c<d[v]){d[v]=c;b[v]=-s}}}
  // 每一步只花 0 或 1 點，用分桶代替優先佇列
  const Q=[];for(let v=0;v<n;v++)if(d[v]<INF)(Q[d[v]]||(Q[d[v]]=[])).push(v);
  for(let c=0;c<Q.length;c++)if(Q[c])for(const v of Q[c]){if(d[v]!==c)continue;for(const u of N[v].adj){if(w[u]<0)continue;const e=c+w[u];if(e<d[u]){d[u]=e;b[u]=v+1;(Q[e]||(Q[e]=[])).push(u)}}}}
 if(D[full][0]>=INF)return null;
 const got=new Set(),st=[[full,0]];while(st.length){const[m,v]=st.pop();if(w[v])got.add(v);const b=B[m][v];if(b>0)st.push([m,b-1]);else if(b<0)st.push([-b,v],[m^-b,v])}
 // 依目標遠近排出點亮順序
 const pv=new Map(),q=[...base];for(const x of q)for(const y of N[x].adj)if(got.has(y)&&!pv.has(y)){pv.set(y,x);q.push(y)}
 const out=[],seen=new Set();for(const g of q.filter(x=>goals.includes(x))){const p=[];for(let x=g;got.has(x)&&!seen.has(x);x=pv.get(x)){p.unshift(x);seen.add(x)}out.push(...p)}
 return out;
}

'use strict';
import '../state.js';
import { waiting } from '../game.js';
import { opt } from '../save.js';
import { $ } from '../util.js';

// ================= 拖曳移動：按住畫面任何地方拖，放開回到自動走位 =================
const R=44,DEAD=8;// 推到底的距離、起步前的容許晃動（畫面像素）
let D=null;// {id,x,y 起點,dx,dy 偏移,on 已經開始拖}
const cv=$('cv'),stop=()=>{D=null;if(G)G.mvd=null};
cv.addEventListener('pointerdown',e=>{if(D||!opt('mv')||!G||G.dead||waiting())return;D={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,on:false};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;if(!G||G.dead)return stop();
 const x=e.clientX-D.x,y=e.clientY-D.y,m=Math.hypot(x,y);if(!D.on&&m<DEAD)return;
 // 拖過之後再拉回中心＝站著不動
 const k=Math.min(1,m/R)/(m||1);D.on=true;D.dx=x*k*R;D.dy=y*k*R;G.mvd=m<DEAD?[0,0]:[x*k,y*k]});
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(D&&e.pointerId===D.id)stop()});
window.addEventListener('blur',stop);
export function drawDrag(cx){if(!D||!D.on||!G?.mvd)return;const b=cv.getBoundingClientRect(),x=D.x-b.left,y=D.y-b.top;
 cx.globalAlpha=1;cx.lineWidth=2;cx.strokeStyle='rgba(201,184,255,.45)';cx.fillStyle='rgba(20,16,32,.3)';cx.beginPath();cx.arc(x,y,R,0,7);cx.fill();cx.stroke();
 cx.fillStyle='rgba(201,184,255,.6)';cx.beginPath();cx.arc(x+D.dx,y+D.dy,16,0,7);cx.fill()}

'use strict';
import './state.js';
import { opt } from './save.js';

// ================= 音效與震動 =================
// 用振盪器合成短音，沒有音檔。每個音：[起音, 收音, 開始秒, 長度, 波形, 音量]
const SND={
 pick:[[660,660,0,.07,'triangle',.5],[990,990,.06,.12,'triangle',.5]],
 lv:[[523,523,0,.09,'triangle',.4],[659,659,.07,.09,'triangle',.4],[784,784,.14,.18,'triangle',.4]],
 crit:[[1500,700,0,.05,'square',.1]],
 boss:[[110,55,0,.7,'sawtooth',.5],[82,41,.12,.8,'sawtooth',.4]],
 win:[[523,523,0,.14,'triangle',.5],[659,659,.12,.14,'triangle',.5],[784,784,.24,.14,'triangle',.5],[1047,1047,.36,.5,'triangle',.5]],
 dead:[[330,82,0,.9,'triangle',.7]]};
// 同一種音最短間隔（秒）：暴擊很密，隔開才不吵
const GAP={crit:.15},VIB={boss:60,win:[40,60,40],dead:150},VOL=[0,.12,.25,.45];
export const canVib=()=>typeof navigator!=='undefined'&&!!navigator.vibrate;
let ac=null;const last={};
// 瀏覽器規定要碰過畫面才能出聲；切走再回來也可能被停掉，所以每次碰都確認一次
export function wake(){const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A||!opt('snd'))return;
 try{if(!ac){if(navigator.audioSession)navigator.audioSession.type='ambient';ac=new A()}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){ac=null}}
export function sfx(k){if(G&&G.silent)return;
 if(VIB[k]&&opt('vib')&&canVib())navigator.vibrate(VIB[k]);
 const vol=VOL[opt('snd')]||0;if(!vol||!ac||ac.state!=='running')return;
 const t=ac.currentTime;if(t-(last[k]??-1)<(GAP[k]||.05))return;last[k]=t;
 for(const[a,b,s,d,w,v]of SND[k]){const o=ac.createOscillator(),g=ac.createGain(),t0=t+s;o.type=w;o.frequency.setValueAtTime(a,t0);o.frequency.exponentialRampToValueAtTime(b,t0+d);
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol*v,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+d+.02)}}
if(typeof document!=='undefined')document.addEventListener('pointerup',wake,true);

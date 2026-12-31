'use strict';
import '../state.js';
import { EVO_LV } from '../evo.js';
import { hasBak, loadSave, opt, packSave, save, spdList, readSave, undoLoad, wipe } from '../save.js';
import { MARK } from '../maps.js';
import { flushOffers } from '../game.js';
import { canVib, sfx, wake } from '../sfx.js';
import { syncBtns } from './run.js';
import { STORY, STORY_ORDER } from '../story.js';
import { $, ask, showOn } from '../util.js';

// ================= 說明 =================
let HV='start';
const LOAD='取代目前進度？\n原進度會備份，可還原。';
function take(t){const j=readSave(t);if(!j)ask('存檔碼錯誤');else ask(LOAD,'匯入',()=>loadSave(j))}
function bindSave(){
 $('svc').onclick=async()=>{try{await navigator.clipboard.writeText(packSave());ask('已複製存檔碼')}catch(e){ask('無法複製，請改用下載檔案')}};
 $('svd').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([packSave()],{type:'text/plain'}));a.download=`深淵星盤-${new Date().toLocaleDateString('sv')}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)};
 $('svi').onclick=()=>take($('svt').value);
 $('svf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)take(await f.text())};
 if($('svu'))$('svu').onclick=()=>ask('還原匯入前的進度？','還原',undoLoad)}
// 設定：每一列 [名稱, 鍵, 選項]；倍速與自選跟戰鬥畫面的按鈕是同一個值
const OFF=[[0,'關'],[1,'開']];
const setVal=k=>k==='spd'?S.spd:k==='auto'?+!!S.autoP:opt(k);
function pickSet(k,v){if(k==='spd'){S.spd=v;syncBtns()}else if(k==='auto'){S.autoP=!!v;if(v)flushOffers()}else S.set[k]=v;
 save();if(k==='snd'&&v){wake();sfx('pick')}if(k==='vib'&&v)navigator.vibrate(60);rHelp()}
const setHtml=()=>{const sp=spdList(),row=([n,k,o])=>`<div class="opt"><span id="o-${k}">${n}</span><div class="seg" role="group" aria-labelledby="o-${k}">${o.map(([v,t])=>`<button data-o="${k}" data-n="${v}" class="${setVal(k)===v?'on':''}" aria-pressed="${setVal(k)===v}">${t}</button>`).join('')}</div></div>`;
 const sec=(t,l)=>`<div class="box"><h3>${t}</h3>${l.filter(Boolean).map(row).join('')}</div>`;
 return sec('聲音與手感',[['音效','snd',[[0,'關'],[1,'小'],[2,'中'],[3,'大']]],canVib()&&['震動','vib',OFF],['螢幕晃動','shk',OFF]])+
  sec('畫面',[['傷害數字','dn',OFF],['特效','fx',[[0,'精簡'],[1,'完整']]]])+
  sec('操作',[['拖曳移動','mv',OFF],sp.length>1&&['倍速','spd',sp.map(x=>[x,'×'+x])],sp.length>1&&['自動選寶石','auto',OFF],['切回時先暫停','bg',OFF]])};
export function rHelp(){
 const sec=(t,rs)=>`<div class="box"><h3>${t}</h3><dl class="pts">${rs.map(([t,d])=>`<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></div>`;
 const G={
 // 只留不說就容易卡住的規則，其他讓玩家自己發現
 start:()=>sec('玩法',[['過關','每層 60 秒後首領登場・打倒最後一層的首領'],['破綻','首領、精英停住時受傷 ×1.5'],['拖曳移動','按住畫面往想去的方向拖・放開恢復自動・拖曳時 ×1 倍速'],['選寶石','每 5 級一次・每隻首領一次'],['自動、倍速','通關地圖後開放']])+
  sec('寶石',[['輔助','標籤與主技能相同才能插'],['升星','同一顆輔助第 2 顆 2 星・第 4 顆 3 星'],['共鳴','同標籤的寶石湊滿 3、5、7 顆'],['進化',`主技能 Lv ${EVO_LV}・插上指定輔助・打倒首領`]])+
  sec('成長',[['英雄等級','依存活時間提升・給天賦點'],['印記','每 5 級、無光通關、提高光譜：各 +1'],['天賦','永久保留・由核心往外點'],['星塵','強化、鑄造星核'],['碎片','帶回英雄、精煉寶石'],['光譜','地圖難度・逐級開放']])+
  sec('歸墟之下',[['開放','通關超深淵帶'],['標記',`每 ${MARK} 層一個・保存當時配置`],['繼續','從標記的下一層開始・可重複使用'],['換技能','標記內的技能可一換一・花費碎片'],['倍速',`通過第 ${MARK+1} 層起：每層最高倍速 +0.1・最高 ×5`]])+
  sec('看懂數字',[['+%','同類相加'],['×','最後相乘'],['紅字','代價']])+`<p class="ver vr">版本 ${__VER__}</p>`,
 story:()=>`<div class="box"><h3>星誌 ${S.story.length}/${STORY_ORDER.length}</h3>${STORY_ORDER.filter(k=>S.story.includes(k)).map(k=>`<p><b>${STORY[k][0]}</b><br>${STORY[k][1].replace(/\n/g,'<br>')}</p>`).join('')}</div>`,
 set:()=>setHtml()+`<div class="box"><h3>存檔</h3><p>只存在這個瀏覽器・換手機前先備份</p><div class="svb"><button class="btn s" id="svc">複製存檔碼</button><button class="btn s" id="svd">下載檔案</button></div>
  <details><summary>匯入存檔</summary><div class="svb"><textarea id="svt" rows="3" placeholder="貼上存檔碼" aria-label="存檔碼"></textarea><button class="btn s" id="svi">匯入</button><label class="btn s">選擇檔案<input type="file" id="svf" accept=".txt,text/plain"></label></div></details>
  ${hasBak()?'<div class="svb"><button class="btn s" id="svu">還原匯入前的進度</button></div>':''}</div>
  <div class="box"><h3>重置</h3><p><button class="btn s" id="wipe">重置全部進度</button></p></div>`};
 const TB=[['start','說明'],['story','星誌'],['set','設定']];
 $('hp').innerHTML=`<div class="seg">${TB.map(([k,n])=>`<button data-h="${k}" class="${HV===k?'on':''}">${n}</button>`).join('')}</div>`+G[HV]();showOn($('hp'));
 $('hp').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{HV=b.dataset.h;rHelp();$('hp').scrollTop=0});
 $('hp').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>pickSet(b.dataset.o,+b.dataset.n));
 if($('svc'))bindSave();
 if($('wipe'))$('wipe').onclick=()=>{ask('刪除全部進度？無法還原','刪除',wipe)};
}

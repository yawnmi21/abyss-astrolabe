'use strict';
import '../state.js';
import { RESO, RT } from '../reso.js';
import { TAGN, fx } from '../text.js';
import { BMV } from '../boss.js';
import { EVO, EVO_LV, EVO_MAX } from '../evo.js';
import { SK, SU } from '../skills.js';
import { TD, TH } from '../game.js';
import { hasBak, loadSave, packSave, readSave, undoLoad, wipe } from '../save.js';
import { MAPS, TIERS } from '../maps.js';
import { STORY, STORY_ORDER } from '../story.js';
import { $, ask, showOn } from '../util.js';

// ================= 說明 =================
let HV='start';
const LOAD='用這份存檔取代目前的進度？\n目前的進度會留一份，可以換回來。';
function take(t){const j=readSave(t);if(!j)ask('這不是正確的存檔碼');else ask(LOAD,'匯入',()=>loadSave(j))}
function bindSave(){
 $('svc').onclick=async()=>{try{await navigator.clipboard.writeText(packSave());ask('已複製。貼到記事本或傳給自己保存。')}catch(e){ask('這個瀏覽器不能複製，請改用下載檔案。')}};
 $('svd').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([packSave()],{type:'text/plain'}));a.download=`深淵星盤-${new Date().toLocaleDateString('sv')}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)};
 $('svi').onclick=()=>take($('svt').value);
 $('svf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)take(await f.text())};
 if($('svu'))$('svu').onclick=()=>ask('換回匯入前的進度？','換回',undoLoad)}
export function rHelp(){
 // 每一列：[名稱, 說明, 名稱顏色]；fold 是平常收起來的細節
 const dl=rs=>`<dl class="pts">${rs.map(([t,d,c])=>`<dt${c?` style="color:${c}"`:''}>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;
 const fold=(t,rs)=>`<details><summary>${t}</summary>${dl(rs)}</details>`;
 const sec=(t,rs,more='')=>`<div class="box"><h3>${t}</h3>${dl(rs)}${more}</div>`;
 const G={
 start:()=>sec('玩法',[['戰鬥','英雄自己走位、施放技能'],['選寶石','每 5 級一次・每隻首領一次'],['過關','每層 60 秒後首領登場・打倒最後一層的首領'],['狂暴','首領 40 秒沒倒就變強'],['深淵潮','每 90 秒湧來 30 秒，怪物大增'],['暫停','點右上角或下方的技能'],['自動選擇','通關過的關卡可以開'],['倍速','通關透光帶 1.5 倍・午夜帶 2 倍・超深淵帶 3 倍']])+
  sec('換層',[['守燈','詞綴 ×1・星屑 +5'],['逐暗','詞綴 ×2・本局星塵 +30%・碎片 +20%'],['聽潮','詞綴 ×1・遇見一場奇遇']])+
  sec('奇遇',[['沉船商人','用星屑買寶石'],['無名祭壇','一顆輔助升一星・這局最大生命 −15%'],['封燈之匣','打倒 4 隻精英，選一顆稀有寶石']])+
  sec('資源',[['星塵','強化、鑄造星核・下潛、首領、首通取得'],['碎片','帶回英雄、精煉・首領、精英、存活時間取得'],['星核材料','升級星核・首領取得'],['星屑','重抽、封掉寶石・只在這一局有效']])+
  sec('用語',[['+%','同類相加'],['×','最後相乘'],['近處、遠處','距離 130 以內、260 以外'],['紅字','代價']]),
 map:()=>sec('地圖',MAPS.slice(1).map((m,i)=>[m.nm,`${m.n} 層・${['基本怪物','自爆怪很多','遠程怪很多・視野變暗','精英更多・帶兩條詞綴','每層的首領招式不同'][i]}`]))+
  sec('首領',[['破綻','首領停住時：受傷 ×1.5'],...MAPS.slice(1).map((m,i)=>[m.boss,`${BMV[i+1].mv}<br>${BMV[i+1].wk}`]),['歸墟之下','每層輪流用前四種招式']])+
  sec('解鎖',[['地圖','通關前一張就開・所有英雄共用'],['光譜','每位英雄各自爬・要先通關前一張地圖的同一級'],['首通獎勵','每格一次・較低光譜沒領的一起補領']])+
  sec('光譜',[['每級',`怪物生命 ×${TH}・傷害 ×${TD}・數量 +8%・速度 +3%・獎勵 +20%`],['英雄加成','每通關一級，傷害與生命 ×1.05'],['懲罰','每級多一條，往上累積']],fold('各級懲罰',TIERS.slice(1).map(T=>[`${T.k} ${T.nm}`,T.d,T.c])))+
  sec('歸墟之下',[['開放','通關超深淵帶・沒有終點'],['出發','精選 8 次，其餘自動配・或沿用上次'],['起跳點','最深紀錄超過第 20、25、30…層 2 層，就能從那層出發'],['侵蝕','第 20 層起，護甲與回復越來越弱'],['獎勵','第 20 層歸墟基石・第 25 層覺醒・第 30 層限定技能'],['深淵契約','最多 5 條限制・每條獎勵 +25%']]),
 tree:()=>sec('天賦點',[['升級','每級 1 點・逢 5 的倍數 2 點'],['地圖','無光通關 +2・每級光譜 +1・超深淵帶的光譜再 +1'],['歸墟','第 20 層起每 5 層 +1'],['重置','每位英雄第一次免費・之後每點花「等級 ÷ 5」星塵']])+
  sec('規劃',[['藍圖','右上角 1、2、3・只是規劃，不花點'],['目標','最多選 8 個節點，自動算最省的走法'],['標籤','綠圈產生該狀態・橘圈從中得利']])+
  sec('星盤',[['星輝','烈＝傷害・疾＝技能速度・元＝範圍・冥＝生命'],['星輝階','同色 5、12、25、45 點各給一次加成'],['星座','點一半有一半效果・點滿再給星輝'],['外環','通關午夜帶開第 4 環・深淵帶開蟲洞・超深淵帶開第 5 環']])+
  sec('特殊節點',[['星門','點滿一定數量後開放，選 1 個效果'],['精通','選 1 個效果'],['基石','改寫玩法，附帶代價'],['質變','改變一個技能的行為'],['稜鏡','複製最近的重要天賦'],['蟲洞','連到遠方扇區'],['星核孔','插星核，看半徑內的星'],['共鳴孔','插輔助，標籤相符的主技能都吃到']]),
 gem:()=>sec('寶石',[['技能槽','本局 Lv 3、8、15、24、34 各開一個'],['輔助','和主技能有相同標籤才能插'],['取代','滿槽時換掉等級最低的・繼承一半等級'],['淬鍊','指定的主技能 +2 級'],['進化',`主技能 Lv ${EVO_LV}，插著指定的輔助・下一隻首領給進化卡・每局最多 ${EVO_MAX} 個`],['升星','同一顆輔助第 2 顆 2 星，效果 ×1.5・第 4 顆 3 星，效果 ×2'],['重抽','免費 2 次，之後 10、20、40 星屑'],['封掉','這局不再出現・5 星屑']])+
  sec('局外準備',[['★ 偏好','出現率 ×1.5・不會被取代'],['星譜','收錄的寶石更常出現・Lv 1 ×1.5，Lv 10 ×2'],['精煉','每級讓插著它的主技能 +1 級'],['刻印','用碎片合成，指定第幾個技能槽上陣，用完消失'],['解鎖','首通獎勵・傳說輔助和部分技能由首領掉落']])+
  sec('技能進化',[['首領的寶石','會優先給還缺的那顆輔助'],['提示','寶石盤會寫還差什麼']],fold('十二種進化',Object.entries(EVO).map(([k,e])=>[e.nm,`${SK[k].nm}＋${SU[e.su].nm}<br>${fx(e.d)}`])))+
  sec('標籤共鳴',[['條件','同標籤的寶石達 3、5、7 顆・主技能和輔助都算']],fold('八種共鳴',RESO.map(r=>[r.nm,`${r.tags.map(t=>TAGN[t]).join('、')}${r.d.map((d,i)=>`<br>${RT[i]} 顆　${d}`).join('')}`,r.c])))+
  sec('敵人狀態',[['點燃','持續掉血 3 秒'],['中毒','持續掉血 4 秒・最多 10 層'],['流血','3 秒內每秒損失擊中傷害的 30%'],['冰緩','變慢 2 秒'],['感電','受傷 +20%・持續 3 秒'],['凍住','不能動，也不能攻擊'],['沉睡','不動也不攻擊・醒來後 2 秒內不會再睡']],fold('數值上限',[['減傷','護甲 60%・遠程 60%・輔助合計 20%・召喚物合計 20%'],['回復','吸血每秒 4%・輔助每秒回復合計 1.5%'],['冷卻','冷卻縮減 60%・不進冷卻 50%'],['斬殺線','20%'],['受擊施放','每秒一次'],['本局成長','天賦 200%・疊勢 60%・成長與茁壯 50%']])),
 hero:()=>sec('英雄',[['帶回','通關對應的地圖，再花碎片'],['特質','每位不同，自動生效・英雄 Lv 3、8 各多開一個'],['等級','看存活時間・沒有上限'],['追趕','等級不到最高那位的一半時，經驗 ×1.5']])+
  sec('星路',[['位置','天賦樹核心旁的三條路，每位英雄不同'],['起、承、合','英雄 Lv 5、12、20 開放'],['承','二選一・英雄 Lv 40、50、60 各多一條可以都點'],['宿命','英雄 Lv 30 開放・改寫玩法・三條只能選一個'],['覺醒','歸墟第 25 層開放']])+
  sec('印記',[['取得','每 5 級 1 點・無光通關一張地圖 1 點・最高光譜每級 1 點'],['路徑','只能放在已點亮的天賦，從核心一路接過去'],['重置','免費']],fold('加星效果',[['一般天賦','效果 ×2、×3、×4'],['基石','代價 −25%、−50%，第 3 星好處 +25%'],['精通','開第 5 個選項、同時選 2 個、效果 ×1.5'],['起、承、合','每星效果 +25%・沒有上限'],['宿命','每星傷害與生命 ×1.03・沒有上限'],['花費','起、承、合與宿命每 3 星貴 1 點']])),
 story:()=>`<div class="box"><h3>星誌 ${S.story.length}/${STORY_ORDER.length}</h3>${STORY_ORDER.filter(k=>S.story.includes(k)).map(k=>`<p><b>${STORY[k][0]}</b><br>${STORY[k][1].replace(/\n/g,'<br>')}</p>`).join('')}</div>
  <div class="box"><h3>存檔</h3><p>存檔只在這個瀏覽器裡。換手機或清除瀏覽資料前，先備份一份。</p><div class="svb"><button class="btn s" id="svc">複製存檔碼</button><button class="btn s" id="svd">下載檔案</button></div>
  <details><summary>匯入存檔</summary><div class="svb"><textarea id="svt" rows="3" placeholder="貼上存檔碼" aria-label="存檔碼"></textarea><button class="btn s" id="svi">匯入</button><label class="btn s">選擇檔案<input type="file" id="svf" accept=".txt,text/plain"></label></div></details>
  ${hasBak()?'<div class="svb"><button class="btn s" id="svu">換回匯入前的進度</button></div>':''}</div>
  <div class="box"><h3>版本 ${__VER__}</h3><p><button class="btn s" id="wipe">重置全部進度</button></p></div>`};
 const TB=[['start','入門'],['map','地圖'],['tree','天賦'],['gem','寶石'],['hero','英雄'],['story','星誌與存檔']];
 $('hp').innerHTML=`<div class="chips">${TB.map(([k,n])=>`<button data-h="${k}" class="${HV===k?'on':''}">${n}</button>`).join('')}</div>`+G[HV]();showOn($('hp'));
 $('hp').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{HV=b.dataset.h;rHelp();$('hp').scrollTop=0});
 if($('svc'))bindSave();
 if($('wipe'))$('wipe').onclick=()=>{ask('刪除全部進度？無法復原','刪除',wipe)};
}

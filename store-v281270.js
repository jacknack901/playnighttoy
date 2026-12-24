/* 頑夜 TOY｜補給站、門市活動、貨幣說明、新手引導 v28.12.70
 * 價格、限購、門檻、代碼都由後端決定，這裡只顯示。領獎先改畫面，背景存檔。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.st{display:grid;gap:18px}.st [hidden]{display:none!important}.st canvas,.st-dlg canvas{image-rendering:pixelated;object-fit:contain}
.st-top{padding:16px 18px;background:var(--ink);color:#fff}.st-top h2{color:var(--gold)!important;margin:0 0 4px!important}.st-top p{margin:0;font-size:16px;line-height:1.55;color:#dbe5fb}.st-top strong{font:400 34px/1.2 var(--pix);color:#fff}.st-track{height:18px;margin:10px 0 8px;background:#101b38}.st-track u{display:block;height:100%;background:var(--gold);box-shadow:inset 0 -6px 0 var(--gold2)}
.st-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.st-act .av-btn{color:#1d2b4f!important;flex:1 1 130px;display:grid;place-items:center;text-decoration:none;white-space:nowrap}
.st-tier{display:grid;gap:10px;margin:12px 0 0;padding:0;list-style:none}.st-tier li{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:10px;background:var(--paper)}.st-tier li.ready{background:#fff1c2}.st-tier b{font:400 19px/1.25 var(--pix)}.st-tier small{display:block;font-size:14px;color:#46557f}.st-tier .av-btn{min-height:44px;min-width:84px;padding:0 10px 4px}
.st-rw{display:flex;flex-wrap:wrap;gap:6px 12px;margin:0;padding:0;list-style:none}.st-rw li,.st-tier .st-rw li{display:flex;gap:6px;align-items:center;padding:0;background:none;font-size:15px}.st-rw canvas{width:32px;height:32px}
.st-packs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:16px;margin:12px 0 0;padding:4px;list-style:none}.st-packs>li{display:grid;grid-template-rows:auto 1fr auto;gap:10px;padding:14px;background:#fff;box-shadow:0 -3px 0 var(--ink),0 3px 0 var(--ink),-3px 0 0 var(--ink),3px 0 0 var(--ink)}.st-packs h3{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:0!important;font-size:21px!important}.st-packs em{padding:3px 8px;background:#dfe8fa;font:400 14px/1.3 var(--pix);font-style:normal;white-space:nowrap}.st-packs .out{opacity:.6}.st-packs .av-btn{width:calc(100% - 6px);min-height:52px;font-size:20px}
.st-ev{display:grid;gap:12px;margin:10px 0 0;padding:0;list-style:none}.st-ev li{display:grid;gap:6px;padding:12px;background:var(--paper)}.st-ev .done{opacity:.65}.st-ev b{font:400 20px/1.3 var(--pix)}.st-code{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.st-code input{flex:1 1 150px;min-width:0;min-height:50px;padding:0 12px;font-size:18px;letter-spacing:.08em;text-transform:uppercase}.st-code input::placeholder{letter-spacing:0;text-transform:none}
.st-days{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.st-days i{display:grid;place-items:center;width:38px;height:38px;background:#d5dff2;color:#51608a;font:400 17px/1 var(--pix)}.st-days i.on{background:#1f7a4a;color:#fff}.st-order{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:12px;background:#fff1c2}.st-order>div{flex:1;min-width:170px}.st-pay{white-space:pre-line;padding:12px;background:#fff;overflow-wrap:anywhere}
.st-dlg{display:grid;gap:12px;padding:18px}.st-dlg h2{margin:0;display:flex;gap:10px;align-items:center}.st-dlg h2 canvas{width:42px;height:42px}.st-dlg h3{margin:4px 0 0;font:400 18px/1.3 "PN Pixel",sans-serif}.st-dlg p{margin:0}.st-dlg ul{display:grid;gap:8px;margin:0;padding:0;list-style:none}.st-dlg li{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 10px;background:#eef3fc;line-height:1.45}.st-dlg li>canvas{flex:none;width:38px;height:38px}.st-dlg li>span{flex:1}.st-dlg .st-rw{display:flex}.st-dlg .st-rw li{justify-content:flex-start;background:none;padding:0}.st-dlg li .av-btn{flex:none;min-height:42px;padding:0 12px 4px;font-size:16px}.st-yes{padding:10px 12px;background:#e4f6ec;color:#14532f;font-weight:700}.st-no{padding:10px 12px;background:#fff1c2;color:#5a4200;font-weight:700}
.st-steps li{align-items:flex-start}.st-steps li>span{flex:1}.st-steps li.ok{background:#e4f6ec;color:#14532f}.st-steps b{display:block}.st-steps small{font-size:14px;color:inherit}
@media(max-width:480px){.st-tier li{grid-template-columns:minmax(0,1fr) auto}.st-tier li>.st-rw{grid-column:1/-1;grid-row:2}}`;
document.head.append(css);
const KEY='wanye:store',TAG='wanye:guideSeen';
/* 每種貨幣：做什麼、去哪用、去哪拿、能不能變成錢 */
const COIN={
  vip:['會員點數','vip','1 點 = NT$1，結帳直接折抵。',[['結帳折抵',null,'結帳時選用點數'],['買禮包','store'],['夜晶不夠時加速打怪','hunt']],[['在店裡或商城消費','shop'],['挖礦的夜晶換點數','purse'],['任務獎勵','task']],'y','這就是錢，直接折抵結帳金額。'],
  crystal:['夜晶','crystal','挖礦挖到的寶石，可以換會員點數。',[['300 個換 1 點','purse'],['換抽獎券碎片、盲盒券','purse'],['換掛機加速','purse']],[['挖礦','mine'],['每天用金幣換一次','purse']],'y','可以換成點數折抵。每人每月有上限。'],
  gold:['夜銀金幣','gold','打怪的錢，用來讓角色變強。',[['強化裝備','hunt','gear'],['升級鎬子','mine'],['每天換一次夜晶','purse']],[['掛機寶物，離線也會累積','hunt'],['闖關、挖礦','hunt'],['金幣袋','store']],'n','不能換點數或現金。關卡越後面給越多。'],
  dust:['鐵屑','dust','強化裝備的材料。',[['強化裝備','hunt','gear'],['重洗詞條','hunt','gear'],['升級鎬子','mine']],[['分解不要的裝備','hunt','gear'],['挖礦','mine'],['鐵屑包','store']],'n','不能換點數或現金。'],
  shard:['抽獎券碎片','shard','10 個合成 1 張抽獎券，抽店裡的真獎品。',[['合成抽獎券','task'],['雜貨店買造型和材料','trade']],[['每日任務','task'],['打贏 Boss','hunt'],['刮刮樂、卡片集滿一頁','today']],'n','不能換現金，但能變成抽獎券，抽真的商品。'],
  gticket:['金色抽獎券','gticket','店家親自發的券，抽頑夜抽裡只收金色抽獎券的套組。',[['去選籤','timed']],[['店家在比賽或活動發放',null]],'n','不能換現金，也不能用普通抽獎券換。'],
  ticket:['普通抽獎券','ticket','到「線上抽賞 → 頑夜抽」，選一支籤抽真的商品。',[['去選籤','timed']],[['10 個碎片合成','task'],['追蹤我們、邀請好友','task'],['店裡消費回饋','season']],'n','不能換現金，抽中的是真的商品，到店領。'],
  coin:['幸運幣','coin','盲盒抽到重複的會變成它，存夠直接換指定造型。',[['換指定的造型和寵物','box']],[['盲盒抽到重複的','box'],['挖礦','mine']],'n','不能換點數或現金。'],
  boxkey:['盲盒券','boxkey','1 張開 1 個盲盒。',[['開盲盒','box'],['換 30 點挖礦體力','mine']],[['夜晶兌換','purse'],['店裡或轉帳購買','box']],'n','不能換點數或現金。'],
  shell:['貝殼','shell','釣到的魚換來的，在貝殼商店用。',[['換材料、碎片、陀螺零件','fish']],[['甩竿釣魚','fish'],['每 1 小時收網','fish']],'n','不能換點數或現金。'],
  goods:['實體商品碎片','gem:4','集滿就到店裡領真的商品，不用抽。',[['選一件想要的商品','goods']],[['玩完當天的刮刮樂、陀螺和卡包','today'],['打贏陀螺 Boss','top'],['店裡消費送金卡','today']],'n','不能換現金，集滿直接換商品。']
};
window.STORE_UI=A=>{
const {esc,num}=A;let S=null,tk='',busy='',at=0,loading=false,err='',root=null,tab='',order={},last5='',codeT='',visT='',adult=false,seen='';
const cv=(i,x='')=>`<canvas data-si="${esc(i)}"${x} aria-hidden="true"></canvas>`,rw=l=>`<ul class="st-rw">${l.map(r=>`<li title="${esc(r.desc||'')}">${cv(r.icon)}${esc(r.name)} ${r.n} 個</li>`).join('')}</ul>`,off=x=>x?' disabled':'';
const pics=e=>e.querySelectorAll('canvas[data-si]').forEach(c=>{const v=c.dataset.si;let p=null;try{if((v==='gold'||v==='dust')&&window.HN_ART)p=HN_ART.coin(v);else if(v==='shell'&&window.PX_FISH)return PX_FISH('shell',c);else if(v==='crystal'&&window.MINE_CRYSTAL)p=MINE_CRYSTAL();else p=A.picOf(v)}catch(x){}if(p){c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0)}});
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({t:tk,S}))}catch(e){}};
function news(){
  const r=l=>l.filter(x=>x.state==='ready').length,a=S&&S.on?r(S.spend.tiers):0,b=S&&S.on?r(S.visit.tiers)+r(S.missions):0;
  document.querySelectorAll('.st-n').forEach(e=>{e.hidden=!a;e.textContent=a;e.setAttribute('aria-label',a+' 個消費獎勵可以領')});document.querySelectorAll('.ev-n').forEach(e=>{e.hidden=!b;e.textContent=b;e.setAttribute('aria-label',b+' 個活動獎勵可以領')});
  dispatchEvent(new Event('wanye:store'))}
async function load(force){
  if(!A.on())return;const t=A.token();if(tk!==t){tk=t;S=null;at=0;try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.t===t)S=c.S}catch(e){}if(S)setTimeout(news,0)}
  if(loading||!force&&Date.now()-at<120000)return;loading=true;err='';
  try{const d=await WANYE_RPC.write('storeV281270',[t,A.device(),{}],45000);if(t!==A.token())return;S=d.store;at=Date.now();keep()}
  catch(e){at=Date.now()-60000;const m=e.message||'';if(!A.dead(m))err=/不支援的公開 API|不允許|is not defined/.test(m)?'補給站正在準備中，請晚點再來。':m||'讀取失敗，請再試一次。'}
  finally{loading=false;news();paint()}}
async function call(key,p,patch,show){
  if(busy)return null;busy=key;const old=JSON.stringify(S);if(patch)patch(S);paint();const id=order[key]=order[key]||A.rid(),t=A.token();
  try{const d=await WANYE_RPC.write('storeV281270',[t,A.device(),{...p,requestId:id}],60000);delete order[key];if(t!==A.token())return null;S=d.store;at=Date.now();keep();A.done(d);busy='';news();paint();return d}
  catch(e){busy='';const m=e.message||'沒有成功，請再試一次。';if(!/逾時|連線|中斷|network|fetch|timeout/i.test(m))delete order[key];S=JSON.parse(old);if(show)show.fail();if(!A.dead(m))A.say(m,1);news();paint();load(true);return null}}
/* ---- 補給站 ---- */
const claimBtn=(x,line,key)=>x.state==='claimed'?'<span class="note">已領取</span>':`<button class="av-btn${x.state==='ready'?' go':''}" type="button" data-st="claim" data-l="${line}" data-k="${esc(key)}"${off(x.state!=='ready'||busy)}>${x.state==='ready'?'領取':'還沒到'}</button>`;
function storeHtml(){
  const s=S.spend,nx=s.tiers.find(t=>t.at>s.now),top=s.tiers[s.tiers.length-1],o=S.order;
  return `<section class="st-top"><h2>${S.month} 月消費獎勵</h2><p>在店裡或商城消費，馬上送裝備，讓角色變強。</p><strong>NT$ ${num(s.now)}</strong><div class="st-track"><u style="width:${Math.min(100,s.now/(nx?nx.at:top.at)*100)}%"></u></div><p>${nx?`再消費 NT$ ${num(nx.at-s.now)}，送${esc(nx.rewards.map(r=>r.name+' '+r.n+' 個').join('、'))}。`:'這個月的獎勵全部達成了！'}</p><div class="st-act"><a class="av-btn go" href="./shop.html">逛商城</a><a class="av-btn" href="./online.html">線上抽賞</a></div></section>
<section class="g-card"><h2>每一階送什麼</h2><p class="note">依會員這個月的消費計算，結帳時記得報手機號碼。每月 1 號重新計算，沒領的不會保留。</p><ul class="st-tier">${s.tiers.map(t=>`<li class="${t.state}"><b>滿 ${num(t.at)}</b>${rw(t.rewards)}${claimBtn(t,'spend',t.at)}</li>`).join('')}</ul></section>
<section class="g-card"><h2>禮包</h2><p>內容固定，買之前就看得到，不是抽的。只能在頑夜村用，不能換點數或現金。</p><div class="st-order" style="margin-top:10px"><div><b>到店付款，也可以轉帳</b><p>想轉帳請洽詢官方 LINE，告訴我們禮包名稱和會員手機號碼，確認收款後就會放進背包。</p></div><a class="av-btn go" href="https://lin.ee/sUCSbJV" target="_blank" rel="noopener noreferrer">洽詢官方 LINE</a></div>${o?`<div class="st-order"><div><b>${esc(o.title)}，NT$ ${num(o.price)}</b><p>${o.status==='待付款'?'還沒付款':'已回報後五碼 '+esc(o.last5)+'，等店家確認'}</p></div>${o.status==='待付款'?`<button class="av-btn" type="button" data-st="cancel" data-k="${esc(o.id)}"${off(busy)}>取消訂單</button>`:''}</div>${o.status==='待付款'&&S.cash?`<p class="st-pay">${esc(S.cash.pay)}</p><form class="st-code" data-stpaid="${esc(o.id)}"><input id="stLast" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="轉帳帳號後五碼" aria-label="轉帳帳號後五碼" value="${esc(last5)}"><button class="av-btn go"${off(busy)}>我付款了</button></form>`:''}`:''}
<ul class="st-packs">${S.packs.map(p=>`<li class="${p.left?'':'out'}"><h3>${esc(p.name)}${p.limit?`<em>${esc(p.limit)}</em>`:''}</h3>${rw(p.rewards)}<button class="av-btn${p.left?' go':''}" type="button" data-st="pack" data-k="${esc(p.id)}"${off(!p.left||busy)}>${p.left?'NT$ '+num(p.price):'買完了'}</button></li>`).join('')}</ul>
<p class="note" style="margin-top:12px">未滿 18 歲請先得到家長同意。每人每月有購買上限。</p></section>`}
/* ---- 門市活動 ---- */
function eventHtml(){
  const v=S.visit,mx=Math.max(...v.tiers.map(t=>t.at));
  return `<section class="g-card"><h2>門市限定活動</h2>${S.events.length?`<ul class="st-ev">${S.events.map(e=>`<li class="${e.done?'done':''}"><b>${esc(e.name)}</b><span>${esc(e.start===e.end?md(e.start):md(e.start)+' 到 '+md(e.end))}</span>${e.desc?`<p>${esc(e.desc)}</p>`:''}${rw(e.rewards)}${e.done?'<span class="note">已經領過了</span>':''}</li>`).join('')}</ul>`:'<p>目前沒有公布中的活動。店裡有時會藏活動代碼，看到就能輸入。</p>'}<form class="st-code" data-stcode><input id="stCode" maxlength="16" autocomplete="off" autocapitalize="characters" placeholder="輸入店裡公布的活動代碼" aria-label="活動代碼" value="${esc(codeT)}"><button class="av-btn go"${off(busy)}>兌換</button></form></section>
${v.on?`<section class="g-card"><h2>來店打卡，${S.month} 月 ${v.now} 天</h2><p>到店裡看今天的 6 碼暗號，輸入就算來店 1 天。暗號每天會換，不用消費。</p><div class="st-days" aria-hidden="true">${Array.from({length:mx},(_,i)=>`<i class="${i<v.now?'on':''}">${i<v.now?'✓':i+1}</i>`).join('')}</div>${v.today?'<p class="st-yes">今天已經打卡了，明天再來。</p>':`<form class="st-code" data-stvisit><input id="stVisit" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="今天的 6 碼暗號" aria-label="今天的來店暗號" value="${esc(visT)}"><button class="av-btn go"${off(busy)}>打卡</button></form>`}<ul class="st-tier">${v.tiers.map(t=>`<li class="${t.state}"><b>來 ${t.at} 天</b>${rw(t.rewards)}${claimBtn(t,'visit',t.at)}</li>`).join('')}</ul></section>`:''}
${S.missions.length?`<section class="g-card"><h2>${S.month} 月消費任務</h2><p>買指定分類的商品，結帳報會員就會累積。</p><ul class="st-tier">${S.missions.map(m=>`<li class="${m.state}"><div><b>買${esc(m.cat)}</b><small>${num(Math.min(m.now,m.min))} / ${num(m.min)} 元</small></div>${rw(m.rewards)}${m.state==='lock'?`<a class="av-btn" style="display:grid;place-items:center;text-decoration:none" href="${m.cat==='一番賞'?'./online.html':'./shop.html?category='+encodeURIComponent(m.cat)}">去買</a>`:claimBtn(m,'mission',m.id)}</li>`).join('')}</ul></section>`:''}
<section class="g-card"><h2>門市資訊</h2><p>台北市萬華區漢口街二段 88 號 1 樓，西門町商圈。</p><div class="st-act"><a class="av-btn go" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('台北市萬華區漢口街二段88號')}" target="_blank" rel="noopener noreferrer">導航到店</a><a class="av-btn" href="./activities.html">看全部活動</a></div></section>`}
const md=d=>String(d||'').slice(5).replace('-','/');
function paint(){
  if(!root||!tab)return;const f=document.activeElement&&/^st(Last|Code|Visit)$/.test(document.activeElement.id)?document.activeElement.id:'';
  root.innerHTML=`<div class="st">${!S?err?`<div class="av-msg"><span>${esc(err)}</span><button class="av-btn go" type="button" data-st="retry">重新讀取</button></div>`:(window.G_LOAD?G_LOAD(tab==='store'?'補給站開門中':'正在看店裡的活動'):'讀取中…'):!S.on?'<p class="av-lead">補給站目前沒有開放。</p>':tab==='store'?storeHtml():eventHtml()}</div>`;
  pics(root);if(f){const e=document.getElementById(f);if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}}
/* ---- 視窗 ---- */
function dlg(h,label){let e=document.getElementById('stDlg');if(!e){e=document.createElement('dialog');e.id='stDlg';e.className='av-dlg';document.body.append(e);e.addEventListener('click',x=>{if(x.target===e||x.target.closest('[data-stx]'))e.close()})}e.innerHTML=`<div class="st-dlg">${h}</div>`;e.setAttribute('aria-label',label);pics(e);if(!e.open)e.showModal();return e}
const shut=()=>{const e=document.getElementById('stDlg');if(e&&e.open)e.close()};
function askPack(id){
  const p=S.packs.find(x=>x.id===id),have=A.points();if(!p)return;
  dlg(`<h2>${esc(p.name)}</h2><ul>${p.rewards.map(r=>`<li>${cv(r.icon)}<span><b>${esc(r.name)} ${r.n} 個</b><br><small>${esc(r.desc)}</small></span></li>`).join('')}</ul><h3>怎麼買</h3>${S.points?`<button class="av-btn go" type="button" data-st="buyp" data-k="${esc(id)}"${off(have<p.price)}>用 ${num(p.price)} 點，馬上拿到</button><p class="note">你有 ${num(have)} 點。${have<p.price?'點數不夠。':''}</p>`:''}${S.cash?`<label class="bx-check"><input type="checkbox" id="stAdult"${adult?' checked':''}>我已滿 18 歲</label><button class="av-btn" type="button" data-st="buyc" data-k="${esc(id)}">轉帳 NT$ ${num(p.price)}</button>`:''}<p class="st-no">到店付現：跟店員說「${esc(p.name)}」和手機號碼，NT$ ${num(p.price)}，當場放進背包。</p><p class="st-no">轉帳：洽詢官方 LINE，告訴店員「${esc(p.name)}」和會員手機號碼。</p><a class="av-btn" style="display:grid;place-items:center;text-decoration:none" href="https://lin.ee/sUCSbJV" target="_blank" rel="noopener noreferrer">洽詢官方 LINE 轉帳</a><button class="av-btn" type="button" data-stx>先不要</button>`,p.name)}
async function buy(id,pay){
  const p=S.packs.find(x=>x.id===id);if(!p)return;if(pay==='cash'&&!(document.getElementById('stAdult')||{}).checked)return A.say('請先勾選「我已滿 18 歲」。',1);
  shut();const show=pay==='points'&&window.PX_SHOW?PX_SHOW.open({kind:'gift',title:'打開'+p.name,icon:A.picOf(p.rewards[0].icon),min:700,lines:['店員正在拿給你…']}):null,d=await call('buy'+id+pay,{action:'buy',id,price:p.price,pay,adult},null,show);
  if(!d)return;if(show){await show.ok({title:'拿到了！',text:p.rewards.map(r=>r.name+' '+r.n+' 個').join('、')+'，放進背包了。',icon:A.picOf(p.rewards[0].icon)});A.go('hunt','item')}else A.say('訂單成立了，請依照付款方式轉帳。')}
/* 點任何貨幣都會跳出來的說明 */
function coin(id){const c=COIN[id];if(!c)return;const row=x=>`<li><span>${esc(x[0])}${x[1]===null&&x[2]?`<br><small>${esc(x[2])}</small>`:''}</span>${x[1]?`<button class="av-btn" type="button" data-st="go" data-k="${x[1]}" data-k2="${x[1]==='hunt'&&x[2]||''}">前往</button>`:''}</li>`;
  dlg(`<h2>${cv(c[1])}${esc(c[0])}</h2><p>${esc(c[2])}</p><p class="${c[5]==='y'?'st-yes':'st-no'}">${esc(c[6])}</p><h3>可以拿來做什麼</h3><ul>${c[3].map(row).join('')}</ul><h3>怎麼拿到</h3><ul>${c[4].map(row).join('')}</ul><button class="av-btn" type="button" data-stx>知道了</button>`,c[0])}
/* 新手引導 */
const guide=()=>S&&S.on&&S.guide||null;
function openGuide(first){
  const g=guide();if(!g){if(first&&!S)return void load(true).then(()=>guide()&&openGuide());return}const n=g.steps.filter(x=>x.done).length,all=n===g.steps.length;
  dlg(`<h2>${cv('tome:3')}新手引導 ${n} / ${g.steps.length}</h2><p>照順序做，就會知道每樣東西要幹嘛。全部做完送：</p>${rw(g.rewards)}<ul class="st-steps">${g.steps.map(x=>`<li class="${x.done?'ok':''}"><span><b>${x.done?'✓ ':''}${esc(x.text)}</b><small>${esc(x.why)}</small></span>${x.done?'':`<button class="av-btn" type="button" data-st="go" data-k="${x.go}">去做</button>`}</li>`).join('')}</ul><h3>先記住這三件事</h3><p>1. 打怪拿金幣和裝備，金幣拿來強化。</p><p>2. 挖礦拿夜晶，夜晶換點數，點數結帳折抵。</p><p>3. 碎片合成抽獎券，抽店裡的真商品。</p>${all?'<button class="av-btn go" type="button" data-st="guide">領取獎勵</button>':'<button class="av-btn" type="button" data-stx>關閉</button>'}`,'新手引導')}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-st]');if(!b||b.disabled)return;const a=b.dataset.st,k=b.dataset.k;
  if(a==='retry'){err='';paint();return void load(true)}
  if(a==='go'){shut();if(k==='shop'){location.href='./shop.html';return}return A.go(k,b.dataset.k2)}
  if(a==='pack')return askPack(k);if(a==='buyp')return void buy(k,'points');if(a==='buyc')return void buy(k,'cash');
  if(a==='cancel'){if(await call('cancel'+k,{action:'cancel',id:k}))A.say('訂單取消了。');return}
  if(a==='guide'){shut();A.snd('win');const d=await call('guide',{action:'claim',line:'guide',key:'1'},s=>{s.guide=null});if(d)A.say('領到'+d.done.got+'。到打怪的「道具」使用。');return}
  if(a==='claim'){const l=b.dataset.l,x=(l==='mission'?S.missions:S[l].tiers).find(y=>String(l==='mission'?y.id:y.at)===k);if(!x)return;A.snd('chest');A.say('領到'+x.rewards.map(r=>r.name+' '+r.n+' 個').join('、')+'，放進背包了。');return void call('claim'+l+k,{action:'claim',line:l,key:k},()=>{x.state='claimed'})}
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='stLast')last5=t.value.replace(/\D/g,'');else if(t.id==='stCode')codeT=t.value;else if(t.id==='stVisit')visT=t.value;else if(t.id==='stAdult')adult=t.checked});
document.addEventListener('submit',async e=>{const f=e.target;if(!f.matches('[data-stpaid],[data-stcode],[data-stvisit]'))return;e.preventDefault();if(busy)return;
  if(f.dataset.stpaid){if(!/^\d{5}$/.test(last5))return A.say('後五碼要填 5 位數字。',1);if(await call('paid'+last5,{action:'paid',id:f.dataset.stpaid,last5})){last5='';A.say('收到了，店家確認後就放進背包。')}return}
  if(f.matches('[data-stcode]')){if(!codeT.trim())return A.say('請輸入活動代碼。',1);const d=await call('code'+codeT,{action:'code',code:codeT});if(d){codeT='';A.snd('win');A.say(`${d.done.title}：領到${d.done.got}。`);paint()}return}
  if(visT.replace(/[\s-]/g,'').length!==6)return A.say('請輸入 6 碼暗號。',1);busy='visit';paint();
  try{const d=await WANYE_RPC.write('claimSeasonV281243',[A.token(),A.device(),{line:'visit',code:visT}],60000);visT='';A.snd('win');A.say(d.replayed?'今天已經打過卡了。':'打卡成功，領到'+(d.gotText||'獎勵')+'。');A.done(d)}catch(x){if(!A.dead(x.message||''))A.say(x.message||'沒有成功，請再試一次。',1)}busy='';paint();load(true)});
return{load,guide,openGuide,coin,show(el,t){root=el;const f=t&&t!==tab;tab=t;if(!t)return;if(f)err='';paint();load()}}};
window.COIN_HELP=COIN;
})();

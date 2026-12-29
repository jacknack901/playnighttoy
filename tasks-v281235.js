/* 頑夜 TOY｜頑夜村 v28.12.43
 * 上方選單加「頑夜村」，點了會到「我的角色」頁（任務、換裝、寵物同一頁）；沒登入就先去登入，登入後自動回來。
 * 進度與獎勵一律由後端計算，這裡只負責顯示。 */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const num=v=>Math.round(Number(v||0)).toLocaleString('zh-TW');
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'';
const KEY='wanye:tasks',DEAD=/失效|重新登入|停用|裝置|重新輸入/;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
const store=d=>{try{localStorage.setItem(KEY,JSON.stringify({at:Date.now(),token:token(),data:d}))}catch(e){}};
let data=null,expired='',loading=false,busy='',error='',open='',note='',seq=0;
const drafts={};
const authed=()=>!!token()&&expired!==token();
const HOME='./avatar.html',box=()=>$('#avTasks'),here=()=>!!box();

document.head.insertAdjacentHTML('beforeend',`<style>
.tc-open{position:relative}
.head-actions .tc-pill{display:none;margin-right:7px;align-items:center;gap:6px;min-height:42px;padding:0 13px;border:1px solid #dbe4f5;border-radius:13px;background:#fff;color:#11275c;font:inherit;font-size:14px;font-weight:800;white-space:nowrap;cursor:pointer}
@media(max-width:1024px),(hover:none) and (pointer:coarse){.head-actions .tc-pill{display:inline-flex}}
@media(min-width:1101px) and (max-width:1240px){.site-header .nav{gap:2px}.site-header .nav a{padding-inline:8px}}
.tc-n{display:inline-grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border-radius:10px;background:#c62f3b;color:#fff;font-size:12px;font-weight:800;line-height:1}.tc-n[hidden]{display:none}
.tc{color:#22365f}.tc *{box-sizing:border-box}.tc [hidden]{display:none!important}
.tc p{margin:0;font-size:14px;line-height:1.6;color:#52648a}
.tc-note{margin:0 0 14px!important;padding:11px 13px;border-radius:12px;background:#eaf6ef;color:#1c6540!important}.tc-note.bad{background:#fdeeee;color:#a3262f!important}
.tc-bar{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:16px;padding:14px;border-radius:14px;background:#11275c}.tc-bar b{display:block;font-size:16px;color:#fff}.tc-bar p{color:#c9d6f3}
.tc-btn{flex:0 0 auto;min-height:44px;padding:0 17px;border:0;border-radius:12px;background:#ffd768;color:#11275c;font:inherit;font-size:15px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.tc-btn.ghost{background:#edf2fb;color:#2b4f94}.tc-btn:disabled{background:#e9edf5;color:#5d6b87;cursor:default}
.tc h3{margin:20px 0 4px;font-size:15px;color:#11275c}.tc-body>h3:first-child{margin-top:0}
.tc-list{list-style:none;margin:0;padding:0}
.tc-task{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:15px 0;border-bottom:1px solid #e4eaf5}.tc-task:last-child{border-bottom:0}
.tc-task h4{margin:0;font-size:16px;line-height:1.45;color:#11275c;overflow-wrap:anywhere}
.tc-gain{font-size:15px;font-weight:800;color:#8a5a00;text-align:right;max-width:190px;overflow-wrap:anywhere}
.tc-info{min-width:0}.tc-info p{overflow-wrap:anywhere}.tc-act{justify-self:end}
.tc-meter{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:13px;color:#52648a}
.tc-meter i{flex:1;max-width:220px;height:8px;border-radius:4px;background:#e4eaf5;overflow:hidden}.tc-meter i b{display:block;height:100%;border-radius:4px;background:#3f6fd0}
.tc-meta{margin-top:5px!important;font-size:13px!important}.tc-meta a{color:#2b5bb3}
.tc-form{grid-column:1/-1;display:grid;gap:8px;margin-top:8px;padding:13px;border-radius:12px;background:#f4f7fc}.tc-form label{font-size:14px;font-weight:700;color:#22365f}
.tc-form input{width:100%;min-height:46px;padding:0 12px;border:1px solid #c5d1e6;border-radius:10px;background:#fff;color:#11275c;font:inherit;font-size:16px}
.tc-mini{list-style:none;margin:0;padding:0}.tc-mini li{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #edf1f8;font-size:14px;line-height:1.5}.tc-mini small{display:block;font-size:13px;color:#5f7093}.tc-mini span{overflow-wrap:anywhere}.tc-mini b{flex:0 0 auto;color:#11275c}
.tc details{margin-top:16px}.tc summary{padding:10px 0;font-size:15px;font-weight:800;color:#11275c;cursor:pointer}
.tc :is(button,a,input,summary):focus-visible,.tc-open:focus-visible{outline:3px solid #7ea4f0;outline-offset:2px}
@media(max-width:620px){.tc-gain{max-width:130px}}
.tc-promo{margin:18px 0 22px}.tc-promo .tc-list{align-items:start}.tc-promo .tc-gain{white-space:nowrap}.tc-promo .tc-task .tc-pass,.tc-promo .tc-task .tc-form{grid-column:1/-1}.tc-promo>h3{margin-top:0;font-size:18px}
.tc-acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.tc-pass{grid-column:1/-1;margin-top:8px;padding:14px;border:2px dashed #11275c;border-radius:12px;background:#fff9e3}.tc-pass ol{margin:0 0 12px;padding-left:22px;font-size:14px;line-height:1.75;color:#22365f}
.tc-code{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-bottom:10px}.tc-code b{font-size:28px;line-height:1.2;letter-spacing:.12em;color:#11275c;user-select:all}.tc-pass .tc-btn.ghost{background:#fff;box-shadow:inset 0 0 0 1px #b8c3d9}
.tc-inv{margin-top:14px;padding:16px;border:2px solid #1d2b4f;border-radius:12px;background:#fff}.tc-inv h4{margin:0 0 4px;font-size:17px;color:#11275c}.tc-inv .tc-code{margin:12px 0 0}.tc-inv .tc-code b{font-size:22px}.tc-inv .tc-mini{margin-top:10px}.tc-rule{margin:6px 0 8px;padding-left:22px;font-size:14px;line-height:1.75;color:#22365f}.tc-promo .tc-fine{margin-top:12px;font-size:13px}
@media(max-width:480px){body .av .tc-promo .tc-task:has(.tc-acts>:nth-child(2)){grid-template-areas:"t t" "i i" "g g" "a a"}.tc-promo .tc-acts:has(>:nth-child(2)){justify-self:stretch}.tc-promo .tc-acts>:nth-child(1):nth-last-child(2),.tc-promo .tc-acts>:nth-child(2){flex:1}.tc-pass .tc-btn,.tc-inv .tc-code .tc-btn{flex:1 1 130px}}.tc-pic{display:block;width:76px;height:auto;margin:0 0 2px auto;image-rendering:auto}
.tc-shard{width:36px}
.tc-wallet{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:center;max-width:820px;margin-bottom:16px;padding:14px;border:2px solid #1d2b4f;border-radius:12px;background:#fff}.tc-wallet>div{display:flex;gap:10px;align-items:center}.tc-wallet canvas{width:44px;height:auto;image-rendering:auto}.tc-wallet b{display:block;font-size:17px;line-height:1.35;color:#11275c}.tc-wallet span{font-size:13px;color:#52648a}.tc-wallet .tc-btn{margin-left:auto}.tc-wallet p{flex-basis:100%}
.tc-one{display:flex;flex-direction:column;align-items:flex-end}.tc-gain{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:flex-end}.tc-claim{max-width:820px;margin-top:22px;padding:14px;border:2px solid #dbe3f1;border-radius:12px;background:#fff}.tc-claim form{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tc-claim input{flex:1;min-width:170px;min-height:46px;padding:0 12px;border:1px solid #b8c3d9;border-radius:8px;font:inherit;font-size:17px;letter-spacing:.08em;text-transform:uppercase}
.tc-ask{margin:0 0 16px;padding:12px 14px;border:2px solid #1d2b4f;border-radius:10px;background:#fff4cf;color:#1d2b4f;font-size:15px;font-weight:700}
.tc-house{display:block;image-rendering:auto;flex:none}
.head-actions .tc-pill{border-color:#11275c;background:#11275c;color:#fff;font-size:15px}.head-actions .tc-pill .tc-house{width:28px;height:28px}
.site-header .nav a.tc-main{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 14px 0 10px;border-radius:12px;background:#11275c;color:#fff!important}.site-header .nav a.tc-main:hover{background:#1d3d85}.site-header .nav a.tc-main .tc-house{width:28px;height:28px}
.bottom-nav.tc-six{grid-template-columns:repeat(6,1fr)!important}.bottom-nav a.tc-low{position:relative!important;overflow:visible!important;justify-content:flex-end!important;padding:0 0 6px!important;box-sizing:border-box;color:#11275c!important;font-size:12px!important;font-weight:900!important;white-space:nowrap}
.tc-low i{position:absolute;left:50%;top:-29px;display:grid;place-items:center;width:56px;height:56px;margin-left:-28px;border:3px solid #11275c;border-radius:50%;background:#ffd768;box-shadow:0 0 0 4px #fff,0 5px 12px rgba(17,39,92,.28);box-sizing:border-box}.tc-low .tc-house{width:42px;height:42px;margin-top:-4px}.tc-low .tc-n{position:absolute;left:calc(50% + 14px);top:-31px;box-shadow:0 0 0 2px #fff}
.tc-low[aria-current] i{background:#11275c;border-color:#ffd768}body[data-page=avatar] .tc-low i{top:-7px;width:36px;height:36px;margin-left:-18px;border-width:2px;box-shadow:none}body[data-page=avatar] .tc-low .tc-house{width:28px;height:28px;margin-top:-2px}body[data-page=avatar] .tc-low .tc-n{top:-9px}
.tc-hero{display:block;margin:14px 0;border:3px solid #11275c;border-radius:16px;overflow:hidden;background:#8fd6f2 url(./assets/village-scene-281297.png) right -8px bottom/auto 100% no-repeat;image-rendering:auto;color:#fff!important;text-decoration:none}.tc-hero>div{box-sizing:border-box;width:min(56%,520px);min-height:168px;padding:16px 18px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:8px;background:#11275c}.tc-hero h2{margin:0;font-size:26px;line-height:1.2;color:#fff}.tc-hero p{margin:0;font-size:15px;line-height:1.55;color:#dbe5fb}.tc-go{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:12px;background:#ffd768;color:#11275c;font-size:16px;font-weight:900}
@media(min-width:1025px) and (max-width:1200px){.site-header .store-btn{display:none!important}}
.tc-hero .tc-two{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.tc-hero .tc-go{text-decoration:none!important;color:#1d2b4f!important}.tc-hero .tc-go.b{background:none!important;box-shadow:inset 0 0 0 2px #fff!important;color:#fff!important}
@media(min-width:760px){.tc-hero{background-position:right 40%;background-size:max(51%,450px) auto}.tc-hero>div{width:50%;min-height:210px;padding:22px 30px}.tc-hero h2{font-size:34px}.tc-hero p{font-size:17px}}
.tc-hero:focus-visible,.tc-low:focus-visible{outline:3px solid #7ea4f0;outline-offset:2px}
</style>`);

const ICON='<img class="tc-house" src="./assets/village-icon-281297.png" width="28" height="28" alt="">';
function mount(){
  const nav=$('.site-header .nav'),act=$('.site-header .head-actions');
  if(nav&&!$('.tc-open',nav))nav.insertAdjacentHTML('afterbegin',`<a class="tc-open tc-main" href="${HOME}#today">${ICON}<span>頑夜村</span><em class="tc-n" style="font-style:normal" hidden></em></a>`);
  if(act&&!$('.tc-open',act))(act.firstElementChild||act).insertAdjacentHTML(act.firstElementChild?'afterend':'afterbegin',`<button class="tc-open tc-pill" type="button">${ICON}<span>頑夜村</span><em class="tc-n" style="font-style:normal" hidden></em></button>`);
  // 手機底部選單：凸起的主按鈕
  const low=$('.bottom-nav');
  if(low&&!$('.tc-open',low)&&low.children.length>=2){low.children[1].insertAdjacentHTML('afterend',`<a class="tc-open tc-low" href="${HOME}#today"${here()?' aria-current="page"':''}><i>${ICON}</i>頑夜村<em class="tc-n" hidden></em></a>`);low.classList.add('tc-six');if(here())low.querySelectorAll('.active').forEach(a=>a.classList.remove('active'))}
  // 首頁輪播下方的村莊橫幅
  const top=$('#homeBannerShell');
  if(top&&!$('.tc-hero')){let done=false;try{done=JSON.parse(localStorage.getItem('wanye:play')||'{}').day===new Date(Date.now()+288e5).toISOString().slice(0,10)}catch(e){}
    top.insertAdjacentHTML('afterend',`<div class="tc-hero"><div><h2>頑夜村</h2><p>走進遊戲世界，和線上的玩家一起打怪、開寶箱。店裡的折扣券也在裡面。</p><p class="tc-two"><a class="tc-go" href="${HOME}#world">進入遊戲世界</a><a class="tc-open tc-go b" href="${HOME}#today">${done?'回到村裡':'進村玩今天的'}</a></p></div></div>`)}
  if(here())box().innerHTML='<div class="tc"><div class="tc-body"></div></div>';
}
function badge(){
  const n=authed()&&data&&data.member?data.tasks.filter(t=>t.state==='ready'&&!t.block).length+(data.checkin.show&&!data.checkin.done?1:0):0;
  document.querySelectorAll('.tc-n').forEach(e=>{e.hidden=!n;e.textContent=n;e.setAttribute('aria-label',n?n+' 個可領取':'')});
}
const UNIT={spend:['已消費','元'],orders:['已消費','天'],checkin:['已簽到','天'],feed:['已餵','天'],bath:['已洗澡','天'],draw:['已參加','天'],invite:['已推薦','位']};
function hint(t){
  const a=[];
  if(t.repeat!=='once')a.push(t.repeatText);
  if(t.type==='orders'&&t.minOrder)a.push('每筆至少 '+num(t.minOrder)+' 元，同一天只算一次');
  if(t.type==='spend'||t.type==='orders')a.push('結帳或取貨完成後計算');
  if(t.type==='invite')a.push('新會員達到推薦消費門檻後計算');
  if(/checkin|feed|bath/.test(t.type)&&t.repeat!=='daily'&&t.target>1)a.push('不用連續');
  if((t.type==='feed'||t.type==='bath')&&t.repeat!=='daily')a.push('每天算一次');
  if(t.type==='draw')a.push('同一天只算一次，付款完成才計算');
  const until=t.until||t.end;if(until&&t.repeat!=='daily'&&!/claimed|held|denied/.test(t.state))a.push(until.slice(5).replace('-','/')+' 前要領取');
  if(t.left<=20&&!/claimed|held|denied|full/.test(t.state))a.push('剩 '+t.left+' 個名額');
  return a.join('，');
}
function action(t){
  if(!authed())return '';
  const b=(label,dis,cls='')=>`<button class="tc-btn ${cls}" type="button" data-tc="${esc(t.id)}"${dis||busy?' disabled':''}>${busy===t.id?'處理中…':label}</button>`;
  if(t.block&&/ready|submit/.test(t.state))return b('還不能領',1);
  if(t.state==='ready')return open===t.id?'':b('領取');
  if(t.state==='submit')return open===t.id?'':b(t.rejected?'重新送出':'我完成了');
  return {claimed:b('已領取',1),pending:b('審核中',1),held:b('保留中',1),denied:b('未通過',1),full:b('名額已滿',1),closed:b('抽獎已截止',1),doing:t.block?'':t.type==='draw'?'<a class="tc-btn" href="./online.html?mode=timed">去選籤</a>':t.type==='checkin'&&!data.checkin.done?`<button class="tc-btn" type="button" data-checkin${busy?' disabled':''}>${busy==='checkin'?'簽到中…':'簽到'}</button>`:t.type==='feed'||t.type==='bath'?`<a class="tc-btn" href="#pet">${t.type==='feed'?'去餵食':'去洗澡'}</a>`:''}[t.state]||'';
}
function form(t){
  if(open!==t.id)return '';
  const f=[],d=drafts[t.id]||(drafts[t.id]={});
  if(t.type==='manual')f.push(`<label for="tcProof">完成證明</label><input id="tcProof" data-d="proof" maxlength="300" autocomplete="off" value="${esc(d.proof||'')}" placeholder="例如你的 IG 帳號或貼文連結">`);
  if(t.reward==='raffle')f.push(`<label for="tcLine">你在 LINE 社群的名稱</label><input id="tcLine" data-d="lineName" maxlength="80" autocomplete="off" value="${esc(d.lineName??(localStorage.getItem('wanye:lineGroupName')||''))}"><p>開獎時會核對。名稱不同，中獎資格就不成立。</p>`);
  return `<form class="tc-form" data-form="${esc(t.id)}">${f.join('')}<button class="tc-btn"${busy?' disabled':''}>${busy?'處理中…':t.type==='manual'?'送出審核':'領取抽獎資格'}</button></form>`;
}
/* 同一個動作有好幾種獎勵時合併成一行 */
function merge(list){
  const out=[],at={};
  list.forEach(t=>{const auto=t.reward==='shard'&&/checkin|feed|bath/.test(t.type),k=[t.type,t.target,t.repeat].join();if(!auto){out.push(t);return}
    if(at[k]===undefined){at[k]=out.length;out.push({...t,gains:[t]});return}
    const a=out[at[k]],g=[...a.gains,t];out[at[k]]={...(a.state==='claimed'&&t.state!=='claimed'?{...t,title:a.title,desc:a.desc}:a),gains:g}});
  return out;
}
const gain=t=>`<span class="tc-one">${t.itemId?`<canvas class="tc-pic" data-pic="${esc(t.itemId)}" aria-hidden="true"></canvas>`:t.reward==='shard'?`<canvas class="tc-pic tc-shard" data-pic="${esc(t.icon||'shard')}" aria-hidden="true"></canvas>`:''}${esc(t.rewardText)}</span>`;
function row(t){
  const u=UNIT[t.type],p=Math.max(0,Number(t.progress||0)),pct=Math.min(100,Math.floor(p/t.target*100)),h=hint(t);
  return `<li class="tc-task"><h4>${esc(t.title)}</h4><div class="tc-gain">${(t.gains||[t]).map(gain).join('')}</div><div class="tc-info">${t.desc?`<p>${esc(t.desc)}</p>`:''}
${u?(authed()&&t.state?`<div class="tc-meter"><i><b style="width:${pct}%"></b></i><span>${u[0]} ${num(p)} / ${num(t.target)} ${u[1]}</span></div>`:`<p class="tc-meta">目標：${num(t.target)} ${u[1]}</p>`):''}
${t.rejected?`<p class="tc-meta" style="color:#a3262f">上次沒有通過：${esc(t.rejected)}</p>`:''}${t.block&&!(t.state==='doing'&&/spend|orders|invite/.test(t.type))?`<p class="tc-meta" style="color:#8a4b00">${esc(t.block)}</p>`:''}${t.state==='held'?`<p class="tc-meta" style="color:#1c6540">過了退貨期，${esc(String(t.releaseDay||'').slice(5).replace('-','/'))} 發放</p>`:''}${h?`<p class="tc-meta">${esc(h)}</p>`:''}${t.linkUrl?`<p class="tc-meta"><a href="${esc(t.linkUrl)}" target="_blank" rel="noopener noreferrer">${esc(t.linkText||'前往')}</a></p>`:''}</div><div class="tc-act">${action(t)}</div>${form(t)}</li>`;
}
/* 追蹤、社群、註冊、邀請好友 */
const LINE_URL=()=>window.WANWAN_OFFICIAL_LINE_URL||'https://lin.ee/sUCSbJV';
const inviteUrl=code=>new URL('./member.html?ref='+encodeURIComponent(code)+'&next=today',location.href).href;
const passText=t=>`核銷碼 ${t.code}\n任務：${t.title}\n${t.label}：${t.who}${t.by?'\n邀請人：'+t.by:''}`;
const refCode=()=>{try{const v=localStorage.getItem('wanye:referral')||'';return(/PN[0-9A-Z]{6}/.exec(v)||[''])[0]}catch(e){return ''}};
const steps=(created,days,need)=>!created?'還沒選好角色':days<need?`回村裡玩 ${days} / ${need} 天`:'已達成';
function promoRow(t,line){
  const id='pr-'+t.key,wait=busy==='pr'+t.key,d=drafts[id]||(drafts[id]={}),go=t.url?`<a class="tc-btn ghost" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">${esc(t.linkText)}</a>`:'';
  const act=t.state==='todo'?go+(open===id?'':`<button class="tc-btn" type="button" data-pr="${esc(t.key)}"${busy?' disabled':''}>${t.rejected?'重新送出':'我完成了'}</button>`):`<button class="tc-btn" type="button" disabled>${{pending:'等店家核銷',done:'已領取',denied:'未通過',full:'本月送完了'}[t.state]||''}</button>`;
  const talk=line?'https://line.me/R/oaMessage/'+encodeURIComponent(line)+'/?'+encodeURIComponent(passText(t)):LINE_URL();
  return `<li class="tc-task"><h4>${esc(t.title)}</h4><div class="tc-gain">抽獎券 ${num(t.n)} 張</div><div class="tc-info"><p>${esc(t.desc)}</p>${t.rejected?`<p class="tc-meta" style="color:#a3262f">上次沒有通過：${esc(t.rejected)}</p>`:''}</div><div class="tc-act tc-acts">${act}</div>${
    /todo|pending/.test(t.state)&&open===id?`<form class="tc-form" data-prform="${esc(t.key)}"><label for="tcWho">${esc(t.label)}</label><input id="tcWho" data-pd="${id}" maxlength="60" autocomplete="off" autocapitalize="off" value="${esc(d.who||'')}"><p>店家會拿這個名稱核對截圖。</p><label for="tcShot">${t.key==='group'?'社群截圖，要看得到你的名稱':'完成後的截圖'}</label><input id="tcShot" type="file" accept="image/*" data-shot="${id}"><p>${d.photo?'截圖準備好了，可以送出。':d.reading?'圖片處理中…':t.shot?'已經傳過一張，不換就不用再選。':'從相簿選一張。只有店家看得到，退回時會刪除。'}</p>${d.photo?`<img src="${d.photo}" alt="你選的截圖" style="max-width:160px;max-height:220px;border:3px solid #1d2b4f">`:''}${t.ask?`<label for="tcBy">邀請人的邀請碼</label><input id="tcBy" data-pd="${id}" data-pk="by" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="PN 開頭，共 8 碼" value="${esc(d.by??refCode())}"><p>有人邀請你才填。店家核銷後，你和邀請人都會拿到抽獎券。沒有人邀請就留空。</p>`:''}<button class="tc-btn"${busy?' disabled':''}>${wait?'上傳中…':t.state==='pending'?'儲存修改':'送出審核'}</button></form>`:''}${
    t.state==='pending'&&t.code&&open!==id?`<div class="tc-pass"><div class="tc-code"><b>${esc(t.code)}</b><button class="tc-btn ghost" type="button" data-copy="${esc(passText(t))}">複製核銷碼</button><a class="tc-btn" href="${esc(talk)}" target="_blank" rel="noopener noreferrer">${t.shot?'問店家進度':'傳到官方 LINE'}</a></div>${t.shot?`<p>截圖已經送到店家手上，不用再傳 LINE。通過後抽獎券會直接進背包。</p>`:`<ol><li>打開官方 LINE，貼上核銷碼。</li><li>再傳一張截圖，${t.key==='group'?'要看得到「'+esc(t.who)+'」在社群裡':'帳號是「'+esc(t.who)+'」'}。</li><li>店家核對後，抽獎券會直接進背包。</li></ol>`}${t.ask?`<p>邀請人：${t.by?esc(t.by):'沒有填'}</p>`:''}<button class="tc-btn ghost" type="button" data-pr="${esc(t.key)}"${busy?' disabled':''}>修改${t.ask?'名稱、截圖或邀請碼':'資料或截圖'}</button></div>`:''}</li>`;
}
function promo(){
  const p=data&&data.promo;if(!p||!data.member)return '';
  const r=p.reg,v=p.invite,done=x=>x.state==='done'?'已領取':x.state==='pending'?'店家確認中':x.state==='denied'?'未通過':'';
  const list=(p.tasks||[]).map(t=>promoRow(t,p.lineId));
  if(r)list.push(`<li class="tc-task"><h4>註冊頑夜村</h4><div class="tc-gain">抽獎券 ${num(r.n)} 張</div><div class="tc-info"><p>選好角色${p.days?`，並在 ${p.days} 個不同的日子回來簽到、餵食或洗澡`:''}。達成後自動發。</p>${r.state?'':`<div class="tc-meter"><i><b style="width:${p.days?Math.min(100,r.days/p.days*100):r.created?100:0}%"></b></i><span>${steps(r.created,r.days,p.days)}</span></div>`}</div><div class="tc-act">${r.state?`<button class="tc-btn" type="button" disabled>${done(r)}</button>`:r.created?'':'<a class="tc-btn" href="#look">去選角色</a>'}</div></li>`);
  let h=list.length?`<h3>完成一次，拿抽獎券</h3><ul class="tc-list">${list.join('')}</ul>`:'';
  if(v&&v.code){const url=inviteUrl(v.code),msg='來頑夜村選角色、養寵物，還能拿抽獎券。用我的連結註冊：';
    if(v.n)h+=`<div class="tc-inv"><h4>邀請好友，每位送你抽獎券 ${num(v.n)} 張</h4><p>好友用你的連結註冊、選好角色${p.days?`，並在 ${p.days} 個不同的日子回來玩`:''}，系統就會自動發給你${r?`，好友也能拿 ${num(r.n)} 張`:''}。每個月最多拿 ${num(v.cap)} 次邀請獎勵，這個月 ${num(v.used)} 次。</p><div class="tc-code"><b>${esc(v.code)}</b><button class="tc-btn" type="button" data-copy="${esc(url)}">複製邀請連結</button><a class="tc-btn ghost" href="https://line.me/R/share?text=${encodeURIComponent(msg+url)}" target="_blank" rel="noopener noreferrer">用 LINE 分享</a></div>${(v.friends||[]).length?`<ul class="tc-mini">${v.friends.map(f=>`<li><span>${esc(f.name)}<small>${f.state?'已達成':steps(f.created,f.days,p.days)}</small></span><b>${f.state==='done'?'抽獎券 +'+num(v.n):done(f)||(f.created&&f.days>=p.days?(v.used>=v.cap?'下個月發':'等待發放'):'進行中')}</b></li>`).join('')}</ul>`:'<p class="tc-meta">還沒有好友用你的連結註冊。</p>'}</div>`;
    const g=v.group;if(g){const t='來加入頑夜 LINE 社群：'+g.url+'\n加入後到頑夜村「任務」做「加入 LINE 社群」，填我的邀請碼 '+v.code+'，我們都能拿抽獎券。\n'+new URL('./avatar.html#tasks',location.href).href;
      h+=`<div class="tc-inv"><h4>邀請加入 LINE 社群，每位送你抽獎券 ${num(g.n)} 張</h4><ol class="tc-rule"><li>把社群連結和你的邀請碼給好友。</li><li>好友加入社群後，到「加入 LINE 社群」任務填你的邀請碼。</li><li>好友在同一頁上傳社群截圖。</li><li>店家看過截圖通過後，你和好友各自拿到抽獎券。</li></ol><p>沒有填你的邀請碼就不算。每位好友只算一次，和上面的邀請合計每月最多 ${num(v.cap)} 次。</p><div class="tc-code"><b>${esc(v.code)}</b><button class="tc-btn" type="button" data-copy="${esc(t)}">複製邀請文字</button><a class="tc-btn ghost" href="https://line.me/R/share?text=${encodeURIComponent(t)}" target="_blank" rel="noopener noreferrer">用 LINE 分享</a></div>${(g.friends||[]).length?`<ul class="tc-mini">${g.friends.map(f=>`<li><span>${esc(f.name)}</span><b>${f.state==='done'?'抽獎券 +'+num(g.n):f.state==='pending'?'等店家核銷':f.state==='denied'?'未通過':'等待發放'}</b></li>`).join('')}</ul>`:'<p class="tc-meta">還沒有好友填你的邀請碼。</p>'}</div>`}}
  return h?`<section class="tc-promo">${h}<p class="tc-fine">活動由頑夜 TOY 舉辦，Instagram、YouTube、LINE 沒有贊助、管理或參與，也不負活動責任。同一個人只能用一個會員參加。</p></section>`:'';
}
async function copy(text,b){
  let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){const i=document.createElement('textarea');i.value=text;i.style.cssText='position:fixed;top:0;opacity:0';document.body.append(i);i.select();try{ok=document.execCommand('copy')}catch(_){}i.remove()}
  const old=b.dataset.label||(b.dataset.label=b.textContent);b.textContent=ok?'已複製':'請長按文字複製';setTimeout(()=>{if(b.isConnected)b.textContent=old},1800);
}
/* 截圖先在手機縮小再上傳，省流量也比較快 */
async function shrink(file){
  const url=URL.createObjectURL(file);try{const m=new Image();m.src=url;await m.decode();let k=Math.min(1,1280/Math.max(m.naturalWidth,m.naturalHeight)),q=.82,out='';
    for(let i=0;i<6;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(m.naturalWidth*k));c.height=Math.max(1,Math.round(m.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(m,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<700000)break;k*=.8;q-=.06}return out}finally{URL.revokeObjectURL(url)}}
async function pickShot(input){
  const id=input.dataset.shot,f=input.files&&input.files[0],d=drafts[id]||(drafts[id]={});if(!f)return;error='';d.photo='';d.reading=true;paint();
  try{d.photo=await shrink(f)}catch(e){error='這張圖片讀不出來，請改選截圖或 JPG、PNG。'}d.reading=false;paint()}
async function sendPromo(k){
  const id='pr-'+k,who=((drafts[id]||{}).who||'').trim(),t=data.promo.tasks.find(x=>x.key===k);
  if(busy||!t)return;if(!who)return $('#tcWho')?.focus();
  const by=t.ask?String((drafts[id]||{}).by??refCode()).trim():'',photo=(drafts[id]||{}).photo||'';
  if(!photo&&!t.shot){error='請先選一張截圖，店家才能核對。';paint();return void $('#tcShot')?.focus()}
  busy='pr'+k;note='';error='';++seq;loading=false;paint();
  try{const d=await WANYE_RPC.write('promoTaskV281265',[token(),device(),{key:k,who,by,photo}],90000);data=d;open='';delete drafts[id];store(d);tell();note=(d.promo.tasks.find(x=>x.key===k)||{}).shot?`「${t.title}」送出了，店家核對後就會發抽獎券。`:`「${t.title}」的核銷碼好了。把核銷碼和截圖傳到官方 LINE。`;if(window.SFX)SFX('coin')}
  catch(e){if(DEAD.test(e.message||'')){expired=token();open='';window.dispatchEvent(new CustomEvent('wanye:expired'))}else error=e.message||'沒有成功，請再試一次。';if(window.SFX)SFX('bad')}
  busy='';paint();($('.tc-pass')&&!error?[...document.querySelectorAll('.tc-pass')].find(x=>x.closest('li').querySelector('h4').textContent===t.title):$('.tc-note.bad'))?.scrollIntoView({block:'center'});
}
function paint(){
  badge();
  if(!here())return;
  const box=$('.tc-body'),on=authed()&&data&&data.member;
  const focus=document.activeElement&&box.contains(document.activeElement)?document.activeElement.id:'';
  let h=note?`<p class="tc-note" role="status">${esc(note)}</p>`:'';
  if(error)h+=`<p class="tc-note bad" role="alert">${esc(error)}</p>`;
  if(on&&data.checkin.show)h+=`<div class="tc-bar"><div><b>${data.checkin.done?'今天簽到好了':'今天還沒簽到'}</b><p>${data.checkin.done?'明天再來。':'每天可以簽到一次。'}</p></div><button class="tc-btn" type="button" data-checkin${data.checkin.done||busy?' disabled':''}>${busy==='checkin'?'簽到中…':data.checkin.done?'已簽到':'簽到'}</button></div>`;
  if(on&&data.wallet){const k=data.wallet,ok=k.shards>=k.per;h+=`<div class="tc-wallet"><div><canvas data-pic="shard" aria-hidden="true"></canvas><div><b>碎片 ${num(k.shards)} / ${k.per}</b><span>${ok?'可以合成 '+Math.floor(k.shards/k.per)+' 張抽獎券':'再 '+(k.per-k.shards)+' 個就能合成抽獎券'}</span></div></div><div><canvas data-pic="ticket" aria-hidden="true"></canvas><div><b>抽獎券 ${num(k.tickets)} 張</b><span>到「頑夜抽」選籤</span></div></div>${ok?`<button class="tc-btn" type="button" data-merge${k.block||busy?' disabled':''}>${busy==='merge'?'合成中…':'合成 1 張'}</button>`:''}${k.block?`<p style="color:#8a4b00">${esc(k.block)}</p>`:''}</div>`}
  if(on&&data.debt)h+=`<p class="tc-note bad">之前退貨時有 ${num(data.debt)} 點扣不到，之後得到的點數會先抵扣。</p>`;
  h+=on?promo():'';
  const all=data?merge(data.tasks):[];
  const group=(title,list)=>list.length?`<h3>${title}</h3><ul class="tc-list">${list.map(row).join('')}</ul>`:'';
  if(!data)h+=loading?(window.G_LOAD?G_LOAD('正在翻任務板'):'<p role="status">正在讀取任務…</p>'):error?'<button class="tc-btn ghost" type="button" data-retry>重新讀取</button>':'';
  else if(!all.length)h+=on&&data.promo?'':'<p>目前沒有任務，有新任務會放在這裡。</p>';
  else if(on)h+=group('可以領取',all.filter(t=>t.state==='ready'&&!t.block))+group('進行中',all.filter(t=>/doing|submit|pending|held/.test(t.state)||t.state==='ready'&&t.block))+group('已完成或已結束',all.filter(t=>/claimed|full|closed|denied/.test(t.state)));
  else h+=group('現在的任務',all);
  if(on&&data.tickets.length)h+=`<h3>我的免費抽券</h3><ul class="tc-mini">${data.tickets.map(x=>`<li><span>${esc(x.name)}<small>${esc(x.at)} 取得</small></span><b>未使用</b></li>`).join('')}</ul><p>使用時請向店員報手機號碼。</p>`;
  if(on&&data.canClaim)h+=`<div class="tc-claim"><label for="tcCode"><b>在店裡消費，忘了報會員？</b></label><p>24 小時內輸入店員給你的 8 碼代碼，就能補上點數和任務進度。</p><form data-claimform><input id="tcCode" data-d="code" maxlength="9" autocomplete="off" autocapitalize="characters" value="${esc((drafts.claim||{}).code||'')}"><button class="tc-btn"${busy?' disabled':''}>${busy==='claim'?'處理中…':'補登消費'}</button></form></div>`;
  if(on&&data.history.length)h+=`<details><summary>領取紀錄</summary><ul class="tc-mini">${data.history.map(x=>`<li><span>${esc(x.title)}：${esc(x.reward)}<small>${esc(x.at)}${x.note?'，'+esc(x.note):''}</small></span><b>${esc(x.status)}</b></li>`).join('')}</ul></details>`;
  const top=box.scrollTop,det=$('details',box)?.open;box.innerHTML=h;box.scrollTop=top;if(det&&$('details',box))$('details',box).open=true;
  box.querySelectorAll('[data-pic]').forEach(c=>window.AVATAR_PIC&&window.AVATAR_PIC(c.dataset.pic,c));
  if(focus)document.getElementById(focus)?.focus();
}
/* 先改畫面、背景存檔 */
const flying=new Set();let line=Promise.resolve();
function quick(key,name,args,done,patch){
  if(flying.has(key))return;flying.add(key);seq++;note='';error='';patch();note=done;store(data);paint();
  line=line.then(async()=>{let d=null;try{d=await WANYE_RPC.write(name,[token(),device(),...args],60000)}catch(e){note='';error=e.message||'沒有成功，請再試一次。';if(DEAD.test(error)){expired=token();data=null;window.dispatchEvent(new CustomEvent('wanye:expired'))}}
    flying.delete(key);if(d&&!flying.size){data=d;store(d);tell()}paint();if(!d&&authed())refresh()});
}
/* 在寵物頁餵食、洗澡：這裡馬上算完成，不等後端。後端回覆後會再讀一次真正的結果 */
function petDone(type){
  if(!data||!data.member)return;const l=data.tasks.filter(t=>t.type===type&&t.state==='doing'),day=data.tasks.some(t=>t.type===type&&t.repeat==='daily'&&t.state!=='doing');if(!l.length||day)return;
  ++seq;loading=false;l.forEach(t=>{t.progress=Math.min(t.target,Number(t.progress||0)+1);if(t.progress>=t.target)t.state=t.reward==='shard'?'claimed':'ready'});note='';error='';store(data);paint();
}
const tell=()=>window.dispatchEvent(new CustomEvent('wanye:tasks-changed'));
const missing=e=>/不支援的公開 API|此 API 不允許|is not defined/.test(e&&e.message||'');
async function refresh(){
  if(!window.WANYE_RPC)return;
  if(flying.size)return;
  const mine=++seq;loading=true;if(!flying.size&&!error)error='';paint();
  try{
    let d=null;const t=token();
    if(authed()){
      try{d=await WANYE_RPC.write('getMemberTasksV281235',[t,device()],45000)}
      catch(e){if(!DEAD.test(e.message||''))throw e;expired=t;data=null;window.dispatchEvent(new CustomEvent('wanye:expired'))}
    }
    if(!d)d=await WANYE_RPC.read('getPublicTasksV281235',[],30000);
    if(mine!==seq)return;
    data=d;if(token()===t)store(d);
  }catch(e){
    if(mine!==seq)return;
    if(missing(e))data={ok:true,tasks:[]};else error=(e.message||'讀取失敗')+(data?'（下面是上次的內容）':'');
  }
  loading=false;paint();
}
const PX_PICS=id=>{const c=document.createElement('canvas');try{window.AVATAR_PIC(id,c)}catch(e){return null}return c};
const queue=new Set();
async function send(id,name,args,done,stage){
  if(busy===id||queue.has(id))return;if(busy){queue.add(id);while(busy)await new Promise(r=>setTimeout(r,80));queue.delete(id)}
  const show=stage&&window.PX_SHOW?PX_SHOW.open(stage):null;
  busy=id;note='';error='';++seq;loading=false;paint();
  try{const d=await WANYE_RPC.write(name,[token(),device(),...args],60000);data=d;open='';delete drafts[id];store(d);tell();const now=d.tasks.find(x=>x.id===id);note=d.claimed?(d.replayed?'這筆消費之前就補登過了。':`補登完成：消費 ${num(d.claimed.amount)} 元${d.claimed.points?'，得到 '+num(d.claimed.points)+' 點':''}。`):d.gained?'簽到完成，得到'+(d.gainedText||'抽獎券碎片 '+d.gained+' 個')+'。':now&&now.state==='pending'?'已送出，店家確認後就會發獎。':now&&now.state==='held'?'已登記，過了退貨期會自動發放。':done;if(show){busy='';paint();await show.ok({title:stage.good,text:note})}else if(window.SFX)SFX('coin')}
  catch(e){if(show)show.fail();if(DEAD.test(e.message||'')){expired=token();open='';window.dispatchEvent(new CustomEvent('wanye:expired'))}else error=e.message||'沒有成功，請再試一次。';if(window.SFX)SFX('bad')}
  busy='';paint();$('.tc').scrollIntoView({block:'nearest'});
}
function claim(t){
  const d=drafts[t.id]||{};
  const line=(d.lineName??(localStorage.getItem('wanye:lineGroupName')||'')).trim(),proof=(d.proof||'').trim();
  if(t.type==='manual'&&!proof)return $('#tcProof').focus();
  if(t.reward==='raffle'&&!line)return $('#tcLine').focus();
  if(t.reward==='raffle')try{localStorage.setItem('wanye:lineGroupName',line)}catch(e){}
  send(t.id,'claimMemberTaskV281235',[{taskId:t.id,lineName:line,proof}],t.type==='manual'?'已送出，店家審核通過後就會發獎。':'領到了：'+t.rewardText+'。');
}
/* 登入頁：從頑夜村過來的，登入成功就帶回去 */
function comeBack(){
  const to=new URLSearchParams(location.search).get('next');
  if(document.body.dataset.page!=='member'||!/^(today|hunt|mine|purse|top|fish|pack|goods|shelf|tasks|look|pet|bag|craft|trade|season|timed|cup|japan|kuji)$/.test(to||''))return;
  const old=token(),form=$('#memberLogin');
  if(form)form.insertAdjacentHTML('beforebegin','<p class="tc-ask">請先登入會員。登入後會自動回到'+({timed:'頑夜抽',cup:'陀螺比賽',japan:'日本代購',kuji:'一番賞配率'}[to]||'頑夜村')+'。</p>');
  const timer=setInterval(()=>{if(token()&&token()!==old){clearInterval(timer);location.replace(to==='timed'?'./online.html?mode=timed':to==='japan'?'./japan.html':to==='kuji'?'./kuji.html':to==='cup'?'./cup.html'+(/^[\w-]+$/.test(new URLSearchParams(location.search).get('id')||'')?'?id='+new URLSearchParams(location.search).get('id'):''):HOME+'#'+to)}},300);
}
function start(){
  mount();comeBack();
  document.addEventListener('click',e=>{
    const b=e.target.closest('.tc-open');if(!b||e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    if(!authed())location.href='./member.html?next=today';
    else if(here())location.hash='today';
    else location.href=HOME+'#today';
  });
  const c=load();if(c&&c.token===token())data=c.data;badge();
  if(!here()){
    if(token()&&(!c||c.token!==token()||Date.now()-c.at>6e5))setTimeout(()=>{if(!document.hidden)refresh()},6000);   // 只為了更新紅點，不搶首頁載入
    return;
  }
  const d=box();
  d.addEventListener('click',e=>{
    if(e.target.closest('[data-retry]'))return refresh();
    if(e.target.closest('[data-checkin]'))return quick('checkin','checkInMemberV281235',[],'簽到完成。',()=>{data.checkin.done=true;data.tasks.filter(t=>t.type==='checkin'&&t.state==='doing').forEach(t=>{t.progress=Math.min(t.target,t.progress+1);if(t.progress>=t.target)t.state=t.reward==='shard'?'claimed':'ready'})});
    if(e.target.closest('[data-merge]')){const id='EX-'+Date.now()+'-'+Math.random().toString(36).slice(2);return send('merge','exchangeTicketV281240',[id],'合成成功，得到 1 張抽獎券。',{kind:'craft',title:'合成抽獎券',good:'抽獎券做好了！',icon:PX_PICS('ticket'),mats:[0,1,2,3,4].map(()=>PX_PICS('shard')),lines:['把 10 個碎片拼起來…','壓平、蓋章…']})}
    const cp=e.target.closest('[data-copy]');if(cp)return copy(cp.dataset.copy,cp);
    const pr=e.target.closest('[data-pr]');if(pr){open='pr-'+pr.dataset.pr;{const x=data.promo.tasks.find(y=>y.key===pr.dataset.pr);if(x&&x.who)drafts[open]={who:x.who,by:x.byCode||''}}note='';error='';paint();$('#tcWho')?.focus();return}
    const b=e.target.closest('[data-tc]');if(!b)return;
    const t=data.tasks.find(x=>x.id===b.dataset.tc);if(!t)return;
    if(t.type==='manual'||t.reward==='raffle'){open=t.id;note='';error='';paint();$('.tc-form input')?.focus()}else quick('t'+t.id,'claimMemberTaskV281235',[{taskId:t.id}],'領取成功：'+t.rewardText+'。',()=>{t.state='claimed'});
  });
  d.addEventListener('input',e=>{const w=e.target.dataset.pd;if(w)(drafts[w]||(drafts[w]={}))[e.target.dataset.pk||'who']=e.target.value;const f=e.target.closest('[data-form]');if(f&&e.target.dataset.d)(drafts[f.dataset.form]||(drafts[f.dataset.form]={}))[e.target.dataset.d]=e.target.value});
  d.addEventListener('change',e=>{if(e.target.dataset.shot)pickShot(e.target)});
  d.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.prform)return sendPromo(e.target.dataset.prform);if(e.target.matches('[data-claimform]'))return send('claim','claimSaleV281242',[$('#tcCode').value],'',{kind:'gift',title:'查詢消費紀錄',good:'補登完成！',icon:PX_PICS('coupon'),lines:['正在找你的消費紀錄…','計算點數…']});const t=data.tasks.find(x=>x.id===e.target.dataset.form);if(t)claim(t)});
  window.addEventListener('wanye:pet-done',e=>petDone(e.detail));
  window.addEventListener('wanye:avatar-changed',()=>{if(!busy)refresh()});
  if(authed()){paint();refresh()}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

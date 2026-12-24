/* 頑夜 TOY｜日本代購拍照頁 v28.12.76（店家用）
 * 照片先壓小、存在手機裡，再排隊上傳：先送價格和小圖，客人馬上看得到；大圖等網路有空再補。
 * 沒網路也能一直拍。關掉再打開，沒傳完的會繼續。 */
(function(){
'use strict';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=n=>Math.round(Number(n)||0).toLocaleString('zh-TW'),get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const hk=/k=([0-9a-f]{32,})/.exec(location.hash);if(hk)put('jpcam:key',hk[1]);const KEY=hk?hk[1]:get('jpcam:key','');
let V=get('jpcam:view',null),tab='cam',shop=get('jpcam:shop',''),drafts=[],queue=[],cur=null,state='',bad='',urls=new Map(),editing='',find='',pumping=false,wake=0,rate=0;
const pic=(id,w)=>'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w'+w,cid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const say=(t,b)=>{const e=$('toast');e.textContent=t;e.className=b?'bad':'';e.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>e.hidden=true,b?6000:2600)};
const url=b=>{let u=urls.get(b);if(!u)urls.set(b,u=URL.createObjectURL(b));return u};
const price=(y,f)=>{if(f>0)return Math.round(f);const t=V&&V.trip,u=t?Math.max(1,t.round):10;return y>0?Math.ceil(Math.round(y*(t?t.rate:.25)*1000)/1000/u)*u:0};

/* ---- 手機裡的資料庫 ---- */
let db=null;const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('wanye-jpcam',1);r.onupgradeneeded=()=>{r.result.createObjectStore('draft',{keyPath:'cid'});r.result.createObjectStore('queue',{keyPath:'n',autoIncrement:true})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(s,m,f)=>new Promise((ok,no)=>{const t=db.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error||new Error('手機空間不足'))});
const save=(s,v)=>tx(s,'readwrite',o=>o.put(v)),drop=(s,k)=>tx(s,'readwrite',o=>o.delete(k)),all=s=>tx(s,'readonly',o=>o.getAll());

/* ---- 壓縮 ---- */
async function shrink(file,max,q){let im;try{im=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){im=await new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{ok(i);setTimeout(()=>URL.revokeObjectURL(u),1000)};i.onerror=()=>no(new Error('這張照片打不開'));i.src=u})}
  const w=im.width||im.naturalWidth,h=im.height||im.naturalHeight,k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);if(im.close)im.close();
  const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',q));c.width=c.height=1;if(!b)throw new Error('這張照片壓縮失敗');return b}
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(new Error('照片讀取失敗'));r.readAsDataURL(b)});

/* ---- 上傳 ---- */
const call=(p,ms)=>WANYE_RPC.write('japanCamV281276',[KEY,p],ms||60000),NET=/逾時|中斷|連線失敗|network|fetch|人數較多|忙碌/i;
const add=async o=>{o.n=await save('queue',o).then(k=>k);queue.push(o);pump();status()};
/* 先送商品（看得到、能喊單），再送大圖 */
const next=()=>queue.filter(x=>!x.dead).sort((a,b)=>(a.p.action==='photo')-(b.p.action==='photo')||a.n-b.n)[0];
async function pump(){
  clearTimeout(wake);if(pumping||!db||!KEY||bad)return;pumping=true;let did=false,wait=0;
  while(!wait){const o=next();if(!o)break;if(!navigator.onLine){wait=8000;state='off';break}
    state='up';status();const t0=Date.now();
    try{const p={...o.p,quiet:true};if(o.blob)p.data=await b64(o.blob);await call(p,o.p.action==='photo'?150000:90000);if(o.blob)rate=o.blob.size/1024/Math.max(.2,(Date.now()-t0)/1000);await drop('queue',o.n);queue=queue.filter(x=>x!==o);did=true;o.tries=0;if(o.p.action==='put'&&tab!=='cam')paint()}
    catch(e){const m=e.message||'';if(/連結已經失效/.test(m)){bad=m;break}
      if(NET.test(m)){o.tries=(o.tries||0)+1;wait=Math.min(60000,3000*2**Math.min(4,o.tries));state='off'}
      else{o.dead=m;await save('queue',o)}}
    status()}
  pumping=false;if(bad){paint();return}if(!wait)state='';status();if(did&&!next())sync();if(wait)wake=setTimeout(pump,wait)}
async function sync(){if(sync.on||!KEY)return;sync.on=true;try{V=await call({},45000);put('jpcam:view',V);bad='';if(!document.activeElement||!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))paint();else status()}catch(e){if(/連結已經失效/.test(e.message||'')){bad=e.message;paint()}}sync.on=false}
function status(){const e=$('net');if(!e)return;const n=queue.filter(x=>!x.dead),d=queue.length-n.length,it=n.filter(x=>x.p.action!=='photo').length,ph=n.length-it;
  e.className=d?'bad':n.length?state==='off'?'off':'up':'';e.innerHTML=(n.length?`${state==='off'?'網路不穩，會自動再傳。':'上傳中。'}還有 ${it?`<b>${it}</b> 個商品、`:''}<b>${ph}</b> 張大圖${rate&&state!=='off'?`（約 ${Math.ceil(n.reduce((a,x)=>a+(x.blob?x.blob.size/1024:1),0)/rate/60)} 分鐘）`:''}`:'全部傳完了')+(d?`<button type="button" data-a="dead">${d} 個有問題</button>`:'');
  $('tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===tab))}

/* ---- 畫面 ---- */
const opt=(x,on)=>`<option${on?' selected':''}>${esc(x)}</option>`,shops=()=>[...new Set([shop,...(V&&V.items||[]).map(x=>x.shop)].filter(Boolean))];
function items(){const l=(V&&V.items||[]).slice(),has=new Set(l.map(x=>x.cid));queue.filter(o=>o.p.action==='put'&&!has.has(o.p.cid)).forEach(o=>l.unshift({cid:o.p.cid,name:o.p.name||'（還沒命名）',jpy:o.p.jpy||0,fix:o.p.fix||0,price:price(o.p.jpy,o.p.fix),shop:o.p.shop||'',max:o.p.max||0,per:o.p.per||0,note:o.p.note||'',status:'等待上傳',img:[],blob:o.blob,n:{paid:0,later:0,wait:0,got:0},local:o}));return l}
function camHtml(){const d=cur&&drafts.find(x=>x.cid===cur)||drafts[0];cur=d?d.cid:null;
  if(!d)return `<label class="shot"><input type="file" accept="image/*" capture="environment" data-f="new"><span>拍照</span></label><label class="big"><input type="file" accept="image/*" multiple data-f="many">從相簿選（可以一次選很多張）</label><p class="tip">訊號很差的時候，也可以先用手機相機拍完，再一次選進來填價格。</p><label>現在在哪間店<input id="shop" maxlength="30" value="${esc(shop)}" list="shops" placeholder="例如：秋葉原 A 店" autocomplete="off"></label><datalist id="shops">${shops().map(s=>opt(s)).join('')}</datalist>`;
  return `${drafts.length>1?`<p class="tip">還有 <b>${drafts.length}</b> 個照片等你填價格</p>`:''}<div class="pre">${d.pics.map((p,i)=>`<img src="${url(p.t)}" alt="第 ${i+1} 張">`).join('')}${d.pics.length<4?'<label class="more"><input type="file" accept="image/*" capture="environment" data-f="add">＋<small>再拍一張</small></label>':''}</div>
  <label class="yen">日幣<input id="jpy" type="number" inputmode="numeric" min="0" step="1" value="${d.jpy||''}" placeholder="0"></label><p class="tw">客人看到 <b id="tw">${d.jpy||d.fix?'NT$'+num(price(d.jpy,d.fix)):'—'}</b></p>
  <label>名稱（可以晚點補）<input id="name" maxlength="40" value="${esc(d.name||'')}" autocomplete="off"></label><div class="two"><label>總共能買幾個<input id="max" type="number" inputmode="numeric" min="0" value="${d.max||''}" placeholder="不限"></label><label>店家<input id="shop" maxlength="30" value="${esc(shop)}" list="shops" autocomplete="off"></label></div><datalist id="shops">${shops().map(s=>opt(s)).join('')}</datalist>
  <button class="go" type="button" data-a="pub">上架</button><button class="lite" type="button" data-a="pubno">先存著，晚點填價格</button><button class="lite red" type="button" data-a="del">不要這張</button>`}
function listHtml(){const t=V&&V.trip,l=items().filter(x=>!find||(x.name+x.shop+x.jpy).toLowerCase().includes(find.toLowerCase()));
  return `<div class="box"><b>售價＝日幣 × 倍率</b><div class="two"><label>倍率<input id="rate" type="number" inputmode="decimal" step="0.01" value="${t?t.rate:.25}"></label><label>進位到<select id="round">${[1,5,10,50,100].map(n=>`<option value="${n}"${t&&t.round===n?' selected':''}>${n} 元</option>`).join('')}</select></label></div><button class="lite" type="button" data-a="rate">全部重算</button><p class="tip">已經有人喊的單，金額不會變。</p></div>
  <label>找商品<input id="find" type="search" value="${esc(find)}" autocomplete="off"></label><ul class="list">${l.slice(0,200).map(x=>{const k=x.id||x.cid,n=x.n.paid+x.n.later+x.n.wait+x.n.got;return `<li><button type="button" data-a="edit" data-id="${esc(k)}" aria-expanded="${editing===k}">${x.blob?`<img src="${url(x.blob)}" alt="">`:x.img[0]?`<img src="${pic(x.img[0],160)}" alt="" loading="lazy">`:'<i></i>'}<span><b>${esc(x.name)}</b><small>¥${num(x.jpy)} → NT$${num(x.price)}${x.shop?'，'+esc(x.shop):''}</small><small class="${x.status==='上架'?'ok':'no'}">${esc(x.status)}${n?`，已喊 ${n} 個`:''}</small></span></button>${editing===k?editHtml(x):''}</li>`}).join('')||'<li class="tip">還沒有商品。</li>'}</ul>`}
const editHtml=x=>`<form data-id="${esc(x.id||'')}" data-cid="${esc(x.cid)}"><label>名稱<input name="name" maxlength="40" value="${esc(x.name)}"></label><div class="two"><label>日幣<input name="jpy" type="number" inputmode="numeric" min="0" value="${x.jpy||''}"></label><label>直接指定台幣<input name="fix" type="number" inputmode="numeric" min="0" value="${x.fix||''}" placeholder="不指定"></label></div><div class="two"><label>總共能買<input name="max" type="number" inputmode="numeric" min="0" value="${x.max||''}" placeholder="不限"></label><label>每人限購<input name="per" type="number" inputmode="numeric" min="0" value="${x.per||''}" placeholder="不限"></label></div><label>店家<input name="shop" maxlength="30" value="${esc(x.shop)}"></label><label>說明<input name="note" maxlength="100" value="${esc(x.note)}"></label><button class="go" type="submit">儲存</button>${x.local?'':`<div class="two"><button class="lite" type="button" data-a="st" data-v="${x.status==='下架'?'上架':'下架'}">${x.status==='下架'?'重新上架':'下架'}</button><button class="lite red" type="button" data-a="st" data-v="已刪除">刪除</button></div>`}</form>`;
function buyHtml(){const l=(V&&V.items||[]).filter(x=>x.n.paid+x.n.later+x.n.wait>0),by={};l.forEach(x=>(by[x.shop||'沒填店家']=by[x.shop||'沒填店家']||[]).push(x));const done=(V&&V.items||[]).filter(x=>x.n.got||x.status==='買不到');
  return `<div class="row"><b>要買 ${l.reduce((n,x)=>n+x.n.paid+x.n.later+x.n.wait,0)} 個，約 ¥${num(l.reduce((n,x)=>n+x.jpy*(x.n.paid+x.n.later+x.n.wait),0))}</b><button class="lite" type="button" data-a="sync">更新</button></div>${Object.keys(by).map(s=>`<h2>${esc(s)}</h2><ul class="list">${by[s].map(x=>{const w=x.n.paid+x.n.later+x.n.wait;return `<li class="buy">${x.img[0]?`<img src="${pic(x.img[0],240)}" alt="">`:'<i></i>'}<div><b>${esc(x.name)}</b><p class="want">買 ${w} 個<small>¥${num(x.jpy)}</small></p><small>已付或待確認 ${x.n.paid}、到貨付 ${x.n.later}${x.n.wait?`、<span class="no">還沒付 ${x.n.wait}</span>`:''}</small></div><div class="acts" data-id="${esc(x.id)}" data-w="${w}"><button class="go" type="button" data-a="got">${w} 個都買到</button><button class="lite" type="button" data-a="some">只買到幾個</button><button class="lite red" type="button" data-a="none">買不到</button></div></li>`}).join('')}</ul>`).join('')||'<p class="tip">目前沒有要買的。有人喊單就會出現在這裡。</p>'}${done.length?`<details><summary>處理過的 ${done.length} 款</summary><ul class="list">${done.map(x=>`<li class="row"><span><b>${esc(x.name)}</b><small>${x.n.got?'買到 '+x.n.got+' 個':''}${x.status==='買不到'?' 已標成買不到':''}</small></span><button class="lite" type="button" data-a="undo" data-id="${esc(x.id)}">按錯了，退回</button></li>`).join('')}</ul></details>`:''}`}
function paint(){const m=$('main');status();
  if(!KEY||bad){m.innerHTML=`<div class="box"><h1>${bad?'連結失效了':'請用專用連結打開'}</h1><p>到後台「日本代購」按「產生拍照連結」，用這支手機打開。</p>${queue.length||drafts.length?`<p>手機裡還有 ${queue.length+drafts.length} 筆沒傳完的，換新連結打開後會繼續，不會不見。</p>`:''}</div>`;return}
  $('trip').textContent=V?V.trip?V.trip.name+(V.trip.open?'':'（'+V.trip.status+'）'):'還沒有建立活動':'讀取中…';
  m.innerHTML=tab==='cam'?camHtml():tab==='list'?listHtml():buyHtml()}

/* ---- 操作 ---- */
async function take(files,mode){let ok=0;for(const f of files){try{say(files.length>1?`處理照片 ${ok+1} / ${files.length}…`:'處理照片…');const p={f:await shrink(f,1280,.74),t:await shrink(f,420,.62)};if(mode==='add'){const d=drafts.find(x=>x.cid===cur);d.pics.push(p);await save('draft',d)}else{const d={cid:cid(),pics:[p],at:Date.now()};await save('draft',d);drafts.push(d);if(mode==='new')cur=d.cid}ok++}catch(e){say(e.message||'這張照片處理失敗',1)}}
  if(ok&&mode==='many')say(`選了 ${ok} 張，一個一個填價格就好。`);else if(ok)$('toast').hidden=true;paint();const j=$('jpy');if(j&&mode!=='many')j.focus()}
function keep(){const d=drafts.find(x=>x.cid===cur);if($('shop')){shop=$('shop').value.trim();put('jpcam:shop',shop)}if(!d||!$('jpy'))return d;d.jpy=Math.max(0,Math.floor(+$('jpy').value||0));d.name=$('name').value.trim();d.max=Math.max(0,Math.floor(+$('max').value||0));return d}
async function publish(must){const d=keep();if(!d||publish.on)return;if(must&&!d.jpy){say('請先填日幣價格。',1);$('jpy').focus();return}publish.on=true;
  try{await add({p:{action:'put',cid:d.cid,jpy:d.jpy||'',name:d.name,max:d.max||'',shop},blob:d.pics[0].t});for(let i=0;i<d.pics.length;i++)await add({p:{action:'photo',cid:d.cid,i},blob:d.pics[i].f});await drop('draft',d.cid);drafts=drafts.filter(x=>x!==d);cur=null;say(must?`已上架：NT$${num(price(d.jpy))}`:'已經存好，記得到「商品」填價格。');paint();scrollTo(0,0)}
  catch(e){say('手機沒有空間了，請先清出空間再試。',1)}publish.on=false}
async function edit(p,x){if(x&&x.local){Object.assign(x.local.p,p);await save('queue',x.local)}else{const it=V&&V.items.find(y=>y.id===p.id);if(it){['name','shop','note'].forEach(k=>{if(p[k]!==undefined)it[k]=p[k]});['jpy','fix','max','per'].forEach(k=>{if(p[k]!==undefined)it[k]=+p[k]||0});if(p.status)it.status=p.status;else if(it.status==='待填價'&&(it.jpy||it.fix))it.status='上架';it.price=price(it.jpy,it.fix);if(p.status==='已刪除')V.items=V.items.filter(y=>y!==it)}await add({p:{action:'edit',...p}})}editing='';paint()}
async function direct(p,b,t){if(direct.on)return;direct.on=true;const o=b.textContent;b.disabled=true;b.textContent='處理中…';try{V=await call(p,60000);put('jpcam:view',V);say(t)}catch(e){say(NET.test(e.message||'')?'網路不穩，這次沒有成功，請再按一次。':e.message,1);if(/重新確認|重新整理/.test(e.message||''))await sync()}direct.on=false;b.disabled=false;b.textContent=o;paint()}
document.addEventListener('change',e=>{const t=e.target,f=t.dataset.f;if(f&&t.files&&t.files.length){keep();const l=[...t.files];t.value='';take(f==='many'?l:l.slice(0,1),f)}});
document.addEventListener('input',e=>{if(e.target.id==='jpy')$('tw').textContent=+e.target.value>0?'NT$'+num(price(+e.target.value)):'—';else if(e.target.id==='shop'){shop=e.target.value.trim();put('jpcam:shop',shop)}else if(e.target.id==='find'){find=e.target.value;clearTimeout(paint.t);paint.t=setTimeout(()=>{const s=$('find');if(!s)return;const at=s.selectionStart;paint();$('find').focus();try{$('find').setSelectionRange(at,at)}catch(x){}},400)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));edit({id:f.dataset.id||undefined,...v},items().find(x=>f.dataset.id?x.id===f.dataset.id:x.cid===f.dataset.cid));say('已經儲存。')});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,box=b.closest('[data-id]'),id=b.dataset.id||box&&box.dataset.id,w=box?+box.dataset.w:0;
  if(a==='tab'){keep();tab=b.dataset.k;editing='';paint();scrollTo(0,0);if(tab!=='cam')sync();return}
  if(a==='pub')return publish(true);if(a==='pubno')return publish(false);
  if(a==='del'){if(!confirm('要丟掉這張照片嗎？'))return;await drop('draft',cur);drafts=drafts.filter(x=>x.cid!==cur);cur=null;return paint()}
  if(a==='edit'){editing=editing===id?'':id;return paint()}if(a==='sync'){say('更新中…');return sync()}
  if(a==='st'){const v=b.dataset.v;if(v==='已刪除'&&!confirm('要刪除這個商品嗎？'))return;return edit({id,status:v})}
  if(a==='rate')return direct({action:'rate',rate:+$('rate').value,round:+$('round').value},b,'已經全部重算。');
  if(a==='got')return direct({action:'buy',id,n:w,want:w},b,'已標記買到。');
  if(a==='some'){const n=prompt(`要買 ${w} 個，實際買到幾個？\n會先給付過錢的客人，不夠的標成買不到，並停止喊單。`,'');if(n===null)return;if(!/^\d+$/.test(n.trim())||+n>w)return say(`請填 0～${w}。`,1);return direct({action:'buy',id,n:+n,want:w,stop:+n<w},b,'已經記好。')}
  if(a==='none'){if(!confirm(`確定買不到嗎？\n${w} 個都會標成買不到，已付款的會列入待退款。`))return;return direct({action:'buy',id,n:0,want:w,stop:true},b,'已標記買不到。')}
  if(a==='undo')return direct({action:'unbuy',id},b,'已經退回待購買。');
  if(a==='dead'){const l=queue.filter(x=>x.dead);if(confirm(l.map(x=>(x.p.name||x.p.action)+'：'+x.dead).slice(0,6).join('\n')+'\n\n按「確定」再試一次，按「取消」先不處理。')){for(const x of l){x.dead='';await save('queue',x)}pump();status()}}
});
addEventListener('online',()=>{state='';pump();sync()});addEventListener('offline',()=>{state='off';status()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)keep();else{pump();sync()}});setInterval(()=>{if(!document.hidden&&navigator.onLine&&!queue.length)sync()},60000);
addEventListener('hashchange',()=>location.reload());
(async()=>{try{db=await open();drafts=await all('draft');queue=await all('queue');if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){say('這個瀏覽器不能存照片，請不要用無痕模式。',1)}paint();pump();sync();if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw-japan-cam.js',{scope:'./japan-cam.html'}).catch(()=>{})})();
})();

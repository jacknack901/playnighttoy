/* 頑夜 TOY｜多語言 v28.14.52：繁體中文是原文，英文、日文查字典，簡體中文逐字換。
 * 原本的程式都不用改：畫面出現中文時，這支把它換成選好的語言；字典沒有的維持中文，不會空白。
 * 字典在 i18n/語言.json：{"原文":"譯文"}，數字一律寫成 #（照順序代回）。沒選其他語言時，什麼都不下載。
 * 加 data-i18n-off 的區塊不翻（客人自己打的字、人名）。 */
(function(){
'use strict';
const KEY='wanye:lang',NAMES={'zh-TW':'繁體中文',en:'English',ja:'日本語','zh-CN':'简体中文'},V='281455a',D=document,W=window;
let lang='zh-TW';try{const q=new URLSearchParams(location.search).get('lang');if(q&&NAMES[q])localStorage.setItem(KEY,q);const s=localStorage.getItem(KEY);if(NAMES[s])lang=s}catch(e){}
const set=l=>{if(!NAMES[l])return;try{localStorage.setItem(KEY,l)}catch(e){}const u=new URL(location.href);u.searchParams.delete('lang');if(u.href===location.href)location.reload();else location.replace(u.href)};
W.I18N={lang,names:NAMES,set,t:s=>s,ready:Promise.resolve()};
/* ---- 切換鈕：有頁首就放頁首，沒有就放頁面右上 ---- */
const ICON='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
const pick=()=>{let d=D.querySelector('.pn-lang-d');if(!d){d=D.createElement('dialog');d.className='pn-lang-d';d.setAttribute('data-i18n-off','');d.setAttribute('aria-label','Language');d.innerHTML='<h2>Language</h2>'+Object.keys(NAMES).map(k=>`<button type="button" lang="${k}" data-l="${k}"${k===lang?' aria-current="true"':''}>${NAMES[k]}</button>`).join('')+'<p>'+({en:'Product names from makers stay in their original language. For orders and payment, the Chinese version applies.',ja:'商品名は原文のままの場合があります。注文と支払いの条件は中国語版が優先されます。','zh-CN':'商品名称可能保留原文。订单和付款条件以繁体中文版为准。'}[lang]||'商品名稱可能保留原文。訂單和付款條件以繁體中文版為準。')+'</p>';D.body.append(d);d.onclick=e=>{const b=e.target.closest('[data-l]');if(b){if(b.dataset.l===lang)d.close();else set(b.dataset.l)}else if(e.target===d)d.close()}}if(!d.open)d.showModal()};
W.I18N.pick=pick;
function button(){
  const s=D.createElement('style');s.textContent='.pn-lang{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none;color:inherit;cursor:pointer}.pn-lang:focus-visible{outline:3px solid currentColor;outline-offset:-3px}.pn-lang.fix{position:fixed;right:10px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;background:#1d2b4f;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.25)}.pn-lang-d{width:min(340px,92vw);padding:20px;border:0;border-radius:18px;background:#fff;color:#1d2b4f;font:16px/1.6 system-ui,"Noto Sans TC",sans-serif}.pn-lang-d::backdrop{background:rgba(8,12,34,.55)}.pn-lang-d h2{margin:0 0 12px;font-size:22px}.pn-lang-d button{display:block;width:100%;min-height:50px;margin:0 0 8px;border:0;border-radius:13px;background:#e6ecfa;color:#1d2b4f;font:600 18px/1.2 system-ui,"Noto Sans TC","Noto Sans JP",sans-serif;cursor:pointer}.pn-lang-d [aria-current]{background:#1d2b4f;color:#fff}.pn-lang-d p{margin:8px 0 0;font-size:14px;color:#46557f}@media(max-width:374px){.site-header .brand:has(~ .head-actions .pn-lang) .name{display:none!important}}';D.head.append(s);
  D.addEventListener('click',e=>{if(e.target.closest('[data-lang]')){e.preventDefault();pick()}});
  const bar=D.querySelector('.site-header .head-actions');if(!bar&&D.querySelector('[data-lang]'))return;const b=D.createElement('button');b.type='button';b.className='pn-lang';b.dataset.lang='';b.setAttribute('aria-label','Language 語言');b.innerHTML=ICON;if(bar)bar.prepend(b);else if(!D.body.hasAttribute('data-no-lang')){b.classList.add('fix');D.body.append(b)}}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',button);else button();
if(lang==='zh-TW')return;

/* ---- 翻譯 ---- */
D.documentElement.lang=lang;
{const s=D.createElement('style');s.textContent='html:is([lang=en],[lang=ja]) .site-header .brand .name{display:none!important}@media(min-width:1025px) and (max-width:1500px){html:is([lang=en],[lang=ja]) .site-header :is(nav,.nav) a{padding-inline:8px!important;font-size:14px!important}}html:is([lang=en],[lang=ja]) :is(.av-btn,.bt){overflow-wrap:break-word}html[lang=en] #gDock button{font-size:12px!important;letter-spacing:-.02em}.wd-b button{font-size:13px!important}.wd-b [data-w=atk]{font-size:17px!important}';D.head.append(s)}
const CJK=/[\u3400-\u9fff]/,cn=lang==='zh-CN';let dict=null,map=null;const memo=new Map(),NUM=/\d[\d,]*(?:\.\d+)?/g;
const fix=s=>{let w=/^(.{2,6})(也想看的|說)$/.exec(s);if(w&&dict[w[1]]!==undefined){const n=dict[w[1]];return w[2]==='說'?JP?n+'の話':n+' says':JP?n+'も気になる':'Picks from '+n}let m=/^([\d.,]+) ?萬$/.exec(s);if(m)return JP?m[1]+'万':Math.round(parseFloat(m[1].replace(/,/g,''))*10)+'k';m=/^村民([0-9A-Z]{4})(.*)$/.exec(s);return m&&!CJK.test(m[2])?(JP?'村人':'Villager ')+m[1]+m[2]:null};
const look=s=>{const q=fix(s);if(q!==null)return q;const n=[],k=s.replace(NUM,x=>{n.push(x);return '#'}),v=dict[k];if(v===undefined)return null;let i=0;return /#\d/.test(v)?v.replace(/#(\d)/g,(_,q)=>n[q-1]??''):v.replace(/#/g,()=>n[i++]??'')};
const PUN={'，':', ','。':'. ','、':', ','！':'! ','？':'? ','：':': ','；':'; ','（':' (','）':') ','　':'  ','／':' / ','「':'“','」':'”','｜':' | ','・':' · ','／ ':' / '},JP=lang==='ja';
/* 整句找不到就拆：先拆句子，每一句各自換；一句裡面再拆逗號，要每一段都認得才換，避免一句話中英夾雜。「」裡的名字照原樣 */
const join=o=>o.join('').replace(/ +([,.!?;:)])/g,'$1').replace(/ {3,}/g,'  ').trim(),pun=x=>JP||!PUN[x]?x:PUN[x];
function part(s){const v=look(s);if(v!==null)return v;const p=s.split(/([，、：；（）／・]|「[^」]*」| ?[|/·+] ?|——|→)/);if(p.length<2)return null;let hit=0;const o=[];for(const x of p){if(!x)continue;if(!CJK.test(x)){o.push(pun(x));continue}if(x[0]==='「'){const n=x.slice(1,-1),q=look(n)||n;o.push(JP?'「'+q+'」':' “'+q+'” ');continue}const a=/^(\s*)([\s\S]*?)(\s*)$/.exec(x),v=look(a[2]);if(v===null)return null;hit++;o.push(a[1]+v+a[3])}return hit?join(o):null}
function split(s){const p=s.split(/([。！？\n　｜])/);if(p.filter(Boolean).length<2)return part(s);let hit=0;const o=p.map(x=>{if(!x)return '';if(!CJK.test(x))return pun(x);const a=/^(\s*)([\s\S]*?)(\s*)$/.exec(x),v=part(a[2]);if(v===null){if(W.I18N.miss)W.I18N.miss.add(a[2].replace(NUM,'#'));return x}hit++;return a[1]+v+a[3]});return hit?join(o):null}
const tr1=s=>{const v=look(s);return v!==null?v:split(s)};
function tr(s){if(!s||!CJK.test(s))return s;let v=memo.get(s);if(v!==undefined)return v;if(cn)v=map?s.replace(/[\u3400-\u9fff\uff00-\uffef]/g,c=>map[c]||c):s;else{const a=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),q=dict?tr1(a[2].replace(/[ \t\r\n]+/g,' ')):null;v=q===null?s:a[1]+q+a[3];if(q===null&&W.I18N.miss)W.I18N.miss.add(a[2].replace(NUM,'#'))}if(memo.size>6000)memo.clear();memo.set(s,v);return v}
/* 電腦版 Chrome 內建翻譯（不送到別的伺服器）：字典沒有的句子交給它，翻好再換上去。沒有這個功能的瀏覽器就維持中文 */
let ai=null,aq=new Map(),at=0;const AI=W.Translator&&!cn&&typeof W.Translator.create==='function';
async function boot(){if(!AI||ai)return;try{const o={sourceLanguage:'zh-Hant',targetLanguage:lang},v=await W.Translator.availability(o);if(v==='unavailable')return;if(v!=='available'&&!(navigator.userActivation&&navigator.userActivation.isActive)){D.addEventListener('click',boot,{once:true,capture:true});return}ai=await W.Translator.create(o);pump()}catch(e){ai=null}}
function later(n,s){if(!AI||s.length>400)return;let l=aq.get(s);if(!l)aq.set(s,l=[]);if(l.length<40)l.push(n);if(ai&&!at)at=setTimeout(pump,60)}
async function pump(){at=0;if(!ai||pump.on)return;pump.on=true;try{while(aq.size){const[s,l]=aq.entries().next().value;aq.delete(s);let v='';try{v=await ai.translate(s.trim())}catch(e){continue}if(!v)continue;const a=/^(\s*)[\s\S]*?(\s*)$/.exec(s),t=a[1]+v+a[2];memo.set(s,t);l.forEach(n=>{if(n.data===s){done.set(n,t);n.data=t}})}}finally{pump.on=false}}
const ATT=['placeholder','title','aria-label','alt','aria-roledescription'],SKIP=/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/,done=new WeakMap();
const off=e=>!!(e&&e.closest&&e.closest('[data-i18n-off]'));
function node(n){const p=n.parentNode;if(!p||SKIP.test(p.nodeName)||done.get(n)===n.data)return;if(!CJK.test(n.data)||off(p))return;if(p.nodeName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.textContent.trim());const v=tr(n.data);if(v!==n.data){done.set(n,v);n.data=v}else if(!cn)later(n,v)}
function attr(e,a){const v=e.getAttribute(a);if(!v||!CJK.test(v)||off(e))return;let m=done.get(e);if(m&&m[a]===v)return;const t=tr(v);if(t!==v){if(!m)done.set(e,m={});m[a]=t;e.setAttribute(a,t)}}
function el(e){if(SKIP.test(e.nodeName))return;for(const a of ATT)if(e.hasAttribute(a))attr(e,a);if(e.nodeName==='INPUT'&&/^(button|submit)$/.test(e.type)&&CJK.test(e.value))e.value=tr(e.value)}
function walk(r){if(r.nodeType===3)return node(r);if(r.nodeType!==1)return;el(r);const w=D.createTreeWalker(r,5);let n;while(n=w.nextNode())n.nodeType===3?node(n):el(n)}
const start=()=>{walk(D.documentElement);D.title=tr(D.title);new MutationObserver(l=>{for(const m of l)if(m.type==='characterData')node(m.target);else if(m.type==='attributes')attr(m.target,m.attributeName);else m.addedNodes.forEach(walk)}).observe(D.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATT})};
/* 畫布上的字（遊戲裡的名稱、提示） */
const G=W.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(G)['fillText','strokeText','measureText'].forEach(k=>{const f=G[k];G[k]=function(t,...a){return f.call(this,typeof t==='string'&&CJK.test(t)?tr(t):t,...a)}});
['alert','confirm','prompt'].forEach(k=>{const f=W[k];if(f)W[k]=(t,...a)=>f.call(W,typeof t==='string'?tr(t):t,...a)});
W.I18N.t=tr;W.I18N.ready=fetch('./i18n/'+lang+'.json?v='+V).then(r=>r.ok?r.json():Promise.reject(Error(r.status))).then(j=>{if(cn){map={};const a=Array.from(j.f),b=Array.from(j.t);a.forEach((c,i)=>{map[c]=b[i]})}else dict=j;memo.clear();start();boot()}).catch(e=>console.error('語言檔沒有讀到',e));
})();

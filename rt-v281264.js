/* 頑夜村｜即時連線 v28.12.64
 * 走動和表情走 Firebase 即時資料庫的公開網址（REST 寫入、EventSource 接收），不用載入任何外部程式。
 * 只傳位置、表情代號和編號，沒有姓名或電話。連不上時 RT.ok 是 false，頁面會自動用原本的方式。 */
(function(){
'use strict';
let cfg=null,last=null,es=null,me='',map={},ok=false,sending=false,next=null,sent='',retry=0,wait=5000,cb=()=>{};
const node=()=>cfg.u+'/v/'+cfg.r+'/'+me+'.json',good=v=>v&&typeof v==='object'&&typeof v.x==='number'&&typeof v.y==='number';
const state=v=>{if(ok!==v){ok=v;cb('state')}};
function put(path,d){
  const p=String(path||'/').split('/').filter(Boolean),first=!ok;
  if(!p.length){const old=map;map={};Object.keys(d||{}).forEach(k=>{if(good(d[k]))map[k]={...d[k],fresh:!first&&old[k]?old[k].k===d[k].k?old[k].fresh:true:false}});state(true);cb('all');return}
  const id=p[0];if(id[0]==='z'&&id.length===12){if(p.length<2&&d&&!first)hear(id,d);return}const was=map[id];if(p.length>1)d={...(was||{}),[p[1]]:d};
  if(!good(d)){delete map[id];if(id!==me)cb('gone',id);return}
  map[id]={...d,fresh:!!was&&was.k===d.k?was.fresh:true};if(id!==me)cb('move',id,was);
}
function open(){
  clearTimeout(retry);if(es)es.close();if(!cfg||!window.EventSource)return;const c=cfg;es=new EventSource(c.u+'/v/'+c.r+'.json');
  const on=(n,f)=>es.addEventListener(n,e=>{if(c!==cfg)return;let x=null;try{x=JSON.parse(e.data)}catch(_){return}if(x)f(x)});
  on('put',x=>{wait=5000;put(x.path,x.data)});
  on('patch',x=>Object.keys(x.data||{}).forEach(k=>put((x.path==='/'?'':x.path)+'/'+k,x.data[k])));
  const down=()=>{if(c!==cfg)return;state(false);es.close();clearTimeout(retry);retry=setTimeout(open,wait);wait=Math.min(120000,wait*2)};
  es.addEventListener('cancel',down);es.addEventListener('auth_revoked',down);es.onerror=()=>{if(c===cfg){state(false);if(es.readyState===2)down()}};
}
/* ---- 悄悄話 v28.14.05：邀請對戰、加好友。節點用 z 開頭，不會被當成村民 ---- */
const hx=(n,w)=>('0'.repeat(w)+Math.round(n).toString(16)).slice(-w),heard=new Set(),sigs=new Set();
function hear(id,d){if(hx(d.s||0,12)!==me||heard.has(id))return;heard.add(id);dispatchEvent(new CustomEvent('wanye:signal',{detail:{type:id[1],by:hx(d.k||0,12),tk:hx(d.c||0,12)+String(d.e||'')+hx(d.q||0,12)}}))}
/* ---- 兩個人的專用線 v28.14.05 ----
 * 每則訊息切成小段寫成節點，每段 38 個字；對方收到後照順序拼回來。約 0.2 秒到，斷線會自動補。 */
const cut=ms=>{const a=new AbortController();setTimeout(()=>a.abort(),ms);return a.signal};
const P128=s=>{let n=0;for(let i=5;i>=0;i--)n=n*128+s.charCodeAt(i);return n},U128=n=>{let s='';for(let i=0;i<6;i++){s+=String.fromCharCode(n%128);n=Math.floor(n/128)}return s},b36=(n,w)=>('000'+n.toString(36)).slice(-w);
function room(name,side,on,ack){
  const c=last;if(!c||!window.EventSource||!window.fetch)return null;const url=c.u+'/v/'+name,part={},ids=[];let seq=0,next=0,q=[],busy=false,dead=false,es=null,tm=0,hb=0,live=false;
  const nd=(e,a)=>({e,x:a[0],y:a[1],s:a[2],k:a[3],c:a[4],q:Date.now(),t:{'.sv':'timestamp'}});
  function take(id,d){if(dead||!d||id.length!==12||id[0]===side||id[0]==='z')return;if(id[1]==='z'){on(null,d.x,d.y);return}const n=parseInt(id.slice(1,4),36),i=parseInt(id.slice(4,6),36),z=parseInt(id.slice(6,8),36);if(n<next||typeof d.x!=='number')return;const p=part[n]||(part[n]={z,l:{}});p.l[i]=d.e+[d.x,d.y,d.s,d.k,d.c].map(U128).join('');
    while(part[next]&&Object.keys(part[next].l).length===part[next].z){const o=part[next];let s='';for(let k=0;k<o.z;k++)s+=o.l[k];delete part[next];next++;let m=null;try{m=JSON.parse(s)}catch(e){}if(m)try{on(m)}catch(e){console.error(e)}}}
  function link(){if(dead)return;es=new EventSource(url+'.json');const f=e=>{let x=null;try{x=JSON.parse(e.data)}catch(_){return}if(!x)return;live=true;const p=String(x.path||'/').split('/').filter(Boolean);if(!p.length)Object.keys(x.data||{}).sort().forEach(k=>take(k,x.data[k]));else if(p.length===1)take(p[0],x.data)};es.addEventListener('put',f);es.addEventListener('patch',f);es.onerror=()=>{live=false;if(es.readyState===2&&!dead){clearTimeout(tm);tm=setTimeout(link,1200)}}}
  async function pump(){if(busy||!q.length)return;busy=true;const l=q;q=[];const body={};l.forEach(x=>{body[x[0]]=x[1]});let ok=false;try{ok=(await fetch(url+'.json?print=silent',{method:'PATCH',keepalive:true,body:JSON.stringify(body),signal:cut(8000)})).ok}catch(e){}busy=false;if(!ok){q=l.concat(q);if(!dead)setTimeout(pump,700)}else if(q.length)pump()}
  const beat=()=>{if(dead||document.hidden)return;fetch(url+'/'+side+'z0000000000.json?print=silent',{method:'PUT',body:JSON.stringify(nd('',[...(ack?ack():[0,0]),0,0,0])),signal:cut(8000)}).catch(()=>{})};let hid=0;const vis=()=>{if(dead)return;if(document.hidden){hid=Date.now();return}beat();if(hid&&Date.now()-hid>4000||es.readyState===2){es.close();clearTimeout(tm);link()}hid=0};document.addEventListener('visibilitychange',vis);link();beat();hb=setInterval(beat,5000);ids.push(side+'z0000000000');
  return{get live(){return live},beat,send(o){let s=JSON.stringify(o).replace(/[\u0080-\uffff]/g,x=>'\\u'+('000'+x.charCodeAt(0).toString(16)).slice(-4));const z=Math.max(1,Math.ceil(s.length/38)),n=seq++;s=s.padEnd(z*38,' ');for(let i=0;i<z;i++){const t=s.substr(i*38,38),id=side+b36(n,3)+b36(i,2)+b36(z,2)+'0000';ids.push(id);q.push([id,nd(t.slice(0,8),[0,1,2,3,4].map(k=>P128(t.substr(8+k*6,6))))])}pump()},
    close(){if(dead)return;setTimeout(()=>{dead=true;document.removeEventListener('visibilitychange',vis);clearInterval(hb);clearTimeout(tm);if(es)es.close();const b={};ids.forEach(k=>{b[k]=null});fetch(url+'.json?print=silent',{method:'PATCH',keepalive:true,body:JSON.stringify(b)}).catch(()=>{})},4000)}}}
async function flush(){
  if(sending||!next||!cfg||!me)return;const s=next,u=node();next=null;sending=true;
  try{const r=await fetch(u+'?print=silent',{method:'PUT',body:JSON.stringify({...s,q:Date.now(),t:{'.sv':'timestamp'}})});if(!r.ok)throw 0}catch(e){sent=''}
  sending=false;if(next)flush();
}
window.RT={
  get ok(){return ok},/* 遊戲世界每張地圖的頻道用同一個網址和今天的房間碼 */cfg:()=>last,get:id=>ok?map[id]:null,
  start(c,id,fn){cb=fn;if(!c||!c.u||!c.r)return this.stop();last=c;if(cfg&&cfg.u===c.u&&cfg.r===c.r&&me===id)return;if(cfg)this.stop(true);cfg=c;me=id;sent='';open()},
  resume(){if(!cfg&&last&&me){cfg=last;sent='';open()}},
  room,
  /* 傳給村裡的某個人。type：i 邀請、f 想加好友、a 成為好友。tk 是 32 個 16 進位字 */
  signal(type,to,tk){if(!cfg||!me||!/^[0-9a-f]{12}$/.test(to))return false;tk=(tk||'').padEnd(32,'0');const id='z'+type+Array.from(crypto.getRandomValues(new Uint8Array(5)),x=>hx(x,2)).join(''),u=cfg.u+'/v/'+cfg.r+'/'+id+'.json';fetch(u+'?print=silent',{method:'PUT',body:JSON.stringify({s:parseInt(to,16),k:parseInt(me,16),c:parseInt(tk.slice(0,12),16),e:tk.slice(12,20),q:parseInt(tk.slice(20),16),t:{'.sv':'timestamp'}})}).catch(()=>{});setTimeout(()=>fetch(u,{method:'DELETE'}).catch(()=>{}),12000);return true},
  /* 同一個狀態不重送；正在送的時候只留最新的 */
  send(s){if(!cfg)return;const k=JSON.stringify(s);if(k===sent)return;sent=k;next=s;flush()},
  stop(keep){if(!cfg)return;try{fetch(node(),{method:'DELETE',keepalive:true}).catch(()=>{})}catch(e){}clearTimeout(retry);if(es)es.close();es=null;cfg=null;next=null;map={};if(!keep)ok=false}
};
})();

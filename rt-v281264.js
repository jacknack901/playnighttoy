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
  const id=p[0],was=map[id];if(p.length>1)d={...(was||{}),[p[1]]:d};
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
async function flush(){
  if(sending||!next||!cfg||!me)return;const s=next,u=node();next=null;sending=true;
  try{const r=await fetch(u+'?print=silent',{method:'PUT',body:JSON.stringify({...s,q:Date.now(),t:{'.sv':'timestamp'}})});if(!r.ok)throw 0}catch(e){sent=''}
  sending=false;if(next)flush();
}
window.RT={
  get ok(){return ok},get:id=>ok?map[id]:null,
  start(c,id,fn){cb=fn;if(!c||!c.u||!c.r)return this.stop();last=c;if(cfg&&cfg.u===c.u&&cfg.r===c.r&&me===id)return;if(cfg)this.stop(true);cfg=c;me=id;sent='';open()},
  resume(){if(!cfg&&last&&me){cfg=last;sent='';open()}},
  /* 同一個狀態不重送；正在送的時候只留最新的 */
  send(s){if(!cfg)return;const k=JSON.stringify(s);if(k===sent)return;sent=k;next=s;flush()},
  stop(keep){if(!cfg)return;try{fetch(node(),{method:'DELETE',keepalive:true}).catch(()=>{})}catch(e){}clearTimeout(retry);if(es)es.close();es=null;cfg=null;next=null;map={};if(!keep)ok=false}
};
})();

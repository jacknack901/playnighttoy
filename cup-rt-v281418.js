/* 頑夜 TOY｜陀螺比賽即時線 v28.14.18
 * 店員按下得分，馬上推給看比賽的人，不用等存檔；存好或名單有變，再通知大家讀正式資料。
 * 只傳場次編號、分數和版本，沒有姓名電話。收到的分數只拿來先顯示，幾秒內會用後端的正式分數蓋掉。連不上時頁面照原本的方式定時更新。 */
(function(){
'use strict';
let key='',es=null,tm=0,wait=1500,fn=null,cfg=null,first=true;const sent={},hid0='h'+String(Math.floor(Math.random()*1e11)).padStart(11,'0');let yn=0;const pad=k=>'m'+String(k).replace(/\D/g,'').padStart(11,'0'),R='r00000000000';
function got(id,d){if(!d||typeof d!=='object')return;if(id===R){if(Number(d.k)>0)fn({rev:Number(d.k),big:d.c===1})}else if(id[0]==='h'){if(!first&&id!==hid0&&/^h\d{11}$/.test(id)&&d.x>0)fn({yell:'p'+Math.floor(d.x),e:Number(d.y)||0,c:Math.max(1,Math.min(8,Number(d.c)||1))})}else if(/^m\d{11}$/.test(id)&&!first)fn({m:'m'+Number(id.slice(1)),s:[Number(d.x)||0,Number(d.y)||0],v:Number(d.s)||0,last:/^[01][xobsf]$/.test(d.e)?d.e:'',n:Number(d.k)||0})}
function link(){
  clearTimeout(tm);if(es)es.close();es=null;if(!cfg||!window.EventSource||document.hidden)return;const k=key;first=true;const c=es=new EventSource(key+'.json');
  const f=e=>{if(k!==key||c!==es)return;let x=null;try{x=JSON.parse(e.data)}catch(_){return}if(!x)return;wait=1500;const p=String(x.path||'/').split('/').filter(Boolean);CUPRT.live=true;if(!p.length)Object.keys(x.data||{}).forEach(i=>got(i,x.data[i]));else if(p.length===1)got(p[0],x.data);first=false};
  c.addEventListener('put',f);c.addEventListener('patch',f);const down=()=>{if(c!==es)return;CUPRT.live=false;c.close();clearTimeout(tm);tm=setTimeout(link,wait);wait=Math.min(60000,wait*2)};c.onerror=down;c.addEventListener('cancel',down);c.addEventListener('auth_revoked',down);
}
function put(id,d){if(!key||!window.fetch)return;const u=key+'/'+id+'.json?print=silent';fetch(u,{method:'PUT',keepalive:true,body:JSON.stringify({...d,q:Date.now(),t:{'.sv':'timestamp'}})}).catch(()=>{});sent[id]=1}
const CUPRT=window.CUPRT={live:false,
  open(rt,cb){fn=cb;const k=rt&&rt.u&&rt.r?rt.u+'/v/'+rt.r:'';if(k===key)return;key=k;cfg=k?rt:null;this.live=false;link()},
  rev(n,big){put(R,{k:n,c:big?1:0})},
  score(id,s,v,last,n){put(pad(id),{x:s[0],y:s[1],s:v||0,e:last||'',k:n})},
  /* 加油：每支手機一個節點，重複用同一個；離開頁面就刪掉 */
  cheer(p,e,n){const x=Number(String(p).slice(1));if(!key||!(x>0))return;put(hid0,{x,y:e|0,s:0,e:'',k:++yn,c:Math.min(8,n)});delete sent[hid0]},
  clean(){if(!key)return;const b={};Object.keys(sent).forEach(i=>{if(i!==R)b[i]=null;});if(Object.keys(b).length)fetch(key+'.json?print=silent',{method:'PATCH',keepalive:true,body:JSON.stringify(b)}).catch(()=>{})}};
addEventListener('pagehide',()=>{if(key&&yn)fetch(key+'/'+hid0+'.json?print=silent',{method:'DELETE',keepalive:true}).catch(()=>{})});
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=setTimeout(()=>{CUPRT.live=false;if(es)es.close();es=null},15000)}else{clearTimeout(hid);if(!es||es.readyState===2){wait=1500;link()}}});
})();

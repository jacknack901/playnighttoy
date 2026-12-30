/* 頑夜 TOY｜遊戲世界：同一張地圖的真人即時同步 v28.14.80
 * 每張地圖一個 Firebase 頻道，只傳位置、方向、動作、等級、血量和職業代號，沒有姓名電話。
 * 名字和造型只信後台給的在線名單；名單上沒有的編號不會畫出來，偽造沒有用。
 * 連不上即時頻道時，用後台名單附的地圖位置，慢一點但一樣看得到人。 */
(function(){
'use strict';
const SOLO=/^i_home$/,hash=(s,seed)=>{let a=0xdeadbeef^seed,b=0x41c6ce57^seed;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return('0000000'+(b>>>0).toString(16)).slice(-8)+('0000000'+(a>>>0).toString(16)).slice(-8)};
const roomOf=(r,k)=>hash(r+'|'+k,7)+hash(k+'|'+r,99),good=d=>d&&typeof d==='object'&&['x','y','s','k','c'].every(q=>typeof d[q]==='number'&&isFinite(d[q]));
window.WD_ONLINE=K=>{
const {A,W:w,D,MP,cl,esc,mate,swing,panel,shut,say,fx}=K;
/* 表情：借用出招欄位送，c%4===3 是表情，c 除以四百萬是第幾個。順序不能換，只能往後加 */
const EMO=[['👋','打招呼','一起揮手'],['❤️','愛心','互相送愛心'],['😂','大笑','一起大笑'],['👍','讚','互相按讚'],['🔥','熱血','一起燃燒'],['😭','大哭','抱在一起哭']],BIG=4e6;
let emE=null,emT=0,mine=null,ch=null,no=0,sig='',at=0,busy=false,want=null,key='',askT=0,mvT=0,mvK='';
const me=()=>A.me()||'',cfg=()=>window.RT&&RT.cfg&&RT.cfg();
/* ---- 頻道 ---- */
function open(k){
  close();key=k;const c=cfg();if(!c||!me()||SOLO.test(k)||!window.EventSource||document.hidden)return;
  const q=ch={k,id:me(),url:c.u+'/v/'+roomOf(c.r,k),room:c.r,at:{},gone:{},live:false,skew:0,tm:0,wait:1500,es:null};sig='';
  const take=(id,d,first)=>{if(!/^[0-9a-f]{12}$/.test(id)||id===q.id)return;if(!good(d)){delete q.at[id];q.gone[id]=performance.now();return}const t=+d.t||0;if(t)q.skew=Math.max(q.skew||-1e15,t-Date.now());const o=q.at[id];q.at[id]={x:cl(d.x,0,9000),y:cl(d.y,-5000,60),s:d.s|0,k:d.k|0,c:d.c|0,e:String(d.e||'').slice(0,8),t,r:performance.now(),n:!!o&&!first&&o.c!==(d.c|0)};delete q.gone[id]};
  const link=()=>{if(ch!==q)return;q.es=new EventSource(q.url+'.json');const f=(e,patch)=>{if(ch!==q)return;let x=null;try{x=JSON.parse(e.data)}catch(_){return}if(!x)return;q.live=true;q.wait=1500;const p=String(x.path||'/').split('/').filter(Boolean);if(!p.length){const d=x.data||{};if(!patch)q.at={};Object.keys(d).forEach(i=>take(i,d[i],!patch))}else if(p.length===1)take(p[0],patch?{...(q.at[p[0]]||{}),...x.data}:x.data)};
    q.es.addEventListener('put',e=>f(e));q.es.addEventListener('patch',e=>f(e,1));const down=()=>{if(ch!==q)return;q.live=false;q.es.close();clearTimeout(q.tm);q.tm=setTimeout(link,q.wait);q.wait=Math.min(60000,q.wait*2)};q.es.addEventListener('cancel',down);q.es.addEventListener('auth_revoked',down);q.es.onerror=()=>{q.live=false;if(q.es.readyState===2)down()}};link();
}
function close(){const q=ch;ch=null;key='';want=null;if(!q)return;clearTimeout(q.tm);if(q.es)q.es.close();const bye=()=>fetch(q.url+'/'+q.id+'.json?print=silent',{method:'DELETE',keepalive:true}).catch(()=>{});/* 還有一筆在送，等它送完再刪，不然人會留在原地 */if(busy)busy.then(bye);else bye()}
/* ---- 送出自己：有變化馬上送，走路時 0.4 秒補一次，站著 15 秒報平安 ---- */
const pack=(s,h)=>({x:Math.round(h.x),y:Math.round(h.y),s:(h.f>0?1:0)|(h.walk?2:0)|(!h.on&&!h.rope?4:0)|(h.rope?8:0)|(h.down>0?16:0)|cl(Math.round(h.vy||0)+1000,0,3000)<<5,k:D().lv*1000+Math.round(cl(h.hp/h.mx,0,1)*100),c:no,e:String(D().job&&D().job.id||'').slice(0,8)});
function send(s){const q=ch,h=s.me;if(!q)return;const n=performance.now(),o=pack(s,h),g=[o.s&31,o.c,o.e,o.k].join(),mv=h.walk||!h.on||h.rope||h.dash>0;if(g===sig&&n-at<(mv?400:Math.abs(o.x-(q.lx||0))+Math.abs(o.y-(q.ly||0))>3?160:15000))return;if(n-at<110)return;sig=g;at=n;q.lx=o.x;q.ly=o.y;want=[q,o];pump()}
function pump(){if(busy||!want)return;const [q,o]=want;want=null;if(ch!==q)return;const a=new AbortController(),t=setTimeout(()=>a.abort(),6000);busy=fetch(q.url+'/'+q.id+'.json?print=silent',{method:'PUT',body:JSON.stringify({...o,q:Date.now(),t:{'.sv':'timestamp'}}),signal:a.signal}).then(r=>{if(!r.ok)sig=''},()=>{sig=''}).then(()=>{clearTimeout(t);busy=false;pump()})}
/* ---- 每一格：把名單和頻道合起來 ---- */
function sync(s){
  const l=A.folk?A.folk():[],q=ch,n=performance.now(),now=Date.now()+(q&&q.skew>-1e14?q.skew:0),keep=new Set();if(!s.folk)s.folk=[];
  if(q)for(const id in q.at)if(!l.some(p=>p.id===id)&&n-askT>4000){askT=n;A.ask&&A.ask()}
  for(const p of l){if(p.id===me()||!p.look)continue;let r=q&&q.at[p.id],m=null;if(r&&r.t&&now-r.t>45000)r=null;if(!r){m=p.m;if(!m||m[0]!==s.k||q&&q.live&&q.gone[p.id]&&n-q.gone[p.id]<20000)continue}
    if(keep.size>=24)break;keep.add(p.id);let u=s.folk.find(x=>x.id===p.id);const lk=JSON.stringify([p.look,p.w,r?r.e:'']);
    if(!u||u.lk!==lk){const v=mate({id:p.id,name:p.w||'村民',look:p.look,job:r?r.e:'',s:null},{plain:1,net:1,lk,sk:p.s});if(u)Object.assign(v,{x:u.x,y:u.y,f:u.f,on:u.on,bub:u.bub,rc:u.rc});else{v.x=r?r.x:m[1];v.y=r?r.y:m[2];v.rc=r?r.c:0;v.in=0}s.folk=s.folk.filter(x=>x.id!==p.id);s.folk.push(v);u=v}
    u.sk=p.s;if(r){u.r=r;u.m=null;u.lv=Math.floor(r.k/1000);u.pc=r.k%1000}else{u.r=null;u.m=m}}
  s.folk=s.folk.filter(u=>keep.has(u.id));
}
function step(s,dt){
  if(!s.k){if(ch)close();return}
  if(key!==s.k||!ch&&cfg()&&!SOLO.test(s.k)&&!document.hidden&&me()||ch&&cfg()&&ch.room!==cfg().r)open(s.k);
  if(emE&&!emE.hidden&&performance.now()-emT>7000)bar(false);
  send(s);if((s.nt=(s.nt||0)-dt)<=0){s.nt=.12;sync(s);tell()}
  const n=performance.now();for(const u of s.folk||[]){u.in=Math.min(1,(u.in||0)+dt*4);if(u.bub&&(u.bub[1]-=dt)<=0)u.bub=null;if(u.shout&&(u.shout[1]-=dt)<=0)u.shout=null;let x,y,r=u.r;
    if(r){const a=Math.min(.7,(n-r.r)/1000),b=r.s,vy=(b>>5)-1000;u.f=b&1?1:-1;u.walk=!!(b&2);const air=!!(b&4);u.rope=b&8?[r.x]:null;u.vyR=u.rope?vy||1:0;u.down=b&16?1:0;u.vy=vy;x=r.x+(u.walk?u.f*156*a:0);y=r.y+(air?Math.min(0-r.y,vy*Math.min(a,.35)+450*Math.min(a,.35)**2):0);u.on=air||u.rope?0:r.y<-4?2:1;
      if(r.c!==u.rc){const act=r.c%4,was=u.rc;u.rc=r.c;if(was!==undefined&&r.n&&act===3){const q=EMO[Math.floor(r.c/BIG)];if(q){u.bub=[q[0],3];u.em=[Math.floor(r.c/BIG),n];A.snd('ok');pair(s,u)}}else if(was!==undefined&&r.n&&act<3)try{swing(u,['atk','s1','s2'][act],u.x+u.f*80,u.y)}catch(e){}}
      x=cl(x,16,s.w-16);if(Math.abs(x-u.x)>260||Math.abs(y-u.y)>220){u.x=x;u.y=y}else{u.x+=(x-u.x)*Math.min(1,dt*11);u.y+=(y-u.y)*Math.min(1,dt*(air?20:14))}
    }else if(u.m){const dx=cl(u.m[1],16,s.w-16)-u.x;u.walk=Math.abs(dx)>4;if(u.walk){u.f=dx<0?-1:1;u.x+=u.f*Math.min(Math.abs(dx),(Math.abs(dx)>400?420:156)*dt)}u.y+=(u.m[2]-u.y)*Math.min(1,dt*6);u.on=u.y<-4?2:1;u.rope=null}}
}
/* 後台也記一份在哪張地圖，給好友找人、和沒有即時頻道的人用 */
function tell(){const s=w()&&w().s,n=performance.now();if(!s||!s.k||!A.moved)return;const k=s.k+(ch&&ch.live?'':'|'+Math.round(s.me.x/60)+'|'+Math.round(s.me.y/60));if(k===mvK||n-mvT<(ch&&ch.live?1200:3000))return;mvK=k;mvT=n;A.moved()}
const where=()=>{const s=w()&&w().s;if(!s||!s.k||SOLO.test(s.k))return null;const h=s.me;return[s.k,Math.round(h.x),Math.round(h.y),(h.f>0?'R':'L')+(h.walk?'w':'')]};
const act=slot=>{no=(Math.floor(no%BIG/4)+1)%9e5*4+(slot==='s1'?1:slot==='s2'?2:0);const s=w()&&w().s;if(s&&s.k){sig='';send(s)}};
/* ---- 表情：同一張地圖的人馬上看到；兩個人站近一點、4 秒內做同一個，就會有特效 ---- */
function emote(i){const s=w()&&w().s,q=EMO[i];if(!s||!q)return;const n=performance.now();if(mine&&n-mine[1]<450)return;mine=[i,n];no=i*BIG+(Math.floor(no%BIG/4)+1)%9e5*4+3;sig='';send(s);s.me.bub=[q[0],3];A.snd('ok');try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}emT=n;for(const u of s.folk||[])if(u.net&&pair(s,u))break}
function pair(s,u){const n=performance.now(),h=s.me;if(!mine||!u.em||u.em[0]!==mine[0]||n-mine[1]>4000||n-u.em[1]>4000||Math.abs(u.x-h.x)>130||Math.abs(u.y-h.y)>60)return false;const q=EMO[mine[0]];mine=null;u.em=null;for(const z of[h,u])fx('up',{x:z.x,y:z.y,c:'#ffd04a'});fx('up',{x:(h.x+u.x)/2,y:h.y,c:'#ff8fb0'});A.snd('get');say('你和 '+u.name+' '+q[2]+'！');try{navigator.vibrate&&navigator.vibrate([20,40,40])}catch(e){}return true}
function bar(on){const el=w()&&w().el;if(!el)return;if(!emE||!emE.isConnected){if(!on)return;emE=document.createElement('div');emE.className='wd-emo';emE.setAttribute('role','group');emE.setAttribute('aria-label','表情');emE.innerHTML=EMO.map((q,i)=>`<button type="button" data-e="${i}" aria-label="${q[1]}">${q[0]}</button>`).join('')+'<button type="button" data-e="l" class="t">玩家</button>';for(const k of['pointerdown','touchstart','touchend'])emE.addEventListener(k,z=>z.stopPropagation(),{passive:true});emE.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;e.stopPropagation();if(b.dataset.e==='l'){bar(false);list()}else emote(+b.dataset.e)});el.append(emE)}emE.hidden=!on;if(on)emT=performance.now()}
/* ---- 在線玩家 ---- */
const others=()=>(A.folk?A.folk():[]).filter(p=>p.id!==me()&&p.look),here=()=>(w()&&w().s&&w().s.folk||[]).filter(u=>u.net);
function list(){const l=others(),s=w().s,fr=SOC.d&&SOC.d.friends||[],hr=here(),at=p=>hr.some(u=>u.id===p.id)?s.k:p.m&&p.m[0]||'';l.sort((a,b)=>(at(b)===s.k)-(at(a)===s.k)||(!!at(b))-(!!at(a)));
  panel(`<h2>在線玩家　${l.length+1} 人</h2><p>${ch&&ch.live?'同一張地圖的人會即時出現，走路、跳、出招都看得到。':'大家都是真的玩家。即時連線還沒接上，位置會慢幾秒。'}</p>${l.length?`<ul class="wd-l">${l.slice(0,40).map(p=>{const k=at(p),u=hr.find(z=>z.id===p.id),f=fr.find(z=>z.id===p.id);return`<li class="${k===s.k&&k?'on':''}"><div>${SOC.face(p.look)}<b data-i18n-off>${esc(p.w||'村民')}</b><small>${u&&u.lv?'Lv.'+u.lv+'　':''}${k===s.k&&k?'就在這裡':k&&MP.MAPS[k]?'在'+esc(MP.MAPS[k].n):'在頑夜村'}${f?'　好友':''}</small></div><div class="wd-x" style="margin:0">${k&&k!==s.k&&MP.MAPS[k]?`<button type="button" class="bt" data-w="fd" data-k="${k}">去找他</button>`:''}${f?`<button type="button" class="bt go" data-w="in" data-i="${p.id}">一起打</button>`:SOC.sent.has(p.id)?'<small>邀請送出了</small>':`<button type="button" class="bt go" data-w="ad" data-i="${p.id}">加好友</button>`}</div></li>`}).join('')}</ul>`:'<p>現在只有你在線上。朋友進來時，會出現在這裡。</p>'}<div class="wd-x"><button type="button" class="bt" data-w="no">關閉</button></div>`,{no:shut,fd(b){K.goto(b.dataset.k)},in(b){K.pick(fr.find(z=>z.id===b.dataset.i))},ad(b){const id=b.dataset.i;A.snd('ok');SOC.quick('add',id,null,'好友邀請送出了。');list()}},true,list)}
const near=s=>{const u=(s.folk||[]).filter(u=>u.net&&Math.abs(u.x-s.me.x)<26&&Math.abs(u.y-s.me.y)<30).sort((a,b)=>Math.abs(a.x-s.me.x)-Math.abs(b.x-s.me.x))[0];return u?{b:'和 '+u.name+' 打招呼',go(){emote(0);bar(true)}}:null};
document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});addEventListener('pagehide',close);
document.head.insertAdjacentHTML('beforeend','<style>.wd-emo{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(150px + var(--sb,0px));display:flex;gap:6px;padding:6px;border-radius:18px;background:rgba(13,20,48,.86);z-index:3}.wd-emo[hidden]{display:none}.wd-emo button{width:46px;height:46px;border:0;border-radius:13px;background:#fff;font-size:24px;line-height:1;cursor:pointer;touch-action:manipulation}.wd-emo .t{width:auto;padding:0 12px;font:400 16px/1 var(--pix);color:#1d2b4f}.wd-emo button:active{transform:scale(.88)}.wd:not(.pc) .wd-emo{bottom:auto;top:calc(max(8px,var(--st,0px)) + 74px)}</style>');
return{emote,bar,step,close,act,where,list,near,here,others,sync,_:()=>({ch,roomOf})}};
})();

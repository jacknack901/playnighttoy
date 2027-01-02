(function(){
  'use strict';
  let seq=0;
  function endpoint(){return String(window.WANWAN_GAS_EXEC_URL||'').trim();}
  function jsonp(action,args,timeout){
    return new Promise(function(resolve,reject){
      const url=endpoint(); if(!url){reject(new Error('尚未設定 GAS 網址'));return;}
      const cb='__wanye_cb_'+Date.now()+'_'+(++seq);
      const s=document.createElement('script');
      const timer=setTimeout(()=>clean(new Error('連線逾時，請再試一次')),timeout||18000);
      function clean(err){clearTimeout(timer);try{delete window[cb]}catch(e){};if(s.parentNode)s.parentNode.removeChild(s);if(err)reject(err);}
      window[cb]=function(payload){clearTimeout(timer);try{delete window[cb]}catch(e){};if(s.parentNode)s.parentNode.removeChild(s);if(payload&&payload.ok){resolve(payload.data)}else reject(new Error(payload&&payload.error||'讀取失敗'));};
      s.onerror=function(){clean(new Error('連線失敗'));};
      const q=new URLSearchParams({bridge:'jsonp',callback:cb,action:String(action||''),args:JSON.stringify(Array.isArray(args)?args:[])});
      s.src=url+'?'+q.toString(); document.head.appendChild(s);
    });
  }
  // v28.12.81: reads used to be <script> tags, and an unfinished script holds back the page's load
  // event. The live check waited for load, so on the home page it started at 11s and answered at
  // 15-20s. A fetch holds nothing up; the script tag stays as the fallback.
  // v28.14.85: the page's head may already have asked this very question; use that answer once.
  function get(action,args,timeout){
    const k0=String(action||'')+'|'+JSON.stringify(Array.isArray(args)?args:[]),e0=window.PN_LIVE0&&window.PN_LIVE0[k0];
    if(e0){delete window.PN_LIVE0[k0];if(Date.now()-e0.at<20000)return e0.p.catch(()=>get1(action,args,timeout))}
    return get1(action,args,timeout);
  }
  function get1(action,args,timeout){
    const url=endpoint();
    if(!url||!window.fetch||!window.AbortController)return jsonp(action,args,timeout);
    const ctl=new AbortController(),max=timeout||18000,timer=setTimeout(()=>ctl.abort(),max),started=Date.now();
    const q=new URLSearchParams({bridge:'jsonp',callback:'cb',action:String(action||''),args:JSON.stringify(Array.isArray(args)?args:[])});
    return fetch(url+'?'+q.toString(),{signal:ctl.signal,credentials:'omit'}).then(r=>r.text()).then(t=>JSON.parse(t.slice(t.indexOf('(')+1,t.lastIndexOf(')')))).then(p=>{
      clearTimeout(timer);if(p&&p.ok)return p.data;const e=new Error(p&&p.error||'讀取失敗');e.answered=true;throw e;
    }).catch(e=>{
      clearTimeout(timer);if(e.answered)throw e;
      if(ctl.signal.aborted)throw new Error('連線逾時，請再試一次');
      return jsonp(action,args,Math.max(5000,max-(Date.now()-started)));
    });
  }
  // v28.12.51: the form route needs a second trip just to ask for the answer (~5.5s). The backend
  // also takes a JSON POST and replies in the same trip (~3s). Used for the village and member
  // actions, which the backend can safely receive twice; orders stay on the form route.
  var DIRECT=/^(memberAccount|prizeBag|gachaV|getVillageLive|sendVillageChat|reportVillageChat|getDailyPlay|playDaily|getMyAvatar|saveMyAvatar|createMyAvatar|hatchPet|petAction|buyAvatarItem|getSeason|claimSeason|drawLucky|craftV|recycleV|buyShardItem|claimSale|exchangeTicket|getMemberTasks|claimMemberTask|promoTask|japanBuy|japanCam|topCup|cupDesk|consign|custom|villageSocial|queueTimed|liveDraw|store|worldShop|linePay|villageName|villageSocial|hunt|getHunt|checkInMember|getMyTimed|pickTimed|reportTimedPay|claimTimed|memberPortalLoginV281040|memberPortalRegisterV281040|memberPortalRefreshV280|memberPortalLogoutV280|memberConfirmPreorderPickup|getPreorderCredit|getPublicV281129MemberPoints|savePublicV28MemberPreference|submitShopCartSafe|submitShopCartWithPoints|submitShopCartCredit|submitKujiGroupOrder|submitKujiActivitySignup)/;
  // v28.14.26: measured on the live site, one trip costs 3-4 s, so the form route's second trip
  // doubled every order. ORDER: the backend already finds an order by its own number and answers
  // with the same one, so it may be sent again. ONCE: no such number, so it is sent one time only,
  // and if the line drops we ask for the answer instead of sending the order twice.
  var ORDER=/^submit(ShopCart|KujiGroupOrder|KujiActivity)/,ONCE=/^(submitOnlineKujiRequest|submitJapanOnlineProxyReservation|submitPublicV28Wish)/;
  function note(type,action){try{window.dispatchEvent(new CustomEvent('wanye:rpc-write-'+type,{detail:{action:String(action||'')}}))}catch(e){}}
  // v28.12.94: when the shop is busy the backend turns a request away before doing anything, and
  // every action here is safe to receive twice. So try again quietly instead of asking the
  // member to press the button again.
  async function direct(action,args,timeout){
    // v28.12.98: a request that carries its own number gives the same answer however often it is
    // sent, so a stuck one is dropped after 22 s and sent again instead of making the member wait.
    const max=timeout||45000,again=!/^linePay/.test(action)&&/requestId|"(TD|DP|REQ|START)-/i.test(JSON.stringify(args||[])),read=/^get/.test(action);
    for(let i=0;;i++){
      try{return await direct1(action,args,ORDER.test(action)?Math.max(max,45000):again||read?Math.min(max,22000):max)}
      catch(e){
        const m=String(e&&e.message||''),held=ORDER.test(action)&&/處理中/.test(m)&&i<6,busy=held||/人數較多|系統忙碌|主人正在整理|Lock timeout|鎖定逾時|同時叫用|simultaneous/i.test(m)&&i<5,cut=/^連線中斷/.test(m)&&i<(again||read?3:1),late=/逾時/.test(m)&&(again||read)&&i<2;
        if(!busy&&!cut&&!late||/VillageLive|VillageChat/.test(action))throw e;
        await new Promise(r=>setTimeout(r,held?3000:350+i*600+Math.random()*400));
      }
    }
  }
  async function once(action,args,timeout){
    const rid='v281426_'+Date.now()+'_'+Math.random().toString(36).slice(2);
    try{return await direct1(action,args,timeout||45000,rid)}
    catch(e){
      if(!/^連線/.test(String(e&&e.message||'')))throw e;
      for(let i=0;i<5;i++){
        await new Promise(r=>setTimeout(r,1500+i*800));
        let r=null;try{r=await jsonp('getPublicFormRpcAckV271210',[rid],12000)}catch(_){}
        if(r&&r.ready){if(r.payload&&r.payload.ok)return r.payload.data;throw new Error(r.payload&&r.payload.error||'送出失敗')}
      }
      throw new Error('網路中斷，還不確定有沒有送出。請先重新整理確認，沒有看到再送一次。');
    }
  }
  async function direct1(action,args,timeout,rid){
    const url=endpoint();if(!url)throw new Error('尚未設定 GAS 網址');
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),timeout||30000),started=Date.now(),isRead=/^(get|memberPortal)/.test(action);let text='';
    note('start',action);
    // keepalive only allows 64 KB, so a request with a screenshot goes without it.
    const body=JSON.stringify({action:action,args:Array.isArray(args)?args:[],...(rid?{rid:rid}:{})});
    try{
      const res=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body,signal:ctl.signal,keepalive:!isRead&&body.length<30000});
      text=await res.text();
    }catch(e){
      if(ctl.signal.aborted)throw new Error('連線逾時，請再試一次');
      if(isRead)return send(action,args,timeout,true);
      throw new Error('連線中斷，請再按一次');
    }finally{clearTimeout(timer);window.WANYE_LAST_WRITE={action:String(action),total:Date.now()-started,direct:true};note('end',action)}
    let p=null;try{p=JSON.parse(text)}catch(e){}
    if(!p){if(isRead)return send(action,args,timeout,true);throw new Error('連線中斷，請再按一次')}
    if(p.ok)return p.data;throw new Error(p.error||'操作失敗');
  }
  // v28.12.64: one place decides "this login is over". The token is dropped at once, so no page
  // shows a signed-in screen for seconds and then jumps back to the login form.
  var TK='wanye:memberToken',SEEN='wanye:memberSeen',OVER=/查詢階段已失效|會員登入已失效|查詢裝置已變更|會員登入已更新|會員資料已停用或不存在/;
  function tokenNow(){try{return localStorage.getItem(TK)||''}catch(e){return ''}}
  function expire(silent){
    try{localStorage.removeItem(TK);localStorage.removeItem('wanye:memberCache');localStorage.removeItem(SEEN);sessionStorage.setItem('wanye:expired','1')}catch(e){}
    if(!silent)try{window.dispatchEvent(new Event('wanye:expired'))}catch(e){}
  }
  // New tokens (M2.) carry their own end date. Older ones die after 30 idle minutes.
  function overdue(){
    var t=tokenNow();if(!t)return false;
    var m=/^M2\.([\w-]+)\./.exec(t);
    if(m)try{return JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))[1]*1000<Date.now()}catch(e){return false}
    var seen=0;try{seen=Number(localStorage.getItem(SEEN)||0)}catch(e){}
    return seen>0&&Date.now()-seen>29*60000;
  }
  if(overdue())expire(true);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&overdue())expire()});
  window.addEventListener('storage',function(e){if(e.key===TK&&e.oldValue&&!e.newValue)try{window.dispatchEvent(new Event('wanye:expired'))}catch(_){}});
  // v28.14.48: two parts of a page asking the member the same question at the same moment share one
  // trip. Only plain reads; anything that changes data is always sent on its own.
  var SHARE=/^(get(?!VillageLive)|memberPortalRefresh)/,going={};
  function write(action,args,timeout,viaForm){
    if(!SHARE.test(String(action||'')))return write1(action,args,timeout,viaForm);
    var k=keyOf(action,args);if(going[k])return going[k];
    var p=going[k]=write1(action,args,timeout,viaForm),off=function(){if(going[k]===p)delete going[k]};p.then(off,off);return p;
  }
  function write1(action,args,timeout,viaForm){
    var t=Array.isArray(args)&&args[0],mine=!!t&&t===tokenNow(),p=send(action,args,timeout,viaForm);
    if(!mine)return p;
    return p.then(function(d){if(tokenNow()===t&&!/^(getVillageLive|sendVillageChat|memberPortalLogout)/.test(action))try{localStorage.setItem(SEEN,String(Date.now()))}catch(e){}return d},
      function(e){if(OVER.test(String(e&&e.message||''))&&tokenNow()===t)expire();throw e});
  }
  function send(action,args,timeout,viaForm){
    if(!viaForm&&DIRECT.test(String(action||''))&&window.fetch&&window.AbortController)return direct(String(action),args,timeout);
    if(!viaForm&&ONCE.test(String(action||''))&&window.fetch&&window.AbortController)return once(String(action),args,timeout);
    return new Promise(function(resolve,reject){
      const url=endpoint(); if(!url){reject(new Error('尚未設定 GAS 網址'));return;}
      const requestId='v281_'+Date.now()+'_'+Math.random().toString(36).slice(2);
      const iframe=document.createElement('iframe'); iframe.name='wanye_rpc_'+requestId; iframe.style.display='none'; document.body.appendChild(iframe);
      const form=document.createElement('form'); form.method='POST'; form.action=url; form.target=iframe.name; form.style.display='none';
      const fields={bridge:'form',action:String(action||''),args:JSON.stringify(Array.isArray(args)?args:[]),requestId:requestId};
      Object.keys(fields).forEach(k=>{const i=document.createElement('input');i.type='hidden';i.name=k;i.value=fields[k];form.appendChild(i)}); document.body.appendChild(form);
      let done=false; const max=timeout||22000; const started=Date.now();
      function finish(err,data){if(done)return;done=true;
        // Where the time went, for ?speed=1 on the member page.
        window.WANYE_LAST_WRITE={action:String(action||''),reply:reply,total:Date.now()-started,polls:polls};
        try{form.remove();iframe.remove()}catch(e){};
        try{window.dispatchEvent(new CustomEvent('wanye:rpc-write-end',{detail:{action:String(action||'')}}))}catch(e){}
        err?reject(err):resolve(data);}
      try{window.dispatchEvent(new CustomEvent('wanye:rpc-write-start',{detail:{action:String(action||''),requestId:requestId}}))}catch(e){}
      // v28.12.36: asking "is it done?" costs ~3s on Apps Script however simple the question.
      // Polls used to queue behind each other, the first one 0.26s after sending, when it
      // could only answer "not yet": a login paid for one or two wasted trips. Now the form's
      // own reply says when the backend has finished, and that is when we ask. Polls also
      // go out at a steady pace, at most three at a time, so a slow trip never holds up the next.
      let polling=0,submitted=0,polls=0,reply=0;
      function poll(){
        if(done)return;
        polling++;polls++;
        jsonp('getPublicFormRpcAckV271210',[requestId],12000).then(r=>{
          polling--;
          if(done||!r||!r.ready)return;
          const p=r.payload||{};if(p.ok)finish(null,p.data);else finish(new Error(p.error||'送出失敗'));
        }).catch(()=>{polling--});
      }
      function tick(){
        if(done)return;
        const spent=Date.now()-started;
        if(spent>max){finish(new Error('送出逾時，請再試一次'));return;}
        if(polling<3)poll();
        setTimeout(tick,spent<12000?1200:2400);
      }
      // The empty frame reports a load of its own first; only one after sending counts.
      iframe.addEventListener('load',()=>{if(submitted&&Date.now()-submitted>120){reply=Date.now()-started;poll()}});
      form.submit();submitted=Date.now();
      setTimeout(tick,900);
    });
  }
  // v28.12.18: reads used to go straight to the network every time, so a page that wanted
  // the same list twice during start-up paid for it twice, and anything early-rpc had
  // already fetched was fetched again. Collapse identical reads: hand back an early result
  // if one is waiting, share a request that is already in flight, and reuse a result for a
  // few seconds so one burst of start-up code cannot ask the same question repeatedly.
  var READ_TTL=6000;
  // v28.12.22: the home, online and rate pages re-ask for their lists every 6-12 seconds.
  // A read costs Apps Script 3-10s, so each open page kept several executions running all
  // the time and everyone, including customers logging in or paying, queued behind them.
  // The pages may keep asking; these lists are only fetched again once they are this old.
  // They also survive a page change, so moving between pages does not ask again.
  var LIST_TTL={getPublicV281107OnlineRealtime:15000,getPublicOnlineKujiListV27180:15000,getPublicJapanOnlineProxyListV27276:15000,
    getPublicV283KujiLite:60000,getPublicKujiList:60000,getPublicKuji:60000,getPublicV283HomeLite:300000};
  var STORE='wanye:rpc:v281222:';
  var inflight={},cache={},snap={};
  function keyOf(action,args){return String(action||'')+'|'+JSON.stringify(Array.isArray(args)?args:[]);}
  function ttl(key){return LIST_TTL[key.split('|')[0]]||READ_TTL;}
  function remember(key,data){
    cache[key]={at:Date.now(),data:data};
    if(LIST_TTL[key.split('|')[0]])try{sessionStorage.setItem(STORE+key,JSON.stringify(cache[key]))}catch(e){}
    return data;
  }
  function recall(key){
    var hit=cache[key];
    if(!hit&&LIST_TTL[key.split('|')[0]])try{hit=JSON.parse(sessionStorage.getItem(STORE+key)||'null');if(hit)cache[key]=hit}catch(e){}
    return hit&&Date.now()-hit.at<ttl(key)?hit:null;
  }
  // An order or a sign-up changes stock, so nothing remembered before it may be shown after it.
  window.addEventListener('wanye:rpc-write-end',function(e){
    if(!/^submit/i.test(String(e.detail&&e.detail.action||'')))return;
    cache={};
    try{Object.keys(sessionStorage).forEach(function(k){if(k.indexOf(STORE)===0)sessionStorage.removeItem(k)})}catch(_){}
  });
  // The backend refuses getPublicV281107OnlineRealtime over GET, always, after ~4s. Build
  // the same answer from the two lists it does serve instead of waiting for that refusal.
  function fetchLive(action,args,timeout){
    if(action==='getPublicV281107OnlineRealtime')return Promise.all([read('getPublicOnlineKujiListV27180',[],timeout),read('getPublicJapanOnlineProxyListV27276',[],timeout)])
      .then(function(r){return {ok:true,regular:r[0]&&r[0].items||[],japan:r[1]&&r[1].items||[]}});
    return get(action,args,timeout);
  }
  // Snapshots are published hourly. One is good enough to draw the page at once but never
  // to leave there: ask for the live answer straight after and tell the page when it is in.
  function revalidate(key,action,args,timeout){
    if(inflight[key+'#live'])return;
    var p=inflight[key+'#live']=fetchLive(action,args,timeout).then(function(d){
      remember(key,d);
      try{window.dispatchEvent(new CustomEvent('wanye:live-data',{detail:{action:action,data:d}}))}catch(e){}
    },function(){try{window.dispatchEvent(new CustomEvent('wanye:live-fail',{detail:{action:action}}))}catch(e){}}).catch(function(){}).then(function(){delete inflight[key+'#live'];delete snap[key]});
    return p;
  }
  function revalidateSoon(key,action,args,timeout){
    // The page's own scripts run first; pictures still loading are no reason to wait.
    function go(){setTimeout(function(){revalidate(key,action,args,timeout)},0)}
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go,{once:true});else go();
  }
  function read(action,args,timeout){
    var key=keyOf(action,args),p,hit=recall(key);
    if(hit){if(window.WANYE_EARLY)delete window.WANYE_EARLY[key];return Promise.resolve(hit.data);}
    if(inflight[key])return inflight[key];
    var early=window.WANYE_EARLY&&window.WANYE_EARLY[key];
    if(early){
      try{delete window.WANYE_EARLY[key]}catch(e){}
      p=early.then(function(d){
        if(window.WANYE_SNAP&&window.WANYE_SNAP[action]){snap[key]=d;revalidateSoon(key,action,args,timeout);return d;}
        return remember(key,d);
      },function(){return fetchLive(action,args,timeout).then(function(d){return remember(key,d)})});
    }else if(snap[key]){
      // Another part of the page asking meanwhile gets the snapshot too; the event updates both.
      return Promise.resolve(snap[key]);
    }else if(inflight[key+'#live']){
      p=inflight[key+'#live'].then(function(){var h=recall(key);if(h)return h.data;throw new Error('連線失敗')});
    }else{
      p=fetchLive(action,args,timeout).then(function(d){return remember(key,d)});
    }
    inflight[key]=p;
    p.then(function(){delete inflight[key]},function(){delete inflight[key];delete cache[key]});
    return p;
  }
  window.WANYE_RPC={read:read,write:write,raw:get};
})();
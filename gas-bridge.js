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
  function write(action,args,timeout){
    return new Promise(function(resolve,reject){
      const url=endpoint(); if(!url){reject(new Error('尚未設定 GAS 網址'));return;}
      const requestId='v281_'+Date.now()+'_'+Math.random().toString(36).slice(2);
      const iframe=document.createElement('iframe'); iframe.name='wanye_rpc_'+requestId; iframe.style.display='none'; document.body.appendChild(iframe);
      const form=document.createElement('form'); form.method='POST'; form.action=url; form.target=iframe.name; form.style.display='none';
      const fields={bridge:'form',action:String(action||''),args:JSON.stringify(Array.isArray(args)?args:[]),requestId:requestId};
      Object.keys(fields).forEach(k=>{const i=document.createElement('input');i.type='hidden';i.name=k;i.value=fields[k];form.appendChild(i)}); document.body.appendChild(form);
      let done=false; const max=timeout||22000; const started=Date.now();
      function finish(err,data){if(done)return;done=true;try{form.remove();iframe.remove()}catch(e){};
        try{window.dispatchEvent(new CustomEvent('wanye:rpc-write-end',{detail:{action:String(action||'')}}))}catch(e){}
        err?reject(err):resolve(data);}
      try{window.dispatchEvent(new CustomEvent('wanye:rpc-write-start',{detail:{action:String(action||''),requestId:requestId}}))}catch(e){}
      form.submit();
      // v28.12.17: every ack poll is a full Apps Script execution competing with the write
      // that is still running, so firing one immediately after submit only slowed the write
      // down. Wait for the server to have a chance to finish, then poll on a widening gap.
      function nextGap(elapsed){ return elapsed<6000?700:(elapsed<14000?1100:1800); }
      function poll(){
        if(done)return;
        if(Date.now()-started>max){finish(new Error('送出逾時，請再試一次'));return;}
        jsonp('getPublicFormRpcAckV271210',[requestId],6000).then(r=>{
          if(r&&r.ready){const p=r.payload||{};if(p.ok)finish(null,p.data);else finish(new Error(p.error||'送出失敗'));}
          else setTimeout(poll,nextGap(Date.now()-started));
        }).catch(()=>setTimeout(poll,nextGap(Date.now()-started)));
      }
      setTimeout(poll,1100);
    });
  }
  // v28.12.18: reads used to go straight to the network every time, so a page that wanted
  // the same list twice during start-up paid for it twice, and anything early-rpc had
  // already fetched was fetched again. Collapse identical reads: hand back an early result
  // if one is waiting, share a request that is already in flight, and reuse a result for a
  // few seconds so one burst of start-up code cannot ask the same question repeatedly.
  var READ_TTL=6000;
  var inflight={},cache={};
  function keyOf(action,args){return String(action||'')+'|'+JSON.stringify(Array.isArray(args)?args:[]);}
  function remember(key,data){cache[key]={at:Date.now(),data:data};return data;}
  function read(action,args,timeout){
    var key=keyOf(action,args),p;
    var early=window.WANYE_EARLY&&window.WANYE_EARLY[key];
    if(early){
      try{delete window.WANYE_EARLY[key]}catch(e){}
      p=early.then(function(d){return remember(key,d)},function(){return jsonp(action,args,timeout).then(function(d){return remember(key,d)})});
    }else if(inflight[key]){
      return inflight[key];
    }else{
      var hit=cache[key];
      if(hit&&Date.now()-hit.at<READ_TTL)return Promise.resolve(hit.data);
      p=jsonp(action,args,timeout).then(function(d){return remember(key,d)});
    }
    inflight[key]=p;
    p.then(function(){delete inflight[key]},function(){delete inflight[key];delete cache[key]});
    return p;
  }
  window.WANYE_RPC={read:read,write:write,raw:jsonp};
})();
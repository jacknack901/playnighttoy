/* 頑夜 TOY｜打開商城、一番賞時，讓客人知道清單正在更新。
 * 標籤本身寫在 html 裡，畫面一出來就看得到；這支只負責換成結果。
 * PN_FRESH.done(n)：更新完成，n＝剛上架幾件；PN_FRESH.fail()：連不上。 */
(function(){
  'use strict';
  var box=document.getElementById('pnFresh'),over=false,timer=0;
  function show(state,text,ms){
    if(!box)return;clearTimeout(timer);
    box.hidden=false;box.dataset.s=state;box.disabled=state==='ok';box.querySelector('b').textContent=text;
    if(ms)timer=setTimeout(hide,ms);
  }
  function hide(){clearTimeout(timer);if(box)box.hidden=true}
  function list(){return document.getElementById('shopGrid')||document.getElementById('kujiRateGrid')}
  window.PN_FRESH={
    done:function(n){
      var first=!over;over=true;n=Number(n)||0;
      if(document.getElementById('shopNewPill'))return hide();   // 往下滑時，商城自己的「有 N 件新商品」按鈕會出來
      if(n)show('new','剛上架 '+n+' 件新商品',6000);
      else if(first)show('ok','已是最新',1400);
    },
    fail:function(){if(over)return;show('bad','還沒更新到最新，點一下再試',9000)},
    hide:function(){over=true;hide()}
  };
  if(!box)return;
  box.addEventListener('click',function(){
    if(box.dataset.s==='bad'){location.reload();return}
    if(box.dataset.s!=='new')return;
    hide();
    if(/[?&](q|ip|cat|category|mode|type)=/.test(location.search)){location.href=location.pathname;return}
    var g=list();if(g)window.scrollTo({top:Math.max(0,g.getBoundingClientRect().top+scrollY-150),behavior:'auto'});
  });
  // 後台 25 秒都沒有回，就不要一直轉。
  setTimeout(function(){if(!over)window.PN_FRESH.fail()},25000);
})();

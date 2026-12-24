/* 頑夜 TOY｜登入視窗 v28.12.64。登入過期時留在原本的頁面直接登入，不用跳到會員中心再跳回來。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.lg{width:min(420px,calc(100vw - 28px));padding:24px;border:0;border-radius:18px;background:#fff;color:#1d2b4f;font-family:"Noto Sans TC","Microsoft JhengHei",sans-serif;font-size:16px;line-height:1.6}.lg::backdrop{background:rgba(14,24,54,.66)}
.lg h2{margin:0 0 4px;font-size:23px;font-weight:900;line-height:1.35}.lg p{margin:0 0 14px;color:#54648c}.lg label{display:block;margin:0 0 5px;font-weight:700}.lg input{box-sizing:border-box;width:100%;min-height:50px;margin:0 0 14px;padding:0 14px;border:1.5px solid #9fb0d0;border-radius:12px;background:#fff;color:#1d2b4f;font:inherit;font-size:17px}
.lg button,.lg a{box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;border:2px solid #1d2b4f;border-radius:12px;background:#ffd04a;color:#1d2b4f;font:inherit;font-size:17px;font-weight:800;text-decoration:none;cursor:pointer}.lg button:disabled{border-color:#c2cce0;background:#e9eef7;color:#5b6886}.lg .two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.lg .two>*{background:#fff}.lg .bad{margin:0 0 12px;padding:10px 14px;border-radius:12px;background:#fdeaea;color:#8d2430;font-weight:700}.lg :focus-visible{outline:3px solid #2f6fed;outline-offset:2px}`;document.head.append(css);
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch(e){return{}}},esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));let dlg=null;
function open(text){
  if(dlg&&dlg.open)return;if(dlg)dlg.remove();const c=rd('wanye:memberContact'),line=localStorage.getItem('wanye:hasPw')?'':localStorage.getItem('wanye:rememberLineId')||c.lineId||'',next=(location.hash||'#today').slice(1);
  dlg=document.createElement('dialog');dlg.className='lg';dlg.setAttribute('aria-labelledby','lgT');
  dlg.innerHTML=`<form><h2 id="lgT">會員登入</h2><p>${esc(text||'登入後就能繼續。')}</p><label for="lgPhone">手機號碼</label><input id="lgPhone" inputmode="tel" autocomplete="username" value="${esc(c.phone||'')}"><label for="lgLine">密碼（沒設過密碼的，填 LINE ID）</label><input id="lgLine" type="password" autocomplete="current-password" autocapitalize="none" value="${esc(line)}"><p class="bad" role="alert" hidden></p><button>登入</button><div class="two"><a href="./member.html?next=${encodeURIComponent(next)}">註冊會員</a><button type="button" data-x>先不登入</button></div></form>`;
  document.body.append(dlg);const f=dlg.querySelector('form'),bad=dlg.querySelector('.bad'),go=f.querySelector('button');
  dlg.querySelector('[data-x]').onclick=()=>dlg.close();
  f.onsubmit=async e=>{e.preventDefault();const id=f.querySelector('#lgLine').value.trim(),ph=f.querySelector('#lgPhone').value.replace(/[\s-]/g,''),err=t=>{bad.hidden=false;bad.textContent=t};if(!ph)return err('請輸入手機號碼。');
    let dev=localStorage.getItem('wanye:deviceId');if(!dev){dev='web_'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('wanye:deviceId',dev)}
    bad.hidden=true;go.disabled=true;go.textContent='登入中，請稍等';
    try{const r=await WANYE_RPC.write('memberPortalLoginV281040',[id,ph,dev],60000);if(!r||!r.memberToken||!r.data||!r.data.profile)throw new Error('登入資料不完整，請再試一次。');
      localStorage.setItem('wanye:memberToken',r.memberToken);localStorage.setItem('wanye:memberCache',JSON.stringify(r));localStorage.setItem('wanye:memberContact',JSON.stringify({...c,name:r.data.profile.name||c.name||'',phone:ph,lineId:r.data.account?String(r.data.memberCenter?.lineId||''):id}));const own=r.data.account?r.data.memberCenter?.lineId:id;own?localStorage.setItem('wanye:rememberLineId',own):localStorage.removeItem('wanye:rememberLineId');
      try{sessionStorage.removeItem('wanye:expired')}catch(_){}go.textContent='登入成功';location.reload();
    }catch(x){err(x.message||'登入失敗，請再試一次。');go.disabled=false;go.textContent='登入'}};
  dlg.showModal();(line&&c.phone?go:f.querySelector(c.phone?'#lgLine':'#lgPhone')).focus();
}
window.WANYE_LOGIN={open};
})();

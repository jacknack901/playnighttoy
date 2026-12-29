/* 頑夜 TOY｜人物名稱 v28.12.68：頑夜村和會員中心共用。能不能改、要不要券都由後端決定。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.nk{width:min(440px,calc(100vw - 28px));padding:0;border:3px solid #1d2b4f;border-radius:14px;background:#fff;color:#1d2b4f;font-family:"Noto Sans TC","Microsoft JhengHei",sans-serif;font-size:16px;line-height:1.65}.nk::backdrop{background:rgba(14,24,54,.66)}.nk form{display:grid;gap:12px;padding:22px}
.nk h2{margin:0;font-size:22px;line-height:1.35}.nk p{margin:0;color:#46557f}.nk label{font-weight:700}.nk input{box-sizing:border-box;width:100%;min-height:52px;padding:0 14px;border:2px solid #1d2b4f;border-radius:10px;background:#fff;color:#1d2b4f;font:inherit;font-size:19px;font-weight:700}
.nk-c{justify-self:center;width:104px;height:auto}.nk .bad{padding:10px 12px;border-radius:8px;background:#fdeeee;color:#a3262f;font-weight:700}.nk .row{display:flex;flex-wrap:wrap;gap:8px}.nk button{flex:1 1 130px;min-height:50px;padding:0 14px;border:2px solid #1d2b4f;border-radius:10px;background:#fff;color:#1d2b4f;font:inherit;font-size:17px;font-weight:800;cursor:pointer}.nk .go{background:#ffd04a}.nk button:disabled{border-color:#c2cce0;background:#e9eef7;color:#5b6886;cursor:default}.nk :focus-visible{outline:3px solid #7ea4f0;outline-offset:2px}`;
document.head.append(css);
const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])),token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'';
let dlg=null,cur=null,o={},busy=false,err='',sure=false,val='',id='';
const rid=()=>'NM-'+Date.now()+'-'+Math.random().toString(36).slice(2);
/* 取過名的人：有券才能改；沒開放買券就只說明 */
const canType=()=>!cur.nick||cur.tickets>0;
function paint(){
  const n=cur,c=canType();let h=`<form><h2>${n.nick?'改名':'取一個人物名稱'}</h2>`;
  if(sure)h+=`<p>名稱會是 <b style="color:#1d2b4f;font-size:20px">${esc(val)}</b>。${n.nick?'會用掉 1 張改名券。':'<b style="color:#a3262f">只能免費取一次</b>，之後要改名需要改名券。'}</p>`;
  else if(c)h+=`<p>${n.nick?`現在叫「${esc(n.nick)}」。你有 ${n.tickets} 張改名券，改名會用掉 1 張。`:'村裡的人都會看到這個名稱，看不到你的姓名。只能免費取一次，請想好再決定。'}</p><label for="nkIn">人物名稱</label><input id="nkIn" maxlength="16" autocomplete="off" enterkeyhint="done" value="${esc(val)}"><p style="font-size:15px">2～8 個中文字，或 3～16 個英文數字。不要用本名或電話。</p>`;
  else h+=`<p>現在叫「${esc(n.nick)}」。名稱已經取好了，改名要用 1 張改名券。</p>${n.sell?`<p>改名券 1 張 ${n.cost} 點，從會員點數扣，買了不能退。</p>`:'<p>改名券還沒有開放購買。名稱有問題請聯絡店家。</p>'}`;
  h+=err?`<p class="bad" role="alert">${esc(err)}</p>`:'';
  h+=`<div class="row"><button type="button" data-nk="${sure?'back':'close'}"${busy?' disabled':''}>${sure?'再想想':c||n.sell?'先不要':'關閉'}</button>${c||n.sell?`<button class="go"${busy?' disabled':''}>${busy?'處理中…':sure?(n.nick?'確定改名':'確定，就叫這個'):c?'下一步':`用 ${n.cost} 點買 1 張`}</button>`:''}</div></form>`;
  if(o.pic&&o.pic.width>1&&!n.nick)h=h.replace('<h2>取一個人物名稱','<canvas class="nk-c"></canvas><h2>幫他取個名字');
  dlg.innerHTML=h;{const c=dlg.querySelector('.nk-c');if(c){c.width=o.pic.width;c.height=o.pic.height;c.getContext('2d').drawImage(o.pic,0,0)}}const i=dlg.querySelector('#nkIn');if(i&&!busy){i.focus();i.setSelectionRange(i.value.length,i.value.length)}
}
async function send(p){
  busy=true;err='';id=id||rid();paint();
  try{if(o.before&&!await o.before()){busy=false;if(dlg.open)dlg.close();return}const r=await window.WANYE_RPC.write('villageNameV281268',[token(),device(),{...p,requestId:id}],45000);id='';busy=false;cur=r.name;if(o.done)o.done(r);if(p.action==='set'){dlg.close();if(o.say)o.say(`名稱取好了，你現在叫「${r.name.nick}」。`)}else{sure=false;val='';paint()}}
  catch(e){const m=e.message||'沒有成功，請再試一次。';busy=false;if(!/逾時|連線|中斷|network|fetch|timeout/i.test(m))id='';if(/失效|重新登入|停用|裝置/.test(m)){dlg.close();window.dispatchEvent(new CustomEvent('wanye:expired'));if(o.dead)o.dead(m);return}err=m;sure=false;paint()}
}
window.NICK={open(name,opt){
  if(!name||!name.created)return;cur=name;o=opt||{};busy=false;err='';sure=false;val='';id='';if(dlg)dlg.remove();dlg=document.createElement('dialog');dlg.className='nk';dlg.setAttribute('aria-label','人物名稱');document.body.append(dlg);
  dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});dlg.addEventListener('input',e=>{if(e.target.id==='nkIn')val=e.target.value});
  dlg.addEventListener('click',e=>{const b=e.target.closest('[data-nk]');if(!b||busy)return;if(b.dataset.nk==='back'){sure=false;paint()}else dlg.close()});
  dlg.addEventListener('submit',e=>{e.preventDefault();if(busy)return;if(!canType())return void send({action:'buy',cost:cur.cost});if(sure)return void send({action:'set',name:val});val=val.normalize('NFKC').replace(/\s+/g,' ').trim();const w=[...val].reduce((n,c)=>n+(/[\x20-\x7e]/.test(c)?1:2),0);if(w<3||w>16){err='名稱要 2～8 個中文字，或 3～16 個英文數字。';return paint()}err='';sure=true;paint()});
  paint();dlg.showModal()}};
})();

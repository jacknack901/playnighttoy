/* 頑夜 TOY｜陀螺比賽海報 v28.14.00：A4 直式，QR Code 掃了就是報名頁。 */
(async function(){
'use strict';
const $=i=>document.getElementById(i),esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=n=>Number(n||0).toLocaleString('zh-TW'),id=new URLSearchParams(location.search).get('id')||'';
const when=ms=>{const d=new Date(ms+288e5),z=n=>String(n).padStart(2,'0');return `${d.getUTCMonth()+1} 月 ${d.getUTCDate()} 日（${'日一二三四五六'[d.getUTCDay()]}）${z(d.getUTCHours())}:${z(d.getUTCMinutes())}`},who={join:'每位參加者',x:'極限王',lucky:'幸運獎'},pl=t=>who[t]||['冠軍','亞軍','季軍','殿軍'][t-1]||`第 ${t} 名`;
try{
  const c=(await WANYE_RPC.raw('getTopCupV281279',[id,0],30000)).cup,url=new URL('./cup.html?id='+encodeURIComponent(id),location.href).href,q=qrcode(0,'M');q.addData(url);q.make();
  const fee=c.fee?`報名費 NT$${num(c.fee)}${c.feePts?`，或 ${num(c.feePts)} 積分`:''}`:c.feePts?`${num(c.feePts)} 積分報名`:'免費參加';
  $('po').innerHTML=`<h1>${esc(c.name)}</h1><p class="w">${when(c.start)}<small>${esc(c.place)}</small></p><div class="m"><div class="q">${q.createSvgTag({scalable:true,margin:0})}<b>掃我報名</b></div><div class="r"><p><strong>${esc(fee)}</strong></p><p>${c.guest?'填參賽名和手機就完成，不用先註冊。':'用頑夜會員登入後報名。'}</p>${c.min?`<p>${c.min} 人就開賽${c.cap?`，名額 ${c.cap} 人`:''}。</p>`:c.cap?`<p>名額 ${c.cap} 人。</p>`:''}<p>輸了也能繼續打，每人至少 ${c.plan.least} 場。</p>${c.cls?`<p>參賽資格：${esc(c.cls)}</p>`:''}${c.gateText&&c.gate?`<p>報名資格：${esc(c.gateText)}</p>`:''}<p>先拿 ${c.goal} 分贏。極限 3 分、擊飛 2 分、爆裂 2 分、旋轉 1 分。</p></div></div>${c.prizes.length?`<section><h2>獎品</h2><ul>${c.prizes.slice(0,9).map((z,i,l)=>`<li><b>${pl(z.t)}${l.slice(0,i).some(y=>y.t===z.t)?'加碼':''}</b><span>${esc(z.name)}</span><em>${z.min?`滿 ${z.min} 人送`:'一定送'}</em></li>`).join('')}</ul></section>`:''}<footer>頑夜 TOY 店家自辦賽。滿幾人送，以當天實際參賽人數計算。</footer>`;
  $('po').hidden=false;$('st').textContent='列印時選 A4、直式、邊界「無」，並打開「背景圖形」。';const b=$('pr');b.disabled=false;b.onclick=()=>print();document.title=c.name+' 海報';
}catch(e){$('st').textContent=/還沒公開/.test(e.message||'')?'這場還沒公開，先按「公開報名」再印海報。':(e.message||'沒有讀到比賽，請重新整理。')}
})();

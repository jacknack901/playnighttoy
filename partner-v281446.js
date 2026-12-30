/* 又夜整合行銷公司｜合作服務頁的費用試算 v28.14.46。價格改了，這裡和 partner.html 的文字要一起改 */
(function(){
'use strict';
const $=i=>document.getElementById(i),n=v=>'NT$'+v.toLocaleString('zh-TW'),LINE='https://lin.ee/sUCSbJV';
/* 功能：[名稱, 單獨建置, 單獨每月, 加購建置, 加購每月] */
const F={draw:['線上一番賞即時抽',48000,2980,32000,1980],jp:['日本連線代購',28000,1800,18000,1000],consign:['會員寄賣系統',32000,2200,20000,1200],cup:['陀螺比賽',18000,1000,12000,600],member:['會員點數與任務',18000,990,12000,600],village:['會員互動村',40000,2000,30000,1500],pos:['POS 收銀系統',22000,1500,15000,980],home:['官網首頁',20000,1200,16000,800]};
const SHOP={none:['不開商城',0,0],supply:['供貨商城',9800,1680],own:['自有商品商城',28000,2980]};
/* 行銷：[名稱, 一次, 每月] */
const MK={start:['品牌開台',8800,0],one:['短影音 1 支（企劃＋拍攝＋剪輯）',6800,0],v1:['短影音，每月 4 支',0,24800],v2:['短影音，每月 8 支',0,46800],v3:['短影音，每月 12 支',0,65800],s1:['社群單平台',0,9800],s2:['社群雙平台',0,22800],s3:['社群全平台',0,45800],a1:['自動發文',6800,800],a2:['留言自動回覆',6800,800],a3:['IG 私訊自動回覆',8800,1000]};
const SAME=[['v1','v2','v3'],['s1','s2','s3']],FULL=['home','draw','pos','member'];
/* 預繳：[月數, 名稱, 系統折數, 行銷折數]。社群自動化（a1～a3）算系統 */
const TERM=[[1,'月繳',1,1],[3,'一季',.95,.97],[6,'半年',.9,.94],[12,'一年',.85,.9]];
let shop='own',on=new Set(),term=0;
/* 供貨商城只有官網和 POS 能用加購價，其他要單獨購買 */
const cost=k=>{const x=F[k],add=shop==='own'||shop==='supply'&&(k==='home'||k==='pos');return{add,a:add?x[3]:x[1],b:add?x[4]:x[2]}};
const fee=(a,b,p='')=>[a?n(a):'',b?p+n(b):''].filter(Boolean).join('，');
function calc(){const s=SHOP[shop],l=[],note=[];let a=s[1],b=s[2],m=0;if(shop!=='none')l.push(s[0]);let solo=0;
  for(const k in F)if(on.has(k)){const c=cost(k);a+=c.a;b+=c.b;if(!c.add)solo++;l.push(F[k][0]+(c.add?'':'（單獨購買）'))}
  if(shop==='own'&&FULL.every(k=>on.has(k))){a-=15000;b-=1100;note.push('已套用全店組合，建置費省 NT$15,000，每月省 NT$1,100。')}
  if(solo>1)note.push('單獨購買兩項以上，可以另外報組合價，會比這裡少。');
  for(const k in MK)if(on.has(k)){a+=MK[k][1];if(k[0]==='a')b+=MK[k][2];else m+=MK[k][2];l.push(MK[k][0])}
  if(['a1','a2','a3'].every(k=>on.has(k))){a-=3600;b-=620;note.push('社群自動化三項一起買，已算組合價。')}
  if(['s1','s2','s3'].some(k=>on.has(k)))note.push('社群代操以 3 個月為一期。');
  const[N,name,ds,dm]=TERM[term],per=Math.round(b*ds*N)+Math.round(m*dm*N),yr=per*12/N,save=(b+m)*12-yr;
  if(save>0)note.unshift('比月繳一年省 '+n(save)+'。');
  return{a,b:b+m,per,N,name,y:a+yr,l,note}}
function paint(){const f=document.activeElement,id=f&&f.id;
  const box=(k,t,d,type,name)=>`<label for="o_${k}"><input id="o_${k}" type="${type}" name="${name}" value="${k}"${(type==='radio'?shop===k:on.has(k))?' checked':''}><span><b>${t}</b><small>${d}</small></span></label>`;
  $('ops').innerHTML=`<fieldset><legend>線上商城</legend><div class="op">${Object.keys(SHOP).map(k=>box(k,SHOP[k][0],k==='none'?'只買單項功能或行銷':fee(SHOP[k][1],SHOP[k][2],'每月 '),'radio','shop')).join('')}</div></fieldset><fieldset><legend>功能</legend><div class="op">${Object.keys(F).map(k=>{const c=cost(k);return box(k,F[k][0],fee(c.a,c.b,c.add?'每月加 ':'每月 ')+(c.add||shop==='none'?'':'，單獨購買'),'checkbox','f')}).join('')}</div></fieldset><fieldset><legend>行銷</legend><div class="op">${Object.keys(MK).map(k=>box(k,MK[k][0],fee(MK[k][1],MK[k][2],'每月 '),'checkbox','m')).join('')}</div></fieldset>`;
  if(id&&$(id))$(id).focus({preventScroll:true});total()}
function total(){const r=calc(),none=!r.l.length;$('s1').textContent=n(r.a);$('l2').textContent=r.N>1?'預繳'+r.name:'每月付';$('s2').textContent=n(r.per);$('s3').textContent=n(r.y);$('s4').textContent=none?'先勾一個想要的項目。':r.note.join('')||'每月費用以 12 個月計算。';$('ask').disabled=$('cp').disabled=none}
$('cf').addEventListener('submit',e=>e.preventDefault());
$('cf').addEventListener('change',e=>{const t=e.target;if(t.name==='term'){term=+t.value;total();return}if(t.type==='radio')shop=t.value;else{if(t.checked){SAME.filter(g=>g.includes(t.value)).forEach(g=>g.forEach(k=>on.delete(k)));on.add(t.value)}else on.delete(t.value)}paint()});
const msg=()=>{const r=calc();return`你好，我想問合作服務。\n項目：${r.l.join('、')}\n試算：一次 ${n(r.a)}，${r.N>1?'預繳'+r.name:'每月'} ${n(r.per)}，第一年 ${n(r.y)}（未稅）\n我的店是：`};
const copy=async()=>{const t=msg();try{await navigator.clipboard.writeText(t);return true}catch(e){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.append(x);x.select();let ok=false;try{ok=document.execCommand('copy')}catch(z){}x.remove();return ok}};
$('cp').addEventListener('click',async()=>{$('s4').textContent=await copy()?'已複製，貼給我們就可以。':'沒有複製成功，請截圖傳給我們。'});
$('ask').addEventListener('click',()=>{copy().then(ok=>$('s4').textContent=ok?'已複製。加入 LINE 後，在對話框貼上就可以。':'沒有複製成功，請截圖傳給我們。');window.open(LINE,'_blank','noopener')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b)return;const l=b.dataset.set.split(',');shop=l[0];on=new Set(l.slice(1));paint();$('price').scrollIntoView()});
paint();
})();

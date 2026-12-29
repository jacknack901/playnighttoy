/* 頑夜 TOY｜萊姆：店家自己的角色（LOGO 和 LINE 貼圖上的藍色萊姆）v28.14.44
 * LIME.draw(畫布, x, 腳底 y, 高度, {pose, blink, hop})：全部用程式照貼圖重畫，大小怎麼放都清楚。
 * pose：cap 戴帽子、bare 沒戴帽子、box 抱著月亮坐紙箱、gift 拿禮物、devil 惡魔萊姆 */
(function(){
'use strict';
const INK='#0d0d12',MOON='#f7d21a';
const BODY=new Path2D('M-35 0C-46-8-41-34-39-52C-37-84-20-92 1-92C24-92 37-82 39-52C41-34 46-8 35 0C28 4 20 3 14-3C8-8-8-8-14-3C-20 3-28 4-35 0Z'),HAT=new Path2D('M-50 20C-58 8-44 2-34 4C-32-26-14-38 8-38C32-38 42-20 42 6C44 16 36 18 24 17L-30 20Q-44 24-50 20Z');
function draw(g,x,y,h,o={}){const p=o.pose||'cap',dv=p==='devil',k=h/(p==='box'?118:dv?106:104),sq=o.hop||0;g.save();g.translate(x,y);g.scale(k*(1+sq*.05),k*(1-sq*.05));g.lineCap=g.lineJoin='round';
  const box=p==='box';if(box){g.save();g.translate(24,-78);g.rotate(.35);g.fillStyle=MOON;g.beginPath();g.arc(0,0,38,-.9,2.5);g.quadraticCurveTo(16,8,23.6,-29.8);g.fill();g.restore();g.fillStyle='#a87a4a';g.beginPath();g.moveTo(-46,-44);g.lineTo(44,-44);g.lineTo(40,-30);g.lineTo(-42,-30);g.fill();g.translate(-6,-22);g.scale(.92,.8)}
  if(dv){g.fillStyle='#8f1420';for(const s of[-1,1]){g.beginPath();g.moveTo(s*16,-84);g.quadraticCurveTo(s*22,-104,s*38,-106);g.quadraticCurveTo(s*40,-88,s*30,-74);g.fill()}g.strokeStyle='#8f1420';g.lineWidth=5;g.beginPath();g.moveTo(34,-12);g.quadraticCurveTo(58,-8,54,-34);g.stroke();g.beginPath();g.moveTo(46,-32);g.lineTo(55,-46);g.lineTo(62,-31);g.fillStyle='#8f1420';g.fill()}
  const q=g.createLinearGradient(-30,-92,30,0);(dv?['#f04a4a','#a5121f']:o.rare?['#9a6bd8','#35c9b0']:['#4a97dc','#33b4f2']).forEach((c,i)=>q.addColorStop(i,c));g.fillStyle=q;
  /* 手 */if(!box){const up=p==='gift'?-12:0;for(const s of[-1,1]){g.beginPath();g.ellipse(s*41,-34+up,8,13,s*(up?-1.1:-.5),0,7);g.fill()}}
  g.fill(BODY);g.save();g.clip(BODY);g.fillStyle='rgba(255,255,255,.34)';g.beginPath();g.ellipse(-29,-58,4.4,15,.12,0,7);g.fill();g.beginPath();g.arc(-25,-32,4,0,7);g.fill();g.fillStyle=dv?'rgba(60,0,20,.22)':'rgba(16,70,160,.16)';g.beginPath();g.ellipse(6,4,46,16,0,0,7);g.fill();g.restore();
  /* 臉 */g.fillStyle=dv?'rgba(255,190,90,.35)':'rgba(255,140,170,.5)';for(const a of[-13,33]){g.beginPath();g.ellipse(a,-41,6,3.8,0,0,7);g.fill()}
  g.strokeStyle=g.fillStyle=INK;g.lineWidth=3;if(o.blink)for(const a of[-3,23]){g.beginPath();g.moveTo(a-4,-51);g.lineTo(a+4,-51);g.stroke()}else for(const a of[-3,23]){g.beginPath();g.ellipse(a,-51,4.4,3.8,0,0,7);g.fill()}
  if(dv){g.lineWidth=3.4;g.beginPath();g.moveTo(-10,-61);g.lineTo(2,-56);g.moveTo(30,-61);g.lineTo(18,-56);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(2,-42);g.quadraticCurveTo(10,-35,19,-43);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(5,-40);g.lineTo(10,-38.4);g.lineTo(8,-33);g.fill()}
  else{g.beginPath();if(p==='gift')g.arc(10,-44,5,.3,2.84);else{g.moveTo(4,-42);g.lineTo(16,-43)}g.stroke()}
  if(p==='cap'||p==='gift'){g.save();g.translate(-1,-76);g.rotate(-.05);g.scale(.96,.72);g.fillStyle=INK;g.fill(HAT);g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.ellipse(-8,-20,10,4,-.6,0,7);g.fill();g.restore()}
  if(p==='gift'){g.fillStyle='#ffe9b8';g.fillRect(-20,-32,40,30);g.fillStyle='#d8433f';g.fillRect(-4,-32,8,30);g.fillRect(-20,-22,40,6);for(const s of[-1,1]){g.beginPath();g.ellipse(s*7,-36,7,4,s*.5,0,7);g.fill()}}
  if(box){g.restore();g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='#c4935c';g.fillRect(-46,-42,60,42);g.fillStyle='#a87443';g.beginPath();g.moveTo(14,-42);g.lineTo(44,-46);g.lineTo(44,-4);g.lineTo(14,0);g.fill();g.fillStyle='#dcb27c';g.beginPath();g.moveTo(-46,-42);g.lineTo(-60,-32);g.lineTo(-10,-30);g.lineTo(14,-42);g.fill();g.fillStyle='#33a8ec';for(const a of[-34,-8]){g.beginPath();g.ellipse(a,-40,6,8,0,0,7);g.fill()}}
  g.restore()}
/* 村子裡用的小圖：站、壓扁、眨眼 */
const cv=(w,h,k,f)=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;c.k=k;const g=c.getContext('2d');g.scale(k,k);f(g);return c};
const frames=(pose='cap')=>[0,1,2].map(i=>cv(52,48,4,g=>draw(g,26,46,42,{pose,hop:i===1?1:0,blink:i===2})));
/* ---- 跟萊姆聊天 ---- */
const SAY=['嗨。','今天也來逛玩具店嗎？','我在顧店，你慢慢看。','點到為止，今天抽完就休息。','我幫你包起來。','只要心態好，什麼都好。','紙箱很好睡，月亮也很好睡。','收到。什麼事我都收到。'];let last=-1;
function talk(open){const h=new Date().getHours(),hi=h<5?'這麼晚了還沒睡？':h<11?'早安。':h<17?'午安，外面熱不熱？':h<22?'晚安，店還開著。':'快打烊了，還可以看一下。',e=document.createElement('dialog');e.className='av-dlg lime-dlg';e.setAttribute('aria-label','萊姆店長');
  e.innerHTML=`<div><button type="button" class="lime-b" aria-label="摸摸萊姆"><canvas width="360" height="340"></canvas></button><h2>萊姆店長</h2><p role="status">${hi}</p><div class="lime-l"><a class="av-btn go" href="./shop.html">看現貨</a><a class="av-btn" href="./ximen/index.html" data-xm>去西門町玩</a><a class="av-btn" href="./cup.html">陀螺比賽</a><button class="av-btn" type="button" data-l="task">今天的任務</button><a class="av-btn" href="https://store.line.me/stickershop/product/36558418/zh-Hant" target="_blank" rel="noopener">萊姆的 LINE 貼圖</a></div><button class="av-btn" type="button" data-l="x">先走了</button></div>`;
  document.body.append(e);const c=e.querySelector('canvas'),g=c.getContext('2d'),P=['cap','gift','box','bare'];let i=0,hop=0,pats=0;const pic=(b)=>{g.clearRect(0,0,360,340);draw(g,180,328,290,{pose:P[i],blink:b,hop})};pic();
  const t=setInterval(()=>{pic(true);setTimeout(()=>pic(),160)},2600);
  e.addEventListener('close',()=>{clearInterval(t);e.remove()});e.onclick=z=>{const b=z.target.closest('button');if(!b)return void(z.target===e&&e.close());if(b.dataset.l){e.close();if(b.dataset.l==='task')open('task');return}
    i=(i+1)%P.length;let n;do{n=Math.floor(Math.random()*SAY.length)}while(n===last);last=n;pats++;e.querySelector('p').textContent=pats===30?'……好吧，再摸一下。':SAY[n];if(pats===30&&window.PN_EGG){e.close();PN_EGG('lime')}hop=1;pic();setTimeout(()=>{hop=0;pic()},130);if(window.SFX&&SFX.play)try{SFX.play('tap')}catch(x){}};e.showModal()}
{const s=document.createElement('style');s.textContent='.lime-dlg{text-align:center}.lime-b{display:block;margin:0 auto;padding:0;border:0;background:none;cursor:pointer}.lime-b canvas{display:block;width:180px;height:170px}.lime-dlg p{min-height:1.6em;font-size:18px}.lime-l{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 8px}.lime-l .av-btn{display:grid;place-items:center;text-align:center;margin:0;text-decoration:none}.lime-l :last-child:nth-child(odd){grid-column:1/-1}.lime-dlg [data-l=x]{width:100%}';document.head.append(s)}
window.LIME={draw,frames,talk};
})();

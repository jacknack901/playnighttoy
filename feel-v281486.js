/* 頑夜 TOY｜全站手感 v28.14.86
 * 按下去有回彈、加入購物車會飛進購物車、收藏會冒愛心、打勾完成有小亮點。
 * 只用 transform 和 opacity，做完就移除；不連後台，不擋任何按鈕，手機設定「減少動態」就只留顏色變化。 */
(function(){
'use strict';
if(window.PN_FEEL)return;
const D=document,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,can=!!Element.prototype.animate&&!calm;
const st=D.createElement('style');
st.textContent=`@media(prefers-reduced-motion:no-preference){:is(.product-card,.draw-card,.home-card,.cu-card,.shop-tile,.pn-tap){transition:transform .14s cubic-bezier(.3,1.6,.5,1)}.pn-dn{transform:scale(.965)!important}}
.pn-fx{position:fixed;inset:0;z-index:9000;pointer-events:none;overflow:hidden;contain:strict}.pn-fx>*{position:absolute;left:0;top:0;will-change:transform,opacity}.pn-fx i{font-style:normal;font-size:20px;line-height:1}.pn-fx b{display:block;width:8px;height:8px;border-radius:50%}.pn-fx img{border-radius:12px;object-fit:cover;box-shadow:0 8px 20px rgba(29,43,79,.35)}`;
D.head.append(st);
let lay=null,n=0;
const box=()=>{if(!lay||!lay.isConnected){lay=D.createElement('div');lay.className='pn-fx';lay.setAttribute('aria-hidden','true');(D.querySelector('dialog[open]')||D.body).append(lay)}return lay};
function run(e,k,o){n++;box().append(e);const a=e.animate(k,o),end=()=>{e.remove();n--;if(!n&&lay){lay.remove();lay=null}};a.onfinish=end;a.oncancel=end}
const buzz=v=>{try{navigator.vibrate&&navigator.vibrate(v)}catch(e){}};
function burst(x,y,m,far){if(!can||n>50||D.hidden)return;const c=['#ffd04a','#ff8a5c','#7fb2ff','#ff7fa6','#7fd8a4'];for(let i=0;i<m;i++){const e=D.createElement('b'),a=Math.PI*2*i/m+Math.random()*.5,r=(far||46)*(.6+Math.random()*.6);e.style.background=c[i%5];run(e,[{transform:`translate(${x-4}px,${y-4}px) scale(1)`,opacity:1},{transform:`translate(${x-4+Math.cos(a)*r}px,${y-4+Math.sin(a)*r+14}px) scale(.2)`,opacity:0}],{duration:480+Math.random()*180,easing:'cubic-bezier(.1,.7,.3,1)'})}}
function rise(t,x,y,m){if(!can||n>50)return;for(let i=0;i<m;i++){const e=D.createElement('i'),dx=(Math.random()-.5)*56;e.textContent=t;run(e,[{transform:`translate(${x-10}px,${y-10}px) scale(.4)`,opacity:0},{transform:`translate(${x-10+dx*.4}px,${y-34}px) scale(1.2)`,opacity:1,offset:.3},{transform:`translate(${x-10+dx}px,${y-84-Math.random()*24}px) scale(.9)`,opacity:0}],{duration:760+Math.random()*260,delay:i*55,easing:'ease-out',fill:'backwards'})}}
const seen=e=>{const r=e.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth?r:null};
/* 購物車圖示：畫面上看得到的那一個 */
const cart=()=>{for(const e of D.querySelectorAll('[data-cart-count],[data-open-cart],a[href*="cart"],.cart-btn')){const q=e.closest('a,button')||e,r=seen(q);if(r)return[q,r]}return null};
const bump=e=>can&&e.animate([{transform:'scale(1)'},{transform:'scale(1.28)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:360,easing:'ease-out'});
function fly(from,src){const c=cart(),a=from.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2;buzz(14);if(!can)return;if(!c)return burst(x,y,8);const [q,r]=c,X=r.left+r.width/2,Y=r.top+r.height/2,w=54,e=D.createElement(src?'img':'b');if(src){e.src=src;e.alt='';e.style.width=e.style.height=w+'px'}else{e.style.width=e.style.height='22px';e.style.background='#ffb81c'}const h=(src?w:22)/2,mx=(x+X)/2,my=Math.min(y,Y)-60;run(e,[{transform:`translate(${x-h}px,${y-h}px) scale(1)`,opacity:1},{transform:`translate(${mx-h}px,${my-h}px) scale(.8)`,opacity:1,offset:.5},{transform:`translate(${X-h}px,${Y-h}px) scale(.18)`,opacity:.7}],{duration:520,easing:'cubic-bezier(.45,.1,.6,1)'});setTimeout(()=>{bump(q);burst(X,Y,7,28)},500)}
window.PN_FEEL={burst,rise,fly,buzz,bump};
/* 遊戲世界畫面自己有特效，不重複 */
const game=t=>t.closest('.wd');
const TAP='.product-card,.draw-card,.home-card,.cu-card,.shop-tile,.jp-btn,.btn,.card-cart-btn,.pn-tap';let dn=null;
const up=()=>{if(dn){dn.classList.remove('pn-dn');dn=null}};
D.addEventListener('pointerdown',e=>{const t=e.target;if(!t.closest||game(t))return;up();const b=t.closest('button,a,.product-card,.draw-card'),c=b&&b.matches(TAP)?b:t.closest(TAP);if(c&&!c.disabled){dn=c;c.classList.add('pn-dn')}},{passive:true,capture:true});
for(const k of['pointerup','pointercancel','scroll','blur'])addEventListener(k,up,{passive:true,capture:true});
D.addEventListener('click',e=>{const t=e.target;if(!t.closest||game(t))return;
  const f=t.closest('[data-fav]');if(f){const r=f.getBoundingClientRect();setTimeout(()=>{const on=f.classList.contains('on')||/♥/.test(f.textContent);if(on){rise('❤️',r.left+r.width/2,r.top+r.height/2,4);buzz(10)}bump(f)},30);return}
  const c=t.closest('[data-cart]');if(c&&!c.disabled&&c.tagName==='BUTTON'){const cnt=()=>+(D.querySelector('[data-cart-count]')||{}).textContent||0,n0=cnt(),i=(c.closest('.product-card,.modal,dialog')||D).querySelector('.product-media img,.modal-media img,img');setTimeout(()=>cnt()>n0&&fly(c,i&&i.naturalWidth&&!i.hidden?i.currentSrc||i.src:''),20)}
},true);
/* 其他頁面說「成功」時，順手慶祝一下 */
addEventListener('wanye:happy',e=>{const d=e.detail||{},x=d.x||innerWidth/2,y=d.y||innerHeight*.4;burst(x,y,18,110);rise(d.t||'🎉',x,y,5);buzz([30,30,60])});
})();

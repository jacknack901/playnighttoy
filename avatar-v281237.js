/* 頑夜 TOY｜我的造型（紙娃娃、寵物、造型商城）v28.12.37
 * 這裡只負責試穿與顯示；擁有、價格、扣點都由後端判斷。 */
(function(){
'use strict';
const $=i=>document.getElementById(i),N=window.PX,esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=v=>Math.round(Number(v||0)).toLocaleString('zh-TW');
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'';
const DEAD=/失效|重新登入|停用|裝置|重新輸入/,MISSING=/不支援的公開 API|is not defined/,KEY='wanye:avatar',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SLOT=[['outfit','服裝'],['hat','帽飾'],['back','背飾'],['hand','手持'],['hair','髮型'],['race','種族'],['color','顏色'],['face','表情']];
const COLOR=[['cloth','衣服主色',N.CLOTHC],['cloth2','衣服配色',N.CLOTHC],['hairC','髮色',N.HAIRC],['eye','眼睛',N.EYEC],['skin','膚色',N.SKIN]];
const PCOLOR=[['c','主色',N.PETC],['c2','配色',N.PETC],['eye','眼睛',N.EYEC]];
const BY={};Object.entries(N.ITEMS).forEach(([slot,l])=>l.forEach(x=>BY[x[0]]={id:x[0],slot,name:x[1],price:x[2],starter:x.length>3||x[2]===0}));
const START={gender:1,race:'race.human',hair:'hair.bob',outfit:'outfit.dress',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:4,skin:0,eye:1,face:0,cloth:0,cloth2:3};
const STYLE=[{hair:'hair.ahoge',outfit:'outfit.tee',hairC:0},{hair:'hair.bob',outfit:'outfit.dress',hairC:4}];
/* 給任務中心畫獎勵圖 */
window.AVATAR_PIC=(id,c)=>{const it=BY[id];if(!it)return;tex(it.slot==='kind'?N.pet(N.petLookDNA({kind:id,acc:'acc.none',c:0,c2:1}),2):it.slot==='acc'?N.pet(N.petLookDNA({...((activePet()||{}).look||{c:0,c2:1}),kind:(activePet()||{}).kind||'pet.cat',acc:id}),2):doll({...look,[it.slot]:id}),c)};
const hashTab=()=>({tasks:'task',look:'look',pet:'pet'}[location.hash.slice(1)]||'task'),HASH={task:'tasks',look:'look',pet:'pet'};
let data=null,picked=false,shop=null,expired='',look={...START},saved='',slot='outfit',tab=hashTab(),busy='',ready=false,seq=0,buying=null,noServer=false;
const authed=()=>!!token()&&expired!==token(),member=()=>authed()&&data&&data.member;
const own=id=>{const i=BY[id];return !!i&&(i.slot!=='kind'&&i.starter||!!(member()&&data.owned.includes(id)))};
const priceOf=id=>shop?shop.find(x=>x.id===id):null;
const tex=(s,c)=>{c=c||document.createElement('canvas');c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
const doll=(l,f)=>N.doll(N.lookDNA(l),f),petS=(p,stage,f)=>N.pet(N.petLookDNA({...p.look,kind:p.kind}),stage,f);
const activePet=()=>member()?data.pets.find(p=>p.id===data.petId)||null:null;

/* ---- 場景 ---- */
const VW=214,VH=92,GY=64,bg=document.createElement('canvas');bg.width=VW;bg.height=VH;
{const g=bg.getContext('2d'),r=N.rng(9),f=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 f('#8fd6f2',0,0,VW,VH);f('#aee3f6',0,30,VW,40);f('#cbeefa',0,44,VW,26);
 const cl=N.ramp(205,60,97),cloud=k=>{const s=N.Sprite(44,20);[[11,13,8,5],[21,9,9,8],[32,13,8,5],[21,15,17,4]].forEach(o=>s.part(N.oval(o[0],o[1],o[2]*k,o[3]*k),cl,{line:0,hi:0,sh:1}));return tex(s)};
 for(const[x,y,k]of[[12,6,1],[84,1,.7],[150,9,1],[190,0,.7]])g.drawImage(cloud(k),x,y);
 for(let x=0;x<VW;x++)f('#94d8bd',x,Math.round(GY-14-Math.sin(x/17)*5-Math.sin(x/6+1)*1.6),1,40);
 for(let x=0;x<VW;x++)f('#74c596',x,Math.round(GY-6-Math.sin(x/11+2)*3),1,30);
 const lf=N.ramp(136,46,56),bk=N.ramp(24,40,46),tree=n=>{const s=N.Sprite(40,52);s.part([[17,34],[22,34],[23,49],[16,49]],bk,{sh:1});s.part(N.spline([[20,3],[30,8],[35,19],[33,30],[26,36],[13,36],[6,30],[4,19],[9,8]]),lf,{sh:3,hi:2});if(n)[[13,14],[26,20],[16,27],[24,10]].forEach(p=>s.stamp(p[0],p[1],['rr','rr'],{r:[N.ramp(354,74,62),3]}));return tex(s)};
 for(const[x,n]of[[-6,1],[24,0],[158,0],[182,1]])g.drawImage(tree(n),x,GY-47);
 f('#90d67e',0,GY,VW,VH-GY);for(let i=0;i<150;i++)f(['#7fc96e','#a4e191'][i%2],Math.floor(r()*VW),GY+1+Math.floor(r()*26),2,1);
 for(let x=0;x<VW;x++){const m=Math.round(Math.sin(x/13)*1.4);f('#f0dca6',x,74+m,1,12);f('#dcc284',x,74+m,1,1);f('#cfb074',x,86+m,1,1)}
 for(let i=0;i<34;i++)f(['#e3cb90','#f9ecc4'][i%2],Math.floor(r()*VW),77+Math.floor(r()*8),2,1);
 for(let i=0;i<16;i++){const x=Math.floor(r()*VW),y=i%2?GY+3+Math.floor(r()*4):89,c=['#fff','#ffd768','#ff9fbd'][i%3];f(c,x-1,y,3,1);f(c,x,y-1,1,3);f('#e8963e',x,y,1,1)}}
let fr=[],pf=[],ps=2,t=0;
function build(){
  const p=activePet(),egg=member()&&data.egg;
  fr=[0,1,2].map(i=>tex(doll(look,i)));
  if(p){ps=p.adult?2:1;pf=[0,1,2].map(i=>tex(petS(p,ps,i)))}
  else if(egg&&egg.now){ps=1;pf=[0,1,2].map(i=>tex(petS(egg.now,1,i)))}
  else{ps=0;const e=tex(N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0,mark:1}),0,0));pf=[e,e,e]}
  draw(0,0);
}
function draw(a,b){
  const g=$('avScene').getContext('2d');g.drawImage(bg,0,0);
  const sh=(x,y,w)=>{g.fillStyle='rgba(70,50,30,.25)';for(let i=-2;i<=2;i++){const h=Math.round(w*Math.sqrt(1-i*i/7));g.fillRect(x-h,y+i,h*2,1)}};
  sh(82,82,11);sh(130,82,ps===2?14:ps===1?12:9);g.drawImage(fr[a],52,22);g.drawImage(pf[b],104,38);
}

/* ---- 畫面 ---- */
const tryList=()=>['race','hair','outfit','hat','back','hand'].map(s=>look[s]).filter(id=>!own(id));
const tag=id=>{const p=priceOf(id);return own(id)?'已擁有':!shop?(noServer?'準備中':'…'):!p?'未販售':p.left===0?'已兌完':num(p.price)+' 點'};
const cards=(l,on)=>l.map(x=>`<button type="button" class="av-card${on(x)?' on':''}" data-item="${x.id}" aria-pressed="${!!on(x)}"><canvas data-c="${x.id}" aria-hidden="true"></canvas><b>${esc(x.name)}</b><small class="${own(x.id)?'own':''}">${on(x)&&own(x.id)?'使用中':tag(x.id)}${priceOf(x.id)&&!own(x.id)&&priceOf(x.id).left>0?`，剩 ${priceOf(x.id).left}`:''}</small></button>`).join('');
const visible=s=>N.ITEMS[s].map(x=>BY[x[0]]).filter(x=>own(x.id)||!shop||priceOf(x.id)).sort((a,b)=>own(b.id)-own(a.id));
const swatch=(list,k,v,g)=>`<div class="av-sw" role="group" aria-label="${g}">${list.map((c,i)=>`<button type="button" data-${k.startsWith('p:')?'pc':'color'}="${k.replace('p:','')}" data-v="${i}" aria-pressed="${i===v}" aria-label="${esc(c[0])}" title="${esc(c[0])}" style="background:hsl(${c[1]} ${c[2]}% ${c[3]}%)"></button>`).join('')}</div>`;
function paint(){
  const m=member();
  $('avPoints').textContent=m?num(data.points)+' 點':'—';$('avPoints').parentNode.hidden=!m;
  const inn=authed();$('avLogin').hidden=inn;$('avMain').hidden=!inn;$('avLoginText').textContent=expired?'登入已過期，請重新登入。':'任務、換裝和寵物都要先登入會員。';$('avLoginLink').href='./member.html?next='+HASH[tab];
  $('avSoon').hidden=!noServer;
  const ask=!picked&&!(m&&data.created);$('avGenderAsk').hidden=!ask;$('avGender').querySelectorAll('[data-gender]').forEach(b=>b.setAttribute('aria-pressed',!ask&&+b.dataset.gender===look.gender));
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));$('avTasks').hidden=tab!=='task';$('avLook').hidden=tab!=='look';$('avPet').hidden=tab!=='pet';$('avRandom').hidden=tab!=='look';
  if(inn&&tab==='look')paintLook();else if(inn&&tab==='pet')paintPet();
  build();bar();
}
function paintLook(){
  $('avSlots').innerHTML=SLOT.map(([k,n])=>`<button type="button" data-slot="${k}" aria-pressed="${k===slot}">${n}</button>`).join('');
  const box=$('avGrid');
  if(slot==='color'){box.className='av-colors';box.innerHTML=COLOR.map(([k,n,l])=>`<div><h3>${n}</h3>${swatch(l,k,look[k],n)}</div>`).join('');return}
  box.className='av-grid';
  if(slot==='face'){box.innerHTML=N.FACE.map((n,i)=>`<button type="button" class="av-card${look.face===i?' on':''}" data-color="face" data-v="${i}" aria-pressed="${look.face===i}"><canvas data-f="${i}" aria-hidden="true"></canvas><b>${n}</b></button>`).join('');box.querySelectorAll('[data-f]').forEach(c=>tex(doll({...look,face:+c.dataset.f}),c));return}
  box.innerHTML=cards(visible(slot),x=>look[slot]===x.id);
  box.querySelectorAll('[data-c]').forEach(c=>tex(doll({...look,[slot]:c.dataset.c}),c));
}
function paintPet(){
  const m=member(),egg=m&&data.egg,box=$('avMine');let h='';
  if(egg)h+=`<div class="av-egg"><canvas id="avEgg" aria-hidden="true"></canvas><div><h3>${egg.now?'孵出來了：'+esc(BY[egg.now.kind].name):'你有一顆免費寵物蛋'}</h3>${egg.now?`<p>${N.PETC[egg.now.look.c][0]}色，${N.MARK[egg.now.look.mark]}，稀有度：${N.RARE[egg.now.look.rare]}。還能重抽 ${egg.left} 次，重抽後這隻就不見了。</p><label for="avEggName">幫牠取名（最多 8 個字）</label><input id="avEggName" maxlength="8" autocomplete="off" placeholder="${esc(BY[egg.now.kind].name)}"><div class="av-row"><button class="av-btn go" type="button" data-hatch="keep"${busy?' disabled':''}>留下牠</button><button class="av-btn" type="button" data-hatch="roll"${busy||!egg.left?' disabled':''}>重抽</button></div>`:`<p>孵化後可以免費重抽 ${egg.left} 次，選一隻留下。</p><button class="av-btn go" type="button" data-hatch="roll"${busy?' disabled':''}>${busy?'孵化中…':'孵化'}</button>`}</div></div>`;
  if(m&&data.pets.length)h+=`<h2>我的寵物</h2><div class="av-pets">${data.pets.map(p=>`<article class="${p.id===data.petId?'on':''}"><canvas data-p="${esc(p.id)}" aria-hidden="true"></canvas><div><h3>${esc(p.name)}</h3><p>${esc(BY[p.kind]?.name||'寵物')}${p.look.rare?'，'+N.RARE[p.look.rare]:''}</p><p>${p.adult?'已經長大了':`幼年，再餵 ${p.need-p.growth} 天長大`}</p><div class="av-row"><button class="av-btn" type="button" data-pet="feed" data-id="${esc(p.id)}"${busy||p.fedToday?' disabled':''}>${p.fedToday?'今天餵過了':'餵食'}</button>${p.id===data.petId?'<span class="av-now">跟著你</span>':`<button class="av-btn" type="button" data-pet="use" data-id="${esc(p.id)}"${busy?' disabled':''}>帶牠出門</button>`}<button class="av-btn" type="button" data-pet="rename" data-id="${esc(p.id)}"${busy?' disabled':''}>改名</button></div><label>配件<select data-dress="${esc(p.id)}"${busy?' disabled':''}>${N.ITEMS.acc.map(x=>BY[x[0]]).filter(x=>own(x.id)).map(x=>`<option value="${x.id}"${p.look.acc===x.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div></article>`).join('')}</div>`;
  if(!m)h+=`<div class="av-egg"><canvas id="avEgg" aria-hidden="true"></canvas><div><h3>每位會員都送一顆寵物蛋</h3><p>登入後就能孵化，還能免費重抽 3 次。</p></div></div>`;
  box.innerHTML=h;
  const e=$('avEgg');if(e)tex(egg&&egg.now?petS(egg.now,1,0):N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0,mark:1}),0,0),e);
  box.querySelectorAll('[data-p]').forEach(c=>{const p=data.pets.find(x=>x.id===c.dataset.p);tex(petS(p,p.adult?2:1,0),c)});
  const list=s=>N.ITEMS[s].map(x=>BY[x[0]]).filter(x=>!/none$/.test(x.id)&&(own(x.id)||!shop||priceOf(x.id))&&!(s==='acc'&&x.starter));
  $('avPetShop').innerHTML=cards(list('kind'),()=>false);$('avAccShop').innerHTML=cards(list('acc'),()=>false);
  $('avPetShop').querySelectorAll('[data-c]').forEach((c,i)=>tex(N.pet(N.petLookDNA({kind:c.dataset.c,acc:'acc.none',c:[4,9,2,10,6,3,5,1,0][i%9],c2:[0,7,5,4][i%4],mark:i%3===1?1:0,eye:i%5}),2),c));
  const cur=activePet()||{kind:'pet.cat',look:{c:0,c2:1,mark:0,eye:0}};$('avAccShop').querySelectorAll('[data-c]').forEach(c=>tex(N.pet(N.petLookDNA({...cur.look,kind:cur.kind,acc:c.dataset.c}),2),c));
}
function bar(){
  const box=$('avBar');if(!authed()){box.hidden=true;return}
  const tr=tab==='look'?tryList():[],dirty=JSON.stringify(look)!==saved;let h='';
  if(tr.length){const it=BY[tr[0]],p=priceOf(it.id);h=`<p><b>試穿中：${tr.map(x=>esc(BY[x].name)).join('、')}</b><span>${noServer?'商城還在準備中':!p?'這件目前沒有販售':p.left===0?'這件已經兌完':'兌換後才能儲存'}</span></p><div class="av-row"><button class="av-btn" type="button" data-undo>脫掉</button>${p&&p.left!==0?`<button class="av-btn go" type="button" data-buy="${it.id}"${busy?' disabled':''}>${num(p.price)} 點兌換${tr.length>1?esc(it.name):''}</button>`:''}</div>`}
  else if(tab==='look'&&ready&&(dirty||member()&&!data.created))h=`<p><b>造型還沒儲存</b></p><div class="av-row">${saved&&dirty?'<button class="av-btn" type="button" data-undo>還原</button>':''}<button class="av-btn go" type="button" data-save${busy?' disabled':''}>${busy==='save'?'儲存中…':'儲存造型'}</button></div>`;
  box.innerHTML=h;box.hidden=!h;
}
let toastT,lastErr='';const say=(s,bad)=>{if(bad)lastErr=s;const e=$('avToast');e.textContent=s;e.className='av-toast'+(bad?' bad':'');e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,bad?6000:3200)};

/* ---- 連線 ---- */
function take(d,keep){data=d;if(d.shop)shop=d.shop;if(d.member){const s=JSON.stringify(orderLook(d.look));if(!keep||!saved)look=JSON.parse(d.created?s:JSON.stringify(orderLook(tryList().length?d.look:look)));saved=s}ready=true;try{localStorage.setItem(KEY,JSON.stringify({token:token(),data:d}))}catch(e){}}
const orderLook=l=>Object.keys(START).reduce((o,k)=>(o[k]=l[k]??START[k],o),{});
async function refresh(){
  const mine=++seq;let d=null;const tk=token();
  try{
    if(authed())try{d=await WANYE_RPC.write('getMyAvatarV281237',[tk,device()],45000)}catch(e){if(!DEAD.test(e.message||''))throw e;expired=tk;data=null}
    if(!d)d=await WANYE_RPC.read('getAvatarShopV281237',[],30000);
    if(mine!==seq)return;take(d,JSON.stringify(look)!==saved&&!!saved);
  }catch(e){if(mine!==seq)return;if(MISSING.test(e.message||''))noServer=true;else say(e.message||'讀取失敗，請重新整理。',1)}
  paint();
}
async function send(id,name,args,done){
  if(busy)return false;
  if(noServer){say('造型商城還在準備中。',1);return false}
  if(!authed()){location.href='./member.html?next='+HASH[tab];return false}
  busy=id;++seq;paint();let ok=false;
  try{const d=await WANYE_RPC.write(name,[token(),device(),...args],60000);take(d,id!=='save');ok=true;if(done)say(done)}
  catch(e){if(DEAD.test(e.message||'')){expired=token();data=null}say(e.message||'沒有成功，請再試一次。',1)}
  busy='';paint();if(ok)window.dispatchEvent(new CustomEvent('wanye:avatar-changed'));return ok;
}
const need=()=>{if(noServer){say('造型商城還在準備中。',1);return true}if(!member()){say(authed()?'資料還在讀取，請稍等。':'請先登入會員。',1);return true}return false};

/* ---- 兌換視窗 ---- */
function openBuy(id){
  if(need())return;const p=priceOf(id),it=BY[id];if(!p||p.left===0)return say('這件目前不能兌換。',1);
  buying={id,price:p.price,requestId:'AV-'+Date.now()+'-'+Math.random().toString(36).slice(2),pet:it.slot==='kind'?{c:4,c2:0,mark:0,eye:1,acc:'acc.none'}:null,name:''};
  paintBuy();$('avDlg').showModal();
}
function paintBuy(){
  const b=buying,it=BY[b.id],left=data.points-b.price,d=$('avDlgBody'),old=$('avPetName')?.value||b.name;b.name=old;
  d.innerHTML=`<h2>兌換「${esc(it.name)}」</h2><canvas id="avDlgPic" aria-hidden="true"></canvas>${b.pet?PCOLOR.map(([k,n,l])=>`<h3>${n}</h3>${swatch(l,'p:'+k,b.pet[k],n)}`).join('')+`<h3>花紋</h3><div class="av-row">${N.MARK.map((n,i)=>`<button type="button" class="av-btn" data-pc="mark" data-v="${i}" aria-pressed="${b.pet.mark===i}">${n}</button>`).join('')}</div><label for="avPetName">名字（最多 8 個字）</label><input id="avPetName" maxlength="8" autocomplete="off" value="${esc(old)}" placeholder="${esc(it.name)}">`:''}<p class="av-sum">${left>=0?`需要 <b>${num(b.price)} 點</b>，兌換後剩 ${num(left)} 點。`:`需要 <b>${num(b.price)} 點</b>，你還差 ${num(-left)} 點。`}</p><p>兌換後不能退換。</p>${b.err?`<p class="av-err" role="alert">${esc(b.err)}</p>`:''}<div class="av-row"><button class="av-btn" type="button" data-close>取消</button><button class="av-btn go" type="button" data-ok${busy||left<0?' disabled':''}>${busy?'兌換中…':'確認兌換'}</button></div>`;
  tex(b.pet?N.pet(N.petLookDNA({...b.pet,kind:b.id}),2):it.slot==='acc'?N.pet(N.petLookDNA({...((activePet()||{}).look||{c:0,c2:1}),kind:(activePet()||{}).kind||'pet.cat',acc:b.id}),2):doll({...look,[it.slot]:b.id}),$('avDlgPic'));
}
async function confirmBuy(){
  const b=buying,it=BY[b.id];if(b.pet)b.name=$('avPetName').value.trim();
  const btn=$('avDlgBody').querySelector('[data-ok]');btn.disabled=true;btn.textContent='兌換中…';
  const ok=await send('buy','buyAvatarItemV281237',[{itemId:b.id,price:b.price,requestId:b.requestId,pet:b.pet?{...b.pet,name:b.name}:undefined}],'兌換成功：'+it.name);
  if(!ok){if(!authed())$('avDlg').close();else{b.err=lastErr;paintBuy();refresh().then(()=>{if($('avDlg').open&&buying){const q=priceOf(buying.id);if(q){buying.price=q.price;paintBuy()}}})}return}
  $('avDlg').close();buying=null;
  // 買到的已經穿在身上，而且沒有其他沒買的，就順手存起來
  if(['race','hair','outfit','hat','back','hand'].includes(it.slot)){look={...look,[it.slot]:it.id};paint();if(!tryList().length)send('save','saveMyAvatarV281237',[look],'兌換成功，已經穿上：'+it.name)}
}

/* ---- 操作 ---- */
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(b=q('[data-tab]')){tab=b.dataset.tab;history.replaceState(null,'','#'+HASH[tab]);paint();return}
  if(b=q('[data-gender]')){const g=+b.dataset.gender,first=!picked&&!(member()&&data.created),o=STYLE[1-g],w=STYLE[g];if(g===look.gender&&!first)return;
    // 還穿著另一邊的預設造型才一起換；自己搭好的衣服和髮型不動
    const n={...look,gender:g};['hair','outfit','hairC'].forEach(k=>{if(look[k]===o[k])n[k]=w[k]});look=orderLook(n);picked=true;paint();return}
  if(b=q('[data-slot]')){slot=b.dataset.slot;paint();$('avSlots').querySelector('[aria-pressed=true]').focus();return}
  if(b=q('[data-pc]')){buying.pet[b.dataset.pc]=+b.dataset.v;const k=b.dataset.pc,v=b.dataset.v;paintBuy();$('avDlgBody').querySelector(`[data-pc="${k}"][data-v="${v}"]`)?.focus();return}
  if(b=q('[data-color]')){const k=b.dataset.color,v=b.dataset.v;look={...look,[k]:+v};paint();$('avGrid').querySelector(`[data-color="${k}"][data-v="${v}"]`)?.focus();return}
  if(b=q('[data-item]')){const it=BY[b.dataset.item];if(it.slot==='kind'||it.slot==='acc'){if(own(it.id))return say(it.slot==='acc'?'已經有了，可以在「我的寵物」換上。':'你已經有這種寵物了。');return openBuy(it.id)}look={...look,[it.slot]:it.id};paint();$('avGrid').querySelector(`[data-item="${it.id}"]`)?.focus();return}
  if(q('#avRandom')){const r=n=>Math.floor(Math.random()*n),n={};['race','hair','outfit','hat','back','hand'].forEach(s=>{const l=N.ITEMS[s].filter(x=>own(x[0]));n[s]=l[r(l.length)][0]});look=orderLook({...n,hairC:r(10),skin:r(10)<8?r(2):r(4),eye:r(5),face:r(4),cloth:r(10),cloth2:r(10)});paint();return}
  if(q('[data-undo]')){if(tryList().length){const s=saved?JSON.parse(saved):START;look={...look};['race','hair','outfit','hat','back','hand'].forEach(k=>{if(!own(look[k]))look[k]=own(s[k])?s[k]:START[k]})}else look=JSON.parse(saved);paint();return}
  if(q('[data-save]')){if(!authed()){location.href='./member.html?next=look';return}send('save','saveMyAvatarV281237',[look],'造型已儲存。');return}
  if(b=q('[data-buy]'))return openBuy(b.dataset.buy);
  if(b=q('[data-hatch]')){send('hatch','hatchPetV281237',[b.dataset.hatch,$('avEggName')?.value.trim()||''],b.dataset.hatch==='keep'?'牠以後就跟著你了。':'');return}
  if(b=q('[data-pet]')){const a=b.dataset.pet;if(a==='rename'){const p=data.pets.find(x=>x.id===b.dataset.id);$('avNameId').value=p.id;$('avNewName').value=p.name;$('avNameDlg').showModal();return}send(a,'petActionV281237',[{petId:b.dataset.id,action:a}],a==='feed'?'吃飽了，明天再來。':'');return}
  if(q('[data-close]')||e.target.tagName==='DIALOG'){e.target.closest('dialog').close();return}
  if(q('[data-ok]'))confirmBuy();
});
document.addEventListener('change',e=>{const s=e.target.closest('[data-dress]');if(s)send('dress','petActionV281237',[{petId:s.dataset.dress,action:'dress',acc:s.value}],'換好了。')});
$('avNameForm').addEventListener('submit',e=>{e.preventDefault();const n=$('avNewName').value.trim();if(!n)return;$('avNameDlg').close();send('rename','petActionV281237',[{petId:$('avNameId').value,action:'rename',name:n}],'名字改好了。')});
$('avDlg').addEventListener('close',()=>{if(!busy)buying=null});

window.addEventListener('hashchange',()=>{tab=hashTab();paint()});
window.addEventListener('wanye:tasks-changed',()=>{if(!busy)refresh()});
window.addEventListener('wanye:expired',()=>{expired=token();data=null;paint()});
try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.token===token()&&c.data&&c.data.look)take(c.data)}catch(e){}
paint();refresh();
if(!still)setInterval(()=>{if(document.hidden)return;t++;draw(t%11===0?2:t%2,(t+4)%13===0?2:t%2)},520);
})();

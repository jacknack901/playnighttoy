'use strict';
// 多國語言：原文是鑰匙，lang/xx.js 是各語言的譯文。用到哪個語言才載入哪個檔
const I18N={};let LNG='zh';
const LANGS={zh:['繁體中文','zh-Hant'],en:['English','en'],ja:['日本語','ja'],ko:['한국어','ko'],th:['ไทย','th'],id:['Bahasa Indonesia','id'],vi:['Tiếng Việt','vi']};
const LFONT={en:'Mali',id:'Mali',vi:'Mali',th:'Mali',ja:'Klee One',ko:'Gowun Batang'},LWG={'Klee One':'400;600'};
const FONT=()=>LFONT[LNG]?`"${LFONT[LNG]}",`:'',LOC=()=>LNG==='zh'?'zh-TW':LNG;
const GLOBE='<svg class="glb" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.6 4 5.6 4 9s-1 6.4-4 9c-3-2.6-4-5.6-4-9s1-6.4 4-9z"/></svg>';
const PUN={'「':'“','」':'”','・':' · ','、':', ','，':', ','？':'?','！':'!','。':'. '};
// 文字裡的 \x01 代表一個變數；先切開標籤，再逐段查譯文
const T_=(s,...a)=>{const S=typeof s==='string'?[s]:s;if(LNG==='zh')return S.map((x,i)=>x+(i<a.length?a[i]:'')).join('');
 const D=I18N[LNG].ui;let n=0;const tr=x=>{let k=0;const key=x.replace(/\x01/g,()=>`{${k++}}`),b=n;n+=k;const v=D[key];if(v!==undefined)return v.replace(/\{(\d)\}/g,(_,i)=>a[b+ +i]??'');k=0;return(LNG==='ja'?x:x.replace(/[「」・、，？！。]/g,c=>PUN[c])).replace(/\x01/g,()=>a[b+k++]??'')};
 return S.join('\x01').split(/(<[^>]*>)/).map((p,i,A)=>p[0]!=='<'?(LNG!=='ja'&&A[i-1]==='</span>'?' ':'')+tr(p):p.split(/(aria-label="[^"]*")/).map(q=>q.startsWith('aria-label')?'aria-label="'+tr(q.slice(12,-1)).replace(/"/g,'&quot;')+'"':q.replace(/\x01/g,()=>a[n++]??'')).join('')).join('')};
const gradeN=g=>LNG==='zh'?g:I18N[LNG].grades[Object.keys(GRADES).indexOf(g)];
// 內容資料：保留一份原文，換語言時就地替換，其他程式不必改
const ZH=JSON.parse(JSON.stringify({TOPICS,INC:INC_ALL(),DEITIES,LOTS,LOT_TOPIC,LOT_ADVICE,TAROT,BLESS,BLESS_TOPIC,BIRDS,CATS})),TPK=['career','wealth','study','wisdom','love','health','future','today'];
function applyData(){const L=LNG==='zh'?null:I18N[LNG],GR=Object.keys(GRADES),set=(a,z,keys,src)=>a.forEach((o,i)=>keys.forEach((k,j)=>o[k]=src?src[i][j]:z[i][k]));
 TOPICS.forEach((t,i)=>t[1]=L?L.topics[TPK.indexOf(t[0])]:ZH.TOPICS[i][1]);
 set(INC_ALL(),ZH.INC,['name','note'],L&&L.incense);set(DEITIES,ZH.DEITIES,['name','bless','ent','hi'],L&&L.deities);set(BIRDS,ZH.BIRDS,['name','line','take','feather','power'],L&&L.birds);set(CATS,ZH.CATS,['name','line'],L&&L.cats);
 LOTS.forEach((l,i)=>{l[1]=L?L.lots[i][0]:ZH.LOTS[i][1];l[3]=L?L.lots[i][1]:ZH.LOTS[i][3]});
 GR.forEach((g,i)=>{TPK.forEach((k,j)=>LOT_TOPIC[g][k]=L?L.lottopic[i][j]:ZH.LOT_TOPIC[g][k]);LOT_ADVICE[g].splice(0,99,...(L?L.advice[i]:ZH.LOT_ADVICE[g]))});
 BLESS.forEach((b,i)=>{const z=ZH.BLESS[i],q=L&&L.bless[i];b.splice(0,99,...(q?[q[0],LNG==='en'?z[0]:z[1],...q.slice(1,9)]:z));['study','wisdom','wealth'].forEach((k,j)=>BLESS_TOPIC[i][k]=q?q[9+j]:ZH.BLESS_TOPIC[i][k])});
 TAROT.forEach((t,i)=>{const z=ZH.TAROT[i];t[0]=L?z[1]:z[0];t[1]=L?z[0]:z[1]})}
function applyPage(){const g=i=>document.getElementById(i),t=(e,k)=>{if(e)e.textContent=T_(k)},al=(e,k)=>e.setAttribute('aria-label',T_(k)),H=document.documentElement;
 H.lang=LANGS[LNG][1];document.body.classList.toggle('lx',!['zh','ja'].includes(LNG));document.body.dataset.l=LNG;H.style.setProperty('--f',FONT()+'"LXGW WenKai TC","Kaiti TC","BiauKai","DFKai-SB","Noto Serif TC","PingFang TC",serif');
 t(document.querySelector('#title h1'),LNG==='zh'?'頑夜廟':'菩提樹下問事');t(document.querySelector('#title p'),'點一炷香，轉動法輪，看看今天誰來見你');t(document.querySelector('#meter .row span'),'顯靈值');t(g('ff'),'點畫面可以快轉');
 al(g('bMenu'),'選單');al(g('bCol'),'打開收藏庫');al(g('bSnd'),'關閉聲音');al(g('stage'),'菩提樹下的香爐與法輪');al(g('bar'),'顯靈值');g('bLang').innerHTML=GLOBE+'<span>'+LANGS[LNG][0].replace('Bahasa ','')+'</span>';document.title=LNG==='zh'?'頑夜廟':T_('菩提樹下問事');hud()}
const addTag=(n,o,r,x)=>{const e=document.createElement(n);Object.assign(e,o);e.onload=r;e.onerror=()=>{e.remove();x&&x(new Error('lang'))};document.head.append(e)};
async function setLang(k){if(k!=='zh'&&!I18N[k])await new Promise((r,x)=>addTag('script',{src:'lang/'+k+'.js?v=281436a'},r,x));
 const f=LFONT[k];if(f&&!document.querySelector(`link[data-f="${f}"]`)){await Promise.race([new Promise(r=>{const e=document.createElement('link');e.rel='stylesheet';e.dataset.f=f;e.href=`https://fonts.googleapis.com/css2?family=${f.replace(' ','+')}:wght@${LWG[f]||'400;700'}&display=swap`;e.onload=e.onerror=r;document.head.append(e)}),new Promise(r=>setTimeout(r,1500))])}
 LNG=k;applyData();applyPage()}
// 第一次來：跟著裝置語言；沒有對應的語言就用英文。語言功能上線前就玩過的人維持中文
const guessLang=()=>{let s=null;try{s=JSON.parse(localStorage.getItem('bodhi-lang'))}catch(e){}if(LANGS[s])return s;if(parent!==window)return'zh';/* 在頑夜村裡預設中文，要換語言再按 */try{if(localStorage.getItem('bodhi-box'))return'zh'}catch(e){}for(const l of navigator.languages||[navigator.language||'zh']){const c=l.toLowerCase().split('-')[0],k=c==='in'?'id':c;if(LANGS[k])return k}return'en'},LANG0=guessLang();
let LP=null;const langInit=()=>LP||(LP=(async()=>{const k=LANG0;try{await setLang(k);localStorage.setItem('bodhi-lang',JSON.stringify(k))}catch(e){if(LNG!==k)await setLang('zh')}})());
{const b=document.querySelector('#boot p'),m={en:'Lighting the incense burner',ja:'香炉に火を灯しています',ko:'향로에 불을 켜는 중',th:'กำลังจุดกระถางธูป',id:'Menyalakan tungku dupa',vi:'Đang thắp lư hương'}[LANG0];if(b&&m)b.textContent=m}

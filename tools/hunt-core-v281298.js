/* 由後端 AvatarShop.gs 自動抽出打怪、挖礦、農場、逆轉幣、鑲嵌、每日的純運算，產生 hunt-core-v281298.js。
 * 用法：node tools/hunt-core-v281298.js <AvatarShop.gs> <Code.gs>（需要 acorn、acorn-walk）。後端算式有改就要重新產生。 */
const a=require('acorn'),w=require('acorn-walk'),fs=require('fs'),path=require('path'),D={};
for(const f of process.argv.slice(2,4)){const s=fs.readFileSync(f,'utf8');for(const n of a.parse(s,{ecmaVersion:2022}).body){if(n.type==='FunctionDeclaration')D[n.id.name]={s:s.slice(n.start,n.end),n};else if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.name)D[d.id.name]={s:n.kind+' '+s.slice(d.start,d.end)+';',n:d}}}
const STUB=`
let ENV={c:{},ec:{on:false},used:{n:0},guard:{},off:{}},HOOK={qty:()=>0,name:id=>id};
const PLAIN=()=>{throw new Error('這個動作要連線才能做。')};
function tcDay_V281235_(d){return new Date(d.getTime()+288e5).toISOString().slice(0,10)}
function ecConfig_V281268_(){return ENV.ec}function ecUsed_V281268_(){return ENV.used}function tcGuard_V281236_(){return ENV.guard}
function bgQty_V281241_(ss,m,id){return HOOK.qty(id)}function bgItem_V281241_(ss,id){return{id:id,name:HOOK.name(id),icon:id,status:ENV.off[id]?'停用':'啟用'}}
const fmFolk_V281298_=PLAIN,vnMap_V281268_=PLAIN,vlPub_V281262_=PLAIN,vxHold_V281298_=PLAIN,vxFree_V281298_=()=>{},ecSolid_V281268_=PLAIN,vxSince_V281298_=PLAIN,dpRows_V281249_=()=>[],avPets_V281237_=()=>[],cpRules_V281243_=PLAIN,cpLeft_V281243_=PLAIN,cpMade_V281243_=PLAIN,rwBudget_V281248_=PLAIN,avJson_V281237_=(t,d)=>{try{return JSON.parse(t)}catch(e){return d}},ldHash_V281244_=PLAIN,soDo_V281300_=PLAIN,guBonus_V281300_=()=>0,cgLib_V281400_=()=>{if(!window.CG)throw new Error('卡牌館還沒載入，請再按一次。');return window.CG};
const SpreadsheetApp={flush(){}};
`,stub=new Set([...STUB.matchAll(/(\w+_V\d+_)/g)].map(m=>m[1])),seen=new Map(),q=['hnAct_V281298_','hnView_V281266_','vxRnd_V281298_','VX_NOW_V281298','VX_MOVES_V281298','VX_ALONE_V281298','hnRes_V281266_','vxClock_V281298_','pvStart_V281300_','pvTurn_V281300_','pvBot_V281300_','pvTop_V281405_'];
while(q.length){const k=q.pop();if(seen.has(k)||stub.has(k)||!D[k])continue;seen.set(k,D[k].s);w.full(D[k].n,x=>{if(x.type==='Identifier'&&D[x.name]&&x.name!==k)q.push(x.name)})}
if(seen.has('CONFIG')||[...seen.keys()].some(k=>/SHEET/.test(k)&&!/HN_SHEET/.test(k)))console.warn('注意：抽到了試算表相關的名稱',[...seen.keys()].filter(k=>/SHEET|CONFIG/.test(k)).join());
const order=Object.keys(D).filter(k=>seen.has(k)),fn=order.filter(k=>/^(async )?function/.test(D[k].s)),cs=order.filter(k=>!fn.includes(k));
const out=`/* 頑夜 TOY｜打怪、挖礦、農場、逆轉幣、鑲嵌、每日的運算核心 v28.12.98
 * 由 tools/hunt-core-v281298.js 從後端自動產生，請不要手改。按下按鈕時先在手機算出結果，後端再用同一套算式重算、存檔。 */
(function(){
'use strict';${STUB}
${cs.map(k=>D[k].s).join('\n')}
${fn.map(k=>D[k].s).join('\n')}
window.HN_CORE={
  pv:{start:pvStart_V281300_,turn:pvTurn_V281300_,bot:pvBot_V281300_},
  env(e,hook){ENV=Object.assign({c:{},ec:{on:false},used:{n:0},guard:{},off:{}},e);if(hook)HOOK=hook},
  alone:(a,p)=>VX_ALONE_V281298.test(a)&&!(a==='fm.order'&&p.i!=='week')&&!(a==='quick'&&p.paid!==true),
  view(s,now){VX_NOW_V281298=now||0;try{return hnView_V281266_(s,ENV.c)}finally{VX_NOW_V281298=0}},
  /* 直接改 s；不成立會丟出錯誤，s 不變 */
  act(s,a,p,now){const keep=JSON.stringify(s),res=hnRes_V281266_(a);VX_NOW_V281298=Math.max(now,s.lt||0);try{s.lt=VX_NOW_V281298;const x=hnAct_V281298_(null,'',s,ENV.c,a,Object.assign({clk:VX_NOW_V281298},p),vxRnd_V281298_(s),res,()=>0);return{res:res,extra:x,t:s.lt}}catch(e){const o=JSON.parse(keep);Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,o);throw e}finally{VX_NOW_V281298=0}}
};
})();
`;fs.writeFileSync(path.join(__dirname,'..','hunt-core-v281298.js'),out);console.log(order.length+' 個，'+out.length+' 字');

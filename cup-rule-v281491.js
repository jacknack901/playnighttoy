/* 投票用的賽制說明：手機、電視、控台共用。場數算法和後台 cuPlan／cuCount 一樣 */
(()=>{'use strict';
const pair=k=>k*(k-1)/2;
/* 每種賽制在 n 個人時：幾場、每人最少幾場、最後取幾個人打決賽 */
function count(k,n){
  if(k==='elim'&&n>=3)return {g:n-1+(n>=4?1:0),l:1,cut:n,el:1};
  if(k==='fast'){if(n<=3)return {g:pair(n),l:n-1,cut:0};const r=n<=16?2:3,c=n===4?0:n<=8?2:n<=32?4:8;return {g:Math.floor(n/2)*r+(c===2?1:c),l:r-n%2,cut:c}}
  if(k==='rr'&&n<=12||n<=6){const t=n===2?3:n===3?2:1;return {g:pair(n)*t+(n>=4?1:0),l:(n-1)*t,cut:n>=4?2:0}}
  if(n<=8){const a=Math.ceil(n/2),b=n-a;return {g:pair(a)+pair(b)+4,l:b-1,cut:4}}
  const r=n<=16?4:n<=32?5:6,c=n<=16?4:8;return {g:Math.floor(n/2)*r+c,l:r-n%2,cut:c}
}
const pt=g=>g===1?'一發決勝負':`先拿 ${g} 分贏`;
/* C 是比賽，o 是投票選項。以前的後台沒有 o.g，就看這場比賽的設定 */
function info(C,o){
  const n=Math.max(2,C.vote&&C.vote.n||C.n||2),k=o.k,c=count(k,n),s=o.g||C,deck=s.deck||'g3',gk=s.goalK||4,gp=s.goal||4,el=!!c.el,g3=el&&gk===4&&deck==='g3';
  const per=({1:2,2:3,3:4,4:4.5})[el?gk:gp]||5.5,min=Math.max(5,Math.ceil(c.g*per/(C.tables||1)/5)*5),bye=el&&(n&(n-1))!==0;
  const top=deck==='3on3'||el&&n<=4?'每場都帶 3 顆':el||c.cut>=4?'前面用 1 顆，4 強開始帶 3 顆':c.cut===2?'前面用 1 顆，冠軍戰帶 3 顆':'每場用 1 顆';
  const rows=[
    ['怎麼打',el?'抽籤排對戰表，贏的人往上打，打到剩一個人就是冠軍'+(bye?'。人數排不滿時，有人第一輪輪空，直接晉級':''):o.text],
    ['輸了會怎樣',el?'輸一場就淘汰'+(n>=4?'，只有 4 強輸的兩個人會再打季軍戰':''):c.cut?'前面輸了照樣打，打進決賽後才是輸了就結束':'輸了照樣打，最後看總成績排名'],
    ['怎麼算贏',el||gp===gk||!c.cut?pt(el?gk:gp):`前面${pt(gp)}，決賽${pt(gk)}`],
    ['帶幾顆陀螺',top+(top==='每場用 1 顆'?'':'，3 顆的零件不能重複')],
    ['每人最少打',`${c.l} 場`],
    ['全部打完',`大約 ${min} 分鐘，共 ${c.g} 場`]];
  return {name:el?g3?'G3 賽制':'淘汰賽':o.name,g3,tag:g3?'和官方 G3 店家賽一樣的打法':el?'輸一場就結束':k==='rr'?'每個對手都打得到':k==='fast'?'時間短，輸了也還有下一場':'人多也能打很多場',rows,least:c.l,games:c.g,min,lose:el?'輸一場就淘汰':'輸了還能繼續打'};
}
const RND={tag:'交給系統決定',text:'這項票數最多時，系統會從上面的賽制隨機選一種'};
window.CUPRULE={info,count,RND,score:'極限 3 分、擊飛 2 分、爆裂 2 分、旋轉 1 分'};
})();

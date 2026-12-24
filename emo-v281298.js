/* 頑夜 TOY｜打招呼的表情 v28.12.98：用手機內建的表情符號，村子和魚池共用。編號要和後端 VL_EMO_V281254 一樣。 */
(function(){
'use strict';
const L=[['heart','❤️','愛心'],['love','😍','好喜歡'],['laugh','😂','大笑'],['hi','👋','哈囉'],['good','👍','讚'],['star','⭐','好厲害'],['wow','😲','驚訝'],['cool','😎','帥氣'],['cry','😭','大哭'],['sweat','😅','冒汗'],['angry','😡','生氣'],['ask','❓','疑問'],['sleep','😴','想睡'],['music','🎵','唱歌'],['fire','🔥','熱血'],['money','🤑','發財'],['gift','🎁','送禮'],['cake','🍰','慶祝'],['flower','🌸','送花'],['bye','🌙','晚安']],M={};
L.forEach(x=>M[x[0]]=x[1]);
/* 在畫布上畫對話泡泡；x、y 是泡泡左上角，座標用低解析 */
window.PN_EMO={list:L,draw(g,x,y,id){y=Math.max(2,y);g.save();g.fillStyle='#1d2b4f';const r=(X,Y,W,H,R)=>{g.beginPath();g.moveTo(X+R,Y);g.arcTo(X+W,Y,X+W,Y+H,R);g.arcTo(X+W,Y+H,X,Y+H,R);g.arcTo(X,Y+H,X,Y,R);g.arcTo(X,Y,X+W,Y,R);g.fill()};r(x-1.5,y-1.5,25,24,7);g.beginPath();g.moveTo(x+3,y+20);g.lineTo(x+1,y+28);g.lineTo(x+11,y+21);g.fill();g.fillStyle='#fff';r(x,y,22,21,6);g.beginPath();g.moveTo(x+4,y+19);g.lineTo(x+3,y+25);g.lineTo(x+9.5,y+20);g.fill();g.font='14px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(M[id]||M.heart,x+11,y+11.5);g.restore()}};
const box=document.querySelector('#gSay>div');if(box){box.innerHTML=L.map(x=>`<button type="button" data-say="${x[0]}" aria-label="${x[2]}" title="${x[2]}">${x[1]}</button>`).join('')}
})();

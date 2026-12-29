/* 從 world-quest-v281470.js 產生後台用的三個表，印在畫面上（貼到 AvatarShop.gs）。用法：node tools/world-quest.js */
const {Q,D,I}=require('../world-quest-v281470.js'),J=x=>JSON.stringify(x).replace(/"/g,"'").replace(/'([a-z]+)':/g,'$1: ').replace(/,/g,', '),ids=new Set();
for(const q of[...Q,...D]){if(ids.has(q[0])||!/^(k|b|m|ore|fish|reap|buy|see|go|lv|st|ev|egg)$/.test(q[5])||!(q[7]>0))throw Error('任務寫錯了 '+q[0]);ids.add(q[0])}
const row=(q,i,l)=>'  '+J([q[0],q[5],q[6],q[7],q[8],q[9],q[0][0]==='m'&&i?l[i-1][0]:'']);
console.log('/* 遊戲世界的任務：[編號, 種類, 參數, 數量, 第幾關以後, 獎勵, 前一個任務]。文字在前台 world-quest-v281470.js，由 tools/world-quest.js 產生，不要手改 */\nconst WQ_V281442 = [\n'+Q.map(row).join(',\n')+'\n];\nconst WD_V281442 = [\n'+D.map((q,i)=>row(q,i,D)).join(',\n')+'\n];\n/* 道具屋：[編號, 名稱, 幾分鐘的金幣] */\nconst WI_V281442 = '+J(I.map(x=>[x[0],x[1],x[3]]))+';');

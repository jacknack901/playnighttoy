// 遊戲主程式：存檔、走路、任務
const $ = s => document.querySelector(s), KEY = 'ximen-toy-1';
const fresh = () => ({ v: 1, x: 2230, y: 1484, coins: 60, inv: {}, carry: '', act: {}, done: [], round: 1, track: 'ming', intro: 0, pool: [], box: 0, cut: 0, fam: null, scr: null, my: 0, wins: 0, shifts: 0, snd: 1, clk: 600, sx: 2130, sy: 1500, ride: 0, radio: 1, veh: 1, cans: 2, love: {}, color: '#4a97e6', ch: 13, c2: '', c3: '', capc: '', chp: 0, face: 5, blush: 1, gear: {}, wear: {}, adj: {}, fits: [0, 0, 0], kj: {}, picked: 0 });
let S = fresh(), busy = 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const fmt = n => n.toLocaleString('zh-TW');

// 聲音
let AC; const ac = () => { if (!S.snd) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { } return AC; };
function beep(f, d = .12, t = 'triangle', v = .12, w = 0) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + w; o.type = t; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(a.destination); o.start(s); o.stop(s + d); }
function noise(d = .08, v = .15, f = 2400) { const a = ac(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length); const s = a.createBufferSource(), g = a.createGain(), l = a.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(l).connect(g).connect(a.destination); s.start(); }
const snd = { coin: () => { beep(988, .08); beep(1319, .22, 'triangle', .12, .07); }, ok: () => [523, 659, 784].forEach((f, i) => beep(f, .16, 'triangle', .12, i * .08)), win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => beep(f, .22, 'square', .06, i * .1)), bad: () => { beep(220, .18, 'sawtooth', .06); beep(165, .26, 'sawtooth', .06, .12); }, bell: () => { beep(1568, .5); beep(1245, .7, 'triangle', .12, .22); } };

function toast(t) { const d = document.createElement('div'); d.textContent = t; $('#toast').append(d); while ($('#toast').children.length > 2) $('#toast').firstChild.remove(); setTimeout(() => d.remove(), 2600); }
function earn(n, why) { S.coins += n; snd.coin(); toast(`${why ? why + '　' : ''}+${n} 元`); hud(1); save(); }
function gain(id, n = 1) { S.inv[id] = (S.inv[id] || 0) + n; save(); }

// 視窗
let onClose = null, lastF = null;
function show(html, o = {}) { if ($('#ov').hidden) lastF = document.activeElement; const b = $('#box'); b.className = o.thin ? 'thin' : ''; b.innerHTML = (o.lock ? '' : '<button id="x" data-a="close" aria-label="關閉">✕</button>') + html; $('#ov').hidden = false; b.scrollTop = 0; onClose = o.close || null; busy = 1; stop(); b.focus({ preventScroll: true }); hud(); }
function closeBox() { const f = onClose; onClose = null; $('#ov').hidden = true; $('#box').innerHTML = ''; busy = 0; if (lastF && lastF.isConnected) lastF.focus({ preventScroll: true }); if (f) f(); hud(); }
const talk = (o, name, text, rest = '') => `<div class="talk">${o.img ? `<img src="img/${o.img}.png" alt="">` : portrait(o)}<div><h2>${name}</h2><p class="say">${text}</p></div></div>${rest}`;
const opts = a => `<div class="opts">${a.map(([k, t, s, dis]) => `<button class="opt" data-a="${k}" ${dis ? 'disabled' : ''}><b>${t}</b>${s ? `<br><small>${s}</small>` : ''}</button>`).join('')}</div>`;

// 任務
const BOSS_C = '#3f9fe0', MING = { ch: 9, sc: '#ffd24d', face: 5, blush: 1, acc: 'hat', a: '#ee4f63' }, W1 = { ch: 17, sc: '#e08fd0', face: 0, acc: 'chef' }, W2 = { ch: 18, sc: '#ff9a4d', face: 5, acc: 'hat', a: '#4fb0a6' }, W3 = { ch: 15, sc: '#b58cff', face: 1, acc: 'glass' }, W4 = { ch: 12, sc: '#8ad65f', face: 4, acc: 'band', a: '#ee4f63' }, W5 = { ch: 14, sc: '#ff6f7d', face: 0, acc: 'hat', a: '#ffd569' };
// step: [地點, 提示, 說話的人, 名字, 台詞, 問答?[選項, 正解]]
const Q = {
  rain: ['彩虹地景打卡', '走到成都路口，幫西門町拍張照', 80, [['rain', '到出口旁的彩虹地景拍照', null, '喀嚓！', '你在彩虹地景上比了個 YA，照片超好看。']]],
  tea: ['跑腿買手搖飲', '阿町要「珍珠奶茶，半糖少冰」', 120, [['tea', '到漢中街手搖飲店，點珍珠奶茶半糖少冰', W2, '手搖飲店員', '你好，要喝什麼呢？', [['珍珠奶茶 全糖正常冰', '珍珠奶茶 半糖少冰', '珍珠鮮奶 微糖去冰'], 1]], ['ming', '把飲料拿給阿町', MING, '阿町', '哇，半糖少冰，完全正確！謝謝你！']]],
  noodle: ['外送一碗麵線', '街頭藝人肚子餓了，麵線不要香菜', 130, [['noodle', '到峨眉街麵線攤，點一碗不要香菜的麵線', W1, '麵線阿姨', '帥哥美女，麵線要加什麼？', [['香菜多一點', '蒜泥烏醋都要，不要香菜', '全部都加'], 1]], ['artist', '把麵線送到紅樓前的街頭藝人手上', W4, '街頭藝人', '太感動了，還是熱的！而且沒有香菜！']]],
  fly: ['幫忙發傳單', '發 5 張週末市集傳單給路人', 110, null, 5],
  trash: ['街道小幫手', '撿起路上 6 個飲料空杯', 100, null, 6],
  cat: ['找回橘貓麻糬', '麵線阿姨的貓跑到電影主題公園附近', 140, [['park', '到康定路的電影主題公園找貓', null, '找到了！', '麻糬正在草地上曬太陽。你把牠抱了起來，牠呼嚕呼嚕。'], ['noodle', '把麻糬送回麵線攤', W1, '麵線阿姨', '唉唷我的麻糬！謝謝你，這個給你買糖吃。']]],
  walk: ['逛街踩點', '逛服飾店、萬年大樓、電影街', 160, [['cloth', '到漢中街的潮流服飾店逛逛', W3, '服飾店員', '隨便看喔，這件外套今年很紅。'], ['wan', '到西寧南路的萬年大樓逛逛', null, '萬年大樓', '你在樓上看了一圈模型和球鞋，手有點癢。'], ['movie', '到武昌街的電影街看看海報', W5, '戲院人員', '《星砂忍者隊 劇場版》正在熱映，歡迎來看！']]],
  time: ['幫忙查場次', '問清楚《月球郵差》晚場的時間，再回報阿町', 110, [['movie', '到武昌街電影街問《月球郵差》晚場時間', W5, '戲院人員', '《月球郵差》晚場是 19:40，早場是 11:20。'], ['ming', '回去告訴阿町晚場時間', MING, '阿町', '你問到了嗎？晚場是幾點？', [['11:20', '19:10', '19:40'], 2]]]]
};
const EXTRA = { fly: '把傳單發給路上的行人', trash: '撿起地上的飲料空杯' };
const stepOf = id => Q[id][3] && Q[id][3][S.act[id]];
const target = () => { const t = S.track; if (POI[t]) return POI[t]; if (S.act[t] === undefined) return null; const s = stepOf(t); if (s) return POI[s[0]]; if (t === 'trash') { let b, d = 1e12; cups.forEach(c => { const e = (c[0] - S.x) ** 2 + (c[1] - S.y) ** 2; if (e < d) { d = e; b = c; } }); return b && ['空杯', ...b]; } return null; };
/* 放在頑夜村裡時，告訴村子完成了哪個任務；村子領到獎勵會回一句話 */
const tellPN = q => { try { if (parent !== window) parent.postMessage({ pn: 'ximen', q }, location.origin); } catch (e) { } };
addEventListener('message', e => { if (e.origin === location.origin && e.source === parent && e.data && e.data.pn === 'ximen-say') toast(String(e.data.text).slice(0, 60)); });
function finish(id) { tellPN(id); delete S.act[id]; S.done.push(id); earn(Math.round(Q[id][2] * (1 + perk('tip'))), `完成「${Q[id][0]}」`); snd.ok(); banner('任務完成', `${Q[id][0]}　+${Q[id][2]} 元`); const n = Object.keys(S.act)[0]; S.track = n || (S.coins >= 80 ? 'shop' : 'ming'); if (S.done.length === Object.keys(Q).length) { S.done = []; S.round++; toast('全部任務完成！阿町又準備了新的一輪'); } hud(); save(); }
let cups = [];
function takeQuest(id) { S.act[id] = 0; S.track = id; if (id === 'fly') peds.forEach(p => p.got = 0); if (id === 'trash') { cups = Array.from({ length: 6 }, randSpot); } closeBox(); toast(`接下任務：${Q[id][0]}`); save(); }

let mapSel = '', mapHit = []; // 大地圖：目前選的地點、可以點的名牌
function mapDraw() {
  const c = $('#bigmap').getContext('2d'), k0 = 1350 / (X1 - X0), sel = POI[mapSel], t = sel || target(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(map, 0, 0, 1350, 1201); c.scale(k0, k0); c.translate(-X0, -Y0); mapHit = [];
  if (t) line(c, path(S.x, S.y, t[1], t[2]), 16, 0);
  const fs = Math.max(62, 13 * (X1 - X0) / ($('#bigmap').clientWidth || 900)), bh = fs * 1.300, box = [], first = [mapSel, 'shop', 'ming', 'red', 'wan', 'movie']; // 字會跟著螢幕放大；擠在一起的先畫圓點，點了一樣能選
  for (const k of Object.keys(POI).sort((a, b) => (first.indexOf(b) + 1 ? 1 : 0) - (first.indexOf(a) + 1 ? 1 : 0) || first.indexOf(a) - first.indexOf(b))) {
    const [n, x, y] = POI[k], on = k === mapSel; c.font = `900 ${fs}px ${FN}`; const w = c.measureText(n).width + fs * .45, lx = Math.max(X0 + 4, Math.min(X1 - w - 4, x - w / 2)), ly = Math.max(Y0 + 4, y - bh - 20);
    if (!on && box.some(b => lx < b[0] + b[2] + 10 && b[0] < lx + w + 10 && ly < b[1] + bh + 10 && b[1] < ly + bh + 10)) { const r = fs * .24; mapHit.push([k, x - r, y - r, r * 2, r * 2]); c.fillStyle = '#ee6079'; c.strokeStyle = '#fff'; c.lineWidth = fs * .09; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); continue; }
    box.push([lx, ly, w]); mapHit.push([k, lx, ly, w, bh]); c.fillStyle = on ? '#ee6079' : k === 'shop' ? '#ffd569' : '#fffdf7'; c.strokeStyle = on ? '#fff' : INK; c.lineWidth = on ? 9 : 5; c.beginPath(); c.roundRect(lx, ly, w, bh, 16); c.fill(); c.stroke(); c.fillStyle = on ? '#fff' : INK; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(n, lx + fs * .225, ly + bh * .53);
  }
  c.fillStyle = '#ee6079'; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(S.x, S.y, 24, 0, 7); c.fill(); c.stroke();
  document.querySelectorAll('.pl [data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === mapSel));
  if (!sel) { $('#msel').innerHTML = '<p>點地圖上的名字，或從下面選一個地點，就能帶你去。</p>'; return; }
  const near = Math.hypot(sel[1] - S.x, sel[2] - S.y) < 120, why = near ? '你就在這附近。' : inside() ? '走出店門後才能搭計程車。' : aboard ? '你正在搭車。' : S.coins < 30 ? `搭計程車要 30 元，你有 ${fmt(S.coins)} 元。` : '';
  $('#msel').innerHTML = `<b class="mn">${sel[0]}</b><button class="go" data-a="goto:${mapSel}">自動走過去</button><button class="go alt" data-a="track:${mapSel}">只顯示路線</button><button class="go alt" data-a="cab:${mapSel}" ${why ? 'disabled' : ''}>搭計程車　30 元</button>${why ? `<p class="nt">${why}</p>` : ''}`;
}
const A = { // 按鈕動作
  close: closeBox, snd() { S.snd = S.snd ? 0 : 1; hud(); save(); A.set(); }, act: () => cur && cur[1](),
  take: takeQuest, track(id) { S.track = id; closeBox(); save(); toast(`開始帶路：${POI[id] ? POI[id][0] : Q[id][0]}`); },
  ming() {
    const free = Object.keys(Q).filter(k => S.act[k] === undefined && !S.done.includes(k));
    show(talk(MING, '阿町', S.intro ? '今天想接哪個任務？可以同時接好幾個。' : '歡迎來到西門町！我是阿町。街上很多人需要小幫忙，做完有錢拿，地上掉的零錢也可以撿。存到錢，就去漢口街 88 號的頑夜toy 抽一番賞吧！', opts([...free.map(k => ['take:' + k, `${Q[k][0]}　${Q[k][2]} 元`, Q[k][1]]), ['track:shop', '帶我去頑夜toy', '路線會畫在地上']]))); S.intro = 1; save();
  },
  log() { // 任務
    const a = Object.keys(S.act); show(`<h2>任務</h2>${a.length ? '<p>點一個任務，路線就會畫在地上帶你去。</p>' + opts(a.map(k => ['track:' + k, Q[k][0] + (S.track === k ? '　進行中' : ''), stepOf(k) ? stepOf(k)[1] : `${EXTRA[k]}（${S.act[k]}/${Q[k][4]}）`])) : '<p>目前沒有任務，去西門町牌樓旁找阿町。</p>'}<div class="row"><button class="go" data-a="goto:ming">去找阿町</button><button class="go alt" data-a="goto:shop">去頑夜toy</button></div>`, { thin: 1 });
  },
  radio() { S.radio = S.radio ? 0 : 1; save(); A.set(); },
  set() { // 設定：聲音、操作說明、重新開始
    const sw = (k, n, d, on) => `<button class="sws" role="switch" aria-checked="${!!on}" data-a="${k}"><span><b>${n}</b><small>${d}</small></span><i></i></button>`, y = $('#box').querySelector('.sws') ? $('#box').scrollTop : 0;
    show(`<h2>設定</h2><h3>聲音</h3>${sw('snd', '音效', '按鈕、撿錢幣、開車和抽賞的聲音', S.snd)}${sw('radio', '街頭音樂', S.snd ? '走在街上時播放的背景音樂' : '要先打開音效才聽得到', S.radio)}
<h3>操作說明</h3><div class="keys"><p><b>手機、平板</b><br>左下角圓盤：按箭頭或拖曳移動，推到外圈就跑<br>點一下地面：自動走過去<br>在畫面上拖曳：轉視角<br>右下角按鈕：跳躍、互動、上下車、餵貓、自動前往<br>左上角小地圖：打開地圖和叫車</p><p><b>電腦</b><br>WASD 或方向鍵：移動　Shift：跑步<br>滑鼠拖曳：轉視角<br>空白鍵：跳躍　E：互動　F：上下車　C：餵貓吃罐頭<br>Shift＋轉彎：開車時甩尾集氣，放開就加速<br>R：自動前往目標<br>M：地圖　Tab：任務　B：背包欄位　P：設定</p><p><b>搭車</b><br>站在馬路邊招手，或到公車站等車。也能打開地圖叫計程車直達目的地。</p></div>
<h3>遊戲進度</h3><p class="nt">進度存在這個瀏覽器裡。遊戲裡的錢是虛擬的，角色與作品名稱都是原創。</p><div class="row"><button class="go alt" data-a="reset">重新開始遊戲</button></div>`, { thin: 1 }); $('#box').scrollTop = y;
  },
  reset() { show(`<h2>要重新開始嗎？</h2><p>錢幣、獎品和任務進度都會清空，無法復原。</p><div class="row"><button class="go red" data-a="reset2">清空並重新開始</button><button class="go alt" data-a="close">先不要</button></div>`, { thin: 1 }); },
  reset2() { S = fresh(); cups = []; refreshMe(); closeBox(); save(); hud(); camYaw = -1.57; A.dress(); },
  carry(i) { S.carry = S.carry === i ? '' : i; setCarry(); save(); A.bag('items'); },
  map(t) { // 地圖：帶我去、叫車
    if (t !== 'ride' && t !== 'keep') mapSel = Object.keys(POI).find(k => POI[k] === target()) || ''; const ride = t === 'ride', no = inside() ? '走出店門後才能叫車。' : aboard ? '你正在搭車，下車後才能再叫車。' : '';
    const tabs = `<h2>地圖</h2><div class="tabs">${[['', '帶我去'], ['ride', '叫車']].map(([k, n]) => `<button class="${ride === (k === 'ride') ? 'on' : ''}" data-a="map:${k}">${n}</button>`).join('')}</div>`;
    if (ride) {
      const far = Object.keys(POI).filter(k => Math.hypot(POI[k][1] - S.x, POI[k][2] - S.y) > 120), dis = no || S.ride ? 'disabled' : '';
      show(`${tabs}${no ? `<p class="gt">${no}</p>` : S.ride ? '<p class="gt">先下車，才能換車或叫車。</p>' : ''}<h3>自己開</h3><p class="nt">車子會停到你旁邊，免費。</p><div class="two"><button class="opt" data-a="callv:1" ${dis}><b>叫小車過來</b></button><button class="opt" data-a="callv:0" ${dis}><b>叫機車過來</b></button></div>
<h3>小熊計程車　30 元</h3><p class="nt">選一個地點，直接載你到門口。你有 ${fmt(S.coins)} 元${S.coins < 30 ? '，還不夠車資' : ''}。</p><div class="pl">${far.map(k => `<button class="ib" data-a="cab:${k}" ${no || S.coins < 30 ? 'disabled' : ''}>${POI[k][0]}</button>`).join('')}</div>`); $('#box').classList.add('wide'); return;
    }
    show(`${tabs}<div class="mapw"><canvas id="bigmap" width="1350" height="1201" aria-label="西門町地圖，點地點名稱可以選擇"></canvas><div><div id="msel" aria-live="polite"></div><h3>所有地點</h3><div class="pl">${Object.keys(POI).map(k => `<button class="ib" data-a="spot:${k}" data-s="${k}">${POI[k][0]}</button>`).join('')}</div></div></div><p class="nt" style="margin-top:8px">街道順序照實際配置，距離經過簡化。</p>`); $('#box').classList.add('wide'); mapDraw();
    $('#bigmap').onclick = e => { const r = e.currentTarget.getBoundingClientRect(), x = X0 + (e.clientX - r.left) / r.width * (X1 - X0), y = Y0 + (e.clientY - r.top) / r.height * (Y1 - Y0); let b, d = 170; for (const [k, a, c, w, h] of mapHit) { const q = Math.hypot(Math.max(0, a - x, x - a - w), Math.max(0, c - y, y - c - h)); if (q < d) { d = q; b = k; } } if (b) A.spot(b); };
  },
  spot(k) { mapSel = k; mapDraw(); const p = $('#msel'); if (p.getBoundingClientRect().top < $('#box').getBoundingClientRect().top || p.getBoundingClientRect().bottom > innerHeight) p.scrollIntoView({ block: 'nearest' }); },
  goto(k) { S.track = k; closeBox(); save(); hud(); if (inside()) return toast('走出店門，就會照路線帶你去'); if (aboard) return toast(`下車後照路線走：${POI[k][0]}`); goal = null; goalTap = 0; A.auto(); toast(goal ? `出發去${POI[k][0]}，想停下來就自己移動` : `你就在${POI[k][0]}附近`); },
  cab(k) { taxiC = null; A.go2(k); },
  callv(v) { if (S.ride || aboard) return toast('先下車再叫車'); S.veh = +v; save(); A.call2(); },
  step(id) { const s = stepOf(id); show(talk(s[2] || meO({}), s[3], s[4], s[5] ? opts(s[5][0].map((o, i) => [`ans:${id},${i}`, o])) : `<div class="row"><button class="go" data-a="next:${id}">好</button></div>`), { thin: 1 }); },
  ans(v) { const [id, i] = v.split(','), s = stepOf(id); if (+i === s[5][1]) A.next(id); else { snd.bad(); toast('好像不對，再想想看（任務清單裡有提示）'); } },
  next(id) { closeBox(); S.act[id]++; if (S.act[id] >= Q[id][3].length) finish(id); else { S.track = id; snd.ok(); toast(stepOf(id)[1]); hud(); save(); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const i = b.dataset.a.indexOf(':'), k = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i); ac(); if (e.detail && b.closest('.hud')) b.blur(); if (A[k]) A[k](i < 0 ? undefined : b.dataset.a.slice(i + 1), b); });


// 頑夜toy 店內：購物任務、顧店、一番賞、陀螺、刮刮樂
const CLERK = { ch: 19, sc: '', face: 0, blush: 1, cap: 1, img: 'hi', arms: 'L', hi: 1, op: .9, grad: ['#45c3f8', '#5aa5e4', '#1579c8'] };
const shuf = a => { for (let i = a.length; i--;) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

const lotto = `<path d="M20 40L100 22L172 40V120L100 142L20 120Z" fill="#ffd569" ${L2}/><path d="M20 40L100 60V142L20 120Z" fill="#f79f5c"/><path d="M100 60L172 40V120L100 142Z" fill="#ee6079"/><path d="M20 40L100 22L172 40L100 60Z" fill="#fff" ${L2}/><ellipse cx="97" cy="41" rx="34" ry="10" fill="${INK}"/><path d="M84 40L80 14L96 12L98 40ZM100 40L108 18L121 23L112 42Z" fill="#fff" ${L2}/><text x="136" y="108" font-size="34" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">賞</text><text x="60" y="108" font-size="34" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">抽</text>`;

Object.assign(A, {
  shoptask() {
    show(talk(CLERK, '店長小頑', S.fam ? '歡迎回來！家人交代的東西找到了嗎？' : '歡迎光臨頑夜toy！今天想做什麼？', opts([
      S.fam ? ['shelf:fam', '繼續購物任務', '回到貨架挑家人要的東西'] : ['phone', '購物任務', '家人打電話來，請你幫忙買玩具'],
      ['shift', '幫忙顧店', '當一班店員，接待 6 位客人，下班送一番賞免費抽籤券'], ['close', '自己逛逛', '走到店裡各個攤位開始玩']])), { thin: 1 });
  },
  counter() { A.shoptask(); },

  /* 購物任務 */
  phone() {
    const f = Math.random() * FIG.length | 0, n = 1 + (Math.random() * 3 | 0), k = Math.random() < .5 ? 'b' : 't', j = Math.random() * (k === 'b' ? BLIND.length : 9) | 0, m = 1 + (Math.random() * 2 | 0);
    const who = pick([['媽媽', { ch: 13, sc: '#ff9cc4', face: 5, blush: 1, acc: 'bow', a: '#ee4f63' }, '表弟生日'], ['阿姨', { ch: 15, sc: '#b58cff', face: 2, acc: 'glass' }, '兩個小朋友考試進步'], ['姊姊', { ch: 8, sc: '#ffb35c', face: 1, blush: 1, acc: 'bow', a: '#fff' }, '幼稚園交換禮物']]);
    S.fam = { who, need: { ['f' + f]: n, [k + j]: m } }; save(); beep(880, .3); beep(1100, .3, 'triangle', .12, .35); A.call();
  },
  call() {
    const { who, need } = S.fam; show(talk(who[1], who[0] + '來電', `喂？你在頑夜toy 對吧！${who[2]}，幫我買 ${Object.keys(need).map(i => { const t = item(i); return `<b>${i[0] === 'f' ? `《${t.sub}》的${t.n}` : t.n}</b> ${need[i]} ${{ f: '隻', b: '個', t: '顆' }[i[0]]}`; }).join('，還有 ')}。錢我轉給你了，買對了再給你跑腿費！`, '<div class="row"><button class="go" data-a="shelf:fam">掛電話，去找貨</button></div>'), { thin: 1 });
  },
  buyshelf() { A.shelf(S.fam ? 'fam' : 'me'); },
  shelf(mode) { cart = {}; shelfMode = mode; tab = mode === 'fam' ? 'f' : 'b'; drawShelf(); },
  tab(k) { tab = k; drawShelf(); }, add(i) { cart[i] = (cart[i] || 0) + 1; beep(660, .06); drawShelf(); }, clr() { cart = {}; drawShelf(); },
  pay() {
    const k = Object.keys(cart);
    if (shelfMode === 'fam') {
      const need = S.fam.need, all = new Set([...k, ...Object.keys(need)]), bad = [...all].filter(i => (cart[i] || 0) !== (need[i] || 0));
      if (bad.length) { snd.bad(); toast(`店長提醒：有 ${bad.length} 項跟電話說的不一樣，再確認一下`); return; }
      const r = 140 + Object.values(need).reduce((a, b) => a + b) * 20, who = S.fam.who; S.fam = null; snd.win(); S.coins += r; save(); show(talk(who[1], who[0], `全部買對了！小朋友一定很開心。跑腿費 <b>${r} 元</b>給你！`, '<div class="row"><button class="go" data-a="kuji">拿去抽一番賞</button><button class="go alt" data-a="close">繼續逛</button></div>'), { thin: 1 }); return;
    }
    const c = k.reduce((a, i) => a + item(i).pr * cart[i], 0); if (c > S.coins) { snd.bad(); toast('錢不夠，出去撿錢或接任務吧'); return; }
    S.coins -= c; const got = []; k.forEach(i => { for (let n = cart[i]; n--;) { const id = i[0] === 'b' ? `m${i.slice(1)}_${Math.random() < 1 / 18 ? 6 : Math.random() * 6 | 0}` : i; gain(id); got.push([id, i[0] === 'b']); } }); save(); snd.win();
    show(`<h2>結帳完成</h2><p>已放進背包${got.some(g => g[1]) ? '，盲盒當場拆開囉！' : '。'}</p><div class="grid">${got.map(([i, b]) => `<div class="it">${item(i).art}${item(i).n}<small>${b ? '盲盒開出' : item(i).sub}</small></div>`).join('')}</div><div class="row"><button class="go" data-a="bag">打開背包</button><button class="go alt" data-a="close">繼續逛</button></div>`);
  },

  /* 一番賞 */
  kuji() {
    show(`<h2>一番賞　今天抽哪一張單子？</h2><p>每張單子都是一套 80 抽，獎品和剩餘籤數全部公開。你有 ${fmt(S.coins)} 元${S.cut ? `、<b>${S.cut}</b> 張免費券` : ''}。</p><div class="sheets">${KSET.map((K, s) => { const t = ks(s), left = [...t.t].filter((_, i) => !t.o.includes(i)), a = left.filter(g => g === 'A').length; return `<button class="sheet" data-a="ksheet:${s}"><img src="${posterURL(s)}" alt="${K.n} ${K.s}"><span class="lf">剩 ${left.length} 抽</span>${a ? '<span class="hot">A賞還在！</span>' : '<span class="hot off">A賞已抽出</span>'}</button>`; }).join('')}</div>`);
  },
  ksheet(s) {
    kset = s = +s; const K = KSET[s], t = ks(s), n = {}, left = []; [...t.t].forEach((g, i) => { if (!t.o.includes(i)) { n[g] = (n[g] || 0) + 1; left.push(i); } }); const big = (n.A || 0) + (n.B || 0) + (n.C || 0), pc = Math.round(big / left.length * 1000) / 10;
    show(`<button class="ib" data-a="kuji">← 看其他單子</button><div class="ksh"><div class="kpo"><img src="${posterURL(s)}" alt="${K.n} 一番賞單子"></div><div><h2>${K.n}<br><small>${K.s}</small></h2><p>剩 <b>${left.length}</b> 抽，A 到 C 賞還有 <b>${big}</b> 個，現在抽一張中大獎的機會是 <b>${pc}%</b>。</p><div class="pz">${'ABCDEFGH'.split('').map(g => { const it = item('k' + g + s); return `<div class="g${g} ${n[g] ? '' : 'no'}">${it.art}<b>${g}賞</b><span>${it.n.replace(K.n + ' ', '')}</span><i>剩 ${n[g] || 0}</i></div>`; }).join('')}</div></div></div>
<h3>選一張籤，直接撕開</h3><div class="wall" style="--a:${K.c[0]};--d:${K.c[2]}">${[...t.t].map((g, i) => t.o.includes(i) ? `<span class="tn t${g}">${g}</span>` : `<button class="tt" data-a="kone:${i}" aria-label="第 ${i + 1} 號籤">${i + 1}</button>`).join('')}</div>
<div class="row">${S.cut ? '<button class="go red" data-a="kmany:0">用免費券抽 1 張</button>' : ''}${[1, 3, 5, 10].map(q => `<button class="go" data-a="kmany:${q}" ${S.coins < q * K.p || left.length < q ? 'disabled' : ''}>${q === 1 ? '隨機' : '連抽'} ${q} 張　${q * K.p} 元</button>`).join('')}</div><p class="nt" style="margin-top:8px">你有 ${fmt(S.coins)} 元。抽完整張單子，最後一抽再送最後賞「${K.L[0]}」。</p>`);
  },
  kone(i) { const K = KSET[kset]; if (S.coins < K.p) { if (S.cut) { S.cut--; return kdraw([+i]); } snd.bad(); return toast(`還差 ${K.p - S.coins} 元，去顧店或做任務賺一點吧`); } S.coins -= K.p; kdraw([+i]); },
  kmany(q) { q = +q; const K = KSET[kset], t = ks(kset), left = shuf([...t.t].map((_, i) => i).filter(i => !t.o.includes(i))); if (!q) { if (!S.cut) return; S.cut--; } else { if (S.coins < q * K.p || left.length < q) return; S.coins -= q * K.p; } kdraw(left.slice(0, q || 1)); },
  kopen() { if (ptear) ptear(1); },
  knext() { ki++; if (ki < kres.length) return peel(); A.kresult(); },
  kresult() { const g = klast ? [...kres, 'kL' + kset] : kres, b = g.find(k => 'ABCL'.includes(k[1])); ptear = null; show(`<h2>這次抽到</h2><div class="grid">${g.map(k => { const t = item(k); return `<div class="it ${'ABCL'.includes(k[1]) ? 'on' : ''}">${t.art}${t.n}<small>${t.sub}</small></div>`; }).join('')}</div><div class="row"><button class="go" data-a="ksheet:${kset}">再抽這張單子</button><button class="go alt" data-a="kuji">換一張單子</button>${b ? `<button class="go red" data-a="parade:${b}">扛著大獎去逛街</button>` : ''}<button class="go alt" data-a="close">先收進背包</button></div>`); if (klast) { snd.win(); toast('整套抽完，獲得最後賞！'); } },
  parade(i) { S.carry = i; setCarry(); closeBox(); A.leave(); },

  /* 顧店 */
  shift() { sh = { i: 0, pay: 0, good: 0 }; nextCust(); },
  sell(i) { if (!sh) return; const ok = i === sh.c.want; servedMsg(ok, ok ? pick(['就是這個！謝謝！', '太棒了，找好久了！']) : `不對耶，我要的是${item(sh.c.want).n}……`); },
  reply(i) { servedMsg(+i === sh.c.ok, +i === sh.c.ok ? '了解，謝謝你講得這麼清楚！' : '嗯……是這樣嗎？我再想想。'); },
  shakeit() { shake(14); },
  drawt() { const g = sh.c.g = wpick([['A', 5], ['B', 7], ['C', 9], ['D', 14], ['E', 15], ['F', 16], ['G', 17], ['H', 17]]); noise(.2, .2); 'ABC'.includes(g) ? snd.win() : snd.ok(); custView(`${'ABC'.includes(g) ? '哇啊啊！中大獎了！' : '抽到了！'}我是 <b>${g}賞</b>，請幫我拿獎品。`, `<h3>把 ${g}賞的獎品交給客人</h3><div class="kj">${shuf('ABCDEFGH'.split('')).map(k => `<button class="it" data-a="give:${k}">${PRIZE[k][1]}${PRIZE[k][0]}</button>`).join('')}</div>`); },
  give(k) { servedMsg(k === sh.c.g, k === sh.c.g ? '拿到了！我要拍照上傳！' : `這個好像不是 ${sh.c.g}賞？說明牌上寫的是${PRIZE[sh.c.g][0]}。`); },
  ncust() { nextCust(); },

  /* 刮刮樂：GK 精緻模型 */
  scratch() {
    if (!S.scr || S.scr.v !== 2 || S.scr.p.every(x => x < 0)) { S.scr = { v: 2, k: shuf([0, 1, 2, 3, 4, 5]).slice(0, 3), p: shuf([10, 11, 12, ...Array(8).fill(2), ...Array(13).fill(1), ...Array(26).fill(0)]) }; save(); }
    const l = k => S.scr.p.filter(x => x === k).length; show(`<h2>GK 刮刮樂</h2><p>選一個號碼刮開，一次 ${SP} 元。你有 ${fmt(S.coins)} 元。</p><div class="gks">${S.scr.k.map((g, i) => `<div class="${l(10 + i) ? '' : 'no'}">${item('g' + g).art}<b>${GK[g][0]}</b><span>${GK[g][1]}</span><i>${l(10 + i) ? '還在板上' : '已被刮走'}</i></div>`).join('')}</div><p class="nt" style="margin:8px 0">還有：公仔 ${l(2)} 個、盲盒 ${l(1)} 個、安慰獎 10 元 ${l(0)} 個</p><div class="nums">${S.scr.p.map((v, i) => `<button data-a="snum:${i}" ${v < 0 || S.coins < SP ? 'disabled' : ''}>${i + 1}</button>`).join('')}</div>`);
  },
  snum(i) {
    const v = S.scr.p[i]; if (v < 0 || S.coins < SP) return; S.coins -= SP; S.scr.p[i] = -1; let id = '', t = '安慰獎<br>10 元'; if (v >= 10) id = 'g' + S.scr.k[v - 10]; else if (v === 2) id = 'f' + (Math.random() * FIG.length | 0); else if (v === 1) id = `m${Math.random() * BLIND.length | 0}_${Math.random() < 1 / 18 ? 6 : Math.random() * 6 | 0}`; else S.coins += 10; if (id) { gain(id); t = (v >= 10 ? '特獎！' : '中獎！') + item(id).n; } const art = id && item(id).art; save();
    show(`<div class="card3"><h2>幸運貓掌 ${+i + 1} 號</h2><p>用手指或滑鼠刮開銀漆。</p><div id="scr"><div>${art ? art.replace('<svg', '<svg style="height:130px;width:auto;margin:auto"') : ''}<span style="${art ? 'font-size:17px' : ''}">${t}</span></div><canvas width="640" height="400"></canvas></div></div><div class="row" id="srow"><button class="go alt" data-a="sall">直接刮開</button></div>`, { thin: 1 });
    hud(); const n = $('#scr canvas'), c = n.getContext('2d'); const hg = c.createLinearGradient(0, 0, 640, 400); ['#d6dcec', '#f3e4ff', '#c4d9f2', '#e4f7ee', '#cdd3e6', '#ffe9f3', '#c9d2e8'].forEach((k, i) => hg.addColorStop(i / 6, k)); c.fillStyle = hg; c.fillRect(0, 0, 640, 400); for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) { const X = x * 80 + y % 2 * 40, Y = y * 76 + 14; c.fillStyle = 'rgba(120,130,175,.26)'; c.beginPath(); c.ellipse(X, Y + 7, 13, 11, 0, 0, 7); c.fill(); for (const q of [-15, -5, 5, 15]) { c.beginPath(); c.arc(X + q, Y - 10 + Math.abs(q) * .35, 5, 0, 7); c.fill(); } } c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.roundRect(130, 130, 380, 140, 70); c.fill(); c.fillStyle = '#6a6fa8'; c.font = `900 84px ${FN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('刮這裡', 320, 204);
    c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = 62; const hit = new Set(); let l = null, done = 0;
    const end = sdone = () => { if (done) return; done = 1; n.remove(); v >= 10 ? (snd.win(), banner('特獎！', item(id).n)) : v ? snd.ok() : snd.coin(); $('#srow').innerHTML = `${v >= 10 ? `<button class="go red" data-a="parade:${id}">扛著 GK 去逛街</button>` : ''}<button class="go" data-a="scratch">再刮一張</button><button class="go alt" data-a="close">先這樣</button>`; hud(); };
    const mv = e => { const r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 640, y = (e.clientY - r.top) / r.height * 400; if (!l) l = [x, y]; c.beginPath(); c.moveTo(...l); c.lineTo(x + .1, y); c.stroke(); const m = Math.ceil(Math.hypot(x - l[0], y - l[1]) / 30) + 1; for (let q = 0; q <= m; q++) hit.add((Math.max(0, Math.min(639, l[0] + (x - l[0]) * q / m)) / 64 | 0) + ',' + (Math.max(0, Math.min(399, l[1] + (y - l[1]) * q / m)) / 57.2 | 0)); l = [x, y]; if (Math.random() < .3) noise(.05, .07, 4000); if (hit.size > 36) end(); };
    n.onpointerdown = e => { l = null; try { n.setPointerCapture(e.pointerId); } catch (_) { } mv(e); n.onpointermove = mv; }; n.onpointerup = n.onpointercancel = () => { n.onpointermove = null; };
  },
  sall() { if (sdone) sdone(); },

  /* 陀螺 */
  tops() {
    show(`<h2>陀螺戰鬥台</h2><p>先選一顆陀螺。九顆的總能力一樣強，打法不同。</p><div class="grid tops">${TOPS.map((t, i) => `<button class="it ${S.my === i ? 'on' : ''}" data-a="mytop:${i}">${svg(topArt(i), 100, 100)}<b>${t[0]}</b>${'攻防速耐'.split('').map((q, j) => `<span class="st">${q}<i style="width:${t[3][j] * 10}%"></i></span>`).join('')}</button>`).join('')}</div>
<h3>找誰打？</h3>${opts([['foe:0', '小學生 萱萱', '剛學會發射，適合暖身　贏了 40 元'], ['foe:1', '高中生 阿哲', '很容易被激怒　贏了 80 元'], ['foe:2', '上班族 Kevin', '下班都在練　贏了 120 元'], ['foe:3', '單挑店長小頑', '店裡最強，沒有之一　贏了 200 元，再送免費抽籤券']])}`);
  },
  mytop(i, b) { S.my = +i; save(); document.querySelectorAll('.tops .it').forEach((e, j) => e.classList.toggle('on', j === S.my)); beep(500 + i * 50, .08); },
  foe(i) { bf = FOE[i]; show(talk(bf.o, bf.n, bf.hi, `<h3>${+i === 3 ? '要怎麼跟店長下戰帖？' : '要怎麼挑釁？'}</h3>` + opts(bf.t.map((t, j) => ['taunt:' + j, t[0]]))), { thin: 1 }); },
  taunt(j) { const t = bf.t[j]; mood = t[2]; show(talk(bf.o, bf.n, t[1], `<p>${['對方很冷靜，照平常實力出戰。', '對方被激怒了！會一直衝撞，但防守變差。', '對方動搖了，發射力道會變弱。'][mood]}</p><div class="row"><button class="go" data-a="battle">開打！三戰兩勝</button></div>`), { thin: 1 }); },
  battle() { bt = { a: 0, b: 0, foe: bf.top === undefined ? Math.random() * 9 | 0 : bf.top }; arena(); },
  launch() { if (bt && bt.st === 0) fire(); }, skill() { if (bt && bt.st === 1) special(); }, nround() { arena(); }
});
let ringBg = null, cart = {}, shelfMode = 'me', tab = 'f', kn = 1, kfree = 0, ksel = [], kres = [], ki = 0, klast = 0, ptear = null, sh = null, sdone = null, bf, mood = 0, bt = null;
const SP = 60; let kset = 0;
const ks = s => { S.kj = S.kj || {}; let t = S.kj[s]; if (!t || t.o.length >= KN) { t = S.kj[s] = { t: shuf([...KFULL]).join(''), o: [] }; save(); } return t; };
function kdraw(L) { const t = ks(kset); kres = L.map(i => 'k' + t.t[i] + kset); t.o.push(...L); klast = t.o.length >= KN; kres.forEach(k => gain(k)); if (klast) gain('kL' + kset); save(); hud(1); ki = 0; peel(); }
function wpick(a) { let r = Math.random() * a.reduce((s, x) => s + x[1], 0); for (const [k, w] of a) if ((r -= w) < 0) return k; return a[0][0]; }

function drawShelf() {
  const ids = tab === 'f' ? FIG.map((_, i) => 'f' + i) : tab === 'b' ? BLIND.map((_, i) => 'b' + i) : TOPS.map((_, i) => 't' + i), fam = shelfMode === 'fam', k = Object.keys(cart), tot = k.reduce((a, i) => a + item(i).pr * cart[i], 0);
  show(`<h2>${fam ? '幫家人找貨' : '盲盒星球・公仔'}</h2><p>${fam ? '照電話說的品項和數量放進籃子，錢由家人出。' : `喜歡就帶回家。你有 ${fmt(S.coins)} 元。`}</p><div class="row" style="margin:0 0 12px">${[['b', '盲盒 24 種'], ['f', '公仔'], ['t', '陀螺']].map(([q, n]) => `<button class="ib" style="${tab === q ? 'background:var(--yel)' : ''}" data-a="tab:${q}">${n}</button>`).join('')}${fam ? '<button class="ib" data-a="call">再聽一次電話</button>' : ''}</div><div class="grid">${ids.map(i => { const t = item(i); return `<button class="it" data-a="add:${i}">${t.art}${t.n}<small>${t.sub}</small>${t.pr} 元${cart[i] ? `<span class="n">${cart[i]}</span>` : ''}</button>`; }).join('')}</div>
<h3>籃子</h3><p>${k.length ? k.map(i => `${item(i).n} × ${cart[i]}`).join('、') + `，共 ${fmt(tot)} 元` : '還是空的，點商品放進來。'}</p><div class="row"><button class="go" data-a="pay" ${k.length ? '' : 'disabled'}>結帳</button><button class="go alt" data-a="clr" ${k.length ? '' : 'disabled'}>清空籃子</button></div>`);
}

function confetti() { const b = $('#box'); for (let i = 0; i < 46; i++) { const e = document.createElement('i'); e.className = 'cf'; e.style.cssText = `left:${Math.random() * 100}%;background:${['#ff5f74', '#ffd93b', '#3f8dff', '#17c3b2', '#ff8fc4'][i % 5]};animation-delay:${Math.random() * .5}s;--x:${Math.random() * 160 - 80}px`; b.append(e); setTimeout(() => e.remove(), 3200); } }
function peel() {
  const id = kres[ki], g = id[1], K = KSET[kset], IT = item(id); show(`<div class="mid"><h2>第 ${ki + 1} 張，共 ${kres.length} 張</h2><p id="ptip">從左邊按住，往右撕開</p><div id="peel" tabindex="0" aria-label="籤紙，按 Enter 撕開"><div id="under" class="${"ABC".includes(g) ? "bigw" : ""}"><i></i><b>${g}<em>賞</em></b><span>${IT.n}</span></div><div id="cover" style="background:linear-gradient(120deg,${K.c[0]},${K.c[1]} 60%,${K.c[0]})"><u><img src="${shot('kA' + kset)}" alt=""></u><div>一番賞<span>${K.n}　${K.s}</span><small>▶▶ 由此撕開</small></div></div><div id="flap"></div></div><div id="pres"><button class="go alt" data-a="kopen">一口氣撕開</button></div></div>`, { thin: 1, lock: 1 });
  const el = $('#peel'), cov = $('#cover'), fp = $('#flap'), jag = Array.from({ length: 15 }, () => Math.random() * 5); let p = 0, down = 0, done = 0, ls = 0;
  const set = v => { p = Math.max(p, Math.min(1, v)); const q = p * 108; cov.style.clipPath = `polygon(${jag.map((j, i) => `${q - j}% ${i / 14 * 100}%`).join(',')},101% 100%,101% 0)`; fp.style.left = q - 3 + '%'; fp.style.width = Math.min(26, p * 60) + '%'; if (p - ls > .045) { ls = p; noise(.06, .22, 1800 + Math.random() * 2600); } if (p > .86 && !done) { done = 1; ptear = null; cov.remove(); fp.remove(); const big = 'ABC'.includes(g); big ? snd.win() : snd.ok(); $('#ptip').textContent = big ? '大獎！！！' : '恭喜中獎'; $('#pres').innerHTML = `<div class="big ${big ? 'boom' : ''}">${IT.art}</div><p class="say">${g}賞　${IT.n}</p><button class="go ${big ? 'red' : ''}" data-a="knext">${ki + 1 < kres.length ? '撕下一張' : '看結果'}</button>${ki + 2 < kres.length ? ' <button class="go alt" data-a="kresult">全部打開</button>' : ''}`; if (big) confetti(); } };
  ptear = () => { let v = p; const f = () => { if (done || !el.isConnected) return; set(v += .05); setTimeout(f, 22); }; f(); };
  el.onpointerdown = e => { down = 1; try { el.setPointerCapture(e.pointerId); } catch (_) { } }; el.onpointermove = e => { if (!down || done) return; const r = el.getBoundingClientRect(), v = (e.clientX - r.left) / r.width; if (v < p + .35) set(v); }; el.onpointerup = el.onpointercancel = () => down = 0; el.onkeydown = e => { if (e.key === 'Enter' && ptear) ptear(); };
}

/* ---- 顧店 ---- */
const FAQ = [
  ['盲盒可以先拆開來挑款式嗎？', ['可以，拆完不喜歡再放回去', '不好意思，盲盒要結帳後才能拆喔'], 1], ['一番賞還剩多少籤？大獎還在嗎？', ['這個不方便說耶', '剩餘籤數和獎項都寫在牌子上，您可以先看'], 1],
  ['我想把這整套籤包起來，要怎麼算？', ['剩餘張數乘上單價，抽完再送最後賞', '包套要先加收服務費'], 0], ['小朋友第一次玩陀螺，要注意什麼？', ['臉不要靠近戰鬥台，等停了再拿', '用手擋一下會更刺激'], 0]
];
function nextCust() {
  if (sh.i >= 6) return endShift(); clearInterval(sh.tm); const kind = [0, 1, 2, 1, 3, 1][sh.i++], c = sh.c = { kind, o: { ...pedLook(), sc: pick(RESID), face: pick([0, 1, 2, 4, 5]), blush: Math.random() < .5, c: pick(WEAR), sk: pick(['#ffd9b8', '#f2c199', '#d99f74']), acc: pick(['', '', 'glass', 'hat', 'bow']), a: pick(SC2) }, t: 60, m: 60 };
  sh.st = 0; sh.tm = setInterval(() => { if (!sh || sh.st) return; c.t -= .25; const b = $('#pat'); if (b) b.style.width = c.t / c.m * 100 + '%'; if (c.t <= 0) servedMsg(0, '等太久了，我下次再來……'); }, 250);
  if (kind === 0 || kind === 2) {
    c.want = pick([...FIG.map((_, i) => 'f' + i)]); const t = item(c.want), s = shuf(FIG.map((_, i) => 'f' + i).filter(i => i !== c.want)).slice(0, 7); s.push(c.want);
    custView(kind ? `我忘記名字了……是一隻<b>${t.hint}</b>的公仔，有嗎？` : `你好，請問有《${t.sub}》的<b>${t.n}</b>嗎？`, `<h3>從架上拿給客人</h3><div class="kj">${shuf(s).map(i => `<button class="it" data-a="sell:${i}">${item(i).art}${kind ? '' : item(i).n + `<small>${item(i).sub}</small>`}</button>`).join('')}</div>`);
  } else if (kind === 3) { const f = pick(FAQ); c.ok = f[2]; custView(f[0], opts(f[1].map((t, i) => ['reply:' + i, t]))); }
  else { sh.sk = 0; custView(pick(['我要抽一番賞！幫我搖一搖，拜託大獎！', '一番賞一抽！盒子搖用力一點喔！', '今天運氣很好，幫我搖一個 A賞！']), `<h3>抓住籤盒左右搖</h3><button id="shake" aria-label="搖籤盒" data-a="shakeit">${svg(lotto, 190, 160)}</button><div class="bar"><i id="skb" style="width:0;background:var(--red)"></i></div><div class="mid"><button class="go" id="dt" data-a="drawt" disabled>讓客人抽籤</button></div>`); const el = $('#shake'); let l = null; el.onpointerdown = e => { l = e.clientX; try { el.setPointerCapture(e.pointerId); } catch (_) { } }; el.onpointermove = e => { if (l === null) return; const d = e.clientX - l; if (Math.abs(d) > 9) { l = e.clientX; shake(Math.min(8, Math.abs(d) / 6), d); } }; el.onpointerup = el.onpointercancel = () => { l = null; }; }
}
function shake(v, d = Math.random() - .5) { if (!sh || !$('#skb')) return; sh.sk = Math.min(100, sh.sk + v); $('#skb').style.width = sh.sk + '%'; const e = $('#shake'); e.style.transform = `translateX(${Math.sign(d) * 14}px) rotate(${Math.sign(d) * 11}deg)`; setTimeout(() => e.style.transform = '', 90); noise(.05, .16, 900 + Math.random() * 900); if (sh.sk >= 100) $('#dt').disabled = false; }
const endS = () => { if (sh) { clearInterval(sh.tm); if (sh.pay) earn(sh.pay, '提早下班，領到'); sh = null; } };
const SHELFBG = () => SHELFBG.c = SHELFBG.c || `<svg class="sbg" viewBox="0 0 700 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="700" height="260" fill="#ffe3b8"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${i * 32}" width="16" height="260" fill="#ffd9a0"/>`).join('')}${[0, 1].map(r => `<rect x="250" y="${88 + r * 96}" width="440" height="9" rx="4" fill="#c98a55"/>` + Array.from({ length: 9 }, (_, i) => `<g transform="translate(${262 + i * 47} ${28 + r * 96}) scale(.46)">${i % 3 === 2 ? blind(SERIES[(i + r) % 4].c) : item('f' + (i * 5 + r * 3) % 12).art.replace(/<\/?svg[^>]*>/g, '')}</g>`).join('')).join('')}${Array.from({ length: 15 }, (_, i) => `<circle cx="${10 + i * 49}" cy="${10 + (i % 2) * 6}" r="6" fill="${['#ff5f74', '#ffd93b', '#3f8dff', '#17c3b2'][i % 4]}"/>`).join('')}</svg>`;
function custView(say, body) { show(`<h2>顧店中　第 ${sh.i}/6 位客人</h2><div id="cust">${SHELFBG()}${portrait(sh.c.o)}<div class="bub">${say}</div><i class="desk"></i></div><div class="bar" aria-label="客人的耐心"><i id="pat" style="width:${sh.c.t / sh.c.m * 100}%"></i></div>${body}`, { close: endS }); }
function servedMsg(ok, t) {
  if (!sh || sh.st) return; sh.st = 1; clearInterval(sh.tm); const tip = ok ? 20 + Math.round(sh.c.t / sh.c.m * 20) : 5; sh.pay += tip; if (ok) sh.good++; ok ? snd.ok() : snd.bad(); sh.c.o.sad = !ok;
  custView(t, `<p class="say">${ok ? '客人很滿意' : '客人不太滿意'}，這位 +${tip} 元。目前累積 ${sh.pay} 元。</p><button class="go" data-a="ncust">${sh.i < 6 ? '下一位客人' : '下班結算'}</button>`);
}
function endShift() { const s = sh; clearInterval(s.tm); sh = null; S.shifts++; S.coins += s.pay; const c = s.good >= 4 ? 1 : 0; S.cut += c; save(); snd.win(); show(talk({ ...CLERK, img: 'lucky' }, '店長小頑', `辛苦了！6 位客人有 ${s.good} 位很滿意，薪水 <b>${s.pay} 元</b>。${c ? '表現很好，再送你一張<b>一番賞免費抽籤券</b>！' : '滿意 4 位以上就有免費抽籤券，下次加油！'}`, `<div class="row"><button class="go" data-a="kuji">去抽一番賞</button><button class="go alt" data-a="shift">再顧一班</button><button class="go alt" data-a="close">休息一下</button></div>`), { thin: 1 }); }

/* ---- 陀螺 ---- mood: 0 冷靜 1 激怒 2 動搖 */
const FOE = [
  { n: '小學生 萱萱', o: { ch: 13, sc: '#ff9cc4', face: 5, blush: 1, acc: 'bow', a: '#ffd569' }, hi: '哥哥姊姊，你也會打陀螺嗎？', lv: 0, win: 40, t: [['來玩一場，輸了不能哭喔', '我才不會哭！', 1], ['妳的陀螺看起來好厲害', '嘿嘿，那當然！', 0], ['我可是西門町陀螺王', '真、真的嗎……好可怕……', 2]] },
  { n: '高中生 阿哲', o: { ch: 12, sc: '#8ad65f', face: 1, acc: 'band', a: '#ee4f63' }, hi: '看什麼看？想打就過來。', lv: 1, win: 80, t: [['就這種發射姿勢？', '你說什麼！！！', 1], ['請多指教', '哼，還算有禮貌。', 0], ['我剛剛贏了店長', '蛤？不、不可能吧……', 2]] },
  { n: '上班族 Kevin', o: { ch: 11, sc: '#c9d3e6', face: 4, acc: 'glass' }, hi: '等我把這封信回完……好了，來吧。', lv: 2, win: 120, t: [['老闆好像在打給你', '什麼！在哪裡！……你騙我！', 2], ['加班人的陀螺都轉不久', '……你這句話，我不能忍。', 1], ['下班了，輕鬆打就好', '說得對，用平常心。', 0]] },
  { n: '店長小頑', o: CLERK, hi: '想單挑我？頑夜toy 的紀錄保持人就是我喔。', lv: 3, win: 200, top: 8, t: [['紀錄就是拿來破的', '有膽識！我全力出戰！', 0], ['你的陀螺是展示品吧', '竟敢說我的不滅星是展示品？！', 1], ['輸了要請我喝手搖喔', '等等，我這個月的零用錢……', 2]] }
];
function arena() {
  Object.assign(bt, { st: 0, t: 0, pw: 0, cd: 0, sp: 0, fx: [], ring: null }); const me = TOPS[S.my], fo = TOPS[bt.foe];
  show(`<div class="vs"><div>你・${me[0]}<div class="bar"><i id="ha"></i></div></div><div style="font-size:24px">${bt.a}：${bt.b}</div><div>${bf.n}・${fo[0]}<div class="bar"><i id="hb" style="background:var(--red)"></i></div></div></div><canvas id="ring" width="700" height="700"></canvas><div id="bctl"><div id="pw"><i></i></div><div class="mid"><p style="margin:0 0 8px">指針到紅色區時發射，力道最強</p><button class="go red" data-a="launch">三、二、一，發射！</button></div></div>`, { close: () => { bt = null; } });
  const tk = (i, s) => ({ i, x: s * 150, y: 0, vx: 0, vy: s * 190, s: 100, r: 44, a: 0, st: TOPS[i][3], ho: 0 }); bt.p = tk(S.my, -1); bt.q = tk(bt.foe, 1); bt.ai = 1.5; bt.raf = 0;
  $('#ring').onpointerdown = e => { if (!bt || bt.st !== 1) return; const r = e.target.getBoundingClientRect(); dash(bt.p, (e.clientX - r.left) / r.width * 700 - 350, (e.clientY - r.top) / r.height * 700 - 350); };
  const me2 = bt, tok = bt.tok = {}; let l = performance.now(); const f = n => { if (bt !== me2 || bt.tok !== tok || !$('#ring')) return; const dt = Math.min(.033, (n - l) / 1000); l = n; if (bt.st === 0) { bt.pw = (bt.pw + dt * .95) % 2; const q = bt.pw > 1 ? 2 - bt.pw : bt.pw; $('#pw i').style.left = q * 100 + '%'; } else { for (let k = 0; k < 3; k++) sim(dt / 3); } drawRing(); if (bt && bt.tok === tok) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function fire() { const q = bt.pw > 1 ? 2 - bt.pw : bt.pw, k = Math.max(0, 1 - Math.abs(q - .85) / .6); bt.p.s = 78 + k * 27; bt.q.s = [80, 90, 97, 103][bf.lv] - (mood === 2 ? 11 : 0); bt.st = 1; noise(.35, .25, 3000); toast(k > .9 ? '完美發射！' : k > .6 ? '不錯的發射' : '有點手滑……'); $('#bctl').innerHTML = `<div class="mid" style="padding-top:10px"><p style="margin:0 0 8px">點戰鬥台衝向那個方向，或按空白鍵直衝對手</p><button class="go red" id="skb2" data-a="skill" disabled>必殺技（撞擊集氣）</button></div>`; }
function dash(t, x, y) { if (t === bt.p) { if (bt.cd > 0) return; bt.cd = 1.05 - t.st[2] * .04; } const d = Math.hypot(x - t.x, y - t.y) || 1, v = 230 + t.st[2] * 22; t.vx = t.vx * .3 + (x - t.x) / d * v; t.vy = t.vy * .3 + (y - t.y) / d * v; t.ho = .35; noise(.08, .08, 1500); }
function special() { if (bt.sp < 100) return; bt.sp = 0; const p = bt.p, q = bt.q; bt.cd = 0; dash(p, q.x, q.y); p.vx *= 1.7; p.vy *= 1.7; p.pow = 1; p.ho = .7; snd.win(); toast(TOPS[p.i][0] + '，必殺衝擊！'); $('#skb2').disabled = true; }
function sim(dt) {
  if (bt.st !== 1) return; bt.t += dt; bt.cd -= dt; const { p, q } = bt; bt.ai -= dt;
  if (bt.ai < 0) { bt.ai = ([3, 2.2, 1.7, 1.35][bf.lv]) * (mood === 1 ? .6 : 1) * (.8 + Math.random() * .5); if (Math.random() < .6 + bf.lv * .13) dash(q, p.x, p.y); }
  for (const t of [p, q]) {
    const r = Math.hypot(t.x, t.y) || 1; t.vx += (-t.x * 3.4 - t.y / r * 90) * dt; t.vy += (-t.y * 3.4 + t.x / r * 90) * dt; const f = Math.exp(-.75 * dt); t.vx *= f; t.vy *= f; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.s * .32 * dt * 6; t.s -= (3.9 - t.st[3] * .22) * dt; t.ho -= dt; if (t.ho <= 0) t.pow = 0;
    if (r > 296) { const nx = t.x / r, ny = t.y / r, o = t.vx * nx + t.vy * ny; if (o > 430 && t.s < 48) { t.out = 1; } else if (o > 0) { t.vx -= 1.75 * o * nx; t.vy -= 1.75 * o * ny; t.s -= o * .006; t.x = nx * 295; t.y = ny * 295; noise(.04, .06, 700); } }
  }
  const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
  if (d < 88) {
    const nx = dx / d, ny = dy / d, rv = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny, o = (88 - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
    if (rv > 0) {
      const im = rv * .95 + 70, hit = (a, b, m) => { b.s -= (1.4 + rv * .0135) * (.55 + a.st[0] * .075) * (1.42 - b.st[1] * .075) * (a.ho > 0 ? 1.45 : .8) * (a.pow ? 2 : 1) * m; };
      hit(p, q, mood === 1 ? 1.22 : 1); hit(q, p, .74 + bf.lv * .1); const wp = 1 + (q.st[0] - p.st[1]) * .03, wq = 1 + (p.st[0] - q.st[1]) * .03; p.vx -= nx * im * wp; p.vy -= ny * im * wp; q.vx += nx * im * wq * (p.pow ? 1.4 : 1); q.vy += ny * im * wq * (p.pow ? 1.4 : 1); p.pow = 0;
      bt.sp = Math.min(100, bt.sp + 13); bt.shk = Math.min(.3, rv / 1500); bt.hit = 1; bt.hx = (p.x + q.x) / 2; bt.hy = (p.y + q.y) / 2; noise(.07, .24, 3400); beep(700 + Math.random() * 500, .07, 'square', .05); for (let i = 0; i < 9; i++) bt.fx.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, vx: (Math.random() - .5) * 520, vy: (Math.random() - .5) * 520, t: .4 });
      const b = $('#skb2'); if (b) { b.disabled = bt.sp < 100; b.textContent = bt.sp < 100 ? `必殺技（集氣 ${bt.sp}%）` : '必殺技！現在就放'; }
    }
  }
  const pd = p.s <= 0 || p.out, qd = q.s <= 0 || q.out; if (pd || qd) endRound(pd && qd ? p.s >= q.s : qd, p.out || q.out);
}
function endRound(w, out) {
  bt.st = 2; bt[w ? 'a' : 'b']++; (w ? bt.q : bt.p).s = 0; w ? snd.ok() : snd.bad(); const fin = bt.a > 1 || bt.b > 1; let h;
  if (fin) { const win = bt.a > 1, again = '<button class="go" data-a="battle">再戰一次</button><button class="go alt" data-a="tops">換陀螺或對手</button>'; if (win) { S.wins++; if (bf.lv === 3) S.cut++; earn(bf.win, '陀螺獲勝！'); snd.win(); } h = `${bf.lv === 3 ? `<img class="pic" src="img/${win ? 'box' : 'laugh'}.png" alt="">` : ''}<h2>${win ? `${bt.a}：${bt.b}，你贏了！` : `${bt.a}：${bt.b}，這次輸了`}</h2><p>${win ? (bf.lv === 3 ? '店長小頑把紀錄讓給你，還送你一張免費抽籤券。' : `${bf.n}：下次我一定贏回來！`) : `${bf.n}：再練練吧，隨時奉陪。`}</p><div class="row" style="justify-content:center">${again}</div>`; }
  else h = `<h2>${out ? '擊飛出場！' : '轉到停了！'}${w ? '這局你贏' : '這局對手贏'}</h2><button class="go" data-a="nround">下一局</button>`; $('#bctl').innerHTML = `<div class="mid" style="padding-top:12px">${h}</div>`;
}
function drawRing() {
  const n = $('#ring'); if (!n || !bt) return; const c = n.getContext('2d'); c.setTransform(1, 0, 0, 1, 350, 350); c.clearRect(-350, -350, 700, 700);
  const D = (r, f, s, w) => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
  if (bt.shk > 0) { bt.shk -= .016; c.translate((Math.random() - .5) * bt.shk * 40, (Math.random() - .5) * bt.shk * 40); }
  if (!ringBg) { ringBg = document.createElement('canvas'); ringBg.width = ringBg.height = 700; const c = ringBg.getContext('2d'); c.translate(350, 350); const D = (r, f, s, w) => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } }, G = (r, a, b) => { const g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    D(346, G(346, '#8f95d8', '#3d427f'), '#2c2f63', 6); for (let i = 0; i < 16; i++) { const a = i * .3927; c.save(); c.rotate(a); c.fillStyle = ['#ff5f74', '#ffd93b', '#3f8dff', '#17c3b2'][i % 4]; c.beginPath(); c.roundRect(326, -26, 15, 52, 7); c.fill(); c.restore(); c.fillStyle = '#fff6b8'; c.beginPath(); c.arc(Math.cos(a + .196) * 334, Math.sin(a + .196) * 334, 6, 0, 7); c.fill(); }
    D(318, '#fffaf0', '#2c2f63', 4); D(306, G(306, '#6fd2ff', '#1f8fe6'), '#1766ad', 4); D(262, G(262, '#a4e6ff', '#4db7f5')); D(186, G(186, '#d2f5ff', '#8bd8fb')); D(100, G(100, '#ffffff', '#c6efff'), '#fff', 5);
    c.save(); c.beginPath(); c.arc(0, 0, 304, 0, 7); c.clip(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; for (let y = -7; y < 8; y++) for (let x = -7; x < 8; x++) { const X = x * 52 + (y % 2) * 26, Y = y * 45; c.beginPath(); for (let k = 0; k < 7; k++) c.lineTo(X + 27 * Math.sin(k * 1.047), Y + 27 * Math.cos(k * 1.047)); c.stroke(); } c.restore(); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); c.fillStyle = 'rgba(255,217,59,.85)'; c.beginPath(); c.moveTo(218, 0); c.lineTo(246, -15); c.lineTo(238, 0); c.lineTo(246, 15); c.fill(); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 286, 3.5, 4.500); c.stroke(); c.beginPath(); c.arc(0, 0, 286, 4.62, 4.72); c.stroke(); }
  c.drawImage(ringBg, -350, -350); c.fillStyle = 'rgba(91,42,134,.28)'; c.font = `900 62px ${FN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('頑夜', 0, 0);
  for (const [t, col] of [[bt.p, '23,195,178'], [bt.q, '255,95,116']]) { t.tr = t.tr || []; t.tr.push([t.x, t.y]); if (t.tr.length > 14) t.tr.shift(); t.tr.forEach(([x, y], i) => { c.fillStyle = `rgba(${col},${i / 14 * .3})`; c.beginPath(); c.arc(x, y, 14 + i * 2, 0, 7); c.fill(); }); }
  for (const [t, col] of [[bt.p, '#4fb0a6'], [bt.q, '#ee6079']]) { if (t.out) continue; const wob = t.s < 25 ? Math.sin(t.a * 2) * (25 - t.s) * .012 : 0; c.save(); c.translate(t.x, t.y); c.fillStyle = 'rgba(42,24,54,.28)'; c.beginPath(); c.ellipse(7, 13, 44, 40, 0, 0, 7); c.fill(); c.strokeStyle = t.pow ? '#ffd569' : col; c.lineWidth = t.pow ? 14 : 6; c.beginPath(); c.arc(0, 0, 50, 0, 7); c.stroke(); c.scale(1 + wob, 1 - wob); c.rotate(t.a); const m = img('t' + t.i, item('t' + t.i).art); if (m.complete && m.naturalWidth) c.drawImage(m, -46, -46, 92, 92); c.restore(); c.fillStyle = col; c.font = `900 22px ${FN}`; c.fillText(t === bt.p ? '你' : '對手', t.x, t.y - 66); }
  bt.fx = bt.fx.filter(f => (f.t -= .016) > 0); c.lineWidth = 2; for (const f of bt.fx) { f.x += f.vx * .016; f.y += f.vy * .016; const r = 5 + f.t * 26; c.fillStyle = f.vx > 0 ? '#ffe94a' : '#fff'; c.strokeStyle = '#ff8a2e'; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .35 : r, a = i * .7854 + f.t * 8; c.lineTo(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); } if (bt.hit > 0) { bt.hit -= .04; c.strokeStyle = `rgba(255,255,255,${bt.hit})`; c.lineWidth = 9 * bt.hit; c.beginPath(); c.arc(bt.hx, bt.hy, 90 * (1 - bt.hit) + 12, 0, 7); c.stroke(); }
  const s = (e, t) => { const b = $(e); if (b) b.style.width = Math.max(0, Math.min(100, t.s)) + '%'; }; s('#ha', bt.p); s('#hb', bt.q);
}
window.shopKey = e => { if (e.key === ' ' && bt && $('#ring') && !e.repeat) { e.preventDefault(); if (bt.st === 0) fire(); else if (bt.st === 1) dash(bt.p, bt.q.x, bt.q.y); } };


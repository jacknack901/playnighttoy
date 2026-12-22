/* 自架白牌商城的資料層。
   商品：讀這個倉庫自己的 data/open.json、data/closed.json，搜尋、分類、排序都在瀏覽器完成。
   更新：開頁後在背景問一次後端版號，不同才抓最新資料，所以改價不用等 GitHub 同步。
   訂單、會員：送到店家後端，不會存在 GitHub。 */
(function () {
  'use strict';
  var C = window.WLS_CONFIG || {}, API = String(C.api || '').trim(), SLUG = String(C.slug || '').trim();
  var DATA = C.data || 'data/', CACHE = 'wls-data-v1', LIVE = 'live-' + SLUG, db = { open: null, closed: null, meta: null }, waiting = {}, liveStarted = false;

  function post(action, args, seconds) {
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) return Promise.reject(new Error('網站還沒設定完成：請在 config.js 填入後端網址。'));
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, (seconds || 60) * 1000);
    // 不設 Content-Type，瀏覽器會用 text/plain 送出，Apps Script 才收得到跨網域請求
    return fetch(API, { method: 'POST', body: JSON.stringify({ action: action, args: args }), signal: ctl.signal, redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); })
      .catch(function (e) { throw new Error(e && e.name === 'AbortError' ? '等太久沒有回應，請稍後再試。' : '連線失敗，請檢查網路後再試一次。'); })
      .then(function (r) { if (!r || r.ok !== true) throw new Error((r && r.error) || '處理失敗，請稍後再試。'); return r.data; })
      .finally(function () { clearTimeout(t); });
  }

  function today() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date(Date.now() + 288e5).toISOString().slice(0, 10); }
  }
  function unpack(r, cats, closed) {
    var type = r[2] ? '現貨' : '預購', vs = (r[10] || []).map(function (v) { return { name: v[0], price: v[1], detail: v[2] }; });
    // 資料產生後才跨過結單日的商品，也要當成已結單
    var isClosed = closed || (!r[2] && !!r[5] && r[5] < today());
    return {
      id: r[0], name: r[1], type: r[2] ? '直購' : '預購', category: cats[r[3]] || '其他', price: r[4], closeDate: r[5],
      thumbUrl: String(r[6]).indexOf('d:') === 0 ? 'https://drive.google.com/thumbnail?id=' + r[6].slice(2) + '&sz=w480' : r[6],
      isNew: !!r[7], tags: r[8], stock: r[9], variants: vs, hasVariants: vs.length > 0, inquiry: !!r[11], pinned: !!r[12],
      isClosed: isClosed, canOrder: !isClosed && !r[11] && (r[9] === null || r[9] > 0),
      find: (r[1] + ' ' + (cats[r[3]] || '') + ' ' + r[8] + ' ' + type).toLowerCase()
    };
  }
  function setOpen(d) {
    db.meta = { rev: d.rev, shop: d.shop, categories: d.categories, closedCount: d.closedCount != null ? d.closedCount : (d.closed || []).length };
    db.open = d.open.map(function (r) { return unpack(r, d.categories, false); });
  }
  function setClosed(rows, cats) { db.closed = rows.map(function (r) { return unpack(r, cats, true); }); }
  function setLive(d) { setOpen(d); setClosed(d.closed, d.categories); }

  function file(name) {
    if (!waiting[name]) {
      waiting[name] = fetch(DATA + name + '.json').then(function (r) { if (!r.ok) throw new Error('no file'); return r.json(); })
        .catch(function (e) { delete waiting[name]; throw e; });
    }
    return waiting[name];
  }
  function live() { return post('getWhiteLabelExportV281223', [SLUG], 90).then(function (d) { setLive(d); save(d); return d; }); }
  function save(d) { try { caches.open(CACHE).then(function (c) { c.put(LIVE, new Response(JSON.stringify(d))); }); } catch (e) { /* 無痕模式可能不支援 */ } }
  function saved() {
    try { return caches.open(CACHE).then(function (c) { return c.match(LIVE); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }); }
    catch (e) { return Promise.resolve(null); }
  }

  var openReady = null;
  function needOpen() {
    if (!openReady) {
      openReady = file('open').then(function (d) { if (d.slug && d.slug !== SLUG) throw new Error('slug'); setOpen(d); })
        .catch(function () { return live(); })   // 第一次還沒同步時，直接讀後端
        .then(function () { setTimeout(checkLatest, 50); })
        .catch(function (e) { openReady = null; throw e; });
    }
    return openReady;
  }
  function needClosed() {
    if (db.closed) return Promise.resolve();
    return file('closed').then(function (d) {
      if (db.closed) return;                       // 等檔案時背景已換成最新資料
      if (d.rev !== db.meta.rev) throw new Error('rev');
      setClosed(d.closed, d.categories);
    }).catch(function () { return live().then(function () {}); });
  }

  /* 比對版號，舊了才換。後端連不上就繼續用 GitHub 的資料，網站不會開不起來。 */
  function checkLatest() {
    if (liveStarted) return; liveStarted = true;
    post('getWhiteLabelRevV281223', [SLUG], 45).then(function (r) {
      if (r.rev === db.meta.rev) return;
      return saved().then(function (d) {
        if (d && d.rev === r.rev && d.shop && d.shop.slug === SLUG) { setLive(d); return; }
        return live();
      }).then(function () { if (window.WLS_REFRESH) window.WLS_REFRESH(db.meta.shop); });
    }).catch(function (e) {
      if (/暫停營業|找不到這間商城/.test(e.message) && window.showError) window.showError(e.message);
    });
  }

  function page(q) {
    if (Array.isArray(q.ids)) {
      var want = {}; q.ids.forEach(function (x) { want[x] = 1; });
      return needOpen().then(function () {
        var hit = db.open.concat(db.closed || []).filter(function (x) { return want[x.id]; });
        return { ok: true, items: hit };
      });
    }
    var mode = q.mode || 'open';
    return needOpen().then(function () { return mode === 'open' ? null : needClosed(); }).then(function () {
      var expired = db.open.filter(function (x) { return x.isClosed; });
      var open = db.open.filter(function (x) { return !x.isClosed; });
      var scoped = mode === 'open' ? open : (mode === 'closed' ? expired.concat(db.closed) : open.concat(expired, db.closed));
      var n = {}, text = String(q.q || '').toLowerCase().trim();
      scoped.forEach(function (x) { n[x.category] = (n[x.category] || 0) + 1; });
      var words = text ? text.split(/\s+/) : [];
      var list = scoped.filter(function (x) {
        return (!q.category || x.category === q.category) && words.every(function (w) { return x.find.indexOf(w) >= 0; });
      });
      var s = q.sort, key = s === 'priceAsc' ? function (a, b) { return a.price - b.price; }
        : s === 'priceDesc' ? function (a, b) { return b.price - a.price; }
        : s === 'close' ? function (a, b) { return (a.closeDate || '9999') < (b.closeDate || '9999') ? -1 : ((a.closeDate || '9999') > (b.closeDate || '9999') ? 1 : 0); } : null;
      if (key) list.sort(function (a, b) { return a.isClosed !== b.isClosed ? (a.isClosed ? 1 : -1) : key(a, b); });
      var off = q.offset || 0, lim = q.limit || 40;
      return {
        ok: true, shop: db.meta.shop, items: list.slice(off, off + lim), offset: off, total: list.length, hasMore: off + lim < list.length,
        counts: { open: open.length, closed: expired.length + db.meta.closedCount, all: db.open.length + db.meta.closedCount },
        categories: Object.keys(n).sort(function (a, b) { return n[b] - n[a]; })
      };
    });
  }

  if (SLUG) needOpen().catch(function () {});   // 不等頁面排版，先開始下載商品

  window.WLS_SITE = {
    slug: SLUG,
    refresh: function () { live().then(function () { if (window.WLS_REFRESH) window.WLS_REFRESH(db.meta.shop); }).catch(function () {}); },
    rpc: function (name, args, ok, fail) {
      (name === 'getWhiteLabelPageV281222' ? page(args[1] || {}) : post(name, args, 60))
        .then(ok, function (e) { fail(e && e.message ? e.message : '請稍後再試。'); });
    }
  };
})();

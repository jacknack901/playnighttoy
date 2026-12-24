/* 自架白牌商城的資料層。
   商品：讀這個倉庫自己的 data/open.json、data/closed.json，搜尋、分類、排序都在瀏覽器完成。
   順序：跟主站商城一致（精選 → 排序值 → 上架日 → 表格列號，大的在前）。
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
  var F = window.WLS_FACETS, seen = {}, box = document.createElement('textarea');
  function plain(v) { v = String(v); if (v.indexOf('&') < 0) return v; box.innerHTML = v; return box.value; }
  function daysTo(day) { return Math.round((Date.parse(day) - Date.parse(today())) / 864e5); }
  function unpack(r, cats, closed) {
    var type = r[2] ? '現貨' : '預購', vs = (r[10] || []).map(function (v) { return { name: v[0], price: v[1], detail: v[2] }; });
    // 資料產生後才跨過結單日的商品，也要當成已結單
    var isClosed = closed || (!r[2] && !!r[5] && r[5] < today());
    var name = plain(r[1]), cat = F.category(r[0], cats[r[3]], r[8], name), works = F.works(name, r[8]), maker = F.maker(name), kind = F.kind(name);
    var noEnd = !r[2] && F.noEnd(name, r[8]), left = !isClosed && !r[2] && !noEnd && r[5] ? daysTo(r[5]) : null;
    var d = String(r[14] || ''), created = d.length === 8 && d < '99999999' ? d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6) : '';
    var age = created ? -daysTo(created) : (r[14] ? 0 : 999);
    return {
      id: r[0], name: name, type: r[2] ? '直購' : '預購', category: cat, price: r[4], closeDate: r[5],
      image: r[6], isNew: age <= 7, tags: r[8], stock: r[9], variants: vs, hasVariants: vs.length > 0, inquiry: !!r[11], pinned: !!r[12],
      isClosed: isClosed, canOrder: !isClosed && !r[11] && (r[9] === null || r[9] > 0),
      row: r[13] || 0, day: r[14] || 0, release: r[15] || '', rank: r[16] || 0, noEnd: noEnd, left: left,
      closing: left !== null && left >= 0 && left <= 3, works: works, maker: maker, kind: kind,
      find: (name + ' ' + cat + ' ' + r[8] + ' ' + type + ' ' + works.join(' ') + ' ' + maker + ' ' + kind).toLowerCase()
    };
  }
  function byShelf(a, b) { return (b.pinned - a.pinned) || (b.rank - a.rank) || (b.day - a.day) || (b.row - a.row); }
  function learn(rows) { rows.forEach(function (r) { if (r.length > 13) seen[r[0]] = r.slice(13); }); }
  var logo = null;
  function setOpen(d) {
    learn(d.open);
    // LOGO 用倉庫裡的那一份；店家剛換網址、還沒同步時才直接用原網址
    if (d.logo) logo = d.logo;
    if (logo && d.shop.logoUrl === logo.src) d.shop = Object.assign({}, d.shop, { logoUrl: DATA + logo.file });
    db.meta = { rev: d.rev, shop: d.shop, categories: d.categories, closedCount: d.closedCount != null ? d.closedCount : (d.closed || []).length };
    db.open = d.open.map(function (r) { return unpack(r, d.categories, false); }).sort(byShelf);
  }
  function setClosed(rows, cats) { learn(rows); db.closed = rows.map(function (r) { return unpack(r, cats, true); }).sort(byShelf); }
  function setLive(d) { setOpen(d); setClosed(d.closed, d.categories); }

  function file(name) {
    if (!waiting[name]) {
      waiting[name] = fetch(DATA + name + '.json').then(function (r) { if (!r.ok) throw new Error('no file'); return r.json(); })
        .catch(function (e) { delete waiting[name]; throw e; });
    }
    return waiting[name];
  }
  function info(x) { seen[x.id] = [Number(x.rowOrder) || 0, Number(String(x.createdAt || '').replace(/\D/g, '').slice(0, 8)) || 0, x.estimatedRelease || '', Number(x.sort) || 0]; }
  /* 後端匯出的資料沒有上架順序。以前一頁一頁問主站（一次 5 秒），問完才顯示，一次上架兩三百件就要多等半分鐘。
     現在先顯示：不知道順序的一定是剛上架的，直接排最前面；順序另外在背景補。 */
  function addOrder(d) {
    var had = Object.keys(seen).length > 0;
    var put = function (day) { return function (r, i) { return r.slice(0, 13).concat(seen[r[0]] || [day ? 1e6 + i : 1e6 - i, day, '', 0]); }; };
    d.open = d.open.map(put(had ? 99999999 : 0)); d.closed = d.closed.map(put(0));
    return d;
  }
  function learnOrder(d) {
    var had = Object.keys(seen).length > 0, page = 0;
    function lacking() { return d.open.filter(function (r) { return !seen[r[0]]; }).length; }
    function more() {
      if (!had || !lacking() || page >= 6) return Promise.resolve();
      return post('getPublicV283ShopLite', [{ offset: 48 * page++, limit: 48, sort: 'new' }], 45).then(function (p) {
        p.items.forEach(info);
        return p.hasMore ? more() : null;
      });
    }
    if (!had || !lacking()) return Promise.resolve(false);
    // 主站的新品檔每次更新都有 240 件的順序，一次就拿得到；還缺的才問後端
    return fetch(C.head || '../shop-head-v281105.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { items: [] }; }).then(function (h) { h.items.forEach(info); }).catch(function () {})
      .then(more).catch(function () {}).then(function () { return true; });
  }
  function live() {
    return post('getWhiteLabelExportV281223', [SLUG], 90).then(function (d) {
      var raw = { open: d.open, closed: d.closed };
      setLive(addOrder(d));
      learnOrder(raw).then(function (changed) {
        // 順序補好後只存起來，下次打開就是對的；客人正在看的清單不要突然重排
        if (changed) { d.open = raw.open; d.closed = raw.closed; addOrder(d); }
        save(d);
      });
      return d;
    });
  }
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
        if (d && d.rev === r.rev && d.open[0] && d.open[0].length > 13 && d.shop && d.shop.slug === SLUG) { setLive(d); return; }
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
        // 從分享連結打開的商品可能已經結單
        return q.deep && !db.open.some(function (x) { return want[x.id]; }) ? needClosed() : null;
      }).then(function () {
        var hit = db.open.concat(db.closed || []).filter(function (x) { return want[x.id]; });
        return { ok: true, items: hit };
      });
    }
    var mode = q.mode || 'open';
    return needOpen().then(function () { return mode === 'open' ? null : needClosed(); }).then(function () {
      var expired = db.open.filter(function (x) { return x.isClosed; });
      var open = db.open.filter(function (x) { return !x.isClosed; });
      var scoped = mode === 'open' ? open : (mode === 'closed' ? expired.concat(db.closed) : open.concat(expired, db.closed));
      var words = String(q.q || '').toLowerCase().split(/\s+/).filter(Boolean);
      var tests = {
        category: function (x) { var c = q.category; return !c || (c === 'new' ? x.isNew : c === 'direct' ? x.type === '直購' : c === 'closing' ? x.closing : x.category === c); },
        work: function (x) { return !q.work || x.works.indexOf(q.work) >= 0; },
        kind: function (x) { return !q.kind || x.kind === q.kind; },
        maker: function (x) { return !q.maker || x.maker === q.maker; },
        close: function (x) { return !q.close || (x.left !== null && x.closeDate === q.close); }
      }, names = Object.keys(tests);
      var facets = { category: { '': 0, 'new': 0, direct: 0, closing: 0 }, work: {}, kind: {}, maker: {}, close: {} };
      function add(o, k) { if (k) o[k] = (o[k] || 0) + 1; }
      // 每一組的件數，都是「套用其他條件之後」還剩幾件，點下去不會撲空
      var list = scoped.filter(function (x) {
        for (var w = 0; w < words.length; w++) if (x.find.indexOf(words[w]) < 0) return false;
        var miss = '', n = 0;
        for (var i = 0; i < names.length; i++) if (!tests[names[i]](x)) { miss = names[i]; if (++n > 1) return false; }
        if (!n || miss === 'category') { var c = facets.category; c['']++; if (x.isNew) c['new']++; if (x.type === '直購') c.direct++; if (x.closing) c.closing++; add(c, x.category); }
        if (!n || miss === 'work') x.works.forEach(function (k) { add(facets.work, k); });
        if (!n || miss === 'kind') add(facets.kind, x.kind);
        if (!n || miss === 'maker') add(facets.maker, x.maker);
        if ((!n || miss === 'close') && x.left !== null) add(facets.close, x.closeDate);
        return !n;
      });
      var s = q.sort, far = function (x) { return x.left === null ? '9999' : x.closeDate; };
      var key = s === 'priceAsc' ? function (a, b) { return a.price - b.price; } : s === 'priceDesc' ? function (a, b) { return b.price - a.price; }
        : s === 'close' ? function (a, b) { return far(a) < far(b) ? -1 : (far(a) > far(b) ? 1 : 0); } : null;
      if (key) list.sort(function (a, b) { return a.isClosed !== b.isClosed ? (a.isClosed ? 1 : -1) : key(a, b); });
      var off = q.offset || 0, lim = q.limit || 40, shown = {};
      // 分類圖示：用該分類最新一件商品的照片
      open.forEach(function (x) { if (!shown[x.category]) shown[x.category] = x.image; if (x.closing && !shown.closing) shown.closing = x.image; if (x.type === '直購' && !shown.direct) shown.direct = x.image; });
      return {
        ok: true, shop: db.meta.shop, items: list.slice(off, off + lim), offset: off, total: list.length, hasMore: off + lim < list.length,
        counts: { open: open.length, closed: expired.length + db.meta.closedCount, all: db.open.length + db.meta.closedCount }, facets: facets, covers: shown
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

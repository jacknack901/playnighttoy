#!/usr/bin/env python3
"""Rebuild the storefront's static data from the public shop API.

Run by .github/workflows/refresh-storefront.yml. It reads the same anonymous endpoint the
pages use, so it needs no secret. Every output is checked before it is written; a part that
fails its check is skipped, the published copy stays, and the run ends non-zero.

  python3 tools/refresh_catalogue.py          new products only (about 15 requests)
  python3 tools/refresh_catalogue.py --quick  only the just-changed products and the kuji lists (about 20 seconds)
  python3 tools/refresh_catalogue.py --full   every product, to pick up edits and removals
"""
import html
import json
from urllib.parse import quote
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

FULL, HEAD, CLOSING, SHOP = 'shop-full-v281105.json', 'shop-head-v281105.json', 'closing-products-v281129.json', 'shop.html'
HEAD_N, PAGE, STATIC_CARDS = 240, 48, 12
URL = re.search(r'https://script\.google\.com/macros/s/[\w-]+/exec', open('config.js', encoding='utf-8').read()).group(0)
TW = timezone(timedelta(hours=8))
CENTER = re.compile(r'pokemoncenter-online\.com|pok[eé]mon\s*center|寶可夢中心', re.I)  # normalizePokemonCategoryV281217()
NO_DEADLINE = re.compile(r'寶可夢|pok[eé]mon|ポケモン|淘寶|淘宝|taobao', re.I)               # isNoDeadlineProductV281029()
IPS = [('寶可夢', ['寶可夢', 'pokemon', 'pokémon', '皮卡丘']), ('航海王', ['航海王', '海賊王', 'one piece', '魯夫', '索隆', '香吉士']),
       ('七龍珠', ['七龍珠', 'dragon ball', '悟空']), ('三麗鷗', ['三麗鷗', 'sanrio', '大耳狗', '酷洛米']),
       ('戰鬥陀螺', ['beyblade', '戰鬥陀螺']), ('Re:ZERO', ['re:zero', '從零開始'])]                 # getIp()


def stamp():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')


def dump(name, data):
    with open(name, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))


def call(action, args=(), tries=4):
    qs = urllib.parse.urlencode({'bridge': 'jsonp', 'callback': 'cb', 'action': action, 'args': json.dumps(list(args))})
    last = None
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(URL + '?' + qs, timeout=60) as r:
                body = r.read().decode('utf-8')
            payload = json.loads(body[body.index('{', body.index('cb')):body.rindex('}') + 1])
            if not payload.get('ok'):
                raise RuntimeError(payload.get('error'))
            return payload['data']
        except Exception as e:  # Apps Script fails intermittently; back off and retry.
            last = e
            time.sleep(3 * (attempt + 1))
    raise RuntimeError(f'{action} {args}: {last}')


def page(offset):
    return call('getPublicV283ShopLite', [{'offset': offset, 'limit': PAGE, 'sort': 'new', 'q': '', 'category': '', 'ip': '', 'mode': 'all'}])


def rows(*pages):
    return {str(p['id']): p for d in pages for p in d['items'] if p.get('id') and p.get('name')}


def fetch_products(known, full):
    """Return (products by id, True when the list is complete)."""
    first = page(0)
    total = int(first['total'])
    if not full:
        live, d = rows(first), first
        while any(i not in known for i in rows(d)) and d.get('hasMore') and len(live) < 1500:
            d = page(int(d['nextOffset']))
            live.update(rows(d))
        merged = dict(known)
        merged.update(live)
        if len(merged) == total:
            return live, False
        print(f'count differs (have {len(merged)}, backend {total}): reading everything')
    with ThreadPoolExecutor(3) as pool:
        live = rows(first, *pool.map(page, range(PAGE, total, PAGE)))
    # Rows can shift by one while paging, so allow a tiny shortfall but nothing larger.
    if len(live) < total * 0.995 or len(live) < len(known) * 0.8:
        raise RuntimeError(f'refusing to publish: got {len(live)} of {total} (published now: {len(known)})')
    return live, True


def sign_hash(value, size):
    """shopHashV281232_() in Code.gs: FNV-1a over UTF-16 units, base 36."""
    h, raw = 2166136261, str(value).encode('utf-16-le')
    for i in range(0, len(raw), 2):
        h = ((h ^ (raw[i] | raw[i + 1] << 8)) * 16777619) & 0xffffffff
    out = ''
    while h:
        h, r = divmod(h, 36)
        out = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + out
    return ('0000000' + (out or '0'))[-size:]


def content_key(p):
    num = lambda v: format(float(v or 0), '.15g')
    s = lambda k: '' if p.get(k) in (None, False) else str(p[k])
    return '|'.join([s('name'), num(p.get('price')), s('closeDate'), s('status'), s('type'), s('imageUrl'), s('tags'), num(p.get('sort'))])


def fetch_changed(known):
    """Read only what differs, by the backend's 12-character signature per product.

    Returns (products read, ids no longer sold), or None when a full read is the safer choice.
    """
    sign = call('getPublicShopSignatureV281232')['sign']
    want = {sign[i:i + 7]: sign[i + 7:i + 12] for i in range(0, len(sign), 12)}
    have = {sign_hash(i, 7): i for i in known}
    gone = [i for h, i in have.items() if h not in want]
    stale = [i for h, i in have.items() if h in want and sign_hash(content_key(known[i]), 5) != want[h]]
    fresh = {h for h in want if h not in have}
    print(f'signature: {len(want)} on sale, {len(fresh)} new, {len(stale)} edited, {len(gone)} removed')
    if len(want) < len(known) * 0.8 or len(stale) > 1000 or len(fresh) > 1500:
        return None
    live, offset = {}, 0
    while fresh and offset < 2400:
        d = page(offset)
        for i, p in rows(d).items():
            if sign_hash(i, 7) in fresh:
                live[i] = p
                fresh.discard(sign_hash(i, 7))
        if not d.get('hasMore'):
            break
        offset = int(d['nextOffset'])
    if fresh:
        print(f'{len(fresh)} new products not among the newest: reading everything')
        return None
    ask = lambda ids: call('getPublicV283ShopLite', [{'ids': ids, 'offset': 0, 'limit': PAGE, 'sort': 'new', 'mode': 'all'}])
    with ThreadPoolExecutor(3) as pool:
        for d in pool.map(ask, [stale[i:i + PAGE] for i in range(0, len(stale), PAGE)]):
            live.update({i: p for i, p in rows(d).items() if i in known})
    return live, gone


def text(p, *keys):
    return ' '.join(str(p.get(k) or '') for k in keys)


def is_center(p):
    return str(p['id']).upper().startswith('SHOP-PC-') or bool(CENTER.search(text(p, 'tags', 'note')))


def classify(items):
    """Set each category from the product name, with the one rule list in vendor/facets.js."""
    js = "global.window={};require('./vendor/facets.js');let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.stringify(JSON.parse(s).map(x=>window.WLS_FACETS.sort(x[0],x[1],x[2])))))"
    out = subprocess.run(['node', '-e', js], input=json.dumps([[p.get('name'), p.get('category'), p.get('tags')] for p in items]), capture_output=True, text=True, check=True, timeout=120).stdout
    for p, c in zip(items, json.loads(out)):
        p['category'] = c


def shown_category(p):
    return '寶可夢' if is_center(p) else p.get('category') or ''


def shown_ip(p):
    if p.get('ip'):
        return p['ip']
    if is_center(p):
        return '寶可夢'
    t = text(p, 'tags', 'name').lower()
    return next((n for n, ks in IPS if any(k in t for k in ks)), '')


def is_recent(p):
    """On the shelf for at most seven days: shopIsNewV281223() in the shop script."""
    try:
        return (datetime.now(TW).date() - datetime.strptime(str(p.get('createdAt'))[:10], '%Y-%m-%d').date()).days <= 7
    except ValueError:
        return False


def shelf_counts(items):
    """Numbers and pictures for the shop's category tiles and closing dates (orderable products only)."""
    cats, dates, covers = {'': len(items)}, {}, {}
    for p in items:
        keys = ['寶可夢中心' if is_center(p) else p.get('category') or '周邊']
        keys += ['new'] if is_recent(p) else []
        keys += ['direct'] if re.search('現貨|直購', str(p.get('type') or '')) else []
        left = None if no_deadline(p) else days_left(p)
        keys += ['closing'] if left is not None and left <= 3 else []
        if left is not None:
            dates[p['closeDate']] = dates.get(p['closeDate'], 0) + 1
        m = re.search(r'[?&]id=([\w-]+)', p.get('imageUrl') or '')
        for k in keys:
            cats[k] = cats.get(k, 0) + 1
            row = int(p.get('rowOrder') or 0)
            if m and k != 'new' and row > covers.get(k, (-1, ''))[0]:
                covers[k] = (row, m.group(1))
    return {'cats': cats, 'dates': dates, 'covers': {k: v[1] for k, v in covers.items()}}


def no_deadline(p):
    return bool(NO_DEADLINE.search(text(p, 'ip', 'tags', 'name', 'type'))) or is_center(p)


def days_left(p):
    try:
        return (datetime.strptime(str(p.get('closeDate')), '%Y-%m-%d').date() - datetime.now(TW).date()).days
    except ValueError:
        return None


def is_open(p):
    if p.get('isClosed') or p.get('enabled') is False or re.search('已結單|下架|關閉|停售|售完', str(p.get('status') or '')):
        return False
    return no_deadline(p) or days_left(p) is None or days_left(p) >= 0


def card(p, eager):
    """Same markup as productCard() in the shop script, for the cards in shop.html."""
    e = lambda v: html.escape(str(v or ''), quote=True)
    pid, name = e(p['id']), e(p['name'])
    m = re.search(r'[?&]id=([\w-]+)', p.get('imageUrl') or '')
    ph = '<span class="media-placeholder-mark">PN</span><small>PLAY NIGHT TOY</small></div>'
    load = 'loading="eager" fetchpriority="high"' if eager else 'loading="lazy" fetchpriority="low"'
    img = (f'<img {load} decoding="async" width="400" height="400" src="https://lh3.googleusercontent.com/d/{m.group(1)}=w400" alt="{name}" '
           f'onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="media-placeholder" hidden="">{ph}') if m else f'<div class="media-placeholder">{ph}'
    n, date = days_left(p), ''
    if no_deadline(p):
        kind, label = 'open', '開放購買'
    elif n is None:
        kind, label = 'pending', '結單日待公布'
    else:
        kind, label = ('today', '今日結單') if n == 0 else ('urgent', '明日結單') if n == 1 else ('urgent', f'剩 {n} 天') if n <= 3 else ('soon', f'剩 {n} 天') if n <= 14 else ('normal', '結單日')
        d = datetime.strptime(p['closeDate'], '%Y-%m-%d')
        date = f'<strong>{d:%m/%d}（{"一二三四五六日"[d.weekday()]}）</strong>'
    r = str(p.get('estimatedRelease') or '').strip()
    rm = re.fullmatch(r'(\d{4})[-/.](\d{1,2})', r)
    stock = not r and re.search('現貨|直購', text(p, 'type', 'tags'))
    short = f'{rm.group(1)}/{int(rm.group(2)):02d}' if rm else e(r) or ('現貨' if stock else '待公布')
    pill = '新品預購' if p.get('isNew') else p.get('type') or shown_category(p) or '商品'
    if re.search('現貨|直購', str(p.get('type') or '')):
        pill = '現貨'
    ask = '問價' in str(p.get('tags') or '') or not float(p.get('price') or 0) > 0  # same rule as ask-v281299.js
    buy = f'<button class="card-cart-btn" type="button" data-cart="{pid}">加入購物車</button>'
    ship = str(p.get('buyUrl') or '')
    if ship.startswith('https://') and re.search('現貨|直購', str(p.get('type') or '')):
        buy += f'<a class="card-cart-btn buy-ship" href="{e(ship)}" target="_blank" rel="noopener noreferrer">賣貨便下單</a>'
    if ask:
        msg = f"你好，我想問這個商品的價格：\n{p['name']}\n商品編號：{p['id']}"
        buy = f'<a class="card-cart-btn ask-btn" href="https://line.me/R/oaMessage/%40716hgtgt/?{quote(msg)}" target="_blank" rel="noopener noreferrer" data-ask="{e(msg)}">LINE 問價</a>'
    meta = ' · '.join(x for x in (shown_ip(p), shown_category(p), p.get('type')) if x)
    return (f'<article class="product-card " data-product-id="{pid}"><button class="fav-btn " data-fav="{pid}" aria-label="收藏">♡</button>'
            f'<button class="product-open" type="button" data-product-open="{pid}"><div class="product-media">{img}<span class="pill {"pink" if p.get("isNew") else ""}">{e(pill)}</span></div>'
            f'<div class="product-body"><div class="product-name">{name}</div><div class="product-meta">{e(meta)}</div>'
            f'<div class="product-close {kind} "><span class="product-close-label">{label}</span>{date}</div>'
            f'<div class="product-release{"" if r or stock else " pending"}" style="display:flex;align-items:center;gap:6px;margin-top:7px;font-size:12px;color:#53657d"><span aria-hidden="true">📅</span><span>預計上市</span><strong style="color:{"#24364f" if r or stock else "#9a7b42"}">{short}</strong></div>'
            f'<div class="price">{"價格請洽詢" if ask else f"NT$ {int(float(p.get('price') or 0) + .5):,}"}</div></div></button>'
            f'<div class="product-card-actions">{buy}</div></article>')


def write_static_cards(items):
    page_html = open(SHOP, encoding='utf-8').read()
    start = page_html.find('<article', page_html.find('id="shopGrid"'))
    end = page_html.find('</div><div class="load-more">', start)
    if min(start, end) < 0:
        raise RuntimeError('shop.html: product grid not found, static cards left as they are')
    cards = '\n'.join(card(p, i < 4) for i, p in enumerate(items[:STATIC_CARDS]))
    updated = page_html[:start] + cards + '\n' + page_html[end:]
    if updated != page_html:
        open(SHOP, 'w', encoding='utf-8').write(updated)


def refresh_products(full):
    old = json.load(open(FULL, encoding='utf-8'))
    known = {str(p['id']): p for p in old['items']}
    # A new backend build can add fields to every product: read them all once.
    build = page(0).get('build') or old.get('build') or ''
    # The signature does not cover every field (release month, category), so read everything twice a day too.
    full = full or build != (old.get('build') or '') or time.time() - json.load(open(HEAD, encoding='utf-8')).get('fullAt', 0) > 43200
    gone, part = [], None
    if not full:
        try:
            part = fetch_changed(known)
        except Exception as e:
            print('signature check skipped:', e)
    if part:
        (live, gone), complete = part, False
    else:
        live, complete = fetch_products(known, full)
    classify(list(live.values()))
    left = set(gone)
    result = {} if complete else {i: p for i, p in known.items() if i not in left}
    for pid, p in live.items():
        merged = dict(known.get(pid, {}))
        # Backends before 28.12.70 omit the release month; keep the one already published.
        merged.update({k: v for k, v in p.items() if k != 'driveFileId' and not (k == 'estimatedRelease' and not v)})
        result[pid] = merged
    added = sum(1 for i in result if i not in known)
    removed = sum(1 for i in known if i not in result)
    changed = sum(1 for i, p in result.items() if i in known and p != known[i])
    print(f'products: {len(result)} (added {added}, removed {removed}, changed {changed})')
    is_closed = lambda p: not is_open(p)
    items = sorted(result.values(), key=lambda p: (float(p.get('sort') or 0), str(p.get('createdAt') or ''), int(p.get('rowOrder') or 0)), reverse=True)
    items.sort(key=is_closed)  # stable: open products first, as localProductSort() does
    now = stamp()
    # isClosing() shows today + 3 days; one more covers a file that is read after midnight.
    closing = sorted((p for p in items if not no_deadline(p) and is_open(p) and days_left(p) is not None and days_left(p) <= 4), key=lambda p: p['closeDate'])
    dump(CLOSING, {'version': 'auto', 'generatedAt': now, 'total': len(closing), 'items': closing})
    write_static_cards(items)
    # The head file is small and its counts change with the date, so it is written every time.
    # The full file is 4 MB: only when a product changed, or the repository would balloon.
    meta = {k: v for k, v in old.items() if k != 'items'}
    meta.update(build=build, catv=1, tier='full', generatedAt=now, sourceModifiedAt=now, total=len(items), categories=sorted({shown_category(p) for p in items} - {''}))
    meta['fullAt'] = int(time.time()) if complete else json.load(open(HEAD, encoding='utf-8')).get('fullAt', 0)
    meta['counts'] = {
        'all': len(items),
        'open': len(items) - sum(map(is_closed, items)),
        'closed': sum(map(is_closed, items)),
        'new': sum(1 for p in items if is_recent(p)),
        'closing': sum(1 for p in closing if days_left(p) <= 3),
        'direct': sum(1 for p in items if re.search('現貨|直購', str(p.get('type') or ''))),
        'long': sum(1 for p in items if p.get('isLongTerm')),
    }
    meta['counts'].update(shelf_counts([p for p in items if not is_closed(p)]))
    if added or removed or changed:
        dump(FULL, dict(meta, items=items))
    dump(HEAD, dict(meta, tier='head', nextOffset=HEAD_N, items=items[:HEAD_N]))


DETAIL_FIELDS = ('id', 'publicCode', 'name', 'price', 'imageUrl', 'updatedAt', 'remainingDraws', 'soldDraws', 'totalDraws',
                 'majorOriginal', 'majorRemaining', 'majorRate', 'lastPrizeExists', 'lastPrizeGiven', 'promotions')
PRIZE_FIELDS = ('grade', 'name', 'imageUrl', 'originalQty', 'qty', 'totalQty', 'remainingQty', 'probability', 'major', 'lastPrize', 'given', 'sold', 'status')


def kuji_details(sets):
    """Prize list of every public set, keyed by public code, for the 查看配率 window.

    A set is only read again when its list entry changed, or once a day. Named fields only:
    whatever else the API may add to its answer is never copied into a public file.
    """
    try:
        old = json.load(open('snapshot/kuji-details.json', encoding='utf-8'))['data']['items']
    except (OSError, ValueError, KeyError):
        old = {}
    now = time.time()

    def one(s):
        code, mark = s['publicCode'], [s.get('updatedAt'), s.get('remainingDraws'), s.get('majorRemaining'), s.get('lastPrizeGiven')]
        kept = old.get(code)
        if kept and kept.get('mark') == mark and now - kept.get('at', 0) < 86400:
            return code, kept
        try:
            d = call('getPublicKuji', [code], tries=3)
            prizes = d.get('prizes')
            if not isinstance(prizes, list) or not prizes:
                return code, None
            data = {k: d[k] for k in DETAIL_FIELDS if k in d}
            data['prizes'] = [{k: p[k] for k in PRIZE_FIELDS if k in p} for p in prizes]
            return code, {'at': int(now), 'mark': mark, 'data': data}
        except Exception as e:
            print(f'::warning::kuji {code}: {e}')
            return code, kept

    todo = [s for s in sets if s.get('publicCode') and str(s.get('publicMode') or 'normal') != 'group']
    with ThreadPoolExecutor(3) as pool:
        got = {c: v for c, v in pool.map(one, todo) if v}
    print(f'kuji details: {len(got)}/{len(todo)}')
    return {'items': got}


def save(name, source, data):
    dump(f'snapshot/{name}', {'schema': 'wanye-snapshot-1', 'ok': True, 'source': source, 'generatedAt': stamp(), 'data': data})
    print('snapshot:', name, flush=True)


def items_of(action, args=()):
    d = call(action, args)
    if not isinstance(d.get('items'), list):
        raise RuntimeError(f'{action}: no list in the answer')
    return d


def recent_items(name):
    """上一份快照有幾筆。超過 24 小時的不算，免得真的賣完了還一直留著。"""
    try:
        old = json.load(open(f'snapshot/{name}', encoding='utf-8'))
        made = datetime.fromisoformat(old['generatedAt'].replace('Z', '+00:00'))
        age = (datetime.now(timezone.utc) - made).total_seconds()
        return len(old['data']['items']) if age < 86400 else 0
    except (OSError, ValueError, KeyError, TypeError):
        return 0


def refresh_quick():
    """上架檔：剛改過的商品、一番賞、線上抽、今日優惠。只問後台 7 次，商品一變就跑，約 1 分鐘上線。

    這幾個檔只有這裡寫。慢的那一段（整份商品檔、配率明細）不可以碰，不然會用舊的蓋掉新的。
    """
    os.makedirs('snapshot', exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        ask = {k: pool.submit(items_of, a, v) for k, a, v in (
            ('news', 'getPublicShopNewsV281446', ['']), ('online', 'getPublicOnlineKujiListV27180', []),
            ('japan', 'getPublicJapanOnlineProxyListV27276', []), ('lite', 'getPublicV283KujiLite', []), ('kuji', 'getPublicKujiList', []))}
        ask['deals'] = pool.submit(call, 'getDealsV281446')
        ask['timed'] = pool.submit(call, 'getTimedListV281244')
    failed = []

    def part(name, job):
        try:
            job()
        except Exception as e:
            failed.append(name)
            print(f'::error::{name}: {e}')

    def news():
        d = ask['news'].result()
        save('shop-news.json', 'getPublicShopNewsV281446', {k: d.get(k) for k in ('ok', 'items', 'gone', 'total')})

    def sets():
        online = ask['online'].result()['items']
        ids = {str(x.get('kujiId')) for x in online if x.get('kujiId')}

        def shelf(d):   # 線上抽賞在賣的套組不放進一番賞配率
            d['items'] = [x for x in d['items'] if str(x.get('publicMode') or '') == 'group' or str(x.get('id') or x.get('kujiId') or '') not in ids]
            return d

        save('online-realtime.json', 'online+japan', {'ok': True, 'regular': online, 'japan': ask['japan'].result()['items']})
        lite, kuji = shelf(ask['lite'].result()), shelf(ask['kuji'].result())
        for name, d in (('kuji-lite.json', lite), ('kuji-list.json', kuji)):   # 兩份都先檢查，才不會只換掉一份
            if not d['items'] and recent_items(name) >= 5:
                raise RuntimeError(f'{name}: 後台突然回傳 0 套，保留上一份（最多 24 小時）。請檢查「商品庫存」是否出現 #REF!')
        save('kuji-lite.json', 'getPublicV283KujiLite', lite)
        # Payment details are always read live, never from a file that may be an hour old.
        kuji.pop('paymentBank', None)
        save('kuji-list.json', 'getPublicKujiList', kuji)

    part('shop news', news)
    part('kuji', sets)
    part('deals', lambda: save('deals.json', 'getDealsV281446', ask['deals'].result()))
    part('timed', lambda: save('timed-list.json', 'getTimedListV281244', ask['timed'].result()))   # 首頁第一區的頑夜抽
    return failed


def refresh_snapshots():
    """慢的部分：每一套的配率明細、首頁、比賽。一番賞名單用 refresh_quick() 剛寫好的那一份。"""
    kuji = json.load(open('snapshot/kuji-list.json', encoding='utf-8'))['data']
    save('kuji-details.json', 'getPublicKuji', kuji_details(kuji['items']))
    save('home-lite.json', 'getPublicV283HomeLite', call('getPublicV283HomeLite'))
    try:  # 陀螺比賽：後端還沒有這個功能時就略過
        cups = call('getTopCupV281279', ['', ''], tries=2)
        if not cups.get('fl'):  # 舊版後端還不會隱藏，先在這裡拿掉
            cups['list'] = [x for x in cups.get('list') or [] if x.get('id') not in ('CUP-20261225162943-FA4088EF', 'CUP-20261225214406-E6F54BC4')]
            cups['season'] = None
        cups['list'] = [x for x in cups.get('list') or [] if x.get('id') != 'CUP-20261226201002-A7BEBFDA']  # 店家刪掉的
        save('cup-list.json', 'getTopCupV281279', cups)
    except RuntimeError as e:
        print('cup list skipped:', e)


def redo_cards():
    """Put the static cards back into a newer shop.html, from the head file this run made."""
    write_static_cards(json.load(open(HEAD, encoding='utf-8'))['items'])


def main():
    if '--cards' in sys.argv:
        return redo_cards()
    if '--quick' in sys.argv:
        sys.exit(1 if refresh_quick() else 0)
    failed = []
    for name, job in (('snapshots', refresh_snapshots), ('products', lambda: refresh_products('--full' in sys.argv))):
        try:
            job()
        except Exception as e:
            failed.append(name)
            print(f'::error::{name}: {e}')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()

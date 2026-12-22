#!/usr/bin/env python3
"""Rebuild the storefront's static catalogue from the public shop API.

Reads the same public, anonymous endpoint that the shop page itself uses, so it needs no
secret. Writes shop-full-v281105.json and shop-head-v281105.json only when the result
passes the sanity checks below; otherwise it exits non-zero and leaves both files alone.
"""
import json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

FULL, HEAD, HEAD_N, PAGE = 'shop-full-v281105.json', 'shop-head-v281105.json', 240, 48
URL = re.search(r'https://script\.google\.com/macros/s/[\w-]+/exec', open('config.js', encoding='utf-8').read()).group(0)


# Same rule as normalizePokemonCategoryV281217() in the shop script.
CENTER = re.compile(r'pokemoncenter-online\.com|pok[eé]mon\s*center|寶可夢中心', re.I)
POKEMON = re.compile(r'寶可夢|pok[eé]mon|ポケモン', re.I)


def text(p):
    return ' '.join(str(p.get(k) or '') for k in ('id', 'name', 'type', 'ip', 'tags', 'note'))


def shown_category(p):
    if str(p['id']).upper().startswith('SHOP-PC-') or CENTER.search(f"{p.get('tags') or ''} {p.get('note') or ''}"):
        return '寶可夢'
    return p.get('category') or ''


def page(offset):
    args = [{'offset': offset, 'limit': PAGE, 'sort': 'new', 'q': '', 'category': '', 'ip': '', 'mode': 'all'}]
    qs = urllib.parse.urlencode({'bridge': 'jsonp', 'callback': 'cb', 'action': 'getPublicV283ShopLite', 'args': json.dumps(args)})
    last = None
    for attempt in range(4):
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
    raise RuntimeError(f'offset {offset}: {last}')


def main():
    old = json.load(open(FULL, encoding='utf-8'))
    known = {str(p['id']): p for p in old['items']}
    first = page(0)
    total = int(first['total'])
    offsets = list(range(PAGE, total, PAGE))
    with ThreadPoolExecutor(4) as pool:
        pages = [first] + list(pool.map(page, offsets))
    live = {}
    for d in pages:
        for p in d['items']:
            if p.get('id') and p.get('name'):
                live.setdefault(str(p['id']), p)
    # Rows can shift by one while paging, so allow a tiny shortfall but nothing larger.
    if len(live) < total * 0.995 or len(live) < len(known) * 0.8:
        sys.exit(f'refusing to publish: got {len(live)} of {total} (published now: {len(known)})')
    items = []
    for pid, p in live.items():
        merged = dict(known.get(pid, {}))
        merged.update(p)
        merged.pop('driveFileId', None)  # already part of imageUrl; dropping it saves ~10% of the file
        if not merged.get('estimatedRelease') and known.get(pid, {}).get('estimatedRelease'):
            merged['estimatedRelease'] = known[pid]['estimatedRelease']
        items.append(merged)
    items.sort(key=lambda p: (float(p.get('sort') or 0), str(p.get('createdAt') or ''), int(p.get('rowOrder') or 0)), reverse=True)
    added = [i for i in live if i not in known]
    removed = [i for i in known if i not in live]
    changed = sum(1 for i, p in live.items() if i in known and any(known[i].get(k) != v for k, v in p.items() if k != 'driveFileId'))
    print(f'live={len(live)}/{total} added={len(added)} removed={len(removed)} changed={changed}')
    if not (added or removed or changed):
        return
    now = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    meta = {k: v for k, v in old.items() if k != 'items'}
    meta.update(generatedAt=now, sourceModifiedAt=now, total=len(items), categories=sorted({shown_category(p) for p in items} - {''}))
    now_tw = datetime.now(timezone(timedelta(hours=8)))
    closing_days = {(now_tw + timedelta(days=n)).strftime('%Y-%m-%d') for n in range(4)}  # today + 3, as isClosing() does
    meta['counts'] = {
        'all': len(items),
        'new': sum(1 for p in items if p.get('isNew')),
        'closing': sum(1 for p in items if p.get('closeDate') in closing_days and not p.get('isClosed') and not POKEMON.search(text(p))),
        'direct': sum(1 for p in items if re.search('現貨|直購', str(p.get('type') or ''))),
        'long': sum(1 for p in items if p.get('isLongTerm')),
    }
    dump = lambda name, d: open(name, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    dump(FULL, dict(meta, items=items))
    dump(HEAD, dict(meta, tier='head', nextOffset=HEAD_N, items=items[:HEAD_N]))


main()

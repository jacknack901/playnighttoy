// 更新白牌商城的商品資料庫：vendor/data/<商城代碼>/open.json、closed.json
// 由 .github/workflows/sync-vendor-shops.yml 每小時執行。讀的是公開 API，不需要金鑰。
// 後台新增的商城會自動加入；停用的商城會移除資料。
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url), dataDir = new URL('vendor/data/', root);
const api = /https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/.exec(await readFile(new URL('config.js', root), 'utf8'))[0];

async function call(action, args = []) {
  let last;
  for (let i = 0; i < 4; i++) {
    try {
      const q = new URLSearchParams({ bridge: 'jsonp', callback: 'cb', action, args: JSON.stringify(args) });
      const res = await fetch(`${api}?${q}`, { signal: AbortSignal.timeout(180000) });
      const text = await res.text(), a = text.indexOf('cb(');
      if (a < 0) throw new Error(`後端回應格式不符（HTTP ${res.status}）`);
      const out = JSON.parse(text.slice(a + 3, text.lastIndexOf(')')));
      if (out.ok) return out.data;
      const e = new Error(out.error || '讀取失敗');
      e.unsupported = /不支援的公開 API|不允許用 GET|is not defined/.test(e.message);
      throw e;
    } catch (e) {
      last = e;
      if (e.unsupported) break;
      if (i < 3) await new Promise(r => setTimeout(r, 4000 * (i + 1)));
    }
  }
  throw last;
}

let slugs;
try {
  slugs = (await call('getWhiteLabelSlugsV281223')).slugs.filter(s => /^[a-z0-9-]{1,40}$/.test(s));
} catch (e) {
  if (!e.unsupported) throw e;
  console.log('::warning::Apps Script 還沒部署 28.12.23b 以上的版本，這次先略過。');
  process.exit(0);
}

// 商品順序跟主站商城一致：排序值 → 上架日 → 表格列號，都是大的在前。
// 後端匯出的資料沒有這些欄位，從主站的商品檔補上；主站檔案還沒收錄的新商品直接問後端。
const mainInfo = new Map();
const learn = p => mainInfo.set(String(p.id), [Number(p.rowOrder) || 0, Number(String(p.createdAt || '').replace(/\D/g, '').slice(0, 8)) || 0, p.estimatedRelease || '', Number(p.sort) || 0]);
try { JSON.parse(await readFile(new URL('shop-full-v281105.json', root), 'utf8')).items.forEach(learn); }
catch (e) { console.log(`::warning::讀不到主站商品檔：${e.message}`); }
async function learnMissing(list) {
  const lacking = () => list.filter(r => !mainInfo.has(r[0])).length;
  for (let offset = 0; offset < 1200 && lacking(); offset += 48) {
    const page = await call('getPublicV283ShopLite', [{ offset, limit: 48, sort: 'new' }]);
    page.items.forEach(learn);
    if (!page.hasMore) break;
  }
  if (lacking()) console.log(`::warning::${lacking()} 件商品查不到上架順序`);
}
const withOrder = (list, unknownDay) => list.map((r, i) => [...r.slice(0, 13), ...(mainInfo.get(r[0]) || (r.length > 13 ? r.slice(13) : [1e6 + i, unknownDay, '', 0]))])
  .sort((a, b) => b[12] - a[12] || b[16] - a[16] || b[14] - a[14] || b[13] - a[13]);

// LOGO 存一份在倉庫，不受圖床擋外連、網址失效影響。
// 店家常貼成「看圖頁面」的網址（例如 uploads.tw/i/…），這時從頁面裡找出真正的圖。
const IMAGE = [['png', b => b.readUInt32BE(0) === 0x89504e47], ['jpg', b => b[0] === 0xff && b[1] === 0xd8], ['gif', b => b.toString('latin1', 0, 4) === 'GIF8'],
  ['webp', b => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP']];
async function fetchLogo(url, hop = 0) {
  const drive = /drive\.google\.com\/(?:file\/d\/|.*[?&]id=)([\w-]+)/.exec(url);
  if (drive) url = `https://lh3.googleusercontent.com/d/${drive[1]}=w400`;
  if (!/^https:\/\//.test(url)) throw new Error('網址不是 https');
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; PlaynightShopSync)', accept: 'image/*,text/html;q=0.8' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 3e6) throw new Error('圖片超過 3 MB');
  const kind = buf.length > 16 && IMAGE.find(([, test]) => test(buf));
  if (kind) return { buf, ext: kind[0] };
  const html = buf.toString('utf8');
  if (hop || !/<html|<!doctype/i.test(html)) throw new Error('不是 PNG、JPG、GIF、WebP 圖片');
  const tags = html.match(/<(?:meta|link)\b[^>]*>/gi) || [];
  const tag = [/(?:property|name)=["']?og:image(?::url|:secure_url)?["'\s]/i, /name=["']?twitter:image/i, /rel=["']?image_src/i].map(re => tags.find(t => re.test(t))).find(Boolean);
  const found = tag && /(?:content|href)=["']([^"']+)/i.exec(tag);
  if (!found) throw new Error('這是網頁，裡面找不到圖片');
  return fetchLogo(new URL(found[1].replace(/&amp;/g, '&'), res.url || url).href, 1);
}
async function syncLogo(dir, slug, src, old) {
  if (!src) return null;
  if (old && old.src === src && await readFile(new URL(old.file, dir)).then(() => true, () => false)) return old;
  try {
    const { buf, ext } = await fetchLogo(src), file = `logo-${createHash('sha1').update(buf).digest('hex').slice(0, 10)}.${ext}`;
    await mkdir(dir, { recursive: true });
    await writeFile(new URL(file, dir), buf);
    console.log(`${slug}：LOGO 已存成 ${file}（${Math.round(buf.length / 1024)} KB）`);
    return { src, file };
  } catch (e) { console.log(`::warning::${slug}：LOGO 讀不到（${e.message}）`); return null; }
}

const rows = a => '[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]';           // 一件一行，看得出改了哪些
const pack = (head, key, list) => JSON.stringify(head).slice(0, -1) + `,"${key}":` + rows(list) + '}\n';
let failed = 0;
for (const slug of slugs) {
  try {
    const dir = new URL(`${slug}/`, dataDir);
    const old = await readFile(new URL('open.json', dir), 'utf8').then(JSON.parse).catch(() => null);
    const oldClosed = await readFile(new URL('closed.json', dir), 'utf8').then(JSON.parse).catch(() => null);
    const same = old && oldClosed && oldClosed.rev === old.rev && (await call('getWhiteLabelRevV281223', [slug])).rev === old.rev;
    const d = same ? { ...old, format: 1, closed: oldClosed.closed } : await call('getWhiteLabelExportV281223', [slug]);
    if (d.format !== 1 || !Array.isArray(d.open) || !Array.isArray(d.closed)) throw new Error('資料格式不符');
    if (old && old.open.length && !d.open.length) throw new Error('抓到 0 件可訂購商品，保留原本的資料');
    await learnMissing(d.open).catch(e => console.log(`::warning::${slug}：讀不到最新上架順序（${e.message}）`));
    d.open = withOrder(d.open, 99999999); d.closed = withOrder(d.closed, 0);
    const logo = await syncLogo(dir, slug, d.shop.logoUrl, old && old.logo);
    if (same && JSON.stringify([d.open, d.closed, logo]) === JSON.stringify([old.open, oldClosed.closed, old.logo || null])) { console.log(`${slug}：沒有變動`); continue; }
    await mkdir(dir, { recursive: true });
    const common = { rev: d.rev, slug, generatedAt: d.generatedAt, categories: d.categories };
    await writeFile(new URL('open.json', dir), pack({ ...common, shop: d.shop, logo, closedCount: d.closed.length }, 'open', d.open));
    await writeFile(new URL('closed.json', dir), pack(common, 'closed', d.closed));
    for (const f of await readdir(dir)) if (f.startsWith('logo-') && f !== logo?.file) await rm(new URL(f, dir));
    console.log(`${slug}：可訂購 ${d.open.length} 件、已結單 ${d.closed.length} 件`);
  } catch (e) {
    failed++;
    console.log(`::error::${slug}：${e.message}`);
  }
}
if (slugs.length) {
  for (const name of await readdir(dataDir).catch(() => [])) {
    if (!slugs.includes(name)) { await rm(new URL(`${name}/`, dataDir), { recursive: true, force: true }); console.log(`${name}：已停用，移除資料`); }
  }
}
process.exitCode = failed ? 1 : 0;

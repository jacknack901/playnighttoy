// 更新白牌商城的商品資料庫：vendor/data/<商城代碼>/open.json、closed.json
// 由 .github/workflows/sync-vendor-shops.yml 每小時執行。讀的是公開 API，不需要金鑰。
// 後台新增的商城會自動加入；停用的商城會移除資料。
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

const rows = a => '[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]';           // 一件一行，看得出改了哪些
const pack = (head, key, list) => JSON.stringify(head).slice(0, -1) + `,"${key}":` + rows(list) + '}\n';
let failed = 0;
for (const slug of slugs) {
  try {
    const dir = new URL(`${slug}/`, dataDir);
    const old = await readFile(new URL('open.json', dir), 'utf8').then(JSON.parse).catch(() => null);
    if (old && (await call('getWhiteLabelRevV281223', [slug])).rev === old.rev) { console.log(`${slug}：沒有變動`); continue; }
    const d = await call('getWhiteLabelExportV281223', [slug]);
    if (d.format !== 1 || !Array.isArray(d.open) || !Array.isArray(d.closed)) throw new Error('資料格式不符');
    if (old && old.open.length && !d.open.length) throw new Error('抓到 0 件可訂購商品，保留原本的資料');
    await mkdir(dir, { recursive: true });
    const common = { rev: d.rev, slug, generatedAt: d.generatedAt, categories: d.categories };
    await writeFile(new URL('open.json', dir), pack({ ...common, shop: d.shop, closedCount: d.closed.length }, 'open', d.open));
    await writeFile(new URL('closed.json', dir), pack(common, 'closed', d.closed));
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

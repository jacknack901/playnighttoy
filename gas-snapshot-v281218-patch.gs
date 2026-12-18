// 頑夜 TOY｜靜態快照產生器 Patch v28.12.18
// ---------------------------------------------------------------------------
// 用途
//   前台每次開頁都要向這支 Apps Script 要資料，而 Apps Script 每次都要現查試算表，
//   客人就得等。這份 patch 讓 Apps Script 定時把「每個頁面一開就要用的資料」算好，
//   直接寫成 JSON 檔推進 GitHub。前台改讀 GitHub Pages 上的靜態檔（CDN，通常
//   100 毫秒內），不必再問後端 —— 這才是真正的秒開。
//
//   這份 patch 不更動任何現有函式，也不碰 doGet / doPost。它只新增幾個獨立函式，
//   由時間觸發器自己跑。就算它整個壞掉，前台仍照舊向後端要資料，不會影響營運。
//
// 安裝步驟
//   1) 把這整個檔案的內容，貼到 Apps Script 專案裡一個「新的」檔案
//      （左側 檔案 → + → 指令碼，命名 snapshot）。不要貼進 Code.gs。
//   2) 到 GitHub 建立一組金鑰：
//      Settings → Developer settings → Personal access tokens → Fine-grained tokens
//      → Generate new token
//        Repository access：Only select repositories → jacknack901/playnighttoy
//        Permissions → Repository permissions → Contents：Read and write
//      產生後把那串 github_pat_... 複製起來（只會顯示一次）。
//   3) 回到 Apps Script：專案設定（齒輪）→ 指令碼屬性 → 新增屬性，加三筆：
//        WANYE_GH_TOKEN   = 剛才那串 github_pat_...
//        WANYE_GH_REPO    = jacknack901/playnighttoy
//        WANYE_GH_BRANCH  = main
//      金鑰只放在這裡，絕對不要寫進程式碼，也不要推進 GitHub。
//   4) 先跑 wanyeSnapshotTestV281218 ——「只試算、不寫入」。
//      執行紀錄會列出每一份資料抓到幾筆、多大、長什麼樣子。
//      把那份紀錄貼給我，我再接前台。
//   5) 確認沒問題後，跑一次 wanyeSnapshotPublishV281218 實際寫入，
//      再跑 wanyeSnapshotInstallTriggerV281218 安裝每 15 分鐘的定時觸發器。
//
// 為什麼是 15 分鐘
//   每寫一次檔案，GitHub Pages 就要重新發佈一次（約 30～60 秒），而 GitHub 對
//   Pages 發佈次數有軟性限制（建議每小時 10 次以內）。15 分鐘＝每小時 4 次，安全。
//   另外本程式會比對內容雜湊，資料沒變就不寫入，不會製造無意義的提交。
//
// 資料會不會太舊
//   快照只負責「讓畫面立刻有東西」。前台拿到快照畫出來之後，仍會在背景向後端要
//   最新資料並覆蓋。所以客人看到的舊資料最多存在一兩秒，抽賞剩餘數不會因此失準。
// ---------------------------------------------------------------------------

var WANYE_SNAPSHOT_DIR_V281218 = 'snapshot';

// 要產生的快照。fns 列出候選函式名稱，依序嘗試，找到哪個能用就用哪個；
// 這樣就算你的 Code.gs 裡函式名稱與我推測的不同，也只會跳過那一份，不會整支掛掉。
function wanyeSnapshotPlanV281218_(){
  return [
    { file:'home-lite.json',       label:'首頁總覽',
      fns:['getPublicV283HomeLite','getPublicHomeLite'], args:[] },
    { file:'online-realtime.json', label:'線上抽賞即時賞況',
      fns:['getPublicV281107OnlineRealtime','getPublicOnlineKujiListV27180'], args:[] },
    { file:'kuji-lite.json',       label:'一番賞總覽',
      fns:['getPublicV283KujiLite','getPublicKujiLite'], args:[] },
    { file:'kuji-list.json',       label:'一番賞配率清單',
      fns:['getPublicKujiList'], args:[] },
    { file:'shop-head.json',       label:'商城最新 240 件',
      fns:['getPublicV281105ShopHead','getPublicV283ShopLite'],
      args:[{ offset:0, limit:240, sort:'new', mode:'all', q:'', category:'', ip:'' }] }
  ];
}

// ---- 共用小工具 ------------------------------------------------------------

function wanyeSnapshotConfigV281218_(){
  var p = PropertiesService.getScriptProperties();
  var token  = String(p.getProperty('WANYE_GH_TOKEN')  || '').trim();
  var repo   = String(p.getProperty('WANYE_GH_REPO')   || '').trim();
  var branch = String(p.getProperty('WANYE_GH_BRANCH') || 'main').trim();
  return { token:token, repo:repo, branch:branch };
}

function wanyeSnapshotNowV281218_(){
  var tz = (typeof CONFIG !== 'undefined' && CONFIG && CONFIG.TIMEZONE) ? CONFIG.TIMEZONE : 'Asia/Taipei';
  return Utilities.formatDate(new Date(), tz, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

// 找出第一個真的存在而且可呼叫的函式。
// V8 執行環境下，Code.gs 的頂層函式會掛在 globalThis 上；舊的 Rhino 環境沒有
// globalThis，所以退回用 eval 找名稱（找不到會丟 ReferenceError，接住即可）。
function wanyeSnapshotResolveV281218_(names){
  for (var i = 0; i < names.length; i++){
    var fn = null;
    try {
      if (typeof globalThis !== 'undefined' && typeof globalThis[names[i]] === 'function') fn = globalThis[names[i]];
    } catch (e) { fn = null; }
    if (typeof fn !== 'function'){
      try { fn = eval(names[i]); } catch (e2) { fn = null; }
    }
    if (typeof fn === 'function') return { name:names[i], fn:fn };
  }
  return null;
}

// 把一份資料包成固定外層，前台只要看 ok / generatedAt / data
function wanyeSnapshotEnvelopeV281218_(source, data){
  return {
    schema: 'wanye-snapshot-1',
    ok: true,
    source: source,
    generatedAt: wanyeSnapshotNowV281218_(),
    data: data
  };
}

function wanyeSnapshotShapeV281218_(v, depth){
  depth = depth || 0;
  if (v === null || v === undefined) return String(v);
  if (Array.isArray(v)) return '[' + v.length + (v.length && depth < 1 ? '×' + wanyeSnapshotShapeV281218_(v[0], depth+1) : '') + ']';
  if (typeof v === 'object'){
    var keys = Object.keys(v);
    if (depth >= 1) return '{' + keys.length + ' 欄}';
    return '{' + keys.slice(0, 10).map(function(k){
      return k + ':' + wanyeSnapshotShapeV281218_(v[k], depth+1);
    }).join(', ') + (keys.length > 10 ? ', …' : '') + '}';
  }
  if (typeof v === 'string') return 'string(' + v.length + ')';
  return typeof v;
}

// ---- GitHub 寫入 -----------------------------------------------------------

function wanyeSnapshotGhGetShaV281218_(cfg, path){
  var url = 'https://api.github.com/repos/' + cfg.repo + '/contents/' + encodeURI(path)
          + '?ref=' + encodeURIComponent(cfg.branch);
  var res = UrlFetchApp.fetch(url, {
    method:'get', muteHttpExceptions:true,
    headers:{
      Authorization:'Bearer ' + cfg.token,
      Accept:'application/vnd.github+json',
      'X-GitHub-Api-Version':'2022-11-28',
      'User-Agent':'wanye-snapshot'
    }
  });
  var code = res.getResponseCode();
  if (code === 404) return { sha:null, text:null };          // 檔案還不存在
  if (code !== 200) throw new Error('讀取 GitHub 檔案失敗 ' + code + '：' + res.getContentText().slice(0, 300));
  var body = JSON.parse(res.getContentText());
  var text = null;
  try { text = Utilities.newBlob(Utilities.base64Decode(String(body.content || '').replace(/\n/g, ''))).getDataAsString('UTF-8'); } catch (e) {}
  return { sha:body.sha || null, text:text };
}

function wanyeSnapshotGhPutV281218_(cfg, path, jsonText, sha, message){
  var payload = {
    message: message,
    content: Utilities.base64Encode(jsonText, Utilities.Charset.UTF_8),
    branch: cfg.branch
  };
  if (sha) payload.sha = sha;
  var url = 'https://api.github.com/repos/' + cfg.repo + '/contents/' + encodeURI(path);
  var res = UrlFetchApp.fetch(url, {
    method:'put', contentType:'application/json', muteHttpExceptions:true,
    payload: JSON.stringify(payload),
    headers:{
      Authorization:'Bearer ' + cfg.token,
      Accept:'application/vnd.github+json',
      'X-GitHub-Api-Version':'2022-11-28',
      'User-Agent':'wanye-snapshot'
    }
  });
  var code = res.getResponseCode();
  if (code !== 200 && code !== 201) throw new Error('寫入 GitHub 失敗 ' + code + '：' + res.getContentText().slice(0, 300));
  return true;
}

// 只比對 data 本身，忽略 generatedAt，否則每次都會判定為「有變動」
function wanyeSnapshotSameDataV281218_(oldText, newObj){
  if (!oldText) return false;
  try {
    var o = JSON.parse(oldText);
    return JSON.stringify(o && o.data) === JSON.stringify(newObj.data);
  } catch (e) { return false; }
}

// ---- 主要進入點 ------------------------------------------------------------

function wanyeSnapshotRunV281218_(dryRun){
  var cfg = wanyeSnapshotConfigV281218_();
  if (!dryRun){
    if (!cfg.token) throw new Error('缺少指令碼屬性 WANYE_GH_TOKEN，請先依安裝步驟 2、3 設定。');
    if (!cfg.repo)  throw new Error('缺少指令碼屬性 WANYE_GH_REPO（應為 jacknack901/playnighttoy）。');
  }
  var plan = wanyeSnapshotPlanV281218_();
  var report = [];
  var wrote = 0, skipped = 0, failed = 0;

  plan.forEach(function(item){
    var line = { file:item.file, label:item.label };
    var found = wanyeSnapshotResolveV281218_(item.fns);
    if (!found){
      line.result = '找不到函式：' + item.fns.join(' / ');
      failed++; report.push(line); return;
    }
    line.fn = found.name;

    var data = null;
    var startedAt = Date.now();
    try {
      data = found.fn.apply(null, item.args || []);
    } catch (e){
      line.result = '呼叫 ' + found.name + ' 失敗：' + (e && e.message ? e.message : e);
      failed++; report.push(line); return;
    }
    line.ms = Date.now() - startedAt;

    if (data === null || data === undefined){
      line.result = found.name + ' 沒有回傳資料，略過（不覆蓋既有檔案）';
      failed++; report.push(line); return;
    }

    var envelope = wanyeSnapshotEnvelopeV281218_(found.name, data);
    var text = JSON.stringify(envelope);
    line.kb = Math.round(text.length / 1024);
    line.shape = wanyeSnapshotShapeV281218_(data);

    // 空資料多半代表後端當下出問題，寧可保留舊檔也不要把空的蓋上去
    var items = data && data.items;
    if (Array.isArray(items) && items.length === 0){
      line.result = '回傳 0 筆，判定為異常，保留既有檔案';
      failed++; report.push(line); return;
    }

    if (dryRun){
      line.result = '試算完成（未寫入）';
      report.push(line); return;
    }

    var path = WANYE_SNAPSHOT_DIR_V281218 + '/' + item.file;
    try {
      var cur = wanyeSnapshotGhGetShaV281218_(cfg, path);
      if (wanyeSnapshotSameDataV281218_(cur.text, envelope)){
        line.result = '內容未變動，不寫入';
        skipped++; report.push(line); return;
      }
      wanyeSnapshotGhPutV281218_(cfg, path, text, cur.sha,
        'chore(snapshot): ' + item.file + ' @ ' + envelope.generatedAt);
      line.result = cur.sha ? '已更新' : '已建立';
      wrote++;
    } catch (e){
      line.result = '寫入失敗：' + (e && e.message ? e.message : e);
      failed++;
    }
    report.push(line);
  });

  var head = (dryRun ? '【試算模式，未寫入任何檔案】' : '【實際寫入】')
           + ' 倉庫=' + (cfg.repo || '(未設定)')
           + ' 分支=' + cfg.branch
           + ' 金鑰=' + (cfg.token ? '已設定' : '未設定');
  Logger.log(head);
  report.forEach(function(r){
    Logger.log([
      '  ' + r.file,
      r.label,
      r.fn ? ('函式=' + r.fn) : '',
      (r.ms !== undefined ? ('耗時=' + r.ms + 'ms') : ''),
      (r.kb !== undefined ? ('大小=' + r.kb + 'KB') : ''),
      '→ ' + r.result
    ].filter(String).join(' | '));
    if (r.shape) Logger.log('      結構：' + r.shape);
  });
  Logger.log('合計：寫入 ' + wrote + '、未變動 ' + skipped + '、未完成 ' + failed);
  return { ok: failed === 0, wrote:wrote, skipped:skipped, failed:failed, report:report };
}

/** 只試算、不寫入任何檔案。請先跑這個，並把執行紀錄貼給我。 */
function wanyeSnapshotTestV281218(){
  return wanyeSnapshotRunV281218_(true);
}

/** 實際產生快照並寫入 GitHub。 */
function wanyeSnapshotPublishV281218(){
  return wanyeSnapshotRunV281218_(false);
}

/** 安裝每 15 分鐘執行一次的觸發器（會先移除本程式舊的觸發器，不會重複安裝）。 */
function wanyeSnapshotInstallTriggerV281218(){
  var removed = 0;
  ScriptApp.getProjectTriggers().forEach(function(t){
    if (t.getHandlerFunction() === 'wanyeSnapshotPublishV281218'){ ScriptApp.deleteTrigger(t); removed++; }
  });
  ScriptApp.newTrigger('wanyeSnapshotPublishV281218').timeBased().everyMinutes(15).create();
  Logger.log('已安裝每 15 分鐘的快照觸發器（移除舊的 ' + removed + ' 個）。');
}

/** 移除快照觸發器，停止自動產生。 */
function wanyeSnapshotRemoveTriggerV281218(){
  var removed = 0;
  ScriptApp.getProjectTriggers().forEach(function(t){
    if (t.getHandlerFunction() === 'wanyeSnapshotPublishV281218'){ ScriptApp.deleteTrigger(t); removed++; }
  });
  Logger.log('已移除 ' + removed + ' 個快照觸發器。');
}

/** 檢查目前設定狀態，不呼叫任何後端函式、不寫入。 */
function wanyeSnapshotStatusV281218(){
  var cfg = wanyeSnapshotConfigV281218_();
  Logger.log('倉庫：' + (cfg.repo || '(未設定)'));
  Logger.log('分支：' + cfg.branch);
  Logger.log('金鑰：' + (cfg.token ? ('已設定，開頭 ' + cfg.token.slice(0, 12) + '…') : '未設定'));
  var triggers = ScriptApp.getProjectTriggers().filter(function(t){
    return t.getHandlerFunction() === 'wanyeSnapshotPublishV281218';
  });
  Logger.log('觸發器：' + (triggers.length ? (triggers.length + ' 個已安裝') : '未安裝'));
  wanyeSnapshotPlanV281218_().forEach(function(item){
    var found = wanyeSnapshotResolveV281218_(item.fns);
    Logger.log('  ' + item.file + ' ← ' + (found ? found.name : '找不到（' + item.fns.join(' / ') + '）'));
  });
  return cfg.repo && cfg.token ? 'ready' : 'incomplete';
}

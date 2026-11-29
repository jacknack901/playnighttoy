# 頑夜 TOY 社群發布中心 v0.1（獨立 GAS 專案）

本分支僅新增 integrations/social-hub，不修改正式商城 main 或 POS。此版本為發布基礎建設，尚未部署、未授權、未實際發文。不要直接把 doPost 複製到現有 POS/商城的 Web App；建立獨立 GAS 專案避免路由衝突。

## 安裝
1. 建立獨立 Google Sheet（社群佇列），以及獨立 Google Apps Script，將 SocialHub.gs 貼入。
2. 在 Apps Script 的專案設定 → 指令碼屬性設定下列欄位。金鑰只能存在後端，不進公開 GitHub、前台或試算表。時區設 Asia/Taipei。
3. 先執行 PN_test()（純驗證 smoke test），再執行 PN_install()（建立社群發布佇列及五分鐘 worker）。授權 Google Sheets / UrlFetch。
4. SOCIAL_LIVE=false 時不會實際發文，逾期 READY 任務標記 DRY_RUN。正式測試使用全新 jobId，確認各平台帳號、圖片 URL、權限，再逐個啟用。
5. 外部來源若有需要，再獨立部署 Web App；doPost 需要 HMAC 驗證且沒有公開瀏覽資料的端點。未設定 SOCIAL_INGRESS_SECRET 則無法接收外部請求。

## 指令碼屬性
- SOCIAL_QUEUE_SHEET_ID：獨立佇列試算表 ID。
- CATALOG_SHEET_ID：現有正式庫存銷售後台試算表 ID；只讀。
- SOCIAL_INGRESS_SECRET：高強度隨機共享密鑰。
- SOCIAL_LIVE：預設 false，確認後才 true。
- ENABLE_INSTAGRAM、ENABLE_FACEBOOK、ENABLE_THREADS、ENABLE_LINE_GROUP：各平台獨立 true/false；預設關閉。
- META_GRAPH_VERSION：依 Meta 應用程式支援版本設定，例如 v27.0（須實際確認）。
- IG_USER_ID、IG_ACCESS_TOKEN：此轉接器採 Facebook Login 的專業 IG 帳號路徑，需連結 FB 粉絲專頁、內容發布權限。
- FB_PAGE_ID、FB_PAGE_TOKEN：粉絲專頁存取權杖與 pages_manage_posts 等適用權限。
- THREADS_USER_ID、THREADS_TOKEN：Threads 授權，threads_basic、threads_content_publish。
- LINE_GROUP_ID、LINE_CHANNEL_TOKEN：官方帳號已加入的一般群組，非 OpenChat。需確認推播額度。
- 不把秘密、會員資料、顧客資料放在可公開讀取的素材位置。

## 共同內容契約 schemaVersion 1
所有來源呼叫 PN_enqueue(payload)，或從外部服務簽章 POST 到獨立 Web App。每日預購、快結單、活動、福袋、商品新品、未來外部系統都使用同一契約。每個 jobId 對每個平台僅建立一列；同 jobId 不得修改既有 payload，內容版本改變需明確建立新 jobId。publishAt 用帶時區的 ISO 8601。

```json
{
  "schemaVersion": 1,
  "jobId": "daily-preorder-20261130-v1",
  "source": "daily-preorder",
  "publishAt": "2026-11-30T11:00:00+08:00",
  "platforms": ["instagram","facebook","threads","line_group","line_openchat"],
  "captions": {
    "default": "每日推薦預購｜商城連結",
    "threads": "短版文案＋商城連結"
  },
  "media": [
    {"url":"https://example.com/public/01.jpg","mime":"image/jpeg"},
    {"url":"https://example.com/public/02.jpg","mime":"image/jpeg"},
    {"url":"https://example.com/public/03.jpg","mime":"image/jpeg"}
  ]
}
```

上例 URL 僅為占位，不能真的發文。實際素材須是 Meta/LINE 可匿名取得的 HTTPS JPEG 直接網址，不能用登入頁或私人 Drive 頁。保存原始三張 1254×1254 PNG 供使用者下載及 RAR 備份；發布用 JPEG 另存。LINE 圖片預覽也需符合官方尺寸和檔案大小限制。Threads 文案 <=500 字、IG <=2200 字、LINE <=5000 字；實際依 API 檢查。此版只接收圖片或文字，影片/Reels 可新增獨立版本和轉接器。

外部 POST envelope: {timestamp: Unix 秒, body: 上述 payload 的 JSON 字串, signature: 對 timestamp+"."+body 用共享密鑰算 HMAC-SHA256 的小寫 hex}。時間差 <=5 分鐘；以回傳 JSON ok 判斷，不單靠 HTTP 200。只允許受信任的內容生產者。發布佇列請勿公開分享。

## 每日產圖與內容來源
PN_dailyProducts() 讀取正式「線上商品管理」表頭，篩選可用預購、5 款推薦及 6 款快結單。這是資料候選功能，不是完整自動產圖。仍需將 11/29 確認的三張母版做成可變文字/商品圖的渲染器，以 Drive File ID 取原始商品圖片；產圖後校對名稱、售價、結單時間與即時可購買狀態（只有日期不能確認精確截止時間）。需另接公開圖片儲存、文案模板、PNG/JPEG 輸出、RAR 備份及產圖排程。完成後用同一 PN_enqueue 契約提交。不要以 AI 重繪商品或未取得母版時偽造圖片。

## 狀態及安全
READY → PROCESSING → PUBLISHED（LINE 僅表示 API 接受）/ REVIEW（需核對遠端是否已發布，禁止不明狀態盲目重試）。DRY_RUN 不會發文。LINE OpenChat 固定 MANUAL_REQUIRED；若官方未提供發布 API，保留人工轉貼或改一般群組。單次 worker 處理一個平台，五分鐘輪詢，不保證四平台在 11:00 同秒發送；正式版應增設並行工作者及外部排程、遠端 ID 中間狀態、權杖更新、錯誤通知、授權管理與後台 UI。正式部署前用測試帳號驗證每個平台及失敗流程。

## 官方文件
- Instagram: https://www.postman.com/meta/instagram/
- Facebook: https://developers.facebook.com/docs/graph-api/reference/page/photos/
- Threads: https://www.postman.com/meta/threads/
- LINE: https://developers.line.biz/en/docs/messaging-api/group-chats/
- GAS triggers: https://developers.google.com/apps-script/guides/triggers/installable

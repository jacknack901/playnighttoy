/**
 * 頑夜 TOY｜下游白牌商城 v28.12.16.1
 * 安裝方式：追加到 2026-12-16 最新正式 Code.gs 最底部。
 * 不覆蓋原商城、POS、會員、一番賞、LINE Pay、發票與既有廠商結算。
 */
const WHITE_LABEL_VERSION_V2812161 = '28.12.16.2-white-label-v1';
const WL_STORE_SHEET_V2812161 = '下游商城設定';
const WL_RULE_SHEET_V2812161 = '下游價格規則';
const WL_OVERRIDE_SHEET_V2812161 = '下游商品覆寫';
const WL_ORDER_SHEET_V2812161 = '下游訂單';

const WL_STORE_HEADERS_V2812161 = [
  '商城 ID','廠商 ID','商城名稱','啟用','商城 Slug','Logo URL','主色','輔色','背景色','版型',
  '預設加價 %','取整單位','客服 LINE','Instagram','首頁標語','首頁副標','付款說明','Footer 文字','隱藏分類',
  '建立時間','最後更新時間','最後更新人','備註'
];
const WL_RULE_HEADERS_V2812161 = [
  '商城 ID','規則 ID','範圍類型','範圍值','加價 %','固定加價','取整單位','啟用','優先序','建立時間','最後更新時間','最後更新人','備註'
];
const WL_OVERRIDE_HEADERS_V2812161 = [
  '商城 ID','商品 ID','販售','自訂售價','自訂加價 %','自訂固定加價','置頂','自訂排序','建立時間','最後更新時間','最後更新人','備註'
];
const WL_ORDER_HEADERS_V2812161 = [
  '訂單 ID','購物車 ID','商城 ID','廠商 ID','建立時間','商品 ID','商品名稱快照','頑夜基準價快照','廠商售價快照','數量','商品總額',
  '客戶姓名','手機','LINE ID','付款方式','匯款後五碼','匯款申報金額','收款狀態','訂單狀態','商品結單日快照','商品規格',
  '客戶備註','廠商備註','處理人','最後更新時間','結算狀態','頑夜應收','廠商毛利','Request ID'
];

function wlTextV2812161_(v){ return String(v == null ? '' : v).trim(); }
function wlBoolV2812161_(v, fallback){
  if(v === true || v === 1) return true;
  if(v === false || v === 0) return false;
  var s=wlTextV2812161_(v).toLowerCase();
  if(['true','1','yes','y','on','是','啟用','販售'].indexOf(s)>=0) return true;
  if(['false','0','no','n','off','否','停用','不販售'].indexOf(s)>=0) return false;
  return !!fallback;
}
function wlNumV2812161_(v, fallback){ var n=Number(v); return Number.isFinite(n)?n:Number(fallback||0); }
function wlNowTextV2812161_(d){
  d=d||new Date();
  try{return Utilities.formatDate(d, (CONFIG&&CONFIG.TIMEZONE)||'Asia/Taipei', 'yyyy/MM/dd HH:mm:ss');}catch(e){return d;}
}
function wlSlugV2812161_(v){
  return wlTextV2812161_(v).toLowerCase().replace(/[^0-9a-z_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);
}
function wlHexV2812161_(v, fallback){
  var s=wlTextV2812161_(v);
  if(/^#[0-9a-f]{6}$/i.test(s)) return s.toUpperCase();
  return fallback;
}
function wlSafeLayoutV2812161_(v){ v=wlTextV2812161_(v).toLowerCase(); return ['minimal','dark','pop'].indexOf(v)>=0?v:'minimal'; }
function wlRoundUnitV2812161_(v){ var n=Math.max(1,Math.floor(wlNumV2812161_(v,10))); return [1,10,50,100].indexOf(n)>=0?n:10; }
function wlRoundUpV2812161_(v, unit){ unit=wlRoundUnitV2812161_(unit); return Math.ceil(Number(v||0)/unit)*unit; }
function wlIsClosedProductV2812161_(p){
  if(!p)return true;
  var status=wlTextV2812161_(p.status);
  if(/已結單|下架|關閉|停售|售完/.test(status))return true;
  return !!p.isClosed&&!p.isLongTerm;
}
function wlIdV2812161_(prefix){ return prefix+'-'+Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase(); }

function wlEnsureSheetV2812161_(ss,name,headers){
  var sh=ss.getSheetByName(name);
  if(!sh){sh=ss.insertSheet(name);sh.getRange(1,1,1,headers.length).setValues([headers]);sh.setFrozenRows(1);}
  if(sh.getMaxColumns()<headers.length)sh.insertColumnsAfter(sh.getMaxColumns(),headers.length-sh.getMaxColumns());
  var actual=sh.getRange(1,1,1,headers.length).getDisplayValues()[0];
  var mismatch=false;for(var i=0;i<headers.length;i++){if(actual[i]!==headers[i]){mismatch=true;break;}}
  if(mismatch)sh.getRange(1,1,1,headers.length).setValues([headers]);
  return sh;
}
function ensureWhiteLabelSheetsV2812161_(){
  var ss=getSpreadsheetV260_();
  return {
    store:wlEnsureSheetV2812161_(ss,WL_STORE_SHEET_V2812161,WL_STORE_HEADERS_V2812161),
    rule:wlEnsureSheetV2812161_(ss,WL_RULE_SHEET_V2812161,WL_RULE_HEADERS_V2812161),
    override:wlEnsureSheetV2812161_(ss,WL_OVERRIDE_SHEET_V2812161,WL_OVERRIDE_HEADERS_V2812161),
    order:wlEnsureSheetV2812161_(ss,WL_ORDER_SHEET_V2812161,WL_ORDER_HEADERS_V2812161)
  };
}
function wlRowsV2812161_(sh,width){
  if(!sh||sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,width).getValues().map(function(r,i){return {row:i+2,values:r};});
}
function wlStoreFromRowV2812161_(r,row){
  r=r||[];
  return {row:row||0,id:wlTextV2812161_(r[0]),vendorId:wlTextV2812161_(r[1]),name:wlTextV2812161_(r[2]),enabled:wlBoolV2812161_(r[3],false),slug:wlSlugV2812161_(r[4]),logoUrl:wlTextV2812161_(r[5]),primary:wlHexV2812161_(r[6],'#111827'),accent:wlHexV2812161_(r[7],'#E11D48'),background:wlHexV2812161_(r[8],'#F8FAFC'),layout:wlSafeLayoutV2812161_(r[9]),defaultMarkup:Math.max(0,wlNumV2812161_(r[10],0)),roundUnit:wlRoundUnitV2812161_(r[11]),line:wlTextV2812161_(r[12]),instagram:wlTextV2812161_(r[13]),hero:wlTextV2812161_(r[14]),subhero:wlTextV2812161_(r[15]),paymentNote:wlTextV2812161_(r[16]),footer:wlTextV2812161_(r[17]),hiddenCategories:wlTextV2812161_(r[18]),createdAt:r[19]||'',updatedAt:r[20]||'',updatedBy:wlTextV2812161_(r[21]),note:wlTextV2812161_(r[22])};
}
function wlGetStoresV2812161_(includeDisabled){
  var sh=ensureWhiteLabelSheetsV2812161_().store;
  return wlRowsV2812161_(sh,WL_STORE_HEADERS_V2812161.length).map(function(x){return wlStoreFromRowV2812161_(x.values,x.row);}).filter(function(x){return x.id&&x.vendorId&&x.slug&&(includeDisabled||x.enabled);});
}
function wlGetStoreBySlugV2812161_(slug,includeDisabled){slug=wlSlugV2812161_(slug);return wlGetStoresV2812161_(includeDisabled).find(function(x){return x.slug===slug;})||null;}
function wlGetStoreByIdV2812161_(id,includeDisabled){id=wlTextV2812161_(id);return wlGetStoresV2812161_(includeDisabled).find(function(x){return x.id===id;})||null;}
function wlStoresForVendorV2812161_(vendorId,includeDisabled){vendorId=wlTextV2812161_(vendorId);return wlGetStoresV2812161_(includeDisabled).filter(function(x){return x.vendorId===vendorId;});}
function wlPublicStoreV2812161_(s){
  return {id:s.id,name:s.name,slug:s.slug,logoUrl:s.logoUrl,primary:s.primary,accent:s.accent,background:s.background,layout:s.layout,line:s.line,instagram:s.instagram,hero:s.hero,subhero:s.subhero,paymentNote:s.paymentNote,footer:s.footer};
}
function wlRuleFromRowV2812161_(r,row){r=r||[];return {row:row||0,storeId:wlTextV2812161_(r[0]),id:wlTextV2812161_(r[1]),scopeType:wlTextV2812161_(r[2])||'全站',scopeValue:wlTextV2812161_(r[3]),markup:Math.max(0,wlNumV2812161_(r[4],0)),fixed:Math.max(0,wlNumV2812161_(r[5],0)),roundUnit:wlRoundUnitV2812161_(r[6]),enabled:wlBoolV2812161_(r[7],true),priority:wlNumV2812161_(r[8],0),createdAt:r[9]||'',updatedAt:r[10]||'',updatedBy:wlTextV2812161_(r[11]),note:wlTextV2812161_(r[12])};}
function wlRulesForStoreV2812161_(storeId){
  var sh=ensureWhiteLabelSheetsV2812161_().rule;
  return wlRowsV2812161_(sh,WL_RULE_HEADERS_V2812161.length).map(function(x){return wlRuleFromRowV2812161_(x.values,x.row);}).filter(function(x){return x.storeId===storeId&&x.enabled;});
}
function wlOverrideFromRowV2812161_(r,row){r=r||[];return {row:row||0,storeId:wlTextV2812161_(r[0]),productId:wlTextV2812161_(r[1]),sellRaw:r[2],sell:r[2]===''||r[2]===null||r[2]===undefined?null:wlBoolV2812161_(r[2],true),customPrice:r[3]===''||r[3]===null||r[3]===undefined?null:wlNumV2812161_(r[3],0),markup:r[4]===''||r[4]===null||r[4]===undefined?null:Math.max(0,wlNumV2812161_(r[4],0)),fixed:r[5]===''||r[5]===null||r[5]===undefined?null:Math.max(0,wlNumV2812161_(r[5],0)),featured:wlBoolV2812161_(r[6],false),sort:wlNumV2812161_(r[7],0),createdAt:r[8]||'',updatedAt:r[9]||'',updatedBy:wlTextV2812161_(r[10]),note:wlTextV2812161_(r[11])};}
function wlOverridesForStoreV2812161_(storeId){
  var sh=ensureWhiteLabelSheetsV2812161_().override,map={};
  wlRowsV2812161_(sh,WL_OVERRIDE_HEADERS_V2812161.length).forEach(function(x){var o=wlOverrideFromRowV2812161_(x.values,x.row);if(o.storeId===storeId&&o.productId)map[o.productId]=o;});
  return map;
}
function wlRuleMatchV2812161_(rule,p){
  var t=wlTextV2812161_(rule.scopeType),v=wlTextV2812161_(rule.scopeValue).toLowerCase();
  if(t==='全站')return true;
  if(t==='分類')return wlTextV2812161_(p.category).toLowerCase()===v;
  if(t==='IP')return wlTextV2812161_(p.ip).toLowerCase()===v;
  return false;
}
function wlRuleSpecificityV2812161_(rule){var t=wlTextV2812161_(rule.scopeType);return t==='IP'?3:(t==='分類'?2:1);}
function wlResolvePriceV2812161_(store,p,rules,override){
  var base=Math.max(0,Number(p.price||0));
  if(!base)return {base:0,price:0};
  if(override&&override.sell===false)return null;
  if(override&&override.customPrice!==null){return {base:base,price:Math.max(base,Math.round(Number(override.customPrice||0)))};}
  var pct=null,fixed=null,unit=store.roundUnit;
  if(override&&override.markup!==null)pct=Math.max(0,override.markup);
  if(override&&override.fixed!==null)fixed=Math.max(0,override.fixed);
  if(pct===null&&fixed===null){
    var matches=(rules||[]).filter(function(r){return wlRuleMatchV2812161_(r,p);}).sort(function(a,b){return (b.priority-a.priority)||(wlRuleSpecificityV2812161_(b)-wlRuleSpecificityV2812161_(a));});
    if(matches.length){pct=matches[0].markup;fixed=matches[0].fixed;unit=matches[0].roundUnit||unit;}
  }
  if(pct===null)pct=store.defaultMarkup;
  if(fixed===null)fixed=0;
  var raw=base*(1+Math.max(0,pct)/100)+Math.max(0,fixed);
  return {base:base,price:Math.max(base,wlRoundUpV2812161_(raw,unit))};
}
function wlHiddenCatMapV2812161_(store){var m={};wlTextV2812161_(store.hiddenCategories).split(/[,，|\n]/).map(function(x){return x.trim();}).filter(Boolean).forEach(function(x){m[x.toLowerCase()]=1;});return m;}
function wlProductPublicV2812161_(p,priceInfo,override){
  return {id:p.id,productId:p.id,createdAt:p.createdAt,updatedAt:p.updatedAt,type:p.type,category:p.category,name:p.name,price:priceInfo.price,closeDate:p.closeDate,imageUrl:p.imageUrl,tags:p.tags,status:p.status,availableStock:p.availableStock,isNew:!!p.isNew,isLongTerm:!!p.isLongTerm,isClosed:wlIsClosedProductV2812161_(p),ip:p.ip,featured:!!(override&&override.featured),sort:Number((override&&override.sort)||p.sort||0),rowOrder:p.rowOrder};
}
function wlBuildCatalogV2812161_(store,query){
  query=query||{};
  var all=v282LoadPublicProducts_(),rules=wlRulesForStoreV2812161_(store.id),overrides=wlOverridesForStoreV2812161_(store.id),hidden=wlHiddenCatMapV2812161_(store),out=[];
  var ids=Array.isArray(query.ids)?query.ids.map(function(x){return wlTextV2812161_(x);}).filter(Boolean):[],idMap=null;
  if(ids.length){idMap={};ids.slice(0,48).forEach(function(x){idMap[x]=1;});}
  all.forEach(function(p){
    if(hidden[wlTextV2812161_(p.category).toLowerCase()])return;
    var o=overrides[p.id]||null,pr=wlResolvePriceV2812161_(store,p,rules,o);if(!pr||pr.base<=0||pr.price<=0)return;
    var q=Object.assign({},query);if(!v282ProductMatches_(p,q,idMap))return;
    out.push(wlProductPublicV2812161_(p,pr,o));
  });
  out=v282SortProducts_(out,query.sort||'new');
  out.sort(function(a,b){
    if(!!a.featured!==!!b.featured)return a.featured?-1:1;
    if(Number(a.sort||0)!==Number(b.sort||0))return Number(b.sort||0)-Number(a.sort||0);
    return 0;
  });
  return out;
}

function getPublicVendorStoreV2812161(slug,query){
  var store=wlGetStoreBySlugV2812161_(slug,false);if(!store)throw new Error('商城不存在或尚未啟用。');
  var q=query||{},offset=Math.max(0,Math.floor(Number(q.offset||0))),limit=Math.max(1,Math.min(48,Math.floor(Number(q.limit||24))));
  var items=wlBuildCatalogV2812161_(store,q),page=items.slice(offset,offset+limit),cats={},ips={};
  items.forEach(function(p){if(p.category)cats[p.category]=1;if(p.ip)ips[p.ip]=1;});
  return {ok:true,version:WHITE_LABEL_VERSION_V2812161,store:wlPublicStoreV2812161_(store),items:page,total:items.length,offset:offset,limit:limit,nextOffset:offset+page.length,hasMore:offset+page.length<items.length,categories:Object.keys(cats).sort(),ips:Object.keys(ips).sort()};
}
function getPublicVendorStoreConfigV2812161(slug){var s=wlGetStoreBySlugV2812161_(slug,false);if(!s)throw new Error('商城不存在或尚未啟用。');return {ok:true,version:WHITE_LABEL_VERSION_V2812161,store:wlPublicStoreV2812161_(s)};}

function wlOrderReplayV2812161_(requestId,storeId){
  requestId=wlTextV2812161_(requestId);if(!requestId)return null;
  var sh=ensureWhiteLabelSheetsV2812161_().order;if(sh.getLastRow()<2)return null;
  var found=sh.getRange(2,29,sh.getLastRow()-1,1).createTextFinder(requestId).matchEntireCell(true).findAll();if(!found||!found.length)return null;
  var rows=found.map(function(c){return sh.getRange(c.getRow(),1,1,29).getValues()[0];}).filter(function(r){return wlTextV2812161_(r[2])===storeId;});if(!rows.length)return null;
  var total=rows.reduce(function(s,r){return s+Number(r[10]||0);},0);return {ok:true,replayed:true,cartId:wlTextV2812161_(rows[0][1]),orderIds:rows.map(function(r){return wlTextV2812161_(r[0]);}),total:total,message:'訂單已存在，未重複建立。'};
}
function submitVendorCartV2812161(slug,payload){
  payload=payload||{};var store=wlGetStoreBySlugV2812161_(slug,false);if(!store)throw new Error('商城不存在或尚未啟用。');
  var name=wlTextV2812161_(payload.name),phone=wlTextV2812161_(payload.phone).replace(/[^0-9]/g,''),lineId=wlTextV2812161_(payload.lineId),paymentMethod=wlTextV2812161_(payload.paymentMethod)||'銀行轉帳',bankLast5=wlTextV2812161_(payload.bankLast5).replace(/[^0-9]/g,''),note=wlTextV2812161_(payload.note),requestId=wlTextV2812161_(payload.requestId).replace(/[^0-9A-Za-z_-]/g,'').slice(0,120);
  if(!name)throw new Error('請填寫姓名。');if(!/^09\d{8}$/.test(phone))throw new Error('請填寫正確的手機號碼。');if(!lineId)throw new Error('請填寫 LINE ID。');if(paymentMethod==='銀行轉帳'&&!/^\d{5}$/.test(bankLast5))throw new Error('銀行轉帳請填寫帳號後五碼。');if(!requestId)throw new Error('缺少訂單請求編號，請重新整理後再送出。');
  var items=Array.isArray(payload.items)?payload.items:[];if(!items.length)throw new Error('購物車是空的。');if(items.length>20)throw new Error('一次最多 20 個品項。');
  var lock=LockService.getScriptLock();lock.waitLock(15000);try{
    var replay=wlOrderReplayV2812161_(requestId,store.id);if(replay)return replay;
    var products=v282LoadPublicProducts_(),map={};products.forEach(function(p){map[p.id]=p;});var rules=wlRulesForStoreV2812161_(store.id),ovs=wlOverridesForStoreV2812161_(store.id),resolved=[],grand=0,baseTotal=0,seen={};
    items.forEach(function(it){var id=wlTextV2812161_(it.productId),qty=Math.max(1,Math.min(20,Math.floor(Number(it.qty||1)))),p=map[id];if(!id||seen[id])throw new Error('購物車商品資料重複或無效，請重新整理後再送出。');seen[id]=1;if(!p)throw new Error('商品不存在或已下架：'+id);if(wlIsClosedProductV2812161_(p))throw new Error('商品已結單：'+p.name);if(p.availableStock!==null&&Number(p.availableStock)<qty)throw new Error('商品庫存不足：'+p.name);var pr=wlResolvePriceV2812161_(store,p,rules,ovs[id]||null);if(!pr)throw new Error('此商城目前未販售：'+p.name);if(pr.base<=0||pr.price<=0)throw new Error('此商品尚未設定可販售價格：'+p.name);var line=pr.price*qty,baseLine=pr.base*qty;grand+=line;baseTotal+=baseLine;resolved.push({p:p,qty:qty,pr:pr,total:line,baseTotal:baseLine,variant:wlTextV2812161_(it.variantName)});});
    var declared=Number(payload.totalPaid);if(!Number.isFinite(declared)||Math.abs(declared-grand)>.009)throw new Error('訂單總額已更新，請重新整理後再送出。正確金額為 NT$ '+grand.toLocaleString());
    var sh=ensureWhiteLabelSheetsV2812161_().order,now=new Date(),cartId='WLCART-'+Utilities.formatDate(now,(CONFIG&&CONFIG.TIMEZONE)||'Asia/Taipei','yyyyMMddHHmmss')+'-'+Utilities.getUuid().replace(/-/g,'').slice(0,6).toUpperCase(),rows=[],ids=[];
    resolved.forEach(function(x,idx){var oid='WLORD-'+Utilities.formatDate(now,(CONFIG&&CONFIG.TIMEZONE)||'Asia/Taipei','yyyyMMddHHmmss')+'-'+Utilities.getUuid().replace(/-/g,'').slice(0,8).toUpperCase();ids.push(oid);rows.push([oid,cartId,store.id,store.vendorId,now,x.p.id,x.p.name,x.pr.base,x.pr.price,x.qty,x.total,name,phone,lineId,paymentMethod,bankLast5,grand,'待確認','新訂單',x.p.closeDate||'',x.variant,note,'','客戶',now,'未結算',x.baseTotal,x.total-x.baseTotal,requestId]);});
    var start=sh.getLastRow()+1;sh.getRange(start,1,rows.length,29).setValues(rows);
    return {ok:true,replayed:false,version:WHITE_LABEL_VERSION_V2812161,cartId:cartId,orderIds:ids,total:grand,message:'訂單已送出，店家會依付款資訊確認。'};
  }finally{lock.releaseLock();}
}

function getVendorWhiteLabelLoginOptionsV2812161(){
  var storeVendor={};wlGetStoresV2812161_(true).forEach(function(s){storeVendor[s.vendorId]=1;});
  return getVendorLoginOptions().filter(function(v){return !!storeVendor[v.id];});
}
function vendorWhiteLabelLoginV2812161(vendorId,pin,deviceId){
  var s=vendorLogin(vendorId,pin,deviceId),stores=wlStoresForVendorV2812161_(vendorId,true);return {ok:true,version:WHITE_LABEL_VERSION_V2812161,token:s.token||s.sessionToken||'',vendorId:vendorId,vendorName:(s.vendor&&s.vendor.name)||s.vendorName||'',stores:stores.map(wlPublicStoreV2812161_)};
}
function wlOrderObjV2812161_(r){r=r||[];return {id:wlTextV2812161_(r[0]),cartId:wlTextV2812161_(r[1]),storeId:wlTextV2812161_(r[2]),vendorId:wlTextV2812161_(r[3]),createdAt:r[4]||'',productId:wlTextV2812161_(r[5]),productName:wlTextV2812161_(r[6]),basePrice:Number(r[7]||0),sellPrice:Number(r[8]||0),qty:Number(r[9]||0),total:Number(r[10]||0),customerName:wlTextV2812161_(r[11]),phone:wlTextV2812161_(r[12]),lineId:wlTextV2812161_(r[13]),paymentMethod:wlTextV2812161_(r[14]),bankLast5:wlTextV2812161_(r[15]),declaredAmount:Number(r[16]||0),paymentStatus:wlTextV2812161_(r[17]),orderStatus:wlTextV2812161_(r[18]),closeDate:wlTextV2812161_(r[19]),variant:wlTextV2812161_(r[20]),customerNote:wlTextV2812161_(r[21]),vendorNote:wlTextV2812161_(r[22]),handler:wlTextV2812161_(r[23]),updatedAt:r[24]||'',settlementStatus:wlTextV2812161_(r[25]),wanyeReceivable:Number(r[26]||0),vendorMargin:Number(r[27]||0),requestId:wlTextV2812161_(r[28])};}
function vendorWhiteLabelRefreshV2812161(sessionToken,storeId){
  var session=requireVendorSession_(sessionToken),stores=wlStoresForVendorV2812161_(session.vendorId,true),store=storeId?stores.find(function(s){return s.id===storeId;}):stores[0];if(!store)throw new Error('目前沒有可管理的白牌商城。');
  var rules=wlRulesForStoreV2812161_(store.id),ovs=wlOverridesForStoreV2812161_(store.id),sh=ensureWhiteLabelSheetsV2812161_().order,orders=[];
  if(sh.getLastRow()>=2){wlRowsV2812161_(sh,29).forEach(function(x){var o=wlOrderObjV2812161_(x.values);if(o.vendorId===session.vendorId&&o.storeId===store.id)orders.push(o);});}
  orders.sort(function(a,b){return String(b.createdAt).localeCompare(String(a.createdAt));});orders=orders.slice(0,500);
  var activeOrders=orders.filter(function(o){return o.orderStatus!=='已取消'&&o.paymentStatus!=='已退款';}),newCarts={};
  var summary=activeOrders.reduce(function(s,o){s.orderLines++;s.sales+=o.total;s.wanye+=o.wanyeReceivable;s.margin+=o.vendorMargin;if(o.orderStatus==='新訂單')newCarts[o.cartId||o.id]=1;return s;},{orderLines:0,sales:0,wanye:0,margin:0,newOrders:0});summary.newOrders=Object.keys(newCarts).length;
  return {ok:true,version:WHITE_LABEL_VERSION_V2812161,vendor:{id:session.vendorId,name:session.vendorName},stores:stores.map(function(x){return Object.assign({},wlPublicStoreV2812161_(x),{enabled:x.enabled,defaultMarkup:x.defaultMarkup,roundUnit:x.roundUnit,hiddenCategories:x.hiddenCategories});}),store:Object.assign({},wlPublicStoreV2812161_(store),{enabled:store.enabled,defaultMarkup:store.defaultMarkup,roundUnit:store.roundUnit,hiddenCategories:store.hiddenCategories}),rules:rules,overrides:Object.keys(ovs).map(function(k){return ovs[k];}),orders:orders,summary:summary};
}

function vendorWhiteLabelProductsV2812161(sessionToken,storeId,query){
  var session=requireVendorSession_(sessionToken),store=wlAssertVendorStoreV2812161_(session,storeId),q=query||{},offset=Math.max(0,Math.floor(Number(q.offset||0))),limit=Math.max(1,Math.min(48,Math.floor(Number(q.limit||24)))),all=v282LoadPublicProducts_(),rules=wlRulesForStoreV2812161_(store.id),ovs=wlOverridesForStoreV2812161_(store.id),hidden=wlHiddenCatMapV2812161_(store),items=[];
  all.forEach(function(p){if(hidden[wlTextV2812161_(p.category).toLowerCase()])return;if(!v282ProductMatches_(p,q,null))return;var o=ovs[p.id]||null,pr=wlResolvePriceV2812161_(store,p,rules,o);if(!pr||pr.base<=0||pr.price<=0)return;items.push({id:p.id,name:p.name,category:p.category,ip:p.ip,type:p.type,imageUrl:p.imageUrl,closeDate:p.closeDate,isClosed:wlIsClosedProductV2812161_(p),createdAt:p.createdAt,updatedAt:p.updatedAt,rowOrder:p.rowOrder,basePrice:pr.base,sellPrice:pr.price,override:o?{sell:o.sell,customPrice:o.customPrice,markup:o.markup,fixed:o.fixed,featured:o.featured,sort:o.sort}:null});});
  items=v282SortProducts_(items.map(function(x){return Object.assign({price:x.sellPrice,sort:(x.override&&x.override.sort)||0},x);}),q.sort||'new');
  var page=items.slice(offset,offset+limit);return {ok:true,items:page,total:items.length,offset:offset,limit:limit,nextOffset:offset+page.length,hasMore:offset+page.length<items.length};
}
function wlAssertVendorStoreV2812161_(session,storeId){var s=wlGetStoreByIdV2812161_(storeId,true);if(!s||s.vendorId!==session.vendorId)throw new Error('無權限操作此商城。');return s;}
function vendorWhiteLabelSaveStoreV2812161(sessionToken,storeId,payload){
  var session=requireVendorSession_(sessionToken),store=wlAssertVendorStoreV2812161_(session,storeId),p=payload||{},sh=ensureWhiteLabelSheetsV2812161_().store,r=store.row,now=new Date();
  var values=sh.getRange(r,1,1,23).getValues()[0];
  if(p.name!==undefined)values[2]=wlTextV2812161_(p.name)||store.name;if(p.logoUrl!==undefined)values[5]=wlTextV2812161_(p.logoUrl);if(p.primary!==undefined)values[6]=wlHexV2812161_(p.primary,store.primary);if(p.accent!==undefined)values[7]=wlHexV2812161_(p.accent,store.accent);if(p.background!==undefined)values[8]=wlHexV2812161_(p.background,store.background);if(p.layout!==undefined)values[9]=wlSafeLayoutV2812161_(p.layout);if(p.line!==undefined)values[12]=wlTextV2812161_(p.line);if(p.instagram!==undefined)values[13]=wlTextV2812161_(p.instagram);if(p.hero!==undefined)values[14]=wlTextV2812161_(p.hero);if(p.subhero!==undefined)values[15]=wlTextV2812161_(p.subhero);if(p.paymentNote!==undefined)values[16]=wlTextV2812161_(p.paymentNote);if(p.footer!==undefined)values[17]=wlTextV2812161_(p.footer);if(p.hiddenCategories!==undefined)values[18]=wlTextV2812161_(p.hiddenCategories);values[20]=now;values[21]=session.vendorName||session.vendorId;sh.getRange(r,1,1,23).setValues([values]);return {ok:true,store:wlPublicStoreV2812161_(wlGetStoreByIdV2812161_(store.id,true))};
}
function vendorWhiteLabelSavePricingV2812161(sessionToken,storeId,payload){
  var session=requireVendorSession_(sessionToken),store=wlAssertVendorStoreV2812161_(session,storeId),p=payload||{},defaultMarkup=Math.max(0,wlNumV2812161_(p.defaultMarkup,store.defaultMarkup)),roundUnit=wlRoundUnitV2812161_(p.roundUnit||store.roundUnit),sheets=ensureWhiteLabelSheetsV2812161_(),now=new Date();
  sheets.store.getRange(store.row,11).setValue(defaultMarkup);sheets.store.getRange(store.row,12).setValue(roundUnit);sheets.store.getRange(store.row,21,1,2).setValues([[now,session.vendorName||session.vendorId]]);
  if(Array.isArray(p.rules)){
    var existing=wlRowsV2812161_(sheets.rule,13).filter(function(x){return wlTextV2812161_(x.values[0])===store.id;}).map(function(x){return x.row;}).sort(function(a,b){return b-a;});existing.forEach(function(row){sheets.rule.deleteRow(row);});
    var rows=[];p.rules.slice(0,100).forEach(function(x,idx){var type=['全站','分類','IP'].indexOf(wlTextV2812161_(x.scopeType))>=0?wlTextV2812161_(x.scopeType):'全站',pct=Math.max(0,wlNumV2812161_(x.markup,0)),fixed=Math.max(0,wlNumV2812161_(x.fixed,0));rows.push([store.id,wlIdV2812161_('WLR'),type,wlTextV2812161_(x.scopeValue),pct,fixed,wlRoundUnitV2812161_(x.roundUnit||roundUnit),x.enabled===false?false:true,wlNumV2812161_(x.priority,idx),now,now,session.vendorName||session.vendorId,wlTextV2812161_(x.note)]);});if(rows.length)sheets.rule.getRange(sheets.rule.getLastRow()+1,1,rows.length,13).setValues(rows);
  }
  return {ok:true,defaultMarkup:defaultMarkup,roundUnit:roundUnit,rules:wlRulesForStoreV2812161_(store.id)};
}
function vendorWhiteLabelSaveProductOverrideV2812161(sessionToken,storeId,payload){
  var session=requireVendorSession_(sessionToken),store=wlAssertVendorStoreV2812161_(session,storeId),p=payload||{},productId=wlTextV2812161_(p.productId);if(!productId)throw new Error('缺少商品 ID。');var product=v282LoadPublicProducts_().find(function(x){return x.id===productId;});if(!product)throw new Error('找不到商品。');
  var customPrice=p.customPrice===''||p.customPrice===null||p.customPrice===undefined?'':Math.round(wlNumV2812161_(p.customPrice,0));if(customPrice!==''&&customPrice<Number(product.price||0))throw new Error('自訂售價不可低於頑夜目前價格 NT$ '+Number(product.price||0).toLocaleString());
  var sh=ensureWhiteLabelSheetsV2812161_().override,found=null;if(sh.getLastRow()>=2){var ids=sh.getRange(2,1,sh.getLastRow()-1,2).getValues();for(var i=0;i<ids.length;i++){if(wlTextV2812161_(ids[i][0])===store.id&&wlTextV2812161_(ids[i][1])===productId){found=i+2;break;}}}
  var now=new Date(),row=[store.id,productId,p.sell===false?false:true,customPrice,p.markup===''||p.markup===null||p.markup===undefined?'':Math.max(0,wlNumV2812161_(p.markup,0)),p.fixed===''||p.fixed===null||p.fixed===undefined?'':Math.max(0,wlNumV2812161_(p.fixed,0)),!!p.featured,wlNumV2812161_(p.sort,0),found?sh.getRange(found,9).getValue()||now:now,now,session.vendorName||session.vendorId,wlTextV2812161_(p.note)];if(found)sh.getRange(found,1,1,12).setValues([row]);else sh.getRange(sh.getLastRow()+1,1,1,12).setValues([row]);return {ok:true,override:wlOverridesForStoreV2812161_(store.id)[productId]};
}
function vendorWhiteLabelUpdateOrderV2812161(sessionToken,orderId,patch){
  var session=requireVendorSession_(sessionToken),id=wlTextV2812161_(orderId),p=patch||{},sh=ensureWhiteLabelSheetsV2812161_().order;if(!id||sh.getLastRow()<2)throw new Error('找不到訂單。');var found=sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true).findNext();if(!found)throw new Error('找不到訂單。');var row=found.getRow(),r=sh.getRange(row,1,1,29).getValues()[0];if(wlTextV2812161_(r[3])!==session.vendorId)throw new Error('無權限操作此訂單。');
  var payAllowed=['待確認','已確認','未付款','已付款','已退款'],orderAllowed=['新訂單','處理中','已完成','已取消'];if(p.paymentStatus!==undefined){var ps=wlTextV2812161_(p.paymentStatus);if(payAllowed.indexOf(ps)<0)throw new Error('不支援的收款狀態。');r[17]=ps;}if(p.orderStatus!==undefined){var os=wlTextV2812161_(p.orderStatus);if(orderAllowed.indexOf(os)<0)throw new Error('不支援的訂單狀態。');r[18]=os;}if(p.vendorNote!==undefined)r[22]=wlTextV2812161_(p.vendorNote).slice(0,500);r[23]=session.vendorName||session.vendorId;r[24]=new Date();sh.getRange(row,1,1,29).setValues([r]);return {ok:true,order:wlOrderObjV2812161_(r)};
}

function adminWhiteLabelListStoresV2812161(sessionToken){var s=requireSession_(sessionToken);assertPermission_(s,'ADMIN');return {ok:true,version:WHITE_LABEL_VERSION_V2812161,stores:wlGetStoresV2812161_(true)};}
function adminWhiteLabelUpsertStoreV2812161(sessionToken,payload){
  var session=requireSession_(sessionToken);assertPermission_(session,'ADMIN');var p=payload||{},vendor=getVendorById_(wlTextV2812161_(p.vendorId),true);if(!vendor)throw new Error('找不到指定廠商。');var sh=ensureWhiteLabelSheetsV2812161_().store,store=p.id?wlGetStoreByIdV2812161_(p.id,true):null,now=new Date(),slug=wlSlugV2812161_(p.slug);if(!slug)slug=wlSlugV2812161_(vendor.id.replace(/^VEN-/i,'').toLowerCase());if(!slug)throw new Error('請設定商城 Slug。');var dup=wlGetStoresV2812161_(true).find(function(x){return x.slug===slug&&(!store||x.id!==store.id);});if(dup)throw new Error('商城 Slug 已被使用。');var id=store?store.id:wlIdV2812161_('WLS'),row=store?store.row:sh.getLastRow()+1,created=store?store.createdAt:now,values=[id,vendor.id,wlTextV2812161_(p.name)||vendor.name,wlBoolV2812161_(p.enabled,false),slug,wlTextV2812161_(p.logoUrl),wlHexV2812161_(p.primary,'#111827'),wlHexV2812161_(p.accent,'#E11D48'),wlHexV2812161_(p.background,'#F8FAFC'),wlSafeLayoutV2812161_(p.layout),Math.max(0,wlNumV2812161_(p.defaultMarkup,10)),wlRoundUnitV2812161_(p.roundUnit||10),wlTextV2812161_(p.line),wlTextV2812161_(p.instagram),wlTextV2812161_(p.hero)||'新收藏，從這裡開始。',wlTextV2812161_(p.subhero)||'同步最新商品與預購資訊',wlTextV2812161_(p.paymentNote),wlTextV2812161_(p.footer),wlTextV2812161_(p.hiddenCategories),created,now,session.name||'管理員',wlTextV2812161_(p.note)];sh.getRange(row,1,1,23).setValues([values]);return {ok:true,store:wlGetStoreByIdV2812161_(id,true)};
}

// ===== Public RPC 擴充：追加式，不破壞原路由 =====
(function installWhiteLabelRpcV2812161_(){
  try{
    var reads=['getPublicVendorStoreV2812161','getPublicVendorStoreConfigV2812161','getVendorWhiteLabelLoginOptionsV2812161'];
    var writes=['submitVendorCartV2812161','vendorWhiteLabelLoginV2812161','vendorWhiteLabelRefreshV2812161','vendorWhiteLabelSaveStoreV2812161','vendorWhiteLabelSavePricingV2812161','vendorWhiteLabelSaveProductOverrideV2812161','vendorWhiteLabelUpdateOrderV2812161','vendorWhiteLabelProductsV2812161'];
    reads.forEach(function(a){if(WANWAN_PUBLIC_READ_ACTIONS_V271.indexOf(a)<0)WANWAN_PUBLIC_READ_ACTIONS_V271.push(a);});
    writes.forEach(function(a){if(WANWAN_PUBLIC_WRITE_ACTIONS_V271.indexOf(a)<0)WANWAN_PUBLIC_WRITE_ACTIONS_V271.push(a);});
    var oldInvoke=invokePublicRpcActionV271_;
    invokePublicRpcActionV271_=function(action,args,writeOnly){
      action=wlTextV2812161_(action);args=Array.isArray(args)?args:[];
      switch(action){
        case 'getPublicVendorStoreV2812161': return getPublicVendorStoreV2812161(args[0],args[1]||{});
        case 'getPublicVendorStoreConfigV2812161': return getPublicVendorStoreConfigV2812161(args[0]);
        case 'getVendorWhiteLabelLoginOptionsV2812161': return getVendorWhiteLabelLoginOptionsV2812161();
        case 'submitVendorCartV2812161': return submitVendorCartV2812161(args[0],args[1]||{});
        case 'vendorWhiteLabelLoginV2812161': return vendorWhiteLabelLoginV2812161(args[0],args[1],args[2]);
        case 'vendorWhiteLabelRefreshV2812161': return vendorWhiteLabelRefreshV2812161(args[0],args[1]);
        case 'vendorWhiteLabelSaveStoreV2812161': return vendorWhiteLabelSaveStoreV2812161(args[0],args[1],args[2]||{});
        case 'vendorWhiteLabelSavePricingV2812161': return vendorWhiteLabelSavePricingV2812161(args[0],args[1],args[2]||{});
        case 'vendorWhiteLabelSaveProductOverrideV2812161': return vendorWhiteLabelSaveProductOverrideV2812161(args[0],args[1],args[2]||{});
        case 'vendorWhiteLabelUpdateOrderV2812161': return vendorWhiteLabelUpdateOrderV2812161(args[0],args[1],args[2]||{});
        case 'vendorWhiteLabelProductsV2812161': return vendorWhiteLabelProductsV2812161(args[0],args[1],args[2]||{});
      }
      return oldInvoke(action,args,writeOnly);
    };
  }catch(e){console.warn('white-label rpc install failed',e);}
})();
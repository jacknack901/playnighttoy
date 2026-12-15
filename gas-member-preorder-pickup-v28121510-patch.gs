// 頑夜 TOY｜會員預購自助確認領貨＋完成後累積點數 v28.12.15.10
// 基準：Code_20261215_發票Raster加速縮紙_v2812158.gs
//
// 【整合點 1】WANWAN_PUBLIC_WRITE_ACTIONS_V271 加入：
// 'memberConfirmPreorderPickupV28121510'
//
// 【整合點 2】invokePublicRpcActionV271_ switch 加入：
// case 'memberConfirmPreorderPickupV28121510':
//   return memberConfirmPreorderPickupV28121510(args[0],args[1],args[2]);
//
// 【整合點 3】enhanceV28MemberPortalData_() 回傳前加入：
// data.memberPreorderPickupEnabled=true;
// data.memberPreorderPickupVersion=MEMBER_PREORDER_PICKUP_VERSION_V28121510;
//
// 【整合點 4】最新版 getMemberPortalPreorders_() 每筆資料加入：
// canMemberConfirmPickup:
//   cls.rawStatus==='已通知' && Number(p.balance||0)<=0 && !!cleanText_(r[7]),
//
// 完整整合版另有 Code_20261215_會員預購領貨點數_v28121510.gs。

const MEMBER_PREORDER_PICKUP_VERSION_V28121510='28.12.15.10-member-preorder-pickup';

function memberConfirmPreorderPickupV28121510(memberToken,deviceId,preorderId){
  const memberSession=requireMemberPortalSession_(memberToken,deviceId);
  preorderId=cleanText_(preorderId);
  if(!preorderId)throw new Error('缺少預購 ID。');

  const ss=getSpreadsheetV260_();
  const sh=ss.getSheetByName(CONFIG.PREORDER_SHEET);
  if(!sh)throw new Error('預購資料暫時無法讀取。');

  const row=findRowByExactId_(sh,preorderId);
  if(!row)throw new Error('找不到這筆預購。');

  const width=Math.min(Math.max(20,sh.getLastColumn()),32);
  const r=sh.getRange(row,1,1,width).getValues()[0];
  const customerId=cleanText_(r[2]);
  if(customerId!==cleanText_(memberSession.customerId)){
    throw new Error('這筆預購不屬於目前登入的會員。');
  }

  const status=cleanText_(r[14])||'預購中';
  if(status==='取消')throw new Error('已取消的預購不能完成領貨。');

  if(status==='已取貨'){
    const base=getMemberPortalDataByCustomerId_(ss,customerId);
    return {
      ok:true,replayed:true,preorderId:maskRecordIdForPortal_(preorderId),
      status:'已取貨',displayStatus:'已領貨',pointsAdded:0,
      data:enhanceV28MemberPortalData_(ss,customerId,base),
      version:MEMBER_PREORDER_PICKUP_VERSION_V28121510
    };
  }

  // 客戶只能自行完成「門市已通知」的預購，避免還在預購中就誤按結案。
  if(status!=='已通知'){
    throw new Error('商品尚未進入可確認領貨狀態，請先等門市通知。');
  }

  const total=Math.max(0,round2_(r[10]));
  const paid=Math.max(0,round2_(r[11]));
  const balance=Math.max(0,round2_(r[12]));
  if(balance>0||paid<total){
    throw new Error('尚有尾款 '+balance+' 元，請先完成付款再確認領貨。');
  }

  const barcode=cleanText_(r[7]);
  if(!barcode){
    throw new Error('這筆預購尚未綁定正式商品條碼，請洽門市人員完成領貨。');
  }

  // 只在伺服器內建立極短效內部 Session；不回傳給瀏覽器。
  // 目的：完整沿用正式「預購取貨 -> 正式銷售 -> 庫存 -> 點數」流程，
  // 不另外建立第二套銷售或點數邏輯。
  const internalToken=
    Utilities.getUuid().replace(/-/g,'')+
    Utilities.getUuid().replace(/-/g,'');
  const internalSession={
    operator:'會員自助領貨｜'+customerId,
    role:'管理員',
    deviceKey:'MEMBER-PICKUP-'+customerId,
    createdAt:Date.now(),
    posFast:true,
    memberSelfPickup:true
  };
  const cache=CacheService.getScriptCache();
  cache.put('session:'+internalToken,JSON.stringify(internalSession),120);

  try{
    const res=(typeof setCustomerPreorderStatusV2812143==='function')
      ? setCustomerPreorderStatusV2812143(internalToken,{
          preorderId:preorderId,
          status:'已取貨',
          statusNote:'會員官網自行確認已領貨'
        })
      : completePreorderPickup(internalToken,preorderId);

    const sale=res&&res.sale?res.sale:null;
    const pointsAdded=Math.trunc(toNumber_(sale&&sale.memberPointDelta));
    const base=getMemberPortalDataByCustomerId_(ss,customerId);

    return {
      ok:true,
      replayed:!!(res&&res.replayed),
      preorderId:maskRecordIdForPortal_(preorderId),
      status:'已取貨',
      displayStatus:'已領貨',
      pointsAdded:pointsAdded,
      completedAmount:total,
      data:enhanceV28MemberPortalData_(ss,customerId,base),
      version:MEMBER_PREORDER_PICKUP_VERSION_V28121510
    };
  }finally{
    cache.remove('session:'+internalToken);
  }
}

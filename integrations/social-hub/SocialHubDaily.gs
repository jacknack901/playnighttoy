/**
 * PLAY NIGHT TOY Social Hub v0.1 — standalone Apps Script project.
 * Never paste tokens into source or public GitHub. Configure Script Properties.
 * Default: DRY RUN, no actual publish.
 */
const PN_CHANNELS = ['instagram','facebook','threads','line_group','line_openchat'];
const PN_COLUMNS = ['key','jobId','platform','due','state','payload','remoteId','note','updatedAt'];
const PN_ZONE = 'Asia/Taipei';

function PN_prop(key, fallback) {
  const v = PropertiesService.getScriptProperties().getProperty(key);
  return v == null ? (fallback || '') : v;
}
function PN_required(key) {
  const v = PN_prop(key);
  if (!v) throw new Error('Missing setting: ' + key);
  return v;
}
function PN_sheet() {
  const ss = SpreadsheetApp.openById(PN_required('SOCIAL_QUEUE_SHEET_ID'));
  let s = ss.getSheetByName('社群發布佇列');
  if (!s) {
    s = ss.insertSheet('社群發布佇列');
    s.getRange(1,1,1,PN_COLUMNS.length).setValues([PN_COLUMNS]);
    s.setFrozenRows(1);
  }
  if (s.getRange(1,1,1,PN_COLUMNS.length).getDisplayValues()[0].join('|') !== PN_COLUMNS.join('|')) {
    throw new Error('Unexpected queue header');
  }
  return s;
}
function PN_locked(fn) {
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('Hub busy');
  try { return fn(); } finally { lock.releaseLock(); }
}
function PN_rows(s) {
  return s.getLastRow()>1 ? s.getRange(2,1,s.getLastRow()-1,PN_COLUMNS.length).getValues() : [];
}
function PN_validate(p) {
  if (!p || p.schemaVersion !== 1 || !/^[a-zA-Z0-9_.:-]{1,96}$/.test(p.jobId || '')) throw new Error('Invalid jobId/schema');
  if (typeof p.source !== 'string' || !p.source || p.source.length>100) throw new Error('Invalid source');
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(p.publishAt || '') || !Number.isFinite(Date.parse(p.publishAt))) throw new Error('publishAt must be ISO timestamp with offset');
  if (!Array.isArray(p.platforms) || !p.platforms.length || new Set(p.platforms).size!==p.platforms.length || p.platforms.some(x=>!PN_CHANNELS.includes(x))) throw new Error('Invalid platforms');
  if (!p.captions || typeof p.captions.default!=='string' || !p.captions.default.trim()) throw new Error('Missing default caption');
  if (!Array.isArray(p.media) || p.media.length>10 || p.media.some(x=>!x || x.mime!=='image/jpeg' || typeof x.url!=='string' || !/^https:\/\/[^/\s]+\/\S+$/.test(x.url))) throw new Error('media must contain HTTPS JPEG URLs');
  if (p.media.length>4 && p.platforms.includes('line_group')) throw new Error('LINE supports at most four images plus one text in this adapter');
  if (p.platforms.includes('instagram') && !p.media.length) throw new Error('Instagram requires media');
  if (p.platforms.includes('threads') && (p.captions.threads || p.captions.default).length>500) throw new Error('Provide Threads caption <=500 chars');
  if (p.platforms.includes('instagram') && (p.captions.instagram || p.captions.default).length>2200) throw new Error('Instagram caption too long');
  if (p.platforms.includes('line_group') && (p.captions.line_group || p.captions.default).length>5000) throw new Error('LINE text too long');
  if (JSON.stringify(p).length>40000) throw new Error('Payload too large for a queue cell');
  return p;
}
// Called by any trusted producer inside this GAS project.
function PN_enqueue(payload) {
  const p=PN_validate(payload);
  return PN_locked(()=>{
    const s=PN_sheet(), rows=PN_rows(s), raw=JSON.stringify(p), created=[];
    for (const channel of p.platforms) {
      const prior=rows.find(r=>r[0]===p.jobId+':'+channel);
      if (prior && prior[5]!==raw) throw new Error('JobId already exists with different payload');
    }
    for (const channel of p.platforms) {
      const key=p.jobId+':'+channel;
      if (rows.some(r=>r[0]===key)) continue;
      const state=channel==='line_openchat'?'MANUAL_REQUIRED':'READY';
      created.push([key,p.jobId,channel,p.publishAt,state,raw,'','',new Date()]);
    }
    if (created.length) s.getRange(s.getLastRow()+1,1,created.length,PN_COLUMNS.length).setValues(created);
    return {ok:true,jobId:p.jobId,created:created.length};
  });
}
// Optional server-to-server ingress. Standalone deployment only, not existing POS doPost.
// Envelope: {timestamp: unix seconds, body: JSON string, signature: lowercase hex HMAC-SHA256(timestamp+"."+body)}.
// jobId deduplicates repeated signed requests. Replays with changed content are rejected.
function doPost(e) {
  try {
    const raw=e&&e.postData&&e.postData.contents || '';
    if (raw.length>65000) throw new Error('request too large');
    const env=JSON.parse(raw), stamp=String(env.timestamp);
    if (!/^\d{10}$/.test(stamp) || Math.abs(Date.now()/1000-Number(stamp))>300 || typeof env.body!=='string') throw new Error('expired/invalid');
    const sig=Utilities.computeHmacSha256Signature(stamp+'.'+env.body,PN_required('SOCIAL_INGRESS_SECRET'))
      .map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
    if (!PN_equal(sig,String(env.signature||''))) throw new Error('invalid signature');
    return PN_json(PN_enqueue(JSON.parse(env.body)));
  } catch (_) { return PN_json({ok:false,error:'Request rejected; verify signature, schema and jobId'}); }
}
function PN_equal(a,b) {
  if (a.length!==b.length) return false;
  let diff=0; for(let i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function PN_json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function PN_install() {
  PN_locked(()=>PN_sheet());
  if (!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='PN_worker')) {
    ScriptApp.newTrigger('PN_worker').timeBased().everyMinutes(5).create();
  }
}
function PN_worker() {
  // Process one platform per invocation; leave ambiguous publish attempts for reconciliation.
  const claim=PN_locked(()=>{
    const s=PN_sheet(), rows=PN_rows(s);
    for (let i=0;i<rows.length;i++) {
      const r=rows[i], n=i+2;
      if (r[4]==='PROCESSING' && Date.now()-new Date(r[8]).getTime()>15*60000) {
        s.getRange(n,5,1,5).setValues([['REVIEW',r[5],r[6],'Interrupted; verify external post before retry',new Date()]]);
        continue;
      }
      if (r[4]!=='READY' || new Date(r[3]).getTime()>Date.now()) continue;
      if (PN_prop('SOCIAL_LIVE')!=='true') continue;
      if (/^daily-\d{8}$/.test(String(r[1])) && String(r[1])!=='daily-'+PN_dailyDate()) {
        s.getRange(n,5,1,5).setValues([['REVIEW',r[5],r[6],'Stale daily content; not published',new Date()]]); continue;
      }
      if (PN_prop('ENABLE_'+r[2].toUpperCase())!=='true') continue;
      s.getRange(n,5,1,5).setValues([['PROCESSING',r[5],'','',new Date()]]);
      SpreadsheetApp.flush();
      return {row:n,key:r[0],platform:r[2],payload:JSON.parse(r[5])};
    }
    return null;
  });
  if (!claim) return;
  let result,state,note='';
  try { result=PN_dispatch(claim.platform,claim.payload); state='PUBLISHED'; }
  catch(e) {state='REVIEW'; note=String(e.message||e).slice(0,400);}
  PN_locked(()=>{
    const s=PN_sheet(), row=PN_rows(s).findIndex(r=>r[0]===claim.key)+2;
    if (row<2) throw new Error('Queue key missing');
    s.getRange(row,5,1,5).setValues([[state,JSON.stringify(claim.payload),result||'',note,new Date()]]);
  });
}
function PN_http(url,method,token,payload,json,headers) {
  const opts={method:method,muteHttpExceptions:true,headers:Object.assign({},headers||{})};
  if(token) opts.headers.Authorization='Bearer '+token;
  if(payload) {opts.payload=json?JSON.stringify(payload):payload; if(json) opts.contentType='application/json';}
  const r=UrlFetchApp.fetch(url,opts), c=r.getResponseCode();
  // Never log response bodies containing tokens, user content or sensitive details.
  if(c<200 || c>=300) throw new Error('Provider HTTP '+c+'; verify status before retry');
  let data; try { data=JSON.parse(r.getContentText()||'{}'); } catch (_) {throw new Error('Unexpected provider response');}
  if(data.error) throw new Error('Provider returned an error; verify status');
  return data;
}
function PN_id(x) {if(!x||!x.id) throw new Error('Missing provider id');return String(x.id);}
function PN_graphBase() {
  const v=PN_required('META_GRAPH_VERSION');
  if(!/^v\d+\.\d+$/.test(v)) throw new Error('Invalid graph version');
  return 'https://graph.facebook.com/'+v+'/';
}
function PN_wait(base,id,token,kind) {
  for(let n=0;n<12;n++){
    const field=kind==='threads'?'status':'status_code';
    const s=PN_http(base+encodeURIComponent(id)+'?fields='+field,'get',token)[field];
    if(s==='FINISHED')return;
    if(s==='ERROR'||s==='EXPIRED'||s==='PUBLISHED')throw new Error('Unexpected container state: '+s);
    Utilities.sleep(2500);
  }
  throw new Error('Container not ready; review before retry');
}
function PN_dispatch(platform,p) {
  const caption=p.captions[platform]||p.captions.default;
  const urls=p.media.map(m=>m.url);
  if(platform==='instagram'){
    // Facebook Login route, professional Instagram account connected to FB Page.
    const host=PN_required('IG_GRAPH_HOST');
    if(!['graph.instagram.com','graph.facebook.com'].includes(host)) throw new Error('Invalid IG host');
    const base='https://'+host+'/'+PN_required('META_GRAPH_VERSION')+'/', token=PN_required('IG_ACCESS_TOKEN'), user=PN_required('IG_USER_ID');
    const endpoint=base+encodeURIComponent(user)+'/media';
    let id;
    if(urls.length===1) id=PN_id(PN_http(endpoint,'post',token,{image_url:urls[0],caption:caption}));
    else {
      const children=urls.map(u=>PN_id(PN_http(endpoint,'post',token,{image_url:u,is_carousel_item:'true'})));
      children.forEach(c=>PN_wait(base,c,token,'instagram'));
      id=PN_id(PN_http(endpoint,'post',token,{media_type:'CAROUSEL',children:children.join(','),caption:caption}));
    }
    PN_wait(base,id,token,'instagram');
    return PN_id(PN_http(base+encodeURIComponent(user)+'/media_publish','post',token,{creation_id:id}));
  }
  if(platform==='facebook'){
    const base=PN_graphBase(), token=PN_required('FB_PAGE_TOKEN'), page=encodeURIComponent(PN_required('FB_PAGE_ID'));
    if(!urls.length) return PN_id(PN_http(base+page+'/feed','post',token,{message:caption}));
    const photos=urls.map(u=>({media_fbid:PN_id(PN_http(base+page+'/photos','post',token,{url:u,published:'false'}))}));
    return PN_id(PN_http(base+page+'/feed','post',token,{message:caption,attached_media:JSON.stringify(photos)}));
  }
  if(platform==='threads'){
    const base='https://graph.threads.net/v1.0/', token=PN_required('THREADS_ACCESS_TOKEN'), user=encodeURIComponent(PN_required('THREADS_USER_ID'));
    const ep=base+user+'/threads';
    let params={text:caption};
    if(!urls.length) params.media_type='TEXT';
    else if(urls.length===1) Object.assign(params,{media_type:'IMAGE',image_url:urls[0]});
    else {
      const children=urls.map(u=>PN_id(PN_http(ep,'post',token,{media_type:'IMAGE',image_url:u,is_carousel_item:'true'})));
      children.forEach(c=>PN_wait(base,c,token,'threads'));
      Object.assign(params,{media_type:'CAROUSEL',children:children.join(',')});
    }
    const id=PN_id(PN_http(ep,'post',token,params));
    PN_wait(base,id,token,'threads');
    return PN_id(PN_http(base+user+'/threads_publish','post',token,{creation_id:id}));
  }
  if(platform==='line_group'){
    const token=PN_required('LINE_CHANNEL_TOKEN'), to=PN_required('LINE_GROUP_ID');
    if(!/^C[0-9a-fA-F]{32}$/.test(to)) throw new Error('Configure a real LINE group ID');
    const msgs=[{type:'text',text:caption}].concat(urls.map(u=>({type:'image',originalContentUrl:u,previewImageUrl:u})));
    const r=PN_http('https://api.line.me/v2/bot/message/push','post',token,{to:to,messages:msgs},true,{'X-Line-Retry-Key':Utilities.getUuid()});
    return r.sentMessages ? r.sentMessages.map(m=>m.id).join(',') : 'accepted (not delivery confirmation)';
  }
  throw new Error('Unsupported channel; manual action required');
}
// Generate a data-only input for the daily renderer; this does NOT create images or post.
function PN_dailyProducts() {
  const sheet=SpreadsheetApp.openById(PN_required('CATALOG_SHEET_ID')).getSheetByName('線上商品管理');
  if(!sheet) throw new Error('Catalog sheet missing');
  const data=sheet.getDataRange().getDisplayValues(), header=data.shift();
  const idx=n=>{const i=header.indexOf(n);if(i<0)throw new Error('Missing column: '+n);return i;};
  const cols=['商品 ID','建立時間','類型','分類','商品名稱','售價','結單日期','Drive File ID','上架','狀態','可售庫存（空白=不限）'].map(idx);
  const today=Utilities.formatDate(new Date(),PN_ZONE,'yyyy-MM-dd');
  const products=data.map(r=>{
    const [id,created,type,category,name,price,deadline,driveId,active,status,stock]=cols.map(i=>r[i]);
    const day=String(deadline).replace(/\//g,'-').replace(/^(\d{4})-(\d{1,2})-(\d{1,2})$/,(_,y,m,d)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'));
    return {id,created,type,category,name,price:Number(String(price).replace(/,/g,'')),deadline:day,driveId,active,status,stock};
  }).filter(p=>p.id&&p.name&&p.type==='預購'&&p.active.toUpperCase()==='TRUE'&&p.status==='上架中'&&p.driveId&&p.price>0&&(!p.stock||Number(p.stock)>0)&&(!p.deadline||(/^\d{4}-\d{2}-\d{2}$/.test(p.deadline)&&p.deadline>=today)));
  // Date-only records on today's date need a live availability check at publishing time.
  const uniq=arr=>Array.from(new Map(arr.map(p=>[p.id,p])).values());
  const closing=uniq(products.filter(p=>p.deadline)).sort((a,b)=>a.deadline.localeCompare(b.deadline)).slice(0,6);
  const newest=uniq(products).sort((a,b)=>b.created.localeCompare(a.created));
  const picks=[], used=new Set();
  for(const p of newest) {if(!used.has(p.category)&&picks.length<5){picks.push(p);used.add(p.category);}}
  for(const p of newest) {if(picks.length>=5)break;if(!picks.some(q=>q.id===p.id))picks.push(p);}
  return {date:today,picks,closing,needsLiveCheck:true};
}
function PN_test() {
  const p={schemaVersion:1,jobId:'smoke-test',source:'test',publishAt:'2020-01-01T11:00:00+08:00',platforms:['threads'],captions:{default:'Test'},media:[]};
  PN_validate(p);
  if(!PN_equal('abc','abc')||PN_equal('abc','abd'))throw new Error('HMAC compare test failed');
  let failed=false;try{PN_validate(Object.assign({},p,{platforms:['unknown']}));}catch(_){failed=true;}
  if(!failed)throw new Error('Invalid platform accepted');
  return 'Pure validation smoke tests passed; no external publication';
}


// Daily bridge: the existing 11:00 ChatGPT task uploads a manifest LAST.
// Install in the separate social GAS project, not the shop/POS project.
const PN_DAILY_FOLDER='1QPkQVNbt6gm03b3Toozs4Qt0qVk1t5nZ';
function PN_dailyFolder(){return DriveApp.getFolderById(PN_DAILY_FOLDER);}
function PN_dailyDate(){return Utilities.formatDate(new Date(),PN_ZONE,'yyyyMMdd');}
function PN_dailyFile(folder,name){
  const it=folder.getFilesByName(name);
  if(!it.hasNext())return null;
  const f=it.next();
  if(it.hasNext())throw new Error('Duplicate daily file: '+name);
  return f;
}
function PN_sha(bytes){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,bytes).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');}
function PN_dailyIngest(){
  const d=PN_dailyDate(), folder=PN_dailyFolder();
  // Never ingest stale or future files or publish before 11:00 Taiwan time.
  if(Number(Utilities.formatDate(new Date(),PN_ZONE,'HHmm'))<1100)return {ok:true,waiting:'11:00'};
  const manifest=PN_dailyFile(folder,d+'_READY.json');
  if(!manifest)return {ok:true,waiting:'daily content'};
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('PN_DAILY_LAST_QUEUED')===d)return {ok:true,alreadyQueued:true};
  const m=JSON.parse(manifest.getBlob().getDataAsString('UTF-8'));
  if(m.date!==d||m.schemaVersion!==1||!Array.isArray(m.images)||m.images.length!==3||!m.captions||typeof m.captions.default!=='string'||!m.captions.default.trim()||typeof m.captions.threads!=='string'||!m.captions.threads.trim()||m.captions.threads.length>500||m.captions.default.length>2200)throw new Error('Invalid daily manifest');
  const media=[];
  for(let i=0;i<3;i++){
    const name=d+'_0'+(i+1)+'.jpg', item=m.images[i];
    if(!item||item.name!==name||! /^[a-f0-9]{64}$/.test(item.sha256||''))throw new Error('Invalid image manifest');
    const f=PN_dailyFile(folder,name);
    if(!f||f.getMimeType()!=='image/jpeg'||f.getSize()>8*1024*1024)throw new Error('Missing/invalid JPEG: '+name);
    const bytes=f.getBlob().getBytes();
    if((bytes[0]&255)!==255||(bytes[1]&255)!==216||PN_sha(bytes)!==item.sha256)throw new Error('JPEG checksum mismatch: '+name);
    // Only these three explicitly intended public marketing files are shared.
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
    const url='https://lh3.googleusercontent.com/d/'+f.getId();
    const resp=UrlFetchApp.fetch(url,{muteHttpExceptions:true,followRedirects:true});
    const blob=resp.getBlob(), b=blob.getBytes();
    if(resp.getResponseCode()!==200||!/^image\/jpeg(?:;|$)/i.test(blob.getContentType())||(b[0]&255)!==255||(b[1]&255)!==216)throw new Error('Public JPEG URL unavailable: '+name);
    media.push({url:url,mime:'image/jpeg'});
  }
  const result=PN_enqueue({schemaVersion:1,jobId:'daily-'+d,source:'daily-preorder',publishAt:d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6,8)+'T11:00:00+08:00',platforms:['facebook','instagram','threads','line_openchat'],captions:m.captions,media:media});
  props.setProperty('PN_DAILY_LAST_QUEUED',d);
  return result;
}
function PN_dailyTick(){
  // Lock intake separately from PN_enqueue's script lock to avoid nesting.
  // Queue idempotency protects overlapping runs.
  try {PN_dailyIngest();} catch(e){console.error('Daily intake: '+String(e.message||e));}
  for(let i=0;i<3;i++)PN_worker();
}
function PN_dailySetup(){
  const p=PropertiesService.getScriptProperties();
  ['FB_PAGE_ID','FB_PAGE_TOKEN','IG_USER_ID','IG_ACCESS_TOKEN','IG_GRAPH_HOST','THREADS_USER_ID','THREADS_ACCESS_TOKEN'].forEach(PN_required);
  if(!['graph.instagram.com','graph.facebook.com'].includes(PN_required('IG_GRAPH_HOST')))throw new Error('Invalid IG host');
  PN_dailyFolder().getName();
  if(!PN_prop('SOCIAL_QUEUE_SHEET_ID')){
    const ss=SpreadsheetApp.create('頑夜TOY｜社群發布紀錄');
    p.setProperty('SOCIAL_QUEUE_SHEET_ID',ss.getId());
    DriveApp.getFileById(ss.getId()).moveTo(PN_dailyFolder());
  }
  p.setProperties({META_GRAPH_VERSION:PN_prop('META_GRAPH_VERSION','v27.0'),SOCIAL_LIVE:'false',ENABLE_FACEBOOK:'true',ENABLE_INSTAGRAM:'true',ENABLE_THREADS:'true',ENABLE_LINE_GROUP:'false',ENABLE_LINE_OPENCHAT:'false'});
  PN_locked(()=>PN_sheet());
  Logger.log(PN_test());
  Logger.log('設定完成；尚未開啟自動發文。請執行 PN_dailyEnable 啟用。');
  Logger.log('發布紀錄：https://docs.google.com/spreadsheets/d/'+PN_required('SOCIAL_QUEUE_SHEET_ID')+'/edit');
}
function PN_dailyEnable(){
  ['SOCIAL_QUEUE_SHEET_ID','FB_PAGE_ID','FB_PAGE_TOKEN','IG_USER_ID','IG_ACCESS_TOKEN','IG_GRAPH_HOST','THREADS_USER_ID','THREADS_ACCESS_TOKEN'].forEach(PN_required);
  PN_dailyFolder().getName();
  // Remove only this hub's earlier worker trigger; preserve other functions.
  for(const t of ScriptApp.getProjectTriggers())if(['PN_worker','PN_dailyTick'].includes(t.getHandlerFunction()))ScriptApp.deleteTrigger(t);
  ScriptApp.newTrigger('PN_dailyTick').timeBased().everyMinutes(5).create();
  PropertiesService.getScriptProperties().setProperty('SOCIAL_LIVE','true');
  Logger.log('已啟用：每天台灣時間11點後，等當日完整圖文交付，再自動發布 FB、IG、Threads。');
}
function PN_dailyPause(){
  PropertiesService.getScriptProperties().setProperty('SOCIAL_LIVE','false');
  for(const t of ScriptApp.getProjectTriggers())if(['PN_worker','PN_dailyTick'].includes(t.getHandlerFunction()))ScriptApp.deleteTrigger(t);
  Logger.log('已暫停自動發布');
}

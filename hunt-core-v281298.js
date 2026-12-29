/* 頑夜 TOY｜打怪、挖礦、農場、逆轉幣、鑲嵌、每日的運算核心 v28.12.98
 * 由 tools/hunt-core-v281298.js 從後端自動產生，請不要手改。按下按鈕時先在手機算出結果，後端再用同一套算式重算、存檔。 */
(function(){
'use strict';
let ENV={c:{},ec:{on:false},used:{n:0},guard:{},off:{}},HOOK={qty:()=>0,name:id=>id};
const PLAIN=()=>{throw new Error('這個動作要連線才能做。')};
function tcDay_V281235_(d){return new Date(d.getTime()+288e5).toISOString().slice(0,10)}
function ecConfig_V281268_(){return ENV.ec}function ecUsed_V281268_(){return ENV.used}function tcGuard_V281236_(){return ENV.guard}
function bgQty_V281241_(ss,m,id){return HOOK.qty(id)}function bgItem_V281241_(ss,id){return{id:id,name:HOOK.name(id),icon:id,status:ENV.off[id]?'停用':'啟用'}}
const fmFolk_V281298_=PLAIN,vnMap_V281268_=PLAIN,vlPub_V281262_=PLAIN,vxHold_V281298_=PLAIN,vxFree_V281298_=()=>{},ecSolid_V281268_=PLAIN,vxSince_V281298_=PLAIN,dpRows_V281249_=()=>[],avPets_V281237_=()=>[],cpRules_V281243_=PLAIN,cpLeft_V281243_=PLAIN,cpMade_V281243_=PLAIN,rwBudget_V281248_=PLAIN,avJson_V281237_=(t,d)=>{try{return JSON.parse(t)}catch(e){return d}},ldHash_V281244_=PLAIN,soDo_V281300_=PLAIN,guBonus_V281300_=()=>0,cgLib_V281400_=()=>{if(!window.CG)throw new Error('卡牌館還沒載入，請再按一次。');return window.CG};
const SpreadsheetApp={flush(){}};

const HN_SHEET_V281266 = '打怪進度';
const HN_RARE_V281266 = ['普通', '精良', '稀有', '史詩', '傳說', '神話'];
const HN_RMUL_V281266 = [1, 1.25, 1.6, 2.1, 2.8, 3.8];
const HN_RATE_V281266 = [5400, 2850, 1280, 390, 72, 8];
const HN_PITY_V281266 = [25, 150];
const HN_SLOT_V281266 = [
  { id: 'weapon', name: '武器', atk: 13, hp: 0, def: 0 }, { id: 'head', name: '頭盔', atk: 0, hp: 46, def: 2 }, { id: 'body', name: '衣甲', atk: 0, hp: 70, def: 4 },
  { id: 'hand', name: '手套', atk: 5, hp: 0, def: 1 }, { id: 'foot', name: '鞋子', atk: 0, hp: 38, def: 3 }, { id: 'ring', name: '飾品', atk: 6, hp: 16, def: 0 },
  { id: 'cape', name: '披風', atk: 0, hp: 42, def: 3 }, { id: 'charm', name: '護符', atk: 5, hp: 24, def: 1 }
];
const HN_SET_V281270 = [['赤焰', [0, 8], [0, 15]], ['寒霜', [2, 15], [1, 15]], ['雷霆', [3, 4], [4, 30]], ['森靈', [1, 10], [5, 3]], ['暗影', [3, 3], [8, 20]], ['黃金', [6, 20], [6, 40]], ['聖光', [1, 8], [2, 20]], ['流星', [8, 10], [0, 12]]];
const HN_AFFIX_V281266 = [['攻擊', 4, 10, 1], ['生命', 5, 12, .8], ['防禦', 6, 14, .4], ['暴擊率', 2, 5, 1.6], ['暴擊傷害', 8, 20, .5], ['吸血', 1, 3, 2.4], ['金幣', 5, 12, .3], ['經驗', 4, 10, .3], ['技能傷害', 5, 12, .7]];
const HN_TRAIT_V281266 = [
  ['一般', '沒有特別的能力', 1, 1, 1], ['厚皮', '防禦很高，用「破甲」打', 1, 1, 2.4], ['靈活', '18% 機率閃開', 1, .95, 1], ['狂暴', '攻擊高、血少', 1.28, .85, 1],
  ['再生', '每回合回復 2% 血，打久了不利', 1, .95, 1], ['巨大', '血很多、攻擊低', .9, 1.35, 1], ['荊棘', '反彈 10% 傷害', 1, .95, 1]
];
const HN_SKILL_V281266 = [
  { id: 'slam', name: '重擊', r: 0, cd: 3, desc: '造成 180% 傷害', x: 1.8 },
  { id: 'combo', name: '連斬', r: 0, cd: 4, desc: '連打 3 下，每下 75%', x: .75, n: 3 },
  { id: 'heal', name: '治癒', r: 0, cd: 6, desc: '回復 16% 生命', heal: .16 },
  { id: 'guard', name: '護盾', r: 0, cd: 6, desc: '擋下 18% 生命的傷害', shield: .18 },
  { id: 'fire', name: '火球', r: 1, cd: 4, desc: '130% 傷害，再燃燒 3 回合，每回合 35%', x: 1.3, burn: .35 },
  { id: 'ice', name: '冰錐', r: 1, cd: 5, desc: '130% 傷害，凍住怪物 1 回合（Boss 有一半機率擋掉）', x: 1.3, stun: 1 },
  { id: 'drain', name: '吸血牙', r: 1, cd: 5, desc: '150% 傷害，回復其中 40%', x: 1.5, drain: .4 },
  { id: 'pierce', name: '破甲', r: 1, cd: 6, desc: '120% 傷害，怪物防禦減半 4 回合', x: 1.2, crack: 4 },
  { id: 'bolt', name: '雷擊', r: 2, cd: 6, desc: '造成 320% 傷害', x: 3.2 },
  { id: 'roar', name: '戰吼', r: 2, cd: 7, desc: '攻擊提高 35%，持續 4 回合', rage: 4 },
  { id: 'finish', name: '斬殺', r: 2, cd: 5, desc: '150% 傷害，怪物血量低於 35% 時變 3 倍', x: 1.5, exec: .35 },
  { id: 'meteor', name: '流星雨', r: 3, cd: 7, desc: '連打 5 下，每下 100%', x: 1, n: 5 },
  { id: 'wave', name: '水刃', r: 0, cd: 4, desc: '造成 210% 傷害', x: 2.1 },
  { id: 'vine', name: '荊棘纏繞', r: 1, cd: 6, desc: '140% 傷害，怪物防禦減半 3 回合', x: 1.4, crack: 3 },
  { id: 'bless', name: '祝福', r: 1, cd: 7, desc: '回復 26% 生命', heal: .26 },
  { id: 'shadow', name: '影分身', r: 2, cd: 6, desc: '連打 4 下，每下 85%', x: .85, n: 4 },
  { id: 'nova', name: '冰霜新星', r: 2, cd: 7, desc: '220% 傷害，凍住怪物 1 回合（Boss 有一半機率擋掉）', x: 2.2, stun: 1 },
  { id: 'dragon', name: '龍息', r: 3, cd: 8, desc: '260% 傷害，再燃燒 3 回合，每回合 60%', x: 2.6, burn: .6 },
  { id: 'judge', name: '天罰', r: 3, cd: 8, desc: '造成 500% 傷害', x: 5 },
  { id: 'pCd', name: '破滅心法', r: 2, p: 'cd', v: 6, desc: '暴擊傷害 +6%' }, { id: 'pSkill', name: '奧義心法', r: 2, p: 'skill', v: 4, desc: '技能傷害 +4%' }, { id: 'pLeech', name: '血契心法', r: 3, p: 'leech', v: .5, desc: '吸血 +0.5%' },
  { id: 'pAtk', name: '力量心法', r: 1, p: 'atk', v: 5, desc: '攻擊 +5%' }, { id: 'pHp', name: '體魄心法', r: 0, p: 'hp', v: 6, desc: '生命 +6%' },
  { id: 'pDef', name: '鐵壁心法', r: 0, p: 'def', v: 8, desc: '防禦 +8%' }, { id: 'pCrit', name: '銳眼心法', r: 2, p: 'crit', v: 2, desc: '暴擊率 +2%' },
  { id: 'pGold', name: '尋寶心法', r: 0, p: 'gold', v: 5, desc: '掛機金幣 +5%' }, { id: 'pExp', name: '悟性心法', r: 1, p: 'exp', v: 5, desc: '掛機經驗 +5%' }
];
const HN_BOOK_V281266 = [6000, 3000, 850, 150];
const HN_BOOKPITY_V281266 = 40;
const HN_SLOTLV_V281266 = [1, 1, 20, 50, 100];
const HN_BAG_V281266 = 60;
const HN_ROUND_V281266 = 40;
const HN_TOP_V281266 = 5000;
const HN_SKTOP_V281266 = 20;
const HN_JOBLV_V281271 = [0, 10, 35, 80];
const HN_JOBPT_V281271 = [0, 10, 30, 60];
const HN_PTLV_V281271 = 3;
const HN_JOB_V281271 = [
  // 編號、名稱、第幾轉、前一職、說明、加成、閃避、技能
  { id: 'sword', name: '劍士', t: 1, up: '', desc: '血厚、耐打，新手最好上手', pct: { 0: 6, 1: 12, 2: 12 }, k: { name: '強力斬', cd: 4, desc: '造成 230% 傷害', x: 2.3 } },
  { id: 'knight', name: '騎士', t: 2, up: 'sword', desc: '坦克路線，越打越穩', pct: { 0: 6, 1: 18, 2: 22 }, k: { name: '盾擊', cd: 6, desc: '190% 傷害，凍住怪物 1 回合（Boss 有一半機率擋掉）', x: 1.9, stun: 1 } },
  { id: 'dragoon', name: '龍騎將', t: 3, up: 'knight', desc: '穿甲的長槍，不怕厚皮怪', pct: { 0: 16, 1: 20, 2: 18 }, k: { name: '龍槍突刺', cd: 7, desc: '400% 傷害，怪物防禦減半 3 回合', x: 4, crack: 3 } },
  { id: 'berserk', name: '狂戰士', t: 2, up: 'sword', desc: '攻擊路線，邊打邊吸血', pct: { 0: 18, 1: 6, 5: 2 }, k: { name: '狂怒', cd: 8, desc: '攻擊提高 35%，持續 4 回合', rage: 4 } },
  { id: 'warlord', name: '戰神', t: 3, up: 'berserk', desc: '一刀比一刀重', pct: { 0: 22, 1: 8, 4: 25 }, k: { name: '崩山連斬', cd: 7, desc: '連打 4 下，每下 115%', x: 1.15, n: 4 } },
  { id: 'mage', name: '法師', t: 1, up: '', desc: '技能傷害最高，技能書越多越強', pct: { 0: 6, 1: 4, 8: 18 }, k: { name: '魔力彈', cd: 4, desc: '造成 220% 傷害', x: 2.2 } },
  { id: 'element', name: '元素師', t: 2, up: 'mage', desc: '火力路線，讓怪物燒起來', pct: { 0: 8, 8: 24 }, k: { name: '烈焰風暴', cd: 6, desc: '180% 傷害，再燃燒 3 回合，每回合 60%', x: 1.8, burn: .6 } },
  { id: 'archmage', name: '大魔導', t: 3, up: 'element', desc: '一發隕石決勝負', pct: { 0: 14, 1: 6, 8: 30 }, k: { name: '隕石術', cd: 8, desc: '造成 480% 傷害', x: 4.8 } },
  { id: 'priest', name: '祭司', t: 2, up: 'mage', desc: '補血路線，打持久戰', pct: { 1: 18, 2: 10, 8: 12 }, k: { name: '聖癒', cd: 7, desc: '回復 24% 生命', heal: .24 } },
  { id: 'bishop', name: '大主教', t: 3, up: 'priest', desc: '傷害和補血一起來', pct: { 0: 10, 1: 18, 2: 14, 8: 18 }, k: { name: '聖光審判', cd: 7, desc: '300% 傷害，回復其中 30%', x: 3, drain: .3 } },
  { id: 'archer', name: '弓箭手', t: 1, up: '', desc: '暴擊高，傷害穩定', pct: { 0: 8, 1: 4, 3: 6 }, k: { name: '二連矢', cd: 4, desc: '連射 2 箭，每箭 115%', x: 1.15, n: 2 } },
  { id: 'hunter', name: '獵人', t: 2, up: 'archer', desc: '陷阱路線，讓怪物動不了', pct: { 0: 8, 1: 8, 3: 6, 6: 10 }, k: { name: '捕獸陷阱', cd: 6, desc: '160% 傷害，凍住 1 回合，防禦減半 2 回合', x: 1.6, stun: 1, crack: 2 } },
  { id: 'sniper', name: '神射手', t: 3, up: 'hunter', desc: '一箭穿心', pct: { 0: 12, 1: 6, 3: 6, 4: 35 }, k: { name: '狙擊', cd: 8, desc: '造成 450% 傷害', x: 4.5 } },
  { id: 'ranger', name: '遊俠', t: 2, up: 'archer', desc: '速射路線，身手靈活', pct: { 0: 12, 1: 4 }, ev: 6, k: { name: '疾風箭', cd: 5, desc: '連射 4 箭，每箭 75%', x: .75, n: 4 } },
  { id: 'windwalk', name: '風行者', t: 3, up: 'ranger', desc: '箭像雨一樣落下', pct: { 0: 16, 1: 6, 3: 5 }, ev: 7, k: { name: '箭雨', cd: 7, desc: '連射 6 箭，每箭 80%', x: .8, n: 6 } },
  { id: 'thief', name: '盜賊', t: 1, up: '', desc: '會閃避，也撿得到更多金幣', pct: { 0: 7, 3: 3, 6: 8 }, ev: 8, k: { name: '背刺', cd: 4, desc: '造成 230% 傷害', x: 2.3 } },
  { id: 'assassin', name: '刺客', t: 2, up: 'thief', desc: '暴擊路線，刀上有毒', pct: { 0: 10, 1: 4, 3: 6, 4: 20 }, k: { name: '毒刃', cd: 5, desc: '150% 傷害，再中毒 3 回合，每回合 50%', x: 1.5, burn: .5 } },
  { id: 'shadowlord', name: '暗影主宰', t: 3, up: 'assassin', desc: '收尾最快的職業', pct: { 0: 15, 1: 6, 4: 35 }, k: { name: '瞬獄殺', cd: 6, desc: '260% 傷害，怪物血量低於 35% 時變 3 倍', x: 2.6, exec: .35 } },
  { id: 'rogue', name: '神偷', t: 2, up: 'thief', desc: '賺錢路線，金幣拿最多', pct: { 0: 8, 1: 6, 6: 20 }, ev: 6, k: { name: '偷襲', cd: 5, desc: '190% 傷害，回復其中 35%', x: 1.9, drain: .35 } },
  { id: 'nightking', name: '夜盜王', t: 3, up: 'rogue', desc: '有錢又打得痛', pct: { 0: 16, 1: 8, 6: 25 }, ev: 6, k: { name: '千刃', cd: 7, desc: '連打 7 下，每下 68%', x: .68, n: 7 } },
  { id: 'merchant', name: '商人', t: 1, up: '', desc: '升級快、金幣多，適合每天掛機', pct: { 0: 5, 1: 8, 6: 12, 7: 8 }, k: { name: '金幣彈', cd: 4, desc: '造成 220% 傷害', x: 2.2 } },
  { id: 'smith', name: '鐵匠', t: 2, up: 'merchant', desc: '重裝路線，敲碎怪物的殼', pct: { 0: 11, 1: 8, 2: 20 }, k: { name: '熔鎚', cd: 6, desc: '200% 傷害，怪物防禦減半 4 回合', x: 2, crack: 4 } },
  { id: 'machinist', name: '機械大師', t: 3, up: 'smith', desc: '開著機甲打怪', pct: { 0: 17, 1: 14, 2: 18 }, k: { name: '機甲砲擊', cd: 8, desc: '380% 傷害，凍住怪物 1 回合（Boss 有一半機率擋掉）', x: 3.8, stun: 1 } },
  { id: 'alchemist', name: '鍊金術士', t: 2, up: 'merchant', desc: '成長路線，經驗拿更多', pct: { 0: 8, 1: 10, 5: 1.5, 7: 14 }, k: { name: '強酸瓶', cd: 6, desc: '160% 傷害，再腐蝕 3 回合，每回合 55%', x: 1.6, burn: .55 } },
  { id: 'creator', name: '造物主', t: 3, up: 'alchemist', desc: '用生命力蓋過對手', pct: { 0: 14, 1: 20, 5: 2, 7: 16 }, k: { name: '生命煉成', cd: 7, desc: '280% 傷害，回復其中 40%', x: 2.8, drain: .4 } }
];
const HN_ATTR_V281271 = [
  { name: '力量', desc: '攻擊 +0.4%', fx: [[0, .4]] }, { name: '敏捷', desc: '暴擊率 +0.05%、閃避率 +0.03%、暴擊傷害 +0.1%', fx: [[3, .05], [10, .03], [4, .1]] },
  { name: '體力', desc: '生命 +0.5%、防禦 +0.3%', fx: [[1, .5], [2, .3]] }, { name: '智力', desc: '技能傷害 +0.5%', fx: [[8, .5]] },
  { name: '靈巧', desc: '攻擊 +0.2%、技能傷害 +0.2%', fx: [[0, .2], [8, .2]] }, { name: '幸運', desc: '掛機金幣 +0.3%、暴擊傷害 +0.3%', fx: [[6, .3], [4, .3]] }
];
const HN_PLAN_V281271 = { '': [5, 0, 4, 0, 1, 0], sword: [5, 0, 4, 0, 1, 0], mage: [2, 0, 3, 4, 1, 0], archer: [4, 2, 3, 0, 1, 0], thief: [4, 2, 3, 0, 0, 1], merchant: [4, 0, 4, 0, 0, 2] };
var VX_NOW_V281298 = 0;
const VX_ALONE_V281298 = /^(start|quick|swap|supply|fm\.(folk|visit|steal|help|order)|dy\.(back|box|week)|so\.\w+)$/;
var VX_MOVES_V281298 = null;
const MN_OUT_V281268 = [['g', 42], ['d', 24], ['c', 20], ['x', 4], ['m', 4], ['k', 3], ['l', 2], ['C', 1]];
const MN_TOP_V281268 = 50;
const MN_RELIC_V281299 = [
  ['鵝卵石', 1, 0], ['銅礦', 1, 0], ['煤炭', 1, 0], ['螢石', 3, 0], ['白水晶', 5, 1], ['黃鐵礦', 5, 1],
  ['三葉蟲化石', 5, 0], ['菊石', 8, 0], ['恐龍腳印', 10, 1], ['蕨葉化石', 10, 0], ['琥珀蜜蜂', 15, 1], ['暴龍牙', 20, 2],
  ['紫水晶洞', 12, 0], ['橄欖石', 15, 0], ['孔雀石', 18, 1], ['月光石', 22, 1], ['蛋白石', 28, 1], ['星光藍寶', 35, 2],
  ['生鏽懷錶', 15, 0], ['古代銅幣', 20, 0], ['斷掉的劍', 25, 1], ['黃金面具', 35, 2], ['隕石碎片', 45, 2], ['夜之心', 60, 2]
];
const MN_SET_V281299 = [['基本礦物', { g: 180, fert: 3 }], ['遠古化石', { cap: 5, bag: [['mat.star', 2]] }], ['寶石原礦', { cap: 5, bag: [['use.g3', 1]] }], ['地底遺物', { cap: 10, bag: [['use.g4', 1]] }]];
const US_ITEM_V281270 = { 'use.g3': 3, 'use.g4': 4, 'use.g5': 5, 'use.gold': 1, 'use.xp': 1, 'use.dust': 1, 'use.energy': 1, 'use.book': 1, 'use.book3': 1, 'use.cap': 1, 'use.fert': 1, 'use.seed': 1, 'use.month': 1, 'use.cards': 1 };
const FM_CROP_V281298 = [
  ['radish', '白蘿蔔', 1, 10, 10, .25, 4, .5], ['wheat', '小麥', 1, 30, 12, .4, 8, 1], ['tomato', '番茄', 2, 60, 12, .6, 14, 1.5], ['corn', '玉米', 3, 120, 14, .75, 22, 2], ['berry', '草莓', 4, 180, 14, .95, 30, 2.5],
  ['chili', '辣椒', 5, 240, 14, 1.1, 38, 3], ['pumpkin', '南瓜', 6, 360, 12, 1.7, 52, 4], ['blue', '藍莓', 8, 480, 18, 1.4, 66, 5], ['egg', '茄子', 10, 300, 14, 1.4, 48, 4], ['melon', '西瓜', 12, 600, 10, 3.2, 84, 6],
  ['grape', '葡萄', 14, 720, 20, 1.9, 98, 7], ['sun', '向日葵', 16, 480, 14, 2.3, 72, 6], ['pine', '鳳梨', 18, 900, 10, 4.6, 120, 9], ['peach', '水蜜桃', 20, 1080, 12, 4.6, 140, 10], ['star', '星星果', 24, 1440, 10, 7.2, 185, 13],
  ['gold', '黃金果', 1, 480, 1, 0, 60, 0],
  // v28.12.99 新增 13 種。最後一格是季節：1 春 2 夏 3 秋 4 冬，只有當季能種；季節作物比同級的好賣
  ['carrot', '紅蘿蔔', 2, 45, 12, .5, 11, 1], ['potato', '馬鈴薯', 3, 90, 14, .62, 18, 1.5], ['cabbage', '高麗菜', 5, 200, 10, 1.35, 33, 3], ['onion', '洋蔥', 7, 150, 14, .95, 28, 2.5], ['lemon', '檸檬', 9, 360, 16, 1.35, 54, 4.5], ['cherry', '櫻桃', 13, 420, 20, 1.45, 64, 5.5], ['coffee', '咖啡豆', 17, 660, 18, 2.3, 92, 7], ['lotus', '蓮花', 22, 840, 10, 5, 118, 9], ['dragonf', '火龍果', 28, 1260, 14, 6, 170, 12],
  ['loquat', '枇杷', 3, 240, 14, 1.3, 40, 3, 1], ['mango', '芒果', 3, 240, 12, 1.5, 40, 3, 2], ['persimmon', '柿子', 3, 240, 12, 1.5, 40, 3, 3], ['poinsettia', '聖誕紅', 3, 240, 10, 1.8, 40, 3, 4]
];
const FM_GOLD_V281298 = 15;
const FM_START_V281298 = 6;
const FM_MAX_V281298 = 18;
const FM_TOP_V281298 = 60;
const FM_STEAL_V281298 = 10;
const FM_SOIL_V281298 = [['普通土', 0, 0], ['紅土', 10, 0], ['黑土', 20, 10], ['金土', 30, 20]];
const RC_RARE_V281298 = ['C', 'R', 'BR', 'RR'];
const RC_RATE_V281298 = [60, 28, 9.5, 2.5];
const RC_PITY_V281298 = [10, 60];
const RC_DUST_V281298 = [5, 15, 50, 200];
const RC_COST_V281298 = [40, 120, 400, 1500];
const RC_LIMIT_V281298 = 15000;
const RC_STAGE_V281298 = 60;
const RC_WINS_V281298 = 5;
const RC_COIN_V281298 = [
  ['c01', '麵包喵', '吐司魔貓', 0, 3000, 2, 3], ['c02', '泡泡魚', '深海大口', 0, 3000, 1, 3], ['c03', '草帽兔', '賭徒兔', 0, 3500, 2, 3], ['c04', '橡果鼠', '囤貨魔王', 0, 3500, 1, 2], ['c05', '呆頭鵝', '狂奔鵝', 0, 3500, 3, 4], ['c06', '雲朵羊', '雷雲羊', 0, 4000, 2, 3], ['c07', '果凍怪', '毒果凍', 0, 4000, 1, 2], ['c08', '番茄蛙', '岩漿蛙', 0, 4000, 3, 3], ['c09', '小石獸', '崩岩獸', 0, 4500, 5, 5], ['c10', '紙箱狗', '暴走紙箱', 0, 4500, 3, 4],
  ['r01', '木劍狐', '九尾劍豪', 1, 4500, 2, 2], ['r02', '廚師熊', '黑心主廚', 1, 5000, 4, 3], ['r03', '郵差鴞', '夜行信使', 1, 5000, 2, 2], ['r04', '竹林熊貓', '鐵拳貓熊', 1, 5000, 4, 3], ['r05', '水手企鵝', '幽靈船長', 1, 5500, 3, 3], ['r06', '花精靈鹿', '枯木鹿王', 1, 5500, 3, 3], ['r07', '發條機器仔', '失控機甲', 1, 5500, 5, 4], ['r08', '月兔', '血月兔', 1, 5500, 2, 2],
  ['b01', '雪原狼', '極夜狼王', 2, 6000, 3, 2], ['b02', '珊瑚龍', '海溝龍', 2, 6000, 4, 2], ['b03', '雷鳥', '黑雷鳥', 2, 6500, 2, 1], ['b04', '鬼面武者', '百鬼將軍', 2, 6500, 5, 3],
  ['a01', '晨曦鳳凰', '冥火鳳凰', 3, 7500, 3, 1], ['a02', '星海麒麟', '噬星麒麟', 3, 8000, 4, 1],
  // v28.12.99 新增 24 枚
  ['c11', '飯糰鼠', '焦飯糰鼠', 0, 3500, 2, 3], ['c12', '水珠河豚', '毒刺河豚', 0, 4000, 2, 3], ['c13', '毛線羊', '亂線羊', 0, 3000, 1, 2], ['c14', '花生象', '暴衝象', 0, 5000, 5, 5], ['c15', '向日葵蜂', '黑蜂后', 0, 3500, 1, 2], ['c16', '跳跳猴', '狂笑猴', 0, 4500, 3, 4],
  ['r09', '抹茶貓', '深夜貓妖', 1, 5000, 2, 2], ['r10', '鐵甲蟹', '巨鉗魔蟹', 1, 6000, 5, 4], ['r11', '雪靴兔', '冰刺兔', 1, 4500, 1, 1], ['r12', '南瓜幽靈', '南瓜夜王', 1, 5500, 2, 2], ['r13', '竹節紅熊', '炎尾紅熊', 1, 5000, 3, 3], ['r14', '刺蝟鐵匠', '鐵刺蝟王', 1, 6000, 4, 3],
  ['b05', '白金獨角馬', '墮落獨角馬', 2, 6500, 3, 2], ['b06', '水獺船長', '深淵海盜', 2, 6000, 3, 2], ['b07', '彗星貓', '黑洞貓', 2, 7000, 2, 2], ['b08', '陀螺精', '失速陀螺精', 2, 7000, 5, 3],
  ['a03', '九尾靈狐', '九尾妖狐', 3, 7500, 2, 1], ['a04', '深海龍神', '怒濤龍神', 3, 8500, 5, 2],
  // M 幣：兩面的 OX 值不一樣，組隊用 M 值（上面那個數字）計算
  ['m01', '雙面狐', '雙面妖狐', 1, 5000, 3, 2], ['m02', '晝夜鴞', '永夜鴞', 1, 5500, 2, 2], ['m03', '天平熊', '傾斜魔熊', 2, 6000, 4, 2], ['m04', '潮汐鯨', '海嘯鯨', 2, 6000, 4, 2], ['m05', '日月麒麟', '蝕日麒麟', 3, 6500, 3, 1], ['m06', '生死鳳凰', '冥界鳳凰', 3, 6500, 2, 1]
];
const RC_M_V281299 = { m01: [7000, 3000], m02: [3500, 7500], m03: [8000, 4000], m04: [4500, 7500], m05: [9000, 4000], m06: [4000, 9000] };
const RC_DAILY_V281299 = [{ cap: 1, g: 60 }, { cap: 1, g: 90 }, { cap: 2, g: 90 }, { cap: 2, g: 120 }, { cap: 2, g: 150 }, { cap: 3, g: 150 }, { cap: 4, g: 240, bag: [['boxkey', 1]] }];
const GM_V281298 = [['攻擊紅寶石', 0, [2, 4, 7, 10, 14, 18, 23, 28, 34, 40]], ['生命綠寶石', 1, [2, 4, 7, 10, 14, 18, 23, 28, 34, 40]], ['防禦藍寶石', 2, [3, 6, 10, 14, 19, 24, 30, 36, 43, 50]], ['暴擊黃寶石', 3, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], ['爆傷紫寶石', 4, [4, 8, 13, 18, 24, 30, 37, 44, 52, 60]]];
const GM_TOP_V281298 = 10;
const BF_V281298 = [['攻擊藥水', '攻擊 +20%', 5, 12, 10], ['防禦藥水', '生命和防禦 +20%', 6, 10, 10], ['暴擊藥水', '暴擊率 +12%', 8, 12, 10]];
const CK_V281298 = [['小餅乾', 'snack.cookie', 1, 15, 1], ['草莓蛋糕', 'snack.cake', 4, 18, 1], ['豪華大餐', 'snack.meal', 9, 14, 1], ['體力飲料', 'use.energy', 7, 24, 1]];
const DY_TASK_V281298 = [['sign', '每日簽到', 1, 10, 'daily'], ['collect', '收成掛機寶物', 1, 10, 'hunt'], ['fight', '打怪闖關 3 次', 3, 10, 'hunt'], ['dig', '挖礦 20 下', 20, 10, 'mine'], ['reap', '農場收成 6 塊', 6, 10, 'farm'], ['care', '澆水、除草、除蟲 3 次', 3, 5, 'farm'], ['order', '交 1 張農場訂單', 1, 10, 'farm'], ['coin', '逆轉幣對戰 1 場', 1, 10, 'coin'], ['forge', '合成 1 次', 1, 5, 'forge'], ['feed', '餵寵物', 1, 5, 'pet'], ['scratch', '刮刮樂', 1, 5, 'today'], ['top', '陀螺對戰 1 場', 1, 5, 'top'], ['fish', '釣魚或撒網', 1, 5, 'fish'], ['pray', '到頑夜廟求籤', 1, 5, 'temple']];
const DY_BOX_V281298 = [[20, { g: 30, fert: 1 }], [40, { g: 60, bag: [['mat.wood', 2]] }], [60, { cap: 1, bag: [['mat.yarn', 3]] }], [80, { g: 90, fert: 2, bag: [['snack.cookie', 1]] }], [100, { cap: 1, bag: [['mat.star', 1]] }]];
const DY_WEEK_V281298 = [[200, { fert: 3, cap: 1 }], [400, { cap: 2, bag: [['mat.star', 2], ['shard', 3]] }], [600, { cap: 3, bag: [['boxkey', 1], ['ticket', 1]] }]];
const DY_SIGN_V281298 = [{ g: 60 }, { fert: 2 }, { cap: 1 }, { bag: [['mat.gear', 1]] }, { g: 120 }, { bag: [['snack.cake', 1]] }, { cap: 2, bag: [['boxkey', 1]] }, { g: 90 }, { fert: 3 }, { bag: [['use.energy', 1]] }, { cap: 1 }, { bag: [['mat.potion', 1]] }, { g: 180 }, { cap: 2, bag: [['shard', 2]] }, { g: 120 }, { fert: 3 }, { bag: [['mat.cloth', 1]] }, { cap: 1 }, { bag: [['use.dust', 1]] }, { g: 240 }, { cap: 3, bag: [['boxkey', 1]] }, { g: 150 }, { fert: 4 }, { bag: [['use.book', 1]] }, { cap: 2 }, { bag: [['mat.star', 2]] }, { g: 300 }, { cap: 5, bag: [['use.g3', 1], ['shard', 3]] }];
const DY_ACH_V281298 = [
  ['stage', '打怪關卡', '關', [10, 30, 60, 100, 150, 220, 300], 'hunt'], ['level', '角色等級', '級', [10, 20, 35, 50, 70, 100], 'hunt'], ['deep', '礦坑深度', '層', [5, 15, 30, 60, 100, 150], 'mine'], ['farm', '農場等級', '級', [3, 6, 10, 15, 20, 30], 'farm'], ['reaps', '累積收成', '塊', [20, 100, 300, 800, 2000], 'farm'],
  ['orders', '完成訂單', '張', [5, 20, 60, 150, 300], 'farm'], ['coins', '逆轉幣收集', '種', [5, 10, 15, 20, 24, 36, 48], 'coin'], ['ring', '逆轉幣關卡', '關', [5, 10, 20, 30, 40, 50, 60], 'coin'], ['gems', '最高寶石', '級', [2, 4, 6, 8, 10], 'forge'], ['signs', '累積簽到', '天', [7, 14, 28, 60, 100, 200], 'daily'], ['relics', '礦石收藏', '種', [3, 6, 12, 18, 24], 'mine'], ['crops', '種過的作物', '種', [3, 8, 15, 22, 28], 'farm'], ['duel', '連續打贏挑戰者', '天', [3, 7, 14, 30], 'coin'],
  ['win', '對戰勝場', '勝', [1, 10, 30, 60, 100, 200], 'pvp'], ['hearts', '收到愛心', '顆', [5, 30, 80, 200, 500], 'friend'], ['story', '劇情進度', '段', [5, 10, 15, 20, 25, 30, 35], 'story']
];
const VX_BACK_V281298 = 300;
const DY_CARD_V281298 = { g: 240, cap: 1, fert: 2, bag: [['use.energy', 1]] };
const PV_ORD_V281405 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const PV_HOW_V281405 = [['極限', 3], ['出場', 2], ['解體', 2], ['停轉', 1]];
const SY_STEP_V281300 = [
  ['stage', 1, { g: 60 }], ['reaps', 6, { fert: 3 }], ['deep', 2, { cap: 1 }], ['stage', 5, { g: 90, fert: 1 }], ['stage', 10, { cap: 3, gst: 1, bag: [['boxkey', 1]] }],
  ['level', 8, { g: 90 }], ['orders', 3, { fert: 4 }], ['coins', 5, { cap: 2 }], ['ring', 3, { g: 120, cap: 1 }], ['stage', 20, { cap: 3, bag: [['use.g3', 1]] }],
  ['farm', 3, { fert: 5 }], ['relics', 1, { g: 120 }], ['win', 1, { cap: 2 }], ['gems', 2, { g: 150 }], ['stage', 30, { cap: 4, bag: [['boxkey', 1], ['mat.star', 2]] }],
  ['signs', 5, { cap: 2 }], ['crops', 6, { fert: 6, g: 90 }], ['ring', 8, { cap: 3 }], ['deep', 10, { g: 180 }], ['stage', 45, { cap: 5, gst: 1, bag: [['use.g3', 1]] }],
  ['orders', 15, { fert: 6 }], ['win', 5, { cap: 3 }], ['coins', 12, { g: 200, cap: 1 }], ['level', 25, { g: 200 }], ['stage', 60, { cap: 6, bag: [['boxkey', 2], ['mat.moon', 1]] }],
  ['relics', 6, { cap: 3 }], ['farm', 8, { fert: 8 }], ['ring', 15, { cap: 4 }], ['signs', 14, { g: 240 }], ['stage', 80, { cap: 8, bag: [['use.g4', 1]] }],
  ['win', 15, { cap: 4 }], ['crops', 12, { g: 240, fert: 5 }], ['gems', 5, { cap: 4 }], ['deep', 30, { g: 300 }], ['stage', 100, { cap: 10, gst: 1, bag: [['use.g4', 1], ['boxkey', 3]] }]
];
const SY_TITLE_V281300 = [['new', '新來的村民', 'stage', 0, 0], ['walk', '夜路旅人', 'stage', 10, 0], ['brave', '勇敢的冒險者', 'stage', 30, 1], ['slayer', '魔物剋星', 'stage', 60, 2], ['legend', '夜之傳說', 'stage', 100, 3], ['seed', '菜鳥農夫', 'farm', 3, 0], ['farmer', '黃金農夫', 'farm', 10, 1], ['lord', '大地領主', 'farm', 25, 3], ['digger', '地底探險家', 'deep', 15, 1], ['abyss', '深淵行者', 'deep', 60, 3], ['coiner', '翻面高手', 'ring', 10, 1], ['flipper', '逆轉之王', 'ring', 30, 3], ['hoard', '收藏家', 'coins', 15, 1], ['museum', '館長', 'relics', 24, 3], ['fighter', '鬥技新星', 'win', 5, 0], ['duelist', '百戰好手', 'win', 30, 2], ['champ', '不敗鬥神', 'win', 100, 3], ['loyal', '每天都來', 'signs', 14, 1], ['resident', '村裡的老面孔', 'signs', 56, 2], ['kind', '好鄰居', 'hearts', 50, 1], ['love', '人氣王', 'hearts', 200, 2], ['story', '故事裡的人', 'story', 15, 1], ['hero', '頑夜的英雄', 'story', 35, 3], ['jewel', '寶石工匠', 'gems', 6, 2], ['master', '成就大師', 'medal', 40, 3]];
const SY_SIDE_V281441 = [
  ['fav', 1, { g: 80 }], ['fish', 10, { cap: 1 }], ['temple', 1, { fert: 4 }], ['topw', 3, { g: 120 }], ['xmc', 1, { cap: 2, bag: [['use.g3', 1]] }],
  ['cards', 10, { g: 140 }], ['pet', 1, { fert: 5 }], ['win', 3, { cap: 2 }], ['stage', 25, { g: 180 }], ['meet', 1, { cap: 3, bag: [['boxkey', 1]] }],
  ['topw', 15, { g: 200 }], ['temple', 5, { cap: 2 }], ['ring', 6, { fert: 6 }], ['fish', 60, { g: 240 }], ['stage', 40, { cap: 4, bag: [['mat.star', 2]] }],
  ['cards', 30, { cap: 3 }], ['fav', 6, { g: 260, fert: 4 }], ['xmc', 12, { cap: 4 }], ['farm', 6, { g: 280 }], ['stage', 55, { cap: 6, bag: [['mat.moon', 1], ['use.g4', 1]] }]
];
const CG_PACK_V281400 = 60;
const CG_PLAY_V281400 = 20;
const CG_FREE_V281400 = 3;
function hnSet_V281270_(a) { return a && a[2] >= 3 ? Math.floor(hnRng_V281266_((a[4] ^ 0x5e7a11) >>> 0)() * HN_SET_V281270.length) : -1; }
function jbOf_V281271_(id) { return HN_JOB_V281271.filter(function (x) { return x.id === id; })[0] || null; }
function jbPath_V281271_(id) { const l = []; let j = jbOf_V281271_(id); while (j) { l.unshift(j); j = jbOf_V281271_(j.up); } return l; }
function jbSkLv_V281271_(lv) { return Math.min(HN_SKTOP_V281266, 1 + Math.floor(lv / 12)); }
function jbTotal_V281271_(s) { const j = jbOf_V281271_(s.j); return Math.max(0, s.lv - 1) * HN_PTLV_V281271 + HN_JOBPT_V281271[j ? j.t : 0]; }
function jbFree_V281271_(s) { return jbTotal_V281271_(s) - s.ap.reduce(function (a, b) { return a + b; }, 0); }
function jbNext_V281271_(s) { const j = jbOf_V281271_(s.j), t = (j ? j.t : 0) + 1; return HN_JOB_V281271.filter(function (x) { return x.t === t && x.up === (j ? j.id : ''); }); }
function jbPlan_V281271_(s, n) {
  const p = jbPath_V281271_(s.j)[0], w = HN_PLAN_V281271[p ? p.id : ''] || HN_PLAN_V281271[''], v = s.ap.slice(), add = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) { let b = 0, bv = Infinity; w.forEach(function (x, k) { if (x && (v[k] + 1) / x < bv) { bv = (v[k] + 1) / x; b = k; } }); v[b]++; add[b]++; }
  return add;
}
function jbView_V281271_(s) {
  const path = jbPath_V281271_(s.j), j = path[path.length - 1] || null, free = jbFree_V281271_(s), text = function (x) { return Object.keys(x.pct).map(function (k) { return HN_AFFIX_V281266[k][0] + ' +' + x.pct[k] + '%'; }).concat(x.ev ? ['閃避率 +' + x.ev + '%'] : []); };
  const show = function (x) { return { id: x.id, name: x.name, t: x.t, up: x.up, desc: x.desc, pct: text(x), skill: { id: x.k.id, name: x.k.name, cd: x.k.cd, desc: x.k.desc } }; };
  return {
    id: s.j, name: j ? j.name : '初心者', tier: j ? j.t : 0, path: path.map(function (x) { return x.id; }), skLv: jbSkLv_V281271_(s.lv), all: HN_JOB_V281271.map(show),
    next: jbNext_V281271_(s).map(function (x) { return x.id; }), need: j && j.t >= 3 ? 0 : HN_JOBLV_V281271[(j ? j.t : 0) + 1], lvs: HN_JOBLV_V281271, bonus: HN_JOBPT_V281271, per: HN_PTLV_V281271,
    pts: s.ap, free: free, plan: free > 0 ? jbPlan_V281271_(s, free) : null, auto: !!s.aa, attr: HN_ATTR_V281271.map(function (x) { return { name: x.name, desc: x.desc }; }),
    freeReset: s.fr !== s.mo, freeJob: !s.rj
  };
}
function jbDo_V281271_(ss, memberId, s, a, p, res) {
  if (a === 'job') {
    const j = jbNext_V281271_(s).filter(function (x) { return x.id === cleanText_(p.id); })[0];
    if (!j) throw new Error('現在不能轉成這個職業，請重新整理。');
    if (s.lv < HN_JOBLV_V281271[j.t]) throw new Error('要 ' + HN_JOBLV_V281271[j.t] + ' 級才能轉「' + j.name + '」，現在 ' + s.lv + ' 級。');
    s.j = j.id; res.job = { id: j.id, name: j.name, t: j.t, skill: j.k.name, points: HN_JOBPT_V281271[j.t] - HN_JOBPT_V281271[j.t - 1] };
    return null;
  }
  if (a === 'stat') {
    const add = HN_ATTR_V281271.map(function (_, i) { return Math.floor(Number((p.add || [])[i])) || 0; }), sum = add.reduce(function (x, y) { return x + y; }, 0);
    if (add.some(function (x) { return x < 0; }) || sum < 1) throw new Error('請先選擇要加的能力。');
    if (sum > jbFree_V281271_(s)) throw new Error('能力點不夠，剩 ' + jbFree_V281271_(s) + ' 點。');
    s.ap = s.ap.map(function (x, i) { return x + add[i]; });
    return null;
  }
  if (a === 'auto') { s.aa = p.on === true ? 1 : 0; return null; }
  const job = a === 'rejob', id = job ? 'use.rejob' : 'use.reset', free = job ? !s.rj : s.fr !== s.mo;
  if (job && !s.j) throw new Error('你還沒有轉職，不用重選。');
  if (!job && !s.ap.some(Boolean)) throw new Error('還沒有配過能力點，不用重置。');
  if (!free && vxQty_V281298_(ss, memberId, id) < 1) throw new Error('需要 1 張「' + bgItem_V281241_(ss, id).name + '」。' + (job ? '' : '每個月有 1 次免費。'));
  s.ap = [0, 0, 0, 0, 0, 0]; s.aa = 0;
  if (job) { s.j = ''; s.rj = (s.rj || 0) + 1; } else if (free) s.fr = s.mo;
  if (free) return null;
  const moves = {}; moves[id] = -1;
  return { moves: moves, points: 0, source: job ? '重選職業' : '重置能力點' };
}
function hnRng_V281266_(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hnPick_V281266_(rnd, w) { let n = rnd() * w.reduce(function (a, b) { return a + b; }, 0); for (let i = 0; i < w.length; i++) { n -= w[i]; if (n < 0) return i; } return 0; }
function hnMob_V281266_(st) {
  const t = Math.floor(hnRng_V281266_(st * 7919 + 13)() * 7), tr = HN_TRAIT_V281266[st < 4 ? 0 : t], boss = st % 10 === 0, g = Math.pow(1.085, st - 1) * (1 + st / 400), early = Math.min(1, .55 + st * .03);
  return { st: st, boss: boss, trait: st < 4 ? 0 : t, atk: 13 * g * tr[2] * (boss ? 1.2 : 1) * early, hp: 78 * g * tr[3] * (boss ? 2.4 : 1) * early, def: 5 * g * tr[4] };
}
function hnItem_V281266_(a) {
  const s = HN_SLOT_V281266[a[1]], r = hnRng_V281266_(a[4]), k = Math.pow(1.05, a[3] - 1) * HN_RMUL_V281266[a[2]] * (.92 + r() * .16), aff = [], used = {};
  for (let i = 0; i < a[2]; i++) { let n = Math.floor(r() * HN_AFFIX_V281266.length); while (used[n]) n = (n + 1) % HN_AFFIX_V281266.length; used[n] = 1; const f = HN_AFFIX_V281266[n]; aff.push([n, Math.round((f[1] + r() * (f[2] - f[1])) * 10) / 10]); }
  const o = { id: a[0], slot: a[1], r: a[2], lv: a[3], seed: a[4], lock: a[5] ? 1 : 0, set: hnSet_V281270_(a), atk: Math.round(s.atk * k), hp: Math.round(s.hp * k), def: Math.round(s.def * k), aff: aff };
  o.score = Math.round((o.atk * 7 + o.hp + o.def * 5) * (1 + aff.reduce(function (n, x) { return n + x[1] * HN_AFFIX_V281266[x[0]][3] / 100; }, 0)));
  return o;
}
function hnNeed_V281266_(lv) { return Math.round(40 * Math.pow(1.062, lv - 1) + 20 * lv); }
function hnSk_V281266_(id) { if (String(id).slice(0, 2) === 'J.') { const j = jbOf_V281271_(String(id).slice(2)); return j ? j.k : undefined; } return HN_SKILL_V281266.filter(function (x) { return x.id === id; })[0]; }
function hnCast_V281271_(s) { return s.eq.concat(jbPath_V281271_(s.j).map(function (j) { return j.k.id; })); }
function hnSkLv_V281271_(s, id) { return String(id).slice(0, 2) === 'J.' ? jbSkLv_V281271_(s.lv) : (s.b[id] || [1])[0]; }
function hnSlots_V281266_(lv) { return HN_SLOTLV_V281266.filter(function (x) { return lv >= x; }).length; }
function hnStat_V281266_(s) {
  const pct = [0, 0, 0, 0, 0, 0, 0, 0, 0], key = { atk: 0, hp: 1, def: 2, crit: 3, cd: 4, leech: 5, gold: 6, exp: 7, skill: 8 }, sets = {};
  let atk = 11, hp = 150, def = 4;
  HN_SLOT_V281266.forEach(function (x, i) { const w = s.w[i]; if (!w) return; const o = hnItem_V281266_(w), k = 1 + .05 * s.sl[i]; atk += o.atk * k; hp += o.hp * k; def += o.def * k; o.aff.forEach(function (f) { pct[f[0]] += f[1]; }); const t = hnSet_V281270_(w); if (t >= 0) sets[t] = (sets[t] || 0) + 1; });
  Object.keys(sets).forEach(function (t) { const q = HN_SET_V281270[t]; if (sets[t] >= 2) pct[q[1][0]] += q[1][1]; if (sets[t] >= 4) pct[q[2][0]] += q[2][1]; });
  Object.keys(s.b).forEach(function (id) { const k = hnSk_V281266_(id); if (k && k.p) pct[key[k.p]] += k.v * s.b[id][0]; });
  let ev = 0;
  jbPath_V281271_(s.j).forEach(function (j) { Object.keys(j.pct).forEach(function (k) { pct[k] += j.pct[k]; }); ev += j.ev || 0; });
  gmPct_V281298_(s, pct);
  (s.ap || []).forEach(function (n, i) { if (n) HN_ATTR_V281271[i].fx.forEach(function (f) { if (f[0] === 10) ev += f[1] * n; else pct[f[0]] += f[1] * n; }); });
  const lv = 1 + .012 * (s.lv - 1), pet = 1 + (s.pb || 0) / 100, o = {
    atk: atk * lv * pet * (1 + pct[0] / 100), hp: hp * lv * pet * (1 + pct[1] / 100), def: def * lv * (1 + pct[2] / 100),
    crit: Math.min(75, 5 + pct[3]), cd: 150 + pct[4], leech: Math.min(20, pct[5]), gold: pct[6], exp: pct[7], skill: pct[8], ev: Math.min(30, ev)
  };
  const sk = hnCast_V281271_(s).reduce(function (n, id) { const k = hnSk_V281266_(id); return n + (k ? (.05 + k.r * .025) * (1 + .12 * (hnSkLv_V281271_(s, id) - 1)) : 0); }, 0);
  o.power = Math.round((o.atk * 7 * (1 + o.crit / 100 * (o.cd / 100 - 1)) + o.hp * (1 + o.leech / 50) * (1 + o.ev / 100) + o.def * 5) * (1 + sk * (1 + o.skill / 100)));
  return o;
}
function hnFight_V281266_(s, st, rnd) {
  const me = hnStat_V281266_(s), m = hnMob_V281266_(st), T = m.trait, log = [], cast = hnCast_V281271_(s), cds = cast.map(function (id, i) { return i + 1; });
  let hp = me.hp, mh = m.hp, sh = 0, burn = 0, burnD = 0, stun = 0, crack = 0, rage = 0, n = 0;
  const put = function (who, what, v, f) { log.push([who, what, Math.round(v), f || 0, Math.max(0, Math.ceil(hp / me.hp * 1000)), Math.max(0, Math.ceil(mh / m.hp * 1000))]); };
  const hit = function (x, what, skill) {
    if (T === 2 && rnd() < .18) { put(0, what, 0, 2); return 0; }
    const atk = me.atk * (rage > 0 ? 1.35 : 1), df = m.def * (crack > 0 ? .5 : 1), c = rnd() * 100 < me.crit, d = Math.max(1, atk / (1 + df / atk) * x * (skill ? 1 + me.skill / 100 : 1) * (c ? me.cd / 100 : 1) * (.93 + rnd() * .14));
    mh -= d; if (me.leech) hp = Math.min(me.hp, hp + d * me.leech / 100);
    if (T === 6) hp -= Math.min(d * .1, me.hp * .06);
    put(0, what, d, c ? 1 : 0);
    return d;
  };
  while (n++ < HN_ROUND_V281266 && hp > 0 && mh > 0) {
    let used = false;
    for (let i = 0; i < cds.length; i++) {
      const id = cast[i], k = hnSk_V281266_(id);
      cds[i]--;
      if (used || cds[i] > 0 || !k || k.p) continue;
      if ((k.heal && hp > me.hp * .75) || (k.shield && sh > 0)) continue;   // 用不到就先留著
      const e = 1 + .12 * (hnSkLv_V281271_(s, id) - 1);
      used = true; cds[i] = k.cd;
      if (k.heal) { const v = me.hp * Math.min(.6, k.heal * e); hp = Math.min(me.hp, hp + v); put(0, id, v, 3); }
      else if (k.shield) { sh = me.hp * Math.min(.7, k.shield * e); put(0, id, sh, 4); }
      else if (k.rage) { rage = k.rage + 1; put(0, id, 0, 5); if (e > 1) hit(e - 1, id, true); }
      else {
        const x = k.x * e * (k.exec && mh < m.hp * k.exec ? 3 : 1);
        let d = 0;
        for (let j = 0; j < (k.n || 1) && mh > 0 && hp > 0; j++) d += hit(x, id, true);
        if (d && k.burn) { burn = 3; burnD = me.atk * k.burn * e; }
        if (d && k.stun && (!m.boss || rnd() < .5)) stun = 1;
        if (d && k.crack) crack = k.crack + 1;
        if (d && k.drain) { hp = Math.min(me.hp, hp + d * k.drain); put(0, 'drain', d * k.drain, 3); }
      }
    }
    if (!used) hit(1, 'hit', false);
    if (mh > 0 && burn > 0) { burn--; mh -= burnD; put(0, 'burn', burnD, 6); }
    if (rage > 0) rage--;
    if (crack > 0) crack--;
    if (mh <= 0 || hp <= 0) break;
    if (stun) { stun = 0; put(1, 'stun', 0, 7); }
    else if (me.ev && rnd() * 100 < me.ev) put(1, 'miss', 0, 2);
    else {
      const big = m.boss && n % 4 === 0, a = m.atk * (big ? 1.9 : 1);
      let d = Math.max(1, a / (1 + me.def / a) * (.9 + rnd() * .2));
      if (sh > 0) { const b = Math.min(sh, d); sh -= b; d -= b; }
      hp -= d; put(1, big ? 'big' : 'hit', d, d ? 0 : 4);
    }
    if (T === 4 && mh > 0 && hp > 0) mh = Math.min(m.hp, mh + m.hp * .02);
  }
  return { st: st, win: mh <= 0 && hp > 0, late: mh > 0 && hp > 0, boss: m.boss, trait: T, hp: Math.round(m.hp), my: Math.round(me.hp), log: log };
}
function hnGear_V281266_(s, rnd, lv, min) {
  let r = hnPick_V281266_(rnd, HN_RATE_V281266);
  s.pe++; s.pl++;
  if (s.pe >= HN_PITY_V281266[0]) r = Math.max(r, 3);
  if (s.pl >= HN_PITY_V281266[1]) r = Math.max(r, 4);
  r = Math.max(r, min || 0);
  if (r >= 3) s.pe = 0;
  if (r >= 4) s.pl = 0;
  s.id++;
  return [s.id, Math.floor(rnd() * HN_SLOT_V281266.length), r, Math.max(1, lv), Math.floor(rnd() * 4294967296), 0];
}
function hnDust_V281266_(a) { return Math.round([2, 5, 14, 40, 130, 420][a[2]] * (1 + a[3] / 25)); }
function hnPut_V281266_(s, list, res) {
  s.inv = s.inv.concat(list);
  if (s.inv.length <= HN_BAG_V281266) return;
  const free = s.inv.filter(function (a) { return !a[5]; }).map(function (a) { return [hnItem_V281266_(a).score, a]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, s.inv.length - HN_BAG_V281266).map(function (x) { return x[1]; });
  free.forEach(function (a) { const d = hnDust_V281266_(a); s.d += d; res.auto = (res.auto || 0) + 1; res.dust = (res.dust || 0) + d; });
  s.inv = s.inv.filter(function (a) { return free.indexOf(a) < 0; });
}
function hnBook_V281266_(s, rnd, res) {
  let r = hnPick_V281266_(rnd, HN_BOOK_V281266);
  if (++s.pb2 >= HN_BOOKPITY_V281266) r = 3;
  if (r === 3) s.pb2 = 0;
  const l = HN_SKILL_V281266.filter(function (x) { return x.r === r; }), k = l[Math.floor(rnd() * l.length)], isNew = !s.b[k.id];
  if (isNew) { s.b[k.id] = [1, 0]; if (!k.p && s.eq.length < hnSlots_V281266_(s.lv)) s.eq.push(k.id); } else s.b[k.id][1]++;
  const e = res.books.filter(function (x) { return x.id === k.id; })[0];
  if (e) e.n++; else res.books.push({ id: k.id, n: 1, isNew: isNew });
}
function hnXp_V281266_(s, n, res) {
  s.xp += n; res.xp += n;
  while (s.xp >= hnNeed_V281266_(s.lv) && s.lv < HN_TOP_V281266) { s.xp -= hnNeed_V281266_(s.lv); s.lv++; res.up = (res.up || 0) + 1; }
  if (res.up && s.aa) { const n = jbFree_V281271_(s); if (n > 0) { const add = jbPlan_V281271_(s, n); s.ap = s.ap.map(function (x, i) { return x + add[i]; }); } }   // 開了自動配點
}
function hnRate_V281266_(s, c) {
  const st = Math.max(1, s.st), me = hnStat_V281266_(s), v = 1 + ((s.vp || 0) + (s.gl || 0)) / 100;
  return { gold: 6 * Math.pow(1.05, st - 1) * (1 + me.gold / 100) * v * c.gold / 100, xp: 5 * Math.pow(1.05, st - 1) * (1 + me.exp / 100) * v * c.exp / 100, gear: c.drop / 100 / 15, book: st >= 10 ? c.drop / 100 / 110 : 0 };
}
function hnLoot_V281266_(s, c, min, rnd, res) {
  const q = hnRate_V281266_(s, c), g = Math.round(q.gold * min);
  s.g += g; res.gold += g;
  hnXp_V281266_(s, Math.round(q.xp * min), res);
  s.cg += q.gear * min; s.cb += q.book * min;
  const list = [];
  while (s.cg >= 1 && list.length < 400) { s.cg--; list.push(hnGear_V281266_(s, rnd, Math.max(1, s.st - Math.floor(rnd() * 3)))); }
  for (let i = 0; s.cb >= 1 && i < 100; i++) { s.cb--; hnBook_V281266_(s, rnd, res); }
  list.forEach(function (a) { res.n[a[2]]++; });
  const top = list.slice().sort(function (a, b) { return b[2] - a[2] || hnItem_V281266_(b).score - hnItem_V281266_(a).score; }).slice(0, 8);
  res.items = res.items.concat(top.map(hnItem_V281266_));
  hnPut_V281266_(s, list, res);
}
function hnRes_V281266_(a) { return { action: a, gold: 0, xp: 0, n: [0, 0, 0, 0, 0, 0], items: [], books: [] }; }
function hnFind_V281266_(ss, memberId) {
  const sh = ss.getSheetByName(HN_SHEET_V281266), last = sh ? sh.getLastRow() : 0, cache = CacheService.getScriptCache(), key = 'hn-row:' + memberId;
  if (last < 2) return 0;
  const old = Number(cache.get(key) || 0);
  if (old >= 2 && old <= last && cleanText_(sh.getRange(old, 1).getValue()) === memberId) return old;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (cleanText_(ids[i][0]) === memberId) { cache.put(key, String(i + 2), 21600); return i + 2; }
  return 0;
}
function hnFightRnd_V281270_(s) { return hnRng_V281266_(((s.m || {}).sd ^ Math.imul(s.st + 1, 2654435761) ^ Math.imul((s.fc || 0) + 1, 1597334677)) >>> 0); }
function hnRec_V281270_(me, mob) {
  const hit = function (a, d) { return a * a / (a + d); }, kill = mob.hp / Math.max(1, hit(me.atk, mob.def) * (1 + me.crit / 100 * (me.cd / 100 - 1)) * 1.35), live = me.hp / Math.max(1, hit(mob.atk, me.def));
  return Math.max(1, Math.round(me.power * Math.sqrt(Math.max(.02, Math.min(50, kill / live)))));
}
function hnView_V281266_(s, c) {
  const me = hnStat_V281266_(s), now = vxNow_V281298_(), q = hnRate_V281266_(s, c), nx = hnMob_V281266_(Math.min(HN_TOP_V281266, s.st + 1)), cost = function (n) { return hnUp_V281266_(n); };
  return {
    on: c.on, now: now, at: s.at, capMin: c.hours * 60, rate: q, carry: [s.cg, s.cb], st: s.st, lv: s.lv, xp: s.xp, need: hnNeed_V281266_(s.lv), gold: s.g, dust: s.d,
    stat: { atk: Math.round(me.atk), hp: Math.round(me.hp), def: Math.round(me.def), crit: Math.round(me.crit * 10) / 10, cd: Math.round(me.cd), leech: Math.round(me.leech * 10) / 10, skill: Math.round(me.skill), gold: Math.round(me.gold), exp: Math.round(me.exp), ev: Math.round(me.ev * 10) / 10, power: me.power }, job: jbView_V281271_(s),
    mine: mnView_V281268_(s, c), rec: hnRec_V281270_(me, nx), pre: s.st < HN_TOP_V281266 ? hnFight_V281266_(s, s.st + 1, hnFightRnd_V281270_(s)) : null, pres: hnPreList_V281298_(s), farm: fmView_V281298_(s, c), coin: rcView_V281298_(s, c), forge: fgView_V281298_(s, c), dy: dyView_V281298_(s), cg: cgView_V281400_(s, c), sy: syView_V281300_(s), pet: s.pb || 0, vip: s.vp || 0, next: { st: nx.st, boss: nx.boss, trait: nx.trait, atk: Math.round(nx.atk), hp: Math.round(nx.hp), def: Math.round(nx.def) },
    wear: s.w.map(function (a) { return a ? hnItem_V281266_(a) : null; }), slotLv: s.sl, cost: s.sl.map(cost), upTop: s.lv + 10,
    bag: s.inv.map(hnItem_V281266_).sort(function (a, b) { return b.score - a.score; }), bagMax: HN_BAG_V281266,
    skills: HN_SKILL_V281266.map(function (k) { const b = s.b[k.id]; return { id: k.id, name: k.name, r: k.r, cd: k.cd || 0, passive: !!k.p, desc: k.desc, lv: b ? b[0] : 0, have: b ? b[1] : 0, need: b ? b[0] + 1 : 1 }; }),
    eq: s.eq, slots: hnSlots_V281266_(s.lv), slotLvs: HN_SLOTLV_V281266, skTop: HN_SKTOP_V281266,
    pity: [HN_PITY_V281266[0] - s.pe, HN_PITY_V281266[1] - s.pl, HN_BOOKPITY_V281266 - s.pb2],
    quick: { free: s.q ? 0 : 1, hours: c.quick, pay: c.pay, cost: c.cost, left: Math.max(0, c.payMax - s.qp), max: c.payMax },
    daily: { now: s.dq, need: [1, 3, 1], got: !!s.dc }, shard: { per: c.shard, got: s.sh, cap: c.cap },
    rules: { rare: HN_RARE_V281266, rate: HN_RATE_V281266.map(function (x) { return x / 100; }), book: HN_BOOK_V281266.map(function (x) { return x / 100; }), slot: HN_SLOT_V281266.map(function (x) { return x.name; }), affix: HN_AFFIX_V281266.map(function (x) { return x[0]; }), set: HN_SET_V281270.map(function (x) { return [x[0], HN_AFFIX_V281266[x[1][0]][0] + ' +' + x[1][1] + '%', HN_AFFIX_V281266[x[2][0]][0] + ' +' + x[2][1] + '%']; }), trait: HN_TRAIT_V281266.map(function (x) { return [x[0], x[1]]; }) }
  };
}
function hnUp_V281266_(n) { return [Math.round(45 * Math.pow(1.072, n) + 25 * n), Math.round(3 * Math.pow(1.035, n) + n * .6)]; }
function hnAct_V281298_(ss, memberId, s, c, a, p, rnd, res, points) {
  const now = vxNow_V281298_(); let extra = null;
  const find = function (id) { const i = s.inv.findIndex(function (q) { return q[0] === Number(id); }); if (i < 0) throw new Error('找不到這件裝備，請重新整理。'); return i; };
  const pay = function (g, d) { if (s.g < g) throw new Error('金幣不夠，還差 ' + (g - s.g) + '。去掛機或收成。'); if (s.d < d) throw new Error('鐵屑不夠，還差 ' + (d - s.d) + '。分解裝備可以拿到。'); s.g -= g; s.d -= d; };
  if (a === 'start') { /* 只建立進度 */ }
  else if (a === 'collect') {
    const min = Math.min(c.hours * 60, (now - s.at) / 60000);
    if (min < 1) throw new Error('才剛收過，滿 1 分鐘再來。');
    res.min = Math.floor(min); s.at = now;
    hnLoot_V281266_(s, c, min, rnd, res);
    s.dq[0]++;
  } else if (a === 'quick') {
    if (p.paid === true) {
      if (!c.pay) throw new Error('目前沒有開放用點數加速。');
      if (s.qp >= c.payMax) throw new Error('今天已經用點數加速 ' + c.payMax + ' 次了。');
      if (Number(p.cost) !== c.cost) throw new Error('需要的點數剛更新過，請重新確認。');
      const have = Math.max(0, Math.floor(toNumber_(points())));
      if (have < c.cost) throw new Error('點數不足，還差 ' + (c.cost - have) + ' 點。');
      s.qp++; extra = 'pay';
    } else { if (s.q) throw new Error('今天的免費加速用過了，明天再來。'); s.q = 1; }
    res.min = c.quick * 60;
    hnLoot_V281266_(s, c, res.min, rnd, res);
  } else if (a === 'fight') {
    if (!p.clk && now - s.fl < 250) throw new Error('太快了，等一下再打。');
    const n = Math.min(5, Math.max(1, Math.floor(Number(p.n) || 1))), first = s.st + 1;
    if (Number(p.st) !== first) throw new Error('關卡剛更新過，請再按一次。');
    s.fl = now; res.fights = []; res.shard = 0;
    for (let i = 0; i < n && s.st < HN_TOP_V281266; i++) {
      const f = hnFight_V281266_(s, s.st + 1, hnFightRnd_V281270_(s)); if (s.so && s.so.wf === s.st + 1) { f.win = true; delete s.so.wf; } s.fc = (s.fc || 0) + 1; vxBuff_V281298_(s);
      res.fights.push(f);
      if (!f.win) break;
      s.st++;
      const g = Math.round(20 * Math.pow(1.05, s.st - 1) * (f.boss ? 4 : 1));
      s.g += g; res.gold += g; hnXp_V281266_(s, Math.round(g * .8), res);
      if (f.boss) {
        const it = hnGear_V281266_(s, rnd, s.st, s.st % 50 === 0 ? 3 : 2);
        res.n[it[2]]++; res.items.push(hnItem_V281266_(it)); hnPut_V281266_(s, [it], res);
        hnBook_V281266_(s, rnd, res);
        if (c.shard && s.sh + c.shard <= c.cap) { s.sh += c.shard; res.shard += c.shard; }
        break;   // Boss 打完先停，讓玩家看獎勵
      }
    }
    s.dq[1] += res.fights.length;
    if (res.shard) extra = 'shard';
  } else if (a === 'wear') {
    const i = find(p.id), it = s.inv[i], old = s.w[it[1]];
    s.inv.splice(i, 1); s.w[it[1]] = it; if (old) s.inv.push(old);
  } else if (a === 'best') {
    let n = 0;
    HN_SLOT_V281266.forEach(function (_, k) {
      let bi = -1, bs = s.w[k] ? hnItem_V281266_(s.w[k]).score : -1;
      s.inv.forEach(function (it, i) { if (it[1] !== k) return; const v = hnItem_V281266_(it).score; if (v > bs) { bs = v; bi = i; } });
      if (bi >= 0) { const it = s.inv[bi], old = s.w[k]; s.inv.splice(bi, 1); s.w[k] = it; if (old) s.inv.push(old); n++; }
    });
    res.worn = n;
  } else if (a === 'melt' || a === 'sweep') {
    const top = Math.min(4, Math.max(0, Math.floor(Number(p.r) || 0))), del = a === 'melt' ? [s.inv[find(p.id)]] : s.inv.filter(function (it) { return !it[5] && it[2] <= top && !(hnItem_V281266_(it).score > (s.w[it[1]] ? hnItem_V281266_(s.w[it[1]]).score : -1)); });
    if (a === 'melt' && del[0][5]) throw new Error('這件裝備上鎖了，先解鎖再分解。');
    if (!del.length) throw new Error('沒有可以分解的裝備。');
    res.dust = del.reduce(function (n, it) { return n + hnDust_V281266_(it); }, 0); res.gone = del.length;
    s.d += res.dust; s.inv = s.inv.filter(function (it) { return del.indexOf(it) < 0; });
  } else if (a === 'lock') { const it = s.inv[find(p.id)]; it[5] = it[5] ? 0 : 1; }
  else if (a === 'up') {
    const k = Number(p.slot), want = Math.min(50, Math.max(1, Math.floor(Number(p.n) || 1)));
    if (!HN_SLOT_V281266[k]) throw new Error('找不到這個部位。');
    if (s.sl[k] >= s.lv + 10) throw new Error('強化最多到角色等級 +10，先升級角色。');
    let n = 0;
    while (n < want && s.sl[k] < s.lv + 10) { const q = hnUp_V281266_(s.sl[k]); if (n && (s.g < q[0] || s.d < q[1])) break; pay(q[0], q[1]); s.sl[k]++; n++; }
    res.ups = n; s.dq[2] += n;
  } else if (a === 'roll') {
    const w = s.w.filter(function (it) { return it && it[0] === Number(p.id); })[0], it = w || s.inv[find(p.id)], cost = Math.round(hnDust_V281266_(it) * .8);
    if (it[2] < 1) throw new Error('普通裝備沒有詞條，不能洗。');
    if (Number(p.cost) !== cost) throw new Error('需要的鐵屑剛更新過，請重新確認。');
    pay(0, cost); res.from = hnItem_V281266_(it); it[4] = Math.floor(rnd() * 4294967296); res.to = hnItem_V281266_(it);
  } else if (a === 'learn') {
    const k = hnSk_V281266_(cleanText_(p.id)), b = k && s.b[k.id];
    if (!b) throw new Error('還沒學會這個技能。');
    if (b[0] >= HN_SKTOP_V281266) throw new Error('「' + k.name + '」已經滿級。');
    if (b[1] < b[0] + 1) throw new Error('技能書不夠，還差 ' + (b[0] + 1 - b[1]) + ' 本。');
    b[1] -= b[0] + 1; b[0]++;
  } else if (a === 'skills') {
    const l = (Array.isArray(p.list) ? p.list : []).map(cleanText_), ok = l.filter(function (id, i) { const k = hnSk_V281266_(id); return k && !k.p && s.b[id] && l.indexOf(id) === i; });
    if (ok.length !== l.length || l.length > hnSlots_V281266_(s.lv)) throw new Error('技能欄位不對，請重新整理。');
    s.eq = l;
  } else if (a === 'daily') {
    if (s.dc) throw new Error('今天的獎勵已經領過了。');
    if (s.dq[0] < 1 || s.dq[1] < 3 || s.dq[2] < 1) throw new Error('今天的三件事還沒做完。');
    s.dc = 1;
    hnLoot_V281266_(s, c, 60, rnd, res);
    const l = [0, 1, 2].map(function (i) { return hnGear_V281266_(s, rnd, Math.max(1, s.st), i ? 1 : 2); });
    l.forEach(function (it) { res.n[it[2]]++; res.items.push(hnItem_V281266_(it)); }); hnPut_V281266_(s, l, res);
    hnBook_V281266_(s, rnd, res); hnBook_V281266_(s, rnd, res);
  } else if (a === 'use') {
    extra = usDo_V281270_(ss, memberId, s, c, p, rnd, res);
  } else if (/^(job|stat|auto|reset|rejob)$/.test(a)) {
    extra = jbDo_V281271_(ss, memberId, s, a, p, res);
  } else if (/^(dig|relic|pick|fuel|supply|ore|boost|swap)$/.test(a)) {
    extra = mnDo_V281268_(ss, memberId, s, c, a, p, rnd, res);
    if (!Object.keys(extra.moves).length && !extra.points) extra = null;
  } else if (/^(fm|rc|fg|dy|so|sy|cg)\.\w+$/.test(a)) {
    extra = vxDo_V281298_(ss, memberId, s, c, a, p, rnd, res);
    if (!extra.coupon && !Object.keys(extra.moves).length) extra = null;
  } else throw new Error('請重新整理後再試一次。');
  if (a === 'dig') vxCount_V281298_(s, 'dig', res.dug);

  while (s.eq.length > hnSlots_V281266_(s.lv)) s.eq.pop();
  s.an = (s.an || 0) + 1;
  return extra;
}
function vxRnd_V281298_(s) { return hnRng_V281266_(vxHash_V281298_(((s.m || {}).sd || 1) + '|' + (s.an || 0) + '|act')); }
function vxNow_V281298_() { return VX_NOW_V281298 || Date.now(); }
function vxClock_V281298_(s, t) { const now = Date.now(); t = Math.floor(Number(t)) || now; return Math.min(now, Math.max(t, s.lt || 0, now - 1800000)); }
function vxQty_V281298_(ss, memberId, id) { return bgQty_V281241_(ss, memberId, id) + ((VX_MOVES_V281298 || {})[id] || 0); }
function mnRelic_V281299_(m, ix, d) {
  const r = hnRng_V281266_((m.sd ^ Math.imul(ix + 7, 1640531527)) >>> 0); if (r() >= .04) return -1;
  const l = MN_RELIC_V281299.map(function (x, i) { return i; }).filter(function (i) { return MN_RELIC_V281299[i][1] <= d; });
  return l[hnPick_V281266_(r, l.map(function (i) { return [10, 5, 2][MN_RELIC_V281299[i][2]]; }))];
}
function mnState_V281268_(s, c, now) {
  const m = s.m = Object.assign({ e: c.energy, t: now, b: 0, ix: 0, sd: 0, d: 1, n: 0, k: 1, c: 0, sp: 0, by: {}, ex: {} }, s.m), day = tcDay_V281235_(new Date(now)), week = tcCycle_V281235_('weekly', day), month = day.slice(0, 7);
  const max = mnMax_V281268_(m, c), step = c.regen * 60000;
  if (m.t > now) m.t = now;
  if (m.e >= max) m.t = now; else { const n = Math.floor((now - m.t) / step); if (n > 0) { m.e = Math.min(max, m.e + n); m.t = m.e >= max ? now : m.t + n * step; } }
  if (m.w !== week) { m.w = week; m.by = {}; }
  if (m.day !== day) { m.day = day; m.o = 0; m.bo = 0; }
  if (m.ex.m !== month) m.ex = { m: month, n: 0 };
  return m;
}
function mnMax_V281268_(m, c) { return Math.min(c.energy + 40, c.energy + 2 * (m.k - 1)); }
function mnRoll_V281268_(m, ix) { const r = hnRng_V281266_((m.sd + Math.imul(ix + 1, 2654435761)) >>> 0), t = MN_OUT_V281268[hnPick_V281266_(r, MN_OUT_V281268.map(function (x) { return x[1]; }))][0]; return [t, t === 'c' ? 1 + Math.floor(r() * 3) : t === 'C' ? 12 : 1]; }
function mnNeed_V281268_(m, d) { return 4 + Math.floor(hnRng_V281266_((m.sd ^ Math.imul(d, 40503)) >>> 0)() * 5); }
function mnPeek_V281268_(m, count) {
  let d = m.d, n = m.n;
  return Array.from({ length: count }, function (_, i) { const d0 = d, x = mnRoll_V281268_(m, m.ix + i), down = ++n >= mnNeed_V281268_(m, d); if (down) { d++; n = 0; } return x.concat(down ? 1 : 0, mnRelic_V281299_(m, m.ix + i, d0)); });
}
function mnUnit_V281268_(s, c) { const m = s.m, k = (1 + .05 * (m.k - 1)) * Math.min(3, 1 + m.d * .02); return { g: Math.max(1, Math.round(hnRate_V281266_(s, c).gold * 3 * k)), d: Math.max(1, Math.round((2 + Math.max(1, s.st) / 20) * k)) }; }
function mnPick_V281268_(k) { return [Math.round(300 * Math.pow(1.35, k - 1)), Math.round(12 * Math.pow(1.2, k - 1))]; }
function mnOre_V281268_(s, hc) { return Math.max(300, Math.round(hnRate_V281266_(s, hc).gold * 60)); }
function mnView_V281268_(s, hc) {
  const c = ecConfig_V281268_();
  if (!c.on) return null;
  const m = mnState_V281268_(s, c, vxNow_V281298_());
  return {
    e: m.e, max: mnMax_V281268_(m, c), t: m.t, step: c.regen * 60000, b: m.b, ix: m.ix, d: m.d, n: m.n, need: mnNeed_V281268_(m, m.d), next: mnPeek_V281268_(m, 40), unit: mnUnit_V281268_(s, hc),
    relic: MN_RELIC_V281299, rl: m.rl || {}, sets: MN_SET_V281299, rs: m.rs || [],
    k: m.k, kTop: MN_TOP_V281268, up: mnPick_V281268_(m.k), c: m.c, odds: MN_OUT_V281268, supply: c.supply,
    ore: { cost: mnOre_V281268_(s, hc), get: c.ore, left: m.o ? 0 : 1 }, boost: { cost: c.boost, hours: 2, left: m.bo ? 0 : 1 },
    ex: { rate: c.crystal, got: m.ex.n, cap: c.cap, left: Math.max(0, c.shop - ecUsed_V281268_().n), spend: tcGuard_V281236_().minSpend, hold: tcGuard_V281236_().holdDays },
    shard: { cost: c.shard, left: Math.max(0, c.shardWeek - (m.by.shard || 0)), cap: c.shardWeek }, key: { cost: c.key, left: Math.max(0, c.keyWeek - (m.by.key || 0)), cap: c.keyWeek }
  };
}
function mnDo_V281268_(ss, memberId, s, hc, a, p, rnd, res) {
  const c = ecConfig_V281268_(), now = vxNow_V281298_(), m = c.on && mnState_V281268_(s, c, now), out = { moves: {}, points: 0, source: '挖礦' };
  if (!m) throw new Error('挖礦目前沒有開放。');
  const crystal = function (n) { if (m.c < n) throw new Error('夜晶不夠，還差 ' + (n - m.c) + ' 個。'); m.c -= n; }, add = function (id, n) { out.moves[id] = (out.moves[id] || 0) + n; };
  if (a === 'dig') {
    const n = Math.min(60, Math.max(1, Math.floor(Number(p.n) || 1)));
    if (Number(p.ix) !== m.ix) throw new Error('礦坑的進度剛更新過，請再挖一次。');
    if (m.e + m.b < n) throw new Error('體力不夠，休息一下再來。');
    const max = mnMax_V281268_(m, c), mat = bgItem_V281241_(ss, 'mat.ore'), gears = [];
    res.dug = n; res.crystal = 0;
    for (let i = 0; i < n; i++) {
      const paid = m.e < 1, x = mnRoll_V281268_(m, m.ix), u = mnUnit_V281268_(s, hc);
      if (paid) m.b--; else { if (m.e >= max) m.t = now; m.e--; }
      const rl = mnRelic_V281299_(m, m.ix, m.d); if (rl >= 0) { m.rl = m.rl || {}; res.relic = (res.relic || []).concat([[rl, m.rl[rl] ? 0 : 1]]); if (m.rl[rl]) s.d += u.d * 5; m.rl[rl] = (m.rl[rl] || 0) + 1; }
      m.ix++;
      let t = x[0];
      if (paid && /^[cCml]$/.test(t)) t = 'G';   // 買來的體力挖不到夜晶、材料和幸運幣，改給 2 倍金幣
      if (t === 'm' && !(mat && mat.status === '啟用')) t = 'd';
      if (t === 'k' && s.st < 10) t = 'd';
      if (t === 'g' || t === 'G') { const g = u.g * (t === 'G' ? 2 : 1); s.g += g; res.gold += g; }
      else if (t === 'd') { s.d += u.d; res.dust = (res.dust || 0) + u.d; }
      else if (t === 'c' || t === 'C') { m.c += x[1]; res.crystal += x[1]; }
      else if (t === 'm') add('mat.ore', 1); else if (t === 'l') add('coin', 1);
      else if (t === 'k') hnBook_V281266_(s, rnd, res);
      else gears.push(hnGear_V281266_(s, rnd, Math.max(1, s.st)));
      if (++m.n >= mnNeed_V281268_(m, m.d)) { m.d++; m.n = 0; if (m.d % 10 === 1) { gears.push(hnGear_V281266_(s, rnd, Math.max(1, s.st), 2)); add('coin', 2); res.deep = m.d - 1; } }
    }
    gears.forEach(function (it) { res.n[it[2]]++; res.items.push(hnItem_V281266_(it)); });
    hnPut_V281266_(s, gears, res);
  } else if (a === 'relic') {
    const k = vxInt_V281298_(p.i, 0, MN_SET_V281299.length - 1, '收藏'); m.rs = m.rs || []; m.rl = m.rl || {};
    if (m.rs.indexOf(k) >= 0) throw new Error('這一套的獎勵領過了。');
    if (MN_RELIC_V281299.some(function (x, i) { return Math.floor(i / 6) === k && !m.rl[i]; })) throw new Error('這一套還沒收集完。');
    m.rs.push(k); vxGive_V281298_(s, hc, MN_SET_V281299[k][1], out, res);
  } else if (a === 'pick') {
    if (m.k >= MN_TOP_V281268) throw new Error('鎬子已經滿級。');
    const q = mnPick_V281268_(m.k);
    if (s.g < q[0]) throw new Error('金幣不夠，還差 ' + (q[0] - s.g) + '。');
    if (s.d < q[1]) throw new Error('鐵屑不夠，還差 ' + (q[1] - s.d) + '。');
    s.g -= q[0]; s.d -= q[1]; m.k++;
  } else if (a === 'fuel') {
    if (vxQty_V281298_(ss, memberId, 'boxkey') < 1) throw new Error('你沒有盲盒券。');
    m.b += 30; add('boxkey', -1); res.fuel = 30;
  } else if (a === 'supply') {
    const got = Math.floor(ecSolid_V281268_(ss, memberId, c.since) / c.supply), n = Math.min(10, got - m.sp);
    if (n < 1) throw new Error('目前沒有可以領的補給。店裡每消費滿 ' + c.supply + ' 元、過了 ' + tcGuard_V281236_().holdDays + ' 天退貨期，就有 1 份。');
    m.sp += n; m.e += 20 * n; res.supply = n; res.min = 60 * n;
    hnLoot_V281266_(s, hc, 60 * n, rnd, res);
  } else if (a === 'ore') {
    const cost = mnOre_V281268_(s, hc);
    if (m.o) throw new Error('今天已經換過了，明天再來。');
    if (Number(p.cost) !== cost) throw new Error('需要的金幣剛更新過，請重新確認。');
    if (s.g < cost) throw new Error('金幣不夠，還差 ' + (cost - s.g) + '。');
    s.g -= cost; m.c += c.ore; m.o = 1; res.crystal = c.ore;
  } else if (a === 'boost') {
    if (m.bo) throw new Error('今天已經換過了，明天再來。');
    crystal(c.boost); m.bo = 1; res.min = 120;
    hnLoot_V281266_(s, hc, 120, rnd, res);
  } else if (a === 'swap') {
    const k = cleanText_(p.k), n = Math.floor(Number(p.n) || 1);
    out.source = '夜晶兌換';
    if (k === 'point') {
      if (!(n >= 1 && n <= 100)) throw new Error('請選擇要換幾點。');
      if (Number(p.cost) !== c.crystal) throw new Error('匯率剛更新過，請重新確認。');
      if (m.ex.n + n > c.cap) throw new Error('每人每月最多換 ' + c.cap + ' 點，你這個月還能換 ' + Math.max(0, c.cap - m.ex.n) + ' 點。');
      const u = ecUsed_V281268_(), min = tcGuard_V281236_();
      if (u.n + n > c.shop) throw new Error('這個月全店能換的點數已經換完，下個月 1 號再開放。');
      if (min.minSpend > 0 && ecSolid_V281268_(ss, memberId) < min.minSpend) throw new Error('累積消費滿 ' + min.minSpend + ' 元，且過了 ' + min.holdDays + ' 天退貨期，就能換點數。夜晶會先幫你留著。');
      crystal(c.crystal * n); m.ex.n += n; out.points = n; res.points = n;
    } else if (k === 'shard' || k === 'key') {
      const cost = c[k], cap = k === 'shard' ? c.shardWeek : c.keyWeek;
      if (!(n >= 1 && n <= 100)) throw new Error('數量不對，請重新整理。');
      if (Number(p.cost) !== cost) throw new Error('價格剛更新過，請重新確認。');
      if ((m.by[k] || 0) + n > cap) throw new Error('這個每週最多換 ' + cap + ' 個，下週一再來。');
      crystal(cost * n); m.by[k] = (m.by[k] || 0) + n; add(k === 'shard' ? 'shard' : 'boxkey', n);
    } else throw new Error('找不到這個兌換項目。');
  } else throw new Error('請重新整理後再試一次。');
  return out;
}
function usDo_V281270_(ss, memberId, s, hc, p, rnd, res) {
  const id = cleanText_(p.id), kind = US_ITEM_V281270[id], n = Math.max(1, Math.min(50, Math.floor(Number(p.n) || 1))), have = vxQty_V281298_(ss, memberId, id), st = Math.max(1, s.st), moves = {};
  if (!kind) throw new Error('這個道具不能在這裡使用。');
  if (have < n) throw new Error('「' + bgItem_V281241_(ss, id).name + '」不夠，你有 ' + have + ' 個。');
  if (/^use\.g\d$/.test(id)) {
    const k = Math.floor(Number(p.slot));
    if (!HN_SLOT_V281266[k]) throw new Error('請選擇部位。');
    const l = [];
    for (let i = 0; i < n; i++) { const it = hnGear_V281266_(s, rnd, st, kind); it[1] = k; it[2] = kind; l.push(it); res.n[kind]++; res.items.push(hnItem_V281266_(it)); }
    hnPut_V281266_(s, l, res);
  } else if (id === 'use.gold') { const g = Math.round(hnRate_V281266_(s, hc).gold * 240 * n); s.g += g; res.gold += g; }
  else if (id === 'use.xp') hnXp_V281266_(s, Math.round(hnRate_V281266_(s, hc).xp * 240 * n), res);
  else if (id === 'use.dust') { const d = Math.round((40 + st * 4) * n); s.d += d; res.dust = (res.dust || 0) + d; }
  else if (id === 'use.energy') { const c = ecConfig_V281268_(), m = mnState_V281268_(s, c, vxNow_V281298_()); m.b += 20 * n; res.fuel = 20 * n; }
  else if (id === 'use.cap') { s.rc.cp += n; res.cap = n; }
  else if (id === 'use.cards') { cgS_V281400_(s).tk += 3 * n; res.tk = 3 * n; }
  else if (id === 'use.fert') { s.fm.f += 5 * n; res.fert = 5 * n; }
  else if (id === 'use.seed') { s.fm.gs += n; res.seed = n; }
  else if (id === 'use.month') { s.dy.mc = Math.max(vxNow_V281298_(), s.dy.mc || 0) + 30 * 86400000 * n; res.card = 30 * n; }
  else if (id === 'use.book') for (let i = 0; i < 3 * n; i++) hnBook_V281266_(s, rnd, res);
  else {
    const k = hnSk_V281266_(cleanText_(p.skill));
    if (!k) throw new Error('請選擇技能。');
    const isNew = !s.b[k.id];
    if (isNew) { s.b[k.id] = [1, n - 1]; if (!k.p && s.eq.length < hnSlots_V281266_(s.lv)) s.eq.push(k.id); } else s.b[k.id][1] += n;
    res.books.push({ id: k.id, n: n, isNew: isNew });
  }
  moves[id] = -n;
  return { moves: moves, points: 0, source: '使用道具' };
}
function fmSeason_V281299_(day) { return Math.floor((Number(String(day).slice(5, 7)) % 12) / 3) || 4; }
function fmHot_V281299_(day, lv) { const h = vxHash_V281298_('hot' + day), l = FM_CROP_V281298.map(function (c, i) { return i; }).filter(function (i) { return i !== FM_GOLD_V281298 && FM_CROP_V281298[i][2] <= 10 && (!FM_CROP_V281298[i][8] || FM_CROP_V281298[i][8] === fmSeason_V281299_(day)); }), a = l.splice(h % l.length, 1)[0]; return [a, l[(h >>> 8) % l.length]]; }
function fmPrice_V281299_(f, i) { return FM_CROP_V281298[i][5] * (fmHot_V281299_(f.d).indexOf(Number(i)) >= 0 ? 1.5 : 1); }
function vxHash_V281298_(t) { let h = 2166136261; t = String(t); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; }
function vxInt_V281298_(v, a, b, name) { const n = Math.floor(Number(v)); if (!(n >= a && n <= b)) throw new Error((name || '數量') + '不對，請重新整理。'); return n; }
function vxCount_V281298_(s, k, n) { s.dy.c[k] = (s.dy.c[k] || 0) + (n || 1); }
function vxGold_V281298_(s, hc, min) { return Math.max(1, Math.round(hnRate_V281266_(s, hc).gold * min)); }
function vxGive_V281298_(s, hc, r, out, res) {
  if (r.g) { const g = vxGold_V281298_(s, hc, r.g); s.g += g; res.gold += g; }
  if (r.cap) { s.rc.cp += r.cap; res.cap = (res.cap || 0) + r.cap; }
  if (r.tk) { cgS_V281400_(s).tk += r.tk; res.tk = (res.tk || 0) + r.tk; }
  if (r.fert) { s.fm.f += r.fert; res.fert = (res.fert || 0) + r.fert; }
  if (r.seed) { s.fm.gs += r.seed; res.seed = (res.seed || 0) + r.seed; }
  (r.bag || []).forEach(function (x) { out.moves[x[0]] = (out.moves[x[0]] || 0) + x[1]; });
}
function gmPct_V281298_(s, pct) {
  (s.gs || []).forEach(function (g) { const m = /^(\d)\.(\d+)$/.exec(g || ''); if (m && GM_V281298[m[1]]) pct[GM_V281298[m[1]][1]] += GM_V281298[m[1]][2][m[2] - 1] || 0; });
  const b = s.bf || []; if (b[0] > 0) pct[0] += 20; if (b[1] > 0) { pct[1] += 20; pct[2] += 20; } if (b[2] > 0) pct[3] += 12;
}
function fmLevel_V281298_(x) { let lv = 1, need = 60; while (lv < FM_TOP_V281298 && x >= need) { x -= need; lv++; need = Math.round(60 * Math.pow(lv, 1.35)); } return { lv: lv, now: lv >= FM_TOP_V281298 ? 0 : x, need: lv >= FM_TOP_V281298 ? 0 : need }; }
function fmEvent_V281298_(q, i) { if (q[0] === FM_GOLD_V281298) return []; const h = vxHash_V281298_(q[1] + '.' + i), t = q[5] || (q[2] - q[1]); return [[q[1] + Math.round(t * .3), h % 3], [q[1] + Math.round(t * .62), (h >>> 4) % 3]]; }
function fmOpen_V281298_(q, i, now) { return fmEvent_V281298_(q, i).map(function (e, k) { return e[0] <= now && now < q[2] && !(q[4] & (1 << k)) ? k : -1; }).filter(function (k) { return k >= 0; }); }
function fmYield_V281298_(f, q, i) { const c = FM_CROP_V281298[q[0]]; if (q[0] === FM_GOLD_V281298) return 1; const ev = fmEvent_V281298_(q, i), miss = ev.filter(function (e, k) { return !(q[4] & (1 << k)); }).length; return Math.max(1, Math.round(c[4] * (1 + FM_SOIL_V281298[f.so[i] || 0][1] / 100) * (1 - .12 * miss + .08 * (ev.length - miss)))) - (q[3] || 0); }
function fmDry_V281300_(q, now) { const n = q[6] || 0, t = q[5] || (q[2] - q[1]); return now < q[2] && q[0] !== FM_GOLD_V281298 && n < 3 && (!n || now >= (q[7] || 0) + t * .2); }
function fmOrders_V281298_(s, key) {
  const f = s.fm, lv = f.ol && f.ol[0] === f.d ? f.ol[1] : fmLevel_V281298_(f.x).lv, sd = (s.m || {}).sd || 1;
  f.ol = [f.d, lv];
  const can = FM_CROP_V281298.map(function (c, i) { return i; }).filter(function (i) { return i !== FM_GOLD_V281298 && !FM_CROP_V281298[i][8] && FM_CROP_V281298[i][2] <= lv; }).sort(function (a, b) { return FM_CROP_V281298[a][2] - FM_CROP_V281298[b][2] || a - b; });
  const make = function (seed, kinds, mul) { const r = hnRng_V281266_(vxHash_V281298_(seed + '.' + sd)), l = can.slice(-7), need = []; for (let i = 0; i < Math.min(kinds, l.length); i++) { const c = l.splice(Math.floor(r() * l.length), 1)[0]; need.push([c, Math.max(4, Math.round(FM_CROP_V281298[c][4] * mul * (.7 + r() * .6)))]); } return { need: need, v: need.reduce(function (n, x) { return n + x[1] * FM_CROP_V281298[x[0]][5]; }, 0), r: Math.floor(r() * 6) }; };
  const BON = [{ cap: 1 }, { fert: 2 }, { bag: [['snack.cookie', 2]] }, { bag: [['mat.ore', 4]] }, { bag: [['mat.herb', 4]] }, { bag: [['mat.wood', 3]] }];
  if (key === 'week') { const o = make('W' + f.w, 3, 5); return { need: o.need, g: Math.round(o.v * 1.8), x: Math.round(o.v * 4) + 60 }; }
  return [0, 1, 2].map(function (i) { const o = make(f.d + '#' + i, 1 + (i + 1) % 3, .9 + i * .35); return { need: o.need, g: Math.round(o.v * 1.7 * 10) / 10, x: Math.round(o.v * 2) + 10, bonus: BON[o.r], done: !!f.od[i] }; });
}
function fmPlotCost_V281298_(n) { return [3 + (n - FM_START_V281298) * 2, Math.round(60 * Math.pow(1.35, n - FM_START_V281298))]; }
function fmSoilCost_V281298_(k) { return [[5, 90], [12, 300], [20, 900]][k] || null; }
function fmView_V281298_(s, hc) {
  const f = s.fm, l = fmLevel_V281298_(f.x), now = vxNow_V281298_(), rate = hnRate_V281266_(s, hc).gold, od = fmOrders_V281298_(s), wk = fmOrders_V281298_(s, 'week');
  return {
    lv: l.lv, now: l.now, need: l.need, plots: f.p.map(function (q, i) { return q ? { c: q[0], at: q[1], ripe: q[2], got: fmYield_V281298_(f, q, i), lost: q[3] || 0, ev: fmEvent_V281298_(q, i), ok: q[4] || 0, so: f.so[i] || 0, wn: q[6] || 0, wt: q[0] === FM_GOLD_V281298 || (q[6] || 0) >= 3 ? 0 : !q[6] ? 1 : (q[7] || 0) + (q[5] || (q[2] - q[1])) * .2 } : { c: -1, so: f.so[i] || 0 }; }),
    max: FM_MAX_V281298, next: f.n < FM_MAX_V281298 ? fmPlotCost_V281298_(f.n) : null, soil: FM_SOIL_V281298, soilCost: [0, 1, 2].map(fmSoilCost_V281298_),
    crops: FM_CROP_V281298.map(function (c, i) { return [c[0], c[1], c[2], c[3], c[4], Math.round(c[5] * rate * 100) / 100, c[6], i === FM_GOLD_V281298 ? 0 : Math.max(1, Math.round(c[7] * rate)), f.b[i] || 0, c[8] || 0]; }), hot: fmHot_V281299_(f.d), season: fmSeason_V281299_(f.d), grown: Object.keys(f.gr || {}).length,
    fert: f.f, free: f.fd ? 0 : 2, seed: f.gs, steal: Math.max(0, FM_STEAL_V281298 - (f.sl || 0)), rate: rate, orders: od, week: Object.assign(wk, { done: !!f.wo }), t: now, reaps: f.rp, log: (f.lg || []).slice(-8)
  };
}
function fmTake_V281298_(f, need) { need.forEach(function (x) { if ((f.b[x[0]] || 0) < x[1]) throw new Error(FM_CROP_V281298[x[0]][1] + '不夠，還差 ' + (x[1] - (f.b[x[0]] || 0)) + ' 個。'); }); need.forEach(function (x) { f.b[x[0]] -= x[1]; if (!f.b[x[0]]) delete f.b[x[0]]; }); }
function fmDo_V281298_(ss, memberId, s, hc, a, p, rnd, res, out) {
  const f = s.fm, now = vxNow_V281298_(), lv = fmLevel_V281298_(f.x).lv, gold = function (n) { if (s.g < n) throw new Error('金幣不夠，還差 ' + (n - s.g) + '。去打怪或賣作物。'); s.g -= n; };
  const idx = function (l) { return (Array.isArray(l) ? l : [l]).map(Number).filter(function (i, k, x) { return Number.isInteger(i) && i >= 0 && i < f.n && x.indexOf(i) === k; }); };
  if (a === 'plant') {
    const c = vxInt_V281298_(p.c, 0, FM_CROP_V281298.length - 1, '種子'), q = FM_CROP_V281298[c], l = idx(p.l).filter(function (i) { return !f.p[i]; });
    if (!l.length) throw new Error('這塊地已經種了東西。');
    if (q[8] && q[8] !== fmSeason_V281299_(f.d)) throw new Error(q[1] + '只有' + ['', '春天（3～5 月）', '夏天（6～8 月）', '秋天（9～11 月）', '冬天（12～2 月）'][q[8]] + '能種。');
    if (q[2] > lv) throw new Error(q[1] + '要農場 ' + q[2] + ' 級才能種。');
    if (c === FM_GOLD_V281298) { if (f.gs < l.length) throw new Error('黃金種子不夠。在店裡消費就會拿到。'); f.gs -= l.length; } else gold(Math.max(1, Math.round(q[7] * hnRate_V281266_(s, hc).gold)) * l.length);
    l.forEach(function (i) { const t = Math.round(q[3] * 60000 * (1 - FM_SOIL_V281298[f.so[i] || 0][2] / 100)); f.p[i] = [c, now, now + t, 0, 0, t]; });
    res.planted = l.length;
  } else if (a === 'care') {
    const l = idx(p.l); let n = 0;
    l.forEach(function (i) { const q = f.p[i]; if (!q) return; fmOpen_V281298_(q, i, now).forEach(function (k) { q[4] |= 1 << k; n++; }); });
    if (!n) throw new Error('目前沒有要照顧的作物。');
    f.x += n * 2; res.care = n; vxCount_V281298_(s, 'care', n);
  } else if (a === 'water') {
    const l = idx(p.l).filter(function (i) { return f.p[i] && fmDry_V281300_(f.p[i], now); }); if (!l.length) throw new Error('土還是濕的，晚點再澆。'); let ms = 0;
    l.forEach(function (i) { const q = f.p[i], cut = Math.round((q[2] - now) * .08); q[5] = q[5] || q[2] - q[1]; q[2] -= cut; ms += cut; q[6] = (q[6] || 0) + 1; q[7] = now; });
    f.x += l.length; res.water = [l.length, ms]; vxCount_V281298_(s, 'care', l.length);
  } else if (a === 'reap') {
    const l = idx(p.l).filter(function (i) { return f.p[i] && f.p[i][2] <= now + 2000; }), got = {};
    if (!l.length) throw new Error('還沒有成熟的作物。');
    l.forEach(function (i) { const q = f.p[i], n = fmYield_V281298_(f, q, i); got[q[0]] = (got[q[0]] || 0) + n; f.gr = f.gr || {}; f.gr[q[0]] = 1; f.x += FM_CROP_V281298[q[0]][6]; f.p[i] = 0; f.rp++; });
    if (got[FM_GOLD_V281298]) { const n = got[FM_GOLD_V281298]; delete got[FM_GOLD_V281298]; for (let i = 0; i < n; i++) vxGive_V281298_(s, hc, { g: 60, cap: 1, bag: [['shard', 2]] }, out, res); res.goldFruit = n; }
    Object.keys(got).forEach(function (k) { f.b[k] = Math.min(9999, (f.b[k] || 0) + got[k]); });
    res.crops = Object.keys(got).map(function (k) { return [Number(k), got[k]]; }); vxCount_V281298_(s, 'reap', l.length);
  } else if (a === 'fert') {
    const i = idx(p.i)[0], q = i !== undefined && f.p[i], n = vxInt_V281298_(p.n || 1, 1, 24);
    if (!q || q[2] <= now) throw new Error('這塊地不需要施肥。');
    const use = Math.min(n, Math.ceil((q[2] - now) / 3600000));
    if (f.f < use) throw new Error('肥料不夠，你有 ' + f.f + ' 包。');
    f.f -= use; q[2] = Math.max(now, q[2] - use * 3600000);
  } else if (a === 'free') { if (f.fd) throw new Error('今天的免費肥料領過了，明天再來。'); f.fd = 1; f.f += 2; res.fert = 2; }
  else if (a === 'clear') { const i = idx(p.i)[0]; if (i === undefined || !f.p[i]) throw new Error('這塊地是空的。'); if (f.p[i][0] === FM_GOLD_V281298) f.gs++; f.p[i] = 0; }
  else if (a === 'plot') {
    if (f.n >= FM_MAX_V281298) throw new Error('農地已經全部開墾好了。');
    const c = fmPlotCost_V281298_(f.n); if (lv < c[0]) throw new Error('農場 ' + c[0] + ' 級才能開墾下一塊。');
    gold(vxGold_V281298_(s, hc, c[1])); f.n++; f.p.push(0); f.so.push(0);
  } else if (a === 'soil') {
    const i = idx(p.i)[0], k = f.so[i] || 0, c = i !== undefined && fmSoilCost_V281298_(k);
    if (!c) throw new Error('這塊地已經是最好的土了。');
    if (lv < c[0]) throw new Error('農場 ' + c[0] + ' 級才能升級成' + FM_SOIL_V281298[k + 1][0] + '。');
    gold(vxGold_V281298_(s, hc, c[1])); f.so[i] = k + 1;
  } else if (a === 'sell') {
    const l = p.all === true ? Object.keys(f.b).map(function (k) { return [Number(k), f.b[k]]; }) : [[vxInt_V281298_(p.c, 0, FM_CROP_V281298.length - 1, '作物'), vxInt_V281298_(p.n, 1, 9999)]];
    if (!l.length) throw new Error('倉庫是空的。');
    fmTake_V281298_(f, l); const g = Math.max(1, Math.round(l.reduce(function (n, x) { return n + x[1] * fmPrice_V281299_(f, x[0]); }, 0) * hnRate_V281266_(s, hc).gold)); s.g += g; res.gold += g;
  } else if (a === 'order') {
    if (p.i === 'week') {
      if (f.wo) throw new Error('這週的大訂單已經交過了，下週一有新的。');
      const o = fmOrders_V281298_(s, 'week'), mon = f.d.slice(0, 7); fmTake_V281298_(f, o.need); f.wo = 1; f.x += o.x; f.on++;
      vxGive_V281298_(s, hc, { g: o.g, cap: 2 }, out, res);
      // 折價券：每人每月從這裡最多 1 張，還要看優惠券自己的上限和回饋預算；發不出來就改送碎片
      let ok = false; try { const r = cpRules_V281243_(); ok = f.cm !== mon && r.on && r.kinds.cp30 && cpLeft_V281243_(cpMade_V281243_(ss, memberId), 'cp30') > 0 && rwBudget_V281248_(ss, true).left >= r.kinds.cp30.face; } catch (e) { console.error('大訂單折價券檢查失敗', e); }
      if (ok) { f.cm = mon; out.coupon = 'cp30'; } else out.moves.shard = (out.moves.shard || 0) + 3;
    } else {
      const i = vxInt_V281298_(p.i, 0, 2, '訂單'), o = fmOrders_V281298_(s)[i];
      if (o.done) throw new Error('這張訂單已經交過了。');
      fmTake_V281298_(f, o.need); f.od[i] = 1; f.x += o.x; f.on++; vxGive_V281298_(s, hc, Object.assign({ g: o.g }, o.bonus), out, res);
    }
    vxCount_V281298_(s, 'order'); res.order = 1;
  } else if (a === 'folk') {
    const name = vnMap_V281268_(ss);
    res.folk = fmFolk_V281298_(ss, memberId).map(function (x) { const pl = x.s.fm.p || [], pub = vlPub_V281262_(x.id); return { id: pub, name: name(x.id), lv: fmLevel_V281298_(x.s.fm.x || 0).lv, ripe: pl.filter(function (q) { return q && q[2] <= now && q[0] !== FM_GOLD_V281298; }).length, care: pl.filter(function (q, i) { return q && fmOpen_V281298_(q, i, now).length; }).length, been: !!(f.vs || {})[pub], n: pl.filter(Boolean).length }; }).filter(function (x) { return x.n; }).sort(function (x, y) { return x.been - y.been || (y.ripe + y.care) - (x.ripe + x.care); }).slice(0, 12);
    return;
  } else if (a === 'visit' || a === 'steal' || a === 'help') {
    const who = cleanText_(p.id); let x = fmFolk_V281298_(ss, memberId).filter(function (y) { return vlPub_V281262_(y.id) === who; })[0], hold = '';
    if (!x) throw new Error('這位村民的農場目前沒有開放。');
    if (a !== 'visit') {   // 先鎖住主人的進度再重讀一次，才不會蓋掉主人剛做的事
      hold = vxHold_V281298_(x.id, 1500); if (!hold) throw new Error('主人正在整理農場，等一下再來。');
      out.free = [x.id, hold]; const q = avJson_V281237_(ss.getSheetByName(HN_SHEET_V281266).getRange(x.row, 1, 1, 6).getValues()[0][5], null); if (!q || !q.fm || hnFind_V281266_(ss, x.id) !== x.row) { vxFree_V281298_(x.id, hold); throw new Error('這位村民的農場目前沒有開放。'); } x = { row: x.row, id: x.id, s: q };
    }
    const t = x.s.fm; t.so = t.so || []; let hit = false;
    if (a === 'help') {
      let n = 0; t.p.forEach(function (q, i) { if (q) fmOpen_V281298_(q, i, now).forEach(function (k) { if (n < 6) { q[4] |= 1 << k; n++; } }); });
      if (!n) throw new Error('這裡已經照顧得很好了。');
      f.x += n * 3; res.care = n; hit = true; vxCount_V281298_(s, 'care', n); t.lg = (t.lg || []).concat([[now, 1, vnMap_V281268_(ss)(memberId), n]]).slice(-8);
    } else if (a === 'steal') {
      if ((f.sl || 0) >= FM_STEAL_V281298) throw new Error('今天已經摘了 ' + FM_STEAL_V281298 + ' 次，明天再來。');
      if ((f.vs || {})[who]) throw new Error('今天已經來這裡摘過了，去別家看看。');
      const l = t.p.map(function (q, i) { return i; }).filter(function (i) { const q = t.p[i]; return q && q[2] <= now && q[0] !== FM_GOLD_V281298 && (q[3] || 0) < Math.floor(FM_CROP_V281298[q[0]][4] * .3); }).slice(0, 3);
      if (!l.length) throw new Error('這裡沒有可以摘的作物。');
      f.vs = f.vs || {}; f.vs[who] = 1; f.sl = (f.sl || 0) + 1; hit = true;
      if ((x.s.pb || 0) >= 10 && rnd() < .25) { res.caught = true; t.lg = (t.lg || []).concat([[now, 3, vnMap_V281268_(ss)(memberId), 0]]).slice(-8); }
      else { let sum = 0; res.crops = l.map(function (i) { const q = t.p[i], n = 1 + Math.floor(rnd() * 2); q[3] = (q[3] || 0) + n; f.b[q[0]] = Math.min(9999, (f.b[q[0]] || 0) + n); sum += n; return [q[0], n]; }); f.x += l.length * 2; t.lg = (t.lg || []).concat([[now, 2, vnMap_V281268_(ss)(memberId), sum]]).slice(-8); }
    }
    if (hit) { const text = JSON.stringify(x.s); if (text.length < 45000) ss.getSheetByName(HN_SHEET_V281266).getRange(x.row, 6).setValue(text); }
    res.visit = { id: who, name: vnMap_V281268_(ss)(x.id), lv: fmLevel_V281298_(t.x || 0).lv, been: !!(f.vs || {})[who], plots: t.p.map(function (q, i) { return q ? { c: q[0], at: q[1], ripe: q[2], lost: q[3] || 0, ev: fmEvent_V281298_(q, i), ok: q[4] || 0, so: t.so[i] || 0 } : { c: -1, so: t.so[i] || 0 }; }) };
  } else throw new Error('請重新整理後再試一次。');
}
function rcView_V281298_(s, hc) {
  const r = s.rc;
  return { coins: RC_COIN_V281298.map(function (c) { return c.concat([r.o[c[0]] || 0]); }), m: RC_M_V281299, day: { d: r.d, done: r.dw ? 1 : 0, k: (r.dl === vxPrev_V281299_(r.d) || r.dw ? r.ds || 0 : 0), rw: RC_DAILY_V281299 }, dk: r.dk, st: r.st, top: RC_STAGE_V281298, cap: r.cp, dust: r.du, free: r.fr ? 0 : 1, wins: Math.max(0, RC_WINS_V281298 - r.bt), winsMax: RC_WINS_V281298, limit: RC_LIMIT_V281298, rare: RC_RARE_V281298, rate: RC_RATE_V281298, pity: [RC_PITY_V281298[0] - r.a, RC_PITY_V281298[1] - r.b], per: RC_DUST_V281298, cost: RC_COST_V281298, buy: { left: Math.max(0, 3 - (r.by || 0)), gold: vxGold_V281298_(s, hc, 180) } };
}
function vxPrev_V281299_(day) { return tcDay_V281235_(new Date(tcMs_V281235_(day) - 43200000)); }
function rcRoll_V281298_(r, rnd) {
  r.a++; r.b++; r.n++;
  let k = r.b >= RC_PITY_V281298[1] ? 3 : hnPick_V281266_(rnd, RC_RATE_V281298); if (k < 2 && r.a >= RC_PITY_V281298[0]) k = 2;
  if (k >= 2) r.a = 0; if (k === 3) r.b = 0;
  const l = RC_COIN_V281298.filter(function (c) { return c[3] === k; }), c = l[Math.floor(rnd() * l.length)], had = r.o[c[0]] || 0;
  r.o[c[0]] = had + 1; if (had) r.du += RC_DUST_V281298[k];
  return [c[0], had ? RC_DUST_V281298[k] : 0];
}
function rcDo_V281298_(ss, memberId, s, hc, a, p, rnd, res, out) {
  const r = s.rc, find = function (id) { const c = RC_COIN_V281298.filter(function (x) { return x[0] === cleanText_(id); })[0]; if (!c) throw new Error('找不到這枚逆轉幣。'); return c; };
  if (a === 'draw') {
    const n = Number(p.n) === 10 ? 10 : 1, free = p.free === true;
    if (free) { if (n !== 1 || r.fr) throw new Error('今天的免費膠囊已經開過了，明天再來。'); r.fr = 1; }
    else { if (r.cp < n) throw new Error('膠囊不夠，還差 ' + (n - r.cp) + ' 顆。'); r.cp -= n; }
    res.coins = []; for (let i = 0; i < n; i++) res.coins.push(rcRoll_V281298_(r, rnd));
  } else if (a === 'buy') {
    if (p.how === 'key') { const n = vxInt_V281298_(p.n || 1, 1, 10); if (vxQty_V281298_(ss, memberId, 'boxkey') < n) throw new Error('盲盒券不夠。'); out.moves.boxkey = -n; r.cp += n; res.cap = n; }
    else { if ((r.by || 0) >= 3) throw new Error('今天已經用金幣買了 3 顆，明天再來。'); const g = vxGold_V281298_(s, hc, 180); if (Number(p.cost) !== g) throw new Error('價格剛更新過，請再按一次。'); if (s.g < g) throw new Error('金幣不夠，還差 ' + (g - s.g) + '。'); s.g -= g; r.by = (r.by || 0) + 1; r.cp++; res.cap = 1; }
  } else if (a === 'make') {
    const c = find(p.id), n = RC_COST_V281298[c[3]]; if (r.o[c[0]]) throw new Error('你已經有這枚了。'); if (r.du < n) throw new Error('幣塵不夠，還差 ' + (n - r.du) + '。'); r.du -= n; r.o[c[0]] = 1; res.coins = [[c[0], 0]];
  } else if (a === 'deck') {
    const l = (Array.isArray(p.l) ? p.l : []).map(cleanText_); if (l.length < 1 || l.length > 3) throw new Error('隊伍要有 1～3 枚。'); if (l.some(function (id) { return (r.o[id] || 0) < l.filter(function (x) { return x === id; }).length; })) throw new Error('有的幣你沒有，或同一枚選太多次。');
    const sum = l.reduce(function (n, id) { return n + find(id)[4]; }, 0); if (sum > RC_LIMIT_V281298) throw new Error('全隊的 OX 值加起來不能超過 ' + RC_LIMIT_V281298 + '，現在是 ' + sum + '。'); r.dk = l;
  } else if (a === 'end' && p.daily === true) {
    if (r.dw) throw new Error('今天的挑戰者已經打贏了，明天換人。');
    if (vxNow_V281298_() - (r.t || 0) < 5000) throw new Error('太快了，等一下再打。'); r.t = vxNow_V281298_(); vxCount_V281298_(s, 'coin'); res.win = p.win === true; res.daily = true;
    if (res.win) { r.ds = r.dl === vxPrev_V281299_(r.d) ? (r.ds || 0) + 1 : 1; r.dl = r.d; r.dw = 1; r.du += 10; res.dust2 = 10; res.streak = r.ds; vxGive_V281298_(s, hc, RC_DAILY_V281299[(r.ds - 1) % 7], out, res); }
  } else if (a === 'end') {
    const st = vxInt_V281298_(p.st, 1, RC_STAGE_V281298, '關卡'), win = p.win === true; if (st > r.st + 1) throw new Error('請先打贏前面的關卡。');
    if (vxNow_V281298_() - (r.t || 0) < 5000) throw new Error('太快了，等一下再打。'); r.t = vxNow_V281298_(); vxCount_V281298_(s, 'coin'); res.win = win; res.ring = st;
    if (win && st === r.st + 1) { r.st = st; r.du += 5 + st; res.dust2 = 5 + st; vxGive_V281298_(s, hc, st % 5 === 0 ? { g: 60, cap: 3 } : { g: 20 + st, cap: 1 }, out, res); res.first = true; }
    else if (r.bt < RC_WINS_V281298) { r.bt++; r.du += win ? 4 : 1; res.dust2 = win ? 4 : 1; vxGive_V281298_(s, hc, { g: win ? 25 : 8 }, out, res); } else res.full = true;
  } else throw new Error('請重新整理後再試一次。');
}
function fgCost_V281298_(s, hc, lv) { return lv ? vxGold_V281298_(s, hc, 3 * Math.pow(1.7, lv - 1)) : 30 + Math.max(1, s.st) * 2; }
function fgView_V281298_(s, hc) {
  return { gem: GM_V281298.map(function (g) { return [g[0], g[2]]; }), have: s.gi, set: s.gs, top: GM_TOP_V281298, ore: 5, dust: fgCost_V281298_(s, hc, 0), up: Array.from({ length: GM_TOP_V281298 - 1 }, function (_, i) { return fgCost_V281298_(s, hc, i + 1); }), bf: s.bf, brew: BF_V281298, cook: CK_V281298 };
}
function fgDo_V281298_(ss, memberId, s, hc, a, p, rnd, res, out) {
  const key = function (t, l) { return t + '.' + l; }, type = function () { return vxInt_V281298_(p.t, 0, GM_V281298.length - 1, '寶石'); }, add = function (k, n) { s.gi[k] = (s.gi[k] || 0) + n; if (s.gi[k] < 1) delete s.gi[k]; };
  if (a === 'gem') {
    const t = type(), n = vxInt_V281298_(p.n || 1, 1, 20), d = fgCost_V281298_(s, hc, 0) * n, have = vxQty_V281298_(ss, memberId, 'mat.ore');
    if (have < 5 * n) throw new Error('夜礦不夠，還差 ' + (5 * n - have) + ' 個。'); if (s.d < d) throw new Error('鐵屑不夠，還差 ' + (d - s.d) + '。');
    s.d -= d; out.moves['mat.ore'] = -5 * n; add(key(t, 1), n); res.gem = [t, 1, n];
  } else if (a === 'up') {
    const t = type(), l = vxInt_V281298_(p.l, 1, GM_TOP_V281298 - 1, '等級'), max = Math.floor((s.gi[key(t, l)] || 0) / 3), c = fgCost_V281298_(s, hc, l); if (!max) throw new Error('要 3 顆一樣的寶石才能合成。');
    const n = Math.min(max, Math.max(1, Math.floor(s.g / c)), p.all === true ? 99 : 1); if (s.g < c * n) throw new Error('金幣不夠，還差 ' + (c * n - s.g) + '。');
    s.g -= c * n; add(key(t, l), -3 * n); add(key(t, l + 1), n); res.gem = [t, l + 1, n];
  } else if (a === 'set' || a === 'off') {
    const k = vxInt_V281298_(p.s, 0, HN_SLOT_V281266.length - 1, '部位'), old = s.gs[k];
    if (a === 'set') { const g = key(type(), vxInt_V281298_(p.l, 1, GM_TOP_V281298, '等級')); if (!s.gi[g]) throw new Error('你沒有這顆寶石。'); add(g, -1); s.gs[k] = g; } else { if (!old) throw new Error('這個部位沒有鑲寶石。'); s.gs[k] = ''; }
    if (old) add(old, 1); return;
  } else if (a === 'fuse') {
    const l = (Array.isArray(p.l) ? p.l : []).map(Number), it = l.map(function (id) { return s.inv.filter(function (x) { return x[0] === id; })[0]; });
    if (l.length !== 3 || it.some(function (x, i) { return !x || l.indexOf(l[i]) !== i; })) throw new Error('請選 3 件背包裡的裝備。');
    const r = it[0][2]; if (it.some(function (x) { return x[2] !== r; })) throw new Error('3 件要同一個稀有度。'); if (r > 3) throw new Error('傳說以上的裝備不能再融合。'); if (it.some(function (x) { return x[5]; })) throw new Error('有裝備上鎖了，先解鎖。');
    s.inv = s.inv.filter(function (x) { return l.indexOf(x[0]) < 0; });
    const n = hnGear_V281266_(s, rnd, Math.max(it[0][3], it[1][3], it[2][3]), r + 1); n[1] = it[0][1]; n[2] = r + 1; n[3] = Math.max(it[0][3], it[1][3], it[2][3]); res.n[r + 1]++; res.items.push(hnItem_V281266_(n)); hnPut_V281266_(s, [n], res);
  } else if (a === 'brew') { const k = vxInt_V281298_(p.k, 0, 2, '藥水'), b = BF_V281298[k]; fmTake_V281298_(s.fm, [[b[2], b[3]]]); s.bf[k] += b[4]; res.brew = k; }
  else if (a === 'cook') { const k = vxInt_V281298_(p.k, 0, CK_V281298.length - 1, '料理'), b = CK_V281298[k]; fmTake_V281298_(s.fm, [[b[2], b[3]]]); out.moves[b[1]] = b[4]; }
  else throw new Error('請重新整理後再試一次。');
  vxCount_V281298_(s, 'forge');
}
function dyDone_V281298_(ss, memberId, s) {
  const c = s.dy.c, day = s.dy.d, o = { sign: s.dy.l === day ? 1 : 0, collect: s.dq[0], fight: s.dq[1], dig: c.dig || 0, reap: c.reap || 0, care: c.care || 0, order: c.order || 0, coin: c.coin || 0, forge: c.forge || 0 };
  if (ss) {   // 其他活動的進度在另一份紀錄，領獎時才去看
    const x = dpRows_V281249_(ss).filter(function (r) { return r.id === memberId; })[0], q = x && x.s.d === day ? x.s : {}, f = q.f || {};
    o.scratch = q.sc ? 1 : 0; o.top = (q.bt || 0) + (q.bs ? 1 : 0); o.fish = f.rd && f.rd[0] === day || f.at && tcDay_V281235_(new Date(f.at)) === day ? 1 : 0; o.pray = q.tm && q.tm.d === day && Object.keys(q.tm.t || {}).length ? 1 : 0;
    o.feed = avPets_V281237_(ss, memberId).some(function (p) { return p.fedDay === day; }) ? 1 : 0;
  }
  return o;
}
function dyPoints_V281298_(o) { return Math.min(100, DY_TASK_V281298.reduce(function (n, t) { return n + ((o[t[0]] || 0) >= t[2] ? t[3] : 0); }, 0)); }
function dyValue_V281298_(s) { const g = Object.keys(s.gi).concat(s.gs).reduce(function (n, k) { return Math.max(n, Number(String(k).split('.')[1]) || 0); }, 0); return Object.assign({ stage: s.st, level: s.lv, deep: (s.m || {}).d || 1, farm: fmLevel_V281298_(s.fm.x).lv, reaps: s.fm.rp, orders: s.fm.on, coins: Object.keys(s.rc.o).length, ring: s.rc.st, gems: g, signs: s.dy.n, relics: Object.keys((s.m || {}).rl || {}).length, crops: Object.keys(s.fm.gr || {}).length, duel: s.rc.ds || 0, win: (s.so || {}).pw || 0, hearts: (s.so || {}).hc || 0, story: (s.sy || {}).n || 0, medal: Object.keys(s.dy.ac || {}).reduce(function (n, k) { return n + s.dy.ac[k]; }, 0), xmc: (s.so || {}).xc || 0, fish: 0, temple: 0, topw: 0, cards: 0, pet: 0, fav: 0, meet: 0 }, (s.sy || {}).f || {}); }
function dyAch_V281298_(i) { return i % 3 === 2 ? { g: 120, cap: 3 } : i % 3 === 1 ? { cap: 2, fert: 3 } : { g: 90, cap: 1, fert: 1 }; }
function dyView_V281298_(s) {
  const d = s.dy, v = dyValue_V281298_(s);
  return { day: d.d, signed: d.l === d.d, n: d.n, sign: DY_SIGN_V281298, tasks: DY_TASK_V281298, done: dyDone_V281298_(null, '', s), box: DY_BOX_V281298, got: d.bx, seen: d.tp, week: { pts: (d.wp || 0), box: DY_WEEK_V281298, got: d.wb }, ach: DY_ACH_V281298.map(function (x) { const k = d.ac[x[0]] || 0; return { id: x[0], name: x[1], unit: x[2], now: v[x[0]], at: x[3][k] || 0, k: k, n: x[3].length, go: x[4], r: dyAch_V281298_(k) }; }), card: { until: d.mc, got: !!d.mg }, back: VX_BACK_V281298 };
}
function dyDo_V281298_(ss, memberId, s, hc, a, p, rnd, res, out) {
  const d = s.dy;
  if (a === 'sign') { if (d.l === d.d) throw new Error('今天已經簽到了，明天再來。'); d.l = d.d; vxGive_V281298_(s, hc, DY_SIGN_V281298[d.n % 28], out, res); d.n++; }
  else if (a === 'box') {
    const l = DY_BOX_V281298.filter(function (x) { return x[0] === Number(p.at); })[0]; if (!l || d.bx.indexOf(l[0]) >= 0) throw new Error('這個寶箱已經領過了。');
    d.tp = dyPoints_V281298_(dyDone_V281298_(ss, memberId, s)); if (d.tp < l[0]) throw new Error('活躍度 ' + l[0] + ' 才能領，現在是 ' + d.tp + '。'); d.bx.push(l[0]); vxGive_V281298_(s, hc, l[1], out, res);
  } else if (a === 'week') {
    const l = DY_WEEK_V281298.filter(function (x) { return x[0] === Number(p.at); })[0]; if (!l || d.wb.indexOf(l[0]) >= 0) throw new Error('這個寶箱已經領過了。');
    d.tp = dyPoints_V281298_(dyDone_V281298_(ss, memberId, s)); if ((d.wp || 0) + d.tp < l[0]) throw new Error('本週活躍度 ' + l[0] + ' 才能領，現在是 ' + ((d.wp || 0) + d.tp) + '。'); d.wb.push(l[0]); vxGive_V281298_(s, hc, l[1], out, res);
  } else if (a === 'ach') {
    const x = DY_ACH_V281298.filter(function (y) { return y[0] === cleanText_(p.id); })[0], k = x ? d.ac[x[0]] || 0 : 0; if (!x || k >= x[3].length) throw new Error('這個成就已經全部完成了。');
    if (dyValue_V281298_(s)[x[0]] < x[3][k]) throw new Error('還沒達成，要 ' + x[3][k] + ' ' + x[2] + '。'); d.ac[x[0]] = k + 1; vxGive_V281298_(s, hc, dyAch_V281298_(k), out, res);
  } else if (a === 'card') { if (!(d.mc > vxNow_V281298_())) throw new Error('你目前沒有村長月卡。'); if (d.mg) throw new Error('今天的月卡獎勵領過了，明天再來。'); d.mg = 1; vxGive_V281298_(s, hc, DY_CARD_V281298, out, res); }
  else if (a === 'back') {
    const sum = ecSolid_V281268_(ss, memberId, vxSince_V281298_()), n = Math.min(10, Math.floor(sum / VX_BACK_V281298) - d.sp);
    if (n < 1) throw new Error('目前沒有可以領的回饋禮。店裡每消費滿 ' + VX_BACK_V281298 + ' 元、過了 ' + tcGuard_V281236_().holdDays + ' 天退貨期，就有 1 份。結帳要報會員。');
    d.sp += n; vxGive_V281298_(s, hc, { seed: n, cap: 2 * n, fert: 3 * n, tk: 2 * n }, out, res); res.back = n;
  } else throw new Error('請重新整理後再試一次。');
}
function vxDo_V281298_(ss, memberId, s, hc, a, p, rnd, res) {
  const out = { moves: {}, points: 0, source: '頑夜村' }, m = /^(fm|rc|fg|dy|so|sy|cg)\.(\w+)$/.exec(a);
  try { ({ fm: fmDo_V281298_, rc: rcDo_V281298_, fg: fgDo_V281298_, dy: dyDo_V281298_, so: soDo_V281300_, sy: syDo_V281300_, cg: cgDo_V281400_ })[m[1]](ss, memberId, s, hc, m[2], p, rnd, res, out); if (out.free) SpreadsheetApp.flush(); } finally { if (out.free) vxFree_V281298_(out.free[0], out.free[1]); }
  // 店家停用的物品改給金幣，不會因為少一樣就整個失敗
  Object.keys(out.moves).forEach(function (k) { if (out.moves[k] < 1) return; const it = bgItem_V281241_(ss, k); if (it && it.status === '啟用') return; const g = vxGold_V281298_(s, hc, 30); s.g += g; res.gold += g; delete out.moves[k]; });
  return out;
}
function hnPreList_V281298_(s) {
  const c = JSON.parse(JSON.stringify(s)), l = [], res = hnRes_V281266_('sim');
  for (let i = 0; i < 6 && c.st < HN_TOP_V281266; i++) {
    const me = hnStat_V281266_(c), nx = hnMob_V281266_(c.st + 1), f = hnFight_V281266_(c, c.st + 1, hnFightRnd_V281270_(c)), g = Math.round(20 * Math.pow(1.05, c.st) * (f.boss ? 4 : 1));
    l.push(Object.assign({ gold: f.win ? g : 0, power: me.power, rec: hnRec_V281270_(me, nx), trait: nx.trait }, f));
    vxBuff_V281298_(c); c.fc = (c.fc || 0) + 1; if (!f.win || f.boss) break; c.st++; hnXp_V281266_(c, Math.round(g * .8), res);
  }
  return l;
}
function vxBuff_V281298_(s) { if (Array.isArray(s.bf)) s.bf = s.bf.map(function (n) { return Math.max(0, n - 1); }); }
function pvStart_V281300_(ra, rb, sd) { return { hp: [100, 100], sp: [0, 0], n: 0, r: [ra, rb], sd: sd >>> 0, win: -1 }; }
function pvRnd_V281300_(sd, n, k) { let t = (sd ^ Math.imul(n + 1, 0x9E3779B1) ^ Math.imul(k + 1, 0x85EBCA6B)) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function pvTop_V281405_(g, a, b) {
  const q = [a, b].map(function (x) { x = Math.floor(Number(x)); return x >= 0 && x <= 100 ? x : 0; });
  if (!g.od) { g.od = q.map(function (x) { return PV_ORD_V281405[x] || PV_ORD_V281405[0]; }); g.n++; return { m: q, od: g.od, win: -1 }; }
  const k = (g.n - 1) % 3, i = [g.od[0][k], g.od[1][k]], t = [g.tp[0][i[0]], g.tp[1][i[1]]], beat = { atk: 'sta', sta: 'def', def: 'atk' };
  const v = [0, 1].map(function (s) { const o = 1 - s, e = beat[t[s].type] === t[o].type ? 1.18 : beat[t[o].type] === t[s].type ? .85 : 1; return Math.pow(Math.max(1, t[s].sum) * (1 + .14 * q[s] / 100) * e, 3); }), p = Math.max(.05, Math.min(.95, v[0] / (v[0] + v[1]))), w = pvRnd_V281300_(g.sd, g.n, 0) < p ? 0 : 1, W = t[w], L = t[1 - w];
  const c = [W.atk * .35, W.atk * 10 / (L.def + 8), W.atk * 6 / (L.lock * 2 + 6), W.sta * 1.2 + W.def * .6 + 1]; let u = pvRnd_V281300_(g.sd, g.n, 1) * (c[0] + c[1] + c[2] + c[3]), h = 0; while (h < 3 && (u -= c[h]) >= 0) h++;
  g.sc[w] += PV_HOW_V281405[h][1]; g.n++; if (g.sc[w] >= 4) g.win = w; return { m: q, w: w, how: PV_HOW_V281405[h][0], pt: PV_HOW_V281405[h][1], i: i, sc: g.sc.slice(), win: g.win };
}
function pvBot_V281300_(g, side) { if (g.tp) return g.od ? Math.round(45 + pvRnd_V281300_(g.sd, g.n, 7) * 55) : Math.floor(pvRnd_V281300_(g.sd, g.n, 7) * 6); const u = pvRnd_V281300_(g.sd, g.n, 7), v = pvRnd_V281300_(g.sd, g.n, 8); return g.sp[side] >= 3 && u < .72 ? 3 : v < .36 ? 0 : v < .68 ? 1 : 2; }
function pvTurn_V281300_(g, a, b) {
  if (g.tp) return pvTop_V281405_(g, a, b);
  const m = [a, b].map(function (x, i) { x = Math.floor(Number(x)); x = x >= 0 && x <= 3 ? x : 2; return x === 3 && g.sp[i] < 3 ? 0 : x; }), d = [0, 0], beat = function (x, y) { return x === 3 ? y !== 2 && y !== 3 : x < 3 && y < 3 && (y - x + 3) % 3 === 1; };
  const crit = [0, 1].map(function (i) { return pvRnd_V281300_(g.sd, g.n, i) < .14; });
  [0, 1].forEach(function (i) { const o = 1 - i; let v = 0; if (m[i] === 3) v = m[o] === 2 ? 15 : 34; else if (beat(m[i], m[o])) v = 22; else if (m[o] === 3) v = 0; else if (m[i] === m[o]) v = m[i] === 2 ? 3 : 10; if (m[i] === 3 && m[o] === 3) v = 26; d[o] = Math.round(v * g.r[i] * (crit[i] ? 1.4 : 1) * (.92 + pvRnd_V281300_(g.sd, g.n, 3 + i) * .16)); });
  [0, 1].forEach(function (i) { g.hp[i] = Math.max(0, g.hp[i] - d[i]); g.sp[i] = m[i] === 3 ? 0 : Math.min(3, g.sp[i] + (d[i] > 0 && d[1 - i] === 0 ? 2 : 1)); });
  g.n++; if (g.hp[0] <= 0 || g.hp[1] <= 0 || g.n >= 12) g.win = g.hp[0] === g.hp[1] ? (pvRnd_V281300_(g.sd, g.n, 9) < .5 ? 0 : 1) : g.hp[0] > g.hp[1] ? 0 : 1;
  return { m: m, d: d, c: crit.map(function (c, i) { return c && d[1 - i] > 0; }), hp: g.hp.slice(), sp: g.sp.slice(), win: g.win };
}
function guStone_V281401_(s) { const y = s.sy || {}, n = y.n || 0; return Math.max(0, SY_STEP_V281300.slice(0, n).reduce(function (a, x) { return a + (x[2].gst || 0); }, 0) - (y.gu || 0)); }
function guStoneAt_V281401_(s) { const n = (s.sy || {}).n || 0; for (let i = n; i < SY_STEP_V281300.length; i++) if (SY_STEP_V281300[i][2].gst) return i + 1; return 0; }
function syView_V281300_(s) { const y = s.sy || {}, v = dyValue_V281298_(s), n = y.n || 0; return { n: n, gst: guStone_V281401_(s), gat: guStoneAt_V281401_(s), total: SY_STEP_V281300.length, step: SY_STEP_V281300.map(function (x) { return x; }), v: v, t: y.t || '', b: y.b || 0, side: SY_SIDE_V281441, ht: y.ht || 0, titles: SY_TITLE_V281300.map(function (t) { return t.concat([v[t[2]] >= t[3] ? 1 : 0]); }).concat((y.h || []).map(function (h) { return [h[0], h[1], 'hide', h[2], h[3], 1]; })) }; }
function syDo_V281300_(ss, memberId, s, hc, a, p, rnd, res, out) {
  const y = s.sy = Object.assign({ n: 0, t: '' }, s.sy);
  if (a === 'next') { if (Number(p.n) !== y.n) throw new Error('這一段已經完成了。'); const x = SY_STEP_V281300[y.n]; if (!x) throw new Error('目前的劇情都完成了，等下一章。'); const v = dyValue_V281298_(s)[x[0]] || 0; if (v < x[1]) throw new Error('還沒完成，現在是 ' + v + ' / ' + x[1] + '。'); y.n++; vxGive_V281298_(s, hc, x[2], out, res); if (x[2].gst) res.gst = (res.gst || 0) + x[2].gst; }
  else if (a === 'side') { const i = y.b || 0; if (Number(p.n) !== i) throw new Error('這一段已經完成了。'); const x = SY_SIDE_V281441[i]; if (!x) throw new Error('店長的委託都完成了，等下一批。'); const v = dyValue_V281298_(s)[x[0]] || 0; if (v < x[1]) throw new Error('還沒完成，現在是 ' + v + ' / ' + x[1] + '。'); y.b = i + 1; vxGive_V281298_(s, hc, x[2], out, res); }
  else if (a === 'title' && (y.h || []).some(function (h) { return h[0] === cleanText_(p.id); })) y.t = cleanText_(p.id);
  else if (a === 'title') { const id = cleanText_(p.id), t = SY_TITLE_V281300.filter(function (x) { return x[0] === id; })[0]; if (id && (!t || !(dyValue_V281298_(s)[t[2]] >= t[3]))) throw new Error('還沒有拿到這個稱號。'); y.t = id; }
  else throw new Error('請重新整理後再試一次。');
}
function cgS_V281400_(s) { const c = s.kd = Object.assign({ o: {}, du: 0, tk: 3, d: '', fr: 0, af: 0, dk: {}, st: [], w: 0 }, s.kd), t = tcDay_V281235_(new Date(vxNow_V281298_())); if (c.d !== t) { c.d = t; c.fr = 0; c.af = 0; } return c; }
function cgView_V281400_(s, hc) { const c = cgS_V281400_(s); return { o: c.o, du: c.du, tk: c.tk, free: !c.fr, dk: c.dk, st: c.st, ar: c.ar || null, af: Math.max(0, CG_FREE_V281400 - c.af), pack: vxGold_V281298_(s, hc, CG_PACK_V281400), play: vxGold_V281298_(s, hc, CG_PLAY_V281400), w: c.w }; }
function cgAdd_V281400_(c, g, id, res) { const L = cgLib_V281400_(), cap = L.cap(g), n = c.o[id] || 0, r = Math.max(0, L.cards(g)[id].r), d = n >= cap ? L.DUST[r] : 0; if (d) c.du += d; else c.o[id] = n + 1; (res.cards = res.cards || []).push([id, n ? 0 : 1, d]); }
function cgRoll_V281400_(g, rnd) {
  const L = cgLib_V281400_(); if (g === 'z') { const u = rnd() * 100, l = L.ZO.filter(function (x) { return L.Z[x].r === (u < 70 ? 1 : 2); }); return [l[Math.floor(rnd() * l.length)]]; }
  const T = L.RATE[g], C = L.cards(g), out = []; for (let i = 0; i < 5; i++) { let u = rnd() * 100, r = 0; const t = i === 4 ? [0, 72, 22, 6] : T; for (r = 0; r < 3; r++) { u -= t[r]; if (u < 0) break; } const l = L.order(g).filter(function (x) { return C[x].r === r; }); out.push(l[Math.floor(rnd() * l.length)]); } return out;   // 第 5 張至少稀有
}
function cgDo_V281400_(ss, memberId, s, hc, a, p, rnd, res, out) {
  const c = cgS_V281400_(s), L = cgLib_V281400_(), g = cleanText_(p.g), pay = function (m) { const n = vxGold_V281298_(s, hc, m); if (Number(p.cost) !== n) throw new Error('價格剛更新過，請再按一次。'); if (s.g < n) throw new Error('金幣不夠，還差 ' + (n - s.g) + '。'); s.g -= n; res.gold -= n; };
  if (a === 'start') {
    const i = vxInt_V281298_(p.i, 0, 7, '起始牌組'); if (c.st.indexOf(g) >= 0) throw new Error('這個遊戲的起始牌組已經領過了。');
    if (g === 'p') { const x = L.SPD[i]; if (!x) throw new Error('沒有這副牌組。'); const d = L.deckP(x); L.uniq(d).forEach(function (id) { if (L.K[id].k !== 'en') c.o[id] = Math.max(c.o[id] || 0, L.cnt(d, id)); }); c.dk.p = d; }
    else if (g === 'y') { const x = L.SY[i]; if (!x) throw new Error('沒有這副牌組。'); const d = x[1].m.concat(x[1].x); L.uniq(d).forEach(function (id) { c.o[id] = Math.max(c.o[id] || 0, L.cnt(d, id)); }); c.dk.y = { m: x[1].m.slice(), x: x[1].x.slice() }; }
    else if (g === 'z') { const id = L.ZO.filter(function (z) { return L.Z[z].r === 1; })[i]; if (!id) throw new Error('沒有這隻骰獸。'); c.o[id] = 1; c.dk.z = { id: id, mv: [0, 1, 4, 6], dc: L.zDefault(L.Z[id].t) }; } else throw new Error('沒有這個遊戲。');
    c.st.push(g);
  } else if (a === 'pack') {
    if (['p', 'y', 'z'].indexOf(g) < 0) throw new Error('沒有這種補充包。'); const n = p.how === 'tk10' ? 10 : 1;
    if (p.how === 'free') { if (c.fr) throw new Error('今天的免費包開過了，明天再來。'); c.fr = 1; } else if (p.how === 'tk' || p.how === 'tk10') { if (c.tk < n) throw new Error('補充包券不夠，還差 ' + (n - c.tk) + ' 張。'); c.tk -= n; } else pay(CG_PACK_V281400);
    for (let i = 0; i < n; i++) cgRoll_V281400_(g, rnd).forEach(function (id) { cgAdd_V281400_(c, g, id, res); });
  } else if (a === 'make') {
    const id = cleanText_(p.id), C = ['p', 'y', 'z'].indexOf(g) >= 0 ? L.cards(g)[id] : null; if (!C || C.r < 0) throw new Error('找不到這張卡。'); const n = L.MAKE[C.r] * (g === 'z' ? 2 : 1); if ((c.o[id] || 0) >= L.cap(g)) throw new Error('這張已經滿了。'); if (c.du < n) throw new Error('粉塵不夠，還差 ' + (n - c.du) + '。'); c.du -= n; c.o[id] = (c.o[id] || 0) + 1; res.cards = [[id, c.o[id] === 1 ? 1 : 0, 0]];
  } else if (a === 'deck') {
    if (['p', 'y', 'z', 'm'].indexOf(g) < 0) throw new Error('沒有這個遊戲。'); c.dk[g] = L.check(g, p.d, function (id) { return c.o[id] || 0; });
  } else if (a === 'coin') {   // 機台投幣：決定這一局的場地
    if (c.ar && p.again !== true) throw new Error('上一局還沒打完。'); if (c.af < CG_FREE_V281400) c.af++; else pay(CG_PLAY_V281400); c.ar = { sd: Math.floor(rnd() * 4294967296) }; vxCount_V281298_(s, 'arcade');
  } else if (a === 'arc') {   // 機台結束：照玩家的操作重打一次，抓到的才給
    if (!c.ar) throw new Error('請先投幣。'); const t = L.check('m', p.t, function (id) { return c.o[id] || 0; }), G = L.ENG.m.wild(c.ar.sd, vxInt_V281298_(p.a, 0, 2, '場地'), t); (Array.isArray(p.l) ? p.l : []).slice(0, 30).forEach(function (x) { if (G.win < 0) L.ENG.m.act(G, 0, x); }); if (G.win < 0) throw new Error('這一局還沒打完。');
    const got = G.win_ || [], keep = vxInt_V281298_(p.k || 0, 0, Math.max(0, got.length - 1), '要帶走的牌'); c.ar = null; if (got.length) { cgAdd_V281400_(c, 'm', got[keep], res); got.forEach(function (id, i) { if (i !== keep) { const d = Math.round(L.DUST[Math.min(3, L.M[id].r)] / 2); c.du += d; res.cdust = (res.cdust || 0) + d; } }); vxGive_V281298_(s, hc, { g: 15 }, out, res); } else vxGive_V281298_(s, hc, { g: 8 }, out, res);
  } else throw new Error('請重新整理後再試一次。');
}
function cleanText_(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}
function toNumber_(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
function tcMs_V281235_(day) { return Date.parse(day + 'T00:00:00+08:00'); }
function tcCycle_V281235_(repeat, day) {
  if (repeat === 'daily') return 'D' + day;
  if (repeat === 'monthly') return 'M' + day.slice(0, 7);
  if (repeat === 'weekly') {
    const w = new Date(day + 'T00:00:00Z');
    w.setUTCDate(w.getUTCDate() - (w.getUTCDay() + 6) % 7);   // 週一
    return 'W' + w.toISOString().slice(0, 10);
  }
  return 'ONCE';
}
window.HN_CORE={
  pv:{start:pvStart_V281300_,turn:pvTurn_V281300_,bot:pvBot_V281300_},
  env(e,hook){ENV=Object.assign({c:{},ec:{on:false},used:{n:0},guard:{},off:{}},e);if(hook)HOOK=hook},
  alone:(a,p)=>VX_ALONE_V281298.test(a)&&!(a==='fm.order'&&p.i!=='week')&&!(a==='quick'&&p.paid!==true),
  view(s,now){VX_NOW_V281298=now||0;try{return hnView_V281266_(s,ENV.c)}finally{VX_NOW_V281298=0}},
  /* 直接改 s；不成立會丟出錯誤，s 不變 */
  act(s,a,p,now){const keep=JSON.stringify(s),res=hnRes_V281266_(a);VX_NOW_V281298=Math.max(now,s.lt||0);try{s.lt=VX_NOW_V281298;const x=hnAct_V281298_(null,'',s,ENV.c,a,Object.assign({clk:VX_NOW_V281298},p),vxRnd_V281298_(s),res,()=>0);return{res:res,extra:x,t:s.lt}}catch(e){const o=JSON.parse(keep);Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,o);throw e}finally{VX_NOW_V281298=0}}
};
})();

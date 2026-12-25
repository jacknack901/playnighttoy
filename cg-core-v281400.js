/* 頑夜 TOY｜卡牌館規則引擎，和後端 AvatarShop.gs 裡的 CG_V281400 是同一份 */
window.CG = (function () {
'use strict';
/* 卡牌館規則引擎 v28.14.00：怪獸對戰卡、決鬥卡、骰獸、機台。前台和後端用同一份。怪獸、卡名、文字、圖都是原創；只有玩法規則照實體遊戲。 */
const TY = { g: '草', f: '炎', w: '水', l: '雷', p: '超', h: '鬥', d: '惡', m: '鋼', c: '無', v: '空' }, TK = 'gfwlphdm'.split('');
/* 弱點、抵抗力（怪獸卡和骰獸用）；CHART 是機台用的屬性相剋：[效果好的, 效果差的] */
const WEAK = { g: 'f', f: 'w', w: 'l', l: 'h', p: 'd', h: 'p', d: 'g', m: 'f' }, RES = { p: 'h', m: 'g' };
const CHART = { g: ['w', 'gfm'], f: ['gm', 'fw'], w: ['f', 'wg'], l: ['w', 'lg'], p: ['h', 'pm'], h: ['dm', 'p'], d: ['p', 'dh'], m: ['p', 'mfwl'] };
/* 16 條進化線：[屬性, [三階段 名字, 體型, 顏色, 配色, 角, 花紋, 眼睛, 嘴巴]] */
const LINE = [
  ['g', ['芽芽凍', 0, 98, 140, 4, 0, 0, 2], ['芽角獸', 14, 104, 60, 1, 0, 0, 0], ['森冠巨樹', 13, 112, 40, 1, 0, 3, 4]],
  ['g', ['葉背蝸', 12, 90, 130, 0, 0, 0, 2], ['花舞咬咬', 4, 320, 100, 0, 0, 0, 1], ['花叉小魔', 20, 120, 330, 0, 0, 0, 1]],
  ['f', ['小燭火', 22, 22, 8, 0, 0, 0, 1], ['焰尾仔', 20, 12, 44, 1, 0, 3, 0], ['炎角龍', 9, 6, 40, 1, 2, 3, 0]],
  ['f', ['炭刺球', 6, 16, 50, 0, 0, 2, 1], ['熔鉗蟹', 7, 4, 36, 0, 0, 3, 1], ['火山巨像', 3, 12, 30, 5, 1, 3, 4]],
  ['w', ['泡泡魚', 17, 200, 60, 0, 1, 0, 1], ['潮汐蛇', 15, 208, 180, 0, 2, 3, 1], ['深海龍', 9, 212, 170, 2, 1, 3, 0]],
  ['w', ['水晶水母', 11, 190, 220, 0, 1, 0, 2], ['冰羽鳥', 16, 198, 210, 0, 0, 0, 3], ['極地王', 21, 206, 190, 0, 0, 3, 1]],
  ['l', ['電絨球', 6, 50, 30, 3, 1, 0, 1], ['雷翼蝠', 1, 48, 220, 0, 0, 3, 1], ['雷鳴鳥', 16, 46, 260, 0, 0, 3, 3]],
  ['l', ['燈泡眼', 8, 54, 200, 1, 0, 0, 0], ['磁輪兵', 10, 48, 215, 0, 0, 3, 4], ['雷核巨像', 3, 52, 190, 0, 1, 3, 4]],
  ['p', ['夢泡魂', 5, 286, 320, 0, 0, 0, 2], ['占星眼', 8, 276, 48, 1, 0, 0, 0], ['星夢小魔', 20, 282, 200, 0, 0, 0, 1]],
  ['p', ['布偶精', 19, 310, 260, 0, 0, 0, 2], ['月影靈', 5, 262, 48, 0, 0, 0, 3], ['幻月龍', 9, 290, 48, 2, 1, 0, 1]],
  ['h', ['泥拳仔', 0, 28, 40, 0, 1, 3, 4], ['岩甲豬', 14, 26, 210, 0, 0, 3, 0], ['山嶽武神', 3, 24, 44, 1, 3, 3, 4]],
  ['h', ['拳拳菇', 2, 18, 36, 0, 0, 3, 4], ['木樁師父', 13, 28, 20, 0, 0, 3, 4], ['武道魚王', 17, 32, 356, 1, 1, 3, 0]],
  ['d', ['夜牙蝠', 1, 262, 350, 0, 1, 3, 1], ['毒霧蛇', 15, 272, 95, 0, 2, 3, 1], ['冥夜龍', 9, 256, 340, 2, 2, 3, 0]],
  ['d', ['縫線偶', 19, 250, 0, 0, 0, 4, 4], ['鬼火燭', 22, 266, 150, 0, 0, 3, 1], ['深淵魔眼', 8, 258, 0, 2, 0, 3, 0]],
  ['m', ['鐵殼蝸', 12, 214, 45, 0, 1, 0, 2], ['鋼鉗蟹', 7, 212, 200, 0, 0, 3, 1], ['鋼鐵守衛', 10, 216, 45, 0, 0, 3, 4]],
  ['m', ['齒輪球', 6, 210, 30, 1, 0, 0, 2], ['鉚釘兵', 10, 206, 20, 0, 0, 2, 4], ['機神巨像', 3, 214, 200, 0, 3, 3, 4]]
];
/* 招式名：每個屬性六個，弱到強 */
const MOVE = { g: ['葉片拍', '藤蔓鞭', '孢子粉', '根吸', '花瓣旋風', '森林怒吼'], f: ['火花', '炙熱爪', '燃燒之環', '爆炎衝', '火柱', '炎獄吐息'], w: ['水滴彈', '浪花掌', '冰霧', '水之環', '漩渦', '深海重壓'], l: ['靜電', '電光掃', '麻麻針', '充電', '落雷', '雷霆萬鈞'], p: ['念力推', '夢之波', '迷惑燈', '星光祝福', '月相衝擊', '群星墜落'], h: ['輕拳', '迴旋踢', '重踏', '運氣', '碎岩拳', '開山一擊'], d: ['暗爪', '偷襲', '毒霧', '吸影', '黑夜咬殺', '深淵凝視'], m: ['鐵撞', '齒輪切', '磁力鎖', '加固', '鋼鐵衝鋒', '機神重砲'] };
/* 招式效果文字 */
const FX = { burn: '對手燒傷。', poison: '對手中毒。', sleep: '對手睡著。', coinpara: '擲硬幣，正面就讓對手麻痺。', conf: '對手混亂。', heal: '自己回復 30 點。', draw: '抽 1 張牌。', self: '自己也受到 30 點傷害。', coin: '擲硬幣，正面多 30 點傷害。', coins: '擲 2 次硬幣，每個正面多 40 點傷害。', disc: '丟掉自己身上 1 個能量。', disc2: '丟掉自己身上 2 個能量。', all: '對手的備戰怪獸也各受到 10 點傷害。', perE: '自己身上每有 1 個能量，多 20 點傷害。', drop: '丟掉對手戰鬥怪獸身上 1 個能量。', wait: '下個回合這隻怪獸不能用招式。' };
const TFX = { g: ['poison', 'heal', 'all'], f: ['burn', 'disc', 'disc2'], w: ['sleep', 'drop', 'perE'], l: ['coinpara', 'coin', 'disc2'], p: ['conf', 'draw', 'all'], h: ['coin', 'self', 'self'], d: ['poison', 'drop', 'coins'], m: ['heal', 'coin', 'wait'] };
const ABN = { draw: ['夜讀', '每回合一次，可以抽 1 張牌。'], heal: ['守護之光', '每回合一次，可以讓自己的戰鬥怪獸回復 20 點。'], charge: ['引力', '每回合一次，可以從棄牌區拿 1 張基本能量附在自己的備戰怪獸身上。'] };
const K = {}, KO = [];   // 怪獸對戰卡
const addK = function (id, o) { o.id = id; K[id] = o; KO.push(id); };
LINE.forEach(function (L, i) {
  const t = L[0], M = MOVE[t], F = TFX[t], v = i % 2;
  [1, 2, 3].forEach(function (s) {
    const id = 'k' + ('0' + (i * 3 + s)).slice(-2), o = { k: 'm', n: L[s][0], art: L[s].slice(1), t: t, s: s - 1, r: s - 1, w: WEAK[t], rs: RES[t] || '', from: s > 1 ? L[s - 1][0] : '', pz: 1 };
    if (s === 1) { o.hp = v ? 70 : 60; o.rt = 1; o.a = v ? [[M[0], t, 10, ''], [M[1], t + 'c', 30, '']] : [[M[0], t, 20, ''], [M[2], t + 'c', 20, F[0]]]; }
    if (s === 2) { o.hp = v ? 100 : 90; o.rt = v ? 2 : 1; o.a = v ? [[M[1], t + 'c', 40, ''], [M[4], t + 'cc', 70, F[1]]] : [[M[2], t, 30, F[0]], [M[4], t + 'cc', 80, '']]; }
    if (s === 3) { o.hp = v ? 160 : 140; o.rt = v ? 3 : 2; o.a = v ? [[M[3], t + 'c', 60, F[0]], [M[5], t + t + 'cc', 180, F[2]]] : [[M[4], t + 'cc', 110, F[1]], [M[5], t + t + 'c', 150, F[2]]]; if (!v) o.ab = { g: 'heal', f: 'charge', w: 'draw', l: 'charge', p: 'draw', h: 'heal', d: 'draw', m: 'heal' }[t]; }
    addK(id, o);
  });
});
/* 霸主：基礎怪獸，被打倒時對手拿 2 張獎賞卡 */
[0, 2, 4, 6, 9, 10, 12, 15].forEach(function (li, i) { const L = LINE[li], t = L[0], M = MOVE[t]; addK('k' + (51 + i), { k: 'm', n: '霸主・' + L[3][0], art: L[3].slice(1), boss: 1, t: t, s: 0, r: 3, w: WEAK[t], rs: RES[t] || '', from: '', pz: 2, hp: [210, 200, 210, 190, 190, 220, 200, 220][i], rt: [3, 2, 3, 1, 2, 3, 2, 3][i], a: [[M[3], t + 'c', 50, TFX[t][0]], [M[5], t + t + 'c', 160, { g: '', f: 'disc', w: '', l: 'disc', p: '', h: 'self', d: '', m: 'wait' }[t]]] }); });
[['i1', 'item', '搜尋網', '從牌庫選 1 張基礎怪獸，放到自己的備戰區。', 0], ['i2', 'item', '大搜尋網', '丟掉 2 張手牌，從牌庫選 1 張怪獸加入手牌。', 1], ['i3', 'item', '傷藥', '選自己 1 隻怪獸，回復 30 點。', 0], ['i4', 'item', '替換繩', '戰鬥怪獸和自己 1 隻備戰怪獸交換。', 0], ['i5', 'item', '能量回收', '從棄牌區選最多 2 張基本能量加入手牌。', 0], ['i6', 'item', '能量搜尋', '從牌庫選 1 張基本能量加入手牌。', 0], ['i7', 'item', '進化糖', '選自己 1 隻基礎怪獸，跳過 1 階，直接用手牌的 2 階進化。剛放下的怪獸和自己的第一個回合不能用。', 1], ['i8', 'item', '復活燈', '從棄牌區選 1 張怪獸加入手牌。', 1], ['i9', 'item', '抓鉤', '擲硬幣，正面就選對手 1 隻備戰怪獸換到戰鬥場。', 1],
['s1', 'sup', '燈爺爺的研究', '丟掉所有手牌，抽 7 張。', 1], ['s2', 'sup', '阿禾的收成', '抽牌，直到手牌有 6 張。', 0], ['s3', 'sup', '石叔的命令', '選對手 1 隻備戰怪獸，換到戰鬥場。', 2], ['s4', 'sup', '銀老闆的算盤', '雙方把手牌洗回牌庫，各抽跟自己剩下的獎賞卡一樣多的牌。', 1], ['s5', 'sup', '紅姐的加油', '這個回合，自己的招式多 30 點傷害。', 1], ['s6', 'sup', '黑傘小姐的指路', '從牌庫選 1 張進化怪獸和 1 張基本能量加入手牌。', 1],
['t1', 'sta', '頑夜村廣場', '雙方怪獸的撤退所需能量少 1 個。', 0], ['t2', 'sta', '鬥技場', '雙方戰鬥怪獸的招式多 10 點傷害。', 1], ['t3', 'sta', '村外溫泉', '每次回合結束時，雙方戰鬥怪獸回復 10 點。', 1],
['o1', 'tool', '力量腰帶', '裝上的怪獸，招式多 10 點傷害。', 0], ['o2', 'tool', '厚護甲', '裝上的怪獸，受到的招式傷害少 20 點。', 1], ['o3', 'tool', '輕氣球', '裝上的怪獸，撤退所需能量少 2 個。', 0], ['o4', 'tool', '便當', '每次回合結束時，裝上的怪獸回復 10 點。', 1]].forEach(function (x) { addK(x[0], { k: x[1], n: x[2], x: x[3], r: x[4] }); });
TK.forEach(function (t) { K['e' + t] = { id: 'e' + t, k: 'en', n: '基本' + TY[t] + '能量', t: t, r: -1 }; });

/* ---- 決鬥卡：[名字, 等級, 屬性, 種族, 攻, 守, 效果, 美術（第幾條線, 第幾階, 換色）, 稀有度] ---- */
const Y = {}, YO = [], addY = function (id, o) { o.id = id; Y[id] = o; YO.push(id); };
const YE = { '': '', es_draw: '召喚成功時：抽 1 張牌。', es_st: '召喚成功時：可以選場上 1 張魔法、陷阱破壞。', es_srch: '召喚成功時：從牌組選 1 隻 4 星以下的怪獸加入手牌。', es_burn: '召喚成功時：給對手 500 點傷害。', es_sp: '召喚成功時：可以從手牌特殊召喚 1 隻 4 星以下的怪獸。', ef_des: '反轉：選場上 1 隻怪獸破壞。', ef_draw: '反轉：抽 2 張牌，然後丟 1 張手牌。', ei_pos: '1 回合 1 次：選對手 1 隻表側怪獸，改變表示形式。', ei_burn: '1 回合 1 次：丟 1 張手牌，給對手 800 點傷害。', ei_des: '1 回合 1 次：丟 1 張手牌，選場上 1 張卡破壞。', pierce: '攻擊守備表示怪獸，攻擊力超過守備力的部分也算傷害。', twice: '每次戰鬥階段可以攻擊 2 次。', direct: '可以直接攻擊對手。', undes: '1 回合 1 次，不會被戰鬥破壞。', eb_sp: '被戰鬥破壞送去墓地時：從牌組特殊召喚 1 隻攻擊力 1500 以下的怪獸。', eb_lp: '被戰鬥破壞送去墓地時：回復 1000 點生命值。', boost: '自己場上其他怪獸的攻擊力上升 300。', tuner: '調整怪獸。', im_all: '特殊召喚成功時：破壞對手場上所有怪獸。', im_st: '特殊召喚成功時：破壞對手場上所有魔法、陷阱。', im_draw: '特殊召喚成功時：抽 2 張牌。', xz_des: '1 回合 1 次：拿掉 1 個素材，選對手場上 1 張卡破壞。', xz_atk: '1 回合 1 次：拿掉 1 個素材，這個回合攻擊力上升 1000。', xz_burn: '1 回合 1 次：拿掉 1 個素材，給對手 1000 點傷害。' };
[['夜巡野豬', 4, '闇', '獸', 1800, 1000, '', 10, 2, 220, 0], ['燈籠戰士', 4, '光', '戰士', 1900, 400, '', 14, 3, 45, 0], ['硬殼守門', 4, '地', '岩石', 800, 2100, '', 14, 1, 30, 0], ['浪尖劍客', 4, '水', '戰士', 1700, 1300, '', 7, 2, 200, 0], ['火種小鬼', 3, '炎', '惡魔', 1300, 800, 'es_burn', 2, 2, 0, 0], ['書頁精靈', 3, '光', '魔法師', 1200, 1100, 'es_draw', 8, 3, 50, 1], ['拆招風鳥', 4, '風', '鳥獸', 1500, 1000, 'es_st', 5, 2, 150, 1], ['引路燈魚', 3, '水', '魚', 900, 1400, 'es_srch', 4, 1, 60, 1], ['雙爪夜蝠', 4, '闇', '獸', 1600, 800, 'twice', 12, 1, 330, 2], ['穿山鑽頭', 4, '地', '機械', 1700, 600, 'pierce', 15, 1, 20, 1], ['隱身布偶', 2, '闇', '惡魔', 700, 600, 'direct', 13, 1, 180, 1], ['陷阱蝸牛', 2, '闇', '魔法師', 600, 600, 'ef_des', 1, 1, 300, 1], ['貪吃刺球', 1, '地', '獸', 300, 900, 'ef_draw', 3, 1, 90, 1], ['復仇飛蝠', 4, '炎', '獸', 1400, 1200, 'eb_sp', 6, 2, 10, 1], ['溫柔史萊姆', 3, '水', '水', 500, 2000, 'eb_lp', 0, 1, 190, 0], ['號角樹長', 4, '地', '植物', 1500, 1200, 'boost', 11, 2, 350, 1], ['整人布偶', 3, '風', '魔法師', 1000, 1500, 'ei_pos', 9, 1, 30, 0], ['砲仗菇', 4, '炎', '植物', 1400, 1000, 'ei_burn', 11, 1, 5, 1], ['帶頭小弟', 4, '地', '戰士', 1400, 900, 'es_sp', 10, 1, 210, 2], ['音叉精', 2, '光', '機械', 800, 700, 'tuner', 7, 1, 280, 1], ['節拍魚', 3, '水', '水', 1100, 900, 'tuner', 4, 1, 110, 1], ['共鳴蝠', 1, '闇', '惡魔', 500, 300, 'tuner', 12, 1, 200, 1], ['重甲犀', 5, '地', '獸', 2300, 1500, '', 0, 2, 26, 1], ['月下騎士', 6, '光', '戰士', 2400, 1800, 'undes', 14, 3, 220, 2], ['烈焰角獸', 6, '炎', '獸', 2500, 1200, 'pierce', 2, 3, 24, 2], ['夜霧魔龍', 7, '闇', '龍', 2800, 2100, 'ei_des', 12, 3, 280, 3], ['白銀古龍', 8, '光', '龍', 3000, 2500, '', 9, 3, 210, 3], ['山海巨神', 8, '地', '岩石', 2900, 2900, 'pierce', 3, 3, 130, 3]].forEach(function (x, i) { addY('y' + ('0' + (i + 1)).slice(-2), { k: 'm', n: x[0], lv: x[1], at: x[2], ra: x[3], a: x[4], d: x[5], e: x[6], x: YE[x[6]], art: LINE[x[7]][x[8]].slice(1), hue: x[9], r: x[10], tu: x[6] === 'tuner' }); });
[['x1', '雙刃月騎士', 'fus', 7, '光', '戰士', 2700, 2000, 'twice', 14, 3, 280, 2, ['y01', 'y02']], ['x2', '炎浪合成獸', 'fus', 6, '炎', '獸', 2400, 1800, 'im_st', 2, 3, 200, 2, ['y04', 'y05']], ['x3', '終夜銀翼龍', 'fus', 9, '光', '龍', 3500, 2800, 'im_all', 9, 3, 240, 3, ['y26', 'y27']], ['x4', '巨像要塞', 'fus', 8, '地', '機械', 2900, 3000, 'pierce', 15, 3, 30, 3, ['y03', 'y10']],
['x5', '和弦鉗將', 'syn', 6, '光', '戰士', 2400, 1700, 'im_draw', 14, 2, 50, 2], ['x6', '重低音龍', 'syn', 7, '闇', '龍', 2600, 2000, 'im_st', 12, 3, 330, 2], ['x7', '交響天靈', 'syn', 8, '光', '天使', 2800, 2300, 'im_all', 9, 2, 48, 3], ['x8', '節奏旅人', 'syn', 5, '風', '魔法師', 2200, 1500, 'direct', 8, 3, 140, 2],
['x9', '四星守望者', 'xyz', 4, '闇', '戰士', 2100, 1600, 'xz_des', 13, 3, 300, 2], ['xa', '四星爆裂巨像', 'xyz', 4, '炎', '岩石', 2300, 1200, 'xz_atk', 3, 3, 10, 2], ['xb', '三星流光', 'xyz', 3, '水', '海龍', 2000, 1800, 'xz_burn', 4, 3, 190, 2], ['xc', '八星天穹鳥', 'xyz', 8, '風', '鳥獸', 3200, 2600, 'xz_des', 6, 3, 160, 3]].forEach(function (x) { addY(x[0], { k: 'm', ex: x[2], n: x[1], lv: x[3], at: x[4], ra: x[5], a: x[6], d: x[7], e: x[8], x: (x[2] === 'fus' ? '「' + Y[x[13][0]].n + '」＋「' + Y[x[13][1]].n + '」。' : x[2] === 'syn' ? '調整＋調整以外的怪獸 1 隻以上，等級合計 ' + x[3] + '。' : x[3] + ' 星怪獸 2 隻。') + YE[x[8]], art: LINE[x[9]][x[10]].slice(1), hue: x[11], r: x[12], mt: x[13] }); });
[['m1', 'nor', '深夜補貨', '抽 2 張牌，然後丟 1 張手牌。', 1], ['m2', 'nor', '大停電', '破壞場上所有怪獸。', 3], ['m3', 'nor', '掃把風', '破壞對手場上所有魔法、陷阱。', 2], ['m4', 'nor', '點名', '選對手 1 隻表側怪獸破壞。自己要丟 1 張手牌。', 1], ['m5', 'nor', '再來一次', '從任何一方的墓地選 1 隻怪獸，特殊召喚到自己場上。', 3], ['m6', 'nor', '找朋友', '從牌組選 1 隻 4 星以下的怪獸加入手牌。', 1], ['m7', 'nor', '合體之門', '用手牌、場上的怪獸當素材，融合召喚 1 隻融合怪獸。', 1], ['m8', 'nor', '借我一下', '選對手 1 隻表側怪獸，到回合結束為止由自己控制。', 2], ['m9', 'nor', '宵夜', '回復 1000 點生命值。', 0], ['ma', 'nor', '丟火把', '給對手 800 點傷害。', 0], ['mb', 'qui', '小旋風', '選場上 1 張魔法、陷阱破壞。', 1], ['mc', 'qui', '衝刺', '選自己 1 隻表側怪獸，這個回合攻擊力上升 700。', 0], ['md', 'qui', '月光遮眼', '選場上 1 隻表側怪獸，變成裡側守備表示。', 2], ['me', 'equ', '夜光劍', '裝備怪獸攻擊力上升 700。', 0], ['mf', 'equ', '團結旗', '裝備怪獸的攻擊力，自己場上每有 1 隻表側怪獸上升 500。', 1], ['mg', 'con', '練功場', '自己場上怪獸攻擊力上升 300。', 1], ['mh', 'fie', '不夜城', '場上闇、光屬性怪獸攻擊力、守備力上升 400。', 1], ['mi', 'fie', '大草原', '場上地、風屬性怪獸攻擊力、守備力上升 400。', 1]].forEach(function (x) { addY(x[0], { k: 's', sub: x[1], n: x[2], x: x[3], r: x[4] }); });
[['p1', 'nor', '反射鏡屋', '對手怪獸宣告攻擊時：破壞對手所有攻擊表示怪獸。', 3, 'atk'], ['p2', 'nor', '踩空', '對手召喚攻擊力 1000 以上的怪獸時：破壞那隻怪獸。', 1, 'sum'], ['p3', 'nor', '急煞', '對手怪獸宣告攻擊時：那次攻擊無效，結束戰鬥階段。', 0, 'atk'], ['p4', 'nor', '拆除令', '丟 1 張手牌，選場上 1 張卡破壞。', 2, 'any'], ['p5', 'nor', '夜半鐘聲', '召回自己墓地 1 隻怪獸，攻擊表示特殊召喚。', 2, 'any'], ['p6', 'nor', '圓環束縛', '對手怪獸宣告攻擊時：破壞攻擊怪獸，雙方受到那隻怪獸攻擊力一半的傷害。', 2, 'atk'], ['p7', 'nor', '回家吧', '選對手 1 隻怪獸，回到持有者的手牌。', 1, 'any'], ['p8', 'nor', '宵夜外送', '回復 1500 點生命值。', 0, 'any'], ['p9', 'nor', '強風警報', '選自己 1 隻表側怪獸，這個回合攻擊力上升 500，不會被戰鬥破壞。', 0, 'any'], ['pa', 'con', '減速帶', '4 星以上的怪獸不能攻擊宣告。自己每次準備階段要付 700 點生命值，付不出來就破壞。', 2, 'any'], ['pb', 'con', '夜霧瀰漫', '對手場上怪獸攻擊力下降 300。', 1, 'any'], ['pc', 'cou', '退件章', '對手發動魔法、陷阱時：丟 1 張手牌，讓發動無效並破壞。', 2, 'act'], ['pd', 'cou', '不准動', '對手怪獸發動效果時：讓發動無效，破壞那隻怪獸。', 2, 'eff'], ['pe', 'cou', '最後通牒', '對手召喚怪獸，或發動魔法、陷阱時：付一半生命值，無效並破壞。', 3, 'actsum']].forEach(function (x) { addY(x[0], { k: 't', sub: x[1], n: x[2], x: x[3], r: x[4], on: x[5] }); });

/* ---- 骰獸：每條進化線 1 隻，各有 7 張招式。招式：[名字, 屬性, 需要的能量, 傷害, 成功效果, 哪些方向（上倒前後左右）, 方向效果] ---- */
const ORI = ['站立', '倒立', '正面朝上', '背面朝上', '左躺', '右躺'], ORW = [.2, .1, .22, .22, .13, .13];
const ZX = { dmg: function (n) { return '再多 ' + n + ' 點傷害。'; }, heal: function (n) { return '自己回復 ' + n + ' 點。'; }, guard: function (n) { return '下次對手的攻擊，傷害少 ' + n + ' 點。'; }, less: function (n) { return '下次對手少擲 ' + n + ' 顆能量骰。'; }, more: function (n) { return '下次自己多擲 ' + n + ' 顆能量骰。'; }, self: function (n) { return '自己也受到 ' + n + ' 點傷害。'; }, lock: function () { return '下次對手不能用剛剛那一招以外的 1 招（隨機封住）。'; }, evo: function () { return '擲進化骰，出現「進化」就進化：HP 上限和目前 HP 都加 30，之後多擲 1 顆能量骰。'; } };
const zx = function (l) { return (l || []).map(function (e) { return ZX[e[0]](e[1]); }).join(''); };
const Z = {}, ZO = [];
LINE.forEach(function (L, i) {
  const t = L[0], M = MOVE[t], v = i % 2, o2 = { g: 'w', f: 'h', w: 'p', l: 'm', p: 'd', h: 'f', d: 'p', m: 'l' }[t], id = 'z' + ('0' + (i + 1)).slice(-2);
  Z[id] = { id: id, n: L[1][0], ns: [L[1][0], L[2][0], L[3][0]], arts: [L[1].slice(1), L[2].slice(1), L[3].slice(1)], t: t, hp: 120, w: WEAK[t], r: v ? 2 : 1, a: [
    [M[0], t, t, 10, [], [0, 4, 5], [['dmg', 20]]],
    [M[1], t, t + t, 20, [], v ? [0, 1] : [2, 3], [['dmg', 30]]],
    [M[2], t, t + 'c', 10, [], [0, 2, 3], [v ? ['guard', 30] : ['less', 1]]],
    [M[3], t, t + o2, 0, [['heal', 20]], [2, 3], [['heal', 30]]],
    [M[4], t, t + t + 'c', 30, [], v ? [1, 4, 5] : [0, 1], [['dmg', v ? 40 : 50]]],
    [M[5], t, t + t + t + t, 40, v ? [['self', 20]] : [], v ? [0, 2, 3] : [0, 2], [['dmg', v ? 60 : 70]]],
    ['進化時刻', 'c', '', 0, [['evo', 0]], [], []]] }; ZO.push(id);
});
/* 能量骰：每顆 6 面，[固定面 1, 固定面 2, 單, 單, 雙, 雙] */
const ZF1 = 'gfwlm', ZF2 = 'phdv';
function zDefault(t) { const a = ZF1.indexOf(t) >= 0, o = { g: 'w', f: 'h', w: 'p', l: 'm', p: 'd', h: 'f', d: 'p', m: 'l' }[t], f1 = a ? t : ZF1.indexOf(o) >= 0 ? o : 'm', f2 = a ? (ZF2.indexOf(o) >= 0 ? o : 'v') : t; return [[f1, f2, t, t, t + t, t + t], [f1, f2, t, t, t + t, t + o], [f1, f2, t, o, t + t, t + o]]; }
function zDiceOk(d, own) { return Array.isArray(d) && d.length === 3 && d.every(function (x) { return Array.isArray(x) && x.length === 6 && ZF1.indexOf(x[0]) >= 0 && String(x[0]).length === 1 && ZF2.indexOf(x[1]) >= 0 && String(x[1]).length === 1 && [2, 3].every(function (i) { return x[i].length === 1 && TK.concat('v').indexOf(x[i]) >= 0; }) && [4, 5].every(function (i) { return own.some(function (id) { const t = Z[id].t, o = zDefault(t)[2][5]; return x[i] === t + t || x[i] === o; }); }); }); }

/* ---- 機台牌：[級別 2~6]。數值照級別和體型算 ---- */
const M = {}, MO = [], MSP = { mega: ['覺醒', '攻擊、特攻、速度提高 25%，輪盤的大數字變更多，到戰鬥結束。'], zmove: ['大絕招', '這一擊變成 2 倍威力，不用轉輪盤。'], max: ['巨大化', '體力變 1.5 倍，攻擊提高 20%，到戰鬥結束。'] };
LINE.forEach(function (L, i) { [1, 2, 3].forEach(function (s) { mkM(L, i, s, s + 1); }); });
[0, 2, 4, 6, 8, 11, 12, 14].forEach(function (li, i) { mkM(LINE[li], li, 3, 5, ['mega', 'zmove', 'max'][i % 3], i); });
[9, 3, 13, 15].forEach(function (li, i) { mkM(LINE[li], li, 3, 6, ['max', 'mega', 'zmove', 'mega'][i], i); });
function mkM(L, i, s, g, sp, k) {
  const id = 'm' + g + ('0' + (g < 5 ? i + 1 : k + 1)).slice(-2), t = L[0], h = (i * 37 + s * 11) % 10, b = { 2: 62, 3: 84, 4: 108, 5: 134, 6: 156 }[g], x = function (d) { return Math.round(b * (.86 + ((h * d) % 7) * .05)); };
  M[id] = { id: id, n: (g === 6 ? '傳說・' : g === 5 ? '閃耀・' : '') + L[s][0], art: L[s].slice(1), hue: g === 6 ? 180 : g === 5 ? 40 : 0, t: t, g: g, hp: Math.round(x(3) * 1.5), a: x(1), sa: x(2), d: x(5), sd: x(4), v: x(6), ph: i % 2 === 0, mv: MOVE[t][Math.min(5, g)] || MOVE[t][5], sp: sp || '', r: g - 2 }; MO.push(id);
}
/* 攻擊輪盤 8 格：級別越高，大數字越多 */
const ROUL = { 2: [5, 10, 15, 20, 5, 10, 15, 30], 3: [10, 15, 20, 25, 10, 15, 20, 35], 4: [10, 20, 25, 30, 10, 20, 30, 40], 5: [15, 25, 30, 40, 15, 25, 35, 50], 6: [20, 30, 35, 45, 20, 30, 40, 50] };
const AREA = [['夜草原', 'gfl'], ['水晶湖', 'wpg'], ['廢棄礦坑', 'hmf'], ['雷雲高地', 'lmp'], ['月影森林', 'dpg'], ['火山口', 'fhd']];
const BALL = [['普通球', .35], ['藍球', .55], ['金球', .78], ['夜王球', 1]];
/* ---- 共用：亂數、事件 ---- */
const err = function (t) { throw new Error(t); };
function rnd(G) { G.r = (G.r + 0x6D2B79F5) >>> 0; let t = G.r; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function rint(G, n) { return Math.floor(rnd(G) * n); }
function shuf(G, l) { for (let i = l.length - 1; i > 0; i--) { const k = rint(G, i + 1), x = l[i]; l[i] = l[k]; l[k] = x; } return l; }
/* 事件：給畫面演動畫。prv 有值時，只有那一方看得到 c */
function ev(G, e) { e.q = ++G.q; G.ev.push(e); if (G.ev.length > 90) G.ev.splice(0, G.ev.length - 90); return e; }
function flip(G, s, why) { const h = rnd(G) < .5; ev(G, { t: 'flip', s: s, h: h, w: why }); return h; }
function end(G, w, why) { if (G.win < 0) { G.win = w; G.why = why; G.ask = null; ev(G, { t: 'end', w: w, y: why }); } }
function base(g, seed) { return { g: g, r: seed >>> 0, q: 0, ev: [], win: -1, why: '', ask: null, n: 0 }; }
const uniq = function (l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); };
const cnt = function (l, x) { return l.filter(function (y) { return y === x; }).length; };

/* ======================== 怪獸對戰卡 ========================
 * 60 張牌、6 張獎賞卡（半副 30 張、3 張獎賞卡）。先攻第一回合不能攻擊、不能用支援者；雙方第一回合不能進化。 */
const P = (function () {
  const mon = function (c, n) { return { c: [c], e: [], dm: 0, po: 0, bu: 0, st: '', tl: '', in: n, ev: 0, ab: 0, wt: 0 }; }, top = function (m) { return K[m.c[m.c.length - 1]]; };
  const at = function (p, w) { return w === 'a' ? p.a : p.b[w]; }, all = function (p) { return (p.a ? [['a', p.a]] : []).concat(p.b.map(function (m, i) { return [i, m]; })); };
  const E = function (id) { return K[id].t; }, isB = function (id) { return K[id].k === 'm' && !K[id].from; };
  function draw(G, s, n) { const p = G.pl[s], l = p.d.splice(0, n); p.h = p.h.concat(l); if (l.length) ev(G, { t: 'draw', s: s, n: l.length, c: l, prv: s }); return l.length; }
  function init(seed, decks, o) {
    const G = base('p', seed); G.half = !!(o && o.half); G.pz = G.half ? 3 : 6; G.sta = null; G.f = rint(G, 2); G.pl = decks.map(function (d) { return { h: [], d: d.slice(), x: [], z: [], a: null, b: [], fl: {}, rd: 0 }; });
    const mu = [0, 0]; [0, 1].forEach(function (s) { const p = G.pl[s]; for (let i = 0; i < 40; i++) { p.d = shuf(G, p.d.concat(p.h)); p.h = p.d.splice(0, 7); if (p.h.some(isB)) break; mu[s]++; ev(G, { t: 'mull', s: s, c: p.h.slice() }); } });
    [0, 1].forEach(function (s) { ev(G, { t: 'draw', s: s, n: 7, c: G.pl[s].h.slice(), prv: s }); const x = mu[1 - s] - mu[s]; if (x > 0) draw(G, s, Math.min(x, 6)); });
    G.t = G.f; G.ph = 'setup'; ev(G, { t: 'first', s: G.f }); return G;
  }
  const who = function (G) { return G.win >= 0 ? [] : G.ph === 'setup' ? [0, 1].filter(function (s) { return !G.pl[s].rd; }) : [G.ask ? G.ask.s : G.t]; };
  function pay(m, cost) {   // 能量夠不夠；回傳缺幾個
    const have = m.e.map(E); let miss = 0, c = 0; cost.split('').forEach(function (x) { if (x === 'c') { c++; return; } const i = have.indexOf(x); if (i < 0) miss++; else have.splice(i, 1); }); return miss + Math.max(0, c - have.length);
  }
  const rcost = function (G, m) { return Math.max(0, top(m).rt - (G.sta && G.sta.c === 't1' ? 1 : 0) - (m.tl === 'o3' ? 2 : 0)); };
  const evoOk = function (G, s, m, id) { return G.n > 2 && m.in < G.n && m.ev !== G.n && K[id].k === 'm' && K[id].from && K[id].from === top(m).n; };
  const candy = function (G, s, id) { const k = K[id]; if (!k || k.s !== 2 || G.n <= 2) return []; const mid = KO.map(function (x) { return K[x]; }).filter(function (x) { return x.n === k.from; })[0]; return all(G.pl[s]).filter(function (x) { return x[1].in < G.n && x[1].ev !== G.n && x[1].c.length === 1 && mid && top(x[1]).n === mid.from; }).map(function (x) { return x[0]; }); };
  /* 打出訓練家卡要先選什麼。回傳一串 [說明, 選項, 最少, 最多]；選項是 {z:區, i:位置} 或 {c:卡} */
  function need(G, s, a) {
    const p = G.pl[s], q = G.pl[1 - s], pk = a.p || [], n = pk.length; if (a.t !== 'tr') return null; const id = p.h[a.i], mine = function () { return all(p).map(function (x) { return { z: 'me', i: x[0] }; }); }, dk = function (f) { return uniq(p.d.filter(f)).sort().map(function (c) { return { c: c }; }); }, dis = function (f) { return uniq(p.x.filter(f)).sort().map(function (c) { return { c: c }; }); };
    const S = { i1: [['選 1 張基礎怪獸', dk(isB), 0, 1]], i2: [['丟掉 2 張手牌', p.h.map(function (c, i) { return { z: 'h', i: i }; }).filter(function (x) { return x.i !== a.i; }), 2, 2], ['選 1 張怪獸', dk(function (c) { return K[c].k === 'm'; }), 0, 1]], i3: [['選要回復的怪獸', mine().filter(function (x) { return at(p, x.i).dm; }), 1, 1]], i4: [['換上哪一隻', p.b.map(function (m, i) { return { z: 'me', i: i }; }), 1, 1]], i5: [['選最多 2 張能量', p.x.map(function (c, i) { return { z: 'x', i: i, c: c }; }).filter(function (x) { return K[x.c].k === 'en'; }), 1, 2]], i6: [['選 1 張能量', dk(function (c) { return K[c].k === 'en'; }), 0, 1]],
      i7: [['選手牌的 2 階怪獸', p.h.map(function (c, i) { return { z: 'h', i: i }; }).filter(function (x) { return candy(G, s, p.h[x.i]).length; }), 1, 1]].concat(n ? [['選要進化的怪獸', candy(G, s, p.h[(pk[0][0] || {}).i]).map(function (i) { return { z: 'me', i: i }; }), 1, 1]] : []), i8: [['選 1 張怪獸', dis(function (c) { return K[c].k === 'm'; }), 1, 1]], i9: [['選對手的備戰怪獸', q.b.map(function (m, i) { return { z: 'op', i: i }; }), 1, 1]], s3: [['選對手的備戰怪獸', q.b.map(function (m, i) { return { z: 'op', i: i }; }), 1, 1]], s6: [['選 1 張進化怪獸', dk(function (c) { return K[c].from; }), 0, 1], ['選 1 張能量', dk(function (c) { return K[c].k === 'en'; }), 0, 1]] }[id] || [];
    return n < S.length ? { txt: S[n][0], o: S[n][1], min: S[n][2], max: S[n][3] } : null;
  }
  function can(G, s, i) {   // 這張訓練家卡現在能不能用
    const p = G.pl[s], q = G.pl[1 - s], id = p.h[i], k = K[id].k;
    if (k === 'sup') { if (p.fl.sup || G.n === 1) return false; if (id === 's3') return q.b.length > 0; if (id === 's2') return p.h.length <= 6 && p.d.length > 0; return id === 's5' || p.d.length > 0; }
    if (k === 'sta') return !p.fl.sta && !(G.sta && G.sta.c === id); if (k !== 'item') return false;
    return { i1: p.b.length < 5 && p.d.length > 0, i2: p.h.length > 2 && p.d.length > 0, i3: all(p).some(function (x) { return x[1].dm; }), i4: p.b.length > 0, i5: p.x.some(function (c) { return K[c].k === 'en'; }), i6: p.d.length > 0, i7: p.h.some(function (c) { return candy(G, s, c).length; }), i8: p.x.some(function (c) { return K[c].k === 'm'; }), i9: q.b.length > 0 }[id];
  }
  function acts(G, s) {
    if (who(G).indexOf(s) < 0) return []; const p = G.pl[s], o = [];
    if (G.ph === 'setup') return [{ t: 'setup' }];
    if (G.ask) return p.b.map(function (m, i) { return { t: 'up', i: i }; });
    p.h.forEach(function (c, i) {
      const k = K[c]; if (k.k === 'm') { if (!k.from) { if (p.b.length < 5) o.push({ t: 'bench', i: i }); } else all(p).forEach(function (x) { if (evoOk(G, s, x[1], c)) o.push({ t: 'evo', i: i, to: x[0] }); }); }
      else if (k.k === 'en') { if (!p.fl.en) all(p).forEach(function (x) { o.push({ t: 'en', i: i, to: x[0] }); }); }
      else if (k.k === 'tool') all(p).forEach(function (x) { if (!x[1].tl) o.push({ t: 'tool', i: i, to: x[0] }); }); else if (can(G, s, i)) o.push({ t: 'tr', i: i });
    });
    all(p).forEach(function (x) { const a = top(x[1]).ab; if (a && x[1].ab !== G.n && (a === 'draw' ? p.d.length : a === 'heal' ? p.a.dm : p.b.length && p.x.some(function (c) { return K[c].k === 'en'; }))) o.push({ t: 'ab', i: x[0] }); });
    if (!p.fl.ret && p.b.length && p.a.st !== 'sl' && p.a.st !== 'pa' && p.a.e.length >= rcost(G, p.a)) p.b.forEach(function (m, i) { o.push({ t: 'ret', to: i }); });
    if (G.n > 1 && p.a.st !== 'sl' && p.a.st !== 'pa' && p.a.wt !== G.n) top(p.a).a.forEach(function (x, i) { if (!pay(p.a, x[1])) o.push({ t: 'atk', i: i }); });
    o.push({ t: 'end' }); return o;
  }
  const clean = function (m) { m.po = m.bu = 0; m.st = ''; };
  const sw = function (G, s, i) { const p = G.pl[s], x = p.a; clean(x); p.a = p.b[i]; p.b[i] = x; ev(G, { t: 'sw', s: s, i: i }); };
  const take = function (l, c) { const i = l.indexOf(c); if (i < 0) err('找不到這張卡。'); return l.splice(i, 1)[0]; };
  /* 傷害：招式＋自己的加成 → 弱點 2 倍 → 抵抗力 −30 → 對手的減傷 */
  function calc(G, s, d, extra) { const p = G.pl[s], q = G.pl[1 - s], A = top(p.a), D = top(q.a); d += extra || 0; if (d <= 0) return 0; d += (p.a.tl === 'o1' ? 10 : 0) + (G.sta && G.sta.c === 't2' ? 10 : 0) + (p.fl.plus || 0); if (D.w === A.t) d *= 2; if (D.rs === A.t) d -= 30; if (q.a.tl === 'o2') d -= 20; return Math.max(0, d); }
  function est(G, s, i) { const p = G.pl[s], x = top(p.a).a[i], f = x[3]; return calc(G, s, x[2], f === 'coin' ? 15 : f === 'coins' ? 40 : f === 'perE' ? p.a.e.length * 20 : 0); }
  function attack(G, s, i) {
    const p = G.pl[s], q = G.pl[1 - s], x = top(p.a).a[i], f = x[3]; G.cont = 'chk'; ev(G, { t: 'use', s: s, n: x[0], ty: top(p.a).t, c: top(p.a).id });
    if (p.a.st === 'cf' && !flip(G, s, '混亂')) { p.a.dm += 30; ev(G, { t: 'dmg', s: s, i: 'a', d: 30, w: 'cf' }); return; }
    let ex = 0; if (f === 'coin' && flip(G, s, x[0])) ex = 30; if (f === 'coins') for (let k = 0; k < 2; k++) if (flip(G, s, x[0])) ex += 40; if (f === 'perE') ex = p.a.e.length * 20;
    const para = f === 'coinpara' && flip(G, s, x[0]), d = calc(G, s, x[2], ex);
    if (d || x[2]) { q.a.dm += d; ev(G, { t: 'dmg', s: 1 - s, i: 'a', d: d, ty: top(p.a).t, we: top(q.a).w === top(p.a).t ? 1 : 0, re: top(q.a).rs === top(p.a).t ? 1 : 0 }); }
    const cd = function (k) { if (k === 'po' || k === 'bu') q.a[k] = 1; else { q.a.st = k; q.a.sn = G.n; } ev(G, { t: 'cond', s: 1 - s, k: k }); };
    if (f === 'burn') cd('bu'); if (f === 'poison') cd('po'); if (f === 'sleep') cd('sl'); if (f === 'conf') cd('cf'); if (para) cd('pa');
    if (f === 'heal' && p.a.dm) { p.a.dm = Math.max(0, p.a.dm - 30); ev(G, { t: 'heal', s: s, i: 'a', d: 30 }); } if (f === 'draw') draw(G, s, 1); if (f === 'self') { p.a.dm += 30; ev(G, { t: 'dmg', s: s, i: 'a', d: 30, w: 'self' }); }
    if (f === 'disc' || f === 'disc2') { const l = p.a.e.splice(0, f === 'disc' ? 1 : 2); p.x = p.x.concat(l); ev(G, { t: 'eoff', s: s, n: l.length }); } if (f === 'drop' && q.a.e.length) { q.x.push(q.a.e.pop()); ev(G, { t: 'eoff', s: 1 - s, n: 1 }); } if (f === 'all') q.b.forEach(function (m, k) { m.dm += 10; ev(G, { t: 'dmg', s: 1 - s, i: k, d: 10 }); }); if (f === 'wait') p.a.wt = G.n + 2;
  }
  function ko(G) {   // 把倒下的收走、拿獎賞卡
    const got = [0, 0], dead = [0, 0]; [0, 1].forEach(function (s) { const p = G.pl[s], q = G.pl[1 - s], out = function (m, i) { dead[s]++; ev(G, { t: 'ko', s: s, i: i, c: top(m).id }); p.x = p.x.concat(m.c, m.e, m.tl ? [m.tl] : []); got[1 - s] += top(m).pz; }; for (let i = p.b.length - 1; i >= 0; i--) if (p.b[i].dm >= top(p.b[i]).hp) { out(p.b[i], i); p.b.splice(i, 1); } if (p.a && p.a.dm >= top(p.a).hp) { out(p.a, 'a'); p.a = null; } });
    [0, 1].forEach(function (s) { const p = G.pl[s], l = p.z.splice(0, got[s]); if (l.length) { p.h = p.h.concat(l); ev(G, { t: 'prize', s: s, n: l.length, c: l, prv: s }); } });
    const w = [0, 1].map(function (s) { return (!G.pl[s].z.length ? 1 : 0) + (!G.pl[1 - s].a && !G.pl[1 - s].b.length ? 1 : 0); }); if (w[0] || w[1]) end(G, w[0] === w[1] ? 2 : w[0] > w[1] ? 0 : 1, w[0] === w[1] ? '同時達成勝利條件，平手' : !G.pl[w[0] > w[1] ? 0 : 1].z.length ? '拿完獎賞卡' : '對手場上沒有怪獸');
  }
  function flow(G) {
    for (let k = 0; k < 9 && G.win < 0; k++) {
      ko(G); if (G.win >= 0) return; const l = [1 - G.t, G.t].filter(function (s) { return !G.pl[s].a; })[0]; if (l !== undefined) { G.ask = { s: l, k: 'up' }; return; } G.ask = null;
      if (!G.cont) return; if (G.cont === 'chk') { G.cont = 'next'; check(G); continue; } G.cont = ''; next(G); return;
    }
  }
  function check(G) {   // 寶物檢查：中毒 → 燒傷 → 睡著 → 麻痺
    const hurt = function (s, d, w) { G.pl[s].a.dm += d; ev(G, { t: 'dmg', s: s, i: 'a', d: d, w: w }); };
    [G.t, 1 - G.t].forEach(function (s) { const m = G.pl[s].a; if (!m) return; if (m.po) hurt(s, 10, 'po'); if (m.bu) { hurt(s, 20, 'bu'); if (flip(G, s, '燒傷')) { m.bu = 0; ev(G, { t: 'cure', s: s, k: 'bu' }); } } if (m.st === 'sl' && flip(G, s, '睡著')) { m.st = ''; ev(G, { t: 'cure', s: s, k: 'sl' }); } if (m.st === 'pa' && s === G.t && m.sn < G.n) { m.st = ''; ev(G, { t: 'cure', s: s, k: 'pa' }); }
      if (m.dm < top(m).hp && m.dm) { const h = (G.sta && G.sta.c === 't3' ? 10 : 0) + (m.tl === 'o4' ? 10 : 0); if (h) { m.dm = Math.max(0, m.dm - h); ev(G, { t: 'heal', s: s, i: 'a', d: h }); } } });
    [0, 1].forEach(function (s) { G.pl[s].b.forEach(function (m, i) { if (m.tl === 'o4' && m.dm) { m.dm = Math.max(0, m.dm - 10); ev(G, { t: 'heal', s: s, i: i, d: 10 }); } }); });
  }
  function next(G) { G.t = 1 - G.t; turn(G); }
  function turn(G) { G.n++; const p = G.pl[G.t]; p.fl = {}; ev(G, { t: 'turn', s: G.t, n: G.n }); if (!p.d.length) return end(G, 1 - G.t, '牌庫沒有牌可以抽'); if (G.n > 200) return end(G, 2, '回合數到上限'); draw(G, G.t, 1); }
  function act(G, s, a) {
    const p = G.pl[s], q = G.pl[1 - s], c = p.h[a.i];
    if (a.t === 'setup') {
      if (G.ph !== 'setup' || p.rd) err('已經準備好了。'); if (!isB(p.h[a.a] || 'i1')) err('戰鬥場要放基礎怪獸。'); const b = uniq(a.b || []).filter(function (i) { return i !== a.a && isB(p.h[i] || 'i1'); }).slice(0, 5); p.a = mon(p.h[a.a], 0); p.b = b.map(function (i) { return mon(p.h[i], 0); }); p.h = p.h.filter(function (x, i) { return i !== a.a && b.indexOf(i) < 0; }); p.z = p.d.splice(0, G.pz); p.rd = 1; ev(G, { t: 'ready', s: s });
      if (G.pl[0].rd && G.pl[1].rd) { G.ph = 'main'; ev(G, { t: 'open' }); turn(G); } return G;
    }
    if (!legal(acts(G, s), a)) err('現在不能這樣做。');
    if (a.t === 'up') { p.a = p.b.splice(a.i, 1)[0]; G.ask = null; ev(G, { t: 'up', s: s, c: top(p.a).id }); flow(G); return G; }
    if (a.t === 'bench') { p.b.push(mon(c, G.n)); p.h.splice(a.i, 1); ev(G, { t: 'bench', s: s, c: c }); }
    if (a.t === 'evo') { const m = at(p, a.to); m.c.push(c); m.ev = G.n; clean(m); p.h.splice(a.i, 1); ev(G, { t: 'evo', s: s, i: a.to, c: c }); }
    if (a.t === 'en') { at(p, a.to).e.push(c); p.fl.en = 1; p.h.splice(a.i, 1); ev(G, { t: 'en', s: s, i: a.to, c: c }); }
    if (a.t === 'tool') { at(p, a.to).tl = c; p.h.splice(a.i, 1); ev(G, { t: 'tool', s: s, i: a.to, c: c }); }
    if (a.t === 'ab') { const m = at(p, a.i), k = top(m).ab; m.ab = G.n; ev(G, { t: 'ab', s: s, i: a.i, n: ABN[k][0] }); if (k === 'draw') draw(G, s, 1); if (k === 'heal') { p.a.dm = Math.max(0, p.a.dm - 20); ev(G, { t: 'heal', s: s, i: 'a', d: 20 }); } if (k === 'charge') { const e = p.x.filter(function (x) { return K[x].k === 'en'; }), w = p.b.map(function (m2, i) { return [i, Math.max.apply(null, top(m2).a.map(function (y) { return pay(m2, y[1]); }))]; }).sort(function (x, y) { return y[1] - x[1]; })[0][0], f = e.filter(function (x) { return K[x].t === top(p.b[w]).t; })[0] || e[0]; take(p.x, f); p.b[w].e.push(f); ev(G, { t: 'en', s: s, i: w, c: f }); } }
    if (a.t === 'ret') { const n = rcost(G, p.a), t = top(p.a).t, l = p.a.e.slice().sort(function (x, y) { return (E(x) === t ? 1 : 0) - (E(y) === t ? 1 : 0); }).slice(0, n); l.forEach(function (x) { take(p.a.e, x); p.x.push(x); }); p.fl.ret = 1; sw(G, s, a.to); }
    if (a.t === 'tr') {
      const pk = []; for (let k = 0; k < 4; k++) { const w = need(G, s, { t: 'tr', i: a.i, p: pk }); if (!w) break; pk.push(picks(w, (a.p || [])[k])); }
      const cs = pk.map(function (l) { return l.map(function (x) { return x.c || (x.z === 'h' ? p.h[x.i] : ''); }); }), kd = K[c].k; p.h.splice(a.i, 1); ev(G, { t: 'play', s: s, c: c }); if (kd !== 'sta') p.x.push(c); if (kd === 'sup') p.fl.sup = 1;
      const S1 = function (l) { if (l.length) ev(G, { t: 'find', s: s, n: l.length, c: l, prv: kd === 'item' && c !== 'i2' ? undefined : s }); }, mix = function () { shuf(G, p.d); };
      if (c === 'i1' && cs[0][0]) { p.b.push(mon(take(p.d, cs[0][0]), G.n)); mix(); ev(G, { t: 'bench', s: s, c: cs[0][0] }); }
      if (c === 'i2') { cs[0].forEach(function (x) { p.x.push(take(p.h, x)); }); if (cs[1][0]) p.h.push(take(p.d, cs[1][0])); mix(); ev(G, { t: 'find', s: s, n: cs[1].length, c: cs[1] }); }
      if (c === 'i3') { const m = at(p, pk[0][0].i); m.dm = Math.max(0, m.dm - 30); ev(G, { t: 'heal', s: s, i: pk[0][0].i, d: 30 }); } if (c === 'i4') sw(G, s, pk[0][0].i);
      if (c === 'i5') { cs[0].forEach(function (x) { p.h.push(take(p.x, x)); }); S1(cs[0]); } if (c === 'i6' && cs[0][0]) { p.h.push(take(p.d, cs[0][0])); mix(); S1(cs[0]); }
      if (c === 'i7') { const m = at(p, pk[1][0].i); m.c.push(take(p.h, cs[0][0])); m.ev = G.n; clean(m); ev(G, { t: 'evo', s: s, i: pk[1][0].i, c: cs[0][0] }); } if (c === 'i8') { p.h.push(take(p.x, cs[0][0])); S1(cs[0]); } if (c === 'i9' && flip(G, s, '抓鉤')) sw(G, 1 - s, pk[0][0].i);
      if (c === 's1') { p.x = p.x.concat(p.h); p.h = []; draw(G, s, 7); } if (c === 's2') draw(G, s, 6 - p.h.length); if (c === 's3') sw(G, 1 - s, pk[0][0].i); if (c === 's4') [s, 1 - s].forEach(function (z) { const w = G.pl[z]; w.d = shuf(G, w.d.concat(w.h)); w.h = []; draw(G, z, w.z.length); }); if (c === 's5') p.fl.plus = 30; if (c === 's6') { cs[0].concat(cs[1]).forEach(function (x) { p.h.push(take(p.d, x)); }); mix(); ev(G, { t: 'find', s: s, n: cs[0].length + cs[1].length, c: cs[0].concat(cs[1]) }); }
      if (kd === 'sta') { if (G.sta) G.pl[G.sta.s].x.push(G.sta.c); G.sta = { c: c, s: s }; p.fl.sta = 1; }
    }
    if (a.t === 'atk') { attack(G, s, a.i); flow(G); return G; } if (a.t === 'end') { G.cont = 'chk'; flow(G); return G; } flow(G); return G;
  }
  /* 電腦：把能做的準備做完再出招 */
  function bot(G, s) {
    const p = G.pl[s], q = G.pl[1 - s]; if (G.ph === 'setup') { const l = p.h.map(function (c, i) { return i; }).filter(function (i) { return isB(p.h[i]); }).sort(function (x, y) { return K[p.h[y]].hp - K[p.h[x]].hp; }); return { t: 'setup', a: l[0], b: l.slice(1, 5) }; }
    const L = acts(G, s), of = function (t) { return L.filter(function (a) { return a.t === t; }); }, val = function (m) { return top(m).hp - m.dm + m.e.length * 40 + m.c.length * 20; }, best = function (m) { return Math.max.apply(null, top(m).a.map(function (x) { return pay(m, x[1]) ? 0 : x[2] || 5; })); };
    if (G.ask) return of('up').sort(function (x, y) { return best(p.b[y.i]) * 3 + val(p.b[y.i]) - best(p.b[x.i]) * 3 - val(p.b[x.i]); })[0];
    const full = function (a) { a = { t: 'tr', i: a.i, p: [] }; for (let k = 0; k < 4; k++) { const w = need(G, s, a); if (!w) break; if (w.o.length < w.min) return null; a.p.push(choose(w, a)); } return a; };
    const choose = function (w, a) { const id = p.h[a.i], sc = function (o) { const c = o.c || (o.z === 'h' ? p.h[o.i] : ''); if (id === 'i2' && !a.p.length) return (K[c].k === 'en' ? 3 : 0) + cnt(p.h, c) - (K[c].k === 'm' ? 2 : 0); if (o.z === 'op') { const m = q.b[o.i]; return -(top(m).hp - m.dm) + top(m).pz * 60; } if (o.z === 'me') { const m = at(p, o.i); return id === 'i3' ? m.dm + (o.i === 'a' ? 20 : 0) : best(m) * 3 + val(m); } const k = K[c]; if (k.k === 'en') return cnt((p.a ? [top(p.a).t] : []).concat(p.b.map(function (m) { return top(m).t; })), k.t); return (all(p).some(function (x) { return k.from && k.from === top(x[1]).n; }) ? 500 : 0) + (k.hp || 0); }; return w.o.slice().sort(function (x, y) { return sc(y) - sc(x); }).slice(0, id === 'i2' && !a.p.length ? 2 : w.max); };
    if (of('bench').length && p.b.length < 4) return of('bench').sort(function (x, y) { return K[p.h[y.i]].hp - K[p.h[x.i]].hp; })[0]; if (of('evo').length) return of('evo').sort(function (x, y) { return K[p.h[y.i]].s - K[p.h[x.i]].s; })[0]; if (of('ab').length) return of('ab')[0];
    const tr = function (id) { const a = of('tr').filter(function (x) { return p.h[x.i] === id; })[0]; return a ? full(a) : null; }; let a;
    if (a = tr('i7')) return a; if (p.b.length < 3 && (a = tr('i1'))) return a; if (p.a.dm >= 30 && (a = tr('i3'))) return a; if (!p.fl.en && !p.h.some(function (c) { return K[c].k === 'en'; }) && ((a = tr('i6')) || (a = tr('i5')))) return a; if (p.h.length > 5 && (a = tr('i2'))) return a; if ((a = tr('i8'))) return a;
    if (of('tool').length) { const m = of('tool').filter(function (x) { return x.to === 'a'; })[0]; if (m) return m; } a = of('tr').filter(function (x) { return K[p.h[x.i]].k === 'sta'; })[0]; if (a) return full(a);
    if (of('en').length) { const g = of('en').map(function (x) { const m = at(p, x.to), t = E(p.h[x.i]), miss = top(m).a.map(function (y) { return pay(m, y[1]); }), m2 = { e: m.e.concat([p.h[x.i]]) }, less = top(m).a.map(function (y, i) { return miss[i] - pay(m2, y[1]); }), hit = less.some(function (z) { return z > 0; }); return [x, (hit ? 50 : 0) + (x.to === 'a' ? 20 : 0) + (less[1] > 0 && miss[1] === 1 ? 25 : 0) + top(m).s * 6 + top(m).pz * 4 + (t === top(m).t ? 5 : 0) - m.dm / 20]; }).sort(function (x, y) { return y[1] - x[1]; })[0]; if (g[1] > 25) return g[0]; }
    if (!p.fl.sup) { const hit = Math.max.apply(null, [0].concat(of('atk').map(function (x) { return est(G, s, x.i); }))), hurt = top(q.a).hp - q.a.dm; if (hit && hit < hurt && hit + (top(q.a).w === top(p.a).t ? 60 : 30) >= hurt && (a = tr('s5'))) return a; if (hit < hurt && q.b.some(function (m) { return top(m).hp - m.dm <= hit * .8; }) && (a = tr('s3'))) return a; if (p.h.length <= 3 && (a = tr('s1'))) return a; if ((a = tr('s6'))) return a; if (p.h.length <= 4 && (a = tr('s2'))) return a; if (p.h.length <= 2 && (a = tr('s4'))) return a; }
    const kill = of('atk').filter(function (x) { return est(G, s, x.i) >= top(q.a).hp - q.a.dm; }).sort(function (x, y) { return est(G, s, x.i) - est(G, s, y.i); })[0]; if (kill) return kill;
    if (of('ret').length && !best(p.a)) { const r = of('ret').filter(function (x) { return best(p.b[x.to]) > 0; }).sort(function (x, y) { return best(p.b[y.to]) - best(p.b[x.to]); })[0]; if (r) return r; if (rcost(G, p.a) === 0 && top(p.a).hp - p.a.dm <= 40) { const z = of('ret').sort(function (x, y) { return val(p.b[y.to]) - val(p.b[x.to]); })[0]; if (val(p.b[z.to]) > val(p.a) + 40) return z; } }
    if (of('atk').length) return of('atk').sort(function (x, y) { return est(G, s, y.i) - est(G, s, x.i) || y.i - x.i; })[0]; return { t: 'end' };
  }
  function view(G, s) { const o = JSON.parse(JSON.stringify(G)), q = o.pl[1 - s], p = o.pl[s]; delete o.r; q.hn = q.h.length; q.h = []; [p, q].forEach(function (x) { x.dn = x.d.length; x.zn = x.z.length; x.z = []; }); p.d.sort(); q.d = []; if (o.ph === 'setup') { if (q.a) { q.a = null; q.b = []; } } hide(o, s); return o; }
  return { init: init, who: who, acts: acts, need: need, act: act, bot: bot, view: view, est: est, rcost: rcost, top: top, pay: pay, cur: calc };
})();
/* 真人對戰：把對手的秘密資料拿掉 */
function hide(o, s) { o.ev = o.ev.map(function (e) { if (e.prv !== undefined && e.prv !== s) { delete e.c; } return e; }); }
function legal(L, a) { return L.some(function (x) { return x.t === a.t && ['i', 'to', 'd', 'z'].every(function (k) { return x[k] === undefined || x[k] === a[k]; }); }); }
/* 檢查選的東西是不是在選項裡 */
function picks(w, l) { l = Array.isArray(l) ? l : []; const key = function (x) { return (x.z || '') + '|' + (x.z === undefined ? x.c : x.i); }, ks = w.o.map(key), out = []; l.forEach(function (x) { const i = ks.indexOf(key(x || {})); if (i >= 0 && out.indexOf(i) < 0) out.push(i); }); const min = Math.min(w.min, w.o.length); if (out.length < min || out.length > w.max) err(w.txt + '。'); return out.map(function (i) { return w.o[i]; }); }
/* ======================== 決鬥卡 ========================
 * 生命值 8000、起手 5 張、主牌組 40 張、額外牌組最多 15 張。先攻第一回合不能抽牌、不能戰鬥。發動會組成連鎖，從最後一個往回處理。 */
const D = (function () {
  const FAST = { qui: 2, nor: 2, con: 2, cou: 3 };
  const E5 = [0, 1, 2, 3, 4];
  function init(seed, decks) { const G = base('y', seed); G.u = 0; G.ch = []; G.f = rint(G, 2); G.pl = decks.map(function (d) { return { lp: 8000, h: [], d: shuf(G, d.m.slice()), x: [], m: [null, null, null, null, null], s: [null, null, null, null, null], f: null, ex: (d.x || []).slice(0, 15), fl: {} }; }); [0, 1].forEach(function (s) { draw(G, s, 5); }); G.t = G.f; ev(G, { t: 'first', s: G.f }); turn(G); return G; }
  function draw(G, s, n) { const p = G.pl[s], l = p.d.splice(0, n); p.h = p.h.concat(l); if (l.length) ev(G, { t: 'draw', s: s, n: l.length, c: l, prv: s }); if (l.length < n) end(G, 1 - s, '牌組沒有牌可以抽'); }
  const who = function (G) { return G.win >= 0 ? [] : [G.ask ? G.ask.s : G.t]; };
  const mons = function (p) { return E5.filter(function (i) { return p.m[i]; }); }, face = function (p) { return mons(p).filter(function (i) { return p.m[i].pos !== 's'; }); }, sts = function (p) { return E5.filter(function (i) { return p.s[i]; }).concat(p.f ? ['f'] : []); };
  const sz = function (p, i) { return i === 'f' ? p.f : p.s[i]; };
  function on(p, id) { return p.s.some(function (x) { return x && x.c === id && x.up && !x.no; }); }
  function stat(G, s, i) {   // 現在的攻擊力、守備力
    const p = G.pl[s], q = G.pl[1 - s], m = p.m[i], c = Y[m.c]; if (!c) return [0, 0]; let a = c.a, d = c.d; if (m.pos === 's') return [a, d];
    a += m.up || 0; if (on(p, 'mg')) a += 300; if (on(q, 'pb')) a -= 300; mons(p).forEach(function (k) { if (k !== i && p.m[k].pos !== 's' && Y[p.m[k].c].e === 'boost') a += 300; });
    [p, q].forEach(function (z) { if (z.f && z.f.up) { const l = z.f.c === 'mh' ? '闇光' : z.f.c === 'mi' ? '地風' : ''; if (l.indexOf(c.at) >= 0) { a += 400; d += 400; } } z.s.forEach(function (x) { if (x && x.up && x.eq === m.u) a += x.c === 'me' ? 700 : x.c === 'mf' ? 500 * face(p).length : 0; }); });
    return [Math.max(0, a), Math.max(0, d)];
  }
  function lp(G, s, n, why) { const p = G.pl[s]; p.lp = Math.max(0, p.lp + n); ev(G, { t: 'lp', s: s, d: n, w: why || '' }); }
  function dead(G) { const z = [G.pl[0].lp <= 0, G.pl[1].lp <= 0]; if (z[0] || z[1]) end(G, z[0] && z[1] ? 2 : z[0] ? 1 : 0, '生命值歸零'); }
  function toGrave(G, s, c) { const own = s; if (Y[c].ex) { G.pl[own].x.push(c); return; } G.pl[own].x.push(c); }
  /* 離場：m＝怪獸區、s＝魔陷區 */
  function leave(G, s, z, i, how) {
    const p = G.pl[s]; if (z === 'm') { const m = p.m[i]; if (!m) return; p.m[i] = null; const o = m.o === undefined ? s : m.o; ev(G, { t: how === 'hand' ? 'back' : 'des', s: s, z: 'm', i: i, c: m.c }); if (how === 'hand') { if (Y[m.c].ex) G.pl[o].ex.push(m.c); else G.pl[o].h.push(m.c); } else toGrave(G, o, m.c); (m.mt || []).forEach(function (c) { G.pl[o].x.push(c); });
      [0, 1].forEach(function (k) { E5.forEach(function (j) { const x = G.pl[k].s[j]; if (x && x.eq === m.u) { G.pl[k].s[j] = null; G.pl[k].x.push(x.c); ev(G, { t: 'des', s: k, z: 's', i: j, c: x.c }); } }); }); return m; }
    const x = sz(p, i); if (!x) return; if (i === 'f') p.f = null; else p.s[i] = null; ev(G, { t: 'des', s: s, z: 's', i: i, c: x.c }); p.x.push(x.c);
  }
  function put(G, s, c, pos, how) { const p = G.pl[s], i = [2, 1, 3, 0, 4].filter(function (k) { return !p.m[k]; })[0]; if (i === undefined) return -1; p.m[i] = { c: c, u: ++G.u, pos: pos, in: G.n, at: 0, cp: G.n }; ev(G, { t: 'sum', s: s, i: i, c: pos === 's' ? undefined : c, how: how, set: pos === 's' ? 1 : 0 }); return i; }
  const disc = function (G, s, i) { const p = G.pl[s], c = p.h.splice(i, 1)[0]; p.x.push(c); ev(G, { t: 'disc', s: s, c: c }); };
  const trib = function (lv) { return lv >= 7 ? 2 : lv >= 5 ? 1 : 0; };
  const H = function (p, no) { return p.h.map(function (c, i) { return { z: 'h', i: i, c: c }; }).filter(function (x) { return x.i !== no; }); };
  const MZ = function (G, k, f) { const p = G.pl[k]; return mons(p).filter(function (i) { return !f || f(p.m[i]); }).map(function (i) { return { z: 'm' + k, i: i }; }); }, SZ = function (G, k, f) { const p = G.pl[k]; return sts(p).filter(function (i) { return !f || f(sz(p, i)); }).map(function (i) { return { z: 's' + k, i: i }; }); }, up = function (m) { return m.pos !== 's'; };
  const DK = function (p, f) { return uniq(p.d.filter(f)).sort().map(function (c) { return { c: c }; }); }, low = function (c) { return Y[c].k === 'm' && !Y[c].ex && Y[c].lv <= 4; };
  /* 融合：手牌、場上的素材 */
  function fus(G, s) { const p = G.pl[s]; return uniq(p.ex).filter(function (x) { if (Y[x].ex !== 'fus') return false; const l = p.h.concat(face(p).map(function (i) { return p.m[i].c; })); return Y[x].mt.every(function (c, i) { return cnt(l, c) >= cnt(Y[x].mt.slice(0, i + 1), c); }); }); }
  /* 發動要選的東西：[說明, 選項, 最少, 最多]。src：{z,i,c} */
  function want(G, s, c, src) {
    const o = 1 - s, p = G.pl[s], hand = H(p, src && src.z === 'h' ? src.i : -1), any = function () { const me = function (x) { return !(src && x.z === 's' + s && x.i === src.i); }; return MZ(G, 0).concat(MZ(G, 1), SZ(G, 0), SZ(G, 1)).filter(me); }, st = function () { return SZ(G, 0).concat(SZ(G, 1)).filter(function (x) { return !(src && x.z === 's' + s && x.i === src.i); }); }, cost = ['丟 1 張手牌', hand, 1, 1];
    return { m4: [cost, ['選對手 1 隻表側怪獸', MZ(G, o, up), 1, 1]], m5: [['選墓地 1 隻怪獸', gy(G, 0).concat(gy(G, 1)), 1, 1]], m6: [['選 1 隻怪獸', DK(p, low), 1, 1]], m7: [['選融合怪獸', fus(G, s).map(function (x) { return { c: x }; }), 1, 1]], m8: [['選對手 1 隻表側怪獸', MZ(G, o, up), 1, 1]], mb: [['選 1 張魔法、陷阱', st(), 1, 1]], mc: [['選自己 1 隻表側怪獸', MZ(G, s, up), 1, 1]], md: [['選 1 隻表側怪獸', MZ(G, 0, up).concat(MZ(G, 1, up)), 1, 1]], me: [['選 1 隻表側怪獸', MZ(G, s, up), 1, 1]], mf: [['選 1 隻表側怪獸', MZ(G, s, up), 1, 1]], p4: [cost, ['選場上 1 張卡', any(), 1, 1]], p5: [['選墓地 1 隻怪獸', gy(G, s), 1, 1]], p7: [['選對手 1 隻怪獸', MZ(G, o), 1, 1]], p9: [['選自己 1 隻表側怪獸', MZ(G, s, up), 1, 1]], pc: [cost],
      es_st: [['選 1 張魔法、陷阱', st(), 1, 1]], es_srch: [['選 1 隻怪獸', DK(p, low), 1, 1]], es_sp: [['選手牌 1 隻怪獸', hand.filter(function (x) { return low(x.c); }), 1, 1]], ef_des: [['選 1 隻怪獸', MZ(G, 0).concat(MZ(G, 1)), 1, 1]], ei_pos: [['選對手 1 隻表側怪獸', MZ(G, o, up), 1, 1]], ei_burn: [cost], ei_des: [cost, ['選場上 1 張卡', any(), 1, 1]], xz_des: [['選對手 1 張卡', MZ(G, o).concat(SZ(G, o)), 1, 1]], eb_sp: [['選 1 隻怪獸', DK(p, function (x) { return Y[x].k === 'm' && Y[x].a <= 1500; }), 1, 1]] }[c] || [];
  }
  const gy = function (G, k) { return uniq(G.pl[k].x.filter(function (c) { return Y[c].k === 'm'; })).map(function (c) { return { z: 'g' + k, i: c, c: c }; }); };
  const ok = function (G, s, c, src) { return want(G, s, c, src).every(function (w) { return w[1].length >= w[2]; }); };
  function canAct(G, s, c, src) {   // 效果現在有沒有意義
    const p = G.pl[s], q = G.pl[1 - s], room = p.m.some(function (m) { return !m; }); if (!ok(G, s, c, src)) return false;
    return { m1: p.d.length >= 2, m2: mons(p).length + mons(q).length > 0, m3: sts(q).length > 0, m5: room, m8: room, m9: true, p5: room, es_draw: p.d.length > 0, ef_draw: p.d.length >= 2, im_draw: p.d.length >= 2, im_all: mons(q).length > 0, im_st: sts(q).length > 0, es_sp: room, eb_sp: room }[c] !== false;
  }
  /* 可以連鎖、回應的卡 */
  function resp(G, s) {
    const p = G.pl[s], o = [], last = G.ch[G.ch.length - 1], sp = last ? last.sp : 1, e = G.evn || {}; 
    const hit = function (c) { const k = Y[c]; if (FAST[k.sub] < sp || (last && FAST[k.sub] < 2)) return false; if (k.k === 's') return k.sub === 'qui'; const w = k.on, foe = e.s === 1 - s; if (w === 'any') return true; if (w === 'atk') return !last && e.k === 'atk' && foe; if (w === 'sum') return !last && e.k === 'sum' && foe && !e.set && G.pl[1 - s].m[e.i] && G.pl[1 - s].m[e.i].pos !== 's' && stat(G, 1 - s, e.i)[0] >= 1000; if (w === 'act') return !!last && last.s !== s && last.z !== 'm'; if (w === 'eff') return !!last && last.s !== s && last.z === 'm'; return last ? last.s !== s && last.z !== 'm' : e.k === 'sum' && foe && !e.set; };
    p.s.forEach(function (x, i) { if (x && !x.up && x.in < G.n && hit(x.c) && canAct(G, s, x.c, { z: 's', i: i })) o.push({ t: 'act', z: 's', i: i }); }); if (G.t === s) p.h.forEach(function (c, i) { if (Y[c].sub === 'qui' && hit(c) && p.s.some(function (x) { return !x; }) && canAct(G, s, c, { z: 'h', i: i })) o.push({ t: 'act', z: 'h', i: i }); }); return o;
  }
  /* 開一個回應時機：先問對手、再問自己；都不要就往下處理 */
  function open(G, e, nx, first) { G.evn = e; if (nx !== undefined) G.nx = nx; G.ps = 0; ask(G, first === undefined ? 1 - (e.s === undefined ? G.t : e.s) : first); }
  function ask(G, s) { for (; G.ps < 2; G.ps++, s = 1 - s) { if (resp(G, s).length) { G.ask = { s: s, k: 'rsp' }; return; } } G.ask = null; settle(G); }
  function settle(G) {   // 處理連鎖
    let had = G.ch.length; while (G.ch.length && G.win < 0) { const l = G.ch.pop(); ev(G, { t: 'res', s: l.s, c: l.c, no: l.no ? 1 : 0, n: G.ch.length + 1 }); if (!l.no) run(G, l); after(G, l); dead(G); } if (G.win >= 0) return; if (trig(G)) return; void had; const n = G.nx; G.nx = null; G.evn = null; if (n) cont(G, n);
  }
  function after(G, l) { if (l.z === 'm') return; const p = G.pl[l.s], x = l.i === 'f' ? p.f : p.s[l.i]; if (!x || x.c !== l.c) return; if (l.no || !(/^(con|equ|fie)$/.test(Y[l.c].sub) && (Y[l.c].sub !== 'equ' || x.eq))) { if (l.i === 'f') p.f = null; else p.s[l.i] = null; p.x.push(l.c); } }
  /* 觸發效果：排隊，一個一個問要不要發動 */
  function trig(G) { while (G.tr && G.tr.length) { const x = G.tr[0]; if (canAct(G, x.s, x.e, { z: 'm', i: -1 })) { G.ask = { s: x.s, k: 'trg', c: x.c, e: x.e }; return true; } G.tr.shift(); } return false; }
  const addT = function (G, s, c, e, u) { (G.tr = G.tr || []).push({ s: s, c: c, e: e, u: u }); };
  function link(G, s, z, i, c, e, pk, u) { G.ch.push({ s: s, z: z, i: i, c: c, u: u, e: e || c, pk: pk, sp: z === 'm' ? 1 : FAST[Y[c].sub] && (Y[c].k === 't' || Y[c].sub === 'qui') ? FAST[Y[c].sub] : 1 }); ev(G, { t: 'chain', s: s, c: c, n: G.ch.length, z: z, i: i }); G.ps = 0; ask(G, 1 - s); }
  const got = function (G, x) { const k = +x.z.slice(1); return x.z[0] === 'm' ? G.pl[k].m[x.i] : x.z[0] === 's' ? sz(G.pl[k], x.i) : null; };
  const kill = function (G, x) { if (x.u !== undefined) { const m = got(G, x); if (!m || (m.u || 0) !== x.u) return; } leave(G, +x.z.slice(1), x.z[0], x.i); };
  /* 付代價、鎖定對象 */
  function pays(G, s, c, src, pk) { return want(G, s, c, src).map(function (w, k) { const l = picks({ txt: w[0], o: w[1], min: w[2], max: w[3] }, pk[k]); if (w[0] === '丟 1 張手牌') { const x = l[0]; return { cost: x.i }; } return l.map(function (x) { const m = /^[ms]\d$/.test(x.z || '') ? got(G, x) : null; return m ? Object.assign({ u: m.u || 0 }, x) : x; }); }); }
  function run(G, l) {
    const s = l.s, o = 1 - s, p = G.pl[s], q = G.pl[o], e = l.e, T = (l.pk || []).filter(function (x) { return !x.cost && x.cost !== 0; }).map(function (x) { return x[0]; })[0], mix = function () { shuf(G, p.d); }, m = T && /^m\d$/.test(T.z || '') ? got(G, T) : null, live = m && m.u === T.u ? m : null, sp = function (c, pos) { const i = put(G, s, c, pos || 'a', 'sp'); if (i >= 0) late(G, s, i); };
    const find = function (c) { const i = p.d.indexOf(c); if (i >= 0) { p.d.splice(i, 1); p.h.push(c); mix(); ev(G, { t: 'find', s: s, n: 1, c: [c] }); } };
    switch (e) {
      case 'm1': case 'ef_draw': draw(G, s, 2); if (G.win < 0 && p.h.length) G.dq = { s: s, n: 1 }; break;
      case 'm2': [0, 1].forEach(function (k) { mons(G.pl[k]).forEach(function (i) { leave(G, k, 'm', i); }); }); break;
      case 'm3': case 'im_st': sts(q).forEach(function (i) { leave(G, o, 's', i); }); break;
      case 'im_all': mons(q).forEach(function (i) { leave(G, o, 'm', i); }); break;
      case 'm4': case 'p4': case 'mb': case 'es_st': case 'ef_des': case 'ei_des': case 'xz_des': kill(G, T); break;
      case 'm5': case 'p5': { const k = +T.z.slice(1), g = G.pl[k].x, i = g.indexOf(T.c); if (i >= 0 && p.m.some(function (x) { return !x; })) { g.splice(i, 1); const w = put(G, s, T.c, 'a', 'sp'); if (k !== s) p.m[w].o = k; late(G, s, w); } break; }
      case 'm6': case 'es_srch': find(T.c); break;
      case 'm7': { const x = T.c, i = p.ex.indexOf(x); if (fus(G, s).indexOf(x) < 0 || i < 0) break; Y[x].mt.forEach(function (c) { const h = p.h.indexOf(c); if (h >= 0) { p.h.splice(h, 1); p.x.push(c); ev(G, { t: 'mat', s: s, c: c }); } else { const z = face(p).filter(function (k) { return p.m[k].c === c; })[0]; if (z !== undefined) leave(G, s, 'm', z); } }); p.ex.splice(p.ex.indexOf(x), 1); sp(x); break; }
      case 'm8': if (live) { const i = p.m.findIndex(function (x) { return !x; }); if (i >= 0) { q.m[T.i] = null; if (live.o === undefined) live.o = o; if (live.o === s) delete live.o; live.bk = G.n; live.cp = -1; p.m[i] = live; ev(G, { t: 'ctrl', s: s, i: i, c: live.c }); } } break;
      case 'm9': lp(G, s, 1000); break; case 'ma': lp(G, o, -800, 'fx'); break; case 'p8': lp(G, s, 1500); break; case 'es_burn': lp(G, o, -500, 'fx'); break; case 'ei_burn': lp(G, o, -800, 'fx'); break; case 'xz_burn': lp(G, o, -1000, 'fx'); break; case 'eb_lp': lp(G, s, 1000); break;
      case 'mc': if (live) live.up = (live.up || 0) + 700; break; case 'xz_atk': { const i = p.m.findIndex(function (x) { return x && x.u === l.u; }); if (i >= 0) p.m[i].up = (p.m[i].up || 0) + 1000; break; } case 'p9': if (live) { live.up = (live.up || 0) + 500; live.im = G.n; } break;
      case 'md': if (live && up(live)) { live.pos = 's'; live.cp = G.n; live.up = 0; ev(G, { t: 'pos', s: +T.z.slice(1), i: T.i, to: 's' }); } break; case 'ei_pos': if (live && up(live)) { live.pos = live.pos === 'a' ? 'd' : 'a'; ev(G, { t: 'pos', s: o, i: T.i, to: live.pos }); } break;
      case 'me': case 'mf': { const x = p.s[l.i]; if (live && x) x.eq = live.u; break; }
      case 'es_draw': draw(G, s, 1); break; case 'im_draw': draw(G, s, 2); break;
      case 'es_sp': { const i = p.h.indexOf(T.c); if (i >= 0) { p.h.splice(i, 1); sp(T.c); } break; } case 'eb_sp': { const i = p.d.indexOf(T.c); if (i >= 0) { p.d.splice(i, 1); mix(); sp(T.c); } break; }
      case 'p1': mons(q).filter(function (i) { return q.m[i].pos === 'a'; }).forEach(function (i) { leave(G, o, 'm', i); }); break;
      case 'p2': if (G.evn && q.m[G.evn.i] && q.m[G.evn.i].u === G.evn.u) leave(G, o, 'm', G.evn.i); break;
      case 'p3': if (G.nx && G.nx.t === 'bat') G.nx = { t: 'stop' }; break;
      case 'p6': if (G.nx && G.nx.t === 'bat') { const a = q.m[G.nx.a]; if (a && a.u === G.nx.u) { const n = Math.floor(stat(G, o, G.nx.a)[0] / 2); leave(G, o, 'm', G.nx.a); lp(G, 0, -n, 'fx'); lp(G, 1, -n, 'fx'); } } break;
      case 'p7': if (live) leave(G, o, 'm', T.i, 'hand'); break;
      case 'pc': case 'pd': case 'pe': { const z = G.ch[G.ch.length - 1]; if (z) { z.no = true; if (z.z === 'm' && z.u !== undefined) { const i = G.pl[z.s].m.findIndex(function (x) { return x && x.u === z.u; }); if (i >= 0) leave(G, z.s, 'm', i); } } else if (e === 'pe' && G.evn && G.evn.k === 'sum' && q.m[G.evn.i] && q.m[G.evn.i].u === G.evn.u) { G.tr = []; leave(G, o, 'm', G.evn.i); } break; }
    }
  }
  /* 特殊召喚成功後的效果 */
  function late(G, s, i) { const m = G.pl[s].m[i], e = Y[m.c].e; if (/^(es|im)_/.test(e)) addT(G, s, m.c, e, m.u); }
  function acts(G, s) {
    if (who(G).indexOf(s) < 0) return []; const p = G.pl[s], q = G.pl[1 - s], o = [];
    if (G.ask) { if (G.ask.k === 'dis') return p.h.map(function (c, i) { return { t: 'dis', i: i }; }); if (G.ask.k === 'trg') return [{ t: 'trg' }, { t: 'pass' }]; return resp(G, s).concat([{ t: 'pass' }]); }
    const main = G.ph === 'm1' || G.ph === 'm2', fr = p.m.some(function (m) { return !m; }), sf = p.s.some(function (x) { return !x; });
    if (main) {
      p.h.forEach(function (c, i) { const k = Y[c]; if (k.k === 'm') { const n = trib(k.lv); if (!p.fl.ns && mons(p).length >= n && (fr || n)) { o.push({ t: 'sum', i: i }); o.push({ t: 'set', i: i }); } } else { if (k.sub === 'fie' || sf) o.push({ t: 'sst', i: i }); if (k.k === 's' && (sf || k.sub === 'fie') && canAct(G, s, c, { z: 'h', i: i })) o.push({ t: 'act', z: 'h', i: i }); } });
      sts(p).forEach(function (i) { const x = sz(p, i), k = Y[x.c]; if (!x.up && canAct(G, s, x.c, { z: 's', i: i }) && (k.k === 's' ? k.sub !== 'qui' || x.in < G.n : x.in < G.n && k.on === 'any')) o.push({ t: 'act', z: i === 'f' ? 'f' : 's', i: i }); });
      mons(p).forEach(function (i) { const m = p.m[i], c = Y[m.c]; if (m.cp !== G.n && !(G.ph === 'm2' && m.at)) o.push(m.pos === 's' ? { t: 'flip', i: i } : { t: 'pos', i: i }); if (m.pos !== 's' && /^(ei|xz)_/.test(c.e) && m.ef !== G.n && (c.e[0] !== 'x' || (m.mt || []).length) && canAct(G, s, c.e, { z: 'm', i: i })) o.push({ t: 'eff', i: i }); });
      uniq(p.ex).forEach(function (x) { if (Y[x].ex !== 'fus' && mats(G, s, x).length) o.push({ t: 'ex', i: p.ex.indexOf(x) }); });
      if (G.ph === 'm1' && G.n > 1) o.push({ t: 'ph', to: 'b' });
    }
    if (G.ph === 'b') { mons(p).forEach(function (i) { const m = p.m[i]; if (m.pos === 'a' && m.at < (Y[m.c].e === 'twice' ? 2 : 1) && !((on(p, 'pa') || on(q, 'pa')) && Y[m.c].lv >= 4)) { mons(q).forEach(function (d) { o.push({ t: 'atk', i: i, d: d }); }); if (!mons(q).length || Y[m.c].e === 'direct') o.push({ t: 'atk', i: i, d: -1 }); } }); o.push({ t: 'ph', to: 'm2' }); }
    o.push({ t: 'ph', to: 'e' }); return o;
  }
  /* 同步、超量的素材組合（怪獸區編號） */
  function mats(G, s, x) { const p = G.pl[s], f = face(p), c = Y[x], out = []; if (c.ex === 'xyz') { for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) if (Y[p.m[f[a]].c].lv === c.lv && Y[p.m[f[b]].c].lv === c.lv && !/^(xyz)$/.test(Y[p.m[f[a]].c].ex || '') && !/^(xyz)$/.test(Y[p.m[f[b]].c].ex || '')) out.push([f[a], f[b]]); return out; }
    for (let k = 1; k < 1 << f.length; k++) { const l = f.filter(function (i, j) { return k >> j & 1; }), tu = l.filter(function (i) { return Y[p.m[i].c].tu; }).length; if (l.length >= 2 && tu === 1 && l.every(function (i) { return Y[p.m[i].c].ex !== 'xyz'; }) && l.reduce(function (a, i) { return a + Y[p.m[i].c].lv; }, 0) === c.lv) out.push(l); } return out; }
  function need(G, s, a) {
    const p = G.pl[s], pk = a.p || [], W = function (l) { return pk.length < l.length ? { txt: l[pk.length][0], o: l[pk.length][1], min: l[pk.length][2], max: l[pk.length][3] } : null; };
    if (a.t === 'sum' || a.t === 'set') { const n = trib(Y[p.h[a.i]].lv); return n && !pk.length ? { txt: '選 ' + n + ' 隻祭品', o: MZ(G, s), min: n, max: n } : null; }
    if (a.t === 'act') { const c = a.z === 'h' ? p.h[a.i] : sz(p, a.i).c; return W(want(G, s, c, { z: a.z === 'h' ? 'h' : 's', i: a.i })); } if (a.t === 'eff') return W(want(G, s, Y[p.m[a.i].c].e, { z: 'm', i: a.i })); if (a.t === 'trg') return W(want(G, s, G.ask.e, null));
    if (a.t === 'ex') { const l = mats(G, s, p.ex[a.i]), all = uniq([].concat.apply([], l)); return pk.length ? null : { txt: '選素材', o: all.map(function (i) { return { z: 'm' + s, i: i }; }), min: Math.min.apply(null, l.map(function (x) { return x.length; })), max: Math.max.apply(null, l.map(function (x) { return x.length; })), sets: l }; } return null;
  }
  function turn(G) {
    G.n++; const p = G.pl[G.t]; p.fl = {}; [0, 1].forEach(function (k) { mons(G.pl[k]).forEach(function (i) { G.pl[k].m[i].at = 0; }); }); ev(G, { t: 'turn', s: G.t, n: G.n }); if (G.n > 120) return end(G, G.pl[0].lp === G.pl[1].lp ? 2 : G.pl[0].lp > G.pl[1].lp ? 0 : 1, '回合數到上限，比生命值'); if (G.n > 1) draw(G, G.t, 1); if (G.win >= 0) return;
    p.s.forEach(function (x, i) { if (x && x.up && x.c === 'pa') { if (p.lp > 700) lp(G, G.t, -700, 'cost'); else leave(G, G.t, 's', i); } }); G.ph = 'm1'; ev(G, { t: 'ph', s: G.t, to: 'm1' });
  }
  function cont(G, n) {
    if (G.dq) { const x = G.dq; G.dq = null; G.nx = n; G.ask = { s: x.s, k: 'dis', n: x.n }; return; }
    if (n.t === 'stop') { G.ph = 'm2'; ev(G, { t: 'ph', s: G.t, to: 'm2' }); return; }
    if (n.t === 'bat') return battle(G, n);
    if (n.t === 'ph') { if (n.to === 'e') { const p = G.pl[G.t]; if (p.h.length > 6) { G.ask = { s: G.t, k: 'dis', n: p.h.length - 6 }; G.nx = { t: 'fin' }; return; } return cont(G, { t: 'fin' }); } G.ph = n.to; ev(G, { t: 'ph', s: G.t, to: n.to }); return; }
    if (n.t === 'fin') { [0, 1].forEach(function (k) { mons(G.pl[k]).forEach(function (i) { const m = G.pl[k].m[i]; m.up = 0; if (m.bk) { const o = m.o === undefined ? 1 - k : m.o, z = G.pl[o].m.findIndex(function (x) { return !x; }); G.pl[k].m[i] = null; m.bk = 0; if (z >= 0) { delete m.o; G.pl[o].m[z] = m; ev(G, { t: 'ctrl', s: o, i: z, c: m.c }); } else G.pl[o].x.push(m.c); } }); }); G.t = 1 - G.t; turn(G); }
  }
  function battle(G, n) {
    const s = G.t, o = 1 - s, p = G.pl[s], q = G.pl[o], a = p.m[n.a]; if (!a || a.u !== n.u || a.pos !== 'a') return; let d = n.d < 0 ? null : q.m[n.d];
    if (n.d >= 0 && (!d || d.u !== n.du)) { a.at--; return; }   // 對象不見了：可以重新選
    const A = stat(G, s, n.a)[0]; if (!d) { ev(G, { t: 'hit', s: s, i: n.a, d: -1, n: A }); lp(G, o, -A, 'bat'); dead(G); return; }
    const was = d.pos === 's'; if (was) { d.pos = 'd'; ev(G, { t: 'flip2', s: o, i: n.d, c: d.c }); } const B = stat(G, o, n.d), safe = function (m) { if (m.im === G.n) return true; if (Y[m.c].e === 'undes' && m.sv !== G.n) { m.sv = G.n; return true; } return false; }, die = function (k, i) { const m = G.pl[k].m[i]; if (safe(m)) { ev(G, { t: 'safe', s: k, i: i }); return; } const w = m.o === undefined ? k : m.o, c = m.c; leave(G, k, 'm', i); if (/^eb_/.test(Y[c].e)) addT(G, w, c, Y[c].e); };
    ev(G, { t: 'hit', s: s, i: n.a, d: n.d, n: A, m: d.pos === 'a' ? B[0] : B[1] });
    if (d.pos === 'a') { if (A > B[0]) { lp(G, o, B[0] - A, 'bat'); die(o, n.d); } else if (A === B[0]) { if (A > 0) { die(o, n.d); die(s, n.a); } } else { lp(G, s, A - B[0], 'bat'); die(s, n.a); } } else if (A > B[1]) { if (Y[a.c].e === 'pierce') lp(G, o, B[1] - A, 'bat'); die(o, n.d); } else if (A < B[1]) lp(G, s, A - B[1], 'bat');
    if (was && /^ef_/.test(Y[d.c].e)) addT(G, o, d.c, Y[d.c].e); dead(G); if (G.win < 0 && trig(G)) return;
  }
  function act(G, s, a) {
    if (!legal(acts(G, s), a)) err('現在不能這樣做。'); const p = G.pl[s], q = G.pl[1 - s];
    if (a.t === 'dis') { disc(G, s, a.i); if (--G.ask.n > 0 && p.h.length) return G; G.ask = null; const n = G.nx; G.nx = null; if (!trig(G) && n && n.t !== 'idle') cont(G, n); else if (n && G.ask) G.nx = n; return G; }
    if (a.t === 'pass') { const k = G.ask.k; G.ask = null; if (k === 'trg') { G.tr.shift(); settle(G); fix(G); return G; } G.ps++; ask(G, 1 - s); fix(G); return G; }
    if (a.t === 'trg') { const e = G.ask.e, c = G.ask.c, u = (G.tr[0] || {}).u, pk = pays(G, s, e, null, a.p || []); G.ask = null; G.tr.shift(); if (!G.nx) G.nx = { t: 'idle' }; link(G, s, 'm', -1, c, e, pk, u); fix(G); return G; }
    if (a.t === 'act') {
      const h = a.z === 'h', x = h ? null : sz(p, a.i), c = h ? p.h[a.i] : x.c, pk = pays(G, s, c, { z: h ? 'h' : 's', i: a.i }, a.p || []); let i = a.i;
      pk.forEach(function (z) { if (z.cost !== undefined) z.cc = p.h[z.cost]; }); if (h) { p.h.splice(a.i, 1); if (Y[c].sub === 'fie') { if (p.f) { p.x.push(p.f.c); } p.f = { c: c, up: 1, in: G.n }; i = 'f'; } else { i = [2, 1, 3, 0, 4].filter(function (k) { return !p.s[k]; })[0]; p.s[i] = { c: c, up: 1, in: G.n }; } } else x.up = 1;
      pk.forEach(function (z) { if (z.cost !== undefined) disc(G, s, p.h.indexOf(z.cc)); }); if (c === 'pe') lp(G, s, -Math.floor(p.lp / 2), 'cost'); if (!G.nx) G.nx = { t: 'idle' }; G.ask = null; link(G, s, 's', i, c, c, pk); fix(G); return G;
    }
    if (a.t === 'eff') { const m = p.m[a.i], e = Y[m.c].e, pk = pays(G, s, e, { z: 'm', i: a.i }, a.p || []); m.ef = G.n; pk.forEach(function (z) { if (z.cost !== undefined) disc(G, s, z.cost); }); if (e[0] === 'x') p.x.push(m.mt.pop()); G.nx = { t: 'idle' }; G.ch.push({ s: s, z: 'm', i: a.i, u: m.u, c: m.c, e: e, pk: pk, sp: 1 }); ev(G, { t: 'chain', s: s, c: m.c, n: 1, z: 'm', i: a.i }); G.ps = 0; ask(G, 1 - s); fix(G); return G; }
    if (a.t === 'sum' || a.t === 'set') { const c = p.h[a.i], w = need(G, s, { t: a.t, i: a.i }), l = w ? picks(w, (a.p || [])[0]) : []; l.forEach(function (x) { ev(G, { t: 'trib', s: s, i: x.i }); leave(G, s, 'm', x.i); }); p.h.splice(a.i, 1); p.fl.ns = 1; const i = put(G, s, c, a.t === 'set' ? 's' : 'a', l.length ? 'tri' : 'ns'); if (a.t === 'set') return G; if (/^es_/.test(Y[c].e)) addT(G, s, c, Y[c].e, p.m[i].u); open(G, { k: 'sum', s: s, i: i, u: p.m[i].u }, { t: 'idle' }); fix(G); return G; }
    if (a.t === 'flip') { const m = p.m[a.i]; m.pos = 'a'; m.cp = G.n; ev(G, { t: 'sum', s: s, i: a.i, c: m.c, how: 'flip' }); if (/^ef_/.test(Y[m.c].e)) addT(G, s, m.c, Y[m.c].e, m.u); open(G, { k: 'sum', s: s, i: a.i, u: m.u }, { t: 'idle' }); fix(G); return G; }
    if (a.t === 'ex') { const c = p.ex[a.i], w = need(G, s, { t: 'ex', i: a.i }), l = picks(w, (a.p || [])[0]).map(function (x) { return x.i; }).sort(); if (!w.sets.some(function (z) { return z.slice().sort().join() === l.join(); })) err('這組素材的等級不對。'); const cs = l.map(function (i) { return p.m[i].c; }); if (Y[c].ex === 'xyz') l.forEach(function (i) { const m = p.m[i]; (m.mt || []).forEach(function (z) { p.x.push(z); }); p.m[i] = null; ev(G, { t: 'mat', s: s, c: m.c }); }); else l.forEach(function (i) { leave(G, s, 'm', i); }); p.ex.splice(a.i, 1); const i = put(G, s, c, 'a', Y[c].ex); if (Y[c].ex === 'xyz') p.m[i].mt = cs; late(G, s, i); open(G, { k: 'sum', s: s, i: i, u: p.m[i].u }, { t: 'idle' }); fix(G); return G; }
    if (a.t === 'pos') { const m = p.m[a.i]; m.pos = m.pos === 'a' ? 'd' : 'a'; m.cp = G.n; ev(G, { t: 'pos', s: s, i: a.i, to: m.pos }); return G; }
    if (a.t === 'sst') { const c = p.h.splice(a.i, 1)[0]; if (Y[c].sub === 'fie') { if (p.f) p.x.push(p.f.c); p.f = { c: c, up: 0, in: G.n }; } else p.s[[2, 1, 3, 0, 4].filter(function (k) { return !p.s[k]; })[0]] = { c: c, up: 0, in: G.n }; ev(G, { t: 'sst', s: s }); return G; }
    if (a.t === 'atk') { const m = p.m[a.i], d = a.d < 0 ? null : q.m[a.d]; m.at++; ev(G, { t: 'atk', s: s, i: a.i, d: a.d }); open(G, { k: 'atk', s: s, i: a.i }, { t: 'bat', a: a.i, u: m.u, d: a.d, du: d ? d.u : 0 }); fix(G); return G; }
    if (a.t === 'ph') { open(G, { k: 'ph', s: s }, { t: 'ph', to: a.to }); fix(G); return G; } return G;
  }
  /* 連鎖處理完還有「丟手牌」要做 */
  function fix(G) { if (G.win < 0 && !G.ask && G.dq) { const x = G.dq; G.dq = null; G.ask = { s: x.s, k: 'dis', n: x.n }; G.nx = G.nx || { t: 'idle' }; } }
  function bot(G, s) {
    const p = G.pl[s], q = G.pl[1 - s], L = acts(G, s), of = function (t) { return L.filter(function (a) { return a.t === t; }); }, val = function (c) { return Y[c].k === 'm' ? Y[c].a + (Y[c].e ? 200 : 0) : 900; };
    const score = function (o, own) { const z = o.z || ''; if (z === 'h') return -val(p.h[o.i]); if (/^m/.test(z)) { const k = +z[1], m = G.pl[k].m[o.i], v = m.pos === 's' && k !== s ? 1500 : stat(G, k, o.i)[0]; return own ? (k === s ? v : -9e3) : k === s ? -v - 5000 : v; } if (/^s/.test(z)) return +z[1] === s ? -9000 : 1000; return Y[o.c].a + (Y[o.c].e ? 150 : 0); };
    const full = function (a, own) { a = Object.assign({}, a, { p: [] }); for (let k = 0; k < 4; k++) { const w = need(G, s, a); if (!w) break; if (w.o.length < w.min) return null; if (w.sets) { a.p.push(w.sets.slice().sort(function (x, y) { const f = function (l) { return l.reduce(function (z, i) { return z + stat(G, s, i)[0]; }, 0); }; return f(x) - f(y); })[0].map(function (i) { return { z: 'm' + s, i: i }; })); continue; } if (a.t === 'sum' || a.t === 'set') { a.p.push(w.o.slice().sort(function (x, y) { return stat(G, s, x.i)[0] - stat(G, s, y.i)[0]; }).slice(0, w.min)); continue; } a.p.push(w.o.slice().sort(function (x, y) { return score(y, own) - score(x, own); }).slice(0, w.min)); } return a; };
    const best = function (k, f) { return Math.max.apply(null, [0].concat(mons(G.pl[k]).filter(function (i) { return !f || f(G.pl[k].m[i]); }).map(function (i) { return stat(G, k, i)[G.pl[k].m[i].pos === 'a' ? 0 : 1]; }))); }, mine = best(s, function (m) { return m.pos === 'a'; }), foe = best(1 - s, up), foeN = mons(q).length, bad = function (a) { return !a || a.p.some(function (l) { return l.some(function (o) { return /^[ms]\d$/.test(o.z || '') && +o.z[1] === s; }); }); };
    if (G.ask) {
      if (G.ask.k === 'dis') return of('dis').sort(function (x, y) { return val(p.h[x.i]) - val(p.h[y.i]); })[0];
      if (G.ask.k === 'trg') { const a = full({ t: 'trg' }); return !a || /_(st|des)$/.test(G.ask.e) && bad(a) ? { t: 'pass' } : a; }
      const e = G.evn || {}, last = G.ch[G.ch.length - 1]; for (const a of of('act')) { const c = a.z === 'h' ? p.h[a.i] : p.s[a.i].c, k = Y[c], my = e.s === s; if (last && last.s === s) continue; if (/^(pc|pd)$/.test(c)) return full(a); if (c === 'pe') { if (p.lp > 2000 && (last || stat(G, 1 - s, e.i)[0] >= 2300)) return full(a); continue; } if (/^(p1|p2|p3|p6)$/.test(c)) { if (c === 'p6' && p.lp <= stat(G, 1 - s, e.i)[0] / 2) continue; return full(a); } if (last) continue; if (my) continue; if (c === 'p7' && e.k === 'atk') return full(a); if ((c === 'p4' || c === 'mb') && (e.k === 'ph')) { const z = full(a); if (!bad(z)) return z; } if (c === 'md' && e.k === 'atk') { const z = full(a); if (!bad(z)) return z; } if (c === 'p5' && e.k === 'ph') return full(a); if (c === 'p8' && e.k === 'ph') return full(a); if ((c === 'pa' && mine < foe) || c === 'pb') { if (e.k === 'atk' || e.k === 'ph') return full(a); } if (c === 'p9' && e.k === 'atk' && G.nx && G.nx.d >= 0 && p.m[G.nx.d] && p.m[G.nx.d].pos === 'a') return full(a, true); void k; } return { t: 'pass' };
    }
    if (G.ph !== 'b') {
      const act1 = function (id, ok2, own) { if (ok2 === false) return null; const a = of('act').filter(function (x) { return (x.z === 'h' ? p.h[x.i] : sz(p, x.i).c) === id; })[0]; if (!a) return null; const z = full(a, own); return z && !(own ? 0 : /^(m4|m8|mb|md|p4)$/.test(id) && bad(z)) ? z : null; }; let a;
      if ((a = act1('m1')) || (a = act1('m6')) || (a = act1('m7')) || (a = act1('m9')) || (a = act1('ma')) || (a = act1('m3', sts(q).length > 1)) || (a = act1('mb')) || (a = act1('m2', foe > mine && foeN > mons(p).length)) || (a = act1('m4')) || (a = act1('m8', G.n > 1 && G.ph === 'm1')) || (a = act1('m5')) || (a = act1('mg', mons(p).length > 0)) || (a = act1('mh', !p.f)) || (a = act1('mi', !p.f)) || (a = act1('p5'))) return a;
      for (const x of of('ex')) { const c = Y[p.ex[x.i]], z = full(x), sum = z.p[0].reduce(function (n, o) { return Math.max(n, stat(G, s, o.i)[0]); }, 0); if (c.a > sum) return z; }
      const E1 = of('eff').map(function (x) { return full(x); }).filter(function (x) { return x && !bad(x); })[0]; if (E1) return E1;
      const sm = of('sum').map(function (x) { const c = Y[p.h[x.i]], n = trib(c.lv), w = mons(p).map(function (i) { return stat(G, s, i)[0]; }).sort(function (u, v) { return u - v; }).slice(0, n).reduce(function (u, v) { return Math.max(u, v); }, 0); return [x, c.a + (c.e && !n ? 250 : 0) - (n && w >= c.a - 300 ? 9e3 : 0) - n * 200, c]; }).sort(function (x, y) { return y[1] - x[1]; })[0];
      if (sm && sm[1] > 0) { const c = sm[2]; if (!/^ef_/.test(c.e) && (c.a >= foe || c.a >= 1500 && !foeN || /^es_/.test(c.e) || c.tu && mons(p).length || c.d < 1300 && c.a >= c.d)) return full(sm[0]); const st = of('set').filter(function (x) { return trib(Y[p.h[x.i]].lv) === 0; }).sort(function (x, y) { return (Y[p.h[y.i]].d + (/^ef_/.test(Y[p.h[y.i]].e) ? 1500 : 0)) - (Y[p.h[x.i]].d + (/^ef_/.test(Y[p.h[x.i]].e) ? 1500 : 0)); })[0]; if (st) return full(st); }
      if ((a = act1('me', face(p).length > 0, true)) || (a = act1('mf', face(p).length > 0, true))) return a;
      const fl = of('flip').filter(function (x) { return stat(G, s, x.i)[0] > foe || !foeN || /^ef_/.test(Y[p.m[x.i].c].e); })[0]; if (fl && G.ph === 'm1') return fl;
      const ps = of('pos').filter(function (x) { const m = p.m[x.i], v = stat(G, s, x.i); return m.pos === 'a' ? v[0] < foe && v[1] > v[0] : v[0] >= foe && v[0] > v[1] && G.ph === 'm1'; })[0]; if (ps) return ps;
      if (G.ph === 'm1' && of('ph').some(function (x) { return x.to === 'b'; }) && mons(p).some(function (i) { return p.m[i].pos === 'a' && pickAtk(i); })) return { t: 'ph', to: 'b' };
      const ss = of('sst').filter(function (x) { const c = Y[p.h[x.i]]; return c.k === 't' || c.sub === 'qui'; })[0]; if (ss) return ss; return { t: 'ph', to: 'e' };
    }
    function pickAtk(i) { const A = stat(G, s, i)[0], l = mons(q); if (!l.length || Y[p.m[i].c].e === 'direct' && l.every(function (d) { return q.m[d].pos === 's' || stat(G, 1 - s, d)[q.m[d].pos === 'a' ? 0 : 1] >= A; })) return { d: -1, v: A }; const c = l.map(function (d) { const m = q.m[d]; if (m.pos === 's') return { d: d, v: A >= 1500 ? 200 : -1 }; const v = stat(G, 1 - s, d); return m.pos === 'a' ? { d: d, v: A > v[0] ? A - v[0] + 500 : A === v[0] && mons(p).length > l.length ? 50 : -1 } : { d: d, v: A > v[1] ? 400 : -1 }; }).sort(function (x, y) { return y.v - x.v; })[0]; return c.v > 0 ? c : null; }
    let b = null; mons(p).forEach(function (i) { if (!L.some(function (a) { return a.t === 'atk' && a.i === i; })) return; const z = pickAtk(i); if (z && L.some(function (a) { return a.t === 'atk' && a.i === i && a.d === z.d; }) && (!b || z.v > b.v)) b = { v: z.v, a: { t: 'atk', i: i, d: z.d } }; }); return b ? b.a : { t: 'ph', to: 'm2' };
  }
  function view(G, s) { const o = JSON.parse(JSON.stringify(G)), p = o.pl[s], q = o.pl[1 - s]; delete o.r; q.hn = q.h.length; q.h = []; [p, q].forEach(function (x) { x.dn = x.d.length; x.xn = x.ex.length; }); p.d.sort(); q.d = []; q.ex = []; q.m.forEach(function (m) { if (m && m.pos === 's') m.c = ''; }); q.s.forEach(function (x) { if (x && !x.up) x.c = ''; }); if (q.f && !q.f.up) q.f.c = ''; if (o.ask && o.ask.s !== s) o.ask = { s: 1 - s, k: o.ask.k === 'dis' ? 'dis' : 'wait' }; (o.ch || []).forEach(function (l) { delete l.pk; }); if (o.tr) o.tr = []; hide(o, s); return o; }
  return { init: init, who: who, acts: acts, need: need, act: act, bot: bot, view: view, stat: stat, trib: trib };
})();
/* ======================== 骰獸 ========================
 * HP 120、4 張招式、能量骰 3 顆。先攻第一次少擲 1 顆；不能連續用同一招；能量夠就成功，方向對了再加效果；弱點 +20。 */
const R = (function () {
  function init(seed, decks) { const G = base('z', seed); G.f = rint(G, 2); G.t = G.f; G.pl = decks.map(function (d) { const z = Z[d.id]; return { id: d.id, hp: z.hp, mx: z.hp, mv: d.mv.slice(0, 4), dc: d.dc, lv: 0, la: -1, gd: 0, ls: 0, mo: 0, lk: -1 }; }); G.n = 1; ev(G, { t: 'first', s: G.f }); ev(G, { t: 'turn', s: G.t, n: 1 }); return G; }
  const who = function (G) { return G.win >= 0 ? [] : [G.t]; };
  const mv = function (p, i) { return Z[p.id].a[p.mv[i]]; };
  const cnt2 = function (G, s) { const p = G.pl[s]; return Math.max(1, 3 + p.lv + p.mo - p.ls - (G.n === 1 ? 1 : 0)); };
  function acts(G, s) { if (who(G).indexOf(s) < 0) return []; const p = G.pl[s], l = [0, 1, 2, 3].filter(function (i) { return i !== p.la && i !== p.lk && !(mv(p, i)[4].some(function (e) { return e[0] === 'evo'; }) && p.lv >= 2); }); return (l.length ? l : [0, 1, 2, 3].filter(function (i) { return i !== p.la; })).map(function (i) { return { t: 'mv', i: i }; }); }
  /* 擲出來的能量夠不夠：指定屬性要剛好有，無色用剩下的付 */
  function met(cost, got) { const l = got.slice(); let c = 0; for (const x of cost) { if (x === 'c') { c++; continue; } const i = l.indexOf(x); if (i < 0) return false; l.splice(i, 1); } return l.length >= c; }
  const ori = function (u) { for (let i = 0; i < 6; i++) { u -= ORW[i]; if (u < 0) return i; } return 5; };
  function act(G, s, a) {
    if (!legal(acts(G, s), a)) err('這一招現在不能用。'); const p = G.pl[s], q = G.pl[1 - s], m = mv(p, a.i), n = cnt2(G, s), f = [], got = []; ev(G, { t: 'use', s: s, n: m[0], ty: m[1], i: a.i, cost: m[2] });
    for (let k = 0; k < n; k++) { const d = p.dc[k % 3], i = rint(G, 6); f.push([k % 3, i, d[i]]); got.push.apply(got, d[i].split('')); } const o = ori(rnd(G)), ok = met(m[2], got), hit = ok && m[5].indexOf(o) >= 0; p.ls = p.mo = 0; p.lk = -1; p.la = a.i;
    ev(G, { t: 'roll', s: s, f: f, o: o, ok: ok ? 1 : 0, hit: hit ? 1 : 0 });
    if (ok) {
      const fx = m[4].concat(hit ? m[6] : []); let d = m[3]; fx.forEach(function (e) { if (e[0] === 'dmg') d += e[1]; });
      if (d > 0) { const w = Z[q.id].w === m[1]; if (w) d += 20; const g = Math.min(d, q.gd); d -= g; q.hp = Math.max(0, q.hp - d); ev(G, { t: 'dmg', s: 1 - s, d: d, we: w ? 1 : 0, g: g, ty: m[1] }); } if (m[3] || d) q.gd = 0;
      fx.forEach(function (e) { const k = e[0], v = e[1]; if (k === 'heal') { const h = Math.min(v, p.mx - p.hp); p.hp += h; ev(G, { t: 'heal', s: s, d: h }); } if (k === 'guard') { p.gd = v; ev(G, { t: 'fx', s: s, k: k, v: v }); } if (k === 'less') { q.ls = v; ev(G, { t: 'fx', s: 1 - s, k: k, v: v }); } if (k === 'more') { p.mo = v; ev(G, { t: 'fx', s: s, k: k, v: v }); } if (k === 'self') { p.hp = Math.max(0, p.hp - v); ev(G, { t: 'dmg', s: s, d: v, w: 'self' }); } if (k === 'evo') { const y = rnd(G) < .5; ev(G, { t: 'evo', s: s, ok: y ? 1 : 0, lv: p.lv + (y ? 1 : 0) }); if (y) { p.lv++; p.mx += 30; p.hp += 30; } } });
    }
    if (G.pl[0].hp <= 0 || G.pl[1].hp <= 0) end(G, q.hp <= 0 && p.hp <= 0 ? 2 : q.hp <= 0 ? s : 1 - s, 'HP 歸零'); else if (G.n >= 80) end(G, p.hp === q.hp ? 2 : p.hp > q.hp ? s : 1 - s, '回合數到上限，比 HP');
    if (G.win < 0) { G.t = 1 - s; G.n++; ev(G, { t: 'turn', s: G.t, n: G.n }); } return G;
  }
  /* 成功機率：把每顆骰子的 6 面全部列出來算 */
  const memo = {}; function odds(dc, n, cost) { const key = JSON.stringify([dc, n, cost]); if (memo[key] !== undefined) return memo[key]; let st = { '': 1 }; for (let k = 0; k < n; k++) { const d = dc[k % 3], nx = {}; Object.keys(st).forEach(function (g) { d.forEach(function (x) { const w = (g + x).split('').sort().join(''); nx[w] = (nx[w] || 0) + st[g] / 6; }); }); st = nx; } let r = 0; Object.keys(st).forEach(function (g) { if (met(cost, g.split(''))) r += st[g]; }); return memo[key] = r; }
  function bot(G, s) { const p = G.pl[s], q = G.pl[1 - s]; return acts(G, s).map(function (a) { const m = mv(p, a.i), o = odds(p.dc, cnt2(G, s), m[2]), h = m[5].reduce(function (x, i) { return x + ORW[i]; }, 0); let v = m[3] + (Z[q.id].w === m[1] && m[3] ? 20 : 0); m[4].forEach(function (e) { v += e[0] === 'heal' ? Math.min(e[1], p.mx - p.hp) : e[0] === 'self' ? -e[1] * (p.hp <= 40 ? 3 : .7) : e[0] === 'evo' ? (p.hp > 50 ? 26 : 34) : 0; }); m[6].forEach(function (e) { v += h * (e[0] === 'dmg' ? e[1] : e[0] === 'heal' ? Math.min(e[1], p.mx - p.hp) : e[0] === 'less' ? 14 : e[1] * .6); }); return [a, v * o + (m[3] >= q.hp ? o * 60 : 0)]; }).sort(function (x, y) { return y[1] - x[1]; })[0][0]; }
  function view(G) { const o = JSON.parse(JSON.stringify(G)); delete o.r; return o; }
  return { init: init, who: who, acts: acts, need: function () { return null; }, act: act, bot: bot, view: view, odds: odds, mv: mv, dice: cnt2 };
})();

/* ======================== 機台 ========================
 * 打野怪：選場地 → 3 張牌對 3 隻，打 3 回合（抓到 1 隻多 1 回合、2 隻再多 1 回合）。每回合推 1 張牌出去；速度快的先打；攻擊輪盤加威力；連打按鈕加威力；
 * 剛打過的牌會累：速度變慢、沒有輪盤。一招打到對面全部。氣條滿了就能丟球。對決：雙方各 3 張，同時推牌，兩張互打。 */
const A = (function () {
  const eff = function (t, d) { const c = CHART[t]; return c[0].indexOf(d) >= 0 ? 1.6 : c[1].indexOf(d) >= 0 ? .6 : 1; };
  const tag = function (id, b) { const m = M[id]; return { id: id, hp: Math.round(m.hp * (b || 1)), mx: Math.round(m.hp * (b || 1)), ti: 0, sp: 0, g: 0, got: 0 }; };
  function init(seed, decks, o) { const G = base('m', seed); G.vs = 1; G.n = 1; G.pk = [null, null]; G.pl = decks.map(function (d) { return { t: d.slice(0, 3).map(function (id) { return tag(id); }), sp: 0 }; }); G.wh = [wheel(G, 0), wheel(G, 1)]; ev(G, { t: 'turn', n: 1 }); return G; }
  const wheel = function (G) { return rint(G, 8); };
  /* 場地：每個場地固定看得到 2 隻，1 隻會當首領 */
  function areas(seed) { const g = { r: seed >>> 0 }; return shuf(g, [0, 1, 2, 3, 4, 5]).slice(0, 3).map(function (a) { const pool = MO.filter(function (id) { return AREA[a][1].indexOf(M[id].t) >= 0; }), pick = function (l) { return l[Math.floor(rnd(g) * l.length)]; }, gr = function () { const u = rnd(g); return u < .06 ? 6 : u < .22 ? 5 : u < .6 ? 4 : 3; }, one = function () { const w = gr(); return pick(pool.filter(function (id) { return M[id].g === w; })) || pick(pool.filter(function (id) { return M[id].g === 4; })); }; const x = one(); let y = one(); for (let i = 0; i < 9 && y === x; i++) y = one(); return { a: a, n: AREA[a][0], see: [x, y] }; }); }
  function wild(seed, ai, team) {
    const w = areas(seed)[ai] || err('沒有這個場地。'), G = base('m', seed ^ 0x51ab37); G.vs = 0; G.n = 1; G.mx = 3; G.ar = w.a; const boss = w.see[rint(G, 2)], pool = MO.filter(function (id) { return AREA[w.a][1].indexOf(M[id].t) >= 0 && M[id].g < 4; }); G.pl = [{ t: team.slice(0, 3).map(function (id) { return tag(id); }), sp: 0 }, { t: [tag(pool[rint(G, pool.length)], 1.15), tag(boss, 1.7), tag(pool[rint(G, pool.length)], 1.15)], sp: 0 }]; G.boss = 1; G.wh = [wheel(G), 0]; G.foe = nextFoe(G); ev(G, { t: 'turn', n: 1 }); return G;
  }
  const live = function (p) { return [0, 1, 2].filter(function (i) { return p.t[i] && p.t[i].hp > 0 && !p.t[i].got; }); };
  const nextFoe = function (G) { const l = live(G.pl[1]); return l.length ? l[rint(G, l.length)] : -1; };
  const spd = function (x, fl) { return M[x.id].v * (x.ti ? .55 : 1) * (x.sp === 'mega' ? 1.25 : 1) * (1 + (fl || 0) * .25); };
  const who = function (G) { return G.win >= 0 ? [] : G.vs ? [0, 1].filter(function (s) { return !G.pk[s]; }) : [0]; };
  /* 出手的輸入：i 哪張、r 輪盤停在第幾格、m 連打 0~1、q 搶先手連打 0~1、x 要不要用特別能力 */
  function acts(G, s) { if (who(G).indexOf(s) < 0) return []; if (G.ball) return [{ t: 'ball' }, { t: 'skip' }]; return live(G.pl[s]).map(function (i) { return { t: 'go', i: i }; }); }
  const num = function (v) { v = Number(v); return isFinite(v) ? Math.max(0, Math.min(1, v)) : 0; };
  /* 輪盤從哪一格開始轉每回合不同；停在第幾格由玩家決定 */
  const roul = function (x) { const l = ROUL[M[x.id].g].slice(); if (x.sp === 'mega') return l.map(function (v) { return v >= 30 ? Math.min(60, v + 15) : v; }); return l; };
  function dmg(x, y, a) { const m = M[x.id], n = M[y.id], sp = x.sp === 'mega' ? 1.25 : x.sp === 'max' ? 1.2 : 1, z = a.zz ? 2 : 1, r = a.zz || x.tr ? 0 : a.rv; return Math.max(1, Math.round((((m.ph ? m.a : m.sa) * sp + r * 1.5 + num(a.m) * 28) * z - (n.ph ? n.d : n.sd) * .55) * eff(m.t, n.t) * .62)); }
  const prep = function (G, s, a) { const p = G.pl[s], x = p.t[a.i], o = { i: a.i, m: num(a.m), q: num(a.q), rv: 0, zz: 0 }; if (a.x && M[x.id].sp && !p.sp) { p.sp = 1; if (M[x.id].sp === 'zmove') o.zz = 1; else { x.sp = M[x.id].sp; if (x.sp === 'max') { x.hp = Math.round(x.hp * 1.5); x.mx = Math.round(x.mx * 1.5); } } ev(G, { t: 'sp', s: s, i: a.i, k: M[x.id].sp }); } x.tr = x.ti; o.rv = x.ti ? 0 : roul(x)[Math.max(0, Math.min(7, Math.floor(Number(a.r) || 0)))]; return o; };
  const botIn = function (G, s, i) { const x = G.pl[s].t[i], l = roul(x), u = rnd2(G, 11 + s); const k = u < .45 ? l.indexOf(Math.max.apply(null, l)) : Math.floor(rnd2(G, 13 + s) * 8); return { t: 'go', i: i, r: k, m: .45 + rnd2(G, 17 + s) * .5, q: .5, x: G.n > 1 || M[x.id].g > 4 }; };
  function rnd2(G, k) { return rnd({ r: (G.r ^ Math.imul(k, 0x9E3779B1) ^ Math.imul(G.n, 0x85EBCA6B)) >>> 0 }); }
  function hitOne(G, s, x, o, y, j) { const e = eff(M[x.id].t, M[y.id].t), sl = !(G.vs) && s === 0 ? 0 : 0; void sl; const d = dmg(x, y, o); y.hp = Math.max(0, y.hp - d); ev(G, { t: 'dmg', s: 1 - s, i: j, d: d, e: e > 1 ? 1 : e < 1 ? -1 : 0, ko: y.hp ? 0 : 1 }); return d; }
  const show = function (G, s, x, o) { ev(G, { t: 'use', s: s, i: G.pl[s].t.indexOf(x), id: x.id, n: o.zz ? '大絕招・' + M[x.id].mv : M[x.id].mv, ty: M[x.id].t, rv: o.rv, m: o.m, tr: x.tr ? 1 : 0, zz: o.zz }); };
  const rest = function (p, i) { p.t.forEach(function (x, k) { x.ti = k === i ? 1 : 0; }); };
  function act(G, s, a) {
    if (!legal(acts(G, s), a)) err('這張牌現在不能出場。');
    if (G.vs) {
      G.pk[s] = { i: a.i, r: a.r, m: num(a.m), q: num(a.q), x: a.x ? 1 : 0 }; if (!G.pk[0] || !G.pk[1]) { ev(G, { t: 'ready', s: s }); return G; }
      const o = [0, 1].map(function (k) { return prep(G, k, G.pk[k]); }), x = [0, 1].map(function (k) { return G.pl[k].t[o[k].i]; }), v = [0, 1].map(function (k) { return spd(x[k], o[k].q); }), f = v[0] === v[1] ? rint(G, 2) : v[0] > v[1] ? 0 : 1; ev(G, { t: 'face', i: [o[0].i, o[1].i], f: f });
      [f, 1 - f].forEach(function (k) { if (x[k].hp <= 0) return; show(G, k, x[k], o[k]); hitOne(G, k, x[k], o[k], x[1 - k], o[1 - k].i); }); rest(G.pl[0], o[0].i); rest(G.pl[1], o[1].i); G.pk = [null, null]; G.n++;
      const l = [live(G.pl[0]).length, live(G.pl[1]).length], hp = [0, 1].map(function (k) { return G.pl[k].t.reduce(function (z, y) { return z + y.hp / y.mx; }, 0); }); if (!l[0] || !l[1]) end(G, !l[0] && !l[1] ? 2 : l[0] ? 0 : 1, '對手 3 張牌都倒下'); else if (G.n > 12) end(G, hp[0] === hp[1] ? 2 : hp[0] > hp[1] ? 0 : 1, '12 回合到了，比剩下的體力'); else { G.wh = [wheel(G), wheel(G)]; ev(G, { t: 'turn', n: G.n }); } return G;
    }
    if (a.t === 'skip') { G.pl[1].t[G.ball.i].got = 2; ev(G, { t: 'gone', i: G.ball.i }); G.ball = null; return step(G); }
    if (a.t === 'ball') { const y = G.pl[1].t[G.ball.i], g = M[y.id].g, u = rnd(G), cut = [.4, .72, .93]; let b = u < cut[0] ? 0 : u < cut[1] ? 1 : u < cut[2] ? 2 : 3; if (num(a.m) > .8 && b < 2) b++; const ch = Math.min(1, BALL[b][1] * ({ 2: 1.7, 3: 1.35, 4: 1, 5: .75, 6: .55 }[g]) * (y.hp ? .85 : 1.1)), safe = !G.got && G.ball.last && live(G.pl[1]).length === 0, ok = b === 3 || rnd(G) < ch || safe; ev(G, { t: 'ball', i: G.ball.i, b: b, ok: ok ? 1 : 0 }); if (ok) { y.got = 1; G.got = (G.got || 0) + 1; if (G.mx < 5) G.mx++; (G.win_ = G.win_ || []).push(y.id); } else y.got = 2; G.ball = null; return step(G); }
    const p = G.pl[0], q = G.pl[1], o = prep(G, 0, a), x = p.t[a.i], y = q.t[G.foe], bo = y ? { i: G.foe, m: .4 + rnd(G) * .4, rv: y.ti ? 0 : roul(y)[rint(G, 8)], zz: 0 } : null; if (y) y.tr = y.ti; const first = !y || spd(x, o.q) >= spd(y, 0); ev(G, { t: 'face', i: [a.i, G.foe], f: first ? 0 : 1 });
    const me = function () { if (x.hp <= 0) return; show(G, 0, x, o); live(q).forEach(function (j) { const z = q.t[j], d = hitOne(G, 0, x, o, z, j); z.g = Math.min(100, z.g + Math.round(d / z.mx * 125)); if (!z.hp) z.g = 100; }); }, you = function () { if (!y || y.hp <= 0) return; show(G, 1, y, bo); hitOne(G, 1, y, bo, x, a.i); };
    if (first) { me(); you(); } else { you(); me(); } rest(p, a.i); rest(q, G.foe); G.n++; G.phs = 1; return step(G);
  }
  /* 回合結束：有氣條滿的就先丟球；打完最後一回合，沒抓到的還有一次機會 */
  function step(G) {
    const q = G.pl[1], full = [0, 1, 2].filter(function (i) { return !q.t[i].got && q.t[i].g >= 100; }); if (full.length) { G.ball = { i: full[0] }; ev(G, { t: 'chance', i: full[0] }); return G; }
    const left = [0, 1, 2].filter(function (i) { return !q.t[i].got; }), done = G.n > G.mx || !live(G.pl[0]).length; if (!left.length) { end(G, G.got ? 0 : 1, G.got ? '抓到 ' + G.got + ' 隻' : '都跑掉了'); return G; }
    if (done) { if (!G.last && !G.got) { G.last = 1; const i = left.slice().sort(function (x, y) { return q.t[y].g - q.t[x].g; })[0]; left.forEach(function (k) { if (k !== i) q.t[k].got = 2; }); G.ball = { i: i, last: 1 }; q.t[i].got = 0; q.t[i].g = 100; ev(G, { t: 'chance', i: i, last: 1 }); return G; } end(G, G.got ? 0 : 1, G.got ? '抓到 ' + G.got + ' 隻' : '這次沒抓到'); return G; }
    G.foe = nextFoe(G); G.wh = [wheel(G), 0]; ev(G, { t: 'turn', n: G.n }); return G;
  }
  function bot(G, s) { if (G.ball) return { t: 'ball', m: 1 }; const p = G.pl[s], q = G.pl[1 - s], l = live(p), foe = G.vs ? live(q) : live(q), sc = function (i) { const x = p.t[i]; return foe.reduce(function (z, j) { return z + dmg(x, q.t[j], { m: .5, rv: x.ti ? 0 : 20 }) / q.t[j].hp - dmg(q.t[j], x, { m: .5, rv: 15 }) / x.hp * .5; }, 0) - (x.ti ? .5 : 0) + rnd2(G, 30 + i) * .4; }; return botIn(G, s, l.slice().sort(function (x, y) { return sc(y) - sc(x); })[0]); }
  function view(G, s) { const o = JSON.parse(JSON.stringify(G)); delete o.r; if (o.pk) o.pk = o.pk.map(function (x, k) { return x ? k === s ? x : { hid: 1 } : null; }); return o; }
  return { init: init, wild: wild, areas: areas, who: who, acts: acts, need: function () { return null; }, act: act, bot: bot, view: view, roul: roul, eff: eff, spd: spd };
})();

/* ======================== 牌組、收藏 ======================== */
const ENG = { p: P, y: D, z: R, m: A }, rep = function (l) { return [].concat.apply([], l.map(function (x) { return Array(x[1]).fill(x[0]); })); };
const kid = function (li, s) { return 'k' + ('0' + (li * 3 + s)).slice(-2); };
/* 起始牌組：三副，送整副 60 張。[名字, 主線, 副線, 霸主] */
const SPD = [['烈焰與大地', 2, 10, 'k52'], ['深海與森林', 4, 0, 'k53'], ['雷霆與夢境', 6, 8, 'k54'], ['黑夜與鋼鐵', 12, 14, 'k57']];
function deckP(x) { const a = LINE[x[1]][0], b = LINE[x[2]][0]; return rep([[kid(x[1], 1), 4], [kid(x[1], 2), 3], [kid(x[1], 3), 2], [kid(x[2], 1), 4], [kid(x[2], 2), 3], [kid(x[2], 3), 2], [x[3], 1], ['i1', 4], ['i2', 2], ['i3', 2], ['i4', 2], ['i6', 2], ['i7', 2], ['i9', 1], ['s1', 2], ['s2', 3], ['s3', 2], ['s5', 1], ['t1', 1], ['o1', 1], ['e' + a, 9], ['e' + b, 7]]); }
/* 半副：每種卡大約減半，30 張 */
function half(d) { const c = {}; d.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); const o = [], ks = Object.keys(c), mon = ks.filter(function (x) { return K[x].k === 'm' && !K[x].from; }); ks.forEach(function (x) { const n = K[x].k === 'en' ? Math.round(c[x] / 2) : Math.min(2, Math.ceil(c[x] / 2)); for (let i = 0; i < n; i++) o.push(x); }); while (o.length > 30) { const f = o.map(function (x, i) { return [x, i]; }).filter(function (x) { return K[x[0]].k !== 'm' && K[x[0]].k !== 'en' && cnt(o, x[0]) > 1; }), g = f.length ? f : o.map(function (x, i) { return [x, i]; }).filter(function (x) { return K[x[0]].k !== 'm' && K[x[0]].k !== 'en'; }), h = g.length ? g : o.map(function (x, i) { return [x, i]; }).filter(function (x) { return mon.indexOf(x[0]) < 0; }); if (!h.length) break; o.splice(h[h.length - 1][1], 1); } const e = ks.filter(function (x) { return K[x].k === 'en'; })[0] || 'eg'; while (o.length < 30) o.push(e); return o.slice(0, 30); }
const SY = [['夜襲突擊隊', { m: rep([['y01', 3], ['y02', 3], ['y04', 2], ['y05', 3], ['y09', 2], ['y10', 2], ['y07', 2], ['y06', 2], ['y20', 2], ['y21', 1], ['y23', 1], ['y24', 1], ['m1', 2], ['m4', 2], ['m7', 2], ['mb', 2], ['mc', 1], ['me', 1], ['m2', 1], ['p2', 2], ['p3', 1], ['p4', 1], ['p1', 1]]), x: ['x1', 'x2', 'x5', 'x6', 'x9', 'xb'] }], ['銅牆鐵壁', { m: rep([['y03', 3], ['y15', 3], ['y12', 3], ['y13', 2], ['y14', 2], ['y10', 3], ['y17', 2], ['y08', 2], ['y25', 1], ['y28', 1], ['y20', 2], ['m1', 2], ['m9', 1], ['m7', 2], ['mb', 2], ['mi', 2], ['p3', 2], ['p4', 1], ['p8', 1], ['p2', 2], ['pc', 1]]), x: ['x4', 'x7', 'x8', 'x9', 'xb', 'xa'] }], ['龍之夜', { m: rep([['y26', 2], ['y27', 1], ['y24', 1], ['y25', 1], ['y02', 3], ['y01', 3], ['y19', 2], ['y06', 2], ['y08', 2], ['y21', 2], ['y22', 2], ['y14', 2], ['y11', 1], ['m1', 2], ['m5', 1], ['m6', 2], ['m7', 1], ['mb', 1], ['mh', 1], ['md', 1], ['p5', 1], ['p7', 2], ['p2', 2], ['p9', 1], ['p6', 1]]), x: ['x3', 'x5', 'x6', 'x7', 'x9', 'xc'] }]];
const cards = function (g) { return g === 'p' ? K : g === 'y' ? Y : g === 'z' ? Z : M; }, order = function (g) { return g === 'p' ? KO : g === 'y' ? YO : g === 'z' ? ZO : MO; }, cap = function (g) { return g === 'p' ? 4 : g === 'y' ? 3 : 1; };
/* 牌組合不合規定；own(id) 回傳有幾張 */
function check(g, d, own) {
  const C = cards(g), lim = function (l, n, w) { uniq(l).forEach(function (x) { if (!C[x]) err('有不認識的卡。'); const free = g === 'p' && K[x].k === 'en'; if (!free && cnt(l, x) > n) err('「' + C[x].n + '」最多 ' + n + ' 張。'); if (!free && own(x) < cnt(l, x)) err('「' + C[x].n + '」你只有 ' + own(x) + ' 張。'); }); void w; };
  if (g === 'p') { if (!Array.isArray(d) || d.length !== 60) err('牌組要剛好 60 張，現在 ' + (d || []).length + ' 張。'); lim(d, 4); if (!d.some(function (x) { return K[x].k === 'm' && !K[x].from; })) err('至少要有 1 張基礎怪獸。'); return d.slice(); }
  if (g === 'y') { if (!d || !Array.isArray(d.m) || d.m.length < 40 || d.m.length > 60) err('主牌組要 40 到 60 張，現在 ' + ((d && d.m) || []).length + ' 張。'); const x = Array.isArray(d.x) ? d.x : []; if (x.length > 15) err('額外牌組最多 15 張。'); lim(d.m.concat(x), 3); if (d.m.some(function (c) { return Y[c].ex; })) err('融合、同步、超量怪獸要放額外牌組。'); if (x.some(function (c) { return !Y[c].ex; })) err('額外牌組只能放融合、同步、超量怪獸。'); return { m: d.m.slice(), x: x.slice() }; }
  if (g === 'z') { if (!d || !Z[d.id] || !own(d.id)) err('你還沒有這隻骰獸。'); const v = uniq((d.mv || []).map(Number)).filter(function (i) { return i >= 0 && i < 7; }); if (v.length !== 4) err('要選 4 張不同的招式。'); if (!zDiceOk(d.dc, ZO.filter(own))) err('能量骰的配置不對。'); return { id: d.id, mv: v, dc: d.dc.map(function (x) { return x.slice(); }) }; }
  if (!Array.isArray(d) || uniq(d).length !== 3) err('要選 3 張不同的機台牌。'); d.forEach(function (x) { if (!M[x]) err('有不認識的牌。'); if (!own(x) && RENT.indexOf(x) < 0) err('你還沒有「' + M[x].n + '」。'); }); return d.slice(0, 3);
}
/* 機台沒有牌可以用租借的 */
const RENT = ['m202', 'm205', 'm201'];
/* 沒有自己的牌組時用的，也是 BOT 的牌組 */
function foeDeck(g, seed) { const G = { r: (seed ^ 0x2f6e2b1) >>> 0 }; if (g === 'p') return deckP(SPD[rint(G, SPD.length)]); if (g === 'y') return SY[rint(G, SY.length)][1]; if (g === 'z') { const id = ZO[rint(G, ZO.length)]; return { id: id, mv: [0, 1, 6, [2, 3, 4, 5][rint(G, 4)]], dc: zDefault(Z[id].t) }; } const l = MO.filter(function (x) { return M[x].g < 5; }); return shuf(G, l.slice()).slice(0, 3); }
/* 補充包：每包 5 張（骰獸 1 隻）。[機率表：普通 / 稀有 / 超稀有 / 極稀有] */
const RATE = { p: [60, 28, 9.5, 2.5], y: [58, 29, 10, 3] }, DUST = [5, 15, 50, 150], MAKE = [40, 100, 300, 900];
return { TY: TY, TK: TK, WEAK: WEAK, RES: RES, CHART: CHART, LINE: LINE, K: K, KO: KO, Y: Y, YO: YO, Z: Z, ZO: ZO, M: M, MO: MO, ORI: ORI, ORW: ORW, FX: FX, ABN: ABN, MSP: MSP, ROUL: ROUL, AREA: AREA, BALL: BALL, ZF1: ZF1, ZF2: ZF2, zx: zx, zDefault: zDefault, zDiceOk: zDiceOk, ENG: ENG, SPD: SPD, SY: SY, deckP: deckP, half: half, cards: cards, order: order, cap: cap, check: check, foeDeck: foeDeck, RENT: RENT, RATE: RATE, DUST: DUST, MAKE: MAKE, uniq: uniq, cnt: cnt };
})();

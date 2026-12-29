// 西門町地圖：街道的相對位置照實際順序排列，距離經過簡化。
// 範圍：西到淡水河岸、東到延平南路、北到洛陽街與北門、南到貴陽街
const X0 = -620, X1 = 3560, Y0 = -750, Y1 = 2970, SC = .6;
// [路名, 起點, 寬, 從, 到, 徒步區]
const VS = [['環河南路', -440, 150, Y0, Y1], ['康定路', 60, 140, Y0, Y1], ['昆明街', 700, 100, Y0, Y1], ['西寧南路', 1250, 110, Y0, Y1], ['漢中街', 1800, 110, -220, 1540, 1], ['中華路一段', 2360, 200, Y0, Y1], ['延平南路', 3060, 110, Y0, Y1]];
const HS = [['洛陽街', -740, 110, -440, 2560], ['開封街二段', -330, 110, -440, X1], ['漢口街二段', 120, 110, -440, X1], ['武昌街二段', 620, 110, 200, 2360, 1], ['武昌街二段', 620, 110, -440, 200], ['武昌街一段', 620, 110, 2360, X1], ['峨眉街', 1080, 110, 200, 2360, 1], ['峨眉街', 1080, 110, -440, 200], ['成都路', 1540, 140, -440, X1], ['內江街', 2080, 100, -440, 2360], ['長沙街二段', 2460, 110, -440, X1], ['貴陽街二段', 2840, 120, -440, X1]];
const EASTN = { 開封街二段: '開封街一段', 漢口街二段: '漢口街一段', 成都路: '衡陽路', 長沙街二段: '長沙街一段', 貴陽街二段: '貴陽街一段' }, hName = (h, x) => x > 2460 && EASTN[h[0]] || h[0];
// 廣場與巷弄 [x, y, 寬, 高, 名稱, 鋪面]
const PLAZA = [[1905, 1330, 460, 215, '西門町正門口'], [1690, 1675, 620, 130, '紅樓廣場'], [612, 230, 88, 310, '頑夜toy 前廣場'], [-110, 390, 175, 232, '電影主題公園'], [-620, Y0, 185, Y1 - Y0, '淡水河岸', 'grass'], [2555, 725, 510, 355, '中山堂廣場'], [2555, -635, 510, 310, '北門廣場', 'grass'], [1900, 2175, 465, 290, '西本願寺廣場', 'grass']];
const LANE = [[466, 225, 54, 400, '美國街'], [1355, 910, 450, 50, '刺青街']];
const RECTS = [...VS.map(v => [v[1], v[3], v[2], v[4] - v[3]]), ...HS.map(h => [h[3], h[1], h[4] - h[3], h[2]]), ...PLAZA, ...LANE];
// 店門口大樓的柱子和石椅
const OBST = [[682, 426, 16, 16], [682, 474, 16, 16], [682, 522, 16, 16], [644, 420, 30, 9], [-620, Y0, 62, Y1 - Y0], [2150, 1330, 150, 92], [1965, 1381, 40, 40], [2640, 745, 340, 130], [2700, -585, 200, 100], [1960, 2215, 150, 80], [2230, 2225, 70, 70], [-80, 400, 115, 40]];
const inR = (x, y, r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
const RM = [6000, 0, 460, 300], INOB = [[6000, 30, 30, 230], [6066, 14, 108, 48], [6186, 8, 108, 52], [6346, 156, 68, 68], [6274, 278, 146, 22], [6434, 8, 26, 28], [6188, 196, 84, 22], [6316, 0, 138, 26], [6036, 282, 96, 18]];
const open1 = (x, y) => x > 5000 ? inR(x, y, [RM[0] + 4, 6, RM[2] - 8, RM[3] - 8]) && !INOB.some(r => inR(x, y, r)) : x > X0 + 8 && y > Y0 + 8 && x < X1 - 8 && y < Y1 - 8 && RECTS.some(r => inR(x, y, r)) && !OBST.some(r => inR(x, y, r));
const walk = (x, y) => open1(x - 7, y - 7) && open1(x + 7, y - 7) && open1(x - 7, y + 7) && open1(x + 7, y + 7);


const POI = {
  shop: ['頑夜toy', 628, 330], ming: ['阿町', 2060, 1450], rain: ['彩虹地景', 2060, 1610], red: ['西門紅樓', 2000, 1770], movie: ['電影街', 1040, 640],
  noodle: ['麵線攤', 1650, 1100], tea: ['手搖飲', 1884, 900], wan: ['萬年大樓', 1268, 1300], park: ['電影主題公園', 84, 470], cloth: ['潮流服飾店', 1822, 1260], artist: ['街頭藝人', 1790, 1770], mrt: ['捷運西門站 6 號出口', 2225, 1440],
  usa: ['美國街', 493, 430], tatt: ['刺青街', 1580, 935], temple: ['天后宮', 960, 1564], zsh: ['中山堂', 2810, 930], gate: ['北門', 2800, -450], river: ['淡水河岸', -540, 900], bell: ['西本願寺廣場', 2180, 2350]
};
const NPCS = [
  ['ming', { ch: 9, sc: '#ffd24d', face: 5, blush: 1, hat: '#ee4f63' }], ['artist', { ch: 12, sc: '#8ad65f', face: 4, acc: 'band', a: '#ee4f63' }], ['noodle', { ch: 17, sc: '#e08fd0', face: 0, blush: 1, acc: 'chef' }],
  ['tea', { ch: 18, sc: '#ff9a4d', face: 5, hat: '#4fb0a6' }], ['cloth', { ch: 15, sc: '#b58cff', face: 1, acc: 'glass' }], ['movie', { ch: 14, sc: '#ff6f7d', face: 0, hat: '#ffd569' }]
];

const SC2 = ['#ee6079', '#4fb0a6', '#8768be', '#f79f5c', '#6b9ae0', '#f08bb8'];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rp = a => a[rnd() * a.length | 0];
const FN = '"Chiron GoRound TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
// 街廓配置：地圖和 3D 城市共用。lot(x0, z0, x1, z1, 樓高, 臨街面)
function layout(lot) {
  seed = 11; const core = (x, z) => x > 180 && x < 2380 && z > 100 && z < 1700, HI = (x, z) => core(x, z) ? 104 + (rnd() * 4 | 0) * 32 + (rnd() < .1 ? 64 : 0) : 90 + (rnd() * 4 | 0) * 32;
  const lots = (x, w, z0, z1, ex, a = 118) => { const k = Math.max(1, Math.round(w / a)); for (let i = 0; i < k; i++) lot(x + w * i / k, z0, x + w * (i + 1) / k, z1, HI(x + w * i / k, z0), ex.replace('w', i ? '' : 'w').replace('e', i < k - 1 ? '' : 'e')); };
  const block = (x, z, w, h, ex = 'nsew') => { if (h < 200) return lots(x, w, z, z + h, ex); const t = z + h / 2; lots(x, w, z, t, ex.replace('s', '')); lots(x, w, t, z + h, ex.replace('n', '')); };
  const C = [[-290, 350], [200, 500], [800, 450], [1360, 440], [1910, 450], [2560, 500], [3170, 640]];
  for (const [x, w] of [C[0], C[1], C[2], [1360, 1000], [2560, 500], C[6]]) { lots(x, w, -940, -740, 's'); lots(x, w, 2960, 3160, 'n'); }
  for (const [x, w] of [C[0], C[1], C[2], [1360, 1000], C[6]]) block(x, -630, w, 300); // 洛陽街－開封街
  for (const i of [0, 2, 3, 4, 5, 6]) block(C[i][0], -220, C[i][1], 340); // 開封街－漢口街
  lots(200, 500, -220, -60, 'new'); lots(200, 300, -60, 120, 'sew'); lots(500, 200, -60, 120, 'se');
  block(-290, 230, 180, 390); lots(-110, 170, 230, 390, 'nes'); // 漢口街－武昌街
  lots(200, 266, 230, 425, 'new'); lots(200, 266, 425, 620, 'sew'); lots(520, 180, 540, 620, 'sew', 90);
  lots(800, 280, 230, 425, 'nw'); lot(1080, 230, 1250, 425, 296, 'ne', 'lion'); lots(800, 450, 425, 620, 'sew', 150); for (const i of [3, 4, 5, 6]) block(C[i][0], 230, C[i][1], 390);
  for (const i of [0, 1, 2, 4]) block(C[i][0], 730, C[i][1], 350); lots(1360, 440, 730, 910, 'nsew', 110); lots(1360, 440, 960, 1080, 'nsew', 110); // 武昌街－峨眉街
  for (const i of [0, 1, 3]) block(C[i][0], 1190, C[i][1], 350); lots(800, 280, 1190, 1365, 'nw'); lots(800, 120, 1365, 1540, 'sw'); lot(920, 1365, 1000, 1500, 64, '', 'temple'); lots(1000, 80, 1365, 1540, 's'); lot(1080, 1190, 1250, 1540, 340, 'nse', 'wan'); lots(1910, 450, 1190, 1330, 'nsew'); // 峨眉街－成都路
  block(2560, 1080, 500, 460); block(3170, 730, 640, 810);
  for (const i of [0, 1, 2]) block(C[i][0], 1680, C[i][1], 400); block(1360, 1680, 330, 400); lots(1690, 620, 1960, 2080, 'ns'); lots(2310, 50, 1680, 2080, 'es'); // 成都路以南
  for (const i of [0, 1, 2]) block(C[i][0], 2180, C[i][1], 280); block(1360, 2180, 540, 280); block(2560, 1680, 500, 780); block(3170, 1680, 640, 780);
  for (const [x, w] of [C[0], C[1], C[2], [1360, 1000], C[5], C[6]]) block(x, 2570, w, 270);
}
// 這個點在哪條街上
function streetOf(x, y) { const p = PLAZA.find(q => inR(x, y, q)) || LANE.find(q => inR(x, y, q)); if (p) return p[4]; const H = HS.filter(h => y >= h[1] && y <= h[1] + h[2] && x >= h[3] && x <= h[4]), V = VS.filter(v => x >= v[1] && x <= v[1] + v[2] && y >= v[3] && y <= v[4]), h = H.find(q => q[5]) || H[0], v = V.find(q => q[5]) || V[0]; return h && !(v && v[5] && !h[5]) ? hName(h, x) : v ? v[0] : ''; }
let map = null;
function buildMap() {
  map = map || document.createElement('canvas'); map.width = (X1 - X0) * SC; map.height = (Y1 - Y0) * SC; const c = map.getContext('2d'); c.scale(SC, SC); c.translate(-X0, -Y0); c.lineJoin = 'round';
  const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, T = (t, x, y, s, f, o) => { c.font = `900 ${s}px ${FN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (o) { c.strokeStyle = o; c.lineWidth = s * .28; c.strokeText(t, x, y); } c.fillStyle = f; c.fillText(t, x, y); };
  R(X0, Y0, X1 - X0, Y1 - Y0, '#cbbfb6'); const RF = ['#efe3d0', '#e6cfae', '#d8d3da', '#bcd4e6', '#ebc3b6', '#d59c86', '#f0d893', '#bfdccd'];
  layout((x0, z0, x1, z1, h, ex, k) => { const f = rp(RF); R(x0, z0, x1 - x0, z1 - z0, '#a8988f'); R(x0 + 4, z0 + 4, x1 - x0 - 8, z1 - z0 - 8, f); R(x0 + 4, z0 + 4, x1 - x0 - 8, 7, 'rgba(255,255,255,.4)'); if (x1 - x0 > 60) { R(x0 + 20, z0 + 24, 26, 20, 'rgba(70,50,60,.2)'); R(x0 + 16, z0 + 18, 26, 20, '#f5efe8'); } });
  const road = (x, y, w, h, p) => R(x, y, w, h, p ? '#f3e6d6' : '#8f93a6'); for (const ped of [0, 1]) { VS.forEach(v => !!v[5] === !!ped && road(v[1], v[3], v[2], v[4] - v[3], ped)); HS.forEach(h => !!h[5] === !!ped && road(h[3], h[1], h[4] - h[3], h[2], ped)); }
  c.strokeStyle = '#ffe9a0'; c.lineWidth = 5; c.setLineDash([26, 24]); VS.forEach(v => { if (v[5]) return; c.beginPath(); c.moveTo(v[1] + v[2] / 2, v[3]); c.lineTo(v[1] + v[2] / 2, v[4]); c.stroke(); }); HS.forEach(h => { if (h[5]) return; c.beginPath(); c.moveTo(h[3], h[1] + h[2] / 2); c.lineTo(h[4], h[1] + h[2] / 2); c.stroke(); }); c.setLineDash([]);
  PLAZA.forEach(p => R(p[0], p[1], p[2], p[3], p[5] ? '#a8d69a' : '#f6e8d2')); LANE.forEach((p, i) => R(...p.slice(0, 4), i ? '#d9c9ee' : '#ffd9c2')); R(X0, Y0, 70, Y1 - Y0, '#7cc4e8');
  ['#ee6079', '#f79f5c', '#ffd569', '#3da35d', '#6b9ae0', '#7a4bb5'].forEach((k, i) => R(1950, 1553 + i * 19, 300, 19, k));
  R(520, 236, 92, 304, '#4a4a58'); R(526, 242, 80, 292, '#e4e4e8'); R(612, 230, 88, 310, '#b9b8c0'); c.lineWidth = 5; c.strokeStyle = '#fff'; for (const r of [12, 26, 40]) { c.beginPath(); c.arc(660, 322, r, 0, 7); c.stroke(); } R(530, 250, 74, 160, '#2a2f55'); T('頑', 567, 298, 60, '#ffd569'); T('夜', 567, 362, 60, '#ffd569'); R(1760, 1836, 480, 80, '#c9604c'); c.fillStyle = '#d97a64'; c.beginPath(); c.arc(2000, 1862, 78, 0, 7); c.fill(); R(2640, 745, 340, 130, '#cdb48a'); R(2700, -585, 200, 100, '#c4705a'); R(1960, 2215, 150, 80, '#7a6a62'); R(2230, 2225, 70, 70, '#8a7466'); R(920, 1365, 80, 175, '#d9503f'); R(2150, 1332, 150, 90, '#5b8fe0'); T('捷運', 2225, 1378, 46, '#fff');
  VS.forEach(v => [-520, 400, 900, 1400, 1950, 2700].forEach(y => { if (y < v[3] || y > v[4]) return; [...v[0]].forEach((q, i) => T(q, v[1] + v[2] / 2, y + (i - v[0].length / 2) * 36, 32, v[5] ? '#8c6a5a' : '#fff', v[5] ? '#fff' : '#6b6f84')); })); HS.forEach(h => [-150, 450, 1020, 1580, 2130, 2810, 3360].forEach(x => { if (x < h[3] || x > h[4]) return; T(hName(h, x), x, h[1] + h[2] / 2, 32, h[5] ? '#8c6a5a' : '#fff', h[5] ? '#fff' : '#6b6f84'); }));
}

// 導航：20px 網格上的廣度優先搜尋
const G = 20, GW = (X1 - X0) / G | 0, GH = (Y1 - Y0) / G | 0; let okc = null; const fields = {};
function grid() { if (!okc) { okc = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) okc[j * GW + i] = walk(X0 + i * G + 10, Y0 + j * G + 10) ? 1 : 0; } return okc; }
function near(x, y) { const g = grid(); let b = -1, d = 1e9; x -= X0; y -= Y0; const ci = x / G | 0, cj = y / G | 0; for (let j = Math.max(0, cj - 4); j <= Math.min(GH - 1, cj + 4); j++) for (let i = Math.max(0, ci - 4); i <= Math.min(GW - 1, ci + 4); i++) if (g[j * GW + i]) { const e = (i * G + 10 - x) ** 2 + (j * G + 10 - y) ** 2; if (e < d) { d = e; b = j * GW + i; } } return b; }
function field(x, y) {
  const g = grid(), s = near(x, y); if (s < 0) return null; if (fields[s]) return fields[s];
  const D = new Int32Array(GW * GH).fill(1e8), q = [s]; D[s] = 0;
  for (let k = 0; k < q.length; k++) { const p = q[k], i = p % GW; for (const n of [i ? p - 1 : -1, i < GW - 1 ? p + 1 : -1, p - GW, p + GW]) if (n >= 0 && n < D.length && g[n] && D[n] > 1e7) { D[n] = D[p] + 1; q.push(n); } }
  const ks = Object.keys(fields); if (ks.length > 12) delete fields[ks[0]]; return fields[s] = D;
}
function path(fx, fy, tx, ty, max = 1200) {
  const D = field(tx, ty); let p = near(fx, fy); const out = []; if (!D || p < 0 || D[p] > 1e7) return out; let last = 0;
  while (D[p] > 0 && out.length < max) {
    const i = p % GW, j = p / GW | 0; let b = p, bd = D[p];
    for (const [a, e] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) { if (i + a < 0 || i + a >= GW || j + e < 0 || j + e >= GH) continue; const n = p + a + e * GW; if (a && e && !(okc[p + a] && okc[p + e * GW])) continue; if (D[n] < bd) { bd = D[n]; b = n; } }
    if (b === p) break; p = b; out.push([X0 + p % GW * G + 10, Y0 + (p / GW | 0) * G + 10]);
  } return out;
}
// 行人走得到的地方：徒步區、廣場、巷弄、人行道、路口
const PR = [...VS.filter(v => v[5]).map(v => [v[1], v[3], v[2], v[4] - v[3]]), ...HS.filter(h => h[5]).map(h => [h[3], h[1], h[4] - h[3], h[2]]), ...PLAZA, ...LANE];
const VR = VS.filter(v => !v[5]), HR = HS.filter(h => !h[5]), onV = (v, x, y) => x >= v[1] && x <= v[1] + v[2] && y >= v[3] && y <= v[4], onH = (h, x, y) => y >= h[1] && y <= h[1] + h[2] && x >= h[3] && x <= h[4];
function side(x, y) { if (!walk(x, y)) return false; if (PR.some(r => inR(x, y, r))) return true; const v = VR.find(v => onV(v, x, y)), h = HR.find(h => onH(h, x, y)); if (v && h) return true; return v ? x - v[1] < 24 || v[1] + v[2] - x < 24 : h ? y - h[1] < 24 || h[1] + h[2] - y < 24 : false; }
function randSpot(cx, cy, r0, r1) { // 給座標就在附近找，沒給就以西門町核心為主
  for (let i = 0; i < 4000; i++) { let x, y; if (cx !== undefined) { const a = Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0); x = cx + Math.sin(a) * r; y = cy + Math.cos(a) * r; } else if (Math.random() < .62) { x = Math.random() * 2540; y = 70 + Math.random() * 1980; } else { x = X0 + Math.random() * (X1 - X0); y = Y0 + Math.random() * (Y1 - Y0); } if (side(x, y)) return [x, y]; } return cx !== undefined ? randSpot() : [2060, 1500];
}

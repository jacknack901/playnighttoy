// 圖像與商品資料。所有角色、作品名稱都是原創。
const INK = '#5c3d55';
const svg = (inner, w = 100, h = 130) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}" aria-hidden="true">${inner}</svg>`;

const mixK = (k, t, q) => { const n = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), a = n(k), b = n(q); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
// 史萊姆頭像（SVG）。o = { sc 身體色, face 表情, blush, acc/a 配件, cap 店長黑帽 }
function chibi(o) {
  const k = o.sc || o.h, L = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`, a = o.a || '#ee6079', id = 'g' + k.slice(1), dk = mixK(k, .32, '#1f57a8'), lt = mixK(k, .22, '#ffffff'), F = o.sad ? 3 : o.face === undefined ? 0 : o.face, E = '#25262a';
  const acc = {
    hat: `<path d="M20 33Q20 2 50 2Q80 2 80 33Q50 24 20 33Z" fill="${a}" ${L}/><path d="M16 36Q50 20 88 34Q92 41 84 42Q50 30 20 42Q12 42 16 36Z" fill="${a}" ${L}/><circle cx="50" cy="4" r="4" fill="#fff" ${L}/>`,
    ears: `<path d="M20 34L16 0L44 17ZM80 34L84 0L56 17Z" fill="${k}"/><path d="M24 25L22 9L36 17ZM76 25L78 9L64 17Z" fill="#ffc2cf"/>`,
    band: `<path d="M18 36Q50 20 82 36L83 44Q50 29 17 44Z" fill="${a}" ${L}/><path d="M82 38L98 32L96 47Z" fill="${a}" ${L}/>`,
    helm: `<path d="M10 66Q4 4 50 3Q96 4 90 66L80 64Q82 32 50 31Q18 32 20 64Z" fill="${a}" ${L}/><path d="M50 4V30" stroke="#fff" stroke-width="7"/>`,
    chef: `<path d="M28 27V12Q14 4 28 -3Q38 -11 50 -3Q62 -11 72 -3Q86 4 72 12V27Q50 20 28 27Z" fill="#fff" ${L}/>`,
    bow: `<path d="M50 14L30 3V26ZM50 14L70 3V26Z" fill="${a}" ${L}/><circle cx="50" cy="14" r="5" fill="${a}" ${L}/>`,
    gog: `<rect x="18" y="24" width="64" height="15" rx="8" fill="${a}" ${L}/><circle cx="38" cy="31" r="9" fill="#bff1f5" ${L}/><circle cx="62" cy="31" r="9" fill="#bff1f5" ${L}/>`,
    crown: `<path d="M28 23L23 -1L39 10L50 -4L61 10L77 -1L72 23Q50 15 28 23Z" fill="#ffcf3a" ${L}/>`,
    glass: `<circle cx="35" cy="53" r="11" fill="rgba(255,255,255,.25)" ${L}/><circle cx="65" cy="53" r="11" fill="rgba(255,255,255,.25)" ${L}/><path d="M46 53H54" ${L}/>`
  }[o.acc] || '';
  const cap = o.cap ? '<path d="M20 38Q18 4 50 3Q74 4 80 27Q84 32 98 38Q103 47 92 47Q86 47 82 42Q52 24 20 38Z" fill="#2a2b2b"/>' : '';
  const mouth = [`<path d="M43 59H57" stroke="${E}" stroke-width="1.700" stroke-linecap="round"/>`, `<path d="M42 57L50 62.500L58 57" fill="none" stroke="${E}" stroke-width="1.800"/>`, `<path d="M42 56L58 56.500Q59 68 50 68Q41 68 42 56Z" fill="${E}"/><ellipse cx="50" cy="65.500" rx="4.500" ry="2.200" fill="#ff8496"/>`, `<path d="M42 61Q47 55 52 59Q56 62.500 59 60" fill="none" stroke="${E}" stroke-width="1.700" stroke-linecap="round"/>`, `<path d="M41 56V63M41 59.500H59M59 56V63" stroke="${E}" stroke-width="1.500"/>`, `<path d="M43.500 57Q50 64 56.500 57" fill="none" stroke="${E}" stroke-width="1.700" stroke-linecap="round"/>`][F];
  const md = mixK(k, .2, '#ffffff'), B = 'b' + k.slice(1);
  return `<g><defs><linearGradient id="${id}" x1="0" y1=".7" x2="1" y2=".2"><stop offset="0" stop-color="${dk}"/><stop offset=".45" stop-color="${md}"/><stop offset="1" stop-color="${lt}"/></linearGradient><filter id="${B}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter></defs>
<g opacity=".94"><path d="M84 88Q92 100 104 97Q112 96 108 102Q100 114 86 112Z" fill="${lt}"/><path d="M50 13C74 13 83 31 83.500 52C84 72 92 86 95 104C98 121 84 124 74 121C68 127 56 126 50 121C44 126 32 127 26 121C16 124 2 121 5 104C8 86 16 72 16.500 52C17 31 26 13 50 13Z" fill="url(#${id})"/></g>
<path d="M25 60Q21 34 42 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85" filter="url(#${B})"/><path d="M77 44Q79 66 85 84" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65" filter="url(#${B})"/><ellipse cx="66" cy="108" rx="13" ry="7" fill="#fff" opacity=".28" filter="url(#${B})"/>
<path d="M22 78Q26 98 42 95Q51 92 46 86Q36 88 31 76" fill="${md}" stroke="${dk}" stroke-width="1.300" stroke-linecap="round"/><circle cx="60" cy="88" r="1.800" fill="none" stroke="#fff" stroke-width=".8" opacity=".7"/><circle cx="67" cy="78" r="1.200" fill="none" stroke="#fff" stroke-width=".7" opacity=".7"/>${o.blush ? `<ellipse cx="25" cy="61" rx="7" ry="6" fill="#ff8fa8" opacity=".85" filter="url(#${B})"/><ellipse cx="75" cy="61" rx="7" ry="6" fill="#ff8fa8" opacity=".85" filter="url(#${B})"/>` : ''}
<ellipse cx="37.500" cy="51" rx="5" ry="${F === 1 ? 2 : 3}" fill="${E}" ${F === 1 ? 'transform="rotate(16 37.5 51)"' : ''}/><ellipse cx="62.500" cy="51" rx="5" ry="${F === 1 ? 2 : 3}" fill="${E}" ${F === 1 ? 'transform="rotate(-16 62.5 51)"' : ''}/>${mouth}${acc}${cap}</g>`;
}
const chibiSvg = o => svg(`<g transform="translate(6 10) scale(.88)">${chibi(o)}</g>`);
const base = c => `<ellipse cx="50" cy="123" rx="38" ry="7" fill="${INK}"/><ellipse cx="50" cy="120" rx="38" ry="7" fill="${c}" stroke="${INK}" stroke-width="2"/>`;

const SERIES = [
  { n: '星砂忍者隊', c: '#6b9ae0' }, { n: '深海料理王', c: '#4fb0a6' }, { n: '月球郵差', c: '#ee6079' }, { n: '貓咪機動隊', c: '#f79f5c' }
];
const FIG = [
  [0, '疾風', { sc: '#6b78f0', face: 1, acc: 'band', a: '#ee6079' }, '靛藍色、綁紅頭帶'],
  [0, '小沙', { sc: '#ff9cc4', face: 5, blush: 1, acc: 'bow', a: '#ffd569' }, '粉紅色、黃色蝴蝶結'],
  [0, '夜鴉師父', { sc: '#c9d0de', face: 0, acc: 'glass' }, '灰白色、戴眼鏡'],
  [1, '阿鯛主廚', { sc: '#ff9a7d', face: 2, acc: 'chef' }, '珊瑚橘色、戴高廚師帽'],
  [1, '章魚妹', { sc: '#f2566b', face: 5, blush: 1, acc: 'bow', a: '#ffffff' }, '紅色、白色蝴蝶結'],
  [1, '鯊魚評審', { sc: '#7f9cb8', face: 4, acc: 'crown' }, '灰藍色、戴皇冠'],
  [2, '波波', { sc: '#f5c451', face: 5, acc: 'hat', a: '#ee4f63' }, '黃色、戴紅色郵差帽'],
  [2, '露娜站長', { sc: '#c7a4ff', face: 0, blush: 1, acc: 'hat', a: '#5f8fe8' }, '淡紫色、戴藍色帽子'],
  [2, '零號太空人', { sc: '#8fe0e0', face: 4, acc: 'helm', a: '#e3ebf2' }, '薄荷色、戴太空頭盔'],
  [3, '橘子隊長', { sc: '#ff9c3d', face: 2, acc: 'ears' }, '橘色、有貓耳朵'],
  [3, '黑糖', { sc: '#8a5f74', face: 3, blush: 1, acc: 'ears' }, '深咖啡紫色、有貓耳朵'],
  [3, '布丁技師', { sc: '#ffe07a', face: 1, acc: 'gog', a: '#b0785a' }, '布丁黃色、戴護目鏡']
];
const TOPS = [ // 攻 防 速 耐，總和都是 28：各有所長，沒有弱的
  ['雷牙龍', '#ffd569', '#8768be', [9, 5, 8, 6], 3], ['赤焰鳳', '#ee6079', '#ffb02e', [8, 5, 9, 6], 6], ['玄鐵龜', '#3f6b52', '#1f2f2a', [5, 10, 4, 9], 4],
  ['疾風隼', '#7accdf', '#ffffff', [7, 4, 10, 7], 5], ['深海鯊', '#6b9ae0', '#a9e0e4', [9, 7, 7, 5], 3], ['白銀狼', '#dfe6ea', '#5b7c99', [7, 7, 7, 7], 6],
  ['幻月狐', '#f08bb8', '#ffe3f6', [6, 6, 8, 8], 7], ['裂地犀', '#d9a878', '#ffd9a8', [10, 8, 5, 5], 4], ['不滅星', '#ff7a2e', '#5c3d55', [5, 7, 6, 10], 8]
];
function topArt(i) {
  const [, a, b, , k] = TOPS[i]; let bl = '';
  for (let j = 0; j < k; j++) bl += `<path transform="rotate(${j * 360 / k} 50 50)" d="M50 4Q${64 + k} 6 ${66 + (8 - k) * 2} 24L62 34L44 26Z" fill="${j % 2 && k > 4 ? b : a}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  return `<circle cx="50" cy="50" r="36" fill="#8f97a6" stroke="${INK}" stroke-width="2.4"/><circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="30 200" opacity=".8"/>${bl}<circle cx="50" cy="50" r="23" fill="${b}" stroke="${INK}" stroke-width="2.4"/><circle cx="50" cy="50" r="15" fill="${a}" stroke="${INK}" stroke-width="2.4"/><path d="M50 40L53 47L60 47L54.500 52L57 59L50 55L43 59L45.500 52L40 47L47 47Z" fill="#fff"/>`;
}
const L2 = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`;
const blind = c => `<path d="M20 34L56 26L84 38V112L48 124L20 110Z" fill="${c}" ${L2}/><path d="M20 34L48 46V124L20 110Z" fill="#000" opacity=".2"/><path d="M20 34L56 26L84 38L48 46Z" fill="#fff" opacity=".45"/><text x="66" y="98" font-size="44" font-weight="900" font-family="sans-serif" fill="#fff" text-anchor="middle" transform="skewY(-14) translate(0 16)">?</text>`;
const cat = (c, d = '') => `<path d="M22 62L16 20L42 36H58L84 20L78 62Z" fill="${c}" ${L2}/><ellipse cx="50" cy="96" rx="32" ry="27" fill="${c}" ${L2}/><ellipse cx="50" cy="60" rx="35" ry="29" fill="${c}" ${L2}/><ellipse cx="50" cy="101" rx="18" ry="17" fill="#fff3da"/><circle cx="37" cy="58" r="5" fill="${INK}"/><circle cx="63" cy="58" r="5" fill="${INK}"/><path d="M46 66H54L50 71ZM43 75Q47 77 50 72Q53 77 57 75" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M12 62H26M12 70L26 67M88 62H74M88 70L74 67M50 32V42M41 34V41M59 34V41" stroke="${INK}" stroke-width="2.4"/>${d}`;
const robot = `${base('#ffd569')}<path d="M30 92H46V118H26ZM54 92H70L74 118H54Z" fill="#8768be" ${L2}/><rect x="28" y="54" width="44" height="42" rx="6" fill="#fff" ${L2}/><path d="M10 54H28V74H10ZM72 54H90V74H72Z" fill="#ee6079" ${L2}/><path d="M12 74H24V98H12ZM76 74H88V98H76Z" fill="#dfe6ea" ${L2}/><circle cx="50" cy="74" r="9" fill="#ffd569" ${L2}/><path d="M30 24L26 4L42 16H58L74 4L70 24V48H30Z" fill="#f79f5c" ${L2}/><path d="M35 30H65V40H35Z" fill="#29d3d8" ${L2}/>`;
const PRIZE = {
  A: ['橘子隊長 巨型雕像', svg(`${base('#ffd569')}<path d="M22 84Q2 104 10 120L90 120Q98 104 78 84Z" fill="#ee6079" ${L2}/><g transform="translate(5 -2) scale(.9)">${chibi({ ...FIG[9][2] })}</g><path d="M80 98L95 20L99 21L86 100Z" fill="#dfe6ea" ${L2}/>`)],
  B: ['貓型機甲 可動模型', svg(robot)],
  C: ['抱抱虎斑 大絨毛', svg(cat('#f3a552'))],
  D: ['貓咪機動隊 小夜燈', svg(`<path d="M24 112H76V122H24Z" fill="#9a684a" ${L2}/><path d="M28 112V60L24 34L42 46H58L76 34L72 60V112Z" fill="#fff1a8" ${L2}/><circle cx="42" cy="68" r="4" fill="${INK}"/><circle cx="58" cy="68" r="4" fill="${INK}"/><path d="M44 78Q50 84 56 78" fill="none" ${L2}/>`)],
  E: ['隊徽毛巾', svg(`<path d="M22 26H78V116H22Z" fill="#a9e0e4" ${L2}/><path d="M22 38H78V44H22ZM22 100H78V106H22Z" fill="#4fb0a6"/><circle cx="50" cy="72" r="17" fill="#f79f5c" ${L2}/><path d="M37 62L36 50L46 57H54L64 50L63 62Z" fill="#f79f5c" ${L2}/>`)],
  F: ['貓掌玻璃杯', svg(`<path d="M24 32H76L70 116H30Z" fill="#d4f3f6" ${L2}/><path d="M27 58H73L69 114H31Z" fill="#f3a552" opacity=".8"/><circle cx="50" cy="88" r="10" fill="#fff"/><circle cx="37" cy="73" r="5" fill="#fff"/><circle cx="50" cy="68" r="5" fill="#fff"/><circle cx="63" cy="73" r="5" fill="#fff"/>`)],
  G: ['隊員壓克力吊飾', svg(`<circle cx="50" cy="20" r="11" fill="none" ${L2}/><rect x="22" y="32" width="56" height="84" rx="12" fill="#ffd6e0" ${L2}/><g transform="translate(23 42) scale(.54)">${chibi(FIG[10][2])}</g>`)],
  H: ['角色貼紙組', svg(`<rect x="16" y="36" width="54" height="74" rx="4" fill="#ffd569" ${L2} transform="rotate(-9 43 73)"/><rect x="32" y="34" width="54" height="78" rx="4" fill="#fff" ${L2}/><circle cx="47" cy="54" r="9" fill="#ee6079"/><circle cx="71" cy="54" r="9" fill="#4fb0a6"/><path d="M59 72L63 82L74 82L65 89L69 100L59 93L49 100L53 89L44 82L55 82Z" fill="#ffb02e"/>`)],
  L: ['最後賞 黃金隊長', svg(`${base('#ee6079')}<path d="M22 84Q2 104 10 120L90 120Q98 104 78 84Z" fill="#fff" ${L2}/><g transform="translate(5 -2) scale(.9)">${chibi({ sc: '#ffcf3a', face: 2, acc: 'crown' })}</g>`)]
};
const PRICE = { f: 160, b: 80, t: 120 };
function itemOld(id) {
  const k = id[0], i = id.slice(1);
  if (k === 'f') { const f = FIG[i]; return { n: f[1] + ' 公仔', sub: SERIES[f[0]].n, art: svg(base(SERIES[f[0]].c) + `<g transform="translate(9 14) scale(.82)">${chibi(f[2])}</g>`), pr: PRICE.f, hint: f[3], s: f[0] }; }
  if (k === 'b') return { n: SERIES[i].n + ' 盲盒', sub: '隨機一款公仔', art: svg(blind(SERIES[i].c)), pr: PRICE.b };
  if (k === 't') return { n: TOPS[i][0] + ' 陀螺', sub: '戰鬥陀螺', art: svg(topArt(+i), 100, 100), pr: PRICE.t };
  return { n: PRIZE[i][0], sub: i === 'L' ? '最後賞' : i + '賞', art: PRIZE[i][1], big: 'ABCL'.includes(i) };
}
const _img = {};
function img(key, s) { if (!_img[key]) { const m = _img[key] = new Image(); m.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); } return _img[key]; }

// 街上的行人（畫布）
function person(c, x, y, o, dir, step, carry) {
  const s = Math.sin(step) * 4, bob = Math.abs(Math.sin(step)) * 1.5, side = dir === 'l' || dir === 'r', back = dir === 'u';
  c.save(); c.translate(x, y); if (dir === 'l') c.scale(-1, 1);
  c.lineWidth = 1.8; c.strokeStyle = INK; c.lineJoin = 'round';
  c.fillStyle = 'rgba(42,24,54,.24)'; c.beginPath(); c.ellipse(3, 1, 14, 5, 0, 0, 7); c.fill();
  c.fillStyle = o.p || '#7382b5';
  for (const [a, d] of [[-6, s], [1, -s]]) { c.beginPath(); c.roundRect(a + (side ? d * .8 : 0), -13 + (side ? 0 : d * .4), 6.5, 13, 2); c.fill(); c.stroke(); }
  c.translate(0, -bob);
  if (carry && back) c.drawImage(carry, -15, -66, 30, 39);
  c.fillStyle = o.c; c.beginPath(); c.roundRect(-10, -30, 20, 20, 6); c.fill(); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.roundRect(3, -29, 6, 18, 4); c.fill();
  c.fillStyle = o.c; c.beginPath(); c.roundRect(-13.5, -27 + s * .4, 5.5, 13, 3); c.fill(); c.stroke();
  if (!side) { c.beginPath(); c.roundRect(8, -27 - s * .4, 5.5, 13, 3); c.fill(); c.stroke(); }
  c.fillStyle = back ? o.h : o.sk || '#ffd9b8'; c.beginPath(); c.ellipse(0, -41, 14.500, 13.5, 0, 0, 7); c.fill(); c.stroke();
  if (!back) {
    c.fillStyle = INK; const e = side ? [4, 10] : [-5, 5];
    for (const q of e) { c.beginPath(); c.ellipse(q, -38, 1.9, 2.8, 0, 0, 7); c.fill(); }
    c.fillStyle = o.h; c.beginPath(); c.moveTo(-15, -38); c.quadraticCurveTo(-17, -57, 0, -57); c.quadraticCurveTo(17, -57, 15, -40);
    c.quadraticCurveTo(9, -42, 7, -47); c.quadraticCurveTo(-4, -43, -9, -46); c.quadraticCurveTo(-10, -40, -15, -38); c.fill(); c.stroke();
    if (side) { c.beginPath(); c.moveTo(-15, -40); c.lineTo(-12, -30); c.lineTo(-4, -34); c.lineTo(-6, -46); c.fill(); }
  }
  if (o.hat) { c.fillStyle = o.hat; c.beginPath(); c.arc(0, -48, 13.5, Math.PI, 0); c.fill(); c.stroke(); c.beginPath(); c.roundRect(side ? -13 : -15, -50, side ? 34 : 30, 5, 2); c.fill(); c.stroke(); }
  if (carry && !back) { if (dir === 'l') c.scale(-1, 1); c.drawImage(carry, side ? (dir === 'l' ? -27 : -3) : -15, -40, 30, 39); }
  c.restore();
}
const LOOKS = ['#5b4656', '#85583f', '#9a684a', '#8f97a6', '#e3a06c', '#8768be'], WEAR = ['#ee6079', '#4fb0a6', '#ffd569', '#6b9ae0', '#fff', '#f79f5c', '#f08bb8', '#3f6b52', '#8fd0e8'];
// 居民的顏色：藍色留給店長
const RESID = ['#5fd6a2', '#ff8fb0', '#ffc93c', '#b58cff', '#ff9a4d', '#ff6f7d', '#a8e05f', '#f3b6ff', '#ffd9a8', '#c9d3e6', '#e08fd0', '#8fdcc0', '#f0e06a'];
const pick = a => a[Math.random() * a.length | 0];
const look = () => ({ ch: pick([1, 2, 5, 8, 9, 11, 13, 14, 15, 17, 18, 23]), sc: pick(RESID), face: Math.random() * 6 | 0, blush: Math.random() < .4, h: pick(LOOKS), c: pick(WEAR), p: pick(['#7382b5', '#5b4656', '#8a6b52', '#dfe6ea']), sk: pick(['#ffd9b8', '#f2c199', '#d99f74']), hat: Math.random() < .22 ? pick(WEAR) : 0 });

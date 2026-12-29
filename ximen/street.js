// 街頭系統：操作、鏡頭、行人、車流、HUD
const cv = $('#world');
let R3, vw, vh, keys = {}, goal = null, stick = null, look2 = null, camYaw = -1.57, camPit = .27, camD = 92, lastLook = 0, moving = 0, step = 0, cur = null, T0 = 0, sp = 0, head = -1.57, frames = 0, slow = 0, rt = [], rtK = '', area = '', enter = 0, me3, bike3, held = null, spMax = 0;
const coins = [], peds = [], cars = [], fl = [], inside = () => S.x > 5000;
const stop = () => { keys = {}; goal = null; stick = null; look2 = null; padKnob(0, 0); };
const padKnob = (x, y) => { const p = $('#pad'); if (p) { p.lastElementChild.style.transform = `translate(${x}px,${y}px)`; p.classList.toggle('on', !!(x || y)); } };
let goalTap = 0, tapRing = null;
const adiff = (a, b) => { let d = (a - b) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; };
function banner(a, b) { const e = $('#ban'); e.innerHTML = `<b>${a}</b><span>${b}</span>`; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => e.hidden = true, 3400); }
function setCarry() { if (held) { me3.q.remove(held); held = null; } if (me3 && S.carry && S.inv[S.carry]) { held = toy3(S.carry); const big = item(S.carry).big; held.traverse(o => { if (o.geometry === poolG) o.visible = false; }); held.scale.setScalar(S.carry[0] === 'g' ? .5 : big ? .62 : .5); held.position.set(me3.ch ? me3.hx : 0, me3.ch ? me3.top - .6 : S.wear.head ? 24.500 : 20.300, 0); me3.q.add(held); } if (me3) { me3.hold = !!held; raise(me3, !!held); } }
const fame = () => Math.min(5, perk('star') + fame0()), fame0 = () => !S.carry ? 0 : S.carry[0] === 'g' ? 5 : S.carry[0] === 'k' ? { A: 5, L: 5, B: 4, C: 3 }[S.carry[1]] || 1 : S.carry[0] === 'm' ? S.carry.endsWith('_6') ? 3 : 1 : { kA: 5, kL: 5, kB: 4, kC: 3 }[S.carry] || (S.carry[0] === 'f' ? 2 : 1);

const addCoin = () => { const [x, y] = randSpot(), r = Math.random(); coins.push({ x, y, v: r < .12 ? 50 : r < .45 ? 10 : 5 }); };
const carSets = []; let dust, bikes, flame, chev, beam, carM, carI, cupM;
function size() { vw = innerWidth; vh = innerHeight; R3.setPixelRatio(Math.min(COARSE ? 1.5 : 2, devicePixelRatio || 1) * (slow ? .7 : 1)); R3.setSize(vw, vh, false); cam.aspect = vw / vh; cam.fov = vw < vh ? 68 : 56; cam.updateProjectionMatrix(); }
function initStreet() {
  R3 = new T3.WebGLRenderer({ canvas: cv, antialias: !COARSE, powerPreference: 'high-performance' }); R3.shadowMap.enabled = true; R3.shadowMap.type = T3.PCFShadowMap; R3.autoClear = true; size(); buildMap(); buildCity();
  refreshMe(); trailInit(); bikes = [(() => { const m = new T3.Mesh(merge(scooterParts('#e8b2a9')), matte); m.castShadow = true; const g = new T3.Group(); g.add(m); return g; })(), kart3()]; bikes.forEach(b => scene.add(b)); bike3 = bikes[S.veh]; flame = new T3.Mesh(new T3.ConeGeometry(2.4, 12, 8), new T3.MeshBasicMaterial({ color: '#ffd93b' })); flame.rotation.x = -1.5708; flame.visible = false; scene.add(flame); setCarry();
  for (let i = 0; i < 84; i++) addCoin();[[2170, 1475, 10], [2110, 1490, 5], [2010, 1470, 10], [1930, 1480, 5]].forEach(([x, y, v]) => coins.push({ x, y, v }));
  const kinds = Array.from({ length: COARSE ? 24 : 34 }, () => { const o = pedLook(), ids = Object.keys(GEAR).filter(i => GEAR[i][1] !== 'eyes'); for (let i = 0; i < 1; i++) if (Math.random() < .22) { const g = pick(ids); o.wear[GEAR[g][1]] = g; } return o; }); kinds.forEach(o => { const [x, y] = randSpot(), g = person3(o, !COARSE); g.scale.setScalar(.92 + Math.random() * .14); scene.add(g); peds.push({ x, y, o, g, d: Math.random() * 4 | 0, s: Math.random() * 6, v: 30 + Math.random() * 22, t: 0, r: 0, wait: 0 }); });
  for (let i = 0; i < 10; i++) { peds[i].x = 1830 + Math.random() * 280; peds[i].y = 1350 + Math.random() * 170; if (!side(peds[i].x, peds[i].y)) [peds[i].x, peds[i].y] = randSpot(); }
  NPCS.forEach(([k, o]) => { const g = person3({ hs: { noodle: 4, tea: 3, cloth: 1, artist: 2 }[k] || 0, ...o }); g.position.set(POI[k][1], 0, POI[k][2] - (k === 'noodle' ? 18 : 0)); g.rotation.y = { tea: -1.57, cloth: 1.57, artist: 3.1, ming: .8 }[k] || 0; g.npc = k; g.idle = 1; scene.add(g); extras.push(g); });
  const im = (g, m, n) => { const q = new T3.InstancedMesh(g, m, n); q.frustumCulled = false; scene.add(q); return q; };
  chev = buildProps(im);
  
  beam = new T3.Mesh(new T3.CylinderGeometry(15, 15, 46, 28, 1, true), new T3.MeshBasicMaterial({ map: texOf(canv(4, 64, c => { const g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,208,46,0)'); g.addColorStop(1, 'rgba(255,208,46,.85)'); c.fillStyle = g; c.fillRect(0, 0, 4, 64); })), transparent: true, side: T3.DoubleSide, depthWrite: false })); beam.position.y = 23; scene.add(beam);
  cupM = im(merge(cupParts()), toonI, 6);
  { const n = 130, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([S.x + Math.random() * 340 - 170, Math.random() * 110, S.y + Math.random() * 340 - 170], i * 3); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(p, 3)); dust = new T3.Points(g, new T3.PointsMaterial({ size: 3.2, map: texOf(canv(64, 64, c => { const q = c.createRadialGradient(32, 32, 2, 32, 32, 30); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,250,240,.8)'); q.addColorStop(1, 'rgba(255,240,230,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); })), transparent: true, depthWrite: false })); dust.frustumCulled = false; scene.add(dust); }
  // 車流：[直向?, 車道中心, 方向]，三種車：計程車、公車、小客車
  carSets.length = 0; const lanes = []; VR.forEach(v => { lanes.push([1, v[1] + v[2] * (v[2] > 150 ? .66 : .63), -1], [1, v[1] + v[2] * (v[2] > 150 ? .34 : .37), 1]); }); HR.forEach(h => lanes.push([0, h[1] + h[2] * .62, 1], [0, h[1] + h[2] * .38, -1])); lanes.forEach(l => { const q = (l[0] ? VR : HR).find(r => l[1] > r[1] && l[1] < r[1] + r[2] && (l[0] || r[3] < 2000)); l[3] = q[3] + 14; l[4] = q[4] - 14; l[5] = (l[0] ? HR : VR).filter(r => r[4] > l[1] && r[3] < l[1]); }); lanes.forEach(l => { const bl = BLANE.find(b => b[0] === l[0] && b[2] === l[2] && Math.abs(b[1] - l[1]) < 5); l[6] = bl ? bl[3] : 0; });
  LANES = lanes.filter((l, i) => !lanes.some((o, j) => j < i && o[0] === l[0] && o[1] === l[1] && o[2] === l[2] && o[3] === l[3])); cars.length = 0; ['taxi', 'bus', 'car', 'car'].forEach((ty, i) => { const l = ty === 'bus' ? lanes.find(l => l[6]) : lanes[i * 5 % lanes.length]; cars.push({ l, ty, hl: ty === 'bus' ? 44 : 19, stops: ty === 'bus' ? l[6] : 0, p: l[3] + 40 + i * 260, v: 0, m: ty === 'bus' ? 125 : 132 + i * 14, hail: 0, halt: 0, k: ty === 'taxi' ? MCOL[0] : ty === 'bus' ? '#e8b2a9' : MCOL[i === 2 ? 2 : 3], in: 1 }); });
  for (const ty of ['taxi', 'bus', 'car']) { const L = cars.filter(c => c.ty === ty), g = merge(carParts(ty)), m = im(g, matte, L.length), k = im(g, inkI, L.length); k.visible = false; m.castShadow = true; L.forEach((c, i) => { m.setColorAt(i, new T3.Color(c.k)); c.ck = new T3.Color(c.k); }); carSets.push([L, m, k]); }
  for (let i = 0; i < 20; i++) addDrop(); { const d = drops[0]; d.x = 2120; d.y = 1475; d.g.position.x = d.x; d.g.position.z = d.y; }
  if (S.act.trash !== undefined) cups = Array.from({ length: 6 - S.act.trash }, randSpot); setTime(S.clk);
}
const nearP = (x, y, r = 40) => Math.hypot(x - S.x, y - S.y) < r;
function say(x, y, h, s, t = 1.6) { fl.push({ x, y, h, s, t, m: t }); if (fl.length > 8) fl.shift(); }

function update(dt) {
  // 移動
  let f = 0, r = 0, run = keys.run; if (aboard) { goal = null; stick && (stick.on = 0); } else if (keys.u) f++; if (!aboard) { if (keys.d) f--; if (keys.r) r++; if (keys.l) r--; } if (stick && stick.on) { f = -stick.dy / 50; r = stick.dx / 50; run = Math.hypot(f, r) > .92; } if (f || r) goal = null;
  let mx = Math.sin(camYaw) * f - Math.cos(camYaw) * r, my = Math.cos(camYaw) * f + Math.sin(camYaw) * r;
  if (goal) { run = 1; let p = goal[0]; while (p && Math.hypot(p[0] - S.x, p[1] - S.y) < (S.ride ? 15 : 9)) { goal.shift(); p = goal[0]; } const tg = target(); if (!p || (!goalTap && tg && nearP(tg[1], tg[2], 26))) { goal = null; if (!goalTap) toast('到了'); } else { mx = p[0] - S.x; my = p[1] - S.y; } }
  const l = Math.hypot(mx, my), want = l > .08; const ped = PR.some(q => inR(S.x, S.y, q)), turn = want ? Math.abs(adiff(Math.atan2(mx, my), head)) : 0, top = S.ride ? (goal ? (turn > .5 ? 50 : 230) : (ped ? 230 : S.veh ? 370 : 330) * (boost > 0 ? 1.6 : 1)) : (run ? 165 : 92) * (1 + perk('sp')); spMax = top; sp += ((want ? top : 0) - sp) * Math.min(1, dt * (S.ride ? (goal && turn > .5 ? 9 : 2.2) : 11));
  if (want) { const a = Math.atan2(mx, my), d = adiff(a, head); head += d * Math.min(1, dt * (S.ride ? (goal ? 9 : 4.2) : 13)); lean += (Math.max(-.5, Math.min(.5, -d * .6)) - lean) * dt * 6; if (performance.now() - lastLook > 1100) { const e = adiff(head, camYaw); if (Math.abs(e) < 2.5 || goal || S.ride) camYaw += e * dt * (goal || S.ride ? 2.2 : 1.1); } } else lean *= 1 - Math.min(1, dt * 6);
  moving = sp > 6; if (moving) { const a = S.ride ? head : want ? Math.atan2(mx, my) : head, vx = Math.sin(a) * sp * dt, vy = Math.cos(a) * sp * dt, ox = S.x, oy = S.y, hit = (x, y) => !walk(x, y) || cars.some(c => { if (c.trip) return false; const [cx, cy] = cpos(c), h = c.hl + 5; return c.l[0] ? Math.abs(x - cx) < 17 && Math.abs(y - cy) < h : Math.abs(y - cy) < 17 && Math.abs(x - cx) < h; }); const stuck = hit(S.x, S.y) && walk(S.x, S.y); if (stuck || !hit(S.x + vx, S.y)) if (walk(S.x + vx, S.y)) S.x += vx; if (stuck || !hit(S.x, S.y + vy)) if (walk(S.x, S.y + vy)) S.y += vy; if (Math.hypot(S.x - ox, S.y - oy) < sp * dt * .3) { sp *= .8; if (goal) { goalStuck += dt; if (goalStuck > .5 && goalTap) { goalStuck = 0; goal = null; } else if (goalStuck > .5) { goalStuck = 0; const g = target(), n = near(S.x, S.y); S.x += (X0 + n % GW * G + 10 - S.x) * .6; S.y += (Y0 + (n / GW | 0) * G + 10 - S.y) * .6; if (g) goal = path(S.x, S.y, g[1], g[2]); } } } else goalStuck = 0; step += dt * (S.ride ? 0 : 2.500 + sp * .052); }
  boost -= dt; if (S.ride) { const tn = want && turn > .12 && run && sp > 120; if (tn) { drift = Math.min(1.6, drift + dt); dSide = adiff(Math.atan2(mx, my), head) > 0 ? 1 : -1; if (Math.random() < .25) noise(.05, .05, 2600); } else { if (drift > .45) { boost = Math.max(boost, drift * .85); say(S.x, S.y, 34, '甩尾加速！', .9); noise(.35, .14, 1100); } drift = 0; } } else drift = 0; if (boost > 0 && S.ride) sp = Math.max(sp, top * .92);
  if (aboard) rideAlong(dt);
  if (S.ride) { S.sx = S.x; S.sy = S.y; bikeYaw = head; }
  cur = null;
  if (inside()) {
    const s = STN.filter(s => nearP(s[2], s[3], s[4])).sort((a, b) => Math.hypot(a[2] - S.x, a[3] - S.y) - Math.hypot(b[2] - S.x, b[3] - S.y))[0]; if (nearP(6230, 292, 34)) cur = ['離開店裡', A.leave]; else if (cats.some(c => c.position.x > 5000 && nearP(c.position.x, c.position.z, 26))) { const c = cats.find(c => nearP(c.position.x, c.position.z, 26)); cur = [`摸摸${c.nm}`, () => petCat(c)]; } else if (s) cur = [{ buyshelf: '看公仔和盲盒', kuji: '抽一番賞', counter: '和店長說話', scratch: '玩刮刮樂', tops: '打陀螺' }[s[0]], A[s[0]]];
  } else {
    S.clk = (S.clk + dt * .8) % 1440;
    for (let i = coins.length; i--;) { const c = coins[i]; if (nearP(c.x, c.y, (S.ride ? 24 : 17) + perk('mag'))) { const cv2 = c.v + perk('plus'); coins.splice(i, 1); burst(c.x, 10, c.y, c.v === 50 ? '#ffd54a' : c.v === 10 ? '#e4f0ff' : '#ffb98a', c.v === 50 ? 18 : 10); S.coins += cv2; snd.coin(); boing(me3, 3.500); say(c.x, c.y, 26, '+' + cv2, 1.1); hud(1); save(); setTimeout(addCoin, 12e3); } }
    const fm = fame(), D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (const p of peds) { if (Math.hypot(p.x - S.x, p.y - S.y) > 950 && !p.got) { [p.x, p.y] = randSpot(S.x, S.y, 420, 880); p.wait = 0; p.t = 0; }
      const d = Math.hypot(p.x - S.x, p.y - S.y);
      if (S.ride && sp > 60 && d < 34) { const a = Math.atan2(p.x - S.x, p.y - S.y), nx = p.x + Math.sin(a) * 150 * dt, ny = p.y + Math.cos(a) * 150 * dt; if (walk(nx, ny)) { p.x = nx; p.y = ny; } p.hop = .4; if (!(p.yell > 0)) { p.yell = 3; say(p.x, p.y, 34, pick(['小心啦！', '哇！', '騎慢一點！'])); beep(520, .1, 'square', .05); } } p.yell -= dt; p.hop -= dt; p.fan -= dt;
      if (fm >= 3 && d < 95 && !(p.fan > 0) && p.wait <= 0) { p.fan = 40; if (Math.random() < .55) { p.wait = 3; p.look = 1; say(p.x, p.y, 34, pick(fm > 4 ? ['天啊，是 A賞！', '可以拍照嗎？！', '歐皇！！！'] : ['好大隻喔！', '哪裡抽的？', '好羨慕……']), 2.4); if (Math.random() < .3) { const v = 10; S.coins += v; hud(1); snd.coin(); toast('路人請你喝飲料　+10 元'); } } }
      if (p.wait > 0) { p.wait -= dt; if (p.look) p.r += adiff(Math.atan2(S.x - p.x, S.y - p.y), p.r) * dt * 8; continue; } p.look = 0; p.t -= dt; const [a, b] = D4[p.d], nx = p.x + a * p.v * dt, ny = p.y + b * p.v * dt; if (p.t < 0 || !side(nx + a * 10, ny + b * 10)) { p.d = Math.random() * 4 | 0; p.t = 3 + Math.random() * 8; } else { p.x = nx; p.y = ny; p.s += dt * (2.200 + p.v * .06); } p.r += adiff(Math.atan2(a, b), p.r) * Math.min(1, dt * 8);
    }
    traffic(dt); chatter(dt);
    // 互動
    for (const id in S.act) { const s = stepOf(id); if (s && nearP(POI[s[0]][1], POI[s[0]][2], 48)) { cur = [s[2] ? `和${s[3]}說話` : s[0] === 'rain' ? '拍照' : '看看這裡', () => A.step(id)]; break; } }
    if (!cur && nearP(POI.shop[1], POI.shop[2], 40)) cur = ['推開頑夜toy 的門', enterDoor]; if (!cur && nearP(POI.ming[1], POI.ming[2], 44)) cur = ['和阿町說話', A.ming];
    if (!cur && !S.ride) { const c = cars.find(c => c.v < 14 && !c.trip && nearP(...cpos(c), c.hl + 34)); if (c && (c.hail > 0 || c.halt > 0)) cur = [{ taxi: '搭計程車', bus: '搭公車　15 元', car: '搭便車' }[c.ty], () => board(c)]; }
    if (!cur && !S.ride) { const c = cats.find(c => nearP(c.position.x, c.position.z, 26)); if (c) cur = [`摸摸${c.nm || '店貓'}`, () => petCat(c)]; }
    if (!cur && !S.ride && VEND.some(v => nearP(v[0], v[1], 20))) cur = ['買貓罐頭', A.vend];
    if (!cur && S.act.trash !== undefined) { const i = cups.findIndex(c => nearP(c[0], c[1], 28)); if (i >= 0) cur = ['撿起空杯', () => { cups.splice(i, 1); noise(.06); count('trash'); }]; }
    if (!cur && !S.ride && S.act.fly !== undefined) { const p = peds.find(p => !p.got && nearP(p.x, p.y, 36)); if (p) cur = ['遞傳單', () => { p.got = 1; p.wait = 1.8; p.look = 1; if (Math.random() < .8) { say(p.x, p.y, 34, pick(['謝謝！', '週末會去！', '好可愛'])); count('fly'); } else { say(p.x, p.y, 34, '不用，謝謝'); snd.bad(); } }]; }
    if (!cur && !S.ride && !aboard) { const c = hailable(); if (!c) bringCar(dt); if (c) cur = [{ taxi: '招手叫計程車', bus: '招手攔公車', car: '招手搭便車' }[c.ty], () => { c.hail = 9; c.hp = c.l[0] ? S.y : S.x; toast('司機看到你了，等車停下來'); beep(660, .12); }]; } if (aboard) cur = ['下車', getOff];
    const ar = streetOf(S.x, S.y); if (ar && ar !== area) { area = ar; const e = $('#area'); e.textContent = ar; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
  }
  const b = $('#actb'), t = cur ? cur[0] : ''; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = t ? `<kbd>E</kbd>${t}` : ''; b.hidden = !t; }
  const fc = !S.ride && !aboard && cats.find(c => nearP(c.position.x, c.position.z, 28)), ft = fc ? S.cans ? `餵罐頭（${S.cans}）` : '沒有罐頭了' : '', fb = $('#feedb'); feedC = fc; if (fb.dataset.t !== ft) { fb.dataset.t = ft; fb.innerHTML = `<kbd>C</kbd>${ft}`; fb.hidden = !ft; }
  const rb = $('#rideb'), rtx = inside() || aboard ? '' : S.ride ? '下車' : nearP(S.sx, S.sy, 46) ? (S.veh ? '開小車' : '騎機車') : ''; if (rb.dataset.t !== rtx) { rb.dataset.t = rtx; rb.innerHTML = `<kbd>F</kbd>${rtx}`; rb.hidden = !rtx; }
  $('#autob').hidden = inside() || !!aboard || !target(); $('#autob').classList.toggle('on', !!goal && !goalTap);
}
let sigT = 0, aboard = null, boost = 0, drift = 0, dSide = 1, feedC = null, lean = 0, bikeYaw = 1.2, goalStuck = 0;
function petCat(c) { if (c.eat > 0) return toast('牠正在專心吃飯'); c.hap = 1.6; boing(me3, 5); if (c.slime) boing(c.slime, 9); c.rotation.y = Math.atan2(S.x - c.position.x, S.y - c.position.z); say(c.position.x, c.position.z, 20, pick(['呼嚕呼嚕……', '喵～', '（蹭蹭）', '喵嗚！']), 1.8); beep(740, .12, 'sine', .08); beep(990, .2, 'sine', .08, .1); }
function count(id) { S.act[id]++; snd.ok(); if (S.act[id] >= Q[id][4]) finish(id); hud(); save(); }
const cpos = c => c.trip ? [c.x, c.y] : c.l[0] ? [c.l[1], c.p] : [c.p, c.l[1]], cyaw = c => c.trip ? c.r : c.l[0] ? (c.l[2] > 0 ? 0 : 3.1416) : c.l[2] * 1.5708;
function traffic(dt) {
  recycle(dt);
  sigT += dt; const ph = (sigT / 4.8 | 0) % 4; if (sigN) { sigN.color.set(ph === 0 ? '#4dff88' : '#ff4458'); sigE.color.set(ph === 2 ? '#4dff88' : '#ff4458'); }
  for (const c of cars) { if (c.trip) { drive(c, dt); continue; } const [v, lane, d] = c.l, P0 = c.l[3], P1 = c.l[4], hl = c.hl; let go = 1; for (const x of c.l[5]) { const e = (d > 0 ? x[1] - c.p : c.p - x[1] - x[2]) - hl - 2; if (e > -4 && e < 30 && ph !== (v ? 0 : 2)) go = 0; }
    for (const o of cars) if (o !== c && !o.trip && o.l === c.l) { const e = (o.p - c.p) * d; if (e > 0 && e < hl + o.hl + 18) go = 0; }
    if (d > 0 ? c.p < P0 + 10 : c.p > P1 - 10) { if (cars.some(o => { if (o === c || o.trip || o.l !== c.l) return false; const e = (o.p - c.p) * d; return e > 0 && e < 260 || e === 0 && cars.indexOf(o) < cars.indexOf(c); })) { go = 0; c.v = 0; } } // 出場前先拉開距離，車才不會全擠在一起
    if (!aboard) { const px = v ? S.x : S.y, pp = v ? S.y : S.x, e = (pp - c.p) * d; if (Math.abs(px - lane) < 19 && e > 0 && e < hl + 48) { go = 0; if (!c.hk || performance.now() - c.hk > 4000) { c.hk = performance.now(); if (c.v > 20) { beep(420, .18, 'square', .05); beep(530, .18, 'square', .04); } } } }
    if (c.hail > 0) { const e = (c.hp - c.p) * d; if (e < 26 || c.v < 8 && e < 60) { go = 0; c.hail -= dt; } if (e < -60) c.hail = 0; }
    if (c.stops) { if (c.halt > 0) { c.halt -= dt; go = 0; if (c.halt <= 0) c.cool = 6; } else if (!((c.cool -= dt) > 0) && c.stops.some(s => Math.abs(s - c.p) < 12)) { c.halt = 5.5; go = 0; } }
    c.v += ((go ? c.m : 0) - c.v) * Math.min(1, dt * (go ? 1.4 : 7)); c.p += c.v * d * dt; if (aboard === c && (c.p > P1 - 70 || c.p < P0 + 70)) { toast('到終點站了'); getOff(); } if (d > 0 && c.p > P1) c.p = P0; if (d < 0 && c.p < P0) c.p = P1; }
}
// 搭車
function hailable() { let b = null, bd = 480; for (const c of cars) { if (c.trip || c.hail > 0 || c.halt > 0) continue; const [v, lane, d] = c.l, e = ((v ? S.y : S.x) - c.p) * d; if (Math.abs((v ? S.x : S.y) - lane) < 62 && e > 40 && e < bd) { bd = e; b = c; } } return b; }
// 在路邊等超過幾秒，就讓看不見的遠方車子開過來
let waitT = 0; const curb = l => Math.abs((l[0] ? S.x : S.y) - l[1]) < 62;
function bringCar(dt) {
  const L = LANES.filter(curb); if (!L.length || cars.some(c => c.hail > 0)) { waitT = 0; return; } if ((waitT += dt) < 3) return; waitT = 0;
  const stop = BSTOP.some(b => nearP(b[0], b[1], 75)), P = shuf(cars.filter(c => !c.trip && !(c.halt > 0) && (c.ty !== 'bus' || stop))); if (stop) P.sort((a, b) => (b.ty === 'bus') - (a.ty === 'bus'));
  for (const far of [470, 350, 230]) for (const c of P) for (const l of shuf([...L])) { if (c.ty === 'bus' && !l[6]) continue; const me = l[0] ? S.y : S.x, at = me - l[2] * far; if (at < l[3] + 20 || at > l[4] - 20 || c.l === l && Math.abs(c.p - me) < 500 && (me - c.p) * l[2] > 0 || !laneFree(c, l, at)) continue; putCar(c, l, at); return; }
}
// 街上只留 4 台車：開太遠的就換到玩家附近、看不到的路段再開過來
let LANES = [], recT = 0; const laneFree = (c, l, at) => !cars.some(o => o !== c && o.l === l && !o.trip && Math.abs(o.p - at) < 220), putCar = (c, l, at) => { c.l = l; c.p = at; c.v = c.m * .8; c.halt = c.hail = 0; c.cool = 0; c.stops = c.ty === 'bus' ? l[6] : 0; c.in = 0; };
function recycle(dt) {
  for (const c of cars) c.in = Math.min(1, c.in + dt * 2.200); if ((recT -= dt) > 0 || inside()) return; recT = .5;
  const c = cars.find(c => !c.trip && c !== aboard && !(c.hail > 0) && Math.hypot(cpos(c)[0] - S.x, cpos(c)[1] - S.y) > 680); if (!c) return;
  const O = []; for (const l of LANES) { if (c.ty === 'bus' && !l[6]) continue; const me = l[0] ? S.y : S.x, off = Math.abs((l[0] ? S.x : S.y) - l[1]); if (off > 520) continue; for (const q of [-560, -420, 420]) { const at = me + l[2] * q, x = l[0] ? l[1] : at, y = l[0] ? at : l[1], d = Math.hypot(x - S.x, y - S.y); if (at < l[3] + 40 || at > l[4] - 40 || d < 380 || d > 660 || !laneFree(c, l, at)) continue; const seen = Math.cos(Math.atan2(x - S.x, y - S.y) - camYaw) > .5; O.push([(seen ? 3 : 0) + (q > 0 ? 1.500 : 0) + cars.filter(o => o !== c && o.l === l).length + Math.random() * 1.500, l, at]); } }
  if (O.length) { O.sort((a, b) => a[0] - b[0]); putCar(c, O[0][1], O[0][2]); }
}
function board(c) { if (c.ty === 'taxi') return A.taxi(c); if (c.ty === 'bus') { if (S.coins < 15) { snd.bad(); return toast('零錢不夠搭公車，要 15 元'); } S.coins -= 15; } aboard = c; c.hail = 0; c.halt = Math.min(c.halt, 1); lastLook = 0; snd.bell(); hud(1); toast(c.ty === 'bus' ? '坐上露天公車囉！想下車隨時按 E' : '搭上便車囉！想下車隨時按 E'); }
function rideAlong(dt) { [S.x, S.y] = cpos(aboard); sp = 0; moving = 0; head = cyaw(aboard); if (performance.now() - lastLook > 1100) camYaw += adiff(head, camYaw) * dt * 2.2; }
function getOff() { const c = aboard; if (!c) return; aboard = null; const [x, y] = cpos(c); let g = null; for (let r = 24; r < 140 && !g; r += 8) for (let i = 0; i < 16; i++) { const a = i * .3927, X = x + Math.sin(a) * r, Y = y + Math.cos(a) * r; if (side(X, Y)) { g = [X, Y]; break; } } if (g) [S.x, S.y] = g; if (c.trip) { c.trip = null; c.p = c.l[2] > 0 ? c.l[3] : c.l[4]; } c.v = 0; c.hail = 0; snd.bell(); hud(); save(); }
A.taxi = c => { if (inside()) return toast('先走出店裡再叫車'); if (aboard) return toast('你正在搭車'); taxiC = c && c.ty ? c : null; const t = target(); show(`<h2>小熊計程車</h2><p>想去哪裡？車資 30 元，你有 ${fmt(S.coins)} 元。</p><div class="opts">${t && !Object.values(POI).includes(t) ? '' : ''}${Object.keys(POI).filter(k => Math.hypot(POI[k][1] - S.x, POI[k][2] - S.y) > 120).map(k => `<button class="opt" data-a="go2:${k}" ${S.coins < 30 ? 'disabled' : ''}><b>${POI[k][0]}</b>${t === POI[k] ? '<br><small>目前的目標</small>' : ''}</button>`).join('')}</div>`, { thin: 1 }); };
A.go2 = k => { closeBox(); if (S.ride) A.ride(); S.coins -= 30; hud(1); busy = 1; stop(); const c = taxiC || cars.filter(c => c.ty === 'taxi' && !c.trip)[0], t = POI[k]; fade(() => { [c.x, c.y] = taxiC ? cpos(c) : [S.x, S.y]; const P = path(c.x, c.y, t[1], t[2], 900); c.r = P.length > 3 ? Math.atan2(P[3][0] - c.x, P[3][1] - c.y) : 0; c.trip = { P, t }; c.v = 0; c.hail = 0; aboard = c; camYaw = c.r; lastLook = 0; busy = 0; beep(420, .1, 'square', .05); toast(`小熊司機：${t[0]}，出發！`); }); };
function drive(c, dt) { const P = c.trip.P, t = c.trip.t; while (P.length && Math.hypot(P[0][0] - c.x, P[0][1] - c.y) < 26) P.shift(); if (!P.length || Math.hypot(t[1] - c.x, t[2] - c.y) < 46) { if (aboard === c) { toast('到了！' + t[0]); getOff(); if (walk(t[1], t[2]) && Math.hypot(t[1] - S.x, t[2] - S.y) < 160) { S.x = t[1]; S.y = t[2]; } } else c.trip = null; return; } const q = P[0], a = Math.atan2(q[0] - c.x, q[1] - c.y), e = adiff(a, c.r); c.r += e * Math.min(1, dt * 6.500); c.v += (Math.max(70, 330 * (1 - Math.abs(e) * .8)) - c.v) * Math.min(1, dt * 3); const k = Math.abs(e) > .9 ? .35 : 1; c.x += Math.sin(c.r + e * .5) * c.v * k * dt; c.y += Math.cos(c.r + e * .5) * c.v * k * dt; }
let taxiC = null; A.swap = () => { if (S.ride || aboard) return toast('先下車再換車'); S.veh = S.veh ? 0 : 1; save(); A.call2(); };
// 貓咪
A.vend = () => show(`<h2>街角販賣機</h2><p>貓咪最愛的鮪魚罐頭。你有 ${fmt(S.coins)} 元、${S.cans} 個罐頭。</p><div class="opts">${[[1, 20], [3, 50], [10, 150]].map(([n, p]) => `<button class="opt" data-a="bcan:${n},${p}" ${S.coins < p ? 'disabled' : ''}><b>貓罐頭 ${n} 個　${p} 元</b></button>`).join('')}</div>`, { thin: 1 });
A.bcan = v => { const [n, p] = v.split(',').map(Number); if (S.coins < p) return; S.coins -= p; S.cans += n; noise(.2, .2, 500); snd.coin(); hud(1); save(); A.vend(); };
A.feed = () => { const c = feedC; if (!c || busy) return; if (c.eat > 0) return; if (c.full > 0) { say(c.position.x, c.position.z, 28, '（吃飽了，瞇眼）', 1.6); return; } if (!S.cans) { toast('沒有罐頭了，去街上的販賣機買'); return; } S.cans--; const a = Math.atan2(S.x - c.position.x, S.y - c.position.z); c.rotation.y = a; if (!c.can) { c.can = can3(); scene.add(c.can); } c.can.visible = true; c.can.position.set(c.position.x + Math.sin(a) * 7.5, 0, c.position.z + Math.cos(a) * 7.5); c.eat = 3.6; say(c.position.x, c.position.z, 28, '喀滋喀滋……', 2.6); for (let i = 0; i < 6; i++) setTimeout(() => noise(.05, .08, 1500), i * 520); save(); };
function ateUp(c) { c.can.visible = false; c.full = 18; c.hap = 2; const n = S.love[c.nm] = (S.love[c.nm] || 0) + 1 + perk('cat'); beep(740, .12, 'sine', .08); beep(990, .12, 'sine', .08, .1); beep(1320, .25, 'sine', .08, .2); say(c.position.x, c.position.z, 28, n >= 5 && n < 6 + perk('cat') ? '喵！（決定跟著你走）' : '喵～♥', 2.2); if (n >= 5 && n < 6 + perk('cat')) { banner('好朋友', `${c.nm}以後會跟著你逛街`); snd.win(); } else if (n < 5 && Math.random() < .5) { S.coins += 15; hud(1); toast(`${c.nm}叼來 15 元送你`); } save(); }
function catWalk(c, dt) { c.full -= dt; if ((S.love[c.nm] || 0) < 5 || c.eat > 0 || inside() || c.position.x > 5000) return; const i = cats.filter(q => q.position.x < 5000 && (S.love[q.nm] || 0) >= 5).indexOf(c), tx = S.x - Math.sin(head + (i % 3 - 1) * .7) * (24 + (i / 3 | 0) * 16), ty = S.y - Math.cos(head + (i % 3 - 1) * .7) * (24 + (i / 3 | 0) * 16), dx = tx - c.position.x, dz = ty - c.position.z, d = Math.hypot(dx, dz); if (d > 420 && walk(tx, ty)) { c.position.x = tx; c.position.z = ty; return; } if (d > 12) { const v = Math.min(260, 60 + d * 1.6) * dt, x = c.position.x + dx / d * v, z = c.position.z + dz / d * v; if (walk(x, z)) { c.position.x = x; c.position.z = z; } else if (walk(x, c.position.z)) c.position.x = x; else if (walk(c.position.x, z)) c.position.z = z; c.rotation.y += adiff(Math.atan2(dx, dz), c.rotation.y) * Math.min(1, dt * 8); c.position.y = Math.abs(Math.sin(performance.now() / 90)) * 2; } else c.position.y = 0; }
A.ride = () => { if (inside() || aboard) return; if (S.ride) { S.ride = 0; sp = 0; for (const a of [1.57, -1.57, 3.14, 0]) { const x = S.x + Math.sin(head + a) * 15, y = S.y + Math.cos(head + a) * 15; if (walk(x, y)) { S.x = x; S.y = y; break; } } } else if (nearP(S.sx, S.sy, 46)) { S.ride = 1; S.x = S.sx; S.y = S.sy; head = bikeYaw; beep(110, .4, 'sawtooth', .07); } hud(); save(); };
A.call2 = () => { if (inside()) return toast('先走出店裡再叫車'); if (aboard) return toast('你正在搭車'); closeBox(); for (let i = 0; i < 12; i++) { const x = S.x + Math.sin(i * .52) * 30, y = S.y + Math.cos(i * .52) * 30; if (walk(x, y)) { S.sx = x; S.sy = y; break; } } snd.bell(); toast(S.veh ? '小車停在你旁邊了' : '機車停在你旁邊了'); save(); };
A.auto = () => { if (goal && !goalTap) { goal = null; return; } goalTap = 0; const t = target(); if (!t || inside()) return; goal = path(S.x, S.y, t[1], t[2]); if (!goal.length) goal = null; lastLook = 0; };
function fade(f) { const e = $('#fade'); e.className = 'on'; setTimeout(() => { f(); e.className = ''; }, 480); }
function enterDoor() { if (S.ride) A.ride(); busy = 1; stop(); enter = .001; S.x = 638; S.y = 330; head = -1.5708; camYaw = -1.5708; snd.bell(); $('#actb').hidden = true; $('#actb').dataset.t = ''; }
function gotIn() { fade(() => { enter = 0; doorL.rotation.y = doorR.rotation.y = 0; S.x = 6230; S.y = 268; head = camYaw = 3.1416; camPit = .2; $('#area').textContent = ''; area = ''; busy = 0; hud(); save(); setTimeout(() => { if (!busy) A.shoptask(); }, 900); }); }
A.leave = () => { busy = 1; stop(); $('#actb').hidden = true; $('#actb').dataset.t = ''; fade(() => { S.x = 690; S.y = 330; head = camYaw = 1.5708; busy = 0; area = ''; snd.bell(); hud(); save(); if (fame() >= 3) toast('抱著大獎走在西門町，人氣度上升！'); else if (!S.carry && Object.keys(S.inv).length) toast('打開背包，可以扛著獎品逛街'); }); };

/* 畫面 */
let stT = 0, faceK = 0; const cp = V3(0, 0, 0), look3 = V3(0, 0, 0); let snapC = 1, dYaw = 0;
// 跳躍：jz 離地高度、jv 上升速度、jq 果凍拉長（正）或壓扁（負）
let jz = 0, jv = 0, jq = 0, jqv = 0, jWant = 0;
A.jump = () => { if (busy || aboard) return; if (jz > 0) { jWant = .16; return; } jv = S.ride ? 135 : 165; jz = .01; jWant = 0; stT = 0; boing(me3, 5); beep(330, .07, 'sine', .1); beep(560, .12, 'sine', .1, .05); };
function jumpStep(dt) {
  dt = Math.min(dt, .05); jWant -= dt; if (jz > 0) { jv -= 540 * dt; jz += jv * dt; if (jz <= 0) { jz = 0; jv = 0; jqv = -3.400; beep(170, .09, 'sine', .09); if (jWant > 0) A.jump(); } }
  const go = jz > 0 ? Math.max(-.08, Math.min(.17, jv / 165 * .17)) : 0; for (let i = 0; i < 2; i++) { jqv += ((go - jq) * 260 - jqv * 15) * dt / 2; jq = Math.max(-.24, Math.min(.24, jq + jqv * dt / 2)); }
  if (inside() && jz > 60) jz = 60; if (S.ride && !aboard) { bike3.position.y += jz; flame.position.y += jz; } if (!aboard) me3.position.y += jz;
  if (me3.q) { me3.q.scale.y *= 1 + jq; me3.q.scale.x *= 1 - jq * .5; me3.q.scale.z *= 1 - jq * .5; } if (me3.pool) { const k = 1 - Math.min(.45, jz / 60); me3.pool.position.y = .9 - (aboard ? 0 : jz); me3.pool.scale.x *= k; me3.pool.scale.z *= k; }
}
function render(t, dt) {
  const inn = inside(); me3.position.set(S.x, S.ride ? 6 : 0, S.y); me3.rotation.set(0, head, 0);
  const dv = drift > .05 ? dSide * Math.min(.55, drift * .8) : 0; dYaw += (dv - dYaw) * Math.min(1, dt * 9); bikes.forEach((b, i) => b.visible = i === S.veh && !inn); bike3 = bikes[S.veh]; bike3.position.set(S.sx, boost > 0 && S.ride ? Math.abs(Math.sin(t * 40)) * .5 : 0, S.sy); bike3.rotation.set(0, bikeYaw + (S.ride ? dYaw : 0), S.veh ? 0 : S.ride ? lean * Math.min(1, sp / 120) : .12); flame.visible = S.ride && boost > 0; if (flame.visible) { const a = bikeYaw + dYaw; flame.position.set(S.sx - Math.sin(a) * 23, 7.5, S.sy - Math.cos(a) * 23); flame.rotation.set(-1.5708, 0, 0); flame.rotation.order = 'YXZ'; flame.rotation.y = a; flame.scale.setScalar(.8 + Math.random() * .6); }
  if (aboard) { const c = aboard, yw = cyaw(c), [cx, cz] = cpos(c), bz = c.ty === 'bus' ? -9 : -2.800; me3.position.set(cx + Math.sin(yw) * bz - Math.cos(yw) * (c.ty === 'bus' ? 6 : 0), c.ty === 'bus' ? 23.500 : 25.300, cz + Math.cos(yw) * bz + Math.sin(yw) * (c.ty === 'bus' ? 6 : 0)); me3.rotation.set(0, yw, 0); pose(me3, t * 6, .12, dt); me3.aL.rotation.x = me3.aR.rotation.x = held ? -2.950 : Math.sin(t * 3) * .2 - .3; }
  else if (S.ride) { me3.rotation.order = 'YXZ'; if (S.veh) { me3.position.y = 4.500; me3.rotation.y += dYaw; } else me3.rotation.z = lean * Math.min(1, sp / 120); pose(me3, t * 9, .1 + sp / 1500, dt); me3.aL.rotation.x = me3.aR.rotation.x = -1.05; me3.translateZ(-4); } else { me3.rotation.z = 0; stT = moving || busy || inn && enter ? 0 : stT + dt; faceK += ((stT > .9 && !held ? 1 : 0) - faceK) * Math.min(1, dt * (moving ? 9 : 4)); if (faceK > .002) me3.rotation.y = head + adiff(camYaw + 3.1416 + .28, head) * faceK; pose(me3, step, moving ? Math.min(1.3, .35 + sp / 150) : 0, dt); }
  jumpStep(dt);
  if (held) { if (!S.ride && !aboard) { me3.aL.rotation.x = me3.aR.rotation.x = -2.95; } held.rotation.y = 0; }
  for (const g of extras) { pose(g, t * 2.200 + g.position.x, .1, dt); if (g.npc) { const d = Math.hypot(S.x - g.position.x, S.y - g.position.z); if (d < 80) g.rotation.y += adiff(Math.atan2(S.x - g.position.x, S.y - g.position.z), g.rotation.y) * dt * 5; } }
  for (const g of allP) { g.u.uBk.value = (t + g.ph) % 4.300 < .14 ? 1 : 0; } dropStep(t); if (!busy) trailStep(dt); pose(clerk, t * 2, inn ? .12 : 0, dt); for (const c of cats) if (c.slime) pose(c.slime, t * 2, .05, dt);
  for (const b of balloons) b.position.y = b.by + Math.sin(t * .5 + b.position.x) * 14; for (const c of cats) { c.tail.rotation.z = Math.sin(t * 2.2 + c.position.x) * .5; const k = c.hap > 0 ? 1 + Math.sin(t * 22) * .035 : 1 + Math.sin(t * 2 + c.position.x) * .012; c.scale.set(.95, .95 * k, .95); if (c.hap > 0) c.hap -= dt; c.rotation.order = 'YXZ'; if (c.eat > 0) { c.rotation.x = .3 + Math.sin(t * 13) * .1; c.eat -= dt; if (c.eat <= 0) ateUp(c); } else c.rotation.x = 0; if (!busy) catWalk(c, dt); }
  dust.position.set(0, 0, 0); { const p = dust.geometry.attributes.position, R = 170; for (let i = 0; i < p.count; i++) { let x = p.getX(i) + Math.sin(t * .6 + i) * dt * 7, y = p.getY(i) - dt * (4 + i % 5), z = p.getZ(i) + Math.cos(t * .5 + i) * dt * 7; if (y < 1) y = 110; if (x - S.x > R) x -= 2 * R; if (x - S.x < -R) x += 2 * R; if (z - S.y > R) z -= 2 * R; if (z - S.y < -R) z += 2 * R; p.setXYZ(i, x, y, z); } p.needsUpdate = true; dust.visible = !inn; }
  { const nf = !inn && Math.hypot(S.x - 640, S.y - 330) < 480; frontG.crowd.forEach(m => m.visible = nf); roomCrowd.forEach(m => m.visible = inn); frontG.pool.material.opacity = Math.max(.12, glow * .95); }
  if (clerk && inn) clerk.aR.rotation.x = S.y > 120 ? -2.6 + Math.sin(t * 7) * .3 : 0;
  animTops.forEach(([g, o]) => { g.visible = inn; g.position.set(6380 + Math.cos(t * 2 + o) * 13, 17, 190 + Math.sin(t * 2 + o) * 12); g.rotation.y = t * 19; });
  if (!inn) {
    const cx = cam.position.x, cz = cam.position.z; for (const p of peds) { const d = Math.hypot(p.x - cx, p.y - cz); p.g.visible = d < 620 && d > 34; if (p.ink !== d < 230) { p.ink = d < 230; p.g.traverse(o => { if (o.material === inkM) o.visible = p.ink; }); } if (!p.g.visible) continue; p.g.position.set(p.x, p.hop > 0 ? Math.sin(p.hop / .4 * 3.14) * 6 : 0, p.y); p.g.rotation.y = p.r; if (d < 420) pose(p.g, p.s, p.wait > 0 ? 0 : .8, dt); }
    drawProps(t, dt);
    for (const [L, m, k] of carSets) { let i = 0; for (const c of L) { const [x, z] = cpos(c); if (Math.hypot(x - cx, z - cz) > 1000) continue; const e = c.trip ? 1 : Math.min(1, Math.max(.02, Math.min(c.p - c.l[3], c.l[4] - c.p) / 60)) * Math.max(.02, c.in); _m.compose(V3(x, c.v > 20 ? Math.abs(Math.sin(t * 9 + c.p)) * .5 : 0, z), _q.setFromEuler(_e.set(0, cyaw(c), 0)), V3(e, e, e)); m.setMatrixAt(i, _m); k.setMatrixAt(i, _m); m.setColorAt(i, c.ck); i++; } m.count = k.count = i; m.instanceMatrix.needsUpdate = k.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    for (const [o, x, z, r, D] of far) o.visible = Math.hypot(x - cx, z - cz) - r < (D || 1750) * (slow || COARSE ? .75 : 1); if (river) river.offset.set(Math.sin(t * .2) * .1, t * .012);
    cupM.count = S.act.trash !== undefined ? cups.length : 0; cups.forEach((c, i) => cupM.setMatrixAt(i, _m.makeTranslation(c[0], 0, c[1]))); cupM.instanceMatrix.needsUpdate = true;
  }
  if (tapRing) { tapRing.visible = !!goal && !!goalTap; const z = 1 + Math.sin(t * 7) * .14; tapRing.scale.set(z, z, 1); }
  const tg = !inn && target(); beam.visible = !!tg && !(tg === POI.shop && Math.hypot(S.x - tg[1], S.y - tg[2]) < 130); let n = 0; if (tg) { beam.position.set(tg[1], 23, tg[2]); beam.scale.set(1 + Math.sin(t * 4) * .08, 1, 1 + Math.sin(t * 4) * .08); const key = near(S.x, S.y) + '|' + tg[1] + '|' + tg[2]; if (key !== rtK) { rtK = key; rt = path(S.x, S.y, tg[1], tg[2]); } const o = t * 1.6 % 1; for (let i = 2; i < rt.length - 1 && n < 30; i += 2) { const a = rt[i], b = rt[i + 1]; if (Math.hypot(a[0] - cam.position.x, a[1] - cam.position.z) < 62) continue; _m.compose(V3(a[0] + (b[0] - a[0]) * o, 1.8, a[1] + (b[1] - a[1]) * o), _q.setFromEuler(_e.set(0, Math.atan2(b[0] - a[0], b[1] - a[1]) + 3.1416, 0)), V3(1, 1, 1)); chev.setMatrixAt(n++, _m); } } chev.count = n; chev.instanceMatrix.needsUpdate = true;
  // 鏡頭：在玩家後方，遇到牆會拉近
  const D = (aboard ? (aboard.ty === 'bus' ? 150 : 118) : inn ? 74 : S.ride ? 112 + sp * .07 : held ? 104 : 88) * (vw < vh ? 1.12 : 1), hy = aboard ? (aboard.ty === 'bus' ? 44 : 32) : held && !S.ride ? 27 : 19, dx = -Math.sin(camYaw), dz = -Math.cos(camYaw), cf = Math.cos(camPit); let d = 14; for (; d < D; d += 5) { const x = S.x + dx * cf * d, z = S.y + dz * cf * d; if (!(inn ? inR(x, z, [RM[0] + 8, 8, RM[2] - 16, RM[3] - 14]) : open1(x + 10, z + 10) && open1(x - 10, z - 10))) break; } d = Math.max(22, d - 5); camD += (d - camD) * (d < camD ? 1 : Math.min(1, dt * 4)); if (enter) camD = 60 - enter * 24;
  const fv = (vw < vh ? 68 : 56) + (boost > 0 && S.ride ? 13 : 0); if (Math.abs(cam.fov - fv) > .2) { cam.fov += (fv - cam.fov) * Math.min(1, dt * 7); cam.updateProjectionMatrix(); } const wd = Math.min(1, camD / 60); cam.position.set(S.x + dx * cf * camD, Math.max(5, hy + Math.sin(camPit) * camD + Math.max(0, 70 - camD) * .22), S.y + dz * cf * camD); if (inn) cam.position.y = Math.min(100, cam.position.y); look3.set(S.x - dx * 14, hy + 2 * wd, S.y - dz * 14); cam.lookAt(look3); me3.visible = camD > 24;
  sky.position.copy(cam.position); clouds.position.set(cam.position.x, 420, cam.position.z); clouds.rotation.y = t * .002; scene.fog.near = inn ? 3000 : 520; scene.fog.far = inn ? 6000 : 2300; if (inn) scene.fog.far = 6000; clouds.visible = sky.visible = !inn;
  setTime(S.clk); if (inn) { amb.intensity = .68; amb.color.set('#fff6f0'); amb.groundColor.set('#ffd9e6'); sun.intensity = .35; sun.color.set('#ffe2b8'); sunDir.set(.3, 1, .5).normalize(); glowMats.forEach(m => m.emissiveIntensity = .45 * m.k); }
  if (inn) uL.value.setRGB(1, .985, 1); else uL.value.copy(amb.color).multiplyScalar(amb.intensity * .74).add(_a.copy(sun.color).multiplyScalar(sun.intensity * .72));
  const q = 330 / (sun.shadow.mapSize.x / 2), fx = Math.round((S.x + Math.sin(camYaw) * 150) / q) * q, fz = Math.round((S.y + Math.cos(camYaw) * 150) / q) * q; sun.target.position.set(fx, 0, fz); sun.position.set(fx + sunDir.x * 700, sunDir.y * 700, fz + sunDir.z * 700); if (inn) sun.castShadow = false; else sun.castShadow = !slow || slow < 2;
  R3.render(scene, cam); labels(dt, inn, tg);
}
const pool = []; function labels(dt, inn, tg) {
  const L = []; if (inn) for (const s of STN) L.push([s[1], s[2], s[3], s[0] === 'tops' ? 34 : s[0] === 'counter' ? 38 : 28, 'sn', 500]); else { for (const [k] of NPCS) L.push([POI[k][0], POI[k][1], POI[k][2], 37, 'nm', 260]); if (tg) { const m = Math.hypot(tg[1] - S.x, tg[2] - S.y) / 15 | 0; L.push([`${m} 公尺`, tg[1], tg[2], 54, 'tg', 4000]); } }
  for (const c of cats) if (c.nm && (c.position.x > 5000) === inn && nearP(c.position.x, c.position.z, 90)) { const n = Math.min(5, S.love[c.nm] || 0); L.push([`${c.nm} ${'♥'.repeat(n)}${'♡'.repeat(5 - n)}`, c.position.x, c.position.z, 23, 'ct', 260]); } if (!inn) for (const b of BSTOP) L.push(['公車站', b[0], b[1], 56, 'bs', 230]);
  if (!inn) for (const d of drops) L.push([GEAR[d.id][0], d.x, d.y, 30, 'gr', 190]);
  for (const f of fl) { if (!busy) f.t -= dt; L.push([f.s, f.x, f.y, f.h + (f.m - f.t) * 7, 'fl', 420]); } while (fl[0] && fl[0].t <= 0) fl.shift();
  let n = 0; for (const [s, x, y, h, c, far] of L) { const v = V3(x, h, y), d = v.distanceTo(cam.position); if (d > far) continue; v.project(cam); if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue; const e = pool[n] || (pool[n] = $('#lab').appendChild(document.createElement('div'))); n++; if (e.textContent !== s) e.textContent = s; if (e.className !== c) e.className = c; e.hidden = false; e.style.transform = `translate(${(v.x + 1) / 2 * vw}px,${(1 - v.y) / 2 * vh}px) translate(-50%,-50%)`; } for (; n < pool.length; n++) pool[n].hidden = true;
}
function line(c, p, w) { if (p.length < 2) return; c.save(); c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.strokeStyle = '#fff'; c.lineWidth = w; c.stroke(); c.strokeStyle = '#f0557f'; c.lineWidth = w * .66; c.stroke(); c.restore(); }
function mini() {
  const m = $('#mini canvas'), c = m.getContext('2d'), w = m.width, k = .42; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#cfc4dc'; c.fillRect(0, 0, w, w); const inn = inside(), px = inn ? 628 : S.x, py = inn ? 330 : S.y, an = -1.5708 - Math.atan2(Math.cos(camYaw), Math.sin(camYaw)); c.translate(w / 2, w * .6); c.rotate(an); c.scale(k, k); c.translate(-px, -py); c.drawImage(map, X0, Y0, X1 - X0, Y1 - Y0); if (target()) line(c, [[px, py], ...rt], 22);
  const dot = (x, y, f, s, tx) => { let dx = x - px, dy = y - py, l = Math.hypot(dx, dy), mx = w * .4 / k; if (l > mx) { dx *= mx / l; dy *= mx / l; } c.save(); c.translate(px + dx, py + dy); c.rotate(-an); c.scale(1 / k, 1 / k); c.fillStyle = f; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, s, 0, 7); c.fill(); c.stroke(); word(c, tx, 0, 1, s * 1.25, f === '#ffd569' ? INK : '#fff'); c.restore(); }; dot(POI.shop[1], POI.shop[2], '#ffd569', 17, '頑'); dot(POI.ming[1], POI.ming[2], '#8768be', 17, '任'); if (!S.ride) dot(S.sx, S.sy, '#4fb0a6', 13, '車'); if (!inn) for (const d of drops) if (Math.hypot(d.x - S.x, d.y - S.y) < 380) dot(d.x, d.y, '#b06cff', 11, '裝'); const g = target(); if (g && g !== POI.shop && g !== POI.ming) dot(g[1], g[2], '#f0557f', 15, '');
  c.setTransform(1, 0, 0, 1, w / 2, w * .6); c.rotate(-(head - camYaw)); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -17); c.lineTo(12, 13); c.lineTo(0, 6); c.lineTo(-12, 13); c.closePath(); c.fill(); c.stroke();
}
function hud(pop) {
  const e = $('#coins'); e.textContent = fmt(S.coins); if (pop) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
  const n = fame(); $('#stars').innerHTML = [1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7.500.6-5.700 5 1.800 7.400L12 18l-6.600 4 1.800-7.400-5.700-5L9 9z" fill="${i <= n ? '#ffd569' : 'rgba(255,250,240,.7)'}" stroke="${INK}" stroke-width="1.6"/></svg>`).join(''); $('#stars').title = '人氣度 ' + n;
  const t = S.track; let m = '去找阿町接任務'; if (inside()) m = S.fam ? '幫家人找到交代的玩具，拿到架子前結帳' : '走近攤位，看看想玩什麼'; else if (S.act[t] !== undefined) { const s = stepOf(t); m = s ? s[1] : `${EXTRA[t]}（${S.act[t]}/${Q[t][4]}）`; } else if (POI[t]) m = t === 'ming' ? '去西門町牌樓旁找阿町接任務' : '跟著導航前往' + POI[t][0]; $('#quest').textContent = m;
}
// 操作
const KM = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', Shift: 'run' };
addEventListener('keydown', e => {
  const q = e.key.length === 1 ? e.key.toLowerCase() : e.key, k = KM[q]; if (!busy) { ac(); if (e.target.closest && e.target.closest('.hud') && (q === 'Enter' || q === ' ')) return; if (k) { keys[k] = 1; e.preventDefault(); } if (e.repeat) return; if (q === ' ') { e.preventDefault(); A.jump(); } else if ((q === 'e' || q === 'Enter') && cur) { e.preventDefault(); cur[1](); } else if (q === 'f') A.ride(); else if (q === 'r') A.auto(); else if (q === 'c') A.feed(); else if (q === 'm') A.map(); else if (q === 'b') A.pack(); else if (q === 'p') A.set(); else if (q === 'Tab') { e.preventDefault(); A.log(); } }
  else if (q === 'Escape' && $('#x')) closeBox(); else if (window.shopKey) shopKey(e);
});
addEventListener('keyup', e => { const k = KM[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) delete keys[k]; }); addEventListener('blur', stop);
$('#jumpb').addEventListener('pointerdown', e => { e.preventDefault(); ac(); A.jump(); }); $('#jumpb').addEventListener('click', e => { if (!e.detail) A.jump(); });
cv.addEventListener('pointerdown', e => { if (document.activeElement) document.activeElement.blur(); ac(); if (busy) return; look2 = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
cv.addEventListener('pointermove', e => { const o = look2; if (!o || e.pointerId !== o.id) return; if (!o.far && Math.hypot(e.clientX - o.x0, e.clientY - o.y0) < 10) return; o.far = 1; camYaw -= (e.clientX - o.x) * .0062; camPit = Math.max(-.08, Math.min(1.15, camPit + (e.clientY - o.y) * .0042)); o.x = e.clientX; o.y = e.clientY; lastLook = performance.now(); });
cv.addEventListener('pointerup', e => { const o = look2; if (!o || e.pointerId !== o.id) return; look2 = null; if (!o.far && performance.now() - o.t < 450) tapWalk(e.clientX, e.clientY); });
cv.addEventListener('pointercancel', e => { if (look2 && e.pointerId === look2.id) look2 = null; });

/* 觸控：左下角移動圓盤。按箭頭或拖曳都能走，推到外圈就跑 */
const pad = $('#pad'), touchOn = () => { if (document.body.classList.contains('touch')) return; document.body.classList.add('touch'); };
if (COARSE) touchOn(); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touchOn(); }, true);
const padMove = e => { const r = pad.getBoundingClientRect(); let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const l = Math.hypot(x, y), m = 52; if (l > m) { x *= m / l; y *= m / l; } stick.dx = x; stick.dy = y; stick.on = l > 9; padKnob(x, y); };
pad.addEventListener('pointerdown', e => { e.preventDefault(); ac(); if (busy) return; if (aboard) return toast('搭車中，按「下車」就能自己走'); stick = { id: e.pointerId, dx: 0, dy: 0, on: 0 }; try { pad.setPointerCapture(e.pointerId); } catch (_) { } padMove(e); });
pad.addEventListener('pointermove', e => { if (stick && e.pointerId === stick.id) padMove(e); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(k, e => { if (stick && e.pointerId === stick.id) { stick = null; padKnob(0, 0); } }); pad.addEventListener('contextmenu', e => e.preventDefault());

/* 點地面走過去 */
function pathIn(tx, ty) { // 店內的小地圖找路，會繞過櫃子
  const c = 10, w = 46, h = 30, id = (x, y) => Math.max(0, Math.min(w - 1, (x - 6000) / c | 0)) + w * Math.max(0, Math.min(h - 1, y / c | 0)), at = i => [6000 + i % w * c + 5, (i / w | 0) * c + 5], D = new Int16Array(w * h).fill(-1), q = [id(tx, ty)]; D[q[0]] = 0;
  for (let k = 0; k < q.length; k++) { const p = q[k], x = p % w; for (const n of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (n >= 0 && n < D.length && D[n] < 0 && walk(...at(n))) { D[n] = D[p] + 1; q.push(n); } }
  let p = id(S.x, S.y); if (D[p] < 0) return [[tx, ty]]; const out = []; while (D[p] > 0) { const x = p % w; let b = p; for (const n of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (n >= 0 && n < D.length && D[n] >= 0 && D[n] < D[b]) b = n; if (b === p) break; p = b; out.push(at(p)); } out.push([tx, ty]); return out;
}
function tapWalk(px, py) {
  if (busy || aboard || enter) return; const v = V3(px / vw * 2 - 1, 1 - py / vh * 2, .5).unproject(cam).sub(cam.position); if (v.y > -.001) return; const k = -cam.position.y / v.y; let x = cam.position.x + v.x * k, y = cam.position.z + v.z * k; const d = Math.hypot(x - S.x, y - S.y), m = inside() ? 460 : 520; if (d > m) { x = S.x + (x - S.x) * m / d; y = S.y + (y - S.y) * m / d; }
  const x0 = x, y0 = y; let ok = 0; for (let i = 0; i <= 24; i++) { x = x0 + (S.x - x0) * i / 24; y = y0 + (S.y - y0) * i / 24; if (walk(x, y)) { ok = 1; break; } } if (!ok || Math.hypot(x - S.x, y - S.y) < 8) return;
  goal = inside() ? pathIn(x, y) : [...path(S.x, S.y, x, y), [x, y]]; goalTap = 1; goalStuck = 0; lastLook = performance.now(); beep(700, .05, 'sine', .05);
  if (!tapRing) { tapRing = new T3.Mesh(new T3.RingGeometry(5.5, 8, 28), new T3.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .95, side: T3.DoubleSide, depthWrite: false })); tapRing.rotation.x = -1.5708; tapRing.renderOrder = 5; scene.add(tapRing); } tapRing.position.set(x, 2.4, y);
}

/* 電台：原創 city pop 風格的和弦循環 */
let rS = 0, rT = 0; function radio() {
  if (!AC || !S.snd || !S.radio) { rT = 0; return; } const g = AC.currentTime, st = 60 / 102 / 2; if (!rT || rT < g - .5) rT = g + .1; const CH = [[53, 57, 60, 64], [52, 56, 59, 62], [57, 60, 64, 67], [55, 58, 62, 65]], hz = n => 440 * 2 ** ((n - 69) / 12); while (rT < g + .5) { const b = rS % 32, c = CH[b / 8 | 0], w = rT - g, e = b % 8; if (e === 0 || e === 3 || e === 6) c.forEach(n => beep(hz(n + (e === 6 ? 12 : 0)), .38, 'triangle', .014, w)); if ([0, 3, 4, 6].includes(e)) beep(hz(c[0] - 24 + (e === 4 ? 12 : e === 6 ? 7 : 0)), .24, 'triangle', .05, w); if (e % 4 === 0) beep(e ? 190 : 62, .09, e ? 'square' : 'sine', e ? .01 : .09, w); if (rS % 64 > 31 && [0, 2, 3, 5, 6].includes(e)) beep(hz([72, 76, 79, 77, 74, 72, 69, 67][(rS * 5 + (rS >> 3)) % 8]), .22, 'sine', .022, w); rS++; rT += st; }
} setInterval(radio, 180);

addEventListener('resize', () => { if (R3) { size(); render(T0, 0); } });
let mt = 0, bt0 = 0;
function frame(ms) {
  const t = ms / 1000, raw = t - T0, dt = Math.min(.05, raw); T0 = t; requestAnimationFrame(frame);
  if (enter) { enter = Math.min(1, enter + dt * .75); doorL.rotation.y = -enter * 1.7; doorR.rotation.y = enter * 1.7; if (enter > .35) { S.x -= dt * 26; step += dt * 8; moving = 1; sp = 80; } if (enter >= 1 && !enter.done) { enter = .9999; if (!frame.g) { frame.g = 1; gotIn(); setTimeout(() => frame.g = 0, 1500); } } render(t, dt); return; }
  if (busy) { if ((bt0 += dt) > .5) { bt0 = 0; render(t, .02); } return; }
  update(dt); render(t, dt); if ((mt += dt) > .06) { mt = 0; mini(); $('#clk').textContent = `${String(S.clk / 60 | 0).padStart(2, '0')}:${String(S.clk % 60 / 10 | 0)}0`; }
  if (raw < .3) { frames += (raw - frames) * .03; if (t > 6 && frames > .036 && slow < 2 && t - (frame.s || 0) > 4) { slow++; frame.s = t; size(); } }
}
setInterval(() => { if (!busy) save(); }, 4000);
function start(d) {
  let o = d && d.v ? d : null; if (!o) try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (o && o.v) { S = Object.assign(fresh(), o); if (!CH[S.ch]) { S.ch = 13; S.chp = 0; } /* 已下架的角色改回預設並重新挑選 */ if (!o.v4) S.clk = 600; } S.v4 = 1; if (!walk(S.x, S.y)) { S.x = 2225; S.y = 1452; } if (inside()) { S.ride = 0; camYaw = head = 3.1416; }
  try { if (!T3) throw 0; initStreet(); } catch (e) { console.error(e); $('#load').innerHTML = '<p>這個瀏覽器無法顯示 3D 畫面。<br>請更新瀏覽器，或開啟硬體加速後再試。</p>'; return; }
  hud(); render(0, 0); mini(); $('#load').hidden = true; requestAnimationFrame(frame); if (COARSE && !S.tip) { S.tip = 1; setTimeout(() => toast('按左下角圓盤移動，也可以直接點地面'), 900); } if (!S.picked || S.chp !== 2) A.dress(); else if (!S.intro) { banner('西門町', '冬天的捷運 6 號出口'); }
}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => S);
const go = () => hot && hot.ready ? hot.ready(start) : start(hot && hot.data), FT = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('900 20px "Chiron GoRound TC"', '西門町頑夜漢口街紅樓萬年大樓一番賞'), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve(); Promise.all([FT, Promise.race([ARTP, new Promise(r => setTimeout(r, 9e3))])]).then(go, go);

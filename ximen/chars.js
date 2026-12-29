// 玩家畫的史萊姆：直接用原畫鼓成立體（網格在 art3d.js，貼圖在 img/a）。正面就是原畫，背面是抹掉五官的果凍
const ORGC = '#4a97e6';
// n 名字　say 口頭禪　sc/g2 原畫的主色與第二色（拿來判斷「原畫配色」）
const CH = {
  1: { n: '擦擦史萊姆', say: '擦掉重抽！', sc: '#9a78e0', g2: '#1fb3b8', gd: 1 }, 2: { n: '問號史萊姆', say: '欸？？？' }, 3: { n: '幸運結界', say: '領域展開！' }, 4: { n: '數洞洞', say: '再給我一次機會' }, 5: { n: '心動史萊姆', say: '這張……我要了' }, 6: { n: '累趴史萊姆', say: '抽不動了……' }, 7: { n: '通透史萊姆', say: '感覺來了！' }, 8: { n: '感動史萊姆', say: '太感人了！' }, 9: { n: '揮揮史萊姆', say: '嗨～這裡這裡' }, 10: { n: '紙箱月亮', say: '我住這裡' }, 11: { n: '大哭史萊姆', say: '又是 H 賞……' }, 12: { n: '陀螺史萊姆', say: '3、2、1，GO！' }, 13: { n: '就是你', say: '就是說你' }, 14: { n: '抽一下吧', say: '抽一下吧？' }, 15: { n: '耍帥史萊姆', say: '帥吧' }, 16: { n: '抱月入眠', say: '快速入眠……呼' }, 17: { n: '咖啡小雞', say: '先喝杯咖啡' }, 18: { n: '敬禮史萊姆', say: '收到！' }, 19: { n: '喝飲料史萊姆', say: '嗨' }, 20: { n: '發財史萊姆', say: '恭喜發財！' }, 21: { n: '蓋被史萊姆', say: 'Zzz……' }, 22: { n: '抿嘴史萊姆', say: '箱子裡有貓' }, 23: { n: '哈哈史萊姆', say: '哈哈哈！' }
};
// 新加入的 12 隻：照正面、左側、背面、右側四張圖重建（art4.js、img/b）
const CH4 = {103: ['氣球小藍', '氣球送你！'], 105: ['阿嬤抱抱小藍', '阿嬤最好了'], 111: ['退散小藍', '退散！'], 114: ['小惡魔紅', '再抽一張嘛～']};
for (const i in CH4) { CH[i] = { n: CH4[i][0], say: CH4[i][1] }; ART[i] = Object.assign(ART4[i], { f4: 1 }); } CH[114].sc = '#e2303f';
const PICKS = [...Array.from({ length: 20 }, (_, i) => i + 1), ...Object.keys(CH4).map(Number)];
const isOrg = (ch, sc, c2) => !sc || (sc === (CH[ch].sc || ORGC) && (c2 || '') === (CH[ch].g2 || ''));
/* ---- 貼圖與網格 ---- */
const artT = {}, artG = {}; let artLeft = 0, artDone, ARTP = new Promise(r => artDone = r);
for (const i in CH) { const im = new Image(); artLeft++; im.onload = im.onerror = () => { if (im.width) { const t = new T3.Texture(im); t.anisotropy = 4; t.needsUpdate = true; artT[i] = t; allP.forEach(g => { if (g.ch == i && !g.u.uTx.value) { g.u.uTx.value = t; g.body.visible = true; } }); } if (!--artLeft) artDone(); }; im.src = `img/${i > 100 ? 'b' : 'a'}/${i}.webp`; }
const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
function artGeo(i) { // 每個零件都有前後兩面；r = [點數, 輪廓點數, 0 身體 / 1 配件] …
  if (artG[i]) return artG[i]; if (ART[i].f4) return artG[i] = artGeo4(ART[i]); const A = ART[i], V = new Int16Array(b64(A.v)), F = new Uint16Array(b64(A.t)), n = V.length / 3, P = new Float32Array(n * 3), U = new Float32Array(n * 2), D = new Float32Array(n); for (let k = 0; k < n; k++) { const x = P[k * 3] = V[k * 3] / 200, y = P[k * 3 + 1] = V[k * 3 + 1] / 200; P[k * 3 + 2] = V[k * 3 + 2] / 200; U[k * 2] = (x - A.u[0]) / A.u[2]; U[k * 2 + 1] = (y - A.u[1]) / A.u[3]; }
  if (+i === 11) { for (let k = 0; k < F.length; k += 3) if (F[k] >= n - A.r[A.r.length - 3] * 2) F[k] = F[k + 1] = F[k + 2] = 0; } // 大哭：原本露在前面的愛心收掉，改放背後
  let o = 0; for (let q = 0; q < A.r.length; q += 3) { const m = A.r[q]; for (let k = 0; k < m * 2; k++) D[o + k] = A.r[q + 2] * 2 + (k >= m ? 1 : 0); o += m * 2; } const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.BufferAttribute(P, 3)); G.setAttribute('uv', new T3.BufferAttribute(U, 2)); G.setAttribute('sd', new T3.BufferAttribute(D, 1)); G.setIndex(new T3.BufferAttribute(F, 1)); G.computeVertexNormals();
  const N = G.attributes.normal; o = 0; for (let q = 0; q < A.r.length; q += 3) { const m = A.r[q]; for (let k = o; k < o + A.r[q + 1]; k++) if (V[k * 3 + 2] === V[(k + m) * 3 + 2]) { const v = V3(N.getX(k) + N.getX(k + m), N.getY(k) + N.getY(k + m), 0).normalize(); N.setXYZ(k, v.x, v.y, 0); N.setXYZ(k + m, v.x, v.y, 0); } o += m * 2; } G.computeBoundingSphere(); return artG[i] = G;
}
function artGeo4(A) { // r = [點數, 0 身體 / 1 帽子 / 2 貼圖配件 / 3 單色配件, 固定用哪一面的圖(0 = 四面混合), 顏色] …；q = 貼圖座標
  const V = new Int16Array(b64(A.v)), Q = new Int16Array(b64(A.q)), n = V.length / 3, P = new Float32Array(n * 3), T = new Float32Array(n * 3), D = new Float32Array(n * 2), K = new Float32Array(n * 3), k = new T3.Color(); let x0 = 0, z0 = 0; for (let i = 0; i < n * 3; i++) { P[i] = V[i] / 400; T[i] = Q[i] / 3e4; }
  let o = 0; for (let q = 0; q < A.r.length; q += 4) { const [m, l, sr, c] = A.r.slice(q, q + 4); if (c >= 0) k.setHex(c); for (let i = o; i < o + m; i++) { D[i * 2] = l; D[i * 2 + 1] = sr; K[i * 3] = k.r; K[i * 3 + 1] = k.g; K[i * 3 + 2] = k.b; } if (l === 1) { let x = 1e9, X = -1e9, z = 1e9, Z = -1e9, Y = 0; for (let i = o; i < o + m; i++) { x = Math.min(x, P[i * 3]); X = Math.max(X, P[i * 3]); z = Math.min(z, P[i * 3 + 2]); Z = Math.max(Z, P[i * 3 + 2]); if (P[i * 3 + 1] > Y) { Y = P[i * 3 + 1]; x0 = P[i * 3]; z0 = P[i * 3 + 2]; } } let bz = 1e9; A.cb = [x0, 0, z0]; for (let i = o; i < o + m; i++) if (Math.abs(P[i * 3] - x0) < 1.2 && P[i * 3 + 2] < bz) bz = P[i * 3 + 2]; let by = 99; for (let i = o; i < o + m; i++) if (P[i * 3 + 2] < z0 && Math.abs(P[i * 3] - x0) < 1.5) by = Math.min(by, P[i * 3 + 1]); A.cb[1] = by; for (let i = o; i < o + m; i++) { K[i * 3] = P[i * 3] - x0; K[i * 3 + 1] = P[i * 3 + 1] - Y; K[i * 3 + 2] = P[i * 3 + 2] - z0; } } o += m; }
  const G = new T3.BufferGeometry(), at = (k, a, s) => G.setAttribute(k, new T3.BufferAttribute(a, s)); at('position', P, 3); at('tp', T, 3); at('sd', D, 2); at('kc', K, 3); G.setIndex(new T3.BufferAttribute(new Uint16Array(b64(A.t)), 1)); G.computeVertexNormals(); G.computeBoundingSphere(); return G;
}
const VS_A = `attribute float sd;uniform float uS,uM,uT,uJ,uW,uHt;varying vec2 vU;varying float vS,vP,vSd;varying vec3 vN,vV,vO,vOn;
#include <fog_pars_vertex>
void main(){vec3 p=position;vU=uv;vP=step(1.5,sd);vS=sd-vP*2.;vOn=normal;vO=position;float h=clamp(p.y/uHt,0.,1.),b=sin(h*3.1416);
p.xz*=1.+b*(uJ*.16+.012*sin(uT*2.1+h*3.))+uM*.016*sin(uS*2.-h*5.);p.y+=h*.18*sin(uT*2.4+p.x*.22);p.x+=uW*h*h*2.2;
vec4 mvPosition=modelViewMatrix*vec4(p,1.);vV=-mvPosition.xyz;vN=normalMatrix*normal;vSd=1.-abs(dot(normalize(vV),normalize(normalMatrix[2])));gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FS_A = `uniform sampler2D uTx;uniform vec3 uC,uC2,uC3,uCap,uL,uUp,uKey;uniform float uPk,uR,uR3,uRc,uLm,uLc,uGx,uGd,uHt,uWd;varying vec2 vU;varying float vS,vP,vSd;varying vec3 vN,vV,vO,vOn;
#include <common>
#include <fog_pars_fragment>
vec3 tint(vec3 t,float L,float m){float k=L/m;return k<1.?t*pow(k,.62)*mix(mix(vec3(1.),t,.45),vec3(1.),k):mix(t,vec3(1.),pow(clamp((k-1.)/(1./m-1.),0.,1.),.8));}
vec3 at(vec2 u,float k){return texture2D(uTx,vec2((clamp(u.x,.003,.997)+k)*.25,(clamp(u.y,.004,.996)+(vP>.5?0.:1.))*.5)).rgb;}
void main(){vec3 o=normalize(vOn);float sa=smoothstep(.04,.3,vSd)*smoothstep(.8,.42,abs(o.z));if(vS>.5)sa=1.;
vec3 c=mix(at(vU,0.),at(vU,1.),sa),m=mix(at(vU,2.),at(vU,3.),sa);float L=dot(c,vec3(.299,.587,.114));
if(uR>.5){vec3 t=uC;if(uGx>.5)t=mix(uC,uC2,uGd>.5?smoothstep(-.3,.32,vO.x/uWd):smoothstep(.85,.12,vO.y/uHt));vec3 r0=c;c=mix(c,tint(t,L,uLm),m.r);if(uPk>.5&&vP<.5&&sa<.5){float p=smoothstep(.05,.17,r0.r-r0.g)*smoothstep(-.03,.06,r0.b-r0.g)*smoothstep(-.27,-.03,r0.r-r0.b)*(1.-smoothstep(.25,.6,r0.r-r0.b))*smoothstep(.5,.7,r0.r)*(1.-m.g);c=mix(c,mix(tint(t,uLm*1.12,uLm),vec3(1.,.5,.58),.72*p),smoothstep(0.,.45,p));}}
if(uR3>.5)c=mix(c,tint(uC3,L,uLc),m.b);vec3 n=normalize(vN),v=normalize(vV);float nv=clamp(dot(n,v),0.,1.),kd=dot(n,uKey)*.5+.5,off=smoothstep(.02,.35,vSd)*(1.-vS)+vS;
c*=mix(vec3(.8,.82,.93),vec3(1.),smoothstep(.1,.7,kd));c*=mix(.84,1.,smoothstep(0.,.16,vO.y/uHt));c+=(c*.45+vec3(.12,.14,.17))*pow(1.-nv,3.)*.6;
float s=pow(max(0.,dot(n,normalize(v+uKey*1.1))),70.),s2=smoothstep(.93,.975,dot(n,normalize(vec3(-.5,.62,.6))));c=mix(c,vec3(1.),clamp(s*.42+s2*.42*off,0.,.85)*mix(.35,1.,off));
if(m.g>.02){vec3 k=uRc>.5?uCap:vec3(.15,.155,.18);float h=max(0.,dot(n,normalize(v+uKey)));vec3 q=k*mix(.66,1.22,smoothstep(.05,.95,kd))+vec3(.13,.135,.15)*pow(h,7.);q=q*mix(.75,1.,smoothstep(.02,.2,L))+vec3(.17)*smoothstep(.3,.9,L);c=mix(c,q,smoothstep(.02,.6,m.g));}
gl_FragColor=vec4(c*uL,1.);
#include <fog_fragment>
}`;
const VS_4 = VS_A.replace('attribute float sd;', 'attribute vec2 sd;attribute vec3 tp,kc;varying vec3 vT,vK;varying float vF;').replace('varying vec2 vU;varying float vS,vP,vSd;', 'varying float vP;').replace('vU=uv;vP=step(1.5,sd);vS=sd-vP*2.;', 'vP=sd.x;vF=sd.y;vT=tp;vK=kc;').replace(/vSd=1\..*?;gl_/, 'gl_');
const FS_4 = `uniform sampler2D uTx;uniform vec3 uC,uC2,uC3,uCap,uL,uUp,uKey;uniform float uPk,uR,uRc,uLm,uGx,uHt,uOf;uniform vec3 uCb;varying float vP,vF;varying vec3 vT,vK,vN,vV,vO,vOn;
#include <common>
#include <fog_pars_fragment>
vec3 tint(vec3 t,float L,float m){float k=L/m;return k<1.?t*pow(k,.62)*mix(mix(vec3(1.),t,.45),vec3(1.),k):mix(t,vec3(1.),pow(clamp((k-1.)/(1./m-1.),0.,1.),.8));}
vec3 cloth(vec3 k,vec3 n,vec3 v,float kd){float h=max(0.,dot(n,normalize(v+uKey)));return k*mix(.66,1.22,smoothstep(.05,.95,kd))+vec3(.13,.135,.15)*pow(h,7.)+vec3(.05,.055,.07)*pow(1.-max(0.,dot(n,v)),3.);}
vec3 at(float h,float k,float r){return texture2D(uTx,vec2((clamp(h*.5+.5,.004,.996)+k)*.25,1.-(r+1.-clamp(vT.y*.5+uOf,.004,.996))*.25)).rgb;}
vec3 mx4(vec4 w,float r){return at(vT.x,0.,r)*w.x+at(vT.z,1.,r)*w.y+at(vT.x,2.,r)*w.z+at(vT.z,3.,r)*w.w;}
void main(){vec3 o=normalize(vOn),c,n=normalize(vN),v=normalize(vV);float nv=clamp(dot(n,v),0.,1.),kd=dot(n,uKey)*.5+.5,gl=.26;
if(vP>2.5){c=vK*mix(.62,1.06,smoothstep(0.,.9,kd));c+=vK*.10*max(0.,n.y);c=mix(c,vec3(1.),.10*pow(1.-nv,3.));gl=.6;}
else if(vP>.5&&vP<1.5){c=cloth(uRc>.5?uCap:vec3(.15,.155,.18),n,v,kd);gl=0.;}
else{vec4 w;if(vF>.5)w=vec4(vF<1.5?1.:0.,0.,vF>1.5?1.:0.,0.);else{vec2 d=o.xz+.7*vO.xz/(length(vO.xz)+2.);if(vP>1.5)d=o.xz;d/=max(length(d),1e-3);vec2 a=pow(abs(d),vec2(4.));a.y*=d.y>0.?(vP<.5?5.:2.2):1.;a/=a.x+a.y;w=vec4(d.y>0.?a.y:0.,d.x>0.?a.x:0.,d.y>0.?0.:a.y,d.x>0.?0.:a.x);}
c=mx4(w,floor(vP+.5));float L=dot(c,vec3(.299,.587,.114));
if(vP<.5&&uR>.5){float m=mx4(w,3.).r;vec3 t=uC;if(uGx>.5)t=mix(uC,uC2,smoothstep(.85,.12,vO.y/uHt));vec3 r0=c;c=mix(c,tint(t,L,uLm),m);if(uPk>.5){float p=smoothstep(.05,.17,r0.r-r0.g)*smoothstep(-.03,.06,r0.b-r0.g)*smoothstep(-.27,-.03,r0.r-r0.b)*(1.-smoothstep(.25,.6,r0.r-r0.b))*smoothstep(.5,.7,r0.r);c=mix(c,mix(tint(t,uLm*1.12,uLm),vec3(1.,.5,.58),.72*p),smoothstep(0.,.45,p));}}
c*=mix(vec3(.8,.83,.94),vec3(1.),smoothstep(.1,.7,kd));c*=mix(.84,1.,smoothstep(0.,.16,vO.y/uHt));c+=(c*.45+vec3(.14,.17,.2))*pow(1.-nv,2.6)*(vP>.5?.45:.75);}
float s=pow(max(0.,dot(n,normalize(v+uKey*1.1))),60.);c=mix(c,vec3(1.),clamp(s*gl,0.,.8));
gl_FragColor=vec4(c*uL,1.);
#include <fog_fragment>
}`;
let hG; const heartG = () => { if (hG) return hG; const s = new T3.Shape(); s.moveTo(0, -5.200); s.bezierCurveTo(-3, -3, -6.600, -.4, -6.600, 2.400); s.bezierCurveTo(-6.600, 6.200, -1.600, 6.600, 0, 3.300); s.bezierCurveTo(1.600, 6.600, 6.600, 6.200, 6.600, 2.400); s.bezierCurveTo(6.600, -.4, 3, -3, 0, -5.200); const g = new T3.ExtrudeGeometry(s, { depth: .6, bevelEnabled: true, bevelThickness: 2.200, bevelSize: 1.300, bevelOffset: -1, bevelSegments: 6, curveSegments: 14 }), L = []; g.translate(0, 0, -.3); part(L, g, '#ee5563'); return hG = merge(L); };
const uKEY = { value: V3(-.42, .74, .52).normalize() };
const M4 = () => new T3.Matrix4(), chMat = (L, M) => { for (const q of L) q[2].premultiply(M); return L; }, clampN = (v, a, b) => Math.max(a, Math.min(b, v));
function personC(o) {
  const ch = CH[o.ch] ? o.ch : 13, D = CH[ch], A = ART[ch], g = new T3.Group(), q = new T3.Group(), raw = isOrg(ch, o.sc, o.c2), col = raw ? (D.sc || ORGC) : o.sc, w = o.wear || {}, J = o.adj || {}, C = k => ({ value: new T3.Color(k) }), F = v => ({ value: v }); g.add(q); g.q = q; g.col = col; g.ch = ch; g.key = ''; g.res = 1; g.fk = 0;
  const u = { uTx: F(artT[ch] || null), uC: C(col), uC2: C(o.c2 || col), uC3: C(o.c3 || col), uCap: C(o.capc || CAP), uL, uUp: { value: V3(0, 1, 0) }, uKey: uKEY, uR: F(raw ? 0 : 1), uR3: F(A.co && (o.c3 || !raw && ch !== 3) ? 1 : 0), uRc: F(A.cap && o.capc && o.capc !== CAP ? 1 : 0), uLm: F(A.lm), uLc: F(A.lc || .6), uPk: F([7, 21, 11, 12, 16].includes(+ch) ? 0 : 1), uGx: F(o.c2 && !raw ? 1 : 0), uGd: F(D.gd ? 1 : 0), uHt: F(A.h), uWd: F(A.w), uS: F(0), uM: F(0), uT: F(0), uJ: F(0), uW: F(0), uQ: F(1), uBk: F(0), uB: C(col), fogColor: C('#fff'), fogNear: F(1), fogFar: F(9e3), fogDensity: F(0) };
  u.uOf = F(A.o || 0); if (A.f4) { artGeo(ch); u.uCb = { value: V3(...(A.cb || [0, 0, 0])) }; } if (A.f4) u.uPk.value = +ch === 114 ? 0 : 1; const m = new T3.ShaderMaterial({ uniforms: u, vertexShader: A.f4 ? VS_4 : VS_A, fragmentShader: A.f4 ? FS_4 : FS_A, fog: true, extensions: { derivatives: true } }); g.u = m.u = u; g.us = [u]; g.body = new T3.Mesh(artGeo(ch), m); g.body.visible = !!artT[ch]; g.body.castShadow = true; q.add(g.body);
  if (+ch === 11) { const e = new T3.Mesh(heartG(), matte); e.position.set(A.hd[0], 8.200, -A.bz - .400); e.rotation.set(.1, 3.1416, 0); e.scale.setScalar(1.100); e.castShadow = true; q.add(e); } // 背面抱著整顆愛心
  const zf = A.ey[3], pw = A.w * 1.02, pd = Math.min(26, (zf + A.bz) * 1.250); g.pw = [pw, pd]; const pool = new T3.Mesh(poolG, new T3.MeshBasicMaterial({ map: poolT, color: new T3.Color(col).multiplyScalar(.55), transparent: true, opacity: .4, depthWrite: false })); pool.position.set(0, .9, 0); pool.scale.set(pw, 1, pd); g.add(pool); g.pool = pool;
  // 裝備依照每一隻的頭、眼睛、脖子位置對位
  const T = (x, y, z) => M4().makeTranslation(x, y, z), K = (a, b, c) => M4().makeScale(a, b, c), solo = (id, s, M) => { const P = []; wearParts(P, id); chMat(P, M); const ge = merge(P); ge.computeBoundingBox(); const c = ge.boundingBox.getCenter(V3(0, 0, 0)), [z, dy, dx] = J[s] || [1, 0, 0]; ge.translate(-c.x, -c.y, -c.z); const e = new T3.Mesh(ge, gearM); e.castShadow = true; e.position.set(c.x + dx, c.y + dy, c.z); e.scale.setScalar(z); q.add(e); };
  const [hx, hy, hw] = A.hd, hs = clampN(hw / 7.600, .62, 1.150), [ex, ey, es, ez] = A.ey, [nx, ny, nw] = A.nk;
  if (w.head) solo(w.head, 'head', T(hx, hy, 0).multiply(K(hs, hs, hs)).multiply(T(0, w.head === 'h6' ? -20.800 : -20.300, 0))); if (w.eyes) { const s = clampN(es / 2.950, .55, 1.500); solo(w.eyes, 'eyes', T(ex, ey, ez + .5).multiply(K(s, s, s * .8)).multiply(T(0, -14.200, -7))); } if (w.neck) solo(w.neck, 'neck', T(nx, ny, 0).multiply(K(nw / 8.700, clampN(nw / 10, .8, 1.150), clampN((zf + A.bz) / 2 / 7, .7, 1.300))).multiply(T(0, -8.700, 0))); if (w.back) solo(w.back, 'back', T(hx, A.h * .52 - 11.500, 7.200 - A.bz));
  for (const [k, s] of [['hand', -1], ['handL', 1]]) if (w[k]) { const h = handThing(w[k]), [z, dy, dx] = J[k] || [1, 0, 0]; h.position.set(s * (A.w / 2 - .5) + dx, Math.min(12, A.h * .55) + dy, 3.500); h.rotation.z = s * -.12; h.scale.setScalar(z); q.add(h); }
  g.hx = hx; g.top = hy + (w.head ? 4 : .6); g.ph = Math.random() * 5; allP.push(g); for (const k of ['aL', 'aR', 'lL', 'lR']) g[k] = new T3.Object3D(); g.tail = new T3.Object3D(); g.j = 0; g.jv = 0; g.pa = 0; return g;
}
// 路人：23 隻輪流出場，配色隨機
let pedQ = []; const pedLook = () => { if (!pedQ.length) pedQ = shuf(Object.keys(CH).map(Number).filter(i => i < 100)); const ch = pedQ.pop(); return { ch, sc: pick([...RESID, '#7fc4ff', '#5fd0e0', CH[ch].sc || ORGC]), c2: Math.random() < .3 ? pick(RESID) : '', c3: Math.random() < .6 ? pick(RESID) : '', capc: Math.random() < .5 ? CAP : pick(CAPSW), wear: {}, blush: 0, face: 0 }; };
// 走到旁邊偶爾會說一句口頭禪
let chT = 2; function chatter(dt) { if ((chT -= dt) > 0) return; chT = 3.500 + Math.random() * 3; const L = peds.filter(p => p.o.ch && Math.hypot(p.x - S.x, p.y - S.y) < 95); if (!L.length) return; const p = pick(L); p.wait = 2.200; p.look = 1; say(p.x, p.y, 34, CH[p.o.ch].say, 2.400); boing(p.g, 5); }

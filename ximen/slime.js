// 史萊姆居民：身體、表情、裝備、軟軟的移動。造型依照玩家的原畫設計。
const CAP = '#191a1b', BOSS = '#3f9fe0';
const SWATCH = ['#5fd6a2', '#ff8fb0', '#ffc93c', '#b58cff', '#ff9a4d', '#7fe0e8', '#ff6f7d', '#a8e05f', '#f3b6ff', '#ffd9a8', '#c9d3e6', '#8f7bff'];
// ---- 身體：用距離場把頭、肚子、小手、小腳、尾巴融成一體，再轉成網格 ----
const smin = (a, b, k) => { const h = Math.max(0, Math.min(1, .5 + .5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };
const ell = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const p = Math.hypot(x / a, y / b, z / c), q = Math.hypot(x / a / a, y / b / b, z / c / c); return q < 1e-6 ? -Math.min(a, b, c) : p * (p - 1) / q; };
const cpl = (x, y, z, A, B, r0, r1) => { const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r0 + (r1 - r0) * t); };
function sdf(key) { // key：L/R = 左右手舉起來，E = 貓耳
  const up = { 1: key.includes('L'), '-1': key.includes('R') }, ears = key.includes('E');
  return (x, y, z, out) => {
    let b = ell(x, y, z, 0, 13.100, -.2, 7.300, 8, 6.900); b = smin(b, ell(x, y, z, 0, 6.400, 0, 8.300, 7, 7.900), 3.500); b = smin(b, ell(x, y, z, 0, 1.900, .2, 10.100, 2.700, 9.400), 3.200);
    if (ears) for (const s of [-1, 1]) b = smin(b, cpl(x, y, z, [s * 4.200, 17.500, 0], [s * 6.100, 23.400, -.2], 2.500, .35), 1.300);
    b = smin(b, cpl(x, y, z, [0, 2.600, -7], [1.300, 2.300, -12], 2.700, 1.700), 2.400); b = smin(b, cpl(x, y, z, [1.300, 2.300, -12], [3.300, 3.200, -15.200], 1.600, .5), 1.200);
    for (const s of [-1, 1]) b = smin(b, ell(x, y, z, s * 4, 1.500, 8.300, 2.700, 1.700, 2.500), 1.100);
    let a = 99; for (const s of [-1, 1]) if (up[s]) { a = Math.min(a, smin(smin(cpl(x, y, z, [s * 6.600, 6.600, 1], [s * 11, 8.600, 1.600], 2.500, 2), cpl(x, y, z, [s * 11, 8.600, 1.600], [s * 11.900, 14.500, 1.800], 2, 1.700), 1.200), ell(x, y, z, s * 11.700, 16.400, 1.800, 2.500, 2.800, 2.400), 1.400)); } else a = Math.min(a, smin(cpl(x, y, z, [s * 6.800, 9.800, 2], [s * 9.100, 5.600, 4.300], 1.800, 1.900), ell(x, y, z, s * 9, 5.100, 4.800, 2.100, 2.200, 2.100), 1));
    if (out) { const h = Math.max(0, 1 - Math.abs(a - b) / 1.500); out.cr = h; } const d = smin(a, b, 1.250); return -smin(-d, y, .9);
  };
}
const geoC = {};
function slimeGeo(key = '', res = 1, F) {
  const id = key + res; if (geoC[id]) return geoC[id]; const f = F || sdf(key), h = res, [x0, y0, z0] = F ? F.lo : [-16, -1.200, -17.500], nx = Math.ceil(F ? (F.hi[0] - x0) / h : 32 / h) + 1, ny = Math.ceil(F ? (F.hi[1] - y0) / h : (key.includes('E') ? 26.500 : 24) / h) + 1, nz = Math.ceil(F ? (F.hi[2] - z0) / h : 30.500 / h) + 1, D = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[I(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], C = [], ix = [], o = {}, e = .05, gr = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, n = 0, m = 0; const d = []; for (let q = 0; q < 8; q++) { d[q] = D[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (d[q] < 0) m++; } if (!m || m === 8) continue;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b) && d[a] < 0 !== d[a | b] < 0) { const t = d[a] / (d[a] - d[a | b]); sx += (a & 1) + (b === 1 ? t : 0); sy += (a >> 1 & 1) + (b === 2 ? t : 0); sz += (a >> 2) + (b === 4 ? t : 0); n++; }
    let x = x0 + (i + sx / n) * h, y = y0 + (j + sy / n) * h, z = z0 + (k + sz / n) * h, g; for (let s = 0; s < 3; s++) { g = gr(x, y, z); const v = f(x, y, z) * .8; x -= g[0] * v; y -= g[1] * v; z -= g[2] * v; } g = gr(x, y, z); f(x, y, z, o); V[I(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(...g); C.push(o.cr);
  }
  const qd = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = D[I(i, j, k)] < 0; if (a !== D[I(i + 1, j, k)] < 0) qd(V[I(i, j - 1, k - 1)], V[I(i, j, k - 1)], V[I(i, j, k)], V[I(i, j - 1, k)], a); if (a !== D[I(i, j + 1, k)] < 0) qd(V[I(i - 1, j, k - 1)], V[I(i - 1, j, k)], V[I(i, j, k)], V[I(i, j, k - 1)], a); if (a !== D[I(i, j, k + 1)] < 0) qd(V[I(i - 1, j - 1, k)], V[I(i, j - 1, k)], V[I(i, j, k)], V[I(i - 1, j, k)], a); }
  const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); G.setAttribute('cr', new T3.Float32BufferAttribute(C, 1)); G.setIndex(ix); return geoC[id] = G;
}
// ---- 果凍材質：半透明、內部小氣泡、透光、內側柔光邊；五官直接畫在表面 ----
const uL = { value: new T3.Color(1, 1, 1) };
const VS_J = `attribute float cr;uniform float uS,uM,uT,uJ,uQ,uW;varying vec3 vO,vN,vV,vC,vOn;varying float vCr;
#include <fog_pars_vertex>
void main(){vec3 p=position;vO=position;vOn=normal;vCr=cr;float h=p.y/21.2,low=1.-smoothstep(.04,.42,h),an=atan(p.x,p.z);
float lw=low*(1.-uQ*.8);p.xz*=1.+lw*(uM*.14*sin(uS-h*9.)+sin(an*5.+uT*2.2)*(.014+uM*.045));p.z-=lw*uM*(1.6+1.6*sin(uS+1.2))*step(p.z,0.)*abs(p.z)*.1;
if(uQ>.5){float b=sin(clamp(h,0.,1.)*3.1416);p.xz*=1.+b*(uJ*.14+.012*sin(uT*2.1+h*3.))+uM*.014*sin(uS*2.-h*5.);}
vec4 mvPosition=modelViewMatrix*vec4(p,1.);vV=-mvPosition.xyz;vN=normalMatrix*normal;vC=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FS_J = `uniform vec3 uA,uK,uB,uL;uniform float uT,uBk,uBl,uOp;uniform int uF;uniform sampler2D uTx;uniform vec3 uC2;uniform float uTs,uEy,uGx,uGd,uHt,uDk;varying vec3 vO,vN,vV,vC,vOn;varying float vCr;
#include <common>
#include <fog_pars_fragment>
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float el(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y);}
void main(){vec3 n=normalize(vN),v=normalize(vV);n=normalize(n+.035*vec3(sin(vO.y*1.3+uT*1.6),0.,sin(vO.x*1.1+uT*1.3)));float nv=clamp(dot(n,v),0.,1.),e=1.-nv;
float g=clamp(vO.y/21.*.66+.34*(n.x*.5+.5),0.,1.);vec3 c=mix(mix(uB,uK,smoothstep(.02,.5,g)),uA,smoothstep(.5,.95,g));
if(uGx>.5){float t=uGd>.5?smoothstep(-8.,8.,vO.x):smoothstep(uHt*.95,uHt*.12,vO.y);c=mix(c,uC2*(.5+.55*dot(c,vec3(.34))/max(.2,dot(uK,vec3(.34)))),t);}
if(uDk>.5)c*=mix(vec3(1.),vec3(.16,.5,.82),(1.-smoothstep(.25,.85,e))*(.55+.45*smoothstep(4.,16.,vO.y)));
vec3 rd=normalize(normalize(vO-vC)-normalize(vOn)*.32),oc=vec3(0.,8.,0.)-vO;float b=dot(oc,rd),d2=dot(oc,oc)-b*b;
c=mix(c,mix(uA,vec3(1.),.35),exp(-d2/26.)*.26);c=mix(c,uB,smoothstep(20.,80.,d2)*.16);
oc=vec3(3.4,3.2,2.)-vO;b=dot(oc,rd);d2=dot(oc,oc)-b*b;c+=mix(uA,vec3(1.),.45)*exp(-d2/7.)*.3;
for(int i=0;i<8;i++){float f=float(i);vec3 q=vec3(sin(f*2.4)*5.,2.5+mod(f*3.7+uT*(.35+.08*f),15.),cos(f*1.9+1.)*4.)-vO;float t=dot(q,rd);float d=sqrt(max(0.,dot(q,q)-t*t)),r=.26+.34*fract(f*.618);if(t>0.){float w=1.-smoothstep(r*.86,r,d);c=mix(c,mix(uA,vec3(1.),.6),w*(.16+.6*smoothstep(r*.55,r*.9,d)));}}
vec2 dr=normalize(n.xy+1e-4);float bd=smoothstep(.3,.5,e)*(1.-smoothstep(.56,.8,e)),mL=smoothstep(.5,.97,dot(dr,vec2(-.72,.69))),mR=smoothstep(.72,.99,dot(dr,vec2(.96,.28)));
float hl=bd*(mL*.9+mR*.62);c=mix(c,vec3(1.),clamp(hl,0.,1.));c+=mix(uA,vec3(1.),.3)*smoothstep(.45,.95,e)*smoothstep(.15,-.6,n.y)*.28;
if(uTs>.5){float wy=uHt*.2+sin(vO.x*.32+.8)*uHt*.055,fz=smoothstep(.1,.5,vOn.z);c=mix(c,c*vec3(.87,.93,1.)+uA*.06,fz*(1.-smoothstep(-.05,.12,vO.y-wy))*.7);c+=vec3(.2)*fz*(1.-smoothstep(.02,.2,abs(vO.y-wy)));c=mix(c,mix(uA,vec3(1.),.78),smoothstep(.66,.95,e)*.8);}else c=mix(c,uB*.92,smoothstep(.8,1.,e)*.5);c=mix(c,uB*.9,smoothstep(.55,1.,vCr)*.42);
vec3 hv=normalize(v+vec3(-.42,.62,.66));c+=vec3(1.)*pow(max(0.,dot(n,hv)),260.)*.75;
float al=mix(uOp,.98,smoothstep(.2,.85,e));al=max(al,clamp(hl,0.,1.)*.98);
if(uTs>.5&&vOn.z>.02){vec2 q=vO.xy;float dy=q.y-uEy,vis=1.;if(uBk>.5&&uEy>0.&&abs(dy)<1.7){dy/=.16;vis=step(abs(dy),1.7);q.y=uEy+dy;}vec4 tx=texture2D(uTx,vec2((q.x+18.)/36.,q.y/30.))*vis*smoothstep(.02,.16,vOn.z);c=c*(1.-tx.a)+tx.rgb;al=max(al,tx.a);}
if(uTs<.5&&vO.z>0.&&vO.y>8.){vec2 p=vec2(atan(vO.x,vO.z+.6)*7.1,vO.y);float aa=max(fwidth(p.y),.02)*1.1;vec2 q=vec2(abs(p.x),p.y);
if(uBl>.5){float w=exp(-dot((q-vec2(5.1,12.7))*vec2(1.,1.15),(q-vec2(5.1,12.7))*vec2(1.,1.15))/1.5);c=mix(c,vec3(1.,.56,.66),w*.78);}
vec2 E=q-vec2(2.75,14.1);float ry=.6;if(uF==1){float s=.27;E=vec2(E.x*cos(s)+E.y*sin(s)*-1.,E.x*sin(s)*-1.+E.y*cos(s));E.y=-E.y;ry=.42;}ry=mix(ry,.13,uBk);
float d=el(E,vec2(1.12,ry)),m=9.;
if(uF==0)m=sg(p,vec2(-1.45,12.75),vec2(1.45,12.75))-.115;else if(uF==1)m=sg(q,vec2(0.,12.1),vec2(1.6,12.95))-.13;else if(uF==2){m=max(el(p-vec2(0.,12.85),vec2(1.6,2.2)),p.y-12.95);}
else if(uF==3)m=abs(p.y-12.6-.36*sin(p.x*1.75+1.2))-.12+max(0.,abs(p.x)-1.6)*3.;else if(uF==4)m=min(sg(p,vec2(-1.7,12.6),vec2(1.7,12.6)),sg(q,vec2(1.7,12.05),vec2(1.7,13.15)))-.1;else m=max(abs(length(p-vec2(0.,14.05))-1.7)-.12,p.y-12.85);
float k=1.-smoothstep(-aa,aa,min(d,m));c=mix(c,vec3(.13,.135,.15),k);al=max(al,k);if(uF==2){float t=1.-smoothstep(-aa,aa,max(m+.12,el(p-vec2(0.,11.1),vec2(.95,.75))));c=mix(c,vec3(1.,.5,.58),t);}}
gl_FragColor=vec4(c*uL,al);
#include <fog_fragment>
}`;
function jelly(col, grad) {
  const k = new T3.Color(col), h = {}; k.getHSL(h); const a = grad ? new T3.Color(grad[0]) : new T3.Color().setHSL(h.h, Math.min(1, h.s * 1.050), Math.min(.86, h.l + .09)), m = grad ? new T3.Color(grad[1]) : k.clone().lerp(new T3.Color('#fff'), .1), b = grad ? new T3.Color(grad[2]) : new T3.Color().setHSL((h.h + (h.h > .08 && h.h < .2 ? -.025 : .012) + 1) % 1, Math.min(1, h.s * .95 + .04), Math.max(.22, h.l - .16));
  const u = { uA: { value: a }, uK: { value: m }, uB: { value: b }, uS: { value: 0 }, uM: { value: 0 }, uT: { value: 0 }, uBk: { value: 0 }, uBl: { value: 0 }, uOp: { value: .8 }, uF: { value: 0 }, uTx: { value: null }, uTs: { value: 0 }, uEy: { value: -9 }, uC2: { value: new T3.Color() }, uGx: { value: 0 }, uGd: { value: 0 }, uHt: { value: 21 }, uDk: { value: 0 }, uJ: { value: 0 }, uQ: { value: 0 }, uW: { value: 0 }, fogColor: { value: new T3.Color() }, fogNear: { value: 1 }, fogFar: { value: 9e3 }, fogDensity: { value: 0 }, uL };
  const M = new T3.ShaderMaterial({ uniforms: u, vertexShader: VS_J, fragmentShader: FS_J, transparent: true, fog: true, extensions: { derivatives: true } }); M.u = u; return M;
}
const poolT = texOf(canv(128, 128, c => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.42, 'rgba(255,255,255,.62)'); g.addColorStop(.72, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); })), poolG = new T3.PlaneGeometry(1, 1); poolG.rotateX(-1.5708);
const halfR = new T3.TorusGeometry(1, .16, 8, 22, 3.1416);
const crescent = (R = 9) => { const s = new T3.Shape(); s.absarc(0, 0, R, .7, 5.4, false); s.absarc(R * .5, -R * .06, R * .78, 5.050, 1.150, true); const g = new T3.ExtrudeGeometry(s, { depth: 1.600, bevelEnabled: true, bevelSize: .7, bevelThickness: .7, bevelSegments: 2, curveSegments: 18 }); g.translate(0, 0, -.8); return g; };

/* 裝備：路上撿得到。perk 會真的影響遊戲 */
const GEAR = {
  h1: ['草帽', 'head', '曬太陽也不怕'], h2: ['貓耳髮箍', 'head', '貓咪更喜歡你：餵一次算兩顆愛心', { cat: 1 }], h3: ['小皇冠', 'head', '人氣度 +1 顆星', { star: 1 }], h4: ['派對帽', 'head', '每天都像生日'], h5: ['廚師帽', 'head', '深海料理王同款'], h6: ['大耳機', 'head', '撿錢範圍變大', { mag: 16 }], h7: ['小黃鴨', 'head', '呱，頭頂的好朋友'], h8: ['聖誕帽', 'head', '十二月限定的心情'],
  e1: ['圓框眼鏡', 'eyes', '看起來很聰明'], e2: ['墨鏡', 'eyes', '太酷了'], e3: ['護目鏡', 'eyes', '布丁技師同款'], e4: ['愛心眼鏡', 'eyes', '看什麼都可愛'],
  n1: ['紅圍巾', 'neck', '冬天必備'], n2: ['蝴蝶領結', 'neck', '任務獎金 +10%', { tip: .1 }], n3: ['鈴鐺項圈', 'neck', '走路叮叮噹'],
  b1: ['天使翅膀', 'back', '移動速度 +20%', { sp: .2 }], b2: ['英雄披風', 'back', '移動速度 +10%', { sp: .1 }], b3: ['小背包', 'back', '撿到的錢 +1 元', { plus: 1 }], b4: ['黃色月亮', 'back', '從箱子裡掉出來的月亮，撿錢範圍變大', { mag: 10 }],
  w1: ['珍珠奶茶', 'hand', '半糖少冰'], w2: ['氣球', 'hand', '輕飄飄的'], w3: ['仙女棒', 'hand', '亮晶晶'], w4: ['玩具槌', 'hand', '敲起來會啾啾叫']
};
const SLOT = { head: '頭上', eyes: '眼睛', neck: '脖子', back: '背後', hand: '手上' };
const perk = k => Object.values(S.wear).reduce((a, i) => a + ((GEAR[i] && GEAR[i][3] || {})[k] || 0), 0);
// 把配件零件放進 L；手上的東西回傳給手臂
function wearParts(L, id, k = '#ee6079') {
  const c2 = light(k, .5); switch (id) {
    case 'cap': part(L, capH, k, .2, 15.900, -.3, 8, 6.300, 8, -.06); part(L, sphH, k, 4.800, 16.600, 6.200, 4.600, .8, 4.800, .12, .65); part(L, cyl, k, 0, 15.600, -.1, 7.900, 1.300, 7.900); break;
    case 'hat': part(L, capH, k, 0, 16, -.3, 7.600, 7, 7.600, -.05); part(L, sphH, k, 0, 16.600, 6.600, 5.200, .8, 4, .12); part(L, sphL, c2, 0, 23, -.6, 1.200, .9, 1.200); break;
    case 'h1': part(L, cyl, '#f2cf7e', 0, 17.600, 0, 12, .8, 12); part(L, capH, '#f7dc97', 0, 17.300, 0, 6.800, 6.500, 6.800); part(L, cyl, '#ee6079', 0, 18.700, 0, 6.950, 1.600, 6.950); break;
    case 'ears': for (const s of [-1, 1]) { part(L, cone, k, s * 4.600, 20.600, 0, 2.600, 5.400, 1.900, 0, 0, s * -.38); part(L, cone, '#ffc3cf', s * 4.500, 20.300, .9, 1.500, 3.400, 1.200, 0, 0, s * -.38); } break;
    case 'h2': part(L, halfR, '#ff8fb0', 0, 14.500, 0, 7.300, 7.100, 5); for (const s of [-1, 1]) { part(L, cone, '#ff8fb0', s * 4.600, 21.400, 0, 2.600, 5.200, 1.900, 0, 0, s * -.38); part(L, cone, '#fff', s * 4.500, 21.100, .9, 1.500, 3.300, 1.200, 0, 0, s * -.38); } break;
    case 'h3': case 'crown': part(L, cyl, '#ffcf3a', 0, 20.600, 0, 4.500, 2.200, 4.500); for (let i = 0; i < 6; i++) { const a = i * 1.047; part(L, cone, '#ffcf3a', Math.cos(a) * 3.900, 22.700, Math.sin(a) * 3.900, 1.200, 3.600, 1.200); part(L, sphL, i % 2 ? '#ee6079' : '#5fd6e8', Math.cos(a) * 3.900, 24.700, Math.sin(a) * 3.900, .7, .7, .7); } break;
    case 'h4': part(L, cone, '#b58cff', 0, 24, 0, 4.200, 10, 4.200); part(L, sphL, '#ffcf3a', 0, 29.300, 0, 1.600, 1.600, 1.600); for (let i = 0; i < 7; i++) part(L, bead, ['#fff', '#ffcf3a', '#ff8fb0'][i % 3], Math.cos(i * 2) * (3.700 - i * .4), 20.500 + i * 1.100, Math.sin(i * 2) * (3.700 - i * .4), .8, .8, .8); break;
    case 'h5': case 'chef': part(L, cyl, '#fff', 0, 20.600, 0, 5, 3.600, 5); for (let i = 0; i < 6; i++) part(L, sphM, '#fff', Math.cos(i * 1.047) * 3.200, 23.700, Math.sin(i * 1.047) * 3.200, 3.200, 2.600, 3.200); part(L, sphM, '#fff', 0, 25, 0, 4, 2.200, 4); break;
    case 'h6': part(L, halfR, '#3f4a8f', 0, 13.500, 0, 8, 8.600, 6); for (const s of [-1, 1]) { part(L, cyl, '#3f4a8f', s * 8.100, 13.500, 0, 3.200, 2.200, 3.200, 0, 0, 1.57); part(L, cyl, '#5fd6e8', s * 9.200, 13.500, 0, 2.200, .8, 2.200, 0, 0, 1.57); } break;
    case 'h7': part(L, sphM, '#ffd93b', 0, 22.500, -.3, 3.500, 2.600, 4); part(L, sphM, '#ffd93b', 0, 25.700, 1.700, 2.300, 2.200, 2.200); part(L, sphL, '#ff9a4d', 0, 25.300, 4, 1.200, .5, 1); for (const s of [-1, 1]) part(L, bead, '#25262a', s * 1.100, 26.300, 3.500, .4, .5, .3); part(L, cone, '#ffd93b', 0, 24, -4, 1.200, 2.600, 1.200, -.9); break;
    case 'h8': part(L, ring, '#fff', 0, 18, 0, 6.200, 6.200, 10, 1.57); part(L, cone, '#ee3f58', .6, 23, -.4, 5.800, 10, 5.800, -.08, 0, -.12); part(L, sphM, '#ee3f58', 3, 27.200, -1, 2, 2.800, 2, 0, 0, -.9); part(L, sphL, '#fff', 5.400, 26.600, -1, 1.700, 1.700, 1.700); break;
    case 'band': part(L, ring, k, 0, 17, 0, 6.800, 6.800, 6, 1.500); part(L, sphL, k, 3, 16.300, -7, 1.200, 2.600, .7, .3, 0, .7); part(L, sphL, k, .5, 15.700, -7.300, 1, 2.600, .7, .3, 0, .1); break;
    case 'bow': for (const s of [-1, 1]) part(L, sphM, k, 3 + s * 2.300, 20.600 + s * -.8, 1, 2.400, 1.700, 1.200, 0, 0, s * .4 - .35); part(L, sphL, c2, 3, 20.600, 1.300, 1, 1, 1.100); break;
    case 'helm': part(L, capH, k, 0, 13.500, -.8, 8.900, 9.300, 8.900, -.32); for (const s of [-1, 1]) part(L, cyl, c2, s * 8.700, 13.500, -.6, 2.200, 1.400, 2.200, 0, 0, 1.57); break;
    case 'e1': case 'glass': for (const s of [-1, 1]) part(L, ring, '#5c3d55', s * 2.950, 14.200, 7.250, 2.200, 2, 1, -.12, s * .4); part(L, cubeLo, '#5c3d55', 0, 14.400, 7.900, 1.500, .4, .4); break;
    case 'e2': for (const s of [-1, 1]) part(L, sphM, '#2b2d45', s * 2.900, 14.100, 6.950, 2.500, 1.800, .9, -.12, s * .4); part(L, cubeLo, '#2b2d45', 0, 14.800, 7.500, 6, .6, .6); break;
    case 'e3': case 'gog': part(L, ring, '#9a684a', 0, 17.200, 0, 6.700, 6.700, 7, 1.450); for (const s of [-1, 1]) { part(L, sphM, '#fff', s * 2.500, 17.700, 5.600, 2.300, 2, 1.200, -.4); part(L, sphM, '#8fe0f0', s * 2.500, 17.800, 6.200, 1.800, 1.500, 1, -.4); } break;
    case 'e4': for (const s of [-1, 1]) { for (const q of [-1, 1]) part(L, sphL, '#ff5f8a', s * 2.950 + q * .95, 14.700, 7.100, 1.350, 1.350, .6, -.1, s * .4); part(L, cone, '#ff5f8a', s * 2.950, 13, 7.250, 2.100, 2.700, .7, 3.040, s * -.4); } break;
    case 'n1': case 'scarf': { const q = id === 'n1' ? '#ee4f63' : k; part(L, ring, q, 0, 8.600, 0, 8.450, 8.450, 9, 1.57); part(L, cube, q, 4.200, 5.500, 7.800, 2.800, 6.500, 1.200, -.12, .5, .1); part(L, cubeLo, light(q, .6), 4.200, 3.400, 8.150, 2.900, .8, 1.200, -.12, .5, .1); break; }
    case 'n2': for (const s of [-1, 1]) part(L, sphM, '#ee4f63', s * 2, 8.900, 8.600, 2.100, 1.500, .9, 0, s * .2, s * .3); part(L, sphL, '#ffcf3a', 0, 8.900, 9.200, .9, .9, .7); break;
    case 'n3': part(L, ring, '#ee4f63', 0, 8.800, 0, 8.300, 8.300, 5, 1.57); part(L, sphM, '#ffcf3a', 0, 7.400, 9, 1.700, 1.700, 1.500); part(L, bead, '#7a5a10', 0, 7, 10.400, .5, .5, .3); break;
    case 'b1': for (const s of [-1, 1]) for (let i = 0; i < 4; i++) part(L, sphM, i % 2 ? '#f1f6ff' : '#fff', s * (4.500 + i * 2.600), 12.500 - i * 1.100 + (i === 1 ? 1 : 0), -8.300 - i * .5, 2.700, 5 - i * .75, 1, 0, 0, s * (-.35 - i * .22)); break;
    case 'b2': part(L, new T3.CylinderGeometry(8.300, 12.500, 12, 18, 1, true, 1.900, 2.480), '#ee4f63', 0, 6.500, -.6); part(L, new T3.CylinderGeometry(8.200, 12.400, 12, 18, 1, true, 1.900, 2.480), '#ffcf3a', 0, 6.500, -.2); part(L, ring, '#ffcf3a', 0, 9.800, 0, 8.300, 8.300, 4, 1.57); break;
    case 'b3': part(L, cube, '#ffcf3a', 0, 9, -9.800, 8.500, 8.500, 4.600); part(L, sphM, '#fff3c0', 0, 7.600, -12.200, 2.800, 2.200, .7); for (const s of [-1, 1]) { part(L, cone, '#ffcf3a', s * 2.700, 14, -9.800, 1.700, 3, 1.200); part(L, bead, '#5c3d55', s * 1.800, 10.700, -12.200, .55, .7, .3); } break;
    case 'b4': part(L, crescent(8.500), '#f5cd1e', 0, 13.500, -10.500, 1, 1, 1, 0, 0, -.5); break;
  }
}
function handThing(id) { const L = []; if (id === 'w1') { part(L, new T3.CylinderGeometry(2.300, 1.700, 5.500, 14), '#f0c9a0', 0, 0, 0); part(L, cyl, '#fff', 0, 3, 0, 2.450, .6, 2.450); part(L, cylLo, '#ee4f63', .4, 5, 0, .4, 5, .4, 0, 0, -.12); for (let i = 0; i < 9; i++) part(L, bead, '#4a3024', Math.cos(i * 2.4) * 1.600, -1.900 + i % 3 * .7, Math.sin(i * 2.4) * 1.600, .55, .55, .55); } if (id === 'w2') { part(L, cylLo, '#fff', 0, 10, 0, .15, 20, .15); part(L, sphH, '#ff6f7d', 0, 25, 0, 6, 7, 6); part(L, bead, '#fff', -2, 28, 5, 1.200, 1.700, .5); } if (id === 'w3') { part(L, cylLo, '#fff', 0, 4, 0, .5, 13, .5); for (let i = 0; i < 5; i++) part(L, cone, '#ffcf3a', Math.cos(i * 1.257 + 1.57) * 2.200, 12 + Math.sin(i * 1.257 + 1.57) * 2.200, 0, 1.600, 4, 1.200, 0, 0, i * 1.257); } if (id === 'w4') { part(L, cylLo, '#ffcf3a', 0, 3, 0, .8, 11, .8); part(L, cyl, '#ee4f63', 0, 9.500, 0, 3, 8, 3, 0, 0, 1.57); for (const s of [-1, 1]) part(L, cyl, '#ffd93b', s * 4.200, 9.500, 0, 3.400, 1.400, 3.400, 0, 0, 1.57); } return new T3.Mesh(merge(L), gearM); }
const gearM = new T3.MeshPhongMaterial({ vertexColors: true, shininess: 45, specular: '#444', emissive: '#2b2622', side: T3.DoubleSide });

// 史萊姆本體。o = { sc 身體顏色, grad 漸層三色, face 表情 0-5, blush, acc/a 配件與顏色, scarf, arms 舉手, wear {欄位: 裝備}, hi 精細 }
function person3(o) {
  if (o.ch) return personC(o);
  const g = new T3.Group(), q = new T3.Group(), col = o.sc || o.h, m = jelly(col, o.grad), w = o.wear || {}; g.add(q); g.u = m.u; g.q = q; g.col = col; g.res = o.hi ? (COARSE ? 1 : .8) : COARSE ? 1.500 : 1.200;
  g.key = (o.acc === 'ears' && !w.head ? 'E' : '') + (o.arms || '') + (w.handL && !(o.arms || '').includes('L') ? 'L' : '') + (w.hand && !(o.arms || '').includes('R') ? 'R' : ''); g.body = new T3.Mesh(slimeGeo(g.key, g.res), m); g.body.renderOrder = 2; q.add(g.body);
  const pool = new T3.Mesh(poolG, new T3.MeshBasicMaterial({ map: poolT, color: m.u.uB.value.clone().multiplyScalar(.8), transparent: true, opacity: .42, depthWrite: false })); pool.scale.set(29, 1, 27); pool.position.set(1.500, .9, -2); g.add(pool); g.pool = pool;
  g.fk = o.face === undefined ? Math.random() * 6 | 0 : o.face; m.u.uF.value = g.fk; m.u.uBl.value = o.blush ? 1 : 0; if (o.op) m.u.uOp.value = o.op; g.ph = Math.random() * 5; allP.push(g); for (const k of ['aL', 'aR', 'lL', 'lR']) g[k] = new T3.Object3D(); g.tail = new T3.Object3D();
  let headG = 0; const L = []; if (o.cap) wearParts(L, 'cap', CAP); else if (w.head) headG = w.head; else if (o.hat) wearParts(L, 'hat', o.hat); else if (o.acc === 'ears') { for (const s of [-1, 1]) part(L, cone, '#ffc3cf', s * 5.250, 21, 1.700, 1.050, 3, .7, -.12, 0, s * -.32); } else if (o.acc) wearParts(L, o.acc, o.a);
  const J = o.adj || {}, solo = (id, s) => { const [z, dy, dx] = J[s] || [1, 0, 0]; if (z === 1 && !dy && !dx) return wearParts(L, id); const P = []; wearParts(P, id); const ge = merge(P); ge.computeBoundingBox(); const c = ge.boundingBox.getCenter(V3(0, 0, 0)); ge.translate(-c.x, -c.y, -c.z); const e = new T3.Mesh(ge, gearM); e.position.set(c.x + dx, c.y + dy, c.z + (s === 'eyes' ? .3 : 0)); e.scale.setScalar(z); q.add(e); };
  if (headG) solo(headG, 'head'); if (w.eyes) solo(w.eyes, 'eyes'); if (w.neck) solo(w.neck, 'neck'); else if (o.scarf) wearParts(L, 'scarf', o.scarf); if (w.back) solo(w.back, 'back'); if (L.length) { const e = new T3.Mesh(merge(L), gearM); e.castShadow = true; q.add(e); g.gear = e; }
  for (const [k, s] of [['hand', -1], ['handL', 1]]) if (w[k]) { const h = handThing(w[k]), [z, dy, dx] = J[k] || [1, 0, 0]; h.position.set(s * 11.900 + dx, 19 + dy, 3.200); h.rotation.z = s * -.12; h.scale.setScalar(z); q.add(h); }
  g.j = 0; g.jv = 0; g.pa = 0; return g;
}
const raise = (g, on) => { if (g.ch) return; const k = on ? (g.key.includes('E') ? 'E' : '') + 'LR' : g.key; g.body.geometry = slimeGeo(k, g.res); };
// 軟軟地往前流動：壓扁、拉長、收回，再加上果凍回彈
function pose(g, st, amp = 1, dt = .016) {
  if (!g.q) return; const t = performance.now() / 1000 + g.ph, s = Math.sin(st), c = Math.cos(st), a = Math.min(1.35, amp); const Q = g.ch ? 1 : 0; g.jv += (-(g.j * (Q ? 150 : 210)) - g.jv * (Q ? 4.600 : 8) - (a - g.pa) * (Q ? 34 : 26)) * Math.min(.033, dt); if (Q) { const y = g.rotation.y, d = Math.atan2(Math.sin(y - (g.py === undefined ? y : g.py)), Math.cos(y - (g.py === undefined ? y : g.py))); g.py = y; g.wv = (g.wv || 0) + (-(g.w || 0) * 120 - (g.wv || 0) * 5 + Math.max(-9, Math.min(9, d / Math.max(.008, dt))) * 5) * Math.min(.033, dt); g.w = Math.max(-.5, Math.min(.5, (g.w || 0) + g.wv * Math.min(.033, dt))); } g.j = Math.max(-.6, Math.min(.6, g.j + g.jv * Math.min(.033, dt))); g.pa += (a - g.pa) * Math.min(1, dt * 14);
  let idle = Math.sin(t * 2.500) * (Q ? .034 : .022) * (1 - Math.min(1, a) * .8), sq = -(Q ? .2 : .17) * a * s + idle + g.j * (Q ? .3 : .3); if (Q) { sq = Math.max(-.1, Math.min(.1, sq * .8)); } g.q.scale.set(1 - sq * .42 + a * .02, 1 + sq, 1 - sq * .42 + (Q ? .05 : .17) * a * (s * .5 + .5)); if (g.sc0) g.q.scale.multiplyScalar(g.sc0); if (g.us) for (let i = 1; i < g.us.length; i++) { g.us[i].uS.value = st + i; g.us[i].uM.value = a * .5; g.us[i].uT.value = t; } if (g.sub) g.sub.position.y = g.subY + Math.max(0, Math.sin(t * 2.500 + 1)) * .5 + a * .5 * Math.abs(c); if (g.spin) { g.spin[0].rotateY(dt * 16); g.spin[1].rotateY(dt * 9); } g.q.rotation.x = Q ? a * (.02 + .035 * c) + g.j * .06 : a * (.07 + .11 * c) + g.j * .45; g.q.position.z = a * 2.300 * c; g.q.rotation.z = Math.sin(st * .5) * (Q ? .035 : .05) * a + (Q ? g.w * .09 : 0); if (Q) for (const u of g.us) { u.uQ.value = 1; u.uJ.value = Math.max(-.5, Math.min(.5, -g.j)); u.uW.value = g.w; }
  g.u.uS.value = st; g.u.uM.value = a; g.u.uT.value = t; const [pw, pd] = g.pw || [29, 27], k0 = g.sc0 || 1; g.pool.scale.set(pw * k0 * (1 - sq * .5), 1, pd * k0 * (1 - sq * .5) + a * 3);
}
const boing = (g, v = 7) => { if (g) g.jv += v; };
// 月月：背著黃色月亮、住在紙箱裡的貓耳史萊姆
function moonCat() {
  const g = person3({ sc: '#2f7fd6', grad: ['#4fb4f0', '#2a86cf', '#1c55c0'], face: 3, acc: 'ears', hi: 1, op: .93 }); g.scale.setScalar(.62); const out = new T3.Group(); out.add(g); const L = []; part(L, crescent(12), '#f5cd1e', 5, 15, -7, 1, 1, 1, 0, 0, -.55); const m = new T3.Mesh(merge(L), gearM); g.q.add(m);
  const B = []; for (const [x, z, w, d] of [[0, 9, 22, 1], [0, -9, 22, 1], [11, 0, 1, 19], [-11, 0, 1, 19]]) part(B, cubeLo, '#c4935f', x, 5, z, w, 10, d); part(B, cubeLo, '#e9c3a0', 0, 9.500, 12, 22, .7, 6, .5); part(B, cubeLo, '#d9ae84', 14, 10, 0, 6, .7, 18, 0, 0, .5); part(B, cubeLo, '#d9ae84', -14, 10, 0, 6, .7, 18, 0, 0, -.5); part(B, cubeLo, '#c4935f', 0, .5, 0, 22, 1, 18); for (let i = 0; i < 3; i++) part(B, cubeLo, '#5c4030', 3 + i * 2.800, 4, 9.700, 2, 2.400, .3); out.add(new T3.Mesh(merge(B), gearM)); g.position.y = 6.5; out.tail = new T3.Object3D(); out.slime = g; return out;
}
// 走過留下的果凍水痕
const trail = []; let trD = 0, trI = 0, sq0 = 0;
function trailInit() { for (let i = 0; i < 18; i++) { const m = new T3.Mesh(new T3.CircleGeometry(1, 20), new T3.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 })); m.rotation.x = -1.5708; m.visible = false; scene.add(m); trail.push(m); } }
function trailStep(dt) {
  for (const m of trail) if (m.visible) { m.material.opacity -= dt * .28; m.scale.multiplyScalar(1 - dt * .18); if (m.material.opacity <= 0) m.visible = false; }
  if (!moving || S.ride || aboard) return; trD += sp * dt; if (trD > 13) { trD = 0; const m = trail[trI++ % trail.length], r = 4.500 + Math.random() * 3; m.position.set(S.x + (Math.random() - .5) * 5, 1.350 + trI % 18 * .012, S.y + (Math.random() - .5) * 5); m.scale.set(r, r, 1); m.material.color.set(light(S.color, .25)); m.material.opacity = .42; m.visible = true; }
  const n = step / 6.2832 | 0; if (n !== sq0) { sq0 = n; noise(.07, .05, 420 + Math.random() * 160); beep(150 + Math.random() * 60, .09, 'sine', .05); if (S.wear.neck === 'n3') beep(2300, .16, 'sine', .035); }
}

/* 路上的裝備泡泡 */
const drops = []; let bubM;
function addDrop() { const own = S.gear, ids = Object.keys(GEAR), rest = ids.filter(i => !own[i] && !drops.some(d => d.id === i)), id = pick(rest.length && Math.random() < .85 ? rest : ids), g = new T3.Group(), [x, y] = randSpot(); let k; if (GEAR[id][1] === 'hand') { k = handThing(id); k.scale.setScalar(.55); k.position.y = -1.500; if (id === 'w2') k.scale.setScalar(.32); } else { const L = []; wearParts(L, id); const ge = merge(L); ge.computeBoundingBox(); const b = ge.boundingBox, c = b.getCenter(V3(0, 0, 0)), s = 11.5 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); ge.translate(-c.x, -c.y, -c.z); k = new T3.Mesh(ge, gearM); k.scale.setScalar(s); } g.k = k; g.add(k); k.position.y += .9; const col = capsule(g, id); g.position.set(x, 14, y); scene.add(g); drops.push({ id, g, x, y, col }); }
function dropStep(t) { for (let i = drops.length; i--;) { const d = drops[i], n = Math.hypot(d.x - S.x, d.y - S.y); d.g.visible = !inside() && n < 700; d.g.position.y = 14 + Math.sin(t * 2.200 + d.x) * 2; d.g.k.rotation.y = t * 1.500; d.g.position.y += 1.500; const f = d.g.fl; f[0].position.y = 1.800 - d.g.position.y; f[0].rotation.z = t * .6; f[1].position.y = 10 - d.g.position.y; if (n < 20 && !busy && !inside()) { scene.remove(d.g); drops.splice(i, 1); burst(d.x, 14, d.y, d.col, 24); getGear(d.id); setTimeout(addDrop, 9e3); } } }
function getGear(id) { const G = GEAR[id]; boing(me3, 9); if (S.gear[id]) { S.coins += 30; snd.coin(); hud(1); toast(`${G[0]}已經有了，換成 30 元`); } else { S.gear[id] = 1; snd.win(); if (!S.wear[G[1]]) { S.wear[G[1]] = id; refreshMe(); } else if (G[1] === 'hand' && !S.wear.handL) { S.wear.handL = id; refreshMe(); } banner(G[0], `撿到裝備！${G[2]}`); hud(); } save(); }

/* 我的史萊姆：顏色與換裝 */
const meO = o => ({ ch: S.ch, sc: S.color, c2: S.c2, capc: S.capc, c3: S.c3, ...o });
function refreshMe() { if (me3) { scene.remove(me3); allP.splice(allP.indexOf(me3), 1); } me3 = person3(meO({ hi: 1, wear: S.wear, adj: S.adj })); held = null; scene.add(me3); setCarry(); }
const snapS = new T3.Scene(), snapC2 = new T3.PerspectiveCamera(28, 1, 1, 600), icons = {}; snapS.add(new T3.HemisphereLight('#fff', '#d8c8e8', .78)); { const l = new T3.DirectionalLight('#fff', .5); l.position.set(-1, 2, 2.500); snapS.add(l); }
function snap(obj, cvs, bg, y = 12, dist = 62) { const n = cvs.width, pr = R3.getPixelRatio(), s = Math.min(n / pr, vw, vh); snapS.background = new T3.Color(bg); snapS.add(obj); snapC2.position.set(0, y + 6, dist); snapC2.lookAt(0, y, 0); const ul = uL.value.clone(); uL.value.setRGB(1, 1, 1); R3.setViewport(0, 0, s, s); R3.setScissor(0, 0, s, s); R3.setScissorTest(true); R3.render(snapS, snapC2); const px = s * pr; cvs.getContext('2d').drawImage(cv, 0, cv.height - px, px, px, 0, 0, n, n); snapS.remove(obj); uL.value.copy(ul); R3.setScissorTest(false); R3.setViewport(0, 0, vw, vh); }
function gearIcon(id) { if (icons[id]) return icons[id]; const c = document.createElement('canvas'); c.width = c.height = 160; const g = new T3.Group(); let k; if (GEAR[id][1] === 'hand') { k = handThing(id); k.position.y = id === 'w2' ? -4 : 8; if (id === 'w2') k.scale.setScalar(.75); } else { const L = []; wearParts(L, id); const ge = merge(L); ge.computeBoundingBox(); const b = ge.boundingBox, q = b.getCenter(V3(0, 0, 0)); ge.translate(-q.x, -q.y, -q.z); k = new T3.Mesh(ge, gearM); k.scale.setScalar(19 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y)); k.position.y = 12; } g.add(k); g.rotation.y = GEAR[id][1] === 'back' ? 2.700 : -.4; snap(g, c, '#ded3f2'); return icons[id] = c.toDataURL(); }
// 對話頭像：直接用 3D 史萊姆拍照，背景透明
const porC = {}; let porT;
function portrait(o) {
  const k = JSON.stringify(o); if (porC[k]) return porC[k]; const N = 440, g = person3({ ...o, hi: 1, face: o.sad ? 3 : o.face || 0 }); allP.splice(allP.indexOf(g), 1); g.pool.visible = false; g.rotation.y = .3; pose(g, 0, 0, .001); porT = porT || new T3.WebGLRenderTarget(N, N, { encoding: T3.LinearEncoding }); snapS.background = null; snapS.add(g); snapC2.position.set(0, 18, o.ch ? 78 : 73); snapC2.lookAt(0, 12.500, 0);
  const ul = uL.value.clone(), ca = R3.getClearAlpha(); uL.value.setRGB(1, 1, 1); R3.setClearAlpha(0); R3.setRenderTarget(porT); R3.clear(); R3.render(snapS, snapC2); const px = new Uint8Array(N * N * 4); R3.readRenderTargetPixels(porT, 0, 0, N, N, px); R3.setRenderTarget(null); R3.setClearAlpha(ca); uL.value.copy(ul); snapS.remove(g); if (o.ch > 100 && artT[o.ch] && !allP.some(p => p.ch == o.ch)) artT[o.ch].dispose(); // 縮圖拍完先釋放顯示記憶體
  const c = canv(N, N, x => { const d = x.createImageData(N, N); for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) { const a = ((N - 1 - y) * N + i) * 4, b = (y * N + i) * 4, al = px[a + 3] / 255; for (let q = 0; q < 3; q++) d.data[b + q] = al ? Math.min(255, px[a + q] / al) : 0; d.data[b + 3] = px[a + 3]; } x.putImageData(d, 0, 0); }), s = canv(240, 240, x => { x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 240, 240); }); const ht = `<img class="por" src="${s.toDataURL()}" alt="">`; if (!o.ch || artT[o.ch]) porC[k] = ht; return ht;
}
let wTurn = .35, wLoop = 0;
// 可旋轉的 3D 預覽
function turntable() { const v = $('#wv'); if (!v) return; let l = null; v.onpointerdown = e => { l = e.clientX; try { v.setPointerCapture(e.pointerId); } catch (_) { } }; v.onpointermove = e => { if (l !== null) { wTurn += (e.clientX - l) * .012; l = e.clientX; } }; v.onpointerup = v.onpointercancel = () => l = null; const id = ++wLoop, f = () => { if (id !== wLoop || !v.isConnected) return; preview(v); requestAnimationFrame(f); }; f(); }
let uiNow = 'dress', selS = 'head', bagT = 'gear', kindT = 'all';
const again = () => { const b = $('#box'), y = b.scrollTop, c = $('.chs'), z = c ? c.scrollTop : 0; uiNow === 'dress' ? A.dress() : A.bag(bagT); if (c && $('.chs')) $('.chs').scrollTop = z; b.scrollTop = y; };
let dressV = 'ch'; // 手機版一次只看一頁：ch 角色、col 顏色
const PAL2 = ['#4a97e6', ...SWATCH, '#2f3b6b'], CAPSW = [CAP, '#ffffff', '#e8384c', '#2f6fd0', '#ffc93c', '#35a86b', '#ff8fb0', '#7a55c7', '#f08a3c', '#8a6a4e'];
const bagTabs = on => `<div class="tabs">${[['dress', '外型選擇'], ['bag:gear', '裝備'], ['bag:items', '收藏品']].map(([k, n]) => `<button class="${on === k ? 'on' : ''}" data-a="${k}">${n}</button>`).join('')}</div>`;
A.pack = () => uiNow === 'bag' ? A.bag(bagT) : A.dress();
A.dress = () => {
  uiNow = 'dress'; const D = CH[S.ch], row = (n, k, v, L, none) => `<h3>${n}</h3><div class="sw">${none ? `<button class="non ${v ? '' : 'on'}" data-a="scol:${k}," aria-label="${none}">${none}</button>` : ''}${L.map(q => `<button style="background:${q}" class="${v === q ? 'on' : ''}" data-a="scol:${k},${q}" aria-label="${n} ${q}"></button>`).join('')}<label class="cus">自訂<input type="color" data-k="${k}" value="${v || '#8fd8ff'}"></label></div>`;
  show(`${S.picked && S.chp === 2 ? `<h2>背包欄位</h2>${bagTabs('dress')}` : '<h2>選擇你的史萊姆</h2>'}<div class="dress" data-v="${dressV}"><div class="dl"><canvas id="wv" width="420" height="420" aria-label="我的史萊姆預覽"></canvas><div class="di"><div class="dn"><button class="ib" data-a="nch:-1" aria-label="上一隻">‹</button><b aria-live="polite">${D.n}</b><button class="ib" data-a="nch:1" aria-label="下一隻">›</button></div><span class="nt">左右拖曳可以轉圈</span><div class="db"><button class="ib" data-a="srnd">隨機配色</button><button class="ib" data-a="sorg">原畫配色</button></div></div><div class="seg">${[['ch', '選角色'], ['col', '換顏色']].map(([k, n]) => `<button class="${dressV === k ? 'on' : ''}" data-a="dv:${k}">${n}</button>`).join('')}</div></div><div><div class="chs">${PICKS.map(i => `<button class="${S.ch === i ? 'on' : ''}" data-a="sch:${i}" aria-label="${CH[i].n}" title="${CH[i].n}"><span>${portrait({ ch: i })}</span><em>${CH[i].n}</em></button>`).join('')}</div><div class="dk">${row('身體顏色', 'color', S.color, PAL2)}${row('漸層第二色', 'c2', S.c2, PAL2, '無')}${ART[S.ch].cap ? row('帽子顏色', 'capc', S.capc || CAP, CAPSW) : ''}${ART[S.ch].co ? row('夥伴顏色', 'c3', S.c3, PAL2, '同') : ''}</div></div></div><div class="row fin"><button class="go" data-a="close">完成</button><button class="go alt" data-a="bag:gear">去穿裝備</button></div>`, { close: () => { S.picked = S.chp = 2; save(); } });
  document.querySelectorAll('.cus input').forEach(e => e.onchange = () => A.scol(e.dataset.k + ',' + e.value)); turntable();
};
A.dv = v => { dressV = v; $('.dress').dataset.v = v; document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.a === 'dv:' + v)); const d = $('.dress'), b = $('#box'); if (b.scrollTop > d.offsetTop) b.scrollTop = d.offsetTop; };
A.nch = d => { A.sch(PICKS[(PICKS.indexOf(S.ch) + +d + PICKS.length) % PICKS.length]); const b = $('.chs .on'); if (b && dressV === 'ch') b.scrollIntoView({ block: 'nearest' }); const n = $(`[data-a="nch:${d}"]`); if (n) n.focus({ preventScroll: true }); };
A.sch = i => { if (isOrg(S.ch, S.color, S.c2)) { S.color = CH[i].sc || ORGC; S.c2 = CH[i].g2 || ''; } S.ch = +i; refreshMe(); boing(me3, 8); beep(560, .08); save(); again(); const b = $('.chs .on'); if (b) b.focus({ preventScroll: true }); };
A.srnd = () => { S.color = pick(PAL2); S.c2 = Math.random() < .5 ? pick(PAL2) : ''; S.capc = pick(CAPSW); S.c3 = Math.random() < .5 ? pick(PAL2) : ''; refreshMe(); boing(me3, 7); snd.ok(); save(); again(); };
A.sorg = () => { S.color = CH[S.ch].sc || '#4a97e6'; S.c2 = CH[S.ch].g2 || ''; S.capc = CAP; S.c3 = ''; refreshMe(); boing(me3, 7); save(); again(); };
const SL = [['head', '頭上'], ['eyes', '眼睛'], ['neck', '脖子'], ['back', '背後'], ['handL', '左手'], ['hand', '右手']], slotOf = s => s === 'handL' ? 'hand' : s;
A.bag = t => {
  bagT = t || bagT; uiNow = 'bag'; const tabs = bagTabs('bag:' + bagT);
  if (bagT === 'items') { const KD = [['all', '全部'], ['g', 'GK'], ['k', '一番賞'], ['f', '公仔'], ['m', '盲盒'], ['t', '陀螺']], all = Object.keys(S.inv).filter(i => S.inv[i] && i[0] !== 'b'), k = all.filter(i => kindT === 'all' || i[0] === kindT).sort((a, b) => 'gkfmt'.indexOf(a[0]) - 'gkfmt'.indexOf(b[0]) || (a < b ? -1 : 1)); show(`<h2>背包欄位</h2>${tabs}<div class="row" style="margin:10px 0">${KD.map(([q, n]) => `<button class="ib ${kindT === q ? 'on' : ''}" data-a="kind:${q}">${n} ${q === 'all' ? all.length : all.filter(i => i[0] === q).length}</button>`).join('')}</div><p>${k.length ? '點一個收藏，就能扛著它走在西門町街上。' : '這裡還是空的，去頑夜toy 抽賞或拆盲盒吧。'}</p><div class="grid">${k.map(i => { const t = item(i); return `<button class="it ${S.carry === i ? 'on' : ''}" data-a="carry:${i}">${t.art}${t.n}<small>${S.carry === i ? '正扛著' : t.sub}</small>${S.inv[i] > 1 ? `<span class="n">${S.inv[i]}</span>` : ''}</button>`; }).join('')}</div><p style="margin-top:12px">一番賞免費抽籤券 <b>${S.cut}</b> 張　貓罐頭 <b>${S.cans}</b> 個</p>`); return; }
  const own = Object.keys(S.gear), sl = slotOf(selS), L = Object.keys(GEAR).filter(i => GEAR[i][1] === sl), J = S.adj[selS] || [1, 0, 0], w = S.wear[selS], cell = i => S.gear[i] ? `<button class="cell ${w === i ? 'on' : ''} ${Object.values(S.wear).includes(i) && w !== i ? 'us' : ''}" data-a="wear:${i}"><img src="${gearIcon(i)}" alt=""><span>${GEAR[i][0]}</span></button>` : '<div class="cell no"><b>?</b></div>';
  show(`<h2>背包欄位</h2>${tabs}<div class="eq"><div class="doll"><canvas id="wv" width="420" height="420" aria-label="穿戴預覽，左右拖曳可以轉圈"></canvas>${SL.map(([k, n]) => `<button class="slot s-${k} ${selS === k ? 'on' : ''}" data-a="slot:${k}">${S.wear[k] ? `<img src="${gearIcon(S.wear[k])}" alt="">` : '<b>＋</b>'}<span>${n}</span></button>`).join('')}</div>
<div><h3 style="margin-top:0">${SL.find(q => q[0] === selS)[1]}的裝備</h3><div class="cells">${L.map(cell).join('')}</div>${w ? `<p class="gt"><b>${GEAR[w][0]}</b>　${GEAR[w][2]}</p><div class="adj">${[['大小', 0, .6, 1.6, .05], ['高低', 1, -5, 5, .25], ['左右', 2, -5, 5, .25]].map(([n, i, a, b, s]) => `<label>${n}<input type="range" id="adj${i}" min="${a}" max="${b}" step="${s}" value="${J[i]}"></label>`).join('')}</div><div class="row" style="margin-top:8px"><button class="ib" data-a="unwear">脫下</button><button class="ib" data-a="adj0">位置還原</button></div>` : '<p class="gt">點格子裡的裝備就會穿上，再點一次脫下。</p>'}</div></div>
<h3>穿搭組合</h3><div class="fits">${[0, 1, 2].map(i => `<div><b>穿搭 ${i + 1}</b><span>${S.fits[i] ? Object.values(S.fits[i].w).map(q => GEAR[q][0]).join('、') || '什麼都不穿' : '還沒存'}</span><button class="ib" data-a="fsave:${i}">存現在的</button><button class="ib" data-a="fload:${i}" ${S.fits[i] ? '' : 'disabled'}>換上</button></div>`).join('')}</div>
<h3>全部裝備　${own.length}/${Object.keys(GEAR).length}</h3><div class="cells all">${Object.keys(GEAR).map(i => S.gear[i] ? `<button class="cell ${Object.values(S.wear).includes(i) ? 'on' : ''}" data-a="qwear:${i}"><img src="${gearIcon(i)}" alt=""><span>${GEAR[i][0]}</span></button>` : '<div class="cell no"><b>?</b></div>').join('')}</div><p class="nt" style="margin-top:8px">在路上找到漂浮的泡泡，走過去就能撿到新裝備。</p>`);
  [0, 1, 2].forEach(i => { const e = $('#adj' + i); if (e) e.oninput = () => { const a = [...(S.adj[selS] || [1, 0, 0])]; a[i] = +e.value; S.adj[selS] = a; refreshMe(); save(); }; }); turntable();
};
A.kind = k => { kindT = k; A.bag('items'); }; A.slot = k => { selS = k; again(); }; A.unwear = () => { delete S.wear[selS]; refreshMe(); hud(); save(); again(); }; A.adj0 = () => { delete S.adj[selS]; refreshMe(); save(); again(); };
A.qwear = i => { const s = GEAR[i][1], on = Object.keys(S.wear).find(k => S.wear[k] === i); selS = on || (s === 'hand' && S.wear.hand && !S.wear.handL ? 'handL' : s); A.wear(i); };
A.fsave = i => { S.fits[i] = { w: { ...S.wear }, j: JSON.parse(JSON.stringify(S.adj)) }; save(); toast(`存成穿搭 ${+i + 1}`); again(); }; A.fload = i => { const f = S.fits[i]; if (!f) return; S.wear = { ...f.w }; S.adj = JSON.parse(JSON.stringify(f.j)); refreshMe(); boing(me3, 8); hud(); save(); again(); };
function preview(v) { const p = me3.parent, o = [me3.position.clone(), me3.rotation.clone(), me3.visible]; me3.position.set(0, 0, 0); me3.rotation.set(0, wTurn, 0); me3.visible = true; pose(me3, performance.now() / 260, .35 + .3 * Math.sin(performance.now() / 900)); snap(me3, v, '#e6f3ff', 12, 72); p.add(me3); me3.position.copy(o[0]); me3.rotation.copy(o[1]); render(T0, 0); }
A.scol = v => { const [k, c] = v.split(','); S[k] = c; refreshMe(); boing(me3, 6); save(); again(); };
A.wear = i => { const s = slotOf(selS) === GEAR[i][1] ? selS : GEAR[i][1]; for (const k of ['hand', 'handL']) if (k !== s && S.wear[k] === i) delete S.wear[k]; if (S.wear[s] === i) delete S.wear[s]; else S.wear[s] = i; refreshMe(); boing(me3, 8); beep(620, .08); hud(); save(); again(); };

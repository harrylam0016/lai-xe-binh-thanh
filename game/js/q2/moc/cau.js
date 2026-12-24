// Cầu lớn và miệng hầm của quận 2 cũ. Mặt đường và lan can trong do ground.js dựng theo e.h; ở đây chỉ có tháp, dây, vòm, dầm, trụ, lề ngoài và kiến trúc.
// Hệ toạ độ dọc cầu: s dọc tim, o sang phải (n = (-uz, ux)), y cao. khung() lấy tim, cao độ và bề rộng thật từ W.roads lúc chạy, thiếu thì dùng số dự phòng.
// xa(K) luôn nằm trong cảnh; khi gan(K) được gắn vào cảnh thì bản xa tự ẩn (sự kiện added / removed), gỡ ra thì hiện lại.
import * as THREE from 'three';
import { patch, U } from '../../materials.js';
import { nghi, geoDan, lien } from './nghi.js';

// ---------- vật liệu (2 cái, dùng chung cho mọi cầu) ----------
const GLE = `varying vec3 vE;
vec3 mauDen(float i){i=mod(i,6.);return i<2.?vec3(.84,.78,1.):i<3.?vec3(.3,.46,1.):i<4.?vec3(.84,.78,1.):i<5.?vec3(.8,.34,.95):vec3(1.,.76,.42);}
vec3 denCau(){if(vE.r>=-.001)return vE;float t=uTime/18.;return -vE*mix(mauDen(floor(t)),mauDen(floor(t)+1.),smoothstep(.8,1.,fract(t)));}\n`; // aE âm: đèn đổi màu chậm như cầu Ba Son
const cauMat = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: .02 }), {
  key: 'q2cau', vPars: 'attribute vec3 aE;varying vec3 vE;\n', vert: 'vE=aE;', fPars: GLE,
  color: `{vec3 k=diffuseColor.rgb;float xl=step(k.r*1.3,k.g)*step(k.b*1.8,k.g),hg=step(k.g*2.5,k.r)*step(k.g*2.,k.b);
if(vE.b>.0005&&vE.b<.002){xl=hg=0.;diffuseColor.rgb*=.45+.95*vn(vWP.xz*31.+vWP.y*23.);} // aE.b = .001: cánh hoa, lá rời của bụi mẫu
if(xl+hg>.5){ // lá cây và hoa giấy: chia nhỏ thành tán lá theo toạ độ thật
vec3 m=abs(inverseTransformDirection(normalize(vNormal),viewMatrix));vec3 w=mod(vWP,89.);vec2 q=m.y>max(m.x,m.z)*.8?w.xz:m.x>m.z?w.zy:w.xy;float nho=smoothstep(5.,20.,distance(vWP,cameraPosition));float l=vn(q*1.1)*.3+vn(q*4.3)*.25+vn(q*11.)*.25+mix(vn(q*63.),vn(q*27.),.4+.6*nho)*.2,hoa=smoothstep(.58,.72,vn(q*.31+7.))*mix(smoothstep(.66,.72,vn(q*21.)*.6+vn(q*7.+4.)*.4),smoothstep(.7,.76,vn(q*9.3)),nho);vec3 la=xl>.5?k:vec3(.06,.1,.022);k=hg>.5?mix(k*.72,la,mix(smoothstep(.4,.5,vn(q*7.+3.)*.3+vn(q*24.)*.35+vn(q*57.)*.35),smoothstep(.36,.54,vn(q*6.+3.)*.55+vn(q*19.)*.45),nho)):mix(k,vec3(.42,.06,.17),hoa*.7);diffuseColor.rgb=k*(hg>.5?.05+1.75*l:.3+1.35*l);}}
{float a=fbm(vWP.xz*.23+vWP.y*.17),b=vn(vec2((vWP.x-vWP.z)*.8,vWP.y*.07)),c=vn(vec2((vWP.x+vWP.z)*2.3,vWP.y*.35+9.));diffuseColor.rgb*=.86+.16*a+.1*b+.05*c;}`,
  emis: `if(uNight>.01){vec3 gn=normalize(cross(dFdx(vWP),dFdy(vWP)));totalEmissiveRadiance+=denCau()*uNight*(.42+.58*abs(gn.x*.45+gn.z*.85))*(.86+.24*vn(vWP.xz*.4+vWP.y*.31));}`
});
// dây cáp: mảnh hơn một điểm ảnh thì nới ra đúng một điểm ảnh và trong dần, để nhìn xa không đứt đoạn, không nhấp nháy
const uPx = { value: 1 / 900 };
const capMat = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: .05, transparent: true, depthWrite: false }), {
  key: 'q2cap', uniforms: { uPx }, fPars: GLE + 'varying float vPhu;\n',
  vPars: 'attribute vec3 aE;varying vec3 vE;varying float vPhu;uniform float uPx;\n',
  vert: `vE=aE;vPhu=1.;
#ifdef USE_INSTANCING
{vec3 c=(modelMatrix*instanceMatrix*vec4(0.,position.y,0.,1.)).xyz;float k=max(1.,distance(c,cameraPosition)*uPx*1.15/projectionMatrix[1][1]/length(instanceMatrix[0].xyz));transformed.xz*=k;vPhu=1./k;}
#endif`,
  color: 'diffuseColor.a*=pow(vPhu,.72);', emis: 'totalEmissiveRadiance+=denCau()*uNight;'
});
// tháp và dây cao vượt lên khỏi lớp mù sát đất: giảm mù theo độ cao và ngả sẫm hơn nền trời một chút (bóng cầu trong sương), để còn thấy cầu từ 1,5 đến 2 km
for (const m of [cauMat, capMat]) { const cu = m.onBeforeCompile; m.onBeforeCompile = s => { cu(s); if (THREE.ShaderChunk.fog_fragment.includes('sqrt(')) return; /* có cảnh xa: sương chung đã đủ thoáng (sky.js suongXa) */ s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n{float ff=(1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth))*mix(1.,.6,smoothstep(6.,80.,vWP.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(1.,.8,smoothstep(12.,60.,vWP.y)),ff);}\n#endif'); }; }
const CO = new Map(), lin = h => { let c = CO.get(h); if (!c) { const q = new THREE.Color(h); CO.set(h, c = [q.r, q.g, q.b]); } return c; };
const doi = k => [-k, -k, -k]; // đèn đổi màu
const son = (h, e) => ({ color: lin(h), aE: e || [0, 0, 0] });
const kep = (v, a, b) => v < a ? a : v > b ? b : v, tr = (a, b, t) => a + (b - a) * t;
const tru = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cong = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const tich = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const chuan = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const bang = (T, s) => { if (s <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (s <= T[i][0]) { const t = (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return tr(T[i - 1][1], T[i][1], t); } return T.at(-1)[1]; };

// ---------- dựng hình ----------
const tam = (g, a, b, c, d, x, y, z, e) => { const o = g.p.length / 3, C = e.color, E = e.aE; g.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]); g.n.push(x, y, z, x, y, z, x, y, z, x, y, z); g.x.color.push(C[0], C[1], C[2], C[0], C[1], C[2], C[0], C[1], C[2], C[0], C[1], C[2]); g.x.aE.push(E[0], E[1], E[2], E[0], E[1], E[2], E[0], E[1], E[2], E[0], E[1], E[2]); g.i.push(o, o + 1, o + 2, o, o + 2, o + 3); };
// tam giác lẻ quay mặt về phía N
const tg3 = (g, a, b, c, m, N) => { let n = chuan(tich(tru(b, a), tru(c, a))); if (cham(n, N) < 0) { [b, c] = [c, b]; n = [-n[0], -n[1], -n[2]]; } g.i.push(g.v(...a, ...n, m), g.v(...b, ...n, m), g.v(...c, ...n, m)); };
// chia mặt bịt đầu, M là pháp tuyến ra ngoài: tiết diện lồi thì chia quạt, lõm thì cắt tai trên hình chiếu phẳng
function chiaMat(R, M) {
  const n = R.length, A = chuan(Math.abs(M[1]) < .9 ? tich([0, 1, 0], M) : tich([1, 0, 0], M)), B = tich(M, A), P = R.map(p => { const d = tru(p, R[0]); return new THREE.Vector2(cham(d, A), cham(d, B)); }), cheo = (a, b, c) => (P[b].x - P[a].x) * (P[c].y - P[a].y) - (P[b].y - P[a].y) * (P[c].x - P[a].x);
  let am = 0, du = 0; for (let i = 0; i < n; i++) { const c = cheo(i, (i + 1) % n, (i + 2) % n); if (c > 1e-5) du++; else if (c < -1e-5) am++; }
  const L = am && du ? THREE.ShapeUtils.triangulateShape(P.slice(), []) : Array.from({ length: n - 2 }, (_, i) => [0, i + 1, i + 2]); return L.map(([a, b, c]) => cheo(a, b, c) < 0 ? [a, c, b] : [a, b, c]);
}
// nối các vòng tiết diện S[i][j] thành vỏ; m là màu hoặc hàm (i, j) (trả null thì bỏ tấm đó); nap: 1 bịt đầu, 2 bịt cuối, 3 cả hai; tron: pháp tuyến trơn
function vo(g, S, m, nap = 0, tron = 0) {
  const n = S[0].length, ns = S.length, ham = typeof m === 'function'; let cx = 0, cy = 0, cz = 0, v = 0; for (const p of S[0]) { cx += p[0] / n; cy += p[1] / n; cz += p[2] / n; }
  const N = [0, 0, 0], phap = (a, b, c, d) => { const x = c[0] - a[0], y = c[1] - a[1], z = c[2] - a[2], u = d[0] - b[0], w = d[1] - b[1], q = d[2] - b[2]; N[0] = y * q - z * w; N[1] = z * u - x * q; N[2] = x * w - y * u; const l = Math.sqrt(N[0] * N[0] + N[1] * N[1] + N[2] * N[2]); if (l < 1e-7) return false; N[0] /= l; N[1] /= l; N[2] /= l; return l; };
  for (let j = 0; j < n; j++) { const a = S[0][j], b = S[0][(j + 1) % n], c = S[1][(j + 1) % n], d = S[1][j], l = phap(a, b, c, d); if (l) v += l * (N[0] * ((a[0] + b[0]) / 2 - cx) + N[1] * ((a[1] + b[1]) / 2 - cy) + N[2] * ((a[2] + b[2]) / 2 - cz)); }
  const dao = v < 0;
  if (tron) { const NF = [], VI = []; for (let i = 1; i < ns; i++) { const L = []; for (let j = 0; j < n; j++) { const k = (j + 1) % n; L.push(phap(S[i - 1][j], S[i - 1][k], S[i][k], S[i][j]) ? (dao ? [-N[0], -N[1], -N[2]] : [N[0], N[1], N[2]]) : [0, 0, 0]); } NF.push(L); }
    for (let i = 0; i < ns; i++) { const L = [], e = ham ? m(Math.min(i, ns - 2), 0) : m; for (let j = 0; j < n; j++) { let q = [0, 0, 0]; for (const r of [i - 1, i]) if (NF[r]) q = cong(cong(q, NF[r][j]), NF[r][(j + n - 1) % n]); q = chuan(q); L.push(g.v(S[i][j][0], S[i][j][1], S[i][j][2], q[0], q[1], q[2], e)); } VI.push(L); }
    for (let i = 1; i < ns; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; dao ? g.quad(VI[i][j], VI[i][k], VI[i - 1][k], VI[i - 1][j]) : g.quad(VI[i - 1][j], VI[i - 1][k], VI[i][k], VI[i][j]); } }
  else for (let i = 1; i < ns; i++) for (let j = 0; j < n; j++) { const e = ham ? m(i - 1, j) : m; if (!e) continue; const k = (j + 1) % n, a = S[i - 1][j], b = S[i - 1][k], c = S[i][k], d = S[i][j]; if (!phap(a, b, c, d)) continue; if (dao) tam(g, d, c, b, a, -N[0], -N[1], -N[2], e); else tam(g, a, b, c, d, N[0], N[1], N[2], e); }
  for (const [bit, i, k] of [[1, 0, 1], [2, ns - 1, -1]]) if (nap & bit) { const R = S[i], q = S[i + k], e = (ham ? m(k > 0 ? 0 : i - 1, -1) || m(0, 0) : m); let M = [0, 0, 0]; for (let j = 1; j < n - 1; j++) M = cong(M, tich(tru(R[j], R[0]), tru(R[j + 1], R[0]))); M = chuan(M); if (cham(M, tru(R[0], q[0])) < 0) M = [-M[0], -M[1], -M[2]]; const V = R.map(p => g.v(p[0], p[1], p[2], M[0], M[1], M[2], e)); for (const [a, b, c] of chiaMat(R, M)) g.i.push(V[a], V[b], V[c]); }
}
// ống tròn chạy theo đường gấp khúc, pháp tuyến trơn
function ong(g, P, r, k, m, nap) {
  const n = P.length, R = []; let U = null; for (let i = 0; i < n; i++) { const T = chuan(tru(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])); let A = U ? cong(U, T, -cham(U, T)) : Math.abs(T[1]) < .9 ? tich(T, [0, 1, 0]) : tich(T, [1, 0, 0]); A = chuan(A); U = A; const B = tich(T, A), q = typeof r === 'function' ? r(i / (n - 1)) : r, L = [], e = typeof m === 'function' ? m(i / (n - 1)) : m; for (let j = 0; j < k; j++) { const t = j / k * 6.28318, N = [A[0] * Math.cos(t) + B[0] * Math.sin(t), A[1] * Math.cos(t) + B[1] * Math.sin(t), A[2] * Math.cos(t) + B[2] * Math.sin(t)]; L.push(g.v(P[i][0] + N[0] * q, P[i][1] + N[1] * q, P[i][2] + N[2] * q, ...N, e)); } R.push(L); }
  for (let i = 1; i < n; i++) for (let j = 0; j < k; j++) g.quad(R[i - 1][j], R[i - 1][(j + 1) % k], R[i][(j + 1) % k], R[i][j]);
  if (nap) for (const [i, d] of [[0, -1], [n - 1, 1]]) { const T = chuan(tru(P[i], P[i - d])), e = typeof m === 'function' ? m(i ? 1 : 0) : m, V = R[i].map(q => g.v(g.p[q * 3], g.p[q * 3 + 1], g.p[q * 3 + 2], ...T, e)); for (let j = 1; j < k - 1; j++) d > 0 ? g.i.push(V[0], V[j], V[j + 1]) : g.i.push(V[0], V[j + 1], V[j]); }
}
// thanh chữ nhật giữa hai điểm: w ngang, h đứng
function thanh(g, a, b, w, h, m, nap = 0) { const T = chuan(tru(b, a)); let R = Math.abs(T[1]) > .999 ? [1, 0, 0] : chuan(tich(T, [0, 1, 0])); const H = tich(R, T), Q = p => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => cong(cong(p, R, x * w / 2), H, y * h / 2)); vo(g, [Q(a), Q(b)], m, nap); }
const vuong = (T, a0, a1, o0, o1, y) => [[a0, o0], [a1, o0], [a1, o1], [a0, o1]].map(([a, o]) => T(a, o, y)); // vòng chữ nhật nằm ngang trong hệ của tháp
const hop = (g, T, a0, a1, o0, o1, y0, y1, m, nap = 3) => vo(g, [vuong(T, a0, a1, o0, o1, y0), vuong(T, a0, a1, o0, o1, y1)], m, nap);
// chuỗi dây: [{ a, b, r, m, e }] thành một InstancedMesh
const DAYG = [3, 7].map(k => { const c = new THREE.CylinderGeometry(1, 1, 1, k, 1, true); c.deleteAttribute('uv'); return c; });
function day(L, min) {
  const g = DAYG[min ? 1 : 0].clone(), I = new THREE.InstancedMesh(g, capMat, L.length), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), c = new THREE.Color(), E = new Float32Array(L.length * 3);
  L.forEach((d, i) => { const v = tru(d.b, d.a), l = Math.hypot(...v); q.setFromUnitVectors(Y, new THREE.Vector3(...v).divideScalar(l)); M.compose(new THREE.Vector3((d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2, (d.a[2] + d.b[2]) / 2), q, new THREE.Vector3(d.r, l, d.r)); I.setMatrixAt(i, M); I.setColorAt(i, c.setHex(d.m)); E.set(d.e || [0, 0, 0], i * 3); });
  g.setAttribute('aE', new THREE.InstancedBufferAttribute(E, 3)); I.castShadow = true; I.computeBoundingSphere(); I.computeBoundingBox(); const v = new THREE.Vector2(); I.onBeforeRender = r => { r.getDrawingBufferSize(v); uPx.value = 1 / (v.y || 900); }; return I;
}
const tui = K => new K.GB({ color: 3, aE: 3 });
const luoi = (g, bong = true) => { const m = new THREE.Mesh(g.geo(), cauMat); m.castShadow = bong; m.receiveShadow = true; return m; };
function* luoiDan(g) { const m = new THREE.Mesh(yield* geoDan(g), cauMat); m.castShadow = m.receiveShadow = true; return m; }
// ghép bản gần và bản xa: bản gần vào cảnh thì bản xa ẩn
const XA = new Map();
const goi = (id, ...o) => { const G = new THREE.Group(); G.name = id; G.add(...o.filter(Boolean)); return G; };
const xaCua = (id, ...o) => { const G = goi(id + '-xa', ...o); XA.set(id, G); return G; };
const ganCua = (id, r, ...o) => { const G = goi(id, ...o); G.addEventListener('added', () => { const x = XA.get(id); if (x) x.visible = false; }); G.addEventListener('removed', () => { const x = XA.get(id); if (x) x.visible = true; }); return { o: G, rails: r.rails || [], cot: r.cot || [], den: r.den || [] }; };

// ---------- tim cầu, cao độ, bề rộng ----------
const kho = new Map(), BUOC = 4;
// k = { id, tim: đường dự phòng, re: tên đường, h: bảng [s, cao] dự phòng, r: nửa bề rộng dự phòng, b: tìm trong khoảng cách ngang này }
export function khung(W, k) {
  const co = kho.get(k.id); if (co) return co;
  const T = k.tim, cum = [0]; for (let i = 1; i < T.length; i++) cum.push(cum[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]));
  const len = cum.at(-1), n = Math.ceil(len / BUOC), ds = len / n, H = new Float64Array(n + 1), C = new Float64Array(n + 1), L = new Float64Array(n + 1).fill(1e9), R = new Float64Array(n + 1).fill(-1e9), X = [], Z = [], b = k.b || 22;
  for (let i = 0, j = 1; i <= n; i++) { const s = i * ds; while (j < T.length - 1 && cum[j] < s) j++; const t = (s - cum[j - 1]) / (cum[j] - cum[j - 1]); X.push(tr(T[j - 1][0], T[j][0], t)); Z.push(tr(T[j - 1][1], T[j][1], t)); }
  const chieu = (x, z) => { let bd = 1e9, s = 0, o = 0; for (let i = 1; i < T.length; i++) { const dx = T[i][0] - T[i - 1][0], dz = T[i][1] - T[i - 1][1], l = cum[i] - cum[i - 1]; let t = ((x - T[i - 1][0]) * dx + (z - T[i - 1][1]) * dz) / l / l; if (!(i === 1 && t < 0) && !(i === T.length - 1 && t > 1)) t = kep(t, 0, 1); const ex = x - T[i - 1][0] - dx * t, ez = z - T[i - 1][1] - dz * t, d = Math.hypot(ex, ez); if (d < bd) { bd = d; s = cum[i - 1] + l * t; o = (ex * -dz + ez * dx) / l; } } return [s, o]; };
  let co1 = 0; const x0 = Math.min(...X) - 30, x1 = Math.max(...X) + 30, z0 = Math.min(...Z) - 30, z1 = Math.max(...Z) + 30;
  for (const e of (W && W.roads) || []) {
    if (!(e.elev >= 1 && e.elev <= 3) || !e.h || !k.re.test(e.name || '')) continue; const p0 = e.p[0], p1 = e.p.at(-1); if (Math.max(p0[0], p1[0]) < x0 || Math.min(p0[0], p1[0]) > x1 || Math.max(p0[1], p1[1]) < z0 || Math.min(p0[1], p1[1]) > z1) continue;
    let q = null; for (let i = 0; i < e.p.length; i++) { const [s, o] = chieu(e.p[i][0], e.p[i][1]), v = [s, o, e.h[i]]; if (q && Math.abs(o) < b && Math.abs(q[1]) < b && Math.abs(s - q[0]) > .85 * Math.hypot(e.p[i][0] - e.p[i - 1][0], e.p[i][1] - e.p[i - 1][1])) { const [A, B] = q[0] < s ? [q, v] : [v, q]; for (let j = Math.max(0, Math.ceil(A[0] / ds - 1e-6)); j <= n && j * ds <= B[0] + 1e-6; j++) { const t = (j * ds - A[0]) / (B[0] - A[0] || 1), oo = tr(A[1], B[1], t); H[j] += tr(A[2], B[2], t) * e.w; C[j] += e.w; L[j] = Math.min(L[j], oo - e.w / 2); R[j] = Math.max(R[j], oo + e.w / 2); co1++; } } q = v; }
  }
  const co0 = C.findIndex(c => c > 0), coN = C.findLastIndex(c => c > 0); for (let i = 0; i <= n; i++) if (C[i]) H[i] /= C[i]; else { H[i] = NaN; const r = k.r || 8; L[i] = -r; R[i] = r; }
  // chỗ dữ liệu bị hở: nội suy giữa hai đầu có thật; không có gì thì lấy bảng dự phòng
  for (let i = 0; i <= n; i++) if (Number.isNaN(H[i])) { let a = i - 1, c = i; while (c <= n && Number.isNaN(H[c])) c++; if (co1 && a >= 0 && c <= n) for (let j = i; j < c; j++) { const t = (j - a) / (c - a); H[j] = tr(H[a], H[c], t); L[j] = tr(L[a], L[c], t); R[j] = tr(R[a], R[c], t); } else H[i] = co1 ? H[a >= 0 ? a : c] : bang(k.h, i * ds); }
  if (!co1) for (let q = 0; q < 6; q++) for (let i = 1, p = H[0]; i < n; i++) { const c = H[i]; H[i] = (p + c * 2 + H[i + 1]) / 4; p = c; } // bo tròn chỗ gãy của bảng dự phòng
  const NX = [], NZ = []; for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1), c = Math.min(n, i + 1), l = Math.hypot(X[c] - X[a], Z[c] - Z[a]) || 1; NX.push(-(Z[c] - Z[a]) / l); NZ.push((X[c] - X[a]) / l); }
  const F = { len, that: co1 > 0, dau: co1 ? co0 * ds : len, cuoi: co1 ? coN * ds : 0, chieu, // dau..cuoi: đoạn có mặt đường thật
    at(s) { const q = kep(s, 0, len) / ds, i = Math.min(n - 1, Math.floor(q)), t = q - i, nx = tr(NX[i], NX[i + 1], t), nz = tr(NZ[i], NZ[i + 1], t), l = Math.hypot(nx, nz), d = s - kep(s, 0, len); return { s, x: tr(X[i], X[i + 1], t) + nz / l * d, z: tr(Z[i], Z[i + 1], t) - nx / l * d, ux: nz / l, uz: -nx / l, h: tr(H[i], H[i + 1], t), l: tr(L[i], L[i + 1], t), r: tr(R[i], R[i + 1], t) }; },
    P(s, o, dy) { const q = F.at(s); return [q.x - q.uz * o, q.h + dy, q.z + q.ux * o]; } }; // điểm lệch ngang o, cao dy so với mặt cầu
  if (co1) kho.set(k.id, F); return F;
}
// hệ vuông góc tại chỗ s: T(a dọc, o ngang, y tuyệt đối)
const he = (F, s) => { const q = F.at(s), T = (a, o, y) => [q.x + q.ux * a - q.uz * o, y, q.z + q.uz * a + q.ux * o]; T.q = q; return T; };
// dải chạy dọc cầu: sec(s, q) trả vòng [[o, dy] ...]
function dai(g, F, s0, s1, buoc, sec, m, nap = 0) { const n = Math.max(1, Math.round((s1 - s0) / buoc)), S = []; for (let i = 0; i <= n; i++) { const s = tr(s0, s1, i / n), q = F.at(s); S.push(sec(s, q).map(([o, y]) => [q.x - q.uz * o, q.h + y, q.z + q.ux * o])); } vo(g, S, m, nap); }
const hopSec = (o0, o1, y0, y1) => [[o0, y0], [o1, y0], [o1, y1], [o0, y1]];
// các đoạn đường nằm quanh cầu [x0, z0, x1, z1, nửa rộng, cao], để dời trụ khỏi lòng đường chui bên dưới
const khoDuong = new Map();
function duongQuanh(W, id, F) {
  const co = khoDuong.get(id); if (co && co.R === W.roads) return co.L; const O = 40, o = new Set(), kk = (x, z) => Math.floor(x / O) * 8192 + Math.floor(z / O), L = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let s = 0; s <= F.len; s += 20) { const q = F.at(s); x0 = Math.min(x0, q.x - 40); x1 = Math.max(x1, q.x + 40); z0 = Math.min(z0, q.z - 40); z1 = Math.max(z1, q.z + 40); for (const a of [-O, 0, O]) for (const b of [-O, 0, O]) o.add(kk(q.x + a, q.z + b)); }
  for (const e of (W && W.roads) || []) { if (e.elev === 5 || e.cls === 0) continue; const P = e.p; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (Math.max(a[0], b[0]) < x0 || Math.min(a[0], b[0]) > x1 || Math.max(a[1], b[1]) < z0 || Math.min(a[1], b[1]) > z1) continue; const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30) || 1; for (let k = 0; k <= n; k++) if (o.has(kk(tr(a[0], b[0], k / n), tr(a[1], b[1], k / n)))) { L.push([a[0], a[1], b[0], b[1], e.w / 2, e.h ? Math.min(e.h[i - 1], e.h[i]) : 0]); break; } } }
  if (F.that) khoDuong.set(id, { R: W.roads, L }); return L;
}
// dời trụ dọc cầu tới chỗ gần nhất không đứng trong lòng đường; ox(q) = [[o, bán kính]...]; hết chỗ thì trả null
function neTru(L, F, s, ox, xa = 12) { for (const d of [0, 3, -3, 6, -6, 9, -9, 12, -12]) { if (Math.abs(d) > xa) break; const q = F.at(s + d); if (ox(q).every(([o, r]) => { const x = q.x - q.uz * o, z = q.z + q.ux * o; return !L.some(e => { if (e[5] > q.h - 3) return false; const dx = e[2] - e[0], dz = e[3] - e[1], t = kep(((x - e[0]) * dx + (z - e[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(e[0] + dx * t - x, e[1] + dz * t - z) < e[4] + r + .4; }); })) return s + d; } return null; }
// đoạn cầu nằm ngoài vùng có dữ liệu đường: tự rải mặt nhựa và gờ chắn cho khỏi hở
function matDu(g, F, s0, s1) { for (const [a, b] of [[s0, Math.min(s1, F.dau)], [Math.max(s0, F.cuoi), s1]]) { if (b - a < 3) continue; dai(g, F, a, b, 14, (s, q) => hopSec(q.l - .24, q.r + .24, -.84, 0), (i, j) => j === 2 ? son(0x454443) : son(0xc4beb0)); for (const sg of [-1, 1]) dai(g, F, a, b, 14, (s, q) => { const m = sg > 0 ? q.r : -q.l; return [[m, -.02], [m + .3, -.02], [m + .22, .8], [m + .08, .8]].map(([o, y]) => [o * sg, y]); }, son(0xcac5b8), 3); if (F.dau >= F.cuoi) break; } }
// chữ kẻ nét (không dùng phông, không logo): mỗi nét là một vạch mỏng; P(u, v) đổi toạ độ bảng sang không gian, chữ căn giữa tại u = 0
const NET = { A: '0026 2640 1232', D: '0006 0626 2645 4541 4120 2000', E: '0040 0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', K: '0006 0246 1340', L: '0006 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', 1: '1526 2620', 5: '4606 0604 0434 3443 4341 4130 3000', '|': '2620 0220 2042' }; // '|' là mũi tên chỉ làn
const DAU = { '\u0302': [[1, 7, 2, 8], [2, 8, 3, 7]], '\u0306': [[1, 8, 1.6, 7.2], [1.6, 7.2, 2.4, 7.2], [2.4, 7.2, 3, 8]], '\u0300': [[1, 8.6, 2.1, 7.5]], '\u0301': [[2, 7.5, 3.1, 8.6]], '\u0303': [[.8, 7.4, 1.6, 8.1], [1.6, 8.1, 2.4, 7.5], [2.4, 7.5, 3.2, 8.2]], '\u0323': [[1.6, -1.3, 2.4, -1.3]], '\u031b': [[4, 5.7, 5, 6.9]] };
function chuNet(g, P, chuoi, cao, m, N, net = .52) {
  const k = cao / 6, C = [...chuoi.normalize('NFD')], L = []; let u = 0, mu = 0; for (const c of C) { if (DAU[c]) { const cao2 = c === '\u0302' || c === '\u0306'; for (const [a, b, d, e] of DAU[c]) { const day = mu && !cao2 && b > 5 ? 1.5 : 0; L.push([u - 5.6 + a + day, b + day * .5, u - 5.6 + d + day, e + day * .5]); } if (cao2) mu = 1; continue; } mu = 0; if (c === ' ') { u += 3; continue; } const D = c === '\u0110'; const hep = c === 'I' ? 1.7 : 0; for (const t of (NET[D ? 'D' : c] || '').split(' ')) if (t) L.push([u - hep + +t[0], +t[1], u - hep + +t[2], +t[3]]); if (D) L.push([u - .7, 3, u + 1.7, 3]); u += hep ? 2.2 : 5.6; }
  const giua = (u - 1.6) / 2; for (const [a, b, c, d] of L) { const l = Math.hypot(c - a, d - b) || 1, x = (c - a) / l * net / 2, y = (d - b) / l * net / 2, Q = (p, q) => P((p - giua) * k, q * k); tamH(g, Q(a - x - y, b - y + x), Q(c + x - y, d + y + x), Q(c + x + y, d + y - x), Q(a - x + y, b - y - x), m, N); }
}
// lan can sắt mảnh: cột + các thanh ngang; o(q) vị trí ngang
function lanCan(g, F, s0, s1, o, y0, cao, m, rails, buoc = 2.4, thanhN = [.35, .6, .85]) {
  dai(g, F, s0, s1, 8, (s, q) => hopSec(o(q) - .05, o(q) + .05, y0 + cao - .07, y0 + cao), m); for (const t of thanhN) dai(g, F, s0, s1, 8, (s, q) => hopSec(o(q) - .02, o(q) + .02, y0 + cao * t - .025, y0 + cao * t + .025), m);
  const n = Math.round((s1 - s0) / buoc); for (let i = 0; i <= n; i++) { const s = tr(s0, s1, i / n), q = F.at(s), c = o(q), T = (a, b, y) => [q.x + q.ux * a - q.uz * (c + b), q.h + y, q.z + q.uz * a + q.ux * (c + b)]; vo(g, [vuong(T, -.045, .045, -.045, .045, y0 - .1), vuong(T, -.045, .045, -.045, .045, y0 + cao - .03)], m); }
  chan(F, s0, s1, o, rails, cao + y0);
}
function chan(F, s0, s1, o, rails, cao = 1.2) { if (!rails) return; const n = Math.max(1, Math.round((s1 - s0) / 20)); for (let i = 1; i <= n; i++) { const a = F.at(tr(s0, s1, (i - 1) / n)), b = F.at(tr(s0, s1, i / n)), p = o(a), r = o(b); rails.push([a.x - a.uz * p, a.z + a.ux * p, b.x - b.uz * r, b.z + b.ux * r, Math.min(a.h, b.h) - 1, Math.max(a.h, b.h) + cao]); } }

// ================= CẦU BA SON =================
// Tháp vòm nghiêng 113 m một nhịp 200 m, 56 dây (14 dây mỗi bên mỗi phía); số đo từ báo chí, vị trí chân tháp và khe nhịp đo trên ảnh vệ tinh.
const BS = { id: 'cau-ba-son', re: /^Cầu Ba Son/, b: 24, r: 8.7,
  tim: [[-1254, 2111.6], [-984, 2363.7], [-967.4, 2378.3], [-951.1, 2391.3], [-933.7, 2403.9], [-914.1, 2416.6], [-893, 2429], [-872.5, 2440.6], [-578, 2603], [-430.4, 2684.4]],
  h: [[0, 0], [60, .4], [330, 8.6], [470, 12.6], [600, 14], [700, 13.4], [800, 9.9], [900, 5.4], [985, 1.1], [1008, 0]] };
const BSW = 14.9, BST = 113, bsS = {}; // nửa bề rộng mặt cầu kể cả lề và mép neo dây; các mốc s
const bsMoc = F => { if (bsS.F !== F) { bsS.F = F; bsS.t = F.chieu(-697, 2534)[0]; bsS.k = F.chieu(-885, 2430)[0]; } return bsS; };
// một điểm trên trục vòm: p 0..1 từ chân phải qua đỉnh sang chân trái, trả [o, y, a]
function bsTruc(y, sg) { const Y1 = 107.4, o = y <= 13 ? 17 + (13 - y) * .02 : 17 - 13.1 * ((y - 13) / (Y1 - 13)) ** 1.12; return [o * sg, y, 27 * kep((y - 8) / 105, 0, 1) ** 1.65]; }
const bsNua = y => { const t = kep((y - 13) / 95, 0, 1); return [tr(2.15, 1.72, t), tr(5, 2.45, t ** .85)]; }; // nửa rộng, nửa dày
function bsVom(chia, dinh, y0) {
  const P = [], th = Math.atan(13.1 * 1.12 / 94.4), R = 3.9 / Math.cos(th), yc = 107.4 - R * Math.sin(th);
  for (let i = 0; i <= chia; i++) { const t = i / chia; P.push(bsTruc(tr(y0, 107.4, t), 1)); } for (let i = 1; i < dinh; i++) { const f = tr(th, Math.PI - th, i / dinh), y = yc + R * Math.sin(f); P.push([R * Math.cos(f), y, 27 * kep((y - 8) / 105, 0, 1) ** 1.65]); } for (let i = chia; i >= 0; i--) P.push(bsTruc(tr(y0, 107.4, i / chia), -1));
  return P;
}
function bsThap(g, T, chia, dinh, vat, e) {
  const P = bsVom(chia, dinh, -4.2), n = P.length, S = P.map((p, i) => { const t = chuan(tru(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), D = chuan([-t[0] * t[2], -t[1] * t[2], 1 - t[2] * t[2]]), W = chuan(tich(t, D)), [w, d] = bsNua(p[1]), c = vat, R = c ? [[-w + c, -d], [w - c, -d], [w, -d + c * 1.6], [w, d - c * 1.6], [w - c, d], [-w + c, d], [-w, d - c * 1.6], [-w, -d + c * 1.6]] : [[-w, -d], [w, -d], [w, d], [-w, d]]; return R.map(([a, b]) => { const q = cong(cong(p, W, a), D, b); return T(q[2], q[0], q[1]); }); });
  const M = P.map(p => son(0xe9e4d7, doi(tr(.95, .55, kep(p[1] / 113, 0, 1)) * (p[1] < 9 ? .4 : 1)))); vo(g, S, (i, j) => M[i], 3);
}
// neo dây: 14 chính, 14 lưng, mỗi bên
function bsDay(F, T, t) {
  const L = []; for (const sg of [-1, 1]) for (const ph of [-1, 1]) for (let i = 0; i < 14; i++) { const s = ph < 0 ? t - 187 + i * 12 : t + 116 - i * 6.6, y = tr(107.6, 41, (i / 13) ** 1.04), p = bsTruc(Math.min(y, 107.3), sg), [, d] = bsNua(y), a = F.P(s, sg * (BSW - .5), .75), th = Math.atan(.42 * kep(y / 113, 0, 1)); L.push({ a, b: T(p[2] + ph * (d - .5) * Math.cos(th), p[0] + sg * .35, y - ph * (d - .5) * Math.sin(th)), r: .105, m: 0xf1efe8, e: doi(.7), s, sg, ph }); }
  return L;
}
function bsTru(g, F, s, o, r, m, day = -.4) { const q = F.at(s), yT = q.h - 2.45, y1 = day; if (yT - y1 < 1.5) return; const hh = Math.min(4.2, (yT - y1) * .6), S = [], K = 22; for (let i = 0; i <= 7; i++) { const u = i / 7, y = i === 0 ? y1 : yT - hh + hh * ((i - 1) / 6), f = i === 0 ? 0 : ((i - 1) / 6) ** 2.2, ra = r + f * 1.9, rb = r * .82 + f * .35; const L = []; for (let j = 0; j < K; j++) { const t = j / K * 6.28318, c = Math.cos(t), z = Math.sin(t), n = 1 / (Math.abs(c) ** 2.6 + Math.abs(z) ** 2.6) ** (1 / 2.6), a = z * n * rb, b = o + c * n * ra; L.push([q.x + q.ux * a - q.uz * b, y, q.z + q.uz * a + q.ux * b]); } S.push(L); } vo(g, S, m, 0, 1); }
// mép ngoài mặt đường kể cả hai nhánh N1, N2 nhập vào ở đầu nhịp chính; trả hàm (s, bên) -> khoảng cách từ tim
function bsMep(W, F, k) { const M = []; for (const e of (W && W.roads) || []) { if (!e.elev || !/^Nhánh N[12]$/.test(e.name || '')) continue; let q = null; for (const p of e.p) { const v = F.chieu(p[0], p[1]); if (q && Math.max(v[0], q[0]) > k - 6 && Math.min(v[0], q[0]) < k + 60) for (let i = 0; i <= 8; i++) { const o = tr(q[1], v[1], i / 8); if (Math.abs(o) < 13) M.push([tr(q[0], v[0], i / 8), Math.sign(o), Math.abs(o) + e.w / 2]); } q = v; } } return (q, sg) => { let m = sg > 0 ? q.r : -q.l; if (q.s < k + 40) for (const v of M) if (v[1] === sg && Math.abs(v[0] - q.s) < 2.5) m = Math.max(m, v[2]); return m; }; }
// trụ cầu dẫn đã né Tôn Đức Thắng và đường ven sông: [s, o, bán kính]
function bsTruS(W, F, t, k) { const D = duongQuanh(W, 'cau-ba-son', F), L = []; const them = (s0, O, r, xa) => { const s = neTru(D, F, s0, () => O.map(o => [o, r]), xa); if (s !== null && F.at(s).h > 4) for (const o of O) L.push([s, o, r]); return s ?? s0; }; for (const d of [122, 158, 194]) them(t + d, [-6.3, 6.3], 1.5, 12); for (let s = k - 40; s > 110;) s = them(s, [0], 1.9, 12) - 38; return L; }
function bsXa(K) {
  const F = khung(K.W, BS), { t, k } = bsMoc(F), T = he(F, t), g = tui(K), bt = son(0xd9d3c6), do1 = son(0x9c2f2a), led = son(0xd9d3c6, doi(.25));
  bsThap(g, T, 7, 5, 0);
  dai(g, F, k, F.len - 40, 30, (s, q) => hopSec(-BSW, BSW, -2.3, -.25), (i, j) => j === 0 ? (k + i * 30 < t ? do1 : bt) : j === 2 ? son(0x4a4a4a) : led); dai(g, F, 60, k, 30, (s, q) => [[q.l * .5, -2.2], [q.r * .5, -2.2], [q.r, -.3], [q.l, -.3]], (i, j) => j === 2 ? son(0x4a4a4a) : bt);
  for (const [s, o] of [[k, -6.3], [k, 6.3], ...bsTruS(K.W, F, t, k)]) hop(g, he(F, s), -1.1, 1.1, o - 2, o + 2, -3, F.at(s).h - 2, bt, 0);
  for (const sg of [-1, 1]) hop(g, T, -6.5, 6.5, sg * 17.4 - 3.8, sg * 17.4 + 3.8, -4, -1, bt, 2);
  hop(g, T, -2.6, 2.6, -16, 16, T.q.h - 6, T.q.h - 2.2, bt, 0);
  return xaCua('cau-ba-son', luoi(g), day(bsDay(F, T, t)));
}
function* bsGan(K) {
  const F = khung(K.W, BS), { t, k } = bsMoc(F), T = he(F, t), g = tui(K), rails = [], cot = [], h0 = T.q.h;
  const bt = son(0xd2cbbd), sang = son(0xe2dccf), do1 = son(0x9a2d28), do2 = son(0x7c2320), xam = son(0x54585c), kem = son(0x9aa0a4), le = son(0xb9b1a2), led = son(0xe8e4da, doi(.6));
  bsThap(g, T, 26, 12, .42); yield* nghi();
  const sD = k + .5, sC = F.len - 38, sT = k + 9, mepN = bsMep(K.W, F, k), rong = (q, sg) => Math.max(BSW, mepN(q, sg) + 2.87); // hai đầu lề ngoài; sT: chỗ cầu thang bờ quận 1
  for (const sg of [-1, 1]) { const mep = q => mepN(q, sg) + .27, W = q => rong(q, sg), tayV = q => sg * (W(q) - 1.36), T2 = (s, o, y) => { const p = F.P(s, sg * o, y); return p; }; // hộp mép: lề đi bộ, dải neo dây, mũi vát, đáy
    dai(g, F, sD, sC, 5, (s, q) => { const a = mep(q), W = rong(q, sg); return [[a, .17], [W - 1.5, .17], [W - 1.5, .34], [W, .34], [W + .3, -.12], [W + .3, -.34], [W - .1, -1.2], [W - 2.2, -2.5], [W - 3.6, -2.5], [Math.max(W - 4.1, a + .02), -.7], [a, -.7]].map(([o, y]) => [o * sg, y]); }, (i, j) => j === 0 ? le : j < 4 ? sang : j === 4 ? led : j < 7 ? sang : sD + i * (sC - sD) / Math.round((sC - sD) / 5) < t - 4 ? do1 : bt, 3);
    yield* nghi(); lanCan(g, F, sD + .2, sT - 1.25, tayV, .34, .98, xam, rails, 2.4, [.22, .44, .66]); yield* nghi(); lanCan(g, F, sT + 1.25, sC - .2, tayV, .34, .98, xam, rails, 2.4, [.22, .44, .66]); // chừa cửa ra cầu thang
    yield* nghi(); for (const s of [sD + .15, sT - 1.25, sT + 1.25]) { const q = F.at(s), dau = s < sT - 5, a = dau ? mep(q) + .05 : W(q) - 1.36, b = dau ? W(q) - 1.36 : W(q) + .1; for (const y of [.56, .8, 1.02, 1.3]) thanh(g, T2(s, a, y), T2(s, b, y), .05, .05, xam); for (const o of [a, b]) thanh(g, T2(s, o, .1), T2(s, o, 1.32), .08, .08, xam); if (dau) { const p = T2(s, a, 0), r = T2(s, b, 0); rails.push([p[0], p[2], r[0], r[2], p[1] - 1, p[1] + 1.3]); } }
    yield* nghi(); { const q = F.at(sC), a = mep(q), w = W(q) - 1.5 - a, H = q.h + .17, n = Math.max(1, Math.round((H - .1) / .165)); for (let i = 0; i < n; i++) { const D = he(F, sC + i * .3), y = H - (i + 1) * (H - .02) / (n + 1); hop(g, D, -.05, .31, Math.min(sg * a, sg * (a + w)), Math.max(sg * a, sg * (a + w)), -.3, y, i & 1 ? le : sang, 2); } // bậc xuống đất ở đầu Thủ Thiêm
      for (const o of [a + .06, a + w]) { const A = T2(sC, o, .17), e = he(F, sC + n * .3), B = e(0, sg * o, .1); for (const y of [.5, .98]) thanh(g, cong(A, [0, 1, 0], y), cong(B, [0, 1, 0], y), .05, .05, xam); for (const u of [0, .5, 1]) { const p = [0, 1, 2].map(j => tr(A[j], B[j], u)); thanh(g, cong(p, [0, 1, 0], -.15), cong(p, [0, 1, 0], 1), .06, .06, xam); } rails.push([A[0], A[2], B[0], B[2], -.5, H + 1]); } }
    yield* nghi(); for (const [s0, s1] of [[sD, t - 6], [t + 6, sC]]) chan(F, s0, s1, q => sg * (W(q) + .2), rails, 1.2); }
  // mặt dưới nhịp chính: dầm ngang thép sơn đỏ; nhịp lưng: hộp bê tông
  yield* nghi(); dai(g, F, k, t, 8, () => hopSec(-BSW + 3.9, BSW - 3.9, -1.05, -.95), (i, j) => j === 0 ? do2 : null); for (let s = k + 3; s < t - 3; s += 4.6) { yield* nghi(); const D = he(F, s), y = D.q.h; hop(g, D, -.22, .22, -BSW + 3.5, BSW - 3.5, y - 2.1, y - 1, do1, 0); hop(g, D, -.42, .42, -BSW + 3.5, BSW - 3.5, y - 2.2, y - 2.08, do1, 3); }
  yield* nghi(); for (const o of [-4, 4]) dai(g, F, k, t, 8, () => hopSec(o - .25, o + .25, -2.3, -1), do1);
  dai(g, F, t, sC - .05, 8, () => hopSec(-BSW + 2.4, BSW - 2.4, -2.48, -.96), bt, 3);
  // cầu dẫn bờ quận 1: hộp bê tông sườn cong
  yield* nghi(); dai(g, F, 70, k, 7, (s, q) => { const c = kep((q.h - 1.2) / 3, .12, 1), l = q.l, r = q.r; return [[l - .1, -.6], [l + 1.4, -.95], [l * .62, -1.3 * c - .6], [l * .44, -2.05 * c - .5], [r * .44, -2.05 * c - .5], [r * .62, -1.3 * c - .6], [r - 1.4, -.95], [r + .1, -.6]]; }, bt, 3);
  yield* nghi(); for (const o of [-6.3, 6.3]) bsTru(g, F, k, o, 1.75, sang);
  { const D = he(F, k), y = D.q.h; hop(g, D, -1.5, 1.5, -BSW + 1.6, BSW - 1.6, y - 3.3, y - 2.35, sang); }
  const truS = bsTruS(K.W, F, t, k); for (const [s, o, r] of truS) { yield* nghi(); bsTru(g, F, s, o, r, sang); } for (const [s, o, r] of [[k, -6.3, 1.75], [k, 6.3, 1.75], ...truS]) { const p = F.P(s, o, 0); cot.push([p[0], p[2], r + .1, p[1] - 3]); }
  // chân tháp: bệ dưới nước, xà ngang đỡ dầm, đèn báo thuỷ
  yield* nghi(); for (const sg of [-1, 1]) { const c = sg * 17.3, V = (a, o) => [[-a, c - o + 1.6], [-a + 1.6, c - o], [a - 1.6, c - o], [a, c - o + 1.6], [a, c + o - 1.6], [a - 1.6, c + o], [-a + 1.6, c + o], [-a, c + o - 1.6]], q = V(7.6, 4.6); vo(g, [q.map(([a, o]) => T(a, o, -5)), q.map(([a, o]) => T(a, o, -.75))], sang, 2); for (const a of [-7, 7]) { hop(g, T, a - .06, a + .06, c - .06, c + .06, -.8, .5, xam, 2); hop(g, T, a - .16, a + .16, c - .16, c + .16, .5, .85, son(0xb01818, [2.2, .12, .08])); } for (const a of [-3.6, 0, 3.6]) { const p = T(a, sg * 17.1, 0); cot.push([p[0], p[2], 2.3, 60]); } }
  hop(g, T, -2.9, 2.9, -15.6, 15.6, h0 - 6.4, h0 - 2.4, sang, 0); for (const o of [-9.5, 9.5]) hop(g, T, -1.1, 1.1, o - 1, o + 1, h0 - 2.5, h0 - 2, xam, 0);
  { const p = T(4.6, -16.6, 0), d = bsTruc(h0 + 1.6, -1), y = h0 + .34; hop(g, T, d[2] + 4.6, d[2] + 4.86, d[0] - .5, d[0] + .5, y, y + 2.1, son(0x4d5154)); } // cửa vào ruột tháp
  { const p = bsVom(4, 2, 0)[5], c = [p[2], p[0], 113.05]; for (const [a, o] of [[-.7, -.5], [.7, -.5], [0, .7]]) thanh(g, T(c[0] + a, o, c[2]), T(c[0], 0, c[2] + 1.7), .07, .07, xam); hop(g, T, c[0] - .05, c[0] + .05, -.05, .05, c[2] + 1.6, c[2] + 3.2, xam); hop(g, T, c[0] - .16, c[0] + .16, -.16, .16, c[2] + 1.65, c[2] + 2, son(0xa01414, [2.6, .1, .06])); } // đèn báo không
  const L = bsDay(F, T, t); // ống neo, hộp neo tam giác ngoài lan can
  for (const d of L) { yield* nghi(); const v = chuan(tru(d.b, d.a)), l = Math.hypot(...tru(d.b, d.a)); ong(g, [cong(d.a, v, -.4), cong(d.a, v, 3.1), cong(d.a, v, 3.5)], u => u > .9 ? .125 : .19, 7, kem, 1); ong(g, [cong(d.a, v, l - 1.7), cong(d.a, v, l)], .17, 7, kem, 1); const D = he(F, d.s), o = d.sg * (BSW - .5), y = D.q.h, k1 = -d.ph; vo(g, [[-.26, 0], [.26, 0]].map(([w]) => [[-1.5 * k1, y + .3], [1.7 * k1, y + .3], [1.25 * k1, y + .3 + 3.2 * Math.abs(v[1])], [-.1 * k1, y + 1.02]].map(([a, yy]) => D(a, o + w, yy))), kem, 3); }
  // hai cầu thang bê tông ở bờ quận 1 (ngoài nhánh N1, N2): vách giữa, bốn vế, chiếu nghỉ tròn; chân thang là sàn cọc nối vào bờ
  for (const sg of [-1, 1]) { const D = he(F, sT), H = D.q.h + .17, c = sg * (BSW + 3.1), N = 4, a0 = 3.4; hop(g, D, -2.5, 2.5, c - .3, c + .3, -5, H + 1, sang); hop(g, D, -13, 5.9, c - 2.5, c + 2.5, -.5, .1, sang, 3); for (const a of [-5.5, 0, 4.9]) for (const o of [-1.7, 1.7]) cotTron(g, D, a, c + o, .32, -5, -.45, sang);
    for (const [a, o, b, p] of [[-9, 2.4, 5.8, 2.4], [5.8, 2.4, 5.8, -2.4], [5.8, -2.4, -9, -2.4]]) { const A = D(a, c + o, .1), B = D(b, c + p, .1), n = Math.round(Math.hypot(b - a, p - o) / 2.4); for (const y of [.4, .7, 1.02]) thanh(g, cong(A, [0, 1, 0], y), cong(B, [0, 1, 0], y), .045, .045, xam); for (let i = 0; i <= n; i++) { const q = [0, 1, 2].map(j => tr(A[j], B[j], i / n)); thanh(g, cong(q, [0, 1, 0], -.05), cong(q, [0, 1, 0], 1.04), .06, .06, xam); } rails.push([A[0], A[2], B[0], B[2], -1, 1.2]); }
    for (let i = 0; i < N; i++) { yield* nghi(); const y0 = H * i / N, y1 = H * (i + 1) / N, d = i % 2 ? -1 : 1, o0 = c + (i % 2 ? -sg : sg) * .3, o1 = o0 + (i % 2 ? -sg : sg) * 1.75, E2 = (a, y) => [D(a, o0, y - .32), D(a, o1, y - .32), D(a, o1, y), D(a, o0, y)]; vo(g, [E2(-a0 * d, y0), E2(a0 * d, y1)], sang, 3); for (let b = 0; b < 14; b++) { const u = (b + .5) / 14; hop(g, D, tr(-a0, a0, u) * d - .24, tr(-a0, a0, u) * d + .24, Math.min(o0, o1) + .02, Math.max(o0, o1) - .02, tr(y0, y1, u) - .05, tr(y0, y1, u) + .1, le, 2); }
      const am = a0 * d, R = 2.15, Q = []; for (let j = 0; j <= 9; j++) { const f = -Math.PI / 2 + Math.PI * j / 9; Q.push([am + d * R * Math.cos(f), c + R * Math.sin(f)]); } vo(g, [Q.map(([a, o]) => D(a, o, y1 - .3)), Q.map(([a, o]) => D(a, o, y1 + .02))], sang, 3);
      const tay = (A, B) => { for (const y of [.35, .68, 1]) thanh(g, cong(A, [0, 1, 0], y), cong(B, [0, 1, 0], y), .045, .045, xam); thanh(g, A, cong(A, [0, 1, 0], 1), .05, .05, xam); }; tay(D(-a0 * d, o1, y0), D(a0 * d, o1, y1)); for (let j = 1; j < 10; j++) tay(D(...Q[j - 1], y1), D(...Q[j], y1)); }
    { const A = D(-2.4, c, 0), B = D(2.4, c, 0); rails.push([A[0], A[2], B[0], B[2], -1, H]); } vo(g, [[D(-1.2, sg * (BSW + .1), H - .35), D(1.2, sg * (BSW + .1), H - .35), D(1.2, sg * (BSW + .1), H), D(-1.2, sg * (BSW + .1), H)], [D(-1.2, c, H - .35), D(1.2, c, H - .35), D(1.2, c, H), D(-1.2, c, H)]], sang, 3); }
  const den = []; for (let s = sD; s < sC; s += 30) for (const sg of [-1, 1]) { const p = F.P(s, sg * 13, 0); den.push([p[0], p[2], 9, [90, 80, 110], p[1]]); }
  return ganCua('cau-ba-son', { rails, cot, den }, yield* luoiDan(g), day(L, 1));
}

// ================= CẦU PHÚ MỸ =================
// Hai tháp chữ H cao ~140 m, nhịp 162,5 + 380 + 162,5 m, mặt cầu giữa sông cao 49 m; vị trí hai tháp đo trên ảnh vệ tinh.
const PM = { id: 'cau-phu-my', re: /^Cầu Phú Mỹ/, b: 24, r: 13.4,
  tim: [[4104.2, 5845.6], [3973, 5918.4], [3590.3, 6109.5], [3105, 6345.2], [2876, 6457.5], [2577.6, 6607.2], [2216.9, 6799.5], [2124, 6853], [1809.9, 7022], [1586, 7141], [1522, 7188], [1466, 7242], [1329, 7423], [1269, 7488], [1165, 7562], [1060, 7603], [952, 7618], [858, 7613], [787, 7602]],
  h: [[0, 0], [70, 1.6], [470, 21], [860, 41.5], [990, 46], [1180, 49], [1371, 46], [1500, 41.5], [2050, 18], [2560, 9], [3000, 7]] };
const pmS = {}, pmMoc = F => { if (pmS.F !== F) { pmS.F = F; pmS.a = F.chieu(3218, 6291)[0]; pmS.b = F.chieu(2876, 6459)[0]; } return pmS; };
// Mặt cầu theo mép đường thật: mỗi bên lấy một đường thẳng bao ngoài mép đường trên cả nhịp dây văng, nên làn xe máy chạy rời cũng nằm trong dầm mép; trả s -> [tim, nửa rộng]
function pmBe(F) {
  if (pmS.FB === F) return pmS.be; const { a, b } = pmMoc(F), s0 = a - 162.5, s1 = b + 162.5, sm = (s0 + s1) / 2, bao = f => { const P = []; for (let i = 0; i <= 88; i++) { const s = tr(s0, s1, i / 88), p = [s, f(F.at(s))]; while (P.length > 1 && (P.at(-1)[1] - P.at(-2)[1]) * (p[0] - P.at(-2)[0]) <= (p[1] - P.at(-2)[1]) * (P.at(-1)[0] - P.at(-2)[0])) P.pop(); P.push(p); } let i = 1; while (i < P.length - 1 && P[i][0] < sm) i++; const k = (P[i][1] - P[i - 1][1]) / (P[i][0] - P[i - 1][0]); return s => P[i][1] + k * (s - P[i][0]); };
  const L = bao(q => -q.l), R = bao(q => q.r); pmS.FB = F; return pmS.be = s => { const l = L(s), r = R(s); return [(r - l) / 2, Math.max(13.75, (l + r) / 2 + .9)]; };
}
// [y, khoảng lệch tim chân tháp] theo nửa rộng mặt cầu: bệ rộng ~50 m, chụm dần tới xà trên rồi đứng thẳng (~26 m); mặt trong chân tháp vừa khít mép mặt cầu
const pmB = w => { const d = w - 14.3; return [[-2, 20.6 + d * 1.5], [105, 12.35 + d * .4], [140, 12.05 + d * .4]]; };
const pmNua = y => { const t = kep(y / 105, 0, 1); return [tr(3, 1.95, t), tr(4.5, 3.1, t)]; };
function pmThap(g, T0, gan, [mT, wT]) {
  const T = (a, o, y) => T0(a, o + mT, y), PMB = pmB(wT), dinh = bang(PMB, 140), YD = T0.q.h, be = son(0xcfcabd), da = son(0xb9b3a5);
  const mau = y => { const t = kep(y / 140, 0, 1), k = y < YD - 3 ? .5 : 1; return son(0xd0ccc1, [tr(.12, .42, t) * k, tr(.26, .74, t) * k, tr(.85, .8, t) * k]); };
  for (const sg of [-1, 1]) { const Y = gan ? [-2, 14, 30, YD - 5, YD + 1, 60, 75, 90, 101, 105, 110, 118, 126, 134, 137.6] : [-2, YD, 105, 137.6], S = Y.map(y => { const o = sg * bang(PMB, y), [w, d] = pmNua(y), c = gan ? .5 : 0; return (c ? [[-d + c, -w], [d - c, -w], [d, -w + c], [d, w - c], [d - c, w], [-d + c, w], [-d, w - c], [-d, -w + c]] : [[-d, -w], [d, -w], [d, w], [-d, w]]).map(([a, b]) => T(a, o + b, y)); }); const M = Y.map(mau); vo(g, S, i => M[i], 0);
    { const y = 137.6, o = sg * dinh, [w, d] = pmNua(y), e = mau(139), Q = (z0, z1) => [[-d, -w, z0], [d, -w, z0], [d, w, z1], [-d, w, z1]].map(([a, b, z]) => T(a, o + b, y + z)); vo(g, [Q(0, 0), sg > 0 ? Q(2.6, .8) : Q(.8, 2.6)], e, 2); } } // đỉnh vát ra ngoài
  // xà trên bo góc, xà dưới đỡ mặt cầu
  const R = 3.4, y0 = 101.6, y1 = 107.6, N = gan ? 6 : 0, L = 10.6, top = [], bot = []; const nx = bang(PMB, 104) - 1.6;
  for (let i = 0; i <= N; i++) { const f = N ? i / N * Math.PI / 2 : 0; if (N) { top.push([-nx + R * (1 - Math.cos(f)) - .4, y1 + R * (1 - Math.sin(f))]); bot.push([-nx + R * (1 - Math.cos(f)) - .5, y0 - R * (1 - Math.sin(f))]); } else { top.push([-nx, y1]); bot.push([-nx, y0]); } }
  const doc = (P, s) => [...P, ...P.slice().reverse().map(([o, y]) => [-o, y])], A = doc(top), B = doc(bot), S = A.map((p, i) => [T(-2.7, B[i][0], B[i][1]), T(2.7, B[i][0], B[i][1]), T(2.7, p[0], p[1]), T(-2.7, p[0], p[1])]); vo(g, S, mau(104), 0);
  hop(g, T, -3.3, 3.3, -(bang(PMB, YD - 5) - 2), bang(PMB, YD - 5) - 2, YD - 8.2, YD - 2.9, mau(YD - 6), 3);
  // bệ dưới nước hình thuyền dài
  const bx = 33.5, bz = 10.5, V = k => [[-bz * k, -bx + 7], [-2.5 * k, -bx], [2.5 * k, -bx], [bz * k, -bx + 7], [bz * k, bx - 7], [2.5 * k, bx], [-2.5 * k, bx], [-bz * k, bx - 7]]; vo(g, [V(1).map(([a, o]) => T(a, o, -6)), V(1).map(([a, o]) => T(a, o, 3.3))], (i, j) => j < 0 ? be : da, 2);
}
function pmDay(F) {
  const { a, b } = pmMoc(F), B = pmBe(F), L = [], N = 18; for (const [t, giua] of [[a, 1], [b, -1]]) { const T = he(F, t), [mT, wT] = B(t), PMB = pmB(wT); for (const sg of [-1, 1]) for (const ph of [-1, 1]) for (let i = 0; i < N; i++) { const vao = ph === giua, s = t + ph * (vao ? 184 - i * 9.7 : 160 - i * 8.4), y = 134.5 - i * 1.72, [, d] = pmNua(y); const [m, w] = B(s), o = m + sg * (w - .25); L.push({ o, a: F.P(s, o, .6), b: T(ph * (d - .3), mT + sg * bang(PMB, y), y), r: .115, m: 0xa9bdc4, e: [.24, .44, .5], s, sg, ph }); } }
  return L;
}
// cặp trụ chỗ nhịp dây văng giáp cầu dẫn: chỉ mốc cau-phu-my dựng (cả bản gần và bản xa), cầu dẫn bỏ qua hai chỗ này
function pmGiap(g, F, cot) { const { a, b } = pmMoc(F), B = pmBe(F), be = son(0xc9c4b6), da = son(0xb0aa9d); for (const s of [a - 162.5, b + 162.5]) { const T = he(F, s), h = T.q.h, [m, w] = B(s); for (const o of [m - w * .6, m + w * .6]) { hop(g, T, -1.7, 1.7, o - 2.4, o + 2.4, -4, h - 4.4, be, 0); if (cot) for (const d of [-1.1, 1.1]) { const p = T(0, o + d, 0); cot.push([p[0], p[2], 1.9, h - 4.4]); } } hop(g, T, -2, 2, m - w + .8, m + w - .8, h - 4.6, h - 2.4, da, 3); } }
// một đoạn cầu dẫn: cặp trụ chữ nhật, xà mũ, dầm chữ I; bo: 1 bỏ trụ đầu, 2 bỏ trụ cuối (trụ chung với đoạn kề)
function* pmDan(g, F, s0, s1, gan, cot, D, bo) {
  const be = son(0xc4beb0), da = son(0xa9a396), toi = son(0x8f897d), n = Math.round((s1 - s0) / 44);
  const cap = q => { const m = (q.l + q.r) / 2, c = (q.r - q.l) * .28; return [m - c, m + c]; };
  for (let i = bo & 1; i <= n - (bo >> 1); i++) { yield* nghi(); const s = neTru(D, F, tr(s0, s1, i / n), q => cap(q).map(o => [o, 2.2]), 15); if (s === null) continue; const T = he(F, s), h = T.q.h; if (h < 5.5) continue; const m = (T.q.l + T.q.r) / 2, r = (T.q.r - T.q.l) / 2, c = r * .56; for (const o of cap(T.q)) { hop(g, T, -1.25, 1.25, o - 2.1, o + 2.1, -2.5, h - 4.2, be, 0); if (cot) for (const d of [-.95, .95]) { const p = T(0, o + d, 0); cot.push([p[0], p[2], 1.4, h - 4]); } }
    if (gan) vo(g, [-1.5, 1.5].map(a => [[m - r + .5, h - 2.75], [m - r + .5, h - 3.4], [m - c - 2, h - 4.5], [m + c + 2, h - 4.5], [m + r - .5, h - 3.4], [m + r - .5, h - 2.75]].map(([o, y]) => T(a, o, y))), da, 3); }
  if (gan) { for (let k = 0; k < 7; k++) { yield* nghi(); const f = q => tr(q.l + 1.2, q.r - 1.2, k / 6); dai(g, F, s0, s1, 15, (s, q) => [[f(q) - .14, -.8], [f(q) - .14, -2.2], [f(q) - .38, -2.4], [f(q) - .38, -2.72], [f(q) + .38, -2.72], [f(q) + .38, -2.4], [f(q) + .14, -2.2], [f(q) + .14, -.8]], (i, j) => j === 7 ? null : j === 3 ? toi : da); } }
  yield* nghi(); dai(g, F, s0, s1, gan ? 11 : 60, (s, q) => gan ? hopSec(q.l - .28, q.r + .28, -.95, -.86) : hopSec(q.l - .2, q.r + .2, -2.6, -.25), (i, j) => j === 2 && !gan ? son(0x4a4a4a) : be, 0); if (gan) matDu(g, F, s0, s1);
}
function pmXa(K) {
  const F = khung(K.W, PM), { a, b } = pmMoc(F), B = pmBe(F), g = tui(K), be = son(0xc6c1b4, [.03, .06, .08]); for (const s of [a, b]) pmThap(g, he(F, s), 0, B(s)); pmGiap(g, F);
  dai(g, F, a - 162.5, b + 162.5, 33, s => { const [m, w] = B(s); return hopSec(m - w, m + w, -2.1, -.25); }, (i, j) => j === 2 ? son(0x4a4a4a) : be);
  return xaCua('cau-phu-my', luoi(g), day(pmDay(F)));
}
function* pmGan(K) {
  const F = khung(K.W, PM), { a, b } = pmMoc(F), B = pmBe(F), g = tui(K), rails = [], cot = [], be = son(0xc9c4b6), da = son(0xb0aa9d), toi = son(0x9a958a), kem = son(0x8f979b), xam = son(0x8d9498), s0 = a - 162.5, s1 = b + 162.5;
  for (const s of [a, b]) { const T0 = he(F, s), [mT, wT] = B(s), T = (x, o, y) => T0(x, o + mT, y), PMB = pmB(wT); pmThap(g, T0, 1, [mT, wT]); yield* nghi(); for (const sg of [-1, 1]) { const o = bang(PMB, T0.q.h) + .1, d = bang(PMB, 140); for (const x of [-1.6, 1.6]) { const p = T(x, sg * o, 0); cot.push([p[0], p[2], 2.45, 137]); } for (const x of [-2, 2]) { const p = T(x, sg * bang(PMB, 14), 0); cot.push([p[0], p[2], 3, 30]); } hop(g, T, -.25, .25, sg * d - .25, sg * d + .25, 139.4, 141, son(0xa01414, [2.8, .1, .05])); } const c = [[-10.5, -26.5], [10.5, -26.5], [10.5, 26.5], [-10.5, 26.5]].map(([x, o]) => T(x, o, 0)); c.forEach((p, i) => { const q = c[(i + 1) % 4]; rails.push([p[0], p[2], q[0], q[2], -6, 3.4]); }); }
  // mặt cầu nhịp dây văng: hai dầm mép bê tông, dầm ngang thò xuống như răng cưa, lề neo dây ngoài gờ chắn
  for (const sg of [-1, 1]) { yield* nghi(); const mep = q => (sg > 0 ? q.r : -q.l) + .27, bien = d => q => { const [m, w] = B(q.s); return m + sg * (w + d); }; dai(g, F, s0, s1, 11, (s, q) => { const [m, w] = B(s), W = w + sg * m, e = Math.min(mep(q), W - .35); return [[e, .05], [W + .25, .05], [W + .25, -.75], [W - .3, -1.15], [W - .6, -2.15], [W - 2.4, -2.15], [Math.max(W - 2.7, e + .02), -.8], [e, -.8]].map(([o, y]) => [o * sg, y]); }, (i, j) => j < 3 ? be : da, 3); yield* nghi(); lanCan(g, F, s0, s1, bien(.14), .04, 1.1, xam, null, 3.2, [.3, .55, .78]); chan(F, s0, s1, bien(.3), rails, 1.3); }
  yield* nghi(); dai(g, F, s0, s1, 11, s => { const [m, w] = B(s); return hopSec(m - w + 2.5, m + w - 2.5, -1.3, -.55); }, (i, j) => j & 1 ? null : j ? toi : da); // bản kín dưới khe giữa các làn
  for (let s = s0 + 2.5; s < s1; s += 4.85) { yield* nghi(); const T = he(F, s), h = T.q.h, [m, w] = B(s); hop(g, T, -.17, .17, m - w + 2.2, m + w - 2.2, h - 2.35, h - 1.25, toi, 0); hop(g, T, -.17, .17, m - w + 2.2, m + w - 2.2, h - 2.36, h - 2.35, toi, 1); }
  pmGiap(g, F, cot);
  const L = pmDay(F); for (const d of L) { yield* nghi(); const v = chuan(tru(d.b, d.a)); ong(g, [cong(d.a, v, -.75), cong(d.a, v, -.5)], .34, 8, kem, 1); ong(g, [cong(d.a, v, -.5), cong(d.a, v, .9), cong(d.a, v, .95), cong(d.a, v, 4.4), cong(d.a, v, 4.6)], u => u < .3 ? .24 : u < .8 ? .175 : .13, 8, kem); hop(g, he(F, d.s), -.55, .55, d.o - .38, d.o + .38, F.at(d.s).h - .1, F.at(d.s).h + .34, da, 2); }
  const den = []; for (let s = s0; s < s1; s += 32) for (const o of [-9, 9]) { const p = F.P(s, o, 0); den.push([p[0], p[2], 11, [150, 105, 60], p[1]]); }
  return ganCua('cau-phu-my', { rails, cot, den }, yield* luoiDan(g), day(L, 1));
}
// cầu dẫn tách riêng hai mốc để không dựng cả 3 km một lúc
const pmDanMoc = (id, k, x, z, r) => { const lam = function* (K, gan, cot) { const F = khung(K.W, PM), { a, b } = pmMoc(F), g = tui(K), D = duongQuanh(K.W, 'cau-phu-my', F), S = [[40, a - 162.5], [b + 162.5, b + 802.5], [b + 802.5, F.len - 6]][k]; yield* pmDan(g, F, S[0], S[1], gan, cot, D, k ? 1 : 2); return yield* luoiDan(g); }; return { id, x, z, r, xa: K => xaCua(id, lien(lam(K, 0))), *gan(K) { const cot = [], m = yield* lam(K, 1, cot); return ganCua(id, { cot }, m); } }; };

// dầm chữ I chạy dọc + bản đáy, dùng cho mọi cầu dẫn; ke: danh sách [s] chỗ có trụ
function damI(g, F, s0, s1, n, cao, m, mt, buoc = 14) { for (let k = 0; k < n; k++) { const f = q => tr(q.l + 1.2, q.r - 1.2, n > 1 ? k / (n - 1) : .5), c = -.88 - cao; dai(g, F, s0, s1, buoc, (s, q) => [[f(q) - .13, -.82], [f(q) - .13, c + .5], [f(q) - .36, c + .3], [f(q) - .36, c], [f(q) + .36, c], [f(q) + .36, c + .3], [f(q) + .13, c + .5], [f(q) + .13, -.82]], (i, j) => j === 7 ? null : j === 3 ? mt : m); } }
const tron = (T, a, o, r, y, k = 14) => Array.from({ length: k }, (_, j) => { const t = j / k * 6.28318; return T(a + Math.cos(t) * r, o + Math.sin(t) * r, y); });
const cotTron = (g, T, a, o, r, y0, y1, m, cot) => { vo(g, [tron(T, a, o, r, y0), tron(T, a, o, r, y1)], m, 0, 1); if (cot) { const p = T(a, o, 0); cot.push([p[0], p[2], r + .1, y1]); } };
// xà mũ hai đầu vát
const xaMu = (g, T, o0, o1, y, cao, day, m) => vo(g, [-day / 2, day / 2].map(a => [[o0, y], [o0, y - cao * .45], [o0 + 2, y - cao], [o1 - 2, y - cao], [o1, y - cao * .45], [o1, y]].map(([o, yy]) => T(a, o, yy))), m, 3);

// ================= CẦU ĐI BỘ QUA SÔNG SÀI GÒN (hình lá dừa nước) =================
// Đã hợp long, chưa mở (cuối 2026): rào hai đầu, không đi vào được. Tuyến theo OSM; vòm: sống giữa cao, hai gân mép thấp hơn, nan cong như gân lá.
const DB = { cx: -925, cz: 3141, L: 101 }, dbT = (a, o, y) => [DB.cx + a, y, DB.cz + o];
const dbSong = s => 11.6 + 22 * Math.max(0, 1 - (s / 93) ** 2) ** .82, dbMep = s => -2 + 30 * Math.max(0, 1 - Math.abs(s / DB.L) ** 2.15) ** .78, dbRong = s => 15.3 - .7 * (s / DB.L) ** 2; // gân mép luôn nằm ngoài mép hai nhánh mặt cầu, kể cả chỗ gân chui qua cao độ mặt cầu
const DBD = [ // [tuyến, nửa rộng, bảng cao theo s, rào ở đầu nào]
  [[[-991, 3143.2], [-979.2, 3141.1], [-895.4, 3140.9], [-877.3, 3143.4], [-851.8, 3149.8], [-841.7, 3151.4], [-822.1, 3152.5], [-812.8, 3151.9], [-798.4, 3149.6], [-793.4, 3148], [-785.4, 3143.7], [-776.6, 3137.8], [-770.5, 3135.1], [-764.6, 3134.6], [-749.7, 3137.5], [-740.3, 3138.3]], 3.4, [[0, 11.7], [100, 12.6], [255, 11.9]], 0],
  [[[-895.4, 3140.9], [-886.4, 3139.7], [-850, 3131.9], [-830.7, 3130.5], [-812.5, 3130.9], [-801.5, 3132.3], [-790.9, 3135.7], [-781.2, 3141.2], [-774.5, 3147.3], [-771.7, 3150.9], [-767, 3161], [-766.2, 3166.6], [-767.7, 3172.4], [-774.8, 3181.2], [-777.2, 3185.6], [-779.6, 3194], [-779.5, 3202.5], [-777, 3210.2], [-774.7, 3213.7], [-769, 3218.2], [-763.1, 3219.4], [-757.3, 3218.3], [-752, 3214.6], [-748.1, 3208.3], [-747.1, 3204.5], [-746.8, 3196.8], [-748.3, 3189.2], [-749.9, 3185.5], [-754.3, 3178.7], [-756.2, 3173.3], [-756.3, 3170.2], [-755, 3164], [-751.3, 3158.8], [-745.8, 3155.8], [-742.7, 3155.4], [-734, 3156]], 3.3, [[0, 12.58], [96, 11.93], [125, 11.9], [150, 11.4], [292, .5], [304, .06]], 2],
  [[[-1069.8, 3329.3], [-1068.6, 3306.1], [-1067.1, 3296.7], [-1063.2, 3286.6], [-1051.8, 3269.9], [-1048.2, 3262.9], [-1045.4, 3255.2], [-1042.5, 3239.2], [-1042.5, 3229.5], [-1045.3, 3210.4], [-1051.3, 3193.5], [-1060.5, 3175.1], [-1063.7, 3162.4], [-1064, 3151.4], [-1061.2, 3142.8], [-1055.9, 3135.5], [-1048.5, 3130.1], [-1043.6, 3128], [-1033, 3126.5], [-1027.7, 3127.1], [-995.6, 3137.5], [-979.2, 3141.1]], 4.3, [[0, .06], [12, .5], [190, 10.4], [232, 11.5], [300, 11.8]], 1],
  [[[-1057.5, 3171], [-1046, 3169], [-1033, 3162.6], [-1024.5, 3157.6], [-1015.1, 3151.8], [-991, 3143.2], [-984, 3142]], 3.6, [[0, 9.6], [48, 11.4], [80, 11.74]], 0]]; // vành khép quanh quảng trường nhỏ bờ quận 1
// đường cong trơn qua các điểm
function muot(P, buoc) { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[Math.max(0, i - 2)], b = P[i - 1], c = P[i], d = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(1, Math.round(l / buoc)), la = Math.hypot(b[0] - a[0], b[1] - a[1]) || l, ld = Math.hypot(d[0] - c[0], d[1] - c[1]) || l, m0 = [0, 1].map(k => (c[k] - a[k]) / (la + l) * l), m1 = [0, 1].map(k => (d[k] - b[k]) / (l + ld) * l); for (let j = 1; j <= n; j++) { const t = j / n, u = t * t, v = u * t; o.push([0, 1].map(k => (2 * v - 3 * u + 1) * b[k] + (v - 2 * u + t) * m0[k] + (3 * u - 2 * v) * c[k] + (v - u) * m1[k])); } } return o; }
let dbK = null; const dbKhung = () => dbK || (dbK = DBD.map(([p, r, h], i) => khung(null, { id: 'db' + i, tim: muot(p, 3), h, r })));
function* dbGan(K, gan = 1) {
  const g = tui(K), rails = [], cot = [], D = [], F = dbKhung(), trang = son(0xe9ebe9, [.2, .3, .2]), song = son(0xeef0ee, [.34, .42, .34]), nan = son(0xe3e6e2, [.12, .34, .14]), san = son(0xb9b6ae), tim = son(0xdcdeda, [.24, .12, .32]), be = son(0xcfcbc0), xam = son(0x9da3a5), N = gan ? 44 : 12;
  const tiet = (P, w, h) => P.map((p, i) => { const T = chuan(tru(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), R = chuan(tich(T, [0, 1, 0])), H = tich(R, T), a = w / 2, b = h / 2; return gan ? [[-a, -b * .3], [-a * .4, -b], [a * .4, -b], [a, -b * .3], [a, b * .3], [a * .4, b], [-a * .4, b], [-a, b * .3]].map(([x, y]) => cong(cong(p, R, x), H, y)) : [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, y]) => cong(cong(p, R, x), H, y)); });
  const be0 = (i, s) => { const r = DBD[i][1], L = F[0].len; return i === 0 && s > L - 26 ? r + 5 * Math.sin(kep((s - L + 26) / 24, 0, 1) * 3) : r; }, trong = (i, p) => F.some((f, j) => { if (j === i) return false; const [s, o] = f.chieu(p[0], p[2]); return s > .3 && s < f.len - .3 && Math.abs(o) < be0(j, s) - .2; }); // điểm p của nhánh i có nằm lọt trong mặt cầu nhánh khác
  // dây treo neo vào tai ngoài mép mặt cầu; mặt cầu tách hai nhánh ở hai đầu nên bên nào neo vào nhánh ngoài bên đó
  const treo = (s, sg, b) => { const x = DB.cx + s, i = x < -985 ? (sg > 0 ? 3 : 2) : x > -890 && sg < 0 ? 1 : 0, f = F[i], k = f.chieu(x, DB.cz + sg * 6)[0], o = sg * (DBD[i][1] + .16), a = f.P(k, o, -.02); if (trong(i, a)) return; D.push({ a, b, r: .035, m: 0xf0f2f0, e: [.1, .2, .12] }); hop(g, he(f, k), -.16, .16, o - .2, o + .1, a[1] - .3, a[1] + .06, xam); };
  // sống lá và hai gân mép
  const X = n => Array.from({ length: n + 1 }, (_, i) => Math.sin((i / n - .5) * Math.PI)); vo(g, tiet(X(N).map(u => dbT(u * 93, 0, dbSong(u * 93))), 1.5, 1.3), song, 3);
  for (const sg of [-1, 1]) { vo(g, tiet(X(N).map(u => dbT(u * DB.L, sg * dbRong(u * DB.L), dbMep(u * DB.L))), 1.05, 1.35), trang, 3); yield* nghi();
    // nan cong: từ sống toả xuống gân mép, lệch về phía cuống (quận 1)
    const n = gan ? 27 : 9; for (let i = 0; i < n; i++) { yield* nghi(); const s0 = tr(-86, 84, (i + .5) / n), lech = tr(4, 9.5, 1 - Math.abs(s0) / 95), s1 = kep(s0 + lech * (s0 > 0 ? 1 : .8), -94, 95), A = [s0, 0, dbSong(s0)], B = [s1, sg * dbRong(s1), dbMep(s1)], m = gan ? 6 : 1, P = []; if (B[2] < 11.4) continue; for (let j = 0; j <= m; j++) { const t = j / m, u = t * t * .55 + t * .45, v = gan ? Math.sin(t * Math.PI) * 1.7 : 0; P.push(dbT(tr(A[0], B[0], u), tr(A[1], B[1], t), tr(A[2], B[2], t ** 1.25) + v * .55)); } vo(g, tiet(P, .55, .4), nan, 0); if (gan && i & 1) { const q = F[0].at(F[0].chieu(DB.cx + s1, DB.cz)[0]), y = q.h; if (B[2] > y + 3) treo(s1, sg, dbT(s1, sg * (dbRong(s1) - .3), B[2] - .5)); } } }
  // thêm cặp dây xiên từ sống giữa toả ra hai mép mặt cầu, không có dây nào giữa lối đi
  if (gan) for (let s = -78; s <= 78; s += 6) if (dbSong(s) > 19) for (const sg of [-1, 1]) { yield* nghi(); treo(s, sg, dbT(s, sg * .4, dbSong(s) - .5)); }
  // đầu sống lá cắm vào xà ngang nối hai nhánh mặt cầu, phình ra ở nút
  for (const e of [-1, 1]) { yield* nghi(); const a = e * 93, dau = sg => { const i = e > 0 ? (sg > 0 ? 0 : 1) : sg > 0 ? 3 : 2, f = F[i]; let z = DB.cz + sg * 11, s = 0; for (let k = 0; k < 4; k++) { s = f.chieu(DB.cx + a, z)[0]; z = f.P(s, 0, 0)[2]; } const q = f.at(s), r = DBD[i][1], m = z - DB.cz; return [[m - sg * r * .55, q.h - .98, q.h - .12, .6], [m - sg * (r / Math.abs(q.ux) + .5), q.h - .98, q.h - .12, .6]]; }; // hai mặt cắt: trong lòng mặt cầu, ngoài mép mặt cầu
    vo(g, [...dau(-1), [-1.3, 10.6, 12.4, 1], [1.3, 10.6, 12.4, 1], ...dau(1).reverse()].map(([o, y0, y1, r]) => [[-r, y0], [r, y0], [r, y1], [-r, y1]].map(([x, y]) => dbT(a + x, o, y))), song, 3); }
  // thân vòm dưới mặt cầu: xà ngang treo mặt cầu, bệ trụ dưới nước, chống xiên chữ V về cầu dẫn
  for (const e of [-1, 1]) { yield* nghi(); const a = e * (DB.L - 2); for (const sg of [-1, 1]) { const o = sg * dbRong(a), S = [[-4.2, -3.6], [4.2, -3.6], [4.2, 3.6], [-4.2, 3.6]]; vo(g, [S.map(([x, y]) => dbT(a + x, o + y, -5)), S.map(([x, y]) => dbT(a + x, o + y, -.4)), S.map(([x, y]) => dbT(a + x * .7, o + y * .6, .9))], be, 2); const q = [F[e > 0 ? (sg > 0 ? 0 : 1) : (sg > 0 ? 3 : 2)]][0], x = DB.cx + a + e * 15, k = q.chieu(x, DB.cz + sg * 10)[0], p = q.P(k, 0, -.8); vo(g, tiet([dbT(a, o, 0), p], .95, 1.1), trang, 0); } if (gan) hop(g, dbT, a - 1.6, a + 1.6, -dbRong(a), dbRong(a), -3.5, -1, be, 3); }
  // mặt cầu: bản thép mỏng cánh vát, sàn đá xám, lan can cáp
  for (const [i, f] of F.entries()) { yield* nghi(); const r = DBD[i][1], n = gan ? 3.2 : i === 1 || i === 2 ? 16 : 24, m = i === 0 ? trang : tim; dai(g, f, 0, f.len, n, (s, q) => { const w = be0(i, s), d = Math.min(1, .12 + q.h * .12); return [[-w, 0], [w, 0], [w + .12, -.14], [w * .5, -.85 * d - .1], [-w * .5, -.85 * d - .1], [-w - .12, -.14]]; }, (k, j) => j === 0 ? san : m, 3);
    // lan can chạy tới đúng chỗ mép nhánh này gặp mép nhánh kia, chỗ hai mặt cầu nhập nhau thì để trống
    if (gan) for (const sg of [-1, 1]) { const o = q => sg * (be0(i, q.s) - .12), m = Math.ceil(f.len / 1.4); let a = null; for (let k = 0; k <= m + 1; k++) { if (!(k & 7)) yield* nghi(); const s = f.len * k / m, ho = k > m || trong(i, f.P(s, o(f.at(s)), 0)); if (!ho && a === null) a = s; if (ho && a !== null) { const b = Math.min(f.len, f.len * (k - .5) / m); yield* nghi(); if (b - a > 1) lanCan(g, f, a, b, o, 0, 1.15, xam, rails, 2.6, [.2, .42, .64]); a = null; } } }
    if (gan || i) { const b = i === 2 ? f.len - 45 : i === 1 ? 292 : i === 3 ? 46 : f.len - 8, a = i === 0 ? 158 : i === 1 ? 112 : i === 2 ? 22 : 10; for (let s = a; s <= b; s += i === 0 ? 24 : 15) { yield* nghi(); const T = he(f, s), h = T.q.h - .8; if (h < 1.6) continue; if (gan) { vo(g, [tron(T, 0, 0, .52, -4), tron(T, 0, 0, .42, h - 1.7), tron(T, 0, 0, .62, h - .7), tron(T, 0, 0, 1.25, h + .1)], be, 0, 1); const p = T(0, 0, 0); cot.push([p[0], p[2], .6, h]); } else hop(g, T, -.4, .4, -.4, .4, -3, h, be, 0); } } }
  if (gan) { const f = F[0], s = f.len - .1, w = be0(0, s) - .12, A = f.P(s, -w, 0), B = f.P(s, w, 0); for (const y of [.23, .48, .74, 1.12]) thanh(g, cong(A, [0, 1, 0], y), cong(B, [0, 1, 0], y), .05, .05, xam); for (let k = 0; k <= 4; k++) { const p = f.P(s, tr(-w, w, k / 4), 0); thanh(g, p, cong(p, [0, 1, 0], 1.12), .07, .07, xam); } rails.push([A[0], A[2], B[0], B[2], A[1] - 1, A[1] + 1.2]); } // chót lá nhìn ra công viên
  // rào công trường hai đầu dốc: tôn xanh trắng, chân đế, biển cấm vào
  if (gan) for (const [f, s, d] of [[F[1], F[1].len - 3, 1], [F[2], 3, -1]]) { yield* nghi(); const T = he(f, s), w = f.at(s).r + .9, x = son(0x2f6fae), t = son(0xdfe2e2); for (let o = -w; o < w - .1; o += .55) { const k = Math.round((o + w) / .55), e = Math.min(w, o + .55); vo(g, [[[-.03, o], [.03, o], [.03 + (k & 1 ? .04 : 0), (o + e) / 2], [.03, e], [-.03, e]].map(([a, b]) => T(a, b, .02)), [[-.03, o], [.03, o], [.03 + (k & 1 ? .04 : 0), (o + e) / 2], [.03, e], [-.03, e]].map(([a, b]) => T(a, b, 2.1))], k % 8 < 4 ? x : t, 2); } hop(g, T, d * .1 - .03, d * .1 + .03, -.75, .75, 1.1, 1.75, son(0xb3201c)); hop(g, T, d * .14 - .02, d * .14 + .02, -.55, .55, 1.34, 1.5, son(0xf0eee8)); const A = T(0, -w, 0), B = T(0, w, 0); rails.push([A[0], A[2], B[0], B[2], -1, 3]); }
  if (!gan) return xaCua('cau-di-bo', luoi(g)); return ganCua('cau-di-bo', { rails, cot }, yield* luoiDan(g), day(D, 1));
}

// ================= CẦU THỦ THIÊM =================
// Dầm hộp vút 45 + 80 + 120 + 80 + 45 m, hai trụ chính chữ V giữa sông (theo ảnh chụp từ mặt nước), ban công ngắm sông ở đầu trụ.
const TT = { id: 'cau-thu-thiem', re: /^Cầu Thủ Thiêm/, b: 21, r: 12.2, tim: [[119.9, 1682], [151.3, 1740], [290, 2000.1], [382.7, 2173.6], [415.6, 2235.1]], h: [[0, 10.4], [120, 11], [400, 11], [630, 11]] };
function* ttHinh(K, gan, rails, cot) {
  const F = khung(K.W, TT), g = tui(K), p1 = F.chieu(192, 1818)[0], p2 = p1 + 120, be = son(0xcac3b3), da = son(0xb3ac9c), sang = son(0xd6d0c2), V = [p1 - 13, p1 + 13, p2 - 13, p2 + 13], T0 = [p1 - 80, ...V, p2 + 80, p2 + 125], c = q => (q.l + q.r) / 2, r = q => (q.r - q.l) / 2;
  const day = s => { let d = 1e9; for (const t of V) d = Math.min(d, Math.abs(s - t)); if (s > V[0] && s < V[1] || s > V[2] && s < V[3]) return 4.6; const t = kep(d / 46, 0, 1); return tr(4.9, 2.3, 1 - (1 - t) ** 2); };
  const s0 = Math.max(2, p1 - 124), s1 = Math.min(F.len - 2, p2 + 125); dai(g, F, s0, s1, gan ? 6.5 : 22, (s, q) => { const m = c(q), w = r(q), d = day(s) + .9, e = w + 1.95; return [[m - e, -.35], [m - e + .25, -.95], [m - w * .66, -1.55], [m - w * .5, -d], [m + w * .5, -d], [m + w * .66, -1.55], [m + e - .25, -.95], [m + e, -.35]]; }, (i, j) => j === 7 ? null : j === 3 ? da : j === 0 || j === 6 ? sang : be, 3);
  for (const p of [p1, p2]) { yield* nghi(); const T = he(F, p), m = c(T.q), w = r(T.q) * .5; for (const sg of [-1, 1]) { const y1 = F.at(p + sg * 13).h - 4.6, R = (a, d, y, k) => [[a - d, m - w * k], [a + d, m - w * k], [a + d, m + w * k], [a - d, m + w * k]].map(([x, o]) => T(x, o, y)); vo(g, [R(sg * 3.6, 1.7, -1.4, .86), R(sg * 13, 1.35, y1, 1)], sang, 0); }
    const bx = w + 3.4, b = [[-8.6, -bx + 2.5], [-6.4, -bx], [6.4, -bx], [8.6, -bx + 2.5], [8.6, bx - 2.5], [6.4, bx], [-6.4, bx], [-8.6, bx - 2.5]]; vo(g, [b.map(([a, o]) => T(a, m + o, -6)), b.map(([a, o]) => T(a, m + o, -.5))], da, 2); if (cot) for (const o of [-w * .7, 0, w * .7]) for (const a of [-5, 5]) { const q = T(a, m + o, 0); cot.push([q[0], q[2], 3.4, 6]); }
    if (gan) for (const sg of [-1, 1]) { yield* nghi(); const e = r(T.q) + 1.72, H = T.q.h, B = [[-13, e - .2], [13, e - .2], [9.6, e + 2.7], [-9.6, e + 2.7]].map(([a, o]) => [a, m + sg * o]); vo(g, [B.map(([a, o]) => T(a, o, H - .7)), B.map(([a, o]) => T(a, o, H + .12))], sang, 3);
      const V4 = [[-12.7, e], [-9.5, e + 2.54], [9.5, e + 2.54], [12.7, e]], sat = son(0x8d9295); for (let i = 1; i < 4; i++) { const [a, o] = V4[i - 1], [b, u] = V4[i], n = Math.round(Math.hypot(b - a, u - o) / .4), P = (t, y) => T(tr(a, b, t), m + sg * tr(o, u, t), H + .12 + y); thanh(g, P(0, 1.13), P(1, 1.13), .09, .08, sat); thanh(g, P(0, .16), P(1, .16), .05, .05, sat); for (let k = i > 1 ? 1 : 0; k <= n; k++) k % 5 ? thanh(g, P(k / n, .16), P(k / n, 1.1), .03, .03, sat) : thanh(g, P(k / n, 0), P(k / n, 1.13), .1, .1, sat); } } }
  for (const s of [p1 - 80, p2 + 80, p1 - 122, p2 + 123]) { yield* nghi(); if (s < 4 || s > F.len - 4) continue; const T = he(F, s), m = c(T.q), w = r(T.q) * .5, y = T.q.h - day(s) - .9; hop(g, T, -1.5, 1.5, m - w, m + w, y - 1.3, y + .02, be, 1); for (const o of [-w * .62, w * .62]) { gan ? cotTron(g, T, 0, m + o, 1.15, -4, y - 1.2, be, cot) : hop(g, T, -1, 1, m + o - 1, m + o + 1, -4, y - 1.2, be, 0); } }
  if (!gan) dai(g, F, 0, F.len, 40, (s, q) => hopSec(q.l - 1.7, q.r + 1.7, -.8, -.25), (i, j) => j === 2 ? son(0x4a4a4a) : be);
  return g;
}

// Cột đèn cong, theo ảnh Wikimedia Commons 2008-2010 (cột còn trên ảnh 2022): thép trắng xanh cao 12 m đứng ngoài lan can hai mép, nửa trên ngả vào lòng cầu, hai đèn hình lá ở 6,7 m và 9,5 m;
// mấy cột đầu cầu có thêm nhánh cong ôm phía trong, đèn lá chĩa ra ngoài. Khoảng cách 30 m là ước lượng từ ảnh. Cột chung của lõi trên cầu này phải tắt (KHONG_DEN ở cuối file).
const sangMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { n: U.uNight, w: U.uWet, px: { value: 800 } },
  vertexShader: 'uniform float px;varying float a;void main(){vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;float d=-q.z;gl_PointSize=min(px*3.2/d,150.)+3.5;a=exp(-d*.0017);}',
  fragmentShader: 'uniform float n,w;varying float a;void main(){if(n<.01)discard;float r=length(gl_PointCoord-.5)*2.;float v=max(0.,1.-r);gl_FragColor=vec4(vec3(.74,.9,1.)*(v*v*.36+pow(v,5.)*1.5)*n*a*(.6+w*.4),1.);}' });
// trả [{ x, z, y chân cột, i: hướng vào lòng đường, phu: có nhánh cong }]
const TTD = new Map();
function ttCot(K) {
  const W = K.W; if (TTD.has(W)) return TTD.get(W); const F = khung(W, TT), p1 = F.chieu(192, 1818)[0], L = [], E = ((W && W.roads) || []).filter(e => e.elev !== 5 && e.p.some(p => p[0] > -330 && p[0] < 520 && p[1] > 1240 && p[1] < 2330));
  // mặt đường quanh điểm: gọi f(khoảng hở tới mép đường, cao độ đường)
  const quanh = (x, z, bo, f) => E.some(e => { if (e === bo) return false; for (let i = 1; i < e.p.length; i++) { const a = e.p[i - 1], b = e.p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = kep(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) - e.w / 2; if (d < 1 && f(d, e.h ? tr(e.h[i - 1], e.h[i], t) : 0)) return true; } return false; });
  const vuong = (x, z, h) => quanh(x, z, null, (d, y) => d < .45 && y > h - 2.6 && y < h + 13), them = (P, h, i, phu, o) => { for (const k of o) { if (k < 1 && h > 2.5) break; const [x, z] = P(k); // cầu cao quá 2,5 m luôn có lề đi bộ nên không lùi cột vào được
    if (!vuong(x, z, h)) { L.push({ x, z, y: h, i, phu }); return; } } };
  for (let k = -Math.floor((p1 - 8) / 30); p1 + k * 30 < F.len - 8; k++) { const q = F.at(p1 + k * 30), bc = k === 0 || k === 4; for (const g of [-1, 1]) { const m = g > 0 ? q.r : -q.l; them(o => [q.x - q.uz * g * (m + o), q.z + q.ux * g * (m + o)], q.h + (bc ? .12 : 0), [q.uz * g, -q.ux * g], q.h > .9 && q.h < 9 && k > 4, bc ? [4.5] : [1.98, .5]); } }
  // nhánh dẫn phía Bình Thạnh: mép phải; nhánh rộng thì cả hai mép; mép nào còn mặt cầu khác kề bên thì thôi
  if (F.that) for (const e of E) if (e.elev && e.elev < 4 && e.h && TT.re.test(e.name || '') && e.len > 40) for (let s = 12, j = 1; s < e.len - 8; s += 30) { while (j < e.p.length - 1 && e.cum[j] < s) j++; const a = e.p[j - 1], b = e.p[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = (s - e.cum[j - 1]) / l, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, x = tr(a[0], b[0], t), z = tr(a[1], b[1], t), h = tr(e.h[j - 1], e.h[j], t), [c, n] = F.chieu(x, z); if (c > -16 && Math.abs(n) < 30) continue;
    for (const g of e.w > 8.5 ? [1, -1] : [1]) { const P = o => [x - uz * g * (e.w / 2 + o), z + ux * g * (e.w / 2 + o)]; if ([1, 3, 5, 7].some(o => quanh(...P(o), e, (d, y) => d < 0 && Math.abs(y - h) < 1.6))) continue; them(P, h, [uz * g, -ux * g], 0, [1.98, .5]); } }
  if (F.that) TTD.set(W, L); return L;
}
function* ttDen(g, L) {
  const thep = son(0xc2cec6), be = son(0xc9c3b5), nap = son(0x2e4b41), sang = son(0xdde5e4, [3.5, 4.1, 4.5]);
  for (const c of L) { yield* nghi(); const P = (i, y, t = 0) => [c.x + c.i[0] * i - c.i[1] * t, c.y + y, c.z + c.i[1] * i + c.i[0] * t], nga = y => 1.8 * Math.max(0, y / 12 - .3) ** 1.7 / .545;
    vo(g, [[.2, -.95], [.28, -.5], [.28, .03]].map(([r, y]) => [[-r, -.24], [r, -.24], [r, .24], [-r, .24]].map(([i, t]) => P(i, y, t))), be, 3); // gối bê tông ở mép dầm
    ong(g, [0, 2.4, 4.4, 5.8, 7, 8.1, 9.2, 10.2, 11.1, 12].map(y => P(nga(y), y)), t => tr(.135, .042, t), 6, thep, 1);
    const la = (i0, y, d) => { const S = [[.4, .03, .03], [.62, .15, .1], [1.05, .15, .09], [1.5, .02, .02]].map(([k, w, h], j) => { const i = i0 + d * k, v = y + .1 - j * .035; return [P(i, v, -w), P(i, v + h, 0), P(i, v, w), P(i, v - .02, 0)]; }); vo(g, S, (a, b) => b === 0 || b === 1 || b < 0 ? nap : sang, 3); thanh(g, P(i0, y, 0), P(i0 + d * .46, y + .1, 0), .045, .045, thep); };
    la(nga(6.7), 6.7, 1); la(nga(9.5), 9.5, 1);
    if (c.phu) { ong(g, [[.06, .5], [.34, 1.4], [.64, 2.5], [.76, 3.5], [.63, 4.55], [.3, 5.35], [-.05, 5.8], [-.4, 6.05]].map(([i, y]) => P(i, y)), t => tr(.06, .035, t), 5, thep); la(-.02, 6, -1); } }
}
// quầng sáng nhìn từ xa: luôn nằm trong cảnh, ban ngày không vẽ gì
function ttQuang(L) {
  const A = []; for (const c of L) { const d = (i, y) => A.push(c.x + c.i[0] * i, c.y + y, c.z + c.i[1] * i); d(1.13, 6.62); d(2.05, 9.42); if (c.phu) d(-1, 5.95); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(A), 3)); const o = new THREE.Points(G, sangMat), v = new THREE.Vector2(); o.onBeforeRender = (r, s, cam) => { r.getDrawingBufferSize(v); sangMat.uniforms.px.value = v.y / (2 * Math.tan((cam.fov || 60) * Math.PI / 360)); }; return o;
}
const ttXa = K => { const o = new THREE.Group(); o.add(xaCua('cau-thu-thiem', luoi(lien(ttHinh(K, 0)))), ttQuang(ttCot(K))); return o; };
function* ttGan(K) { const L = ttCot(K); yield* nghi(); const cot = L.map(c => [c.x, c.z, .3, c.y + 12, c.y - .2]), g = yield* ttHinh(K, 1, null, cot); yield* ttDen(g, L); const den = L.map(c => [c.x + c.i[0] * 2.6, c.z + c.i[1] * 2.6, 24, [226, 242, 252], Math.max(0, c.y)]); return ganCua('cau-thu-thiem', { cot, den }, yield* luoiDan(g)); }

// ================= CẦU SÀI GÒN 1 và 2: trụ và dầm phần sông, bờ quận 2 =================
const SG = [{ id: 'cau-sai-gon-1', re: /^Cầu Sài Gòn$/, b: 14, r: 11.6, tim: [[1665.8, 303.2], [1448.8, 344.5], [1331.8, 366.8], [926.2, 444.5], [680, 492]], h: [[0, 11], [1000, 11]] }, { id: 'cau-sai-gon-2', re: /^Cầu Sài Gòn 2/, b: 13, r: 9.4, tim: [[1701.9, 324.2], [1482.3, 366.6], [1237.7, 413.6], [1026.4, 454], [721.8, 511]], h: [[0, 11], [1000, 11]] }];
function* sgHinh(K, gan, cot) {
  const g = tui(K), be = son(0xb9b2a2), da = son(0xa39c8c), toi = son(0x8a8478);
  for (const [i, k] of SG.entries()) { yield* nghi(); const F = khung(K.W, k), d = x => F.chieu(x, tr(324, 460, (1700 - x) / 690) - (i ? 0 : 14))[0], b = d(990), Q = duongQuanh(K.W, k.id, F); let a = Math.max(d(1690), F.that ? F.dau : 0); while (a < b && F.at(a).h < 3) a += 4; if (gan) damI(g, F, a, b, i ? 6 : 8, i ? 1.7 : 1.5, be, toi, 22);
    const X = i ? [1668, 1628, 1588, 1548, 1508, 1468, 1428, 1388, 1348, 1296, 1216, 1136, 1056, 1002] : [1640, 1607, 1574, 1541, 1508, 1475, 1442, 1409, 1376, 1343, 1296, 1216, 1136, 1056, 1002]; // trong sông hai cầu đặt trụ thẳng hàng
    for (const x of X) { yield* nghi(); const song = x < 1310, sx = song ? d(x) : neTru(Q, F, d(x), q => [-.3, 0, .3].map(u => [(q.l + q.r) / 2 + (q.r - q.l) / 2 * u, 1.1]), 15); if (sx === null || F.at(sx).h < 4.5) continue; const T = he(F, sx), h = T.q.h, m = (T.q.l + T.q.r) / 2, w = (T.q.r - T.q.l) / 2, y = h - (i ? 2.62 : 2.42), t = song ? 1.5 : 1.1;
      // chữ Y theo phương ngang: thân thu vào giữa, hai nhánh xoè ra đỡ xà mũ
      hop(g, T, -t * .8, t * .8, m - w + .7, m + w - .7, y - 1.1, y + .02, be, 3); const yb = Math.max(1.5, y - 5.4), R = (o0, o1, yy, k) => [[-t * k, o0], [t * k, o0], [t * k, o1], [-t * k, o1]].map(([a, o]) => T(a, m + o, yy)); vo(g, [R(-w * .3, w * .3, -4, .9), R(-w * .26, w * .26, yb, .8)], be, 0); for (const sg of [-1, 1]) vo(g, [R(Math.min(0, sg * w * .26), Math.max(0, sg * w * .26), yb - .02, .8), R(sg * w * .62 - 1, sg * w * .62 + 1, y - 1.08, .8)], be, 0);
      if (song) vo(g, [[-1, -5], [1, -1.05]].map(([, yy]) => [[-3.6, -w * .72], [3.6, -w * .72], [3.6, w * .72], [-3.6, w * .72]].map(([a, o]) => T(a, m + o, yy))), da, 2); if (cot) for (const u of [-.21, -.07, .07, .21]) { const p = T(0, m + w * u, 0); cot.push([p[0], p[2], t + .1, yb]); } }
    if (!gan) dai(g, F, a, b, 90, (s, q) => hopSec(q.l - .3, q.r + .3, -2.3, -.25), (i, j) => j === 2 ? son(0x4a4a4a) : be); }
  return g;
}

// lá hoặc cành nhọn hai mặt từ a tới b, rộng w ở gốc
const la3 = (g, a, b, w, m) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), k = l > 1e-4 ? w / l : 0, x = k ? -dz * k : w, z = dx * k, o = g.p.length / 3, C = m.color, E = m.aE; g.p.push(a[0] + x, a[1], a[2] + z, a[0] - x, a[1], a[2] - z, b[0], b[1], b[2]); g.n.push(0, .8, 0, 0, .8, 0, 0, 1, 0); g.x.color.push(C[0], C[1], C[2], C[0], C[1], C[2], C[0], C[1], C[2]); g.x.aE.push(E[0], E[1], E[2], E[0], E[1], E[2], E[0], E[1], E[2]); g.i.push(o, o + 1, o + 2, o, o + 2, o + 1); };
// ================= CẦU RẠCH CHIẾC (Võ Nguyên Giáp) =================
// Ba cầu kề nhau rộng 48 m, dầm chữ I trên trụ cột tròn có xà mũ; hoa giấy trồng trong bồn dọc hai mép ngoài (đặc điểm nhận ra khi đi qua).
const RC = { id: 'cau-rach-chiec', re: /^Cầu Rạch Chiếc/, b: 30, r: 22.6, tim: [[4482.3, -1483.4], [4402.8, -1050.4], [4379, -925], [4359.6, -843]], h: [[0, 0], [30, .7], [150, 6.4], [220, 7.8], [330, 7.8], [410, 6.2], [610, .6], [652, 0]] };
// một bụi mẫu bán kính 1: khối gồ ghề loang màu, ngoài phủ chùm hoa và lá rời nghiêng ngả; nhân bản bằng InstancedMesh
let BUI = null;
function buiMau(K) {
  if (BUI) return BUI; const g = tui(K), RO = [0, 0, .001], H = [0xc03a78, 0xcb5890, 0xa83272, 0x8c2a60].map(h => son(h, RO)), X = [0x4d6b2e, 0x3a5424].map(h => son(h, RO));
  const vong = (r, y, i) => Array.from({ length: 7 }, (_, j) => { const q = r * (.78 + .44 * ngau(j, i)), t = j * .8976 + i * .4; return [Math.cos(t) * q, y + (i ? .16 * (ngau(j + 4, i) - .5) : 0), Math.sin(t) * q]; });
  vo(g, [vong(.55, 0, 0), vong(.86, .36, 1), vong(.74, .78, 2), vong(.3, 1.08, 3)], son(0xb5306f), 2, 1);
  for (let j = 0; j < 72; j++) { const v = (j + .5) / 72, t = j * 2.39996, y = .06 + 1.1 * v, r = v < .35 ? tr(.66, .95, v / .35) : tr(.95, .24, Math.pow((v - .35) / .65, 1.7)), u = ngau(j, 5), w = ngau(j + 9, 2), c = Math.cos(t), z = Math.sin(t), N = chuan([c * (1 - v * .7) + (u - .5) * .9, v * 1.1 - .1 + (w - .5) * .7, z * (1 - v * .7) + (ngau(j, 8) - .5) * .9]);
    const p = [c * r, y, z * r], A = chuan(tich(N, Math.abs(N[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), B = tich(N, A), l = .085 + .085 * u, m = j % 7 < 2 ? X[j & 1] : H[v < .3 ? 3 : j % 3], q = [0, 1, 2].map(k => { const h = k * 2.094 + w * 6.28, d = l * (k ? 1 : 1.5); return g.v(p[0] + (A[0] * Math.cos(h) + B[0] * Math.sin(h)) * d, p[1] + (A[1] * Math.cos(h) + B[1] * Math.sin(h)) * d, p[2] + (A[2] * Math.cos(h) + B[2] * Math.sin(h)) * d, c * .6, .75, z * .6, m); }); g.i.push(q[0], q[1], q[2]); }
  return BUI = g.geo();
}
function* rcHinh(K, gan, cot, bui) {
  const F = khung(K.W, RC), g = tui(K), be = son(0xbdb6a6), da = son(0xa8a192), toi = son(0x8d877a), sA = 40, sB = F.len - 36;
  if (gan) damI(g, F, sA, sB, 15, 1.45, be, toi, 24); else dai(g, F, 20, F.len - 20, 60, (s, q) => hopSec(q.l - .2, q.r + .2, -1.9, -.25), (i, j) => j === 2 ? son(0x4a4a4a) : be);
  const m0 = F.chieu(4424, -1180)[0], S = [m0 - 24.5, m0 + 24.5]; for (let s = m0 - 24.5 - 33; s > sA; s -= 33) S.push(s); for (let s = m0 + 24.5 + 33; s < sB; s += 33) S.push(s); // nhịp giữa rạch 49 m, còn lại 33 m
  for (const s of S) { yield* nghi(); const T = he(F, s), h = T.q.h, { l, r } = T.q, y = h - 2.36; if (h < 3) continue; const W3 = (r - l) / 3, nuoc = Math.abs(s - m0) < 60; for (let k = 0; k < 3; k++) { const a = l + W3 * k + .25, b = a + W3 - .5; if (gan) xaMu(g, T, a, b, y, 1.3, 1.7, be); for (const u of gan ? [.2, .5, .8] : [.5]) gan ? cotTron(g, T, 0, tr(a, b, u), .68, -4, y - 1.2, da, cot) : hop(g, T, -.7, .7, a + 1.5, b - 1.5, -4, y, da, 0); } if (nuoc && gan) hop(g, T, -2.4, 2.4, l + 1, r - 1, -5, -1.2, da, 2); }
  if (gan) { for (const sg of [-1, 1]) { yield* nghi(); const o = q => sg > 0 ? q.r + .46 : q.l - .46; dai(g, F, 60, F.len - 60, 12, (s, q) => hopSec(o(q) - .2, o(q) + .22, .02, .42), be, 3);
      for (let s = 61; s < F.len - 61; s += 1.55) { const T = he(F, s), h = T.q.h, v = Math.abs(Math.sin(s * 12.9898 + sg * 4.1) * 43758.5) % 1, w = Math.abs(Math.sin(s * 78.233 + sg) * 12543.1) % 1; if (v < .16) continue; const R = .5 + v * .36; bui.push([T(0, o(T.q) + sg * .06, h + .34), T.q, R, w]); } } }
  return g;
}
function rcBui(K, L) {
  const I = new THREE.InstancedMesh(buiMau(K).clone(), cauMat, L.length), M = new THREE.Matrix4(), X = new THREE.Matrix4(), c = new THREE.Color();
  L.forEach(([p, q, R, w], i) => { X.makeRotationY(Math.atan2(-q.uz, q.ux)); M.makeScale(R * 1.2, R * (.8 + .35 * w), R * .72); X.multiply(M).multiply(M.makeRotationY(w * 6.28)); X.setPosition(p[0], p[1], p[2]); I.setMatrixAt(i, X); I.setColorAt(i, c.setRGB(.82 + .36 * w, .85 + .3 * ngau(i, 3), .75 + .5 * ngau(i, 8))); });
  I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); I.computeBoundingBox(); return I;
}

// ================= HẦM SÔNG SÀI GÒN (Thủ Thiêm): miệng hầm, dốc hở, nhà quản lý, tháp thông gió =================
// Hệ riêng của miệng hầm: a hướng từ miệng ra ngoài dọc đường, o ngang. Độ sâu và vị trí ống lấy từ W.roads (elev 4 dốc hở, 5 ống kín) nếu có.
export const HAM = {
  q2: { id: 'ham-thu-thiem', goc: [-392, 3541], ra: [.9851, -.1722], dai: 236, ong: [[-10.75, 2.9], [-5.74, 5.8], [4.47, 7.24], [11.3, 3.91]], sau: [[0, -7.2], [40, -6.5], [120, -3.6], [200, -.9], [236, 0]], bo: [4.4, 4.6] },
  q1: { id: 'ham-quan-1', goc: [-1466, 3771.8], ra: [-.8583, .5132], dai: 48, ong: [[12, 2.9], [6.4, 5.8], [-4.6, 7.24], [-12, 3.91]], sau: [[0, -7.2], [60, -6.2], [180, -1.8], [240, 0]], bo: [2.2, 2.2] } };
export const TRU_HAM = 1.1, vomHam = t => 4.2 + 1.45 * Math.max(0, 1 - Math.abs(t * 2 - 1) ** 2.2); // trụ giữa hai chiều; cao độ vòm miệng hầm trên mặt đường, t = 0..1 ngang vòm (ảnh 2019, 2024: hai vòm nông, chân vòm cao gần bốn phần năm đỉnh). ham.js dùng chung
const CAU19 = /Trần Bạch Đằng|số 19/;
const heHam = (goc, ra) => (a, o, y) => [goc[0] + ra[0] * a - ra[1] * o, y, goc[1] + ra[1] * a + ra[0] * o];
const vaoHam = (H, x, z) => { const dx = x - H.goc[0], dz = z - H.goc[1]; return [dx * H.ra[0] + dz * H.ra[1], -dx * H.ra[1] + dz * H.ra[0]]; };
// trả { sau(a): độ sâu, mep(a): [mép ngoài trái, mép trong trái, mép trong phải, mép ngoài phải], coc: vị trí cọc tách làn xe máy, dai: dài dốc hở thật, ong, h0, cau }
function docHam(W, H) {
  const M = [], N = Math.ceil(H.dai / 4) + 5, X = Array.from({ length: N }, () => []); let cau = null;
  for (const e of (W && W.roads) || []) { if (!e.elev || !e.h) continue; const n = e.p.length;
    if (e.elev === 5) { for (const i of [0, n - 1]) { const [a, o] = vaoHam(H, e.p[i][0], e.p[i][1]); if (Math.abs(a) < 4 && Math.abs(o) < 20) M.push([o, e.w, e.h[i]]); } continue; }
    if (e.elev !== 4) { if (CAU19.test(e.name || '')) for (let i = 0; i < n; i++) { const [a, o] = vaoHam(H, e.p[i][0], e.p[i][1]); if (Math.abs(o) < 40 && a > 50 && a < 125) cau = Math.max(cau ?? -9, e.h[i]); } continue; }
    let q = null; for (let i = 0; i < n; i++) { const [a, o] = vaoHam(H, e.p[i][0], e.p[i][1]), v = [a, o, e.h[i]]; if (q && Math.abs(o) < 30 && Math.abs(q[1]) < 30) { const [A, B] = q[0] < a ? [q, v] : [v, q], c = Math.hypot(B[0] - A[0], B[1] - A[1]) / (B[0] - A[0] || 1); if (c < 1.6) for (let k = Math.max(1, Math.ceil(A[0] / 4)); k < N && k * 4 <= B[0]; k++) { const t = (k * 4 - A[0]) / (B[0] - A[0] || 1), u = tr(A[1], B[1], t); X[k].push([u - e.w / 2 * c, u + e.w / 2 * c, tr(A[2], B[2], t)]); } } q = v; } }
  const h0 = M.length ? M.reduce((s, m) => s + m[2], 0) / M.length : H.sau[0][1], ong = M.length > 1 ? M.map(m => [m[0], m[1]]) : H.ong, co = X.filter(L => L.length > 1).length > 4, k0 = h0 / H.sau[0][1];
  const tu = L => { const T = L.filter(q => q[0] + q[1] < 0).sort((p, q) => p[0] - q[0]), P = L.filter(q => q[0] + q[1] >= 0).sort((p, q) => p[0] - q[0]); return T.length && P.length ? [T[0][0], Math.max(...T.map(q => q[1])), P[0][0], Math.max(...P.map(q => q[1])), T.length > 1 ? [T[0][1], T[1][0]] : null, P.length > 1 ? [P[0][1], P[1][0]] : null] : null; };
  const goc = tu(ong.map(([o, w]) => [o - w / 2, o + w / 2])), S = [[0, h0]], E = [goc]; let dai = H.dai; if (co) for (let k = 1; k < N; k++) { const L = X[k]; E.push(tu(L) || E[k - 1]); if (L.length && k * 4 < H.dai + 12) S.push([k * 4, L.reduce((s, q) => s + q[2], 0) / L.length]); }
  if (co) for (const [a, h] of S) if (h > -.22 && a > 20) { dai = Math.min(dai, a); break; }
  // mép thành dốc: lấy mép ngoài cùng trong khoảng ±8 m để thành thẳng, không lấn làn khi các làn đan nhau
  const E2 = E.map((e, k) => { const L = [-2, -1, 0, 1, 2].map(d => E[k + d]).filter(Boolean); return [Math.min(...L.map(q => q[0])), Math.max(...L.map(q => q[1])), Math.min(...L.map(q => q[2])), Math.max(...L.map(q => q[3]))]; }), lay = a => { const t = kep(a / 4, 0, E2.length - 1), i = Math.min(E2.length - 1, Math.floor(t)), j = Math.min(E2.length - 1, i + 1); return [i, j, t - i]; };
  return { ho: co, cau, h0, ong, dai, sau: co ? a => bang(S, a) : a => bang(H.sau, a) * k0, mep: a => { const [i, j, t] = lay(a); return E2[i].map((v, k) => tr(v, E2[j][k], t)); }, coc: (a, k) => { const [i] = lay(a), e = E[i][k + 4]; return e && e[1] - e[0] > .22 ? (e[0] + e[1]) / 2 : null; } };
}
// tấm bốn đỉnh quay mặt về phía N
const tamH = (g, a, b, c, d, m, N) => { const n = chuan(tich(tru(c, a), tru(d, b))); if (cham(n, N) < 0) tam(g, d, c, b, a, -n[0], -n[1], -n[2], m); else tam(g, a, b, c, d, n[0], n[1], n[2], m); };
const ngau = (a, b = 0) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
const XANHLA = [0x3e5423, 0x405724, 0x3c5122, 0x425925].map(h => son(h)), la = (i, j) => XANHLA[Math.floor(ngau(i, j) * 4)];

function mieng(K, H, D, g, gan, rails) {
  const T = heHam(H.goc, H.ra), NG = tru(T(1, 0, 0), T(0, 0, 0)), OX = tru(T(0, 1, 0), T(0, 0, 0)), h0 = D.h0, be = son(0xd9d3c3), dam = son(0xc2bba9), toi = son(0x9a958a, [.5, .4, .24]), G = [D.ong.filter(q => q[0] < 0), D.ong.filter(q => q[0] >= 0)].map(L => [Math.min(...L.map(q => q[0] - q[1] / 2)) - .32, Math.max(...L.map(q => q[0] + q[1] / 2)) + .32, L]), O_ = Math.max(0, (G[1][0] - G[0][1] - TRU_HAM) / 2), O0 = G[0][0] - H.bo[0] - .5, O1 = G[1][1] + H.bo[1] + .5, tr1 = .62, A = .8, B = -.62;
  G[0][1] += O_; G[1][0] -= O_; // hai vòm mở rộng vào giữa, chung một trụ mỏng
  // mặt tiền bê tông có hai vòm rộng, dẹt
  const cung = (lo, hi, t) => h0 + vomHam(t), V = (o0, o1, y0, y1, a, m) => tamH(g, T(a, o0, y0), T(a, o1, y0), T(a, o1, y1), T(a, o0, y1), m, NG);
  V(O0, G[0][0], h0 - .3, tr1, A, be); V(G[0][1], G[1][0], h0 - .3, tr1, A, be); V(G[1][1], O1, h0 - .3, tr1, A, be); tamH(g, T(B, O0, tr1), T(B, O1, tr1), T(B, O1, -.2), T(B, O0, -.2), be, [-NG[0], 0, -NG[2]]);
  tamH(g, T(-1, O0 + .6, h0 - .045), T(-1, O1 - .6, h0 - .045), T(1.4, O1 - .6, h0 - .045), T(1.4, O0 + .6, h0 - .045), toi, [0, 1, 0]); // sàn lót ngay dưới mặt đường ở miệng: kín khoảng giữa trụ và bồn cây
  for (const [lo, hi, L] of G) { const n = 18, P = Array.from({ length: n + 1 }, (_, i) => [tr(lo, hi, i / n), cung(lo, hi, i / n)]); for (let i = 0; i < n; i++) { const [a, y] = P[i], [b, z] = P[i + 1]; tamH(g, T(A, a, y), T(A, b, z), T(A, b, tr1), T(A, a, tr1), be, NG); tamH(g, T(A, a, y), T(A, b, z), T(B, b, z), T(B, a, y), son(0xc2bba9, [.42, .33, .2]), [0, -1, 0]); // gờ nổi quanh vòm
        const u = q => { const t = (q - lo) / (hi - lo); return cung(lo, hi, t) + .42; }; tamH(g, T(A + .1, a, y), T(A + .1, b, z), T(A + .1, b, Math.min(tr1 - .1, u(b))), T(A + .1, a, Math.min(tr1 - .1, u(a))), dam, NG); tamH(g, T(A + .1, a, y), T(A + .1, b, z), T(A, b, z), T(A, a, y), dam, [0, -1, 0]); tamH(g, T(A + .1, a, Math.min(tr1 - .1, u(a))), T(A + .1, b, Math.min(tr1 - .1, u(b))), T(A, b, Math.min(tr1 - .1, u(b))), T(A, a, Math.min(tr1 - .1, u(a))), be, [0, 1, 0]); }
    for (const [o, d] of [[lo, 1], [hi, -1]]) tamH(g, T(A + .1, o, h0 - .3), T(B, o, h0 - .3), T(B, o, h0 + vomHam(0)), T(A + .1, o, h0 + vomHam(0)), dam, OX.map(v => v * d));
    // vách hai bên làn; giữa làn ô tô và làn xe máy để trống (một lòng hầm chung, ảnh 2019 và 2024)
    const S = L.map(q => [q[0] - q[1] / 2, q[0] + q[1] / 2]).sort((a, b) => a[0] - b[0]); let c = lo; for (const [a, b] of [...S, [hi, hi]]) { if (a - c > .05 && (c === lo || a === hi)) V(c, a, h0 - .2, h0 + 5.7, B + .06, toi); c = b; } V(lo, hi, Math.min(-.75, h0 + 5.5) - .02, kep(h0 + 5.75, -.05, tr1), B + .05, toi); } // tấm bịt sau vòm phủ tới đỉnh vòm
  hop(g, T, B - .15, A + .22, O0, O1, tr1, tr1 + .24, dam, 3); const n = gan ? Math.round((O1 - O0) / .62) : 0; for (let i = 0; i <= n; i++) { const o = tr(O0 + .15, O1 - .15, i / n), to = i % 6 === 0; hop(g, T, .1 - (to ? .17 : .07), .1 + (to ? .17 : .07), o - (to ? .17 : .07), o + (to ? .17 : .07), tr1 + .24, tr1 + (to ? 1.16 : .92), be, to ? 2 : 0); } hop(g, T, -.06, .26, O0, O1, tr1 + .9, tr1 + 1.04, be, 3);
  { const a = T(0, O0, 0), b = T(0, O1, 0); rails && rails.push([a[0], a[2], b[0], b[2], -.8, 2]); }
  return { T, O0, O1, G, NG };
}
// hai bờ dốc hở: gờ bê tông sát đường, mái trồng cây leo, tường đỉnh; dải bụi giữa hai chiều
function* docHo(H, D, g, M, rails, den) {
  const { T } = M, DAI = D.dai, be = son(0xcbc5b6), dam = son(0xb2ab9b), xam = son(0x8b98a0), vang = son(0xd9a514), den1 = son(0x1d1d1c), xanh = son(0x20467c), hong = son(0x8e2348), N = Math.round(DAI / 4), q2 = H.id === 'ham-thu-thiem', rongB = (sd, a) => sd > 0 && q2 ? tr(H.bo[1], 1.15, kep((a - 90) / 30, 0, 1)) : H.bo[sd > 0 ? 1 : 0], ngoai = (sd, a) => D.mep(a)[sd < 0 ? 0 : 3] + sd * .34, NGANG = tru(T(0, 1, 0), T(0, 0, 0)), DOC = tru(T(1, 0, 0), T(0, 0, 0)), ve = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
  for (const sd of [-1, 1]) { const R = []; for (let i = 0; i <= N; i++) { const a = .8 + (DAI - .8) * i / N, e = ngoai(sd, a), h = D.sau(a), t = Math.min(h + 1.05, .7), w = rongB(sd, a), J = k => (ngau(i, k + sd * 9) - .5), L = []; L.push([e, h - .3], [e, t], [e + sd * .34, t], [e + sd * .36, Math.min(t - .15, h + .8)]); for (let k = 1; k < 5; k++) { const u = k / 5, yy = tr(Math.min(t - .15, h + .8), .02, u) + Math.sin(u * 3.14) * .5 + J(k) * .55; L.push([e + sd * (.36 + (w - .4) * u + J(k + 5) * .3), Math.min(yy, .75)]); } if (q2 && a > 8 && a < 18.5) for (let k = 6; k < 8; k++) L[k][1] = Math.min(L[k][1], Math.abs(L[k][0] - e) < 3.2 ? h + 1 : -1.2); /* chừa chỗ cầu thang thoát hiểm */ L.push([e + sd * w, .1]); R.push([a, L]); }
    for (let i = 1; i <= N; i++) { yield* nghi(); const [a, P] = R[i - 1], [b, Q] = R[i]; for (let k = 1; k < P.length; k++) { const m = k < 3 ? (k === 1 ? be : dam) : k === 3 ? dam : la(i, k + sd * 3); tamH(g, T(a, ...P[k - 1]), T(b, ...Q[k - 1]), T(b, ...Q[k]), T(a, ...P[k]), m, k === 1 ? ve(NGANG, -sd) : [0, 1, 0]); }
      const p = T(a, P[0][0], 0), q = T(b, Q[0][0], 0), h = D.sau((a + b) / 2); rails.push([p[0], p[2], q[0], q[2], h - 1.5, h + 1.6]);
      // lá và cành hoa nhô ra ở hàng gần đường, che bớt mặt mái phẳng
      for (let j = 0; j < 26; j++) { const u = (j + ngau(i, j)) / 26, k = j % 3 ? 3 : 4, v = j % 3 ? ngau(i + 7, j + sd) * .7 : ngau(i + 7, j + sd), s = tr(a, b, u), lay = (A, B) => tr(tr(A[k][0], B[k][0], u), tr(A[k + 1][0], B[k + 1][0], u), v), cao = (A, B) => tr(tr(A[k][1], B[k][1], u), tr(A[k + 1][1], B[k + 1][1], u), v), o = lay(P, Q), y = cao(P, Q), l = .16 + .2 * ngau(j + 2, i), c = ngau(i + 3, j); la3(g, T(s, o, y - .03), T(s + (ngau(i, j + 5) - .5) * l * 1.8, o - sd * l * (.5 + .5 * c), y + l * (.75 - .8 * c)), .05 + .05 * v, ngau(j, i) < .12 ? hong : la(i + j, k)); } }
    // bịt đầu dốc còn sâu: tường ngang từ mặt đường lên gờ, nối vào tường do bộ dựng đường làm tiếp
    if (D.sau(DAI) >= -.6) { const e = ngoai(sd, DAI), w = rongB(sd, DAI) + .33, h = D.sau(DAI); hop(g, T, DAI - .1, DAI + .22, Math.min(e - sd * .02, e + sd * w), Math.max(e - sd * .02, e + sd * w), h - .4, .74, be, 2); }
    else { const e = ngoai(sd, DAI), w = rongB(sd, DAI), h = D.sau(DAI), A = [Math.min(e - sd * .3, e + sd * (w + .34)), Math.max(e - sd * .3, e + sd * (w + .34))]; hop(g, T, DAI - .12, DAI + .3, A[0], A[1], h - .5, .52, be, 2); const p = T(DAI, A[0], 0), q = T(DAI, A[1], 0); rails.push([p[0], p[2], q[0], q[2], h - 1.5, 1.3]); }
    // tường đỉnh dốc và lan can thép
    const dinh = a => ngoai(sd, a) + sd * (rongB(sd, a) + .16), n = Math.round(DAI / 8), A1 = D.sau(DAI) < -.6 ? DAI : DAI - 6; for (let i = 1; i <= n; i++) { yield* nghi(); const a = .8 + (A1 - .8) * (i - 1) / n, b = .8 + (A1 - .8) * i / n, u = dinh(a), v = dinh(b); vo(g, [[a, u], [b, v]].map(([s, o]) => [[-.17, -.6], [.17, -.6], [.17, .52], [-.17, .52]].map(([d, y]) => T(s, o + d, y))), be, 3); for (const y of [.8, 1.12]) thanh(g, T(a, u, y), T(b, v, y), .05, .05, xam); for (const t of [0, .33, .67]) { const s = tr(a, b, t), o = tr(u, v, t); hop(g, T, s - .03, s + .03, o - .03, o + .03, .5, 1.13, xam, 0); } const p = T(a, u, 0), q = T(b, v, 0); rails.push([p[0], p[2], q[0], q[2], -.7, 1.3]); }
    if (den) for (let a = 6; a < DAI + 4; a += 24) { const l = T(a, sd * 7.5, 0); den.push([l[0], l[2], 27, [182, 134, 78], D.sau(a)]); } // rọi xuống lòng đường, cả đoạn dưới cầu Trần Bạch Đằng: ban đêm cả dốc sáng vàng (ảnh 2011, 2019)
    // cột đèn xanh dương cần cong
    for (let a = 14; a < DAI - 6; a += 32) { yield* nghi(); if (q2 && a > 48 && a < 130) continue; const o = dinh(a) + sd * .5, c = []; for (let i = 0; i <= 8; i++) { const t = i / 8; c.push(T(a, o - sd * 2.7 * Math.max(0, t - .55) ** 1.4 * 3.1, t < .55 ? t / .55 * 7 : 7 + 1.9 * Math.sin((t - .55) / .45 * 1.57))); } ong(g, c, t => tr(.11, .05, t), 6, xanh); const q = c[8]; thanh(g, q, cong(q, ve(NGANG, -sd), .75), .26, .1, son(0xb9bec0, [.9, .8, .62]), 3); if (den) { const l = T(a, o - sd * 4, 0); den.push([l[0], l[2], 15, [255, 214, 158], D.sau(a)]); } } }
  // giữa hai chiều: hộc bê tông trồng bụi, rộng theo khoảng hở thật giữa hai chiều
  const giua = a => { const m = D.mep(a); return [m[1] + .2, m[2] - .2]; }, S = s => { const h = D.sau(s), j = Math.round(s * 1.3), [m0, m1] = giua(s), c = (m0 + m1) / 2, w = Math.max(.35, (m1 - m0) / 2); return [[-w, -.3], [-w, .62], [-w + .25, .64], [-w * .5, 1.35 + ngau(j) * .35], [w * .35, 1.45 + ngau(j, 2) * .4], [w - .25, .64], [w, .62], [w, -.3]].map(([o, y]) => T(s, c + o, h + y)); };
  for (let i = 1, n = Math.round(DAI / 5); i <= n; i++) { yield* nghi(); const a = 1 + (DAI - 1) * (i - 1) / n, b = 1 + (DAI - 1) * i / n, P = S(a), Q = S(b); for (let k = 1; k < 8; k++) tamH(g, P[k - 1], Q[k - 1], Q[k], P[k], k > 2 && k < 6 ? la(i, k) : be, k === 1 ? ve(NGANG, -1) : k === 7 ? NGANG : [0, 1, 0]); for (const k of [0, 7]) { const p = P[k], q = Q[k], h = D.sau((a + b) / 2); rails.push([p[0], p[2], q[0], q[2], h - 1.5, h + 1.6]); }
    for (let j = 0; j < 22; j++) { const u = (j + ngau(i, j)) / 22, sd = j & 1 ? 1 : -1, k = sd < 0 ? 3 : 4, p = [0, 1, 2].map(d => tr(P[k][d], Q[k][d], u)), l = .16 + .2 * ngau(j, i), d = (ngau(i, j + 4) - .5) * l * 1.6, c = ngau(i + 5, j); la3(g, cong(p, [0, 1, 0], -.03), cong(cong(cong(p, NGANG, sd * l * .8), DOC, d), [0, 1, 0], l * (.7 - .8 * c)), .05 + .05 * c, ngau(j, i + 1) < .1 ? hong : la(i + j, k)); } }
  for (const [s, d] of [[1, -1], [DAI, 1]]) { const P = S(s), c = P[0].map((v, k) => (v + P[7][k]) / 2); for (let k = 1; k < 8; k++) tg3(g, P[k - 1], P[k], c, be, ve(DOC, d)); }
  // tách làn xe máy với làn ô tô, chỉ ở chỗ hai làn còn chạy rời nhau: gờ cam cắm cọc nhựa nối từ trong hầm ra khoảng 20 m, rồi tới cọc sẫm căng hai dây (ảnh Green SM 12/2024)
  const CAM = 21, cam = son(0xfd8038), bac = son(0xdedcd4), go = son(0xcb7334), GO = [[-.15, -.04], [.15, -.04], [.13, .1], [.07, .16], [-.07, .16], [-.13, .1]];
  for (const k of [0, 1]) { let P = null; const chan = (a, o) => { const Q = T(a, o, D.sau(a)); if (P) rails.push([P[0], P[2], Q[0], Q[2], Q[1] - 1, Q[1] + .7]); P = Q; return Q; };
    for (let a = 0; a < CAM; a += 1.5) { yield* nghi(); const o = D.coc(a, k); if (o === null) { P = null; continue; } const h = D.sau(a); chan(a, o); if (!a) continue; vo(g, [a - .71, a + .71].map(s => { const c = D.coc(s, k) ?? o, y = D.sau(s); return GO.map(([u, v]) => T(s, c + u, y + v)); }), go, 3); for (const d of [-.36, .36]) [[.16, .52, cam], [.52, .6, bac], [.6, .68, cam], [.68, .76, bac], [.76, .86, cam]].forEach(([u, v, m], j) => hop(g, T, a + d - .042, a + d + .042, o - .042, o + .042, h + u, h + v, m, j === 4 ? 2 : 0)); }
    let S = null; for (let a = CAM + 1; a < DAI - 4; a += 3) { yield* nghi(); const o = D.coc(a, k); if (o === null) { P = S = null; continue; } const h = D.sau(a); [[0, .5, den1], [.5, .58, vang], [.58, .84, den1], [.84, .92, vang]].forEach(([u, v, m], j) => hop(g, T, a - .05, a + .05, o - .05, o + .05, h + u, h + v, m, j === 3 ? 2 : 0)); const Q = chan(a, o); if (S) for (const y of [.42, .8]) thanh(g, cong(S, [0, y, 0]), cong(Q, [0, y, 0]), .03, .03, den1); S = Q; } }
}
// cầu thang thoát hiểm hai bên miệng hầm bờ quận 2 (OSM 1535547392, 1535547397: a 11..16,6, cách tim 13 và 16 m): từ cửa sắt ở lối đi bộ xuống chiếu nghỉ có cửa thoát hiểm vào ống hầm
function* thoatHiem(H, D, g, T) {
  const be = son(0xcbc5b6), bac = son(0xb3ada0), thep = son(0x8b98a0), cua = son(0x56646b), xanh = son(0x1c7848, [.12, .8, .42]), chu = son(0xf2f4f0, [.9, .95, .9]), B = D.sau(13) - .2, y0 = -3.5, y1 = .1, n = 20;
  for (const sd of [-1, 1]) { yield* nghi(); const e = Math.max(...[9, 11, 13, 15, 17].map(a => Math.abs(D.mep(a)[sd < 0 ? 0 : 3]))) + .34, w = H.bo[sd > 0 ? 1 : 0] + .16, O = d => sd * (e + d), V = (S, d0, d1, m, nap = 3) => vo(g, [d0, d1].map(d => S.map(([a, y]) => T(a, O(d), y))), m, nap), hcn = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const S = [[9.2, B], [16.2, B], [16.2, y1]]; for (let i = n; i > 0; i--) { const y = tr(y0, y1, i / n), a = tr(10.5, 16.2, (i - 1) / n); S.push([a, y], [a, y - (y1 - y0) / n]); } S.push([9.2, y0]); V(S, 2.3, 3.7, bac, 0);
    V(hcn(16.2, 17.8, -.4, y1), 2.3, w, bac); V([[9.2, B], [17.8, B], [17.8, 1.05], [16.1, 1.05], [10.4, -2.45], [9.2, -2.45]], 2.1, 2.3, be); V(hcn(9.2, 16.2, B, .5), 3.7, 3.9, be); V(hcn(17.8, 18, B, 1.05), 2.1, w, be); V(hcn(9, 9.2, B, .5), 2.1, 3.9, be);
    for (const [d, L] of [[2.2, [[9.2, -2.15], [10.4, -2.15], [16.1, 1.35], [17.8, 1.35]]], [3.8, [[9.1, 1.15], [16.2, 1.15]]]]) for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], k = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.4); if (!k) continue; thanh(g, T(p[0], O(d), p[1]), T(q[0], O(d), q[1]), .06, .06, thep); for (let j = 0; j <= k; j++) { const a = tr(p[0], q[0], j / k), y = tr(p[1], q[1], j / k); thanh(g, T(a, O(d), y - (d > 3 ? .68 : .34)), T(a, O(d), y), .04, .04, thep); } } thanh(g, T(9.1, O(2.1), 1.15), T(9.1, O(3.8), 1.15), .06, .06, thep);
    V(hcn(9.2, 9.25, y0, y0 + 2.2), 2.5, 3.5, thep); V(hcn(9.25, 9.28, y0, y0 + 2.1), 2.58, 3.42, cua); V(hcn(9.2, 9.3, y0 + 2.3, y0 + 2.62), 2.5, 3.5, xanh);
    // cửa sắt trùm qua tường đỉnh dốc, biển xanh hướng ra lối đi bộ
    V(hcn(16.3, 17.7, -.1, .95), w - .24, w + .24, cua); for (const a of [16.3, 17.7]) V(hcn(a - .06, a + .06, -.1, 2.5), w - .06, w + .06, thep); for (let i = 1; i < 10; i++) V(hcn(16.3 + i * .14 - .012, 16.3 + i * .14 + .012, .9, 2), w - .012, w + .012, thep, 0); V(hcn(16.3, 17.7, 1.98, 2.04), w - .03, w + .03, thep); V(hcn(16.24, 17.76, 2.1, 2.5), w - .04, w + .05, xanh); V(hcn(16.1, 17.9, -.1, .1), w + .2, w + 1.6, bac);
    chuNet(g, (u, v) => T(17 + sd * u, O(w + .062), 2.2 + v), 'LỐI THOÁT', .19, chu, tru(T(0, sd, 0), T(0, 0, 0)), .8); }
}
// khối nhà có trụ ốp, cửa chớp; hang = [[đáy cửa, cao cửa, 1 nếu vòm]]
function khoiNha(g, T, [a0, a1, o0, o1, y0, y1, hang, buoc], m, gan) {
  hop(g, T, a0, a1, o0, o1, y0 - (y0 ? 0 : 1), y1, m.tuong, 2); if (gan) { hop(g, T, a0 - .22, a1 + .22, o0 - .22, o1 + .22, y1 - .62, y1 - .28, m.vien, 3); hop(g, T, a0 - .1, a1 + .1, o0 - .1, o1 + .1, y1 - .28, y1 + .5, m.tuong, 3); }
  for (const [a, o, c, d, na, no] of [[a0, o0, a1, o0, 0, -1], [a1, o0, a1, o1, 1, 0], [a1, o1, a0, o1, 0, 1], [a0, o1, a0, o0, -1, 0]]) { const L = Math.hypot(c - a, d - o), ua = (c - a) / L, uo = (d - o) / L, P = (u, y, k) => T(a + ua * u + na * k, o + uo * u + no * k, y), N = tru(P(0, 0, 1), P(0, 0, 0)), n = Math.max(1, Math.round(L / (gan ? buoc : buoc * 3.3))), w = L / n, r = Math.min(.68, w * .21), Q = (u0, u1, v0, v1, k, e) => tamH(g, P(u0, v0, k), P(u1, v0, k), P(u1, v1, k), P(u0, v1, k), e, N);
    for (let i = 0; i < n; i++) { const u = (i + .5) * w; if (gan) { const p = i * w; if (i) vo(g, [y0, y1 - .62].map(y => [P(p - .3, y, 0), P(p - .3, y, .17), P(p + .3, y, .17), P(p + .3, y, 0)]), (s, j) => j === 3 ? null : m.vien); }
      for (const [b, h, vom] of hang) { const e = ngau(i * 5 + b, a + o * 2) < .16 ? m.cua2 : m.cua; if (!gan) { Q(u - r * 3, u + r * 3, b, b + h, .04, m.cua); continue; } Q(u - r - .2, u + r + .2, b - .22, b + h + (vom ? 0 : .2), .05, m.vien); Q(u - r, u + r, b, b + h, .08, e); for (let y = b + .16; y < b + h - .05; y += .26) Q(u - r + .06, u + r - .06, y, y + .1, .1, m.nan); if (vom) for (let j = 0; j < 7; j++) { const t0 = j / 7 * 3.1416, t1 = (j + 1) / 7 * 3.1416, q = (R, k, s) => P(u + Math.cos(s) * R, b + h + Math.sin(s) * R, k); tg3(g, q(r + .2, .05, t0), q(r + .2, .05, t1), P(u, b + h, .05), m.vien, N); tg3(g, q(r, .08, t0), q(r, .08, t1), P(u, b + h, .08), e, N); } } }
    if (gan) for (const [b, h, vom] of hang) if (b - .7 > y0 + 1) Q(0, L, b - .75, b - .5, .13, m.vien); }
}
// mái bốn dốc, hoặc hai dốc khi hoi = 1
function mai(g, T, a0, a1, o0, o1, y, h, m, hoi) { const L = a1 - a0, R = o1 - o0, doc = L >= R, c = doc ? (o0 + o1) / 2 : (a0 + a1) / 2, k = hoi ? 0 : Math.min(L, R) / 2, r0 = doc ? T(a0 + k, c, y + h) : T(c, o0 + k, y + h), r1 = doc ? T(a1 - k, c, y + h) : T(c, o1 - k, y + h), A = T(a0, o0, y), B = T(a1, o0, y), C = T(a1, o1, y), D = T(a0, o1, y), M = T((a0 + a1) / 2, (o0 + o1) / 2, y), ra = (p, q) => { const v = tru(cong(p, q), cong(M, M)); return [v[0], h * 3, v[2]]; };
  if (doc) { tamH(g, A, B, r1, r0, m, ra(A, B)); tamH(g, D, C, r1, r0, m, ra(D, C)); tg3(g, A, D, r0, m, ra(A, D)); tg3(g, B, C, r1, m, ra(B, C)); } else { tamH(g, A, D, r1, r0, m, ra(A, D)); tamH(g, B, C, r1, r0, m, ra(B, C)); tg3(g, A, B, r0, m, ra(A, B)); tg3(g, D, C, r1, m, ra(D, C)); } hop(g, T, a0, a1, o0, o1, y - .22, y, son(0xd9d6cc), 1); }
const GIO2 = { tuong: son(0xa3b4c0), vien: son(0xcfd6d8), cua: son(0xcfcab6), cua2: son(0xbab4a0), nan: son(0xaca691) }, GIO1 = { tuong: son(0xd8d3c2), vien: son(0xe4dfd0), cua: son(0x51352d), cua2: son(0x3a332c), nan: son(0x74584c) };
const VPH = { tuong: son(0xd6d3c8), vien: son(0xe6e3da), cua: son(0x33424b, [.5, .42, .26]), cua2: son(0x2a363d), nan: son(0x44545d, [.4, .34, .2]) }, NGOC = son(0x679f92), XANHD = son(0x3f7fae), KHO = { tuong: son(0xc6c2b5), vien: son(0xd6d2c6), cua: son(0x4c5a60), cua2: son(0x59676c), nan: son(0x6b7a80) };

// Cầu số 19: đường Trần Bạch Đằng vắt qua dốc hầm, dài 97 m, rộng khoảng 52 m, hai vỉa hè trắng, ba dải cây (đo trên ảnh vệ tinh)
// Có đường thật thì cao độ, vỉa hè và bồn cây xếp theo khe giữa các làn thật; chưa có thì cầu ngắn, vừa đủ tĩnh không trên dốc hầm.
function lanCau(W, H, O) {
  const E = []; for (const e of (W && W.roads) || []) if (e.h && e.elev >= 1 && e.elev <= 3 && CAU19.test(e.name || '')) { const P = e.p.map((p, i) => [...vaoHam(H, p[0], p[1]), e.h[i]]); if (P.some(p => p[0] > 30 && p[0] < 140 && Math.abs(p[1]) < 60)) E.push([P, e.w]); }
  const R = O.map(o => { const L = []; for (const [P, w] of E) for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], d = B[1] - A[1]; if (!d || (A[1] - o) * (B[1] - o) > 0) continue; const t = (o - A[1]) / d, a = tr(A[0], B[0], t), c = w / 2 * Math.hypot(B[0] - A[0], d) / Math.abs(d); if (a < 40 || a > 135 || c > w || L.some(q => Math.abs(q[0] + q[1] - 2 * a) < 5)) continue; L.push([a - c, a + c, tr(A[2], B[2], t)]); } return L.sort((p, q) => p[0] - q[0]); });
  const g = R.length >> 1, n = R[g].length; if (n < 2) return null; for (let i = g - 1; i >= 0; i--) if (R[i].length !== n) R[i] = R[i + 1]; for (let i = g + 1; i < R.length; i++) if (R[i].length !== n) R[i] = R[i - 1]; return R;
}
function* cau19(g, T, D, gan, rails, cot, W) {
  const n = gan ? 24 : 4, oo = (a, b) => Array.from({ length: n + 1 }, (_, i) => tr(a, b, i / n)); let O = oo(-50.5, 46.8), LN = D.cau === null ? null : lanCau(W, HAM.q2, O); const co = !!LN; if (!co) O = oo(-35, 37.5);
  const t0 = o => 53.5 + (o + 50.5) * .1895, d0 = o => 105.3 + (o + 50.5) * .228, H1 = D.sau(105) + 6.05; if (!co) LN = O.map(o => [[6.3, 13], [15.2, 24.8], [27.3, 36.9], [39.1, 45.8]].map(q => [...q.map(k => tr(t0(o), d0(o), k / 52.1)), H1]));
  const O0 = O[0], O1 = O[n], mat = co ? .25 : 0, he1 = mat + .17, tay = i => Math.min(t0(O[i]), LN[i][0][0] - 1.6), dong = i => Math.max(d0(O[i]), LN[i].at(-1)[1] + 1.6), Hs = i => LN[i].reduce((v, q) => v + q[2], 0) / LN[i].length - mat; // Hs: mặt bản, thấp hơn mặt đường thật 25 cm
  const lay = (F, o) => { const t = kep((o - O0) / (O1 - O0) * n, 0, n), i = Math.min(n - 1, Math.floor(t)); return tr(F(i), F(i + 1), t - i); }, be = son(0xd4cfc2), da = son(0xb1aa9b), nhua = son(0x3d3c3b), he_ = [son(0xcfcabd), son(0xc4bfb2)], xam = son(0xa6abad), trang = son(0xd8d6cf);
  const doan = (a0, a1, y0, y1, m, nap = 0) => vo(g, O.map((o, i) => [[a0(i), y0], [a1(i), y0], [a1(i), y1], [a0(i), y1]].map(([a, y]) => T(a, o, Hs(i) + y))), m, nap);
  doan(tay, dong, -.7, 0, (i, j) => j === 2 ? nhua : da, 3); doan(i => tay(i) - .42, i => tay(i) + .1, -1.5, mat + .3, be, 3); doan(i => dong(i) - .1, i => dong(i) + .42, -1.5, mat + .3, be, 3);
  const m = LN[0].length, KH = [[i => tay(i) + .08, i => LN[i][0][0] - .28]]; for (let k = 1; k < m; k++) KH.push([i => LN[i][k - 1][1] + .28, i => LN[i][k][0] - .28]); KH.push([i => LN[i][m - 1][1] + .28, i => dong(i) - .08]);
  for (const [k, [a, b]] of KH.entries()) { yield* nghi(); const rong = Math.min(...O.map((_, i) => b(i) - a(i))), bien = k === 0 || k === m; if (rong < .25) continue; doan(a, b, -.02, he1, (i, j) => j === 2 ? (bien ? he_[i & 1] : be) : be, 3);
    if (gan && !bien && rong > 1.05) for (let i = 0; i < 40; i++) { const o = tr(O0 + 1, O1 - 1, i / 40), p = tr(O0 + 1, O1 - 1, (i + .92) / 40), hh = he1 + .35 + ngau(i, k) * .35, f = (F, q, d) => lay(F, q) + d; vo(g, [[.22, .22, he1 - .02], [.14, .14, he1 + .26], [.4, .4, hh]].map(([u, v, y]) => [T(f(a, o, u), o, lay(Hs, o) + y), T(f(b, o, -v), o, lay(Hs, o) + y), T(f(b, p, -v), p, lay(Hs, p) + y), T(f(a, p, u), p, lay(Hs, p) + y)]), () => la(i, k), 2); } }
  if (gan) { for (let k = 1.4; k < 51.5; k += 2.6) { yield* nghi(); const u = k / 52.1; doan(i => tr(tay(i), dong(i), u) - .19, i => tr(tay(i), dong(i), u) + .19, -1.42, -.69, da, 3); }
    if (!co) for (const k of [9.65, 18.4, 21.6, 30.5, 33.7, 42.45]) for (let o = O0 + 3; o < O1 - 4; o += 6) { const c = q => tr(t0(q), d0(q), k / 52.1); tamH(g, T(c(o) - .07, o, H1 + .025), T(c(o) + .07, o, H1 + .025), T(c(o + 2) + .07, o + 2, H1 + .025), T(c(o + 2) - .07, o + 2, H1 + .025), trang, [0, 1, 0]); } }
  for (const f of [i => tay(i) - .16, i => dong(i) + .16]) { for (let i = 1; i <= n; i++) { yield* nghi(); const P = (k, y) => T(f(k), O[k], Hs(k) + y); for (const y of gan ? [.62, .92, 1.25] : [1.2]) thanh(g, P(i - 1, mat + y), P(i, mat + y), .07, y > 1 ? .09 : .05, xam); if (rails && !(i % 4)) { const a = P(i - 4, 0), b = P(i, 0); rails.push([a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 1.4, Math.max(a[1], b[1]) + mat + 1.4]); } } for (let i = 0; i <= 40 && gan; i++) { const o = tr(O0, O1, i / 40), h = lay(Hs, o) + mat; hop(g, T, lay(f, o) - .05, lay(f, o) + .05, o - .05, o + .05, h + .28, h + 1.24, xam, 0); } }
  for (const o of [-19.6, -1, 20.4]) { yield* nghi(); const a = lay(tay, o) + .6, b = lay(dong, o) - .6, y = lay(Hs, o) - 1.42; hop(g, T, a, b, o - .85, o + .85, y - .95, y + .02, be, 3); for (let i = 0, N = gan ? 9 : 5; i < N; i++) { const c = tr(a + 2, b - 2, i / (N - 1)); gan ? cotTron(g, (x, z, yy) => T(c + x, o + z, yy), 0, 0, .55, -8, y - .9, da, cot) : hop(g, T, c - .5, c + .5, o - .5, o + .5, -1, y - .9, da, 0); } }
  for (const [i, s] of [[0, -1], [n, 1]]) { const o = O[i], H = Hs(i); hop(g, T, tay(i) - .4, dong(i) + .4, Math.min(o, o + s * .9), Math.max(o, o + s * .9), -1, H + (co ? -.1 : .02), da, 2); { const a = T(tay(i) - .4, o + s * .5, 0), b = T(dong(i) + .4, o + s * .5, 0); if (rails) rails.push([a[0], a[2], b[0], b[2], -1, H + (co ? -1 : 1.4)]); } if (co) continue; // chưa nối đường: rào bê tông sọc đỏ trắng hai đầu
    const N = gan ? 26 : 5, r = [son(0xb8382c), son(0xd9d6ce)]; for (let j = 0; j < N; j++) { const a = tr(tay(i) + .2, dong(i) - .2, j / N), b = tr(tay(i) + .2, dong(i) - .2, (j + .94) / N); vo(g, [[.3, 0], [.22, .3], [.1, .85]].map(([d, y]) => [T(a, o + s * .5 - d, H + y), T(b, o + s * .5 - d, H + y), T(b, o + s * .5 + d, H + y), T(a, o + s * .5 + d, H + y)]), r[j & 1], 2); } }
}
function* hamQ2(K, gan) {
  const H = HAM.q2, D = docHam(K.W, H), g = tui(K), rails = [], cot = [], den = [], T = heHam(H.goc, H.ra), be = son(0xd4cfc2), trang = son(0xdfe1df), quanh = (a0, a1, o0, o1, y) => { const P = vuong(T, a0, a1, o0, o1, 0); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; rails.push([a[0], a[2], b[0], b[2], -1, y]); } };
  yield* cau19(g, T, D, gan, gan && rails, cot, K.W);
  // tháp thông gió bờ quận 2: xanh xám nhạt, cửa chớp kem, giật cấp
  for (const b of [[-137.3, -107, 16.8, 45.4, 0, 10.4, [[1, 2.9], [6, 2.9]], 4.3], [-137.3, -112.5, 16.8, 45.4, 10.4, 15.6, [[11.4, 2.8]], 4.3], [-137.3, -123.5, 27, 45.4, 15.6, 22.2, [[16.9, 3.1, 1]], 3.6]]) { yield* nghi(); khoiNha(g, T, b, GIO2, gan); }
  // hai nhà quản lý hầm: tường trắng, mái xanh ngọc
  for (const [a0, a1, o0, o1, b0, b1, bo] of [[130.1, 159.1, 24, 35.9, 136.7, 142, 21.2], [166.9, 206.3, 23.2, 35.9, 183.6, 189.4, 20.5]]) { yield* nghi(); khoiNha(g, T, [a0, a1, o0, o1, 0, 7.6, [[.9, 1.7], [4.6, 1.6]], 3.4], VPH, gan); mai(g, T, a0 - .8, a1 + .8, o0 - .8, o1 + .8, 7.72, 2.9, NGOC); yield* nghi(); khoiNha(g, T, [b0, b1, bo, o0 + .1, 0, 7.6, [[4.6, 1.6]], 3.2], VPH, gan); mai(g, T, b0 - .7, b1 + .7, bo - .7, o0 + 5, 7.76, 1.6, NGOC); quanh(a0, a1, o0, o1, 7); quanh(b0, b1, bo, o0, 7); }
  yield* nghi(); khoiNha(g, T, [223, 248, 31.8, 36.7, 0, 3.5, [[1, 1.5]], 4], VPH, gan); mai(g, T, 222.5, 248.5, 31.3, 37, 3.62, 1, NGOC); quanh(223, 248, 31.8, 36.7, 4); quanh(-137.3, -107, 16.8, 45.4, 16);
  yield* nghi(); khoiNha(g, T, [-93.9, -54.8, 32.3, 43.8, 0, 5.2, gan ? [[1.1, 2.1]] : [], 4.9], KHO, gan); mai(g, T, -94.5, -54.2, 31.7, 44.4, 5.32, 2.1, son(0xbdb9ac)); khoiNha(g, T, [-52.7, -40.6, 10, 39.8, 0, 5, gan ? [[1.1, 2.1]] : [], 5], KHO, gan); mai(g, T, -53.3, -40, 9.4, 40.4, 5.12, 1.9, XANHD, 1); quanh(-93.9, -54.8, 32.3, 43.8, 6); quanh(-52.7, -40.6, 10, 39.8, 6);
  if (!gan) return xaCua(H.id, luoi(g));
  for (const [a, o] of [[42.3, -27.1], [55.9, 34.1]]) { yield* nghi(); khoiNha(g, T, [a - 2.6, a + 2.6, o - 2.4, o + 2.4, 0, 3, [[1, 1.3]], 2.6], VPH, 1); mai(g, T, a - 3, a + 3, o - 2.8, o + 2.8, 3.52, 1, NGOC); quanh(a - 2.6, a + 2.6, o - 2.4, o + 2.4, 4); } khoiNha(g, T, [-81, -78, 7.5, 12.7, 0, 2.9, [[1, 1.3]], 2.6], { ...VPH, tuong: son(0xd8c793) }, 1); quanh(-81, -78, 7.5, 12.7, 4);
  yield* nghi(); const M = mieng(K, H, D, g, 1, rails); yield* docHo(H, D, g, M, rails, den); if (D.dai > 40) yield* thoatHiem(H, D, g, T); yield* nghi();
  // bảng chữ điện tử đỏ gần miệng hầm, trên cột đơn ở dải giữa
  { const a = 33, h = D.sau(a), y = h + 6.7, me = D.mep(a), c = (me[1] + me[2]) / 2; hop(g, T, a - .22, a + .22, c - .22, c + .22, h, y + 1.9, trang, 2); hop(g, T, a - .12, a + .12, c - 7, c, y + .55, y + .75, trang, 3); hop(g, T, a - .2, a + .3, c - 7, c - 1, y, y + 1.75, son(0x17181a), 3); const r = son(0xc02418, [1.6, .17, .08]), P = v0 => (u, v) => T(a + .33, c - 4 - u, y + v0 + v); chuNet(g, P(1.05), 'HẦM SÔNG SÀI GÒN', .36, r, M.NG, .85); chuNet(g, P(.26), 'ĐI ĐÚNG LÀN ĐƯỜNG', .36, r, M.NG, .85); const q = T(a, c, 0); cot.push([q[0], q[2], .4, y + 2]); }
  // cổng biển báo giàn thép trắng trên chiều đi quận 1
  yield* nghi(); { const a = 198, h = D.sau(a), me = D.mep(a), o0 = me[0] - 1.6, o1 = (me[1] + me[2]) / 2, y = h + 6.3; /* hai chân đứng hẳn ngoài lòng đường */ for (const o of [o0, o1]) { for (const [p, q] of [[-.35, -.35], [.35, -.35], [.35, .35], [-.35, .35]]) thanh(g, T(a + p, o + q, h - .2), T(a + p, o + q, y + 1.25), .1, .1, trang); for (let i = 0; i < 6; i++) for (const p of [-.35, .35]) thanh(g, T(a + p, o - .35, h + i * 1.2), T(a + p, o + .35, h + i * 1.2 + 1.1), .06, .06, trang); const q = T(a, o, 0); cot.push([q[0], q[2], .55, y + 1]); } for (const p of [-.35, .35]) { for (const v of [0, 1.15]) thanh(g, T(a + p, o0, y + v), T(a + p, o1, y + v), .1, .1, trang); const n = 11; for (let i = 0; i < n; i++) thanh(g, T(a + p, tr(o0, o1, i / n), y + (i & 1 ? 1.15 : 0)), T(a + p, tr(o0, o1, (i + 1) / n), y + (i & 1 ? 0 : 1.15)), .06, .06, trang); }
    for (const [u, v, D1] of [[.05, .31, [['VÕ VĂN', .42, .82], ['KIỆT', .42, .02]]], [.38, .66, [['QUẬN 1', .56, .68], ['|', .5, -.18]]], [.73, .96, [['QUẬN 5', .46, .74], ['|', .5, -.18]]]]) { const p = tr(o0, o1, u), q = tr(o0, o1, v), c = (p + q) / 2, t = son(0xe6e8ea, [.12, .12, .12]); hop(g, T, a + .45, a + .55, p, q, y - .5, y + 1.5, son(0x1f55a5), 3); for (const [x, cao, v0] of D1) chuNet(g, (k, l) => T(a + .572, c - k, y + v0 + l), x, cao, t, M.NG, .8); } }
  // quảng trường gạch đỏ hình bầu dục trên nóc hầm
  yield* nghi(); { const c = vaoHam(H, -435, 3527), n = 40, P = (r, s, t, y) => T(c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * s, y), gach = [son(0x8f5c4d), son(0x855548), son(0x986657)], co = son(0x4d6b2b); for (let i = 0; i < n; i++) { const t = i / n * 6.2832, u = (i + 1) / n * 6.2832; for (const [r, s, p, q, m] of [[29, 18, 24.5, 14.5, gach[1]], [24.5, 14.5, 19, 11, gach[i % 3]], [19, 11, 14.2, 8.2, gach[(i + 1) % 3]]]) tamH(g, P(r, s, t, .2), P(r, s, u, .2), P(p, q, u, .2), P(p, q, t, .2), m, [0, 1, 0]); tamH(g, P(29, 18, t, .2), P(29, 18, u, .2), P(29.05, 18.05, u, -.1), P(29.05, 18.05, t, -.1), be, [Math.cos(t), 0, Math.sin(t)]); tamH(g, P(14.2, 8.2, t, .2), P(14.2, 8.2, u, .2), P(14, 8, u, .42), P(14, 8, t, .42), be, [0, 1, 0]); tg3(g, P(14, 8, t, .42), P(14, 8, u, .42), P(0, 0, 0, .5), co, [0, 1, 0]); } }
  return ganCua(H.id, { rails, cot, den }, yield* luoiDan(g));
}
// Tháp thông gió quận 1: chân nhà đúng hình bao OSM w526087516 (góc tây bắc, trục dọc Võ Văn Kiệt); mái trên ảnh vệ tinh nghiêng về tây bắc 6 m vì nhà cao, chân thì khớp OSM. Chia khối theo ảnh vệ tinh, cao theo lưới 2023
const Q1T = heHam([-1387.7, 3728.9], [.929, -.37]), Q1K = [[0, 13, 0, 16, 0, 18.4, [[1.3, 2.6], [6.9, 3], [12.4, 3]], 3.65], [13, 19.5, -.4, 17, 0, 24.6, [[1.3, 2.6], [6.9, 3], [12.4, 3], [19, 2.6, 1]], 3.2], [19.5, 28.3, 0, 16, 0, 19.6, [[1.3, 2.6], [6.9, 3], [12.4, 3]], 3.65], [6.2, 28.3, 16, 30.3, 0, 22.2, [[1.3, 2.6], [6.9, 3], [12.4, 3], [17.4, 2.2, 1]], 3.7], [28.3, 42.4, 0, 24.8, 0, 14.6, [[1.3, 2.6], [6.9, 3]], 3.65]];
function* hamQ1(K, gan) {
  const H = HAM.q1, g = tui(K), rails = [], cot = [], den = [];
  for (const b of Q1K) { yield* nghi(); khoiNha(g, Q1T, b, GIO1, gan); const P = vuong(Q1T, ...b.slice(0, 4), 0); for (let i = 0; i < 4; i++) rails.push([P[i][0], P[i][2], P[(i + 1) % 4][0], P[(i + 1) % 4][2], -1, b[5]]); }
  if (gan) for (const [o0, o1] of [[1.4, 7.6], [9.2, 15.4]]) { hop(g, Q1T, 13.9, 18.6, o0, o1, 25.05, 25.3, son(0x35322f), 2); for (let i = 1; i < 5; i++) hop(g, Q1T, 13.9 + i * .94 - .08, 13.9 + i * .94 + .08, o0, o1, 25.2, 25.45, son(0x8f8a80), 2); } // miệng gió trên nóc
  if (!gan) return xaCua(H.id, luoi(g));
  yield* nghi(); const D = docHam(K.W, H), M = mieng(K, H, D, g, 1, rails); yield* docHo(H, D, g, M, rails, den);
  // nóc cỏ hình tam giác sau miệng hầm
  const P = [[-1464, 3749], [-1441, 3746], [-1437, 3757], [-1447, 3786]], q = [0, 1, 2, 3].map(i => P[i]); vo(g, [-.2, .32].map(y => q.map(([x, z]) => [x, y, z])), son(0xc9c4b6), 2); const c = [-1447, 3760]; vo(g, [.3, .55].map((y, k) => q.map(([x, z]) => [tr(x, c[0], .06 + k * .05), y, tr(z, c[1], .06 + k * .05)])), son(0x4f6e2c), 2);
  return ganCua(H.id, { rails, cot, den }, yield* luoiDan(g));
}

// ---------- đoạn cấm trụ chung (ground.js đừng cắm trụ tròn 27 m vào các cầu này): [tên cầu, điểm giữa x, z, bán kính] ----------
export const KHONG_TRU = [[/^Cầu Ba Son/, -845, 2430, 480], [/^Cầu Phú Mỹ/, 2500, 6700, 1950], [/^Cầu Thủ Thiêm/, 268, 1958, 330], [/^Cầu Sài Gòn/, 1345, 385, 360], [/^Cầu Rạch Chiếc/, 4420, -1160, 340], [/^Trần Bạch Đằng/, -302.5, 3525.5, 52]];

// ---------- cầu mà mốc tự dựng cột đèn: q2/vat.js bỏ hẳn đèn chung (cột, quầng, vệt sáng) trên đoạn này, props.js bỏ cột và quầng. Cùng khuôn KHONG_TRU. Dòng sau: từng cột lẻ đứng sai chỗ trên mặt đất ----------
export const KHONG_DEN = [[/^Cầu Thủ Thiêm/, 85, 1843, 540],
  ...[[2157.7, -164.7], [2028.2, -425.4], [4363.6, 1789.6], [4454, 1894.6], [4533.1, 2130.3], [4960.9, 2364.9], [5096.4, 2569.9]].map(p => [/^(Xuân Thủy|Thảo Điền|Nguyễn Thị Định)$/, ...p, 1]), // cột rơi đúng trước cửa quán
  [/^Nguyễn Thị Định$/, 7787.6, 4800.1, 1]]; // sát cột của khối bên, cách 3 m

export default [
  { id: 'cau-ba-son', x: -745, z: 2508, r: 340, xa: bsXa, gan: bsGan, truc: K => khung(K.W, BS) },
  { id: 'cau-rach-chiec', x: 4418, z: -1165, r: 340, xa: K => xaCua('cau-rach-chiec', luoi(lien(rcHinh(K, 0)))), *gan(K) { const cot = [], bui = [], g = yield* rcHinh(K, 1, cot, bui), m = yield* luoiDan(g); yield* nghi(); return ganCua('cau-rach-chiec', { cot }, m, bui.length && rcBui(K, bui)); }, truc: K => khung(K.W, RC) }, // đứng thứ hai để lưới nhân bản được biên dịch lúc nạp
  { id: 'cau-phu-my', x: 3047, z: 6375, r: 420, xa: pmXa, gan: pmGan, truc: K => khung(K.W, PM) },
  pmDanMoc('cau-phu-my-dan-q2', 0, 3740, 6030, 430), pmDanMoc('cau-phu-my-dan-q7', 1, 2440, 6680, 360), pmDanMoc('cau-phu-my-dan-q7b', 2, 1500, 7230, 560),
  { id: 'cau-di-bo', x: -918, z: 3170, r: 260, xa: K => lien(dbGan(K, 0)), gan: K => dbGan(K, 1) },
  { id: 'cau-thu-thiem', x: 150, z: 1860, r: 430, xa: ttXa, gan: ttGan, truc: K => khung(K.W, TT) }, // r gồm cả nhánh dẫn phía Bình Thạnh có cột đèn cong
  { id: 'cau-sai-gon', x: 1330, z: 390, r: 380, xa: K => xaCua('cau-sai-gon', luoi(lien(sgHinh(K, 0)))), *gan(K) { const cot = [], g = yield* sgHinh(K, 1, cot); return ganCua('cau-sai-gon', { cot }, yield* luoiDan(g)); }, truc: K => SG.map(k => khung(K.W, k)) },
  { id: 'ham-thu-thiem', x: -330, z: 3530, r: 260, xa: K => lien(hamQ2(K, 0)), gan: K => hamQ2(K, 1) },
  { id: 'ham-quan-1', x: -1430, z: 3755, r: 150, xa: K => lien(hamQ1(K, 0)), gan: K => hamQ1(K, 1) },
];

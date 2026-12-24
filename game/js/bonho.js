// Giu bo nho nho (dien thoai dung chung RAM cho CPU va GPU): moi hinh chi co MOT ban, hoac o CPU cho toi luc can, hoac o GPU.
//  - tha, thaHinh, thaAnh: dua len GPU xong thi bo ban CPU. Chi dung cho hinh va anh khong sua, khong doc lai nua.
//  - GB: bo gom dinh; geo() dong goi gon (phap tuyen 4 byte, mau 3 so nua do dai) roi bo mang nhap.
//  - GH, LuoiHop: luoi chi thay khi o gan, cat duoi dang danh sach hop (12 so moi hop thay cho 24 dinh), toi gan moi nan thanh dinh, di xa thi bo.
//  - dayDan: moi khung hinh dua len GPU vai hinh con nam o CPU, de luc quay may khong khung va heap JS nhe dan.
// Mat ngu canh WebGL (dien thoai thieu bo nho, may ngu lau) thi khong con ban CPU de dung lai: main.js luu van roi tai lai trang.
import * as THREE from './three.js';
const { round, hypot } = Math;
const RONG = new Map(), rong = a => { const C = a.constructor; let r = RONG.get(C); if (!r) RONG.set(C, r = new C(0)); return r; };
const nhaRa = a => { const b = a.buffer; if (b.transfer && a.byteLength === b.byteLength) b.transfer(0); }; // tra bo nho cua mang ngay, khong doi don rac (Safari 17.4, Chrome 114 tro len; may cu thi doi don rac)
const GIU = /[?&]giu=1/.test(location.search); // ?giu=1: giu ban CPU cua hinh cho cac bai quet (tools/quet.js)
const bo = function () { if (GIU) return; const a = this.array; this.array = rong(a); if (a.length) nhaRa(a); };
export const tha = a => a.onUpload(bo);
export function thaHinh(g) { for (const k in g.attributes) { const a = g.attributes[k], q = a.isInterleavedBufferAttribute ? a.data : a; if (q.usage === THREE.StaticDrawUsage) tha(q); } if (g.index) tha(g.index); return g; }
export const thaAnh = t => { if (GIU) return t; t.onUpdate = () => { const i = t.image; t.onUpdate = null; if (i.data) { nhaRa(i.data); i.data = null; } else if (i.getContext) { t.image = { width: i.width, height: i.height }; i.width = i.height = 0; } }; return t; }; // anh ve mot lan bang canvas hay mang: len GPU xong thi bo

// ---- so thuc nua do dai (16 bit) cho mau: sai lech duoi 1/2000, mat khong thay
const F = new Float32Array(1), FI = new Uint32Array(F.buffer);
const nua = v => { F[0] = v; const x = FI[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112, m = x & 0x7fffff; if (e >= 31) return s | 0x7bff; if (e <= 0) { if (e < -10) return s; const q = m | 0x800000, d = 14 - e; return s | (q + (1 << d - 1) >>> d); } return (s | e << 10 | m >>> 13) + (m >>> 12 & 1); };
const MAU = new Set(['color', 'col', 'c2']), mauA = A => { const B = new THREE.InterleavedBuffer(A, 4); B.isFloat16BufferAttribute = true; return new THREE.InterleavedBufferAttribute(B, 3, 0); }; // moi dinh 8 byte: buoc phai chia het cho 4, khong thi trinh duyet tren iPhone, Mac tu chep them mot ban rong hon
export function mauGon(c) { const A = new Uint16Array(c.length / 3 * 4); for (let i = 0, o = 0; i < c.length; i += 3, o += 4) { A[o] = nua(c[i]); A[o + 1] = nua(c[i + 1]); A[o + 2] = nua(c[i + 2]); } return mauA(A); }

// mang so no dan: co length va push nhu mang thuong ma moi so chi ton 1 toi 4 byte
export class So { constructor(C, n = 96) { this.a = new C(n); this.length = 0; } cho(k) { const n = this.length + k; if (n > this.a.length) { const b = new this.a.constructor(Math.max(n, this.a.length * 2)); b.set(this.a); nhaRa(this.a); this.a = b; } } push(...v) { this.cho(v.length); for (const x of v) this.a[this.length++] = x; } gon() { return this.a.slice(0, this.length); } xoa() { nhaRa(this.a); this.a = null; } } // gon: ban sao vua khit; xoa: khong dung nua

// hang cho len GPU (dayDan o cuoi tep)
const DS = [], chet = e => { e.target.chet = 1; };
export const xepHang = g => { g.addEventListener('dispose', chet); DS.push(g); return g; };

export class GB { // bo gom dinh. ex: { ten thuoc tinh: so thanh phan }; GB({}) la nhap (fillPoly roi doc lai p[i], i[k]) nen giu mang thuong
  constructor(ex = {}) { this.ex = ex; const K = Object.keys(ex); if (!K.length) { this.p = []; this.i = []; this.n = []; return; } this.p = new So(Float32Array); this.i = new So(Uint32Array); this.n = new So(Int8Array, 128); this.x = K.map(k => ({ k, s: ex[k], mau: ex[k] === 3 && MAU.has(k), nho: ex[k] === 1, A: new So(ex[k] === 3 && MAU.has(k) ? Uint16Array : Float32Array, 128), r: NaN, g: NaN, b: NaN })); }
  v(x, y, z, nx, ny, nz, e) {
    const p = this.p, n = this.n, o = p.length; if (!this.x) { p.push(x, y, z); n.push(nx, ny, nz); return o / 3; } p.cho(3); n.cho(4); const P = p.a, N = n.a, m = n.length; P[o] = x; P[o + 1] = y; P[o + 2] = z; p.length = o + 3; N[m] = round(nx * 127); N[m + 1] = round(ny * 127); N[m + 2] = round(nz * 127); n.length = m + 4;
    for (const q of this.x) { const v = e[q.k], A = q.A, l = A.length; if (q.mau) { A.cho(4); const a = A.a; A.length = l + 4; if (v[0] === q.r && v[1] === q.g && v[2] === q.b) { a[l] = a[l - 4]; a[l + 1] = a[l - 3]; a[l + 2] = a[l - 2]; } else { a[l] = nua(q.r = v[0]); a[l + 1] = nua(q.g = v[1]); a[l + 2] = nua(q.b = v[2]); } } else if (q.s === 1) { A.cho(1); A.a[l] = v; A.length = l + 1; if (q.nho && !(v >= 0 && v < 128 && Number.isInteger(v))) q.nho = false; } else { A.cho(q.s); for (let j = 0; j < q.s; j++) A.a[l + j] = v[j]; A.length = l + q.s; } } return o / 3; }
  quad(a, b, c, d) { const i = this.i; if (!this.x) { i.push(a, b, c, a, c, d); return; } i.cho(6); const A = i.a, l = i.length; A[l] = a; A[l + 1] = b; A[l + 2] = c; A[l + 3] = a; A[l + 4] = c; A[l + 5] = d; i.length = l + 6; }
  geo() { // goi mot lan: xong thi mang nhap bi bo, chi con do dai cua p va i
    const g = new THREE.BufferGeometry(), nv = this.p.length / 3, ni = this.i.length, X = this.x || [], P = X.length ? this.p.gon() : new Float32Array(this.p), I = X.length ? this.i.a.subarray(0, ni) : this.i, le = X.find(q => q.nho); let N; if (X.length) N = this.n.gon(); else { N = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) N[i * 4 + j] = round(this.n[i * 3 + j] * 127); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (le) { const q = le.A.a, B = new THREE.InterleavedBuffer(N, 4); for (let i = 0; i < nv; i++) N[i * 4 + 3] = q[i]; g.setAttribute('normal', new THREE.InterleavedBufferAttribute(B, 3, 0, true)); g.setAttribute(le.k, new THREE.InterleavedBufferAttribute(B, 1, 3)); } else g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); // so hieu lop (k) la so nguyen nho: nhet vao byte thua cua phap tuyen
    for (const q of X) if (q !== le) g.setAttribute(q.k, q.mau ? mauA(q.A.gon()) : new THREE.BufferAttribute(q.A.gon(), q.s));
    g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); if (X.length) for (const q of [this.p, this.i, this.n, ...X.map(q => q.A)]) q.xoa(); this.p = { length: nv * 3 }; this.i = { length: ni }; this.n = this.x = null; return xepHang(thaHinh(g)); }
}

// ---- luoi hop cat gon: obox (ground.js) thay g.hop thi ghi 12 so thay vi 24 dinh. Dinh le (v, quad) van ghi nhu GB; so cuoi cua moi hop la so chi so da ghi truoc no, de nan ra dung thu tu cu
const HP = [[-1, -1, 1], [-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, 1, -1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [1, -1, -1], [-1, -1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, -1], [1, -1, -1], [1, -1, 1], [1, 1, 1], [-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]].flat(), HI = [0, 1, 2, 0, 2, 3];
export class GH extends GB { constructor() { super({ color: 3 }); this.h = new So(Float32Array); } hop(x, y, z, ux, uz, l, h, w, c) { const q = this.h, o = q.length; q.cho(12); const A = q.a; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = ux; A[o + 4] = uz; A[o + 5] = l; A[o + 6] = h; A[o + 7] = w; A[o + 8] = c[0]; A[o + 9] = c[1]; A[o + 10] = c[2]; A[o + 11] = this.i.length; q.length = o + 12; } }
const KHONG = new THREE.BufferGeometry(); KHONG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
export class LuoiHop extends THREE.Mesh {
  constructor(gb, m) { super(KHONG, m); this.h = gb.h.gon(); this.le = gb.i.length ? { p: gb.p.gon(), n: gb.n.gon(), c: gb.x[0].A.gon(), i: gb.i.gon() } : null; for (const q of [gb.h, gb.p, gb.n, gb.i, gb.x[0].A]) q.xoa(); gb.h = gb.p = gb.n = gb.i = gb.x = null; this.visible = false; this.gon = 1; const g = this.nan(); this.cau = g.boundingSphere; this.khoi = g.boundingBox; }
  nan() { // trai danh sach hop thanh dinh, y nhu obox
    const H = this.h, L = this.le, cn = L ? L.p.length / 3 : 0, bn = H.length / 12, nv = cn + bn * 24, P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint16Array(nv * 4), ni = (L ? L.i.length : 0) + bn * 36, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let q = 0, k = 0, v = cn;
    if (L) { P.set(L.p); N.set(L.n); C.set(L.c); }
    for (let o = 0; o < H.length; o += 12) { const x = H[o], y = H[o + 1], z = H[o + 2], ux = H[o + 3], uz = H[o + 4], a = H[o + 5] / 2, c = H[o + 6] / 2, b = H[o + 7] / 2, r = nua(H[o + 8]), g = nua(H[o + 9]), u = nua(H[o + 10]), U = round(ux * 127), W = round(uz * 127), R = round(-uz * 127), e = H[o + 11], nx = [0, 0, R, -R, U, -U], ny = [127, -127, 0, 0, 0, 0], nz = [0, 0, U, -U, W, -W]; while (q < e) I[k++] = L.i[q++];
      for (let f = 0, t = 0; f < 6; f++) { for (let j = 0; j < 6; j++) I[k++] = v + HI[j]; for (let j = 0; j < 4; j++, t += 3, v++) { const s = HP[t] * a, w = HP[t + 1] * b, i3 = v * 3, i4 = v * 4; P[i3] = x + ux * s - uz * w; P[i3 + 1] = y + HP[t + 2] * c; P[i3 + 2] = z + uz * s + ux * w; N[i4] = nx[f]; N[i4 + 1] = ny[f]; N[i4 + 2] = nz[f]; C[i4] = r; C[i4 + 1] = g; C[i4 + 2] = u; } } }
    if (L) while (q < L.i.length) I[k++] = L.i[q++]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', mauA(C)); g.setIndex(new THREE.BufferAttribute(I, 1)); if (this.cau) { g.boundingSphere = this.cau; g.boundingBox = this.khoi; } else { g.computeBoundingSphere(); g.computeBoundingBox(); } return thaHinh(g); }
  dung() { if (this.geometry === KHONG) this.geometry = this.nan(); }
  thao() { if (this.geometry !== KHONG && this.gon) { this.geometry.dispose(); this.geometry = KHONG; } }
  coDinh() { this.dung(); this.gon = 0; this.h = this.le = null; } // co cho khac sua luoi nay: dung luon, khong bao gio thao
}
// o hop theo khoang cach: thay (d < R) thi phai co hinh, sap thay thi dung truoc moi lan mot o, xa han thi thao
export function xemHop(L, x, z, R) { let truoc = 1; for (const t of L) { const m = t.d; if (!m) continue; const d = Math.max(0, hypot(t.x - x, t.z - z) - 100), v = d < R; if (v) m.dung(); else if (d < R + 60) { if (truoc && m.geometry === KHONG) { truoc = 0; m.dung(); } } else if (d > R + 160) m.thao(); m.visible = v; } }

// ---- dua dan len GPU: hinh dung yen ngoai tam mat (sau lung, bi khuat goc nhin) cung len GPU, khong de lai ban CPU. Vat lieu an nen three.js chi nap mang chu khong ve
const VL = new THREE.MeshBasicMaterial({ visible: false }), MO = new THREE.Mesh(KHONG, VL), CA = new THREE.Scene(), CM = new THREE.Camera(); MO.frustumCulled = false; MO.matrixAutoUpdate = CA.matrixWorldAutoUpdate = false; CA.add(MO); let RT = null;
export function dayDan(r, mb = 2) { // mb: so trieu byte toi da moi lan goi
  if (!DS.length) return 0; RT ||= new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }); const rt = r.getRenderTarget(), sm = r.shadowMap.autoUpdate, ac = r.autoClear; r.shadowMap.autoUpdate = r.autoClear = false; r.setRenderTarget(RT); let b = mb * 1e6; while (DS.length && b > 0) { const g = DS.pop(); if (g.chet) continue; let n = 0; for (const k in g.attributes) n += (g.attributes[k].data || g.attributes[k]).array.byteLength; if (!n) continue; b -= n; MO.geometry = g; r.render(CA, CM); } MO.geometry = KHONG; r.setRenderTarget(rt); r.shadowMap.autoUpdate = sm; r.autoClear = ac; return DS.length; }
// anh ve bang canvas cua ca canh: nap ngay len GPU roi bo canvas (to bien hieu lon toi 85 MB, de toi luc nhin thay moi nap thi khung mot nhip). giu: anh con ve lai, them: anh cua vat lieu chua co hinh nao trong canh
export function thaCanvas(r, scene, giu = new Set(), them = []) { const S = new Set(), mot = t => { if (!t?.isCanvasTexture || S.has(t) || giu.has(t)) return; S.add(t); if (t.image?.getContext) r.initTexture(thaAnh(t)); }; scene.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k of ['map', 'emissiveMap', 'alphaMap']) mot(m[k]); if (m.uniforms) for (const k in m.uniforms) mot(m.uniforms[k]?.value); } }); them.forEach(mot); }
// to chu bang hieu (ToChu trong nhalon.js) it khi day: cat phan duoi chua dung toi. Goi sau khi moi cong trinh da khai chu (nap), truoc khi dung hinh nao dung toi no
export function catChu(chu, t) { let d = 0; for (const q of chu.m.values()) d = Math.max(d, (1 - q.v0) * chu.H); const H = Math.min(chu.H, Math.ceil((d + 2) / 256) * 256); if (H === chu.H) return; const k = chu.H / H, c = document.createElement('canvas'); c.width = chu.c.width; c.height = chu.c.height / k; c.getContext('2d').drawImage(chu.c, 0, 0); chu.c.width = chu.c.height = 0; t.image = chu.c = c; chu.g = c.getContext('2d'); chu.H = H; for (const q of chu.m.values()) { q.v0 = 1 - (1 - q.v0) * k; q.v1 = 1 - (1 - q.v1) * k; } }

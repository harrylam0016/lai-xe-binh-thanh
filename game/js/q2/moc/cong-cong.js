// Công trình công cộng, thấp tầng, dễ nhận ở quận 2: chùa, nhà thờ, trung tâm thương mại, chợ, trường, bệnh viện, trạm xăng, công trường.
// Mỗi mốc có một hàm vẽ ve(B): B.ct = 1 là bản chi tiết (gan), B.ct = 0 là bản nhẹ (xa, dưới 2.000 tam giác). Toạ độ là toạ độ game, mét.
import * as THREE from '../../three.js';
import { FI } from '../../textures.js';
import { U, patch } from '../../materials.js';
const CAY = await import('../cay.js').then(m => m, () => null); // mô hình cây dùng chung; thiếu thì sân không có cây

const PI2 = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const mau = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const C = h => ({ color: mau(h) });
const SAU = .3; // chân tường, chân cột ở y = 0 thì cắm sâu thêm chừng này

// ---- biển hiệu: một canvas, một vật liệu cho mọi mốc ----
const BIEN = {}; // tên -> [u0, v0, u1, v1, rộng / cao]
const bienMat = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d'); let X = 0, Y = 0, H = 0;
  const o = (k, w, h, ve, toi) => { // xếp ô theo hàng; toi: ô không tự sáng ban đêm (ghi vào kênh alpha)
    if (X + w > 1024) { X = 0; Y += H + 2; H = 0; }
    g.save(); g.translate(X, Y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); ve(w, h); if (toi) { g.globalCompositeOperation = 'destination-in'; g.fillStyle = 'rgba(0,0,0,.76)'; g.fillRect(0, 0, w, h); } g.restore();
    BIEN[k] = [(X + 1) / 1024, 1 - (Y + h - 1) / 1024, (X + w - 1) / 1024, 1 - (Y + 1) / 1024, w / h]; X += w + 2; H = Math.max(H, h);
  };
  const chu = (t, w, h, fg, bg, f = .62, kieu = 'bold') => { // bg = null: chữ rời, nền trong suốt
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${kieu} ${h * f}px Arial, "Be Vietnam Pro", sans-serif`;
    g.fillText(t, w / 2, h * .54, w * .94);
  };
  const T = (k, t, w, h, fg, bg, f, kieu) => o(k, w, h, () => chu(t, w, h, fg, bg, f, kieu));
  T('pv', 'PHÁP VIỆN MINH ĐĂNG QUANG', 512, 44, '#f2d27a', '#6b2417');
  T('vc', 'Vincom Thảo Điền', 512, 64, '#e33024', null, .8);
  T('mm', 'Mega Market An Phú', 400, 64, '#ffffff', '#1d4fa3');
  T('es', 'Estella Place', 400, 60, '#f7f3e4', '#2c2d30', .72);
  T('lvt', 'BỆNH VIỆN LÊ VĂN THỊNH', 460, 48, '#b3212a', '#eef1f1');
  T('bis', 'TRƯỜNG QUỐC TẾ ANH', 400, 48, '#ffffff', '#a31e2c');
  T('ish', 'TRƯỜNG QUỐC TẾ', 340, 48, '#23516b', '#eceae4');
  T('ctd', 'CHỢ THẢO ĐIỀN', 380, 60, '#ffffff', '#1d6a3c');
  T('cbt', 'CHỢ BÌNH TRƯNG', 380, 60, '#ffe14d', '#a3271e');
  T('cbk', 'CHỢ BÌNH KHÁNH', 380, 60, '#ffffff', '#225a9a');
  T('cml', 'CHỢ THẠNH MỸ LỢI', 420, 60, '#c1272d', '#f2efe4');
  T('xd', 'XĂNG DẦU', 240, 52, '#ffffff', '#1f56a5');
  T('xd2', 'XĂNG DẦU', 240, 52, '#ffffff', '#c8372b');
  T('ntt', 'NHÀ THỜ THIÊN THẦN', 380, 44, '#efe9dc', '#3a3b3d');
  T('ct', 'CÔNG TRƯỜNG ĐANG THI CÔNG', 420, 48, '#17181a', '#f0b323');
  T('gc', 'NHẠC NƯỚC', 220, 48, '#f3f7fa', '#20435c');
  const sao = (x, y, r) => { g.fillStyle = '#ffd92e'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .39 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  o('co', 96, 64, (w, h) => { g.fillStyle = '#d4231c'; g.fillRect(0, 0, w, h); sao(w / 2, h / 2, h * .3); }, 1);
  o('huy', 96, 96, w => { g.fillStyle = '#d9ab35'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill(); g.fillStyle = '#c9281f'; g.beginPath(); g.arc(w / 2, w / 2, w * .37, 0, 7); g.fill(); sao(w / 2, w * .4, w * .15); g.fillStyle = '#d9ab35'; g.beginPath(); g.arc(w / 2, w * .72, w * .11, 0, 7); g.fill(); g.fillStyle = '#c9281f'; g.fillRect(w * .26, w * .84, w * .48, w * .1); }, 1);
  o('den', 24, 24, (w, h) => { g.fillStyle = '#fffbee'; g.fillRect(0, 0, w, h); });
  o('long', 24, 24, (w, h) => { g.fillStyle = '#ffd08a'; g.fillRect(0, 0, w, h); });
  o('gia', 96, 220, (w, h) => { g.fillStyle = '#1f56a5'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('GIÁ BÁN', w / 2, 26); [['RON 95', '20.510'], ['E5', '19.840'], ['DO', '18.060']].forEach(([a, b], i) => { g.fillStyle = '#0b1018'; g.fillRect(8, 40 + i * 58, w - 16, 50); g.fillStyle = '#cfd8e6'; g.font = '14px Arial'; g.fillText(a, w / 2, 56 + i * 58); g.fillStyle = '#ff5a36'; g.font = 'bold 22px Arial'; g.fillText(b, w / 2, 80 + i * 58); }); });
  o('caro', 256, 128, (w, h) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const r = (i * 7 + j * 13) % 11; g.fillStyle = (i + j) % 2 ? '#8d8c88' : r < 3 ? '#d9cf6a' : '#f3f1ec'; g.fillRect(i * 16, j * 16, 16, 16); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(i * 16, j * 16 + 15, 16, 1); } });
  const anh = (k, w, h, a, b, t1, t2) => o(k, w, h, () => { // áp phích chung chung, không nhãn hiệu
    const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * (.15 + i * .2), h * (.75 - (i % 2) * .3), h * .22, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `bold ${h * .2}px Arial`; g.fillText(t1, w / 2, h * .42, w * .9); g.font = `${h * .11}px Arial`; g.fillText(t2, w / 2, h * .64, w * .9);
  });
  anh('qc1', 200, 120, '#c8324a', '#5a1838', 'THỜI TRANG', 'bộ sưu tập mới');
  anh('qc2', 200, 120, '#1f7fb5', '#0c2f55', 'CUỐI TUẦN', 'vui cùng gia đình');
  anh('qc3', 120, 190, '#e0912f', '#7a2f12', 'ẨM THỰC', 'tầng 5');
  anh('qc4', 120, 190, '#2c8c62', '#0d3a35', 'MUA SẮM', 'mở cửa 10:00');
  o('cuavom', 72, 220, (w, h) => { // cửa vòm kính xanh của trụ sở
    g.fillStyle = '#f2f0e8'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, Math.PI, 0); g.lineTo(w, h); g.fill();
    g.fillStyle = '#33566e'; g.beginPath(); g.moveTo(9, h - 8); g.lineTo(9, w / 2); g.arc(w / 2, w / 2, w / 2 - 9, Math.PI, 0); g.lineTo(w - 9, h - 8); g.fill();
    g.fillStyle = '#efe9d6'; g.fillRect(22, 40, w - 44, h - 60); g.strokeStyle = '#f2f0e8'; g.lineWidth = 3; for (let y = 60; y < h; y += 32) { g.beginPath(); g.moveTo(9, y); g.lineTo(22, y); g.moveTo(w - 22, y); g.lineTo(w - 9, y); g.stroke(); }
  }, 1);
  o('rao', 256, 26, (w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f1efe9' : '#cf3325'; g.fillRect(i * 16, 0, 16, h); } }, 1);
  o('thapgia', 44, 60, (w, h) => { g.fillStyle = '#e9edf0'; g.fillRect(w * .4, 0, w * .2, h); g.fillRect(0, h * .24, w, h * .16); }, 1); // thánh giá
  o('chuthap', 60, 60, (w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d3222a'; g.fillRect(w * .4, h * .14, w * .2, h * .72); g.fillRect(w * .14, h * .4, w * .72, h * .2); });
  o('hoahong', 100, 100, (w) => { g.translate(w / 2, w / 2); g.fillStyle = '#e8e2d2'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { g.rotate(PI2 / 12); g.fillStyle = ['#3f6fa8', '#b1433a', '#d9a53c'][i % 3]; g.beginPath(); g.ellipse(0, -28, 9, 17, 0, 0, 7); g.fill(); } g.fillStyle = '#d9a53c'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); });
  T('lt', 'ECO SMART CITY', 400, 45, '#c2262e', '#eef0ee', .6); // thêm biển mới ở cuối để ô cũ giữ nguyên chỗ
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, roughness: .6 });
  return patch(m, { key: 'q2cong', emis: 'totalEmissiveRadiance+=diffuseColor.rgb*uNight*.75*smoothstep(.86,.98,diffuseColor.a);' });
})();

// ---- hình học chung ----
const truc = (cx, cz, u) => (s, t) => [cx + u[0] * s - u[1] * t, cz + u[1] * s + u[0] * t]; // hệ toạ độ riêng: s dọc u, t sang bên
const cn = (cx, cz, u, l, w) => { const T = truc(cx, cz, u), a = l / 2, b = w / 2; return [T(-a, -b), T(a, -b), T(a, b), T(-a, b)]; }; // chữ nhật l x w
const giac = (cx, cz, R, n, goc) => Array.from({ length: n }, (_, i) => [cx + Math.cos(goc + i / n * PI2) * R, cz + Math.sin(goc + i / n * PI2) * R]); // đa giác đều
const chuan = P => { let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += q[1] * p[0] - q[0] * p[1]; }); return A < 0 ? [...P].reverse() : P; }; // xếp đỉnh để tường quay ra ngoài
const huong = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };

// Bộ gom đỉnh dùng mảng kiểu số: dựng nhanh hơn GB nhiều lần khi mốc có vài chục nghìn đỉnh. kieu: 'w' (fa, col), 'd' (color), 'uv', 'k' (loại mặt đất)
class Gom {
  constructor(kieu, cap = 4096) { this.kieu = kieu; this.n = 0; this.m = 0; this.P = new Float32Array(cap * 3); this.N = new Int8Array(cap * 3); this.I = new Uint32Array(cap * 2); this.a = kieu === 'uv' ? 2 : kieu === 'k' ? 1 : 3; this.A = new Float32Array(cap * this.a); this.F = kieu === 'w' ? new Float32Array(cap * 4) : null; }
  no(k) { const g = (a, n) => { if (n <= a.length) return a; const b = new a.constructor(Math.max(n, a.length * 2)); b.set(a); return b; }; k += this.n; this.P = g(this.P, k * 3); this.N = g(this.N, k * 3); this.A = g(this.A, k * this.a); if (this.F) this.F = g(this.F, k * 4); }
  v(x, y, z, nx, ny, nz, e) {
    const n = this.n++, j = n * 3; if (j + 3 > this.P.length) this.no(1); const P = this.P, N = this.N; P[j] = x; P[j + 1] = y; P[j + 2] = z; N[j] = Math.round(nx * 127); N[j + 1] = Math.round(ny * 127); N[j + 2] = Math.round(nz * 127);
    if (this.kieu === 'd') { const c = e.color, A = this.A; A[j] = c[0]; A[j + 1] = c[1]; A[j + 2] = c[2]; }
    else if (this.kieu === 'w') { const c = e.col, f = e.fa, A = this.A, F = this.F, q = n * 4; A[j] = c[0]; A[j + 1] = c[1]; A[j + 2] = c[2]; F[q] = f[0]; F[q + 1] = f[1]; F[q + 2] = f[2]; F[q + 3] = f[3]; }
    else if (this.kieu === 'k') this.A[n] = e.k;
    else { this.A[n * 2] = e.uv[0]; this.A[n * 2 + 1] = e.uv[1]; }
    return n;
  }
  tg(a, b, c) { if (this.m + 3 > this.I.length) { const q = new Uint32Array(this.I.length * 2); q.set(this.I); this.I = q; } this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; }
  quad(a, b, c, d) { this.tg(a, b, c); this.tg(a, c, d); }
  // chép mọi thứ từ mốc đánh dấu [n0, m0] tới [n1, m1], dời (dx, dz)
  chep([n0, m0], [n1, m1], dx, dz) {
    const k = n1 - n0, t = this.n - n0; this.no(k); this.P.copyWithin(this.n * 3, n0 * 3, n1 * 3); this.N.copyWithin(this.n * 3, n0 * 3, n1 * 3); this.A.copyWithin(this.n * this.a, n0 * this.a, n1 * this.a); if (this.F) this.F.copyWithin(this.n * 4, n0 * 4, n1 * 4);
    for (let i = this.n * 3; i < (this.n + k) * 3; i += 3) { this.P[i] += dx; this.P[i + 2] += dz; } this.n += k; for (let i = m0; i < m1; i += 3) this.tg(this.I[i] + t, this.I[i + 1] + t, this.I[i + 2] + t);
  }
  geo() {
    const g = new THREE.BufferGeometry(), n = this.n, A = (a, k, nz) => new THREE.BufferAttribute(a.slice(0, n * k), k, nz); g.setAttribute('position', A(this.P, 3)); g.setAttribute('normal', A(this.N, 3, true));
    if (this.kieu === 'uv') g.setAttribute('uv', A(this.A, 2)); else if (this.kieu === 'k') g.setAttribute('k', A(this.A, 1)); else g.setAttribute(this.kieu === 'w' ? 'col' : 'color', A(this.A, 3)); if (this.F) g.setAttribute('fa', A(this.F, 4));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.I.slice(0, this.m) : new Uint16Array(this.I.subarray(0, this.m)), 1)); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
  }
}

class Bo {
  constructor(K, ct) {
    this.K = K; this.ct = ct;
    const cap = ct ? 16384 : 1024; this.w = new Gom('w', cap); this.d = new Gom('d', cap); this.r = new Gom('uv', 512); this.s = new Gom('uv', 128); this.g = new Gom('k', 256);
    this.rails = []; this.cot = []; this.den = []; this.cay = [];
  }
  // tường a -> b: nu bước cửa, nv tầng, lớp hoạ tiết, màu
  tuong(a, b, y0, y1, nu, nv, lop, col, seed = .31) {
    const [ux, uz] = huong(a, b), g = this.w, V = (p, y, u, v) => g.v(p[0], y, p[1], uz, 0, -ux, { fa: [u, v, lop, seed], col }); let v0 = 0; if (y0 === 0) { v0 = -SAU * nv / y1; y0 = -SAU; }
    g.quad(V(a, y0, nu, v0), V(a, y1, nu, nv), V(b, y1, 0, nv), V(b, y0, 0, v0));
  }
  // khối đứng trên đa giác P. o: lop, col, buoc (m mỗi bước cửa), tang (số tầng), mai (lớp mái phẳng), colMai, va (chặn xe), duoi (màu mặt đáy khi khối nằm trên cao)
  khoi(P0, y0, y1, o = {}) {
    const P = chuan(P0), lop = o.lop ?? FI.blank, col = o.col || [.8, .8, .8];
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = huong(a, b)[2]; if (l < .05) return; const bo = o.canh && o.canh(i, l); this.tuong(a, b, y0, y1, Math.max(1, Math.round(l / (bo?.buoc || o.buoc || 3.6))), bo?.tang ?? o.tang ?? 1, bo?.lop ?? lop, bo?.col || col, o.seed ?? .31); });
    if (o.mai !== null) this.phang(P, y1, o.mai ?? FI.roofC, o.colMai || [.75, .74, .7]);
    if (this.ct && y0 > 2.2 && (o.duoi || o.mai !== null) && o.duoi !== null) this.phang(P, y0, o.duoi || { color: col.map(v => v * .8) }, null, 5, true);
    if (o.va ?? y0 < 2) this.chan(P, y0 - .5, y1);
    return P;
  }
  hop(cx, cz, u, l, w, y0, y1, o) { return this.khoi(cn(cx, cz, u, l, w), y0, y1, o); }
  chan(P, y0, y1, kin = true) { for (let i = 0; i < P.length - (kin ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length]; this.rails.push([a[0], a[1], b[0], b[1], y0, y1]); } }
  // mặt ngang dùng lớp mái (hoặc vật liệu chi tiết nếu lop là màu {color})
  // up: mặt úp xuống (trần, đáy khối nhô)
  // lop {k}: mặt đất dùng vật liệu nền của game (1 nhựa, 3 đá, 4 cỏ), cùng vân với đất xung quanh
  phang(P, y, lop, col, co = 5, up = false) {
    P = chuan(P); const g = typeof lop === 'object' ? lop.k ? this.g : this.d : this.w, id = P.map(p => g.v(p[0], y, p[1], 0, up ? -1 : 1, 0, g !== this.w ? lop : { fa: [p[0] / co, p[1] / co, lop, .3], col })), T = (a, b, c) => up ? g.tg(id[a], id[c], id[b]) : g.tg(id[a], id[b], id[c]);
    if (P.length < 5) { for (let i = 2; i < P.length; i++) T(0, i, i - 1); return; }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), [])) { const s = (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]); s > 0 ? T(a, c, b) : T(a, b, c); }
  }
  // dải mặt đường rộng w chạy theo đường gấp khúc (đường nội bộ, lối đi)
  loi(P, w, y, col) { if (!this.ct) return; const n = P.length, R = [1, -1].map(s => P.map((p, i) => { const a = huong(P[Math.max(0, i - 1)], P[Math.max(1, i)]), b = huong(P[Math.min(n - 2, i)], P[Math.min(n - 1, i + 1)]); let x = -(a[1] + b[1]), z = a[0] + b[0]; const l = Math.hypot(x, z) || 1, k = 2 / l; return [p[0] + x / l * s * w / 2 * Math.min(k, 1.6), y, p[1] + z / l * s * w / 2 * Math.min(k, 1.6)]; })); this.luoi(this.g, R, col); }
  // hộp vật liệu chi tiết; c = {color}
  o(x, y, z, u, l, h, w, c, day = true) {
    const g = this.d, ux = u[0], uz = u[1], ax = ux * l / 2, az = uz * l / 2, bx = -uz * w / 2, bz = ux * w / 2, y0 = Math.abs(y - h / 2) < .005 ? -SAU : y - h / 2, y1 = y + h / 2, x0 = x - ax - bx, z0 = z - az - bz, x1 = x + ax - bx, z1 = z + az - bz, x2 = x + ax + bx, z2 = z + az + bz, x3 = x - ax + bx, z3 = z - az + bz;
    const m = (a, b, c, d, nx, nz) => g.quad(g.v(a, y0, b, nx, 0, nz, c), g.v(a, y1, b, nx, 0, nz, c), g.v(d[0], y1, d[1], nx, 0, nz, c), g.v(d[0], y0, d[1], nx, 0, nz, c));
    m(x0, z0, c, [x1, z1], uz, -ux); m(x1, z1, c, [x2, z2], ux, uz); m(x2, z2, c, [x3, z3], -uz, ux); m(x3, z3, c, [x0, z0], -ux, -uz);
    g.quad(g.v(x0, y1, z0, 0, 1, 0, c), g.v(x3, y1, z3, 0, 1, 0, c), g.v(x2, y1, z2, 0, 1, 0, c), g.v(x1, y1, z1, 0, 1, 0, c)); if (day) g.quad(g.v(x0, y0, z0, 0, -1, 0, c), g.v(x1, y0, z1, 0, -1, 0, c), g.v(x2, y0, z2, 0, -1, 0, c), g.v(x3, y0, z3, 0, -1, 0, c));
  }
  // thanh nối hai điểm bất kỳ
  thanh(a, b, w, h, c) {
    const g = this.d, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1e-4, L = Math.hypot(l, dy), rx = -dz / l, rz = dx / l, k = -dy / L, N = [dx / l * k, l / L, dz / l * k]; // N: pháp tuyến mặt trên
    const V = (p, s, t, n) => g.v(p[0] + rx * s * w / 2 + N[0] * t * h / 2, p[1] + N[1] * t * h / 2, p[2] + rz * s * w / 2 + N[2] * t * h / 2, n[0], n[1], n[2], c), R = [rx, 0, rz], M = N.map(v => -v), S = [-rx, 0, -rz];
    g.quad(V(a, -1, 1, N), V(a, 1, 1, N), V(b, 1, 1, N), V(b, -1, 1, N)); g.quad(V(a, 1, -1, M), V(a, -1, -1, M), V(b, -1, -1, M), V(b, 1, -1, M)); g.quad(V(a, 1, -1, R), V(b, 1, -1, R), V(b, 1, 1, R), V(a, 1, 1, R)); g.quad(V(b, -1, -1, S), V(a, -1, -1, S), V(a, -1, 1, S), V(b, -1, 1, S));
  }
  // lặp lại những gì vẽ trong ve() ở các vị trí khác (dời từ ds[0])
  lap(ds, ve) {
    const G = [this.w, this.d, this.r, this.s], dau = () => G.map(g => [g.n, g.m]), a = dau(), r0 = this.rails.length, c0 = this.cot.length; ve(ds[0][0], ds[0][1]); const b = dau(), R = this.rails.slice(r0), Q = this.cot.slice(c0);
    for (const [x, z] of ds.slice(1)) { const dx = x - ds[0][0], dz = z - ds[0][1]; G.forEach((g, i) => g.chep(a[i], b[i], dx, dz)); for (const q of R) this.rails.push([q[0] + dx, q[1] + dz, q[2] + dx, q[3] + dz, q[4], q[5]]); for (const q of Q) this.cot.push([q[0] + dx, q[1] + dz, q[2], q[3]]); }
  }
  // lưới điểm rows[j][i], pháp tuyến tự tính; ex là thuộc tính hoặc hàm (i, j); dao: lật mặt
  luoi(g, R, ex, dao) {
    const n = R[0].length, m = R.length, ids = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const p = R[j][i]; let nx = 0, ny = 0, nz = 0;
      for (const jj of [j, j ? j - 1 : j + 1]) { // chóp nhọn: lấy hàng bên
        const a = R[jj][i ? i - 1 : i], b = R[jj][i < n - 1 ? i + 1 : i], c = R[j ? j - 1 : j][i], d = R[j < m - 1 ? j + 1 : j][i], ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = d[0] - c[0], by = d[1] - c[1], bz = d[2] - c[2];
        nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx; if (nx * nx + ny * ny + nz * nz > 1e-9) break;
      }
      const l = (Math.hypot(nx, ny, nz) || 1) * (dao ? -1 : 1); ids.push(g.v(p[0], p[1], p[2], nx / l, ny / l, nz / l, typeof ex === 'function' ? ex(i, j) : ex));
    }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, p = ids[a], q = ids[a + 1], r = ids[a + n + 1], t = ids[a + n]; dao ? g.quad(p, t, r, q) : g.quad(p, q, r, t); } // hai chiều cùng một đường chéo để hai lớp trên dưới không cắt nhau
  }
  // khối tròn xoay: prof = [[bán kính, cao độ]...] từ dưới lên
  tien(x, z, prof, n, c) { this.luoi(this.d, prof.map(([r, y]) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; })), c, true); }
  tru(x, z, r, y0, y1, c, n = 10, va = true) { this.tien(x, z, [[r, y0 === 0 ? -SAU : y0], [r, y1]], n, c); if (va) this.cot.push([x, z, r, y1]); }
  // mái dốc từ mép ngoài O (cao y0) lên mép trong I (cao y1); cong: võng; vuot: đầu đao cất lên; xoe: đầu đao vươn ra; tranT: trần ăn vào tới đâu (0..1); nap: bịt nốt vòng trong bằng trần phẳng
  mai(O0, I0, y0, y1, o = {}) {
    let O = chuan(O0), I = I0; if (O !== O0) I = [...I0].reverse(); const ct = this.ct, n = O.length, m = ct ? (o.m || 6) : (o.m0 || 1), k = ct ? (o.k || 3) : 1, vuot = ct ? (o.vuot || 0) : 0, xoe = ct ? (o.xoe || 0) : 0, cong = o.cong ?? .5, day = o.day ?? .22;
    const cx = O.reduce((s, p) => s + p[0], 0) / n, cz = O.reduce((s, p) => s + p[1], 0) / n;
    let S0 = 0; I.forEach((p, i) => { const q = I[(i + 1) % n]; S0 += (p[0] - I[0][0]) * (q[1] - I[0][1]) - (q[0] - I[0][0]) * (p[1] - I[0][1]); }); const kin = Math.abs(S0) < .5, nb = o.nb || 4; // kin: vòng trong thu về đường nóc, trần phải khép tới nóc
    const D = (i, s, t) => { const j = (i + 1) % n, a = O[i], b = O[j], c = I[i], e = I[j], X = lerp(lerp(a[0], b[0], s), lerp(c[0], e[0], s), t), Z = lerp(lerp(a[1], b[1], s), lerp(c[1], e[1], s), t), q = Math.abs(2 * s - 1) ** 4 * (1 - t) ** 2, l = Math.hypot(X - cx, Z - cz) || 1; return [X + (X - cx) / l * xoe * q, y0 + (y1 - y0) * ((1 - cong) * t + cong * t * t) + vuot * q, Z + (Z - cz) / l * xoe * q]; };
    for (let i = 0; i < n; i++) {
      const L = huong(O[i], O[(i + 1) % n])[2], S = Math.hypot(huong(O[i], I[i])[2], y1 - y0); if (L < .05) continue; const R = []; for (let j = 0; j <= k; j++) { const h = []; for (let q = 0; q <= m; q++) h.push(D(i, q / m, j / k)); R.push(h); }
      this.luoi(this.w, R, (q, j) => ({ fa: [q / m * L / 4, j / k * S / 4, o.lop ?? FI.roofM, .4], col: o.col }), true);
      if (!ct && !o.tran0) continue; // mặt dưới mái và diềm mái
      if (o.tran) { const t1 = o.nap ? 1 : o.tranT ?? (kin ? 1 : .8), Q = [0, 1].map(j => Array.from({ length: m + 1 }, (_, q) => { const p = D(i, q / m, j * t1); return [p[0], (j ? lerp(y0, p[1], .35) : p[1]) - day, p[2]]; })); this.luoi(this.d, Q, o.tran); this.luoi(this.d, [Q[0], R[0]], o.diem || o.tran, true); }
    }
    if (ct && o.nap && !kin) this.phang(I, lerp(y0, y1, .35) - day, o.tran, null, 5, true);
    if (ct && o.bo) for (let i = 0; i < n; i++) { const c = []; for (let j = 0; j <= nb; j++) c.push(D(i, 0, j / nb)); for (let j = 0; j < nb; j++) this.thanh([c[j][0], c[j][1] + .1, c[j][2]], [c[j + 1][0], c[j + 1][1] + .1, c[j + 1][2]], o.boW || .28, .26, o.bo); if (o.sung) { const q = c[0], l = Math.hypot(q[0] - cx, q[2] - cz), X = (q[0] - cx) / l, Z = (q[2] - cz) / l; this.thanh([q[0] - X * .3, q[1] + .1, q[2] - Z * .3], [q[0] + X * .55 * o.sung, q[1] + .5 * o.sung, q[2] + Z * .55 * o.sung], .22, .2, o.bo); this.thanh([q[0] + X * .5 * o.sung, q[1] + .45 * o.sung, q[2] + Z * .5 * o.sung], [q[0] + X * .8 * o.sung, q[1] + 1.15 * o.sung, q[2] + Z * .8 * o.sung], .14, .14, o.bo); } if (o.dao) this.dauDao(c[0], [O[i][0] - cx, O[i][1] - cz], o.dao, o.vang || VANG, nb < 4); }
  }
  // mái hai/bốn dốc trên chữ nhật l x w; o.thu: nóc thụt vào mỗi đầu (0 = hai dốc)
  hip(cx, cz, u, l, w, y0, y1, o) { const T = truc(cx, cz, u), a = Math.max(.02, l / 2 - (o.thu ?? w / 2)); this.mai(cn(cx, cz, u, l, w), [T(-a, 0), T(a, 0), T(a, 0), T(-a, 0)], y0, y1, { cong: 0, m: 1, k: 1, ...o }); if (this.ct && o.bo) this.thanh([T(-a, 0)[0], y1 + .06, T(-a, 0)[1]], [T(a, 0)[0], y1 + .06, T(a, 0)[1]], (o.boW || .28) + .06, .34, o.bo); }
  // tấm đứng lồi dày d: pts [[s, y]...] theo chiều kim đồng hồ khi nhìn từ ngoài, s dọc e; mặt ngoài quay về (e[1], -e[0])
  tam(x, z, e, pts, d, c) {
    pts = pts.map(p => p[1] === 0 ? [p[0], -SAU] : p); const g = this.d, nx = e[1], nz = -e[0], V = (p, k, n) => g.v(x + e[0] * p[0] + nx * k, p[1], z + e[1] * p[0] + nz * k, n[0], n[1], n[2], c), F = pts.map(p => V(p, d / 2, [nx, 0, nz])), H = pts.map(p => V(p, -d / 2, [-nx, 0, -nz])); let A = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; });
    const thuan = A < 0; for (let i = 2; i < pts.length; i++) { thuan ? g.tg(F[0], F[i - 1], F[i]) : g.tg(F[0], F[i], F[i - 1]); thuan ? g.tg(H[0], H[i], H[i - 1]) : g.tg(H[0], H[i - 1], H[i]); }
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], ds = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(ds, dy) || 1, k = thuan ? 1 : -1, n = [e[0] * -dy / l * k, ds / l * k, e[1] * -dy / l * k], Q = [V(p, d / 2, n), V(p, -d / 2, n), V(q, -d / 2, n), V(q, d / 2, n)]; if (!thuan) Q.reverse(); g.quad(...Q); });
  }
  // tấm sáng ngửa xuống dưới mái (đèn trần)
  den2(x, y, z, u, l, w) { const P = cn(x, z, u, l, w), [u0, v0, u1, v1] = BIEN.den, id = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map((q, i) => this.s.v(P[i][0], y, P[i][1], 0, -1, 0, { uv: q })); this.s.quad(id[0], id[1], id[2], id[3]); }
  // dãy hộp nhỏ rải theo lưới (máy lạnh, tấm pin): nx x nz ô trong chữ nhật l x w
  dan(cx, cz, u, l, w, nx, nz, y, [a, h, b], c, bo = 0) { if (!this.ct) return; const T = truc(cx, cz, u); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (bo && this.K.hash(i * 31 + j, cx | 0) < bo) continue; const p = T((i + .5) / nx * l - l / 2, (j + .5) / nz * w - w / 2); this.o(p[0], y + h / 2, p[1], u, a, h, b, c, false); } }
  // hoa văn cuộn ở đầu đao: tấm mỏng hai mặt
  dauDao(p, h, s, c, gon = false) {
    const l = Math.hypot(h[0], h[1]) || 1, X = h[0] / l, Z = h[1] / l, S = [[-1.5, .1, .1], [-.8, .05, .16], [-.2, .12, .2], [.2, .4, .2], [.34, .85, .17], [.16, 1.18, .14], [-.16, 1.2, .11], [-.32, .98, .09], [-.18, .8, .07]].filter((q, i) => !gon || [0, 2, 3, 4, 6].includes(i)), g = this.d;
    const E = S.map((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [[q[0] - dy / d * q[2], q[1] + dx / d * q[2]], [q[0] + dy / d * q[2], q[1] - dx / d * q[2]]]; });
    for (const m of [1, -1]) { const nx = -Z * m, nz = X * m, id = E.map(e => e.map(q => g.v(p[0] + X * q[0] * s + nx * .03, p[1] + q[1] * s, p[2] + Z * q[0] * s + nz * .03, nx, 0, nz, c))); for (let i = 0; i < id.length - 1; i++) m > 0 ? g.quad(id[i][0], id[i][1], id[i + 1][1], id[i + 1][0]) : g.quad(id[i][1], id[i][0], id[i + 1][0], id[i + 1][1]); }
  }
  // lan can đặc có ô trang trí, dọc các cạnh của đa giác hoặc đường gấp khúc
  lanCan(P0, y, h, than, vien, kin = true, buoc = 2.2, gon = false) {
    const P = kin ? chuan(P0) : P0; if (!this.ct) return;
    for (let i = 0; i < P.length - (kin ? 0 : 1); i++) {
      const a = P[i], b = P[(i + 1) % P.length], [ux, uz, L] = huong(a, b), u = [ux, uz], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, n = Math.max(1, Math.round(L / buoc)), g = this.d; if (L < .4) continue;
      this.o(mx, y + h * .45, mz, u, L, h * .8, .12, than, false); this.o(mx, y + h - .05, mz, u, L + .1, .12, .24, vien); if (!gon) this.o(mx, y + .06, mz, u, L, .14, .2, vien, false);
      for (let k = 0; k <= n; k++) this.o(a[0] + ux * L * k / n, y + h / 2, a[1] + uz * L * k / n, u, .2, h + .06, .2, vien, false);
      if (gon) continue; for (let k = 0; k < n; k++) for (const s of [1, -1]) { const c = (k + .5) / n * L, w = L / n * .33, nx = uz * s, nz = -ux * s, V = (q, yy) => g.v(a[0] + ux * (c + q) + nx * .085, yy, a[1] + uz * (c + q) + nz * .085, nx, 0, nz, vien), q = [V(-w, y + h * .28), V(-w, y + h * .72), V(w, y + h * .72), V(w, y + h * .28)]; if (s < 0) q.reverse(); g.quad(...q); }
    }
  }
  // lan can sắt/inox/tường rào hoa văn dùng vật liệu rmat (ô id 0..7)
  songSat(a, b, y0, y1, id, buoc = 1.8) {
    if (!this.ct) return; const [ux, uz, L] = huong(a, b), n = Math.max(1, Math.round(L / buoc)), u = (id % 4) / 4, v = 1 - Math.floor(id / 4) * .5, g = this.r;
    for (let i = 0; i < n; i++) { const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = P(i / n), q = P((i + 1) / n), V = (c, y, uu, vv) => g.v(c[0], y, c[1], uz, 0, -ux, { uv: [uu, vv] }); g.quad(V(p, y0, u + .247, v - .496), V(p, y1, u + .247, v - .004), V(q, y1, u + .003, v - .004), V(q, y0, u + .003, v - .496)); }
  }
  // song cửa sổ: thanh đứng và hai thanh ngang
  song(a, b, y0, y1, c, n = 6) { if (!this.ct) return; const [ux, uz, L] = huong(a, b), u = [ux, uz]; for (let i = 0; i <= n; i++) this.o(lerp(a[0], b[0], i / n), (y0 + y1) / 2, lerp(a[1], b[1], i / n), u, .07, y1 - y0, .05, c, false); for (const y of [y0 + .1, (y0 + y1) / 2, y1 - .1]) this.o((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, u, L, .07, .05, c, false); }
  // đèn lồng treo dưới mái: bốn mặt sáng ấm, viền gỗ
  longDen(x, y, z, u, w, h, c) { if (!this.ct) return; this.o(x, y + h / 2 + .04, z, u, w + .1, .08, w + .1, c); for (const [a, b] of [[u[0], u[1]], [-u[0], -u[1]], [u[1], -u[0]], [-u[1], u[0]]]) this.bien('long', x + a * w / 2, y, z + b * w / 2, a, b, w, h); }
  // cây tán tròn: chuỗi "x,z,cỡ" (đềximét so với gốc [x0, z0], cỡ phần trăm)
  trong(x0, z0, L) { if (!this.ct) return; for (let i = 0; i < L.length; i += 3) this.cay.push([x0 + L[i] / 10, z0 + L[i + 1] / 10, L[i + 2] / 100]); }
  // biển: tâm (x, y, z), mặt quay về (nx, nz), rộng w (cao theo tỉ lệ hoặc h); lap: lặp ngang/dọc bằng nhiều ô
  bien(k, x, y, z, nx, nz, w, h) {
    const [u0, v0, u1, v1, ti] = BIEN[k], l = Math.hypot(nx, nz), g = this.s; nx /= l; nz /= l; h ||= w / ti; const ux = -nz, uz = nx; // từ phải sang trái khi nhìn vào mặt biển
    const V = (s, t, u, v) => g.v(x + ux * s * w / 2, y + t * h / 2, z + uz * s * w / 2, nx, 0, nz, { uv: [u, v] });
    g.quad(V(-1, -1, u1, v0), V(-1, 1, u1, v1), V(1, 1, u0, v1), V(1, -1, u0, v0));
  }
  xong() { const g = this.goi(); for (;;) { const r = g.next(); if (r.done) return r.value; } }
  *goi() { // đóng từng lưới, nghỉ sau lưới lớn
    const m = this.K.mat, o = new THREE.Group(); for (const [g, mt, bong] of [[this.w, m.fmat, 1], [this.d, m.dmat, 1], [this.r, m.rmat, 0], [this.s, bienMat, 0], [this.g, m.gmat, 0]]) { if (!g.m) continue; const q = new THREE.Mesh(g.geo(), mt); q.castShadow = !!(this.ct && bong); q.receiveShadow = true; q.matrixAutoUpdate = false; o.add(q); if (this.ct && g.m > 3e4) yield; }
    if (this.them) o.add(this.them()); if (this.cay.length) hangCay(this, o); o.matrixAutoUpdate = false; return o;
  }
}
// Cây trong sân: một InstancedMesh mỗi mốc, chép riêng hình cây (khối tự huỷ hình của mốc khi đi xa) và tắt đổi bản xa để khỏi thêm một mesh nữa.
let hinhCay = null;
const hangCay = (B, o) => {
  const m = CAY?.MO_HINH?.[0]?.gan?.[0]; if (!m) return; if (!hinhCay) { hinhCay = m.geo.clone(); hinhCay.attributes.dl?.array.fill(1e6); }
  const L = B.cay, q = new THREE.InstancedMesh(hinhCay, m.mat, L.length), M = q.instanceMatrix.array; L.forEach(([x, z, s], i) => { const a = B.K.hash(i * 7 + 3, L.length) * PI2, c = Math.cos(a) * s, d = Math.sin(a) * s; M.set([c, 0, -d, 0, 0, s * (.92 + .16 * B.K.hash(i, 11)), 0, 0, d, 0, c, 0, x, 0, z, 1], i * 16); B.cot.push([x, z, .24 * s, 5 * s]); });
  q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); q.matrixAutoUpdate = false; o.add(q);
};
const NHUA = { k: 1 }, CO = { k: 4 }, DA_SAN = { k: 3 }; // loại mặt đất của vật liệu nền
const VANG = C('#d9a63a'), KEM = C('#e6dcc4'), BETONG = C('#a9a69c'), THEP = C('#4a5054'), TRANG = C('#eceae3');

const MOC = [];
// Bản nhẹ tự nhường chỗ khi bản chi tiết đang hiện trong cảnh, dù bên quản lý khối thêm gỡ kiểu nào.
// Lúc bản chi tiết đang hiện thì bỏ qua lệnh gán: lamNong() đọc visible (đang là false) rồi gán lại đúng giá trị đó, nhận vào là bản nhẹ mất hẳn.
const dangHien = o => { for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true; } return false; };
const moc = (id, x, z, r, ve) => {
  let gan = null;
  MOC.push({
    id, x, z, r,
    xa(K) { const B = new Bo(K, 0), g = ve(B); if (g) for (const _ of g); const o = B.xong(); let bat = true; o.name = id + '-xa'; Object.defineProperty(o, 'visible', { get: () => bat && !(gan && dangHien(gan)), set: v => { if (!(gan && dangHien(gan))) bat = v; } }); return o; },
    *gan(K) { const B = new Bo(K, 1), g = ve(B); if (g) yield* g; yield; const o = gan = yield* B.goi(); o.name = id; return { o, rails: B.rails, cot: B.cot, den: B.den }; }, // hàm sinh: mỗi yield là nghỉ sang khung sau
  });
};

// ================= Pháp viện Minh Đăng Quang =================
// Trục u chạy từ cổng (bắc) ra sau (nam). Hai tháp bát giác 9 tầng 37 m phía trước, hai tháp vuông 13 tầng 49 m phía sau, chánh điện bát giác năm lớp mái trên nền cao.
const PV = { tuong: mau('#d8ab84'), tran: C('#d3aa7e'), ngoi: mau('#e6b25c'), than: C('#cd9870'), go: C('#5b2c1e'), chop: C('#6e2c20'), da: C('#cfc8b8'), daXam: C('#8f8d86') };
const chopThap = (B, x, z, y, s) => { // chóp sen đỏ sẫm nhiều tầng, đỉnh vàng
  const P = [[1.1, 0], [1.25, .25], [.8, .55], [.95, .85], [1.0, 1.15], [.55, 1.45], [.35, 1.8], [.62, 2.15], [.66, 2.5], [.3, 2.8], [.24, 3.3], [.42, 3.6], [.36, 3.9], [.12, 4.3], [.02, 5.0]];
  B.tien(x, z, (B.ct ? P : [[.9, 0], [.6, 2.2], [.02, 5]]).map(([r, h]) => [r * s, y + h * s]), B.ct ? 10 : 4, PV.chop);
  if (B.ct) for (let i = 0; i < 6; i++) { const a = i / 6 * PI2; B.dauDao([x + Math.cos(a) * .55 * s, y + 2.7 * s, z + Math.sin(a) * .55 * s], [Math.cos(a), Math.sin(a)], .45 * s, VANG); }
};
// tháp nhiều tầng mái: n cạnh, bán kính lan can R0 -> R1
const thapPV = (B, x, z, n, goc, y0, tang, dh, R0, R1, o = {}) => {
  if (!B.ct) { const k = .86, P = giac(x, z, R0 * k, n, goc), Q = giac(x, z, R1 * k, n, goc), h = y0 + tang * dh; B.luoi(B.w, [P, Q].map((R, j) => [...R, R[0]].map(p => [p[0], j ? h : 0, p[1]])), (i, j) => ({ fa: [i * (n > 4 ? 2 : 5), j * tang, FI.t3, .3], col: mau('#f0d8b8') }), true); }
  for (let i = 0; i < tang; i++) {
    const f = j => lerp(R0, R1, Math.min(1, j / (tang - 1)) ** (o.thon || 1.5)), R = f(i), Rn = i < tang - 1 ? f(i + 1) : R1 * .5, y = y0 + i * dh, loi = giac(x, z, R * (o.loi || .76), n, goc);
    if (B.ct) B.khoi(loi, y, y + dh, { lop: FI.t3, col: PV.tuong, buoc: 3.1, mai: null, va: i === 0, seed: .13 + i * .07 });
    const top = i === tang - 1;
    B.mai(giac(x, z, R + (o.diem || 1.7), n, goc), giac(x, z, top ? .15 : Rn * .985, n, goc), y + dh * .62, y + dh * (top ? 1.5 : 1), { col: PV.ngoi, cong: .45, vuot: o.vuot ?? .75, xoe: .35, m: i > 4 ? 4 : o.m || 6, k: i > 6 ? 1 : 2, tran: PV.tran, nap: 1, diem: PV.go, bo: PV.tran, boW: .22, nb: i > 3 ? 2 : 4, dao: o.dao || .85 });
    if (!B.ct) continue;
    if (!top) B.phang(chuan(giac(x, z, Rn * .99, n, goc)), y + dh - .02, FI.roofC, [.7, .62, .52]);
    if (i) B.lanCan(giac(x, z, R * .97, n, goc), y, .95, PV.than, KEM, true, i > 6 ? 99 : i > 3 ? 4.2 : 2.4, i > 3);
    if (i % 2 === 0) { const Q = chuan(giac(x, z, (R + (o.diem || 1.7)) * .93, n, goc)); Q.forEach((a, k) => { const b = Q[(k + 1) % n], [ux, uz] = huong(a, b); for (const t of n > 4 ? [.5] : [.27, .73]) B.longDen(lerp(a[0], b[0], t), y + dh * .62 - .62, lerp(a[1], b[1], t), [ux, uz], .34, .46, PV.go); }); } // đèn lồng dưới mái, cách một tầng một hàng
    giac(x, z, R * .9, n, goc).forEach(p => B.tru(p[0], p[1], .2, y, y + dh * .66, i ? PV.tran : PV.go, 6, i === 0));
  }
  chopThap(B, x, z, y0 + tang * dh + dh * .42, o.chop || .8);
};
moc('phap-vien-minh-dang-quang', 3870, 55, 142, function* (B) {
  const u = [.287, .958], v = [.958, -.287], goc = Math.atan2(u[1], u[0]), ct = B.ct, G8 = goc + Math.PI / 8, G4 = goc + Math.PI / 4;
  // hai tháp bát giác trước, hai tháp vuông sau
  B.lap([[3889, -26], [3815, -3]], (x, z) => { B.khoi(giac(x, z, 10.6, 8, G8), 0, .9, { col: PV.tuong, mai: FI.roofC }); thapPV(B, x, z, 8, G8, .9, 9, 3.5, 8.7, 5.5); });
  yield;
  B.lap([[3937, 131], [3858, 152]], (x, z) => { B.khoi(cn(x, z, u, 19, 19), 0, .8, { col: PV.tuong }); thapPV(B, x, z, 4, G4, .8, 13, 3.32, 11.6, 9.2, { thon: 2.4, loi: .82, diem: 2.2, m: 8, vuot: .9, dao: .95, chop: .95 }); });

  yield;
  if (ct) { // sân theo ảnh vệ tinh: vườn cỏ, hai lối nhựa hai bên trục, sân đá trước bậc
    B.phang([[3814, -44.2], [3873.8, -66], [3886, -72.3], [3911.6, -51.6], [3920.6, -10], [3927.6, 20], [3945.6, 90], [3959, 149.7], [3846.3, 167.6], [3829.4, 131.8], [3813.4, 100.8], [3798.4, 67.8], [3784.4, 29.9], [3780.8, -5], [3779.8, -34.2]], .03, CO);
    for (const P of [[[3814.5, -44.6], [3827.8, -49.4], [3833, -28], [3841, 2], [3845, 30], [3846, 47], [3852, 68], [3860, 98], [3868, 126], [3862, 138], [3855, 134], [3848, 104], [3843, 84], [3834, 56], [3831, 30], [3826, 4], [3819, -24]], [[3859.4, -61.2], [3872.6, -66], [3877, -40], [3884, -16], [3889, 4], [3899, 28], [3907, 52], [3912, 66], [3919, 90], [3927, 118], [3917, 121], [3909, 96], [3897, 54], [3889, 32], [3877, 4], [3868, -22], [3862, -44]], [[3856, 128], [3868, 125.5], [3914, 113.5], [3927, 117], [3931, 132], [3935, 153.6], [3925.5, 155], [3919, 128], [3866, 142]]]) B.phang(P, .055, NHUA);
    B.phang([[3840, 3], [3877, -9], [3888, 18], [3881, 24], [3852, 32], [3846, 26]], .08, DA_SAN); B.loi([[3845, -53], [3848, -36]], 3.4, .08, DA_SAN); B.loi([[3850, -17], [3854, 0]], 4, .075, DA_SAN); B.loi([[3797, -24], [3806, -9], [3822, -12]], 3, .07, DA_SAN); B.loi([[3796, 24], [3800, 40], [3812, 45]], 2.6, .07, DA_SAN);
    B.trong(3870, 55, [-183, -1076, 113, -714, -601, 86, -136, -1031, 60, 659, 630, 88, -548, -148, 74, -654, 5, 85, -843, -315, 60, -278, -627, 69, 393, -831, 83, -637, 81, 74, 682, 550, 98, -245, 807, 76, 785, 610, 92, 531, -282, 64, 686, 153, 62, -234, -205, 66, 258, -933, 100, -43, -619, 69, 393, -889, 74, 635, -10, 92, 764, 888, 99, 705, 940, 101, -652, 137, 114, -590, 288, 95, -774, -769, 63, -476, -446, 53, -685, -534, 112, -150, -995, 67, -863, -728, 106, -417, 694, 86, -856, -533, 70, -444, 56, 66, 820, 846, 79, 136, -916, 52, -745, -507, 80, -223, -678, 71, -575, -825, 109, -220, -625, 66, -738, -40, 107, 809, 730, 82, -784, -124, 79, -430, 217, 66, -666, -216, 100, 119, -990, 75, 607, 169, 106, 659, 354, 111, 739, 362, 64, 527, -369, 91, -282, 650, 74, 770, 551, 63, -596, -274, 96, 426, -631, 114, 102, -1208, 100, 335, -953, 114]);
  }

  yield;
  // nền chánh điện: sân dưới 3 m, sân trên 6 m
  const nen = cn(3882.5, 90, u, 62, 48), san = cn(3870, 48.5, u, 21, 46), da = [.62, .55, .46];
  const nenO = { lop: FI.blank, col: mau('#b98c68'), mai: FI.roofC, colMai: [.8, .78, .72] };
  B.khoi(san, 0, 3, nenO); B.khoi(nen, 0, 6, { ...nenO, lop: FI.t10, buoc: 4.6, tang: 1.4, col: mau('#c49a78') });
  if (ct) {
    const T = truc(3882.5, 90, u), S = truc(3870, 48.5, u);
    B.lanCan([T(-31, 6.5), T(-31, 24), T(31, 24), T(31, -24), T(-31, -24), T(-31, -6.5)], 6, .95, PV.da, KEM, false, 2.6); B.lanCan([S(-10.5, 8), S(-10.5, 23), S(10.5, 23)], 3, .95, PV.da, KEM, false, 2.6); B.lanCan([S(10.5, -23), S(-10.5, -23), S(-10.5, -8)], 3, .95, PV.da, KEM, false, 2.6);
    B.mai(cn(3882.5, 90, u, 65, 51), cn(3882.5, 90, u, 61.8, 47.8), 4.7, 5.7, { col: PV.ngoi, vuot: .3, xoe: .2, m: 8, k: 1, tran: PV.tran, tranT: 1, diem: PV.go });
  }
  // bậc đá trắng: hai vế lên sân dưới, hai vế lên sân trên, giữa là thảm cỏ và phù điêu
  const Q = truc(3882.5, 90, u), bac = (s, t, w, y0, y1, dai) => { const N = ct ? 14 : 1, h = (y1 - y0) / N; for (let i = 0; i < N; i++) { const p = Q(s + (i + .5) * dai / N, t); B.o(p[0], y0 + (i + 1) * h / 2 - .13, p[1], u, dai / N + .02, (i + 1) * h + .2, w, PV.da); } if (ct) for (const e of [-1, 1]) { const a = Q(s, t + e * (w / 2 + .25)), b = Q(s + dai, t + e * (w / 2 + .25)); B.thanh([a[0], y0 + .5, a[1]], [b[0], y1 + .5, b[1]], .4, 1.1, KEM); } };
  for (const e of [-1, 1]) { bac(-61.4, e * 11.5, 5, 0, 3, 8.2); bac(-37.8, e * 13, 5, 3, 6, 6.8); }
  if (ct) { const p = Q(-59, 0); B.o(p[0], .07, p[1], u, 22, .1, 13, C('#4b7434')); const q = Q(-45.6, 0); B.thanh([Q(-52, 0)[0], .4, Q(-52, 0)[1]], [q[0], 3, q[1]], 8, .5, PV.daXam); const b = Q(-31.1, 0); B.o(b[0], 4.6, b[1], u, .4, 2.6, 12, PV.daXam); }

  yield;
  // chánh điện: tầng trệt cột đỏ sẫm và cửa bàn khoa, năm lớp mái bát giác chồng nhau
  const cx = 3881.5, cz = 95.5, G = r => giac(cx, cz, r, 8, G8);
  B.khoi(G(14.2), 6, 11.2, { lop: FI.chua, col: PV.tuong, buoc: 3.2, mai: null, va: true });
  const L = [[20.6, 10.2, 15.6, 13.0], [17.4, 14.0, 12.6, 16.6], [14.4, 17.5, 9.8, 19.9], [11.6, 20.7, 7.6, 22.9], [9.2, 23.7, .3, 29.2]];
  L.forEach(([r0, y0, r1, y1], i) => {
    B.mai(G(r0), G(r1), y0, y1, { col: PV.ngoi, cong: .4, vuot: 1.0, xoe: .5, m: i > 2 ? 6 : 8, k: i > 2 ? 2 : 3, tran: PV.tran, nap: 1, diem: PV.go, bo: PV.tran, boW: .34, dao: 1.25 });
    if (i < 4) { B.khoi(G(r1 * .99), y1 - .3, L[i + 1][1] + 1.1, { lop: FI.chua, col: PV.tuong, buoc: 3.4, tang: .5, mai: null }); if (ct) B.lanCan(G(r1 * 1.02), y1 - .1, .8, PV.than, KEM); }
  });
  if (ct) for (const p of G(17.4)) B.tru(p[0], p[1], .42, 6, 10.9, PV.go, 10); chopThap(B, cx, cz, 29, 1.05);
  if (ct) giac(cx, cz, 17.4 * Math.cos(Math.PI / 8), 8, goc).forEach(p => B.tru(p[0], p[1], .36, 6, 10.9, PV.go, 10));

  if (ct) G(18.9).forEach((p, i, A) => { const q = A[(i + 1) % 8]; for (const t of [.25, .5, .75]) B.longDen(lerp(p[0], q[0], t), 9.4, lerp(p[1], q[1], t), huong(p, q), .5, .7, PV.go); }); // hàng đèn lồng quanh hiên chánh điện
  yield;
  // bốn tháp góc ba tầng trên nền
  B.lap([[3857, 88], [3902, 75], [3868.5, 122], [3913, 108.5]], (x, z) => { const R = 5.4; for (let i = 0; i < 3; i++) { const y = 6 + i * 3.3, r = R * (1 - i * .2); if (ct || !i) B.khoi(giac(x, z, r * .78, 4, G4), y, y + (ct ? 3.3 : 9.6), { lop: i ? FI.t3 : FI.chua, col: PV.tuong, buoc: 2.6, mai: null, va: !i }); B.mai(giac(x, z, r + 1.3, 4, G4), giac(x, z, i < 2 ? r * .7 : .1, 4, G4), y + 2.2, y + (i < 2 ? 3.3 : 4.6), { col: PV.ngoi, vuot: .7, xoe: .3, m: 6, k: 2, tran: PV.tran, nap: 1, diem: PV.go, bo: PV.tran, dao: .8 }); if (ct && i) B.lanCan(giac(x, z, r * .98, 4, G4), y, .8, PV.than, KEM); } if (ct) chopThap(B, x, z, 17, .5); });

  yield;
  // dãy nhà sau năm tầng giữa hai tháp vuông
  { const x = 3898.5, z = 146, w = 38, d = 15; B.hop(x, z, v, w, d, 0, 18, { lop: FI.school, col: PV.tuong, buoc: 3.8, tang: 5, mai: null });
    for (let i = 1; i < 5; i++) { if (ct) { B.mai(cn(x, z, v, w + 3.4, d + 3.4), cn(x, z, v, w, d), i * 3.6 - .9, i * 3.6 - .1, { col: PV.ngoi, vuot: .35, xoe: .2, m: 8, k: 1, tran: PV.tran, tranT: 1, diem: PV.go }); B.lanCan(cn(x, z, v, w + 2, d + 2), i * 3.6, .9, PV.than, KEM, true, 2.4); } }
    B.mai(cn(x, z, v, w + 5, d + 5), cn(x, z, v, w - 4, d - 6), 16.9, 19.4, { col: PV.ngoi, vuot: .8, xoe: .4, m: 8, k: 2, tran: PV.tran, tranT: 1, diem: PV.go, bo: PV.tran, dao: 1.1 }); B.hop(x, z, v, w - 4.2, d - 6.2, 19.2, 20.6, { lop: FI.chua, col: PV.tuong, tang: .4, buoc: 3.4, mai: null }); B.mai(cn(x, z, v, w - 1, d - 3), [-1, -1, 1, 1].map((e, i) => { const T = truc(x, z, v); return T([-1, 1, 1, -1][i] * (w / 2 - 7), 0); }), 20.2, 24, { col: PV.ngoi, vuot: .9, xoe: .4, m: 8, k: 2, tran: PV.tran, tranT: .4, diem: PV.go, bo: PV.tran, dao: 1.2 }); }

  yield;
  // hành lang có mái hai bên và các nhà vuông
  const hanh = (a, b) => { const [ux, uz, l] = huong(a, b), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, e = [ux, uz], T = truc(x, z, e); if (ct) { B.o(x, .12, z, e, l, .3, 4.2, PV.da); for (let k = 0; k <= Math.round(l / 4); k++) for (const s of [-1, 1]) { const p = T(-l / 2 + k * l / Math.round(l / 4), s * 1.8); B.tru(p[0], p[1], .16, 0, 3.4, PV.go, 6, false); } } B.mai(cn(x, z, e, l, 5.6), [T(-l / 2, 0), T(l / 2, 0), T(l / 2, 0), T(-l / 2, 0)], 3.2, 4.9, { col: PV.ngoi, vuot: 0, m: 1, k: 2, tran: PV.tran, tran0: 0, diem: PV.go }); if (ct) for (let k = 0; k < Math.round(l / 8); k++) { const p = T(-l / 2 + (k + .5) * l / Math.round(l / 8), 0); B.longDen(p[0], 3, p[1], e, .36, .5, PV.go); } if (ct) B.thanh([T(-l / 2, 0)[0], 5, T(-l / 2, 0)[1]], [T(l / 2, 0)[0], 5, T(l / 2, 0)[1]], .3, .3, PV.tran); };
  const dinh = (x, z, w, n = 4, h = 3.6, tang = 2) => { const g = n === 4 ? G4 : goc, R = n === 4 ? w * .7071 : w; if (ct) for (const p of giac(x, z, R * .8, n, g)) B.tru(p[0], p[1], .22, 0, h + .6, PV.go, 8); else B.khoi(giac(x, z, R * .6, n, g), 0, h + .6, { lop: FI.s6, col: PV.tuong, mai: null }); if (ct) { B.khoi(giac(x, z, R * .92, n, g), 0, .45, { col: PV.tuong }); } B.mai(giac(x, z, R + 1, n, g), giac(x, z, tang > 1 && ct ? R * .5 : .1, n, g), h, h + (tang > 1 && !ct ? 3.6 : 1.7), { col: PV.ngoi, vuot: .7, xoe: .3, m: 6, k: 2, tran: PV.tran, nap: 1, diem: PV.go, bo: PV.tran, dao: .8 }); if (ct) B.longDen(x, h - .5, z, [1, 0], .5, .7, PV.go); if (tang > 1 && ct) { B.khoi(giac(x, z, R * .48, n, g), h + 1.5, h + 2.6, { col: PV.tuong, mai: null }); B.mai(giac(x, z, R * .72, n, g), giac(x, z, .1, n, g), h + 2.4, h + 4.6, { col: PV.ngoi, vuot: .6, xoe: .3, m: 6, k: 2, tran: PV.tran, diem: PV.go, bo: PV.tran, dao: .7 }); } if (ct) chopThap(B, x, z, h + (tang > 1 ? 4.4 : 1.6), .36); };
  hanh([3817.5, 9], [3822.5, 32]); hanh([3827, 46], [3840, 84]); hanh([3844, 97], [3850.5, 131]); hanh([3891.5, -13], [3897, 8]); hanh([3901.5, 22], [3914, 61]); hanh([3918.5, 75], [3930, 107]);
  dinh(3824, 39, 11); dinh(3842, 91, 10); dinh(3899, 15, 10); dinh(3916, 68, 11); dinh(3914, 11, 10, 4, 3.6, 1); dinh(3931, 81, 8.5, 4, 3.4, 1); dinh(3827, 103, 9, 4, 3.4, 1); dinh(3796, 18, 9, 4, 5.4, 1); dinh(3849, -26, 9.5);
  // lầu Quan Âm lục giác: cột đỏ, tượng đứng trên đài sen hồng
  dinh(3797, -32, 6.6, 6, 6.8); if (ct) { B.khoi(giac(3797, -32, 6.4, 6, goc), 0, 1.6, { col: mau('#d8cdb6') }); B.tien(3797, -32, [[1.5, 1.6], [1.9, 2.1], [1.2, 2.6], [1.4, 2.9]], 12, C('#c87f8e')); B.tien(3797, -32, [[.75, 2.8], [.85, 3.6], [.6, 5.0], [.55, 5.6], [.25, 5.9], [.32, 6.3], [.05, 6.8]], 10, C('#d8c9a2')); }
  // nhà phụ mái đỏ, nhà khách mái hồng gần cổng
  const phu = (x, z, l, w, h, col, m) => { B.hop(x, z, u, l, w, 0, h, { lop: FI.t6, col: mau('#e2d3bc'), buoc: 3.6, tang: Math.round(h / 3.6), mai: null }); const T = truc(x, z, u), q = Math.max(.1, l / 2 - w / 2); B.mai(cn(x, z, u, l + 1.6, w + 1.6), [T(-q, 0), T(q, 0), T(q, 0), T(-q, 0)], h - .1, h + m, { col, m: 1, k: 1, tran: KEM, diem: KEM }); };
  phu(3816, 62, 24, 7.5, 4, mau('#a8423a'), 2); phu(3918, 31, 17, 6, 4, mau('#a8423a'), 1.8); phu(3921, 47, 8, 8, 4.2, mau('#c14a3e'), 1.8); phu(3900, -65, 28, 19, 7.2, mau('#a97a68'), 3);

  yield;
  // cổng tam quan hai bên, tường rào kem có trụ chạy quanh
  const tru = (x, z, h, s = .9) => { B.o(x, h / 2, z, u, s, h, s, PV.da); if (ct) { B.o(x, h + .1, z, u, s + .35, .25, s + .35, KEM); B.tien(x, z, [[.3, h + .2], [.42, h + .5], [.3, h + .8], [.05, h + 1.15]], 8, PV.da); B.o(x, .4, z, u, s + .3, .9, s + .3, KEM); } B.cot.push([x, z, s * .6, h]); };
  const gc = [3843, -55.5], d = [.94, -.342], GT = truc(gc[0], gc[1], d);
  // nhịp đông rộng 13 m vì hai hẻm trong dữ liệu đường toả ra ngay tại cổng
  for (const [e, c, g] of [[-1, 23, 4.2], [1, 22.6, 6.7]]) for (const [m2, h] of [[-2, 5.4], [-1, 6.8], [1, 6.8], [2, 5.4]]) { if (!ct && Math.abs(m2) === 2) continue; const k = Math.sign(m2) * (Math.abs(m2) > 1 ? g + 3.8 : g), t = c + k, p = GT(e * t, 0); tru(p[0], p[1], h); if (m2 === -1) { const q = GT(e * c, 0); B.o(q[0], 6.3, q[1], d, g * 2, .8, .8, PV.da); if (ct) { B.o(q[0], 5.75, q[1], d, g * 2, .25, .5, KEM); for (const s of [-1, 1]) { const l = GT(e * c + s * g * .5, 0); B.longDen(l[0], 5.2, l[1], d, .5, .66, PV.go); } for (const m of [-1, 1]) B.bien('pv', q[0] - d[1] * -m * .43, 6.3, q[1] + d[0] * -m * .43, d[1] * m, -d[0] * m, 6.2); } } if (ct && (m2 === -2 || m2 === 1)) { const q = GT(e * (t + 1.9), 0); B.o(q[0], 4.9, q[1], d, 3.8, .5, .6, KEM); } }
  { const a = GT(-14.4, 0), b = GT(11.6, 0), gm = GT(-1.4, 0); B.khoi(cn(gm[0], gm[1], d, 26, .7), 0, 1.5, { col: mau('#d9d2c2'), mai: FI.roofC }); if (ct) { B.bien('pv', gc[0] + d[1] * .37, .95, gc[1] - d[0] * .37, d[1], -d[0], 9.5); B.lanCan([a, b], 1.5, .85, PV.da, KEM, false, 2.6); } }
  const rao = (P, buoc = 6) => { if (ct) for (let i = 0; i < P.length - 1; i++) { const [ux, uz, l] = huong(P[i], P[i + 1]), e = [ux, uz], x = (P[i][0] + P[i + 1][0]) / 2, z = (P[i][1] + P[i + 1][1]) / 2; B.o(x, 1.1, z, e, l, 2.2, .24, PV.da); B.rails.push([...P[i], ...P[i + 1], -.5, 2.3]); if (!ct) continue; B.o(x, 2.26, z, e, l, .16, .5, KEM); B.o(x, .35, z, e, l, .5, .36, PV.daXam); const n = Math.max(1, Math.round(l / buoc)); for (let k = 0; k <= n; k++) { const X = P[i][0] + ux * l * k / n, Z = P[i][1] + uz * l * k / n; B.o(X, 1.35, Z, e, .5, 2.7, .5, PV.da); B.o(X, 2.75, Z, e, .7, .16, .7, KEM); B.tien(X, Z, [[.2, 2.8], [.27, 3], [.04, 3.35]], 6, PV.da); } } };
  rao([GT(33.6, 0), [3886, -73], [3912, -52], [3921, -10], [3928, 20], [3946, 90], [3959.6, 150]]); rao([GT(-31.6, 0), [3779.4, -34.5], [3780.4, -5], [3784, 30], [3798, 68], [3813, 101], [3829, 132], [3846, 168]]); rao([[3846, 168], [3925.6, 155.5]]); rao([[3934.6, 154.1], [3959.6, 150]]);
  for (const [x, z] of [[3843, -40], [3868, 20], [3850, 60], [3905, 50], [3880, 60], [3835, 70], [3925, 60], [3890, 122], [3816, -56], [3868, -76], [3812, 0], [3906, 20], [3930, 110], [3820, -49], [3831, -52], [3857, -62], [3871, -67], [3832, -20], [3874, -34], [3838, 8], [3884, 2], [3862, 10], [3850, 36], [3895, 32], [3846, 98], [3916, 96]]) B.den.push([x, z, 20, [255, 206, 140], 1.5]);
  for (const [x, z, r, y] of [[3889, -26, 15, 10], [3815, -3, 15, 10], [3937, 131, 18, 12], [3858, 152, 18, 12], [3881.5, 95.5, 27, 10], [3898.5, 146, 17, 7]]) B.den.push([x, z, r, [255, 196, 118], y]); // hắt lên thân tháp, chánh điện
});

// ================= Trụ sở hành chính thành phố Thủ Đức cũ (Thạnh Mỹ Lợi) =================
moc('tru-so-thu-duc', 4148, 2985, 142, B => {
  const p = [.69, .724], q = [.724, -.69], ct = B.ct, kem = mau('#ecdcae'), ngoi = mau('#e8845a'), trang = C('#f1eee4'), daD = mau('#5c5d62'), xam = C('#8d8b84');
  const mai = { col: ngoi, tran: trang, diem: trang, bo: C('#c96a44'), boW: .24 };
  // nền tròn thấp
  B.khoi(giac(4141, 2979, 41, ct ? 48 : 14, 0), 0, .45, { col: mau('#8a887f'), mai: FI.roofC, colMai: [.5, .5, .49], va: false });
  const day = (cx, cz, L, W, dai, mat) => { // một dãy: thân giữa và hai đầu hồi nhô; mat = hướng mặt tiền theo q
    const T = truc(cx, cz, p), H = 13.4;
    B.hop(cx, cz, p, L, W, 0, H, { lop: FI.t1, col: kem, buoc: 3.4, tang: 4, mai: null, canh: (i, l) => (l < W + 1 ? { lop: FI.blank } : null) }); B.hip(cx, cz, p, L + 2, W + 2.4, H, H + 3.4, { ...mai, thu: .1 });
    for (const e of [-1, 1]) { const o = T(e * (L / 2 + 3.5), 0), QX = truc(o[0], o[1], q);
      B.hop(o[0], o[1], q, dai, 10.5, 0, 4.2, { col: daD, mai: null }); B.hop(o[0], o[1], q, dai - .1, 10.4, 4.2, 15.2, { lop: FI.blank, col: kem, mai: null }); if (ct) { B.hop(o[0], o[1], q, dai + .3, 10.8, 4.05, 4.5, { col: mau('#f1eee4'), mai: FI.roofC }); B.hop(o[0], o[1], q, dai + .3, 10.8, 11.6, 11.9, { col: mau('#f1eee4') }); }
      B.hip(o[0], o[1], q, dai + 3.2, 13.8, 15.2, 18.2, mai); if (ct) B.hip(o[0], o[1], q, dai - 5.5, 5.2, 17.5, 19, { ...mai, bo: null });
      for (const f of [-1, 1]) { const c = QX(f * (dai / 2 + .06), 0); B.bien('cuavom', c[0], 8.6, c[1], q[0] * f, q[1] * f, 4.3, 9.6); if (ct) for (const s of [-3.4, 3.4]) { const w = QX(f * (dai / 2 + .03), s); B.o(w[0], 2.3, w[1], p, 1, 1.7, .08, C('#dfe5e8')); B.o(w[0] + q[0] * f * .04, 2.3, w[1] + q[1] * f * .04, p, .7, 1.4, .08, C('#22303a')); } }
      if (ct) for (const f of [-1, 1]) for (let i = 0; i < 4; i++) for (const y of [5.6, 8.9, 12.4]) { const c = QX(-dai / 2 + 3.6 + i * (dai - 7.2) / 3, f * 5.24); B.o(c[0], y + .8, c[1], q, 1.5, 1.7, .1, C('#dfe5e8')); B.o(c[0] + p[0] * f * .05, y + .8, c[1] + p[1] * f * .05, q, 1.2, 1.4, .1, C('#22303a')); }
    }
    // mặt tiền: khối giữa nhô, hiên cong lợp ngói đỡ bằng cột tròn, cửa sổ hoa sắt trắng
    const g = mat * (W / 2 + 1.2), c = T(0, g); B.hop(c[0], c[1], p, 27, 3, 0, 14.6, { lop: FI.blank, col: kem, colMai: [.85, .82, .74] }); if (ct) B.hop(c[0], c[1], p, 27.6, 3.6, 14.2, 14.7, { col: mau('#f1eee4') });
    const F = (s, d) => T(s, g + mat * (1.5 + d)), nx = -p[1] * mat, nz = p[0] * mat;
    if (ct) {
      for (const s of [-8.4, -2.8, 2.8, 8.4]) { const w = F(s, .02); B.o(w[0], 2.6, w[1], p, 3, 3.8, .1, C('#2a3942')); B.song(F(s + 1.5 * mat, .12), F(s - 1.5 * mat, .12), .7, 4.5, trang, 8); }
      for (const s of [-10, -6.6, 6.6, 10]) { const w = F(s, .02); B.o(w[0], 11, w[1], p, 1.8, 2.9, .1, C('#2a3942')); B.song(F(s + .9 * mat, .12), F(s - .9 * mat, .12), 9.6, 12.4, trang, 5); }
      for (const s of [-12, -8.3, -4.9, 4.9, 8.3, 12]) { const w = F(s, .1); B.tru(w[0], w[1], .24, 9.3, 12.8, C('#b9ab8a'), 8, false); }
      { const w = F(0, .16); B.bien('huy', w[0], 11.4, w[1], nx, nz, 2.5, 2.5); }
    }
    const n = ct ? 12 : 2, vong = (r, y) => Array.from({ length: n + 1 }, (_, i) => { const s = -1 + 2 * i / n, k = F(s * 12.6, .02 + r * (1 - .55 * s * s)); return [k[0], y, k[1]]; });
    B.luoi(B.w, [vong(5.6, 6.1), vong(0, 7.5)], (i, j) => ({ fa: [i * .6, j * 1.4, FI.roofM, .3], col: ngoi }), mat < 0); if (ct) { B.luoi(B.d, [vong(5.6, 5.55), vong(5.6, 6.12)], trang, mat < 0); B.luoi(B.d, [vong(0, 5.55), vong(5.6, 5.55)], trang, mat < 0); for (const s of [-9.6, -3.4, 3.4, 9.6]) { const w = F(s, 4.6 * (1 - .55 * (s / 12.6) ** 2)); B.tru(w[0], w[1], .46, 0, 5.6, C('#c9bb98'), 12); B.o(w[0], .4, w[1], p, 1.2, .8, 1.2, xam); } }
  };
  day(4153, 2965.5, 38, 13.5, 24, -1); day(4124.5, 2995, 29, 13, 22, 1);
  // sân trong: mái trắng thấp, ô mái ngói vuông
  B.hop(4141, 2981, p, 26, 16, 0, 7.5, { lop: FI.strip, col: mau('#e9e6da'), buoc: 4, tang: 2, colMai: [.95, .95, .93] }); B.hip(4146, 2986.5, p, 6, 6, 7.6, 9.4, { ...mai, bo: null });
  // hội trường bầu dục mái ngói cam, hàng cột trắng phía tây bắc
  { const cx = 4087.5, cz = 2940, el = (a, b, n) => Array.from({ length: n }, (_, i) => { const g = i / n * PI2, T = truc(cx, cz, p); return T(Math.cos(g) * a, Math.sin(g) * b); }), n = ct ? 32 : 12;
    B.khoi(el(18.5, 15.5, n), 0, 10, { lop: FI.blank, col: kem, buoc: 5, mai: null }); B.mai(el(20.5, 17.5, n), el(3, 2.6, n), 9.8, 14.2, { col: ngoi, m: 1, k: 1, m0: 1, cong: 0, tran: trang, diem: trang, tranT: .15 }); B.khoi(el(3, 2.6, ct ? 16 : 6), 14, 15, { col: [.8, .8, .78], va: false });
    if (ct) { for (let i = 0; i < 12; i++) { const g = Math.PI * (.62 + i / 11 * .76), T = truc(cx, cz, p), k = T(Math.cos(g) * 25, Math.sin(g) * 21); B.o(k[0], 4, k[1], p, .8, 8, .8, trang); B.cot.push([k[0], k[1], .6, 8]); if (i) { const h = Math.PI * (.62 + (i - 1) / 11 * .76), m = T(Math.cos(h) * 25, Math.sin(h) * 21); B.thanh([m[0], 8.1, m[1]], [k[0], 8.1, k[1]], .8, .5, trang); } } for (let i = 0; i < 16; i++) { const g = i / 16 * PI2, T = truc(cx, cz, p), k = T(Math.cos(g) * 18.6, Math.sin(g) * 15.6); B.tru(k[0], k[1], .35, 0, 9.8, trang, 8, false); } } }
  // hai chòi gác mái ngói ở hai lối vào (đông bắc, tây nam)
  for (const [x, z] of [[4190.5, 2915.6], [4096.4, 3040.1]]) { B.hop(x, z, p, 4, 4, -.3, 3, { lop: FI.blank, col: kem, mai: null }); B.hip(x, z, p, 5.8, 5.8, 3, 4.5, { ...mai, bo: null }); if (ct) for (const [e, w] of [[p, q], [q, p]]) for (const f of [-1, 1]) { B.o(x + e[0] * f * 2.03, 1.75, z + e[1] * f * 2.03, w, 2.5, 1.3, .1, C('#dfe5e8')); B.o(x + e[0] * f * 2.07, 1.75, z + e[1] * f * 2.07, w, 2.2, 1.05, .1, C('#22303a')); } }
  // hành lang mái ngói ra nhà phụ phía đông nam
  B.hip(4192, 3018, p, 34, 5.6, 4.2, 5.8, { ...mai, thu: .1 }); if (ct) { const T = truc(4192, 3018, p); for (let i = 0; i < 8; i++) for (const e of [-1, 1]) { const k = T(-16 + i * 32 / 7, e * 2.1); B.o(k[0], 2.1, k[1], p, .4, 4.2, .4, trang); B.cot.push([k[0], k[1], .35, 4]); } }
  B.hip(4203, 3034, q, 20, 9, 5, 7.4, mai); B.hop(4203, 3034, q, 18, 7, 0, 5, { lop: FI.t1, col: kem, mai: null });
  for (const [x, z, l, w, h] of [[4235, 3040, 24, 13, 7.4], [4209.5, 3064, 18, 13, 7.4]]) { B.hop(x, z, q, l, w, 0, h, { lop: FI.t1, col: kem, tang: 2, mai: null }); B.hip(x, z, q, l + 2, w + 2, h, h + 3.2, mai); }
  // sân đá trước, cột cờ, lan can đá cong; thảm cỏ, đường nhựa nội bộ theo ảnh vệ tinh
  if (ct) {
    B.phang([[4024, 2946], [4082, 2891], [4106, 2869], [4117, 2865], [4125, 2866], [4193, 2933], [4245, 2985], [4247, 2992], [4262, 3030], [4205, 3089], [4178, 3075], [4157, 3086], [4124, 3055], [4066, 2994]], .03, CO);
    for (const P of [[[4089.7, 3027.9], [4122.8, 3059.9], [4155.8, 3091.9], [4160, 3091.6], [4177.3, 3078.5], [4191.1, 3061.3]], [[4085.4, 3032], [4061.7, 2995.2], [4019.1, 2947.5], [4018.3, 2939.8], [4078.8, 2886.7], [4104.3, 2864.3], [4112.6, 2860.3], [4117.5, 2859.7], [4126.9, 2860.5], [4157.3, 2890.9], [4195.4, 2929], [4231.4, 2965], [4248.7, 2982.3], [4252.5, 2988.8], [4252.5, 2994.1], [4251.4, 2997.1], [4222.7, 3031.8]]]) B.loi(P, 7, .055, NHUA);
    B.phang([[4166, 3012], [4174, 3006], [4196, 3030], [4207, 3021], [4224, 3032], [4214, 3054], [4196, 3064], [4172, 3046], [4152, 3026]], .055, NHUA); B.phang([[4098, 2944], [4116, 2938], [4124, 2944], [4108, 2962]], .055, NHUA);
    B.loi([[4066, 2934], [4056, 2937], [4050, 2934]], 4, .08, DA_SAN); B.loi([[4072, 2904], [4070, 2916], [4066, 2930]], 4, .08, DA_SAN); B.loi([[4149, 2898], [4147, 2910], [4152, 2924], [4160, 2934]], 5, .085, DA_SAN); B.loi([[4194, 2962], [4212, 2970], [4224, 2972]], 5, .085, DA_SAN); B.loi([[4070, 2990], [4084, 2991], [4096, 2996]], 5, .085, DA_SAN); B.loi([[4119, 3020], [4125, 3034], [4122, 3044]], 5, .085, DA_SAN);
    B.trong(4148, 2985, [-1142, -375, 89, 786, 676, 56, 1002, 327, 115, 14, 385, 97, -393, 535, 72, -576, -925, 113, -471, -792, 100, -763, -205, 62, -969, -545, 110, -447, -965, 70, -657, -76, 73, -27, 519, 71, 56, 806, 64, -841, -317, 80, -588, 26, 71, 615, -243, 105, -907, -301, 113, -924, -76, 102, 131, -671, 94, -476, -701, 114, 367, -39, 81, -154, 455, 66, -213, 659, 85, 514, -440, 80, -1036, -494, 67, -413, -533, 102, 539, 350, 95, -422, -600, 97, 754, -46, 82, -342, 488, 82, 445, 910, 77, -325, -1164, 113, -1, 754, 84, -546, -165, 99, 228, 922, 62, -803, -8, 64, 811, 234, 105, -1072, -451, 85, -29, -905, 98, 241, 720, 85, 69, 705, 78, 10, 450, 80, 567, -344, 73, 997, 564, 64, -913, -395, 73, -382, -1061, 87, -493, -642, 62, -713, 159, 105, -999, -248, 86, -799, -783, 65, -617, -198, 83, -976, -405, 88]);
    B.phang([[4155, 2938], [4168, 2926], [4182, 2925], [4204, 2952], [4199, 2966], [4182, 2972], [4166, 2952]], .08, DA_SAN); B.phang([[4085, 3004], [4108, 2990], [4122, 3012], [4128, 3022], [4111, 3034], [4096, 3028]], .08, DA_SAN);
    B.tru(4186, 2945, .09, 0, 14, C('#d5d8da'), 6); for (const s of [1, -1]) B.bien('co', 4186 + p[0] * 1.62, 12.5, 2945 + p[1] * 1.62, q[0] * s, q[1] * s, 3, 2);
    const ld = P => B.lanCan(P, 0, 1.05, C('#bdb6a3'), C('#cfc8b4'), false, 1.6), cung = (cx, cz, r, a0, a1) => Array.from({ length: 9 }, (_, i) => { const g = lerp(a0, a1, i / 8); return [cx + Math.cos(g) * r, cz + Math.sin(g) * r]; });
    ld(cung(4176, 2935, 27, -2.9, -1.9)); ld(cung(4176, 2935, 27, -.1, .9)); ld(cung(4141, 2979, 41, -1.35, -1.05)); ld(cung(4141, 2979, 41, -.25, .1));
  }
  if (ct) for (const [x, z] of [[4172, 2932], [4196, 2951], [4100, 3024], [4120, 3024], [4150, 2928], [4206, 2968], [4078, 2994], [4186, 3040]]) { B.tru(x, z, .07, 0, 4.6, C('#3a4044'), 6); B.o(x, 4.7, z, p, .5, .2, .5, C('#3a4044')); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) B.bien('long', x + a * .2, 4.42, z + b * .2, a, b, .4, .4); }
  for (const [x, z] of [[4172, 2934], [4190, 2952], [4110, 3010], [4098, 3022], [4150, 2928], [4206, 2968], [4078, 2994], [4186, 3040]]) B.den.push([x, z, 24, [255, 226, 180], 1.5]);
  for (const [x, z, r, y] of [[4160, 2958, 25, 7], [4117, 3003, 22, 7], [4087.5, 2940, 24, 6], [4150, 2966, 24, 8], [4125, 2995, 20, 8], [4203, 3034, 14, 4]]) B.den.push([x, z, r, [255, 224, 176], y]); // rọi mặt tiền
});

// ================= Trung tâm thương mại =================
const TAM_PIN = C('#18233a'), MAY = C('#c3c6c4');
moc('vincom-thao-dien', 2666, 15, 103, B => {
  const P = [[2564.4, 4.3], [2755.4, -34.3], [2767.6, 25.2], [2576.7, 63.8]], e = [.9802, -.198], n = [.198, .9802], ct = B.ct, H = 28.5, kem = mau('#efece2'), trang = C('#efeee8'), xam = C('#6f7378'), T = (s, t) => [P[3][0] + e[0] * s + n[0] * t, P[3][1] + e[1] * s + n[1] * t]; // s dọc mặt nam từ góc tây, t ra phía đường
  const TT = (s, t) => [P[0][0] + n[0] * s - e[0] * t, P[0][1] + n[1] * s - e[1] * t]; // mặt tây: s từ góc bắc xuống nam, t ra ngoài
  B.khoi(P, 0, 5.6, { lop: FI.s8, col: kem, buoc: 5.4, mai: null });
  B.khoi(P, 5.6, H, { lop: FI.blank, col: kem, buoc: 9, tang: 4, mai: FI.roofC, colMai: [.86, .85, .8] });
  // khối ô cờ trắng xám ánh vàng nhô ra giữa mặt nam
  { const s0 = 56, s1 = 142, c = T((s0 + s1) / 2, .9); B.hop(c[0], c[1], e, s1 - s0, 3, 6.4, H + 1.4, { col: kem, va: false }); const nq = 4, w = (s1 - s0) / nq; for (let i = 0; i < nq; i++) { const k = T(s0 + w * (i + .5), 2.43); B.bien('caro', k[0], (6.4 + H + 1.4) / 2, k[1], n[0], n[1], w, H - 5); }
    const b = T(82, 2.75); if (ct) { B.o(T(82, 2.55)[0], 15.5, T(82, 2.55)[1], e, 20.8, 12.6, .3, xam); } B.bien('qc2', b[0], 15.5, b[1], n[0], n[1], 20, 12); const k = T(80, 3.2); B.bien('vc', k[0], H + 3.6, k[1], n[0], n[1], 40, 5); if (ct) for (let i = 0; i < 9; i++) { const q = T(62 + i * 4.5, 2.9); B.o(q[0], H + 2.4, q[1], e, .14, 4, .14, xam); } }
  // hai phần đầu mặt nam và mặt tây: khung trắng chia ô, kính xám, hộp quảng cáo đứng
  const luoi = (F, s0, s1, u, nn, ads) => { const m = Math.round((s1 - s0) / 8.4), w = (s1 - s0) / m, L = (a, b, y0, y1, d, c) => { const k = F((a + b) / 2, d); B.o(k[0], (y0 + y1) / 2, k[1], u, b - a, y1 - y0, .5, c); };
    const a = F(s0, .05), b = F(s1, .05); B.tuong(b, a, 6, H - 1.2, m, 4, FI.strip, mau('#c9ccca')); if (!ct) return;
    for (let i = 0; i <= m; i++) L(s0 + i * w - .3, s0 + i * w + .3, 5.6, H, .35, trang); for (let j = 0; j <= 4; j++) L(s0, s1, 5.7 + j * 5.6 - .35, 5.7 + j * 5.6 + .35, .3, trang);
    ads.forEach(([i, k, y, h]) => { const c = F(s0 + (i + .5) * w, .72); B.o(F(s0 + (i + .5) * w, .4)[0], y, F(s0 + (i + .5) * w, .4)[1], u, w - 1.1, h + .5, .5, xam); B.bien(k, c[0], y, c[1], nn[0], nn[1], w - 1.6, h); }); };
  luoi(T, 2, 54, e, n, [[1, 'qc4', 17, 18], [2, 'qc3', 17, 18], [4, 'qc1', 11.5, 4.6], [5, 'qc2', 17, 4.6], [4, 'qc2', 22.6, 4.6]]); luoi(T, 144, 192, e, n, [[1, 'qc1', 17, 4.6], [3, 'qc3', 17, 18], [0, 'qc2', 11.5, 4.6], [2, 'qc2', 22.6, 4.6]]); luoi(TT, 2, 58, n, [-e[0], -e[1]], [[4, 'qc3', 17, 18], [5, 'qc4', 17, 18], [1, 'qc1', 17, 4.6]]);
  if (ct) {
    // mái hiên, gờ mái, sảnh kính
    const c = T(96, 1.5); B.o(c[0], 5.9, c[1], e, 188, .35, 3, trang); B.o(T(30, .3)[0], H + .5, T(30, .3)[1], e, 58, 1.3, .7, trang); B.o(T(168, .3)[0], H + .5, T(168, .3)[1], e, 52, 1.3, .7, trang); B.o(TT(30, .3)[0], H + .5, TT(30, .3)[1], n, 60, 1.3, .7, trang);
    for (let i = 0; i < 22; i++) { const q = T(4 + i * 8.7, .45); B.o(q[0], 2.9, q[1], e, .4, 5.8, .4, C('#c9c5ba')); B.cot.push([q[0], q[1], .35, 5.8]); }
    // mái: tôn xanh rêu nhạt, máy lạnh, tấm pin như ảnh vệ tinh
    const ton = (P, y) => { B.phang(P, y, FI.roofT, mau('#a9c0ae')); }; ton([[2590, 14], [2614, 9], [2618, 24], [2652, 17], [2657, 44], [2597, 56]], H + .9); ton([[2715, -17], [2741, -22], [2747, 12], [2722, 17]], H + .9);
    for (const [x, z, l, w, nx, nz] of [[2627, 40, 42, 20, 12, 5], [2692, 0, 26, 24, 7, 8], [2688, 32, 26, 22, 7, 7]]) B.dan(x, z, e, l, w, nx, nz, H + 1.3, [l / nx - .3, .16, w / nz - .5], TAM_PIN); B.dan(2690, 15, e, 26, 9, 8, 2, H, [2.4, 1.9, 2.4], MAY); B.dan(2664, 25, e, 14, 26, 4, 7, H, [2.2, 1.6, 2], MAY, .3); B.dan(2735, 22, e, 34, 7, 9, 2, H, [2, 1.5, 1.8], MAY, .35); B.hop(2668, -6, e, 9, 7, H, H + 4, { col: kem, va: false }); B.hop(2706, 20, e, 8, 8, H, H + 3.6, { col: kem, va: false });
    for (let i = 0; i < 5; i++) { const q = [lerp(P[0][0], P[1][0], (i + .5) / 5), lerp(P[0][1], P[1][1], (i + .5) / 5)]; B.o(q[0] - n[0] * .1, 17, q[1] - n[1] * .1, e, .5, 23, .5, trang); }
  }
  for (let i = 0; i < 7; i++) { const q = T(14 + i * 28, 7); B.den.push([q[0], q[1], 14, [255, 240, 214], 5]); }
});

moc('mega-market-an-phu', 2916, 268, 145, B => {
  const ct = B.ct, e = [.983, -.184], n = [.184, .983], P = [[2950.4, 205.6], [2833.1, 226.5], [2854.2, 319.8], [2970.4, 294.1]], kem = mau('#e9e6dc'), xanh = C('#1f56a8'), trang = C('#e9eae6'), thep = C('#3a4650');
  B.khoi(P, 0, 10.6, { lop: FI.ton, col: kem, buoc: 5, tang: 1, mai: FI.roofT, colMai: [.98, .97, .93] }); B.khoi(P.map(([x, z]) => [lerp(2902, x, 1.004), lerp(262, z, 1.004)]), 10.2, 11.6, { lop: FI.ton, col: mau('#dcdedb'), buoc: 5, mai: null, va: false });
  // dải xanh chạy quanh và chân tường xám
  if (ct) { const Q = chuan(P); Q.forEach((a, i) => { const b = Q[(i + 1) % 4], [ux, uz, l] = huong(a, b); B.o((a[0] + b[0]) / 2 + uz * .1, 8.9, (a[1] + b[1]) / 2 - ux * .1, [ux, uz], l + .3, 1.1, .16, xanh); B.o((a[0] + b[0]) / 2 + uz * .1, .6, (a[1] + b[1]) / 2 - ux * .1, [ux, uz], l + .3, 1.2, .2, C('#8d8f8e')); }); }
  // mái đón khung thép lớn phía bắc, lợp tôn vàng đất, phủ tấm pin
  { const x = 2866, z = 202, l = 90, w = 34; B.mai(cn(x, z, e, l, w), [-1, 1, 1, -1].map((s, i) => truc(x, z, e)(s * l / 2, 0)), 7.6, 9.2, { lop: FI.roofT, col: mau('#b39c7c'), cong: 0, m: 1, k: 1, tran: C('#8f8a80'), tranT: 1, diem: xanh, day: .3, tran0: 0 });
    if (ct) { const T = truc(x, z, e); for (let i = 0; i < 8; i++) for (const t of [-15.5, 0, 15.5]) { if (!t && (i === 0 || i === 7)) continue; const c = T(-43 + i * 86 / 7, t); B.o(c[0], 3.7, c[1], e, .36, 7.4, .36, xanh); B.o(c[0], .5, c[1], e, .8, 1, .8, C('#d9c53a')); B.cot.push([c[0], c[1], .45, 7]); } for (let i = 0; i < 8; i++) { const a = T(-43 + i * 86 / 7, -16.5), b = T(-43 + i * 86 / 7, 16.5), m = T(-43 + i * 86 / 7, 0); B.thanh([a[0], 7, a[1]], [b[0], 7, b[1]], .2, .3, thep); for (const q of [a, b]) for (let k = 0; k < 5; k++) { const A = lerp(0, 1, k / 5), D = lerp(0, 1, (k + 1) / 5), p0 = [lerp(q[0], m[0], A), k % 2 ? 7.9 + A * .9 : 7, lerp(q[1], m[1], A)], p1 = [lerp(q[0], m[0], D), k % 2 ? 7 : 7.9 + D * .9, lerp(q[1], m[1], D)]; B.thanh(p0, p1, .1, .1, thep); } }
      const day2 = (s, y) => { for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) { const t0 = 3 + j * 3.2, c = T(-40 + i * 80 / 25, s * (t0 + 1.4)), y1 = lerp(9.2, 7.6, (t0 + 1.4) / 17) + .14; B.o(c[0], y1, c[1], e, 2.9, .1, 2.9, TAM_PIN); } }; day2(1); day2(-1); } }
  // khối sảnh kem đầu tây mái đón, bảng tên lớn trên khung
  B.hop(2809.6, 204.85, n, 32, 6.2, 0, 4.4, { lop: FI.s8, col: kem, buoc: 4.2, mai: null }); B.hop(2809.6, 204.85, n, 32, 6.2, 4.4, 8.6, { lop: FI.ton, col: kem, buoc: 5, mai: FI.roofT, colMai: [.95, .92, .82] }); if (ct) { B.hop(2809.6, 204.85, n, 32.5, 6.7, 5.2, 6.6, { col: mau('#1f56a8'), mai: FI.roofC, va: false }); }
  { const c = [2872, 219.8]; if (ct) { B.o(c[0], 14.6, c[1] - .02, e, 17, 5.4, .4, trang); for (const s of [-7, 0, 7]) B.o(c[0] + e[0] * s, 11.8, c[1] + e[1] * s + .5, e, .25, 6, .25, thep); } B.bien('mm', c[0] - n[0] * .24, 14.6, c[1] - n[1] * .24, -n[0], -n[1], 16.4, 4.2); B.bien('mm', 2972, 14, 249, .98, -.2, 16, 3.2); if (ct) B.o(2971.4, 14, 249.1, [.2, .98], 16.6, 3.8, .4, trang); }
  // cửa vào dưới mái đón: kính, bảng quảng cáo dọc mặt bắc
  if (ct) { const [ux, uz] = huong(P[1], P[0]), F = (s, d) => [P[1][0] + ux * s + uz * d, P[1][1] + uz * s - ux * d]; for (let i = 0; i < 6; i++) { const c = F(8 + i * 11, .12); B.bien(['qc1', 'qc2', 'qc1', 'qc2', 'qc1', 'qc2'][i], c[0], 3, c[1], uz, -ux, 7.6, 4); } const a = F(78, .1), b = F(110, .1); B.tuong(b, a, .1, 4.6, 6, 1, FI.s1, kem); const m = F(94, 1.6); B.o(m[0], 4.9, m[1], [ux, uz], 33, .3, 3.4, xanh);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const c = [lerp(2850, 2955, (i + .5) / 6) + j * 3.4, lerp(235, 215, (i + .5) / 6) + 6 + j * 16.5]; B.o(c[0], 10.75, c[1], e, 2, .3, 1.4, C('#8f9a9c')); } B.dan(2862, 300, e, 5, 16, 1, 5, 10.6, [3.6, 1.8, 2.2], MAY); B.dan(2935, 258, e, 8, 8, 2, 2, 10.6, [2.6, 1.8, 2.4], MAY); }
  // ba nhà kho, nhà xe quanh sân
  const kho = (P, h, m, col, lop = FI.ton) => { const Q = chuan(P), [ux, uz, l] = huong(Q[0], Q[1]), w = huong(Q[1], Q[2])[2], cx = Q.reduce((s, p) => s + p[0], 0) / 4, cz = Q.reduce((s, p) => s + p[1], 0) / 4, dai = l > w; const u = dai ? [ux, uz] : [-uz, ux], L = Math.max(l, w), W = Math.min(l, w); B.hop(cx, cz, u, L, W, 0, h, { lop, col: kem, buoc: 5, mai: null }); B.hip(cx, cz, u, L + 1, W + 1.2, h - .05, h + m, { lop: FI.roofT, col, thu: 0, tran: trang, diem: trang }); };
  kho([[2944.2, 185.9], [3004.2, 175.1], [2999.9, 151.1], [2939.9, 161.9]], 6.4, 1.8, mau('#c9b48e')); kho([[3009.2, 198.6], [2983.3, 203.6], [2990.6, 240], [3016, 235]], 7.6, 2, mau('#7fa0d8')); kho([[3016, 235.4], [2990.6, 240.4], [3000.6, 297.7], [3022.5, 292.8]], 7.4, 2, mau('#f2f1ea')); kho([[2846.6, 376.5], [2882.3, 368.9], [2876.8, 343.1], [2842, 350]], 6.4, 1.6, mau('#f2f1ea')); kho([[2917.6, 319.5], [2955.4, 312], [2952.8, 298.8], [2915, 306.4]], 4.6, 1, mau('#efece0'));
  // vạch bãi xe
  if (ct) for (const [x, z] of [[2977, 215], [2982, 240], [2987, 265]]) for (let i = 0; i < 9; i++) B.o(x + n[0] * (i * 2.6 - 10), .05, z + n[1] * (i * 2.6 - 10), e, 4.8, .06, .12, C('#dcdcd4'));
  for (const [x, z] of [[2830, 205], [2866, 202], [2900, 196], [2978, 230], [2985, 270], [2925, 330]]) B.den.push([x, z, 22, [235, 240, 255], 1.5]);
});

moc('estella-place', 3507, 82, 85, B => {
  const ct = B.ct, e = [.978, -.2085], n = [-.2085, -.978], O = [3425.2, 72.3], T = (s, t) => [O[0] + e[0] * s + n[0] * t, O[1] + e[1] * s + n[1] * t]; // s dọc mặt bắc (đường song hành), t ra ngoài
  const go = C('#84603f'), tran = C('#d9b98a'), toi = mau('#4a4b4e'), kem = mau('#d9d2c4'), xanh = C('#3f6a2c');
  // đế góc bo tròn: hai góc phía đường
  const vong = (t, r = 11) => { const P = [], W = 157.4; for (let i = 0; i <= (ct ? 8 : 3); i++) { const a = i / (ct ? 8 : 3) * Math.PI / 2; P.push(T(r + t * 0 - Math.cos(a) * (r + t), -r + Math.sin(a) * (r + t))); } for (let i = 0; i <= (ct ? 8 : 3); i++) { const a = Math.PI / 2 - i / (ct ? 8 : 3) * Math.PI / 2; P.push(T(W - r + Math.cos(a) * (r + t), -r + Math.sin(a) * (r + t))); } P.push(T(W + t * .4, -53), T(-t * .4 + .5, -53)); return P; };
  const H = 23.6; B.khoi(vong(-3.2), 0, 11.4, { lop: FI.s7, col: kem, buoc: 5, tang: 2, mai: null }); B.khoi(vong(0), 11.4, H - 3.8, { lop: FI.ton, col: toi, buoc: 3, mai: null, va: false, duoi: tran }); B.khoi(vong(.4), H - 3.8, H, { lop: FI.glassB, col: kem, buoc: 4.6, mai: FI.roofC, colMai: [.62, .62, .58], va: false, duoi: tran }); // duoi: trần dưới phần nhô, đủ bốn phía
  const dai = (t, y0, y1, c, t0) => { const A = vong(t), I = vong(t0), N = A.length; for (let i = 0; i < N; i++) { const a = A[i], b = A[(i + 1) % N], [ux, uz, l] = huong(a, b); if (l < .1 || i === N - 2) continue; const V = (p, y, nx, ny, nz) => B.d.v(p[0], y, p[1], nx, ny, nz, c), s = Math.sign((T(78, 50)[0] - a[0]) * uz - (T(78, 50)[1] - a[1]) * ux) || 1; let q = [V(a, y0, uz, 0, -ux), V(a, y1, uz, 0, -ux), V(b, y1, uz, 0, -ux), V(b, y0, uz, 0, -ux)]; B.d.quad(...q); const j = (i + 1) % N, k = I[i], m = I[j]; B.d.quad(V(a, y1, 0, 1, 0), V(k, y1, 0, 1, 0), V(m, y1, 0, 1, 0), V(b, y1, 0, 1, 0)); B.d.quad(V(a, y0, 0, -1, 0), V(b, y0, 0, -1, 0), V(m, y0, 0, -1, 0), V(k, y0, 0, -1, 0)); } };
  // hai dải ban công trồng cây (vòng cả mặt tây), trần gỗ, băng gỗ trên cùng
  dai(1.6, 5.3, 6, tran, -3.4); dai(2.2, 10.9, 11.6, tran, -3.4); if (ct) { dai(1.5, 6, 6.9, xanh, .4); dai(2.1, 11.6, 12.4, xanh, .8); } dai(1.7, H - .5, H + .9, go, -.5); dai(1, H - 4.4, H - 3.7, go, -.2);
  if (ct) {
    const A = vong(.12); for (let i = 0; i < A.length; i++) { if (i === A.length - 2) continue; const a = A[i], b = A[(i + 1) % A.length], [ux, uz, l] = huong(a, b), k = Math.max(1, Math.round(l / 1.5)); for (let j = 0; j < k; j++) { if (B.K.hash(i * 97 + j, 7) < .28) continue; const s = (j + .5) / k, h = 3 + B.K.hash(i * 31 + j, 5) * 4.6; B.o(lerp(a[0], b[0], s) + uz * .1, 19.6 - h / 2, lerp(a[1], b[1], s) - ux * .1, [ux, uz], .3, h, .4, go, false); } }
    const C1 = vong(-1.8); for (let i = 0; i < C1.length; i++) { if (i === C1.length - 2) continue; const a = C1[i], b = C1[(i + 1) % C1.length], [, , l] = huong(a, b), k = Math.max(1, Math.round(l / 9)); for (let j = 0; j < k; j++) { const s = j / k, x = lerp(a[0], b[0], s), z = lerp(a[1], b[1], s); B.tru(x, z, .42, 0, 10.9, C('#cfc9bc'), 10); } }
    for (const [k, s, y, w] of [['qc1', 26, 16, 13], ['qc2', 42, 16, 13], ['qc1', 118, 16, 13], ['qc2', 100, 16, 13]]) { const c = T(s, .9); B.o(T(s, .5)[0], y, T(s, .5)[1], e, w + .5, w * .6 + .5, .5, C('#2a2b2d')); B.bien(k, c[0], y, c[1], n[0], n[1], w); }
    // sân thượng: hai sân quần vợt, bồn cây
    B.phang([[3482, 66], [3517, 58.5], [3524, 90], [3489, 97]], H + .08, C('#5f8a54')); for (const o of [[3500, 70.5], [3505, 86.5]]) { const V = [.978, -.2085]; for (const s of [-1, 1]) { B.o(o[0] + V[1] * -s * 5.4, H + .12, o[1] + V[0] * s * 5.4, V, 23.7, .05, .09, TRANG); B.o(o[0] + V[0] * s * 11.8, H + .12, o[1] + V[1] * s * 11.8, V, .09, .05, 10.9, TRANG); } B.o(o[0], H + .5, o[1], V, .06, .95, 11.6, C('#30363a')); }
    const Q = [[3481, 65], [3518, 57], [3525, 91], [3488, 98.5]]; Q.forEach((a, i) => B.songSat(a, Q[(i + 1) % 4], H, H + 3.2, 6, 3)); for (const [x, z, l] of [[3528, 74, 20], [3479, 84, 14]]) B.o(x, H + .7, z, n, l, 1.4, 2, xanh);
  }
  { const c = T(74, 2.5); B.bien('es', c[0], H + 2.4, c[1], n[0], n[1], 26, 3.4); if (ct) for (let i = 0; i < 6; i++) { const q = T(62 + i * 4.8, 2.1); B.o(q[0], H + 1.6, q[1], e, .12, 2.4, .12, THEP); } }
  for (let i = 0; i < 6; i++) { const q = T(12 + i * 27, 4); B.den.push([q[0], q[1], 13, [255, 220, 170], 5]); }
});

// ================= Trường quốc tế, bệnh viện =================
const NGOI_CAM = mau('#e08a5c'), LK = C('#5d6f78');
// một dãy lớp học: tường kem, cửa vòm, mái ngói bốn dốc, gờ sàn trắng từng tầng
const dayNha = (B, cx, cz, u, l, w, h, tang, o = {}) => {
  B.hop(cx, cz, u, l, w, 0, h, { lop: o.lop ?? FI.t10, col: o.col || mau('#ece0c4'), buoc: o.buoc || 3.8, tang, mai: o.phang ? FI.roofC : null, seed: o.seed });
  if (B.ct) for (let i = 1; i < tang; i++) B.hop(cx, cz, u, l + .5, w + .5, h * i / tang - .14, h * i / tang + .14, { col: o.go || mau('#f4f1e8'), va: false });
  if (!o.phang) B.hip(cx, cz, u, l + 2, w + 2, h - .05, h + (o.cao || 3), { col: o.ngoi || NGOI_CAM, tran: TRANG, diem: TRANG, bo: B.ct ? C('#b9643c') : null, boW: .22, thu: o.thu });
};
// mái bạt căng trắng: các đỉnh cao D, mép P võng giữa hai chân
const bat = (B, cx, cz, u, l, w, y0, y1, dinh = 1) => {
  const n = B.ct ? 16 : 6, m = B.ct ? 8 : 4, T = truc(cx, cz, u), R = []; for (let j = 0; j <= m; j++) { const h = []; for (let i = 0; i <= n; i++) { const s = i / n, t = j / m, a = Math.abs(Math.cos(Math.PI * s * dinh)) , b = Math.abs(2 * t - 1), k = Math.max(0, 1 - Math.hypot((s * dinh % 1 - .5) * 2, 2 * t - 1)), p = T((s - .5) * l * (1 - .1 * (1 - b * b)), (t - .5) * w * (1 - .12 * (1 - a * a) * 1)); h.push([p[0], y0 + (y1 - y0) * k ** 1.5 + .5 * a * b, p[1]]); } R.push(h); }
  B.luoi(B.d, R, C('#f3f1ea'), true); if (!B.ct) return; B.luoi(B.d, R.map(h => h.map(p => [p[0], p[1] - .06, p[2]])), C('#d9d8d2'));
  for (let i = 0; i <= dinh; i++) for (const e of [-1, 1]) { const p = T((i / dinh - .5) * l, e * w / 2); B.tru(p[0], p[1], .12, 0, y0 + .5, C('#dfe2e2'), 6); } for (let i = 0; i < dinh; i++) { const p = T(((i + .5) / dinh - .5) * l, 0); B.tru(p[0], p[1], .14, 0, y1 + .8, C('#dfe2e2'), 6); }
};
const san = (B, P, c, y = .06) => { if (B.ct) B.phang(P, y, C(c)); };

moc('truong-quoc-te-anh-1', 1672, -985, 163, B => {
  const u = [-.628, .778], v = [.778, .628], ct = B.ct;
  // dãy dài sát hẻm phía đông, hai cánh vươn về phía đường Nguyễn Văn Hưởng, nhà thể thao phía nam
  dayNha(B, 1703.5, -999, u, 64, 14.4, 12.6, 3); dayNha(B, 1709, -1032, v, 40, 14.6, 12.4, 3, { seed: .6 }); dayNha(B, 1675, -974, v, 27, 14.8, 12.4, 3, { seed: .2 }); dayNha(B, 1665, -956.5, v, 32.4, 20.4, 9, 2, { cao: 4.2, seed: .8 });
  if (ct) { // sảnh cột trắng và hành lang gạch đỏ
    for (const [x, z, n] of [[1693, -1008, 9]]) for (let i = 0; i < n; i++) { const p = [x + u[0] * (i * 4.2 - 16) - v[0] * 1.6, z + u[1] * (i * 4.2 - 16) - v[1] * 1.6]; B.tru(p[0], p[1], .28, 0, 4, TRANG, 8); } { const a = truc(1693 - v[0] * .4, -1008 - v[1] * .4, u); const p = a(1, 0); B.o(p[0], 4.15, p[1], u, 40, .3, 3, C('#b4543c')); }
    B.hip(1682, -990, v, 9, 9, 9.4, 12.6, { col: NGOI_CAM, tran: TRANG, diem: TRANG }); B.hop(1682, -990, v, 7.4, 7.4, 0, 9.4, { lop: FI.t10, col: mau('#ece0c4'), buoc: 3.6, tang: 2, mai: null });
  }
  bat(B, 1639, -979, [.405, -.914], 26, 15, 5, 9.4, 2); san(B, cn(1664.7, -1009.9, u, 46, 22), '#4d7a34'); // sân bóng nhỏ cạnh dãy lớp, sân bóng lớn trong khúc cua
  if (ct) { const P = [[1613, -962], [1649, -935], [1610, -884], [1600, -883], [1586, -896], [1579.5, -910], [1584.6, -927]]; B.phang(P, .05, C('#557f3c')); const T = truc(1612.5, -924, u), v2 = (s, t, l, w) => { const p = T(s, t); B.o(p[0], .075, p[1], u, l, .03, w, TRANG, false); }; for (const e of [-1, 1]) { v2(0, e * 18, 54, .12); v2(e * 27, 0, .12, 36); v2(e * 20, 0, .12, 18); for (const k of [-1, 1]) v2(e * 23.5, k * 9, 7, .12); const g = T(e * 27.2, 0); for (const k of [-1.8, 1.8]) { const q = T(e * 27.2, k); B.o(q[0], 1, q[1], u, .1, 2, .1, TRANG, false); } B.o(g[0], 2.05, g[1], u, .1, .1, 3.7, TRANG); } v2(0, 0, .12, 36); }
  // cầu đi bộ mái trắng qua đường sang cơ sở kia
  { const a = [1614, -884], b = [1583, -851], [ux, uz, l] = huong(a, b), e = [ux, uz], T = truc((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, e), c = T(0, 0); B.o(c[0], 5.35, c[1], e, l, .5, 3, C('#d8d8d2')); B.o(c[0], 8.3, c[1], e, l + 2, .2, 3.6, C('#f2f1ec')); if (ct) { for (const s of [-1.4, 1.4]) { B.songSat(T(-l / 2, s), T(l / 2, s), 5.6, 6.8, 1, 2); for (let i = 0; i <= 8; i++) { const p = T(-l / 2 + i * l / 8, s); B.o(p[0], 6.9, p[1], e, .14, 2.8, .14, TRANG); } } for (const s of [-l / 2 + 1, l / 2 - 1]) { const p = T(s, 0); B.o(p[0], 2.55, p[1], e, .8, 5.1, 1.4, C('#c9c8c2')); B.cot.push([p[0], p[1], .8, 5]); } }
    const h = [[1666, -938], [1617, -887]], [wx, wz, L] = huong(h[0], h[1]), m = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2]; B.o(m[0], 3.3, m[1], [wx, wz], L, .16, 3.4, C('#f2f1ec')); if (ct) for (let i = 0; i <= 14; i++) for (const s of [-1.4, 1.4]) { const p = truc(m[0], m[1], [wx, wz])(-L / 2 + i * L / 14, s); B.o(p[0], 1.6, p[1], [wx, wz], .12, 3.2, .12, TRANG); } }
  // tường rào thấp có song dọc đường, biển tên
  { const L = (x, z) => [x + 12.1 * .784, z + 12.1 * .62], a = L(1655, -1038.2), b = L(1628, -1004.4), c = L(1612.6, -983.8), d = L(1576, -936.6); // phía trong vỉa hè của chiều đường sát trường (đường đôi, tim hai chiều cách nhau 8 m)
    for (const [p, q] of [[a, b], [c, d]]) { const [ux, uz, l] = huong(p, q); B.o((p[0] + q[0]) / 2, .45, (p[1] + q[1]) / 2, [ux, uz], l, .9, .24, C('#d9cfb8')); B.songSat(p, q, .9, 2.4, 0); B.rails.push([...p, ...q, -.5, 2.4]); } if (ct) { const m = L(1618.4, -991.6), [ux, uz] = huong(b, c); B.o(m[0] + uz, 1.25, m[1] - ux, [ux, uz], 9, 2.9, .4, C('#efe9da')); for (const k of [1, -1]) B.bien('bis', m[0] + uz * (1 + .22 * k), 1.75, m[1] - ux * (1 + .22 * k), uz * k, -ux * k, 8, 1); } }
  for (const [x, z] of [[1640, -975], [1670, -1010], [1600, -890]]) B.den.push([x, z, 19, [255, 236, 205], 1.5]);
});

moc('truong-quoc-te-anh-2', 1548, -870, 99, B => {
  const x1 = [1, 0], ct = B.ct, tr = mau('#efeee8');
  // khối trắng cong bên tây, băng cửa sổ ngang
  const P = [[1515.5, -862], [1521, -867], [1533, -870], [1540, -866], [1536.5, -846], [1539, -838], [1539, -822], [1518.5, -822], [1515.5, -845]]; B.khoi(P, 0, 15.4, { lop: FI.strip, col: tr, buoc: 4.4, tang: 4, colMai: [.96, .96, .93] }); if (ct) { B.khoi(P.map(([x, z]) => [lerp(1526, x, 1.02), lerp(-846, z, 1.015)]), 15.1, 16.2, { col: tr, va: false, colMai: [.96, .96, .93] }); B.dan(1527, -830, x1, 18, 8, 5, 2, 16.2, [2.4, 1.6, 2], MAY); }
  // khối chính: mái dốc đỏ sẫm, nhà đa năng mái kem
  const Q = [[1545, -857], [1568, -857], [1602, -832], [1590, -820], [1545, -820]]; B.khoi(Q, 0, 13.6, { lop: FI.t5, col: tr, buoc: 4, tang: 4, colMai: [.55, .3, .27] }); B.hip(1557, -834, [0, 1], 27, 23, 13.6, 16, { lop: FI.roofT, col: mau('#ece6cc'), thu: 0, tran: TRANG, diem: TRANG }); { const O = [[1569, -858], [1603.5, -832], [1590, -819], [1569, -819]]; B.mai(O, O.map(([x, z]) => [lerp(1581, x, .5), lerp(-833, z, .5)]), 13.5, 15.6, { lop: FI.roofT, col: mau('#a6453e'), cong: 0, m: 1, k: 1, tran: TRANG, diem: TRANG }); B.phang(O.map(([x, z]) => [lerp(1581, x, .5), lerp(-833, z, .5)]), 15.6, FI.roofT, mau('#a6453e')); }
  bat(B, 1541, -883, [1, 0], 32, 20, 6, 10.5, 2); // mái bạt rêu nhạt sân trước
  // sân có mái xanh dương và hai mái trắng phía bắc, dãy lớp phụ
  const maiSan = (x, z, l, w, h, c) => { B.hip(x, z, x1, l, w, h, h + 1.6, { lop: FI.roofT, col: mau(c), thu: 0, tran: C('#b9bcbc'), diem: TRANG }); if (ct) for (const s of [-1, 0, 1]) for (const t of [-1, 1]) { B.tru(x + s * (l / 2 - .5), z + t * (w / 2 - .5), .17, 0, h, C('#d9dcdc'), 6); } };
  maiSan(1517, -944, 34, 24, 8, '#3a6be0'); maiSan(1505, -921, 22, 15, 6.4, '#f4f3ee'); maiSan(1533, -921, 24, 15, 6.4, '#f4f3ee'); B.hop(1526, -901, x1, 27, 16, 0, 11, { lop: FI.t5, col: tr, tang: 3, colMai: [.8, .74, .7] });
  if (ct) { B.o(1572, 1.25, -866, [.783, .622], 9, 2.9, .4, C('#efe9da')); for (const k of [1, -1]) B.bien('bis', 1572 + .622 * .22 * k, 1.75, -866 - .783 * .22 * k, .622 * k, -.783 * k, 8, 1); }
  for (const [x, z] of [[1541, -883], [1575, -868], [1517, -944]]) B.den.push([x, z, 19, [255, 236, 205], 1.5]);
});

moc('truong-quoc-te-anh-mam-non', 1757, -613, 49, B => {
  const ct = B.ct, tr = mau('#f1efe8'), u = [.62, .785], v = [.785, -.62];
  // khối dài mái trắng phía tây nam, khối bậc thang quanh sân trong, hai mái bạt hình sao
  B.hop(1731, -607, u, 48, 15, 0, 12.4, { lop: FI.t5, col: tr, tang: 3, buoc: 4, mai: null }); B.hip(1731, -607, u, 49.4, 16.6, 12.3, 14.2, { lop: FI.roofT, col: mau('#f6f5f0'), thu: 0, tran: TRANG, diem: TRANG });
  B.hop(1767, -610, u, 26, 13, 0, 12, { lop: FI.strip, col: tr, tang: 3, buoc: 4, colMai: [.93, .93, .9] }); B.hop(1744, -633, v, 26, 9, 0, 9, { lop: FI.t5, col: tr, tang: 2, buoc: 4, colMai: [.93, .93, .9] }); B.hop(1757, -590, v, 20, 9, 0, 9, { lop: FI.strip, col: tr, tang: 2, buoc: 4, colMai: [.93, .93, .9] });
  B.hop(1781.5, -585.5, [.885, -.465], 17.5, 9, 0, 6, { lop: FI.t5, col: tr, tang: 1, colMai: [.98, .97, .94] }); if (ct) { B.dan(1767, -610, u, 22, 9, 6, 2, 12, [2, 1.5, 2], MAY, .3); san(B, cn(1750, -613, u, 20, 14), '#5f9a48', .1); for (const [y, c] of [[4.1, '#e0b03c'], [8.2, '#4f9fc4']]) B.hop(1767, -610, u, 26.4, 13.4, y - .12, y + .12, { col: mau(c), va: false }); }
  bat(B, 1791, -619, u, 17, 17, 5, 10, 1); bat(B, 1755, -621, u, 11, 11, 7, 11, 1);
  B.den.push([1790, -619, 12, [255, 240, 214], 1.5], [1752, -612, 12, [255, 240, 214], 1.5]);
});

moc('truong-quoc-te-trung-hoc', 1240, -98, 84, B => {
  const u = [.447, .894], v = [.894, -.447], ct = B.ct, tr = mau('#f0eee8'), F = truc(1235, -84, u), FB = F(0, -4), go = C('#b08a5e'), khe = C('#6d5236');
  // khối sân bóng trên mái: vỏ lam gỗ màu cát, sân cỏ trên cao, lưới quây
  B.hop(FB[0], FB[1], u, 64, 35, 4.6, 17, { lop: FI.ton, col: mau('#c8a67a'), buoc: 2.4, mai: null, va: false, duoi: C('#b9a07c') }); B.hop(FB[0], FB[1], u, 58, 30, 0, 4.7, { lop: FI.s8, col: tr, buoc: 5, mai: null }); B.phang(cn(FB[0], FB[1], u, 64, 35), 17, C('#3f7a35'));
  if (ct) {
    const Q = [F(-32, -21.5), F(32, -21.5), F(32, 13.5), F(-32, 13.5)]; Q.forEach((a, i) => { const b = Q[(i + 1) % 4], [ux, uz, l] = huong(a, b), k = Math.round(l / 1.1); for (let j = 0; j <= k; j++) { const s = j / k; B.o(lerp(a[0], b[0], s) + uz * .16, 11.2, lerp(a[1], b[1], s) - ux * .16, [ux, uz], .2, 11.6 + ((j * 7) % 5) * .22, .34, j % 9 ? go : khe); } const n = Math.round(l / 7); for (let j = 0; j <= n; j++) { const s = j / n; B.o(lerp(a[0], b[0], s), 21.5, lerp(a[1], b[1], s), [ux, uz], .16, 9, .16, C('#d9dcdc')); } B.songSat(a, b, 17.2, 21.6, 6, 6); B.songSat(a, b, 21.6, 26, 6, 6); B.o((a[0] + b[0]) / 2, 17.3, (a[1] + b[1]) / 2, [ux, uz], l + .5, .8, .5, C('#efeee8')); });
    for (const [s, t, l, w] of [[0, -19.2, 58, .14], [0, 11.2, 58, .14], [-29, -4, .14, 30.4], [29, -4, .14, 30.4], [0, -4, .14, 30.4]]) { const p = F(s, t); B.o(p[0], 17.05, p[1], u, l, .05, w, TRANG); } for (let i = 0; i < 10; i++) for (const t of [-20.4, 12.4]) { const p = F(-30 + i * 6.6, t); B.o(p[0], 2.3, p[1], u, .7, 4.6, .7, C('#dedcd4')); }
  }
  // khối lớp học trắng bên đông, khối mũi trắng phía nam hướng ra ngã ba, khối bắc sàn gỗ
  const khoiT = (x, z, e, l, w, y0, y1, tang, lop, col = tr) => { B.hop(x, z, e, l, w, y0, y1, { lop, col, buoc: 4.6, tang, colMai: [.92, .91, .88], va: y0 < 1, canh: (i, L) => (L < w + 1 ? { lop: FI.blank } : null) }); if (ct) for (let i = 1; i < tang; i++) B.hop(x, z, e, l - .4, w + 1.2, lerp(y0, y1, i / tang) - .2, lerp(y0, y1, i / tang) + .2, { col: tr, va: false }); };
  { const p = truc(1235, -84, u)(0, -27.5); khoiT(p[0], p[1], u, 66, 11.5, 0, 24, 6, FI.strip); } { const p = F(43, -9); for (const [y0, y1, s, t, l, w] of [[5, 12.6, -1.4, 1, 45, 20], [12.6, 18.4, 1.6, -.6, 46, 19], [18.4, 24, -.6, 1.6, 43, 20]]) { const q = truc(p[0], p[1], v)(s, t); B.o(q[0], (y0 + y1) / 2, q[1], v, l, y1 - y0, w, C('#f4f2ec')); const r = truc(p[0], p[1], v)(s + 2, t + w / 2 + .05), m = Math.round((y1 - y0) / 3.8), a = [r[0] - v[0] * (l / 2 - 5), r[1] - v[1] * (l / 2 - 5)], b = [r[0] + v[0] * (l / 2 - 3), r[1] + v[1] * (l / 2 - 3)]; B.tuong(b, a, y0 + 1, y1 - .7, 9, m, FI.strip, tr); if (ct) for (const [e, f] of [[y0 + 1, .7], [y1 - .7, .7]]) B.o((a[0] + b[0]) / 2 + u[0] * .35, e, (a[1] + b[1]) / 2 + u[1] * .35, v, l - 7, .24, f, TRANG); } B.hop(p[0], p[1], v, 40, 14, 0, 5, { lop: FI.s8, col: tr, buoc: 5, mai: null }); if (ct) { for (let i = 0; i < 7; i++) for (const t of [-9, 9]) { const q = truc(p[0], p[1], v)(-21 + i * 7, t); B.o(q[0], 2.5, q[1], v, .7, 5, .7, C('#dedcd4')); B.cot.push([q[0], q[1], .5, 5]); } const r = truc(p[0], p[1], v)(-6, 11.6); B.bien('ish', r[0], 5.15, r[1], u[0], u[1], 11, 1.5); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if (B.K.hash(i * 7 + j, 21) > .4) { const s = truc(p[0], p[1], v)(-15 + i * 4.2, [11.3, 11.3, 9.3, 12][j]); B.o(s[0], [6.4, 9.6, 14, 19.7][j], s[1], v, 3.4, .6, .5, C('#4b7a35')); } } }
  { const p = F(-42.5, -10); khoiT(p[0], p[1], v, 46, 18, 0, 20, 5, FI.strip); if (ct) { B.phang(cn(p[0], p[1], v, 38, 14), 20.06, C('#8f6a48')); B.dan(p[0], p[1], v, 30, 8, 5, 1, 20.1, [2.6, 1.7, 2.2], MAY); } }
  { const p = F(-71.4, -14); B.hop(p[0], p[1], v, 38, 38.4, 0, 8.6, { lop: FI.t5, col: tr, tang: 2, buoc: 4.6, colMai: [.3, .33, .5] }); if (ct) { B.phang(cn(p[0], p[1], v, 36, 36), 8.68, C('#4a56a0')); for (const e of [-1, 0, 1]) { const q = truc(p[0], p[1], v)(e * 14, 0); B.o(q[0], 8.74, q[1], v, .1, .05, 27, TRANG); } const Q = cn(p[0], p[1], v, 38, 38.4); Q.forEach((a, i) => { const b = Q[(i + 1) % 4]; B.songSat(a, b, 8.6, 12.6, 6, 5); }); } }
  for (const [x, z] of [[1262, -28], [1282, -30], [1205, -90], [1218, -60]]) B.den.push([x, z, 13, [255, 240, 214], 1.5]);
});

moc('benh-vien-le-van-thinh', 5688, 2240, 118, B => {
  const ct = B.ct, u = [.996, -.09], v = [.09, .996], kem = mau('#ece8d8'), col = { col: kem, lop: FI.t1, buoc: 3.6 }, xanh = mau('#6fc0b6');
  dayNha(B, 5614, 2214, u, 38, 24, 10.6, 3, { ...col, cao: 4.6 }); dayNha(B, 5635, 2240, u, 40, 16, 14.4, 4, { ...col, cao: 3.4 }); dayNha(B, 5661, 2229, v, 36, 10.5, 9.6, 3, { ...col, cao: 2.4 }); dayNha(B, 5711.5, 2230.5, u, 47, 15.5, 10.4, 3, { ...col, cao: 3.2 }); dayNha(B, 5702, 2250.5, u, 23, 13, 7.2, 2, { ...col, cao: 2.4, ngoi: mau('#cf5148') });
  dayNha(B, 5665, 2262, u, 49, 14, 9.6, 3, { ...col, cao: 2.8 }); dayNha(B, 5697, 2266.1, u, 27, 10.2, 8.4, 2, { ...col, cao: 2.4 }); dayNha(B, 5633, 2289, u, 21, 12.5, 7.8, 2, { ...col, cao: 2.6 }); B.hop(5677.1, 2236.9, u, 20, 26, 0, 6.4, { ...col, tang: 2, mai: FI.roofT, colMai: mau('#3f8f86') });
  const nhaCau = (x, z, l, w, h = 3.4) => { B.hip(x, z, u, l, w, h, h + .9, { lop: FI.roofT, col: xanh, thu: 0, tran: C('#cfd6d4'), diem: TRANG }); if (ct) for (let i = 0; i <= Math.round(l / 4.5); i++) for (const e of [-1, 1]) { const p = truc(x, z, u)(-l / 2 + .3 + i * (l - .6) / Math.round(l / 4.5), e * (w / 2 - .3)); B.tru(p[0], p[1], .08, 0, h, C('#d9dcdc'), 5, false); } };
  nhaCau(5701, 2284, 42, 9); nhaCau(5723, 2249, 16, 8); nhaCau(5665, 2210, 14, 9); nhaCau(5743, 2196, 16, 8); if (ct) B.dan(5635, 2240, u, 32, 6, 14, 2, 16.3, [1.9, .1, 2.6], TAM_PIN);
  // cổng chính ra đường Lê Văn Thịnh: dầm trắng dài mang tên, trụ ốp xám, chòi bảo vệ
  { const gx = 5767, gz = 2201, g = [.18, .984], T = truc(gx, gz, g); B.o(gx, 6.2, gz, g, 24, 1.6, 1.4, C('#e9ecec')); for (const [s, l] of [[-11, 2], [-5.6, 2.2], [6.2, 2.6], [10.9, 2.2]]) { const p = T(s, 0); B.o(p[0], 2.7, p[1], g, l, 5.4, 1.3, C('#a9adac')); B.rails.push([...T(s - l / 2, 0), ...T(s + l / 2, 0), -.5, 5]); }
    for (const e of [-1, 1]) { B.bien('lvt', gx - g[1] * -e * .72, 6.2, gz + g[0] * -e * .72, g[1] * e, -g[0] * e, 15, 1.5); } if (ct) { const p = T(-13.4, 0); B.o(p[0], 4.5, p[1], g, 3, 9, .8, C('#cfd3d2')); B.bien('chuthap', p[0] + g[1] * .42, 7.2, p[1] - g[0] * .42, g[1], -g[0], 2); const k = T(7.4, 1.9); B.o(k[0], 1.5, k[1], g, 3, 3, 2.4, C('#dfe2e0')); B.o(k[0], 1.9, k[1], g, 2.4, 1, 2.5, C('#2b3b44')); for (const s of [-4.2, 4.4]) { const q = T(s, .9), r = T(s * .72, .9); B.o(q[0], .55, q[1], g, .4, 1.1, .4, C('#e0a32c')); B.thanh([q[0], 1, q[1]], [r[0], 4.4, r[1]], .1, .12, C('#d94a3a')); } } }
  { const a = [5764.6, 2190], b = [5758, 2146], c = [5769.4, 2212], d = [5777, 2262]; for (const [p, q] of [[a, [5763.3, 2181]], [[5761.7, 2170], b], [c, d]]) { const [ux, uz, l] = huong(p, q); B.o((p[0] + q[0]) / 2, .5, (p[1] + q[1]) / 2, [ux, uz], l, 1, .24, C('#d5d2c6')); B.song(p, q, 1, 2.6, C('#4a5357'), Math.round(l / .32)); B.rails.push([...p, ...q, -.5, 2.5]); } }
  B.trong(5690, 2230, [-638, 337, 100, 263, 130, 70, 845, 342, 99, 481, 355, 77, -600, -347, 102, -917, -333, 88, 675, -395, 74, 814, 180, 97, 525, 419, 82, 27, -145, 103, 678, 553, 77, -627, -2, 57, 305, -289, 63, 638, 461, 89, 723, 360, 100, -458, -244, 79, 562, -450, 64, 588, -7, 68, 381, -428, 88, 847, 0, 76, 607, 177, 104, -293, 431, 77, 399, 435, 74, -195, -274, 69, 87, -243, 75, 826, 410, 83, 526, 295, 104, 252, 355, 91, 403, 104, 75, -311, -312, 73, -190, -368, 104, 763, 89, 87, -565, 332, 66, 18, -313, 74]); // cây che bóng quanh sân như ảnh vệ tinh
  for (const [x, z] of [[5762, 2202], [5742, 2215], [5700, 2284], [5665, 2212], [5725, 2250]]) B.den.push([x, z, 20, [240, 244, 255], 1.5]);
});

// ================= Nhà thờ =================
const thanhGia = (B, x, y, z, e, h, c) => { B.o(x, y + h / 2, z, e, h * .1, h, h * .1, c); B.o(x, y + h * .68, z, e, h * .62, h * .1, h * .1, c); };
// thánh đường dọc: tâm, trục u (từ mặt tiền vào cung thánh), dài l, rộng w, cao mái hiên e, nóc r
const thanhDuong = (B, cx, cz, u, l, w, he, hr, o) => {
  const T = truc(cx, cz, u), f = [-u[1], u[0]], ct = B.ct, vat = C(o.tuong2 || '#efe6d2');
  B.hop(cx, cz, u, l, w, 0, he, { lop: FI.t10, col: mau(o.tuong || '#ead9b8'), buoc: 4.2, tang: 1, mai: null, canh: (i, L) => (L < l - 1 ? { lop: FI.blank } : null) });
  B.hip(cx, cz, u, l + .8, w + 1.8, he - .1, hr, { col: mau(o.ngoi), thu: 0, tran: TRANG, diem: TRANG, bo: C(o.bo || '#8f4636') });
  if (ct) for (let i = 0; i <= Math.round(l / 4.2); i++) for (const s of [-1, 1]) { const p = T(-l / 2 + i * l / Math.round(l / 4.2), s * (w / 2 + .3)); B.o(p[0], he * .46, p[1], u, .5, he * .92, .7, vat); }
  // mặt tiền: tấm đầu hồi cao hơn mái, cửa hồng, ba cửa vòm, thánh giá
  const a = T(-l / 2 - .5, 0), k = o.mt || 1.6; B.tam(a[0], a[1], f, [[-w / 2 - .6, 0], [-w / 2 - .6, he + .4], [-w * .3, lerp(he, hr, .42) + k], [0, hr + k + .6], [w * .3, lerp(he, hr, .42) + k], [w / 2 + .6, he + .4], [w / 2 + .6, 0]], .7, vat); B.tam(T(l / 2 + .2, 0)[0], T(l / 2 + .2, 0)[1], f, [[-w / 2, 0], [-w / 2, he], [0, hr - .2], [w / 2, he], [w / 2, 0]], .3, vat);
  thanhGia(B, a[0], hr + k + .4, a[1], f, 2.8, C('#dfe3e4')); const m = T(-l / 2 - .92, 0); B.bien('hoahong', m[0], lerp(he, hr, .35) + .6, m[1], -u[0], -u[1], Math.min(4, w * .24));
  if (ct) for (const [s, W, h] of [[0, 3.2, 4.4], [-w * .3, 2, 3.4], [w * .3, 2, 3.4]]) { const q = T(-l / 2 - .94, s), P = [[-W / 2, .1], [-W / 2, h - W / 2]]; for (let i = 1; i < 8; i++) P.push([-Math.cos(i / 8 * Math.PI) * W / 2, h - W / 2 + Math.sin(i / 8 * Math.PI) * W / 2]); P.push([W / 2, h - W / 2], [W / 2, .1]); B.tam(q[0], q[1], f, P, .06, C('#5a3a26')); const q2 = T(-l / 2 - .88, s); B.tam(q2[0], q2[1], f, P.map(([x, y]) => [x * 1.18, y > 1 ? y + .28 : 0]), .1, TRANG); }
  if (ct) { // gờ mặt tiền: trụ áp, phào ngang, viền đầu hồi, cửa sổ cao
    const F = (s, d) => T(-l / 2 - .85 - d, s), go = C('#f6f1e4'), H = s => lerp(hr + k + .6, he + .4, 0) - (Math.abs(s) < w * .3 ? (hr + k + .6 - (lerp(he, hr, .42) + k)) * Math.abs(s) / (w * .3) : (hr + k + .6 - (lerp(he, hr, .42) + k)) + (lerp(he, hr, .42) + k - he - .4) * (Math.abs(s) - w * .3) / (w * .2 + .6));
    for (const s of [-w / 2 - .15, -w * .165, w * .165, w / 2 + .15]) { const p = F(s, .14), h = H(s) - .25; B.o(p[0], h / 2, p[1], f, .62, h, .34, go); B.o(F(s, .2)[0], .4, F(s, .2)[1], f, .84, .8, .46, C('#c9bfa8')); }
    { const p = F(0, .12); B.o(p[0], he * .68, p[1], f, w + 1, .3, .3, go); B.o(p[0], he * .68 + .26, p[1], f, w + 1.2, .14, .44, go); }
    for (const e of [-1, 1]) { const V = s => { const p = F(s * e, .1); return [p[0], H(s) + .06, p[1]]; }; B.thanh(V(0), V(w * .3), .9, .2, go); B.thanh(V(w * .3), V(w / 2 + .6), .9, .2, go); for (const s of [w * .33, w * .42]) { const q = F(s * e, .02), y = he * .84, h = Math.min(2.2, he * .3); if (s > w * .4) continue; B.tam(q[0], q[1], f, [[-.55, y], [-.55, y + h], [-.3, y + h + .45], [0, y + h + .6], [.3, y + h + .45], [.55, y + h], [.55, y]], .1, C('#35586e')); B.o(q[0], y - .1, q[1], f, 1.5, .16, .4, go); } }
  }
  if (ct) for (let i = 0; i < 4; i++) { const p = T(-l / 2 - 1.4 - i * .4, 0); B.o(p[0], (4 - i) * .07, p[1], u, .42, (4 - i) * .14, w * .8, C('#b9b4a8')); }
};
const thapChuong = (B, x, z, u, w, h, mai, col, col2) => { B.hop(x, z, u, w, w, 0, h, { lop: FI.t10, col, buoc: w, tang: Math.round(h / 5), mai: FI.roofC }); if (B.ct) { for (const y of [h * .36, h * .7, h]) B.hop(x, z, u, w + .5, w + .5, y - .18, y + .18, { col: mau('#f4efe2'), va: false }); } const g = Math.atan2(u[1], u[0]) + Math.PI / 4; B.mai(giac(x, z, w * .78, 4, g), giac(x, z, .1, 4, g), h + .15, h + w * 1.25, { col: col2, cong: 0, m: 1, k: 1, tran: TRANG, diem: TRANG }); thanhGia(B, x, h + w * 1.2, z, [-u[1], u[0]], 2.4, C('#dfe3e4')); };

moc('nha-tho-thien-than', 4058, -525, 50, B => {
  const ct = B.ct, Q = [[4044.6, -530], [4056, -549], [4084.5, -532.5], [4072, -511]], c = [4063.5, -530.5], than = mau('#55565a'), xam = C('#3c3d40'), O = Q.map(([x, z]) => [lerp(c[0], x, 1.05), lerp(c[1], z, 1.05)]), I = Q.map(([x, z]) => [lerp(c[0], x, .13), lerp(c[1], z, .13)]);
  // mái chóp bốn mặt ngói than, chụp kính trắng trên đỉnh, thánh giá
  B.khoi(Q.map(([x, z]) => [lerp(c[0], x, .93), lerp(c[1], z, .93)]), 0, 5.4, { lop: FI.glassB, col: mau('#e9e6dd'), buoc: 4, mai: null }); B.mai(O, I, 4.6, 15.6, { col: than, cong: .18, m: 6, k: 3, tran: C('#a98d68'), tranT: .16, diem: xam, bo: xam, boW: .3, day: .3 }); B.khoi(I, 15.4, 17.4, { lop: FI.glassB, col: [.95, .95, .92], buoc: 3, va: false, colMai: [.98, .98, .95] });
  thanhGia(B, c[0], 17.4, c[1], [.86, .5], 5.2, C('#e6e8e8'));
  if (ct) { Q.forEach((p, i) => { const q = Q[(i + 1) % 4]; for (let k = 0; k < 6; k++) { const x = lerp(p[0], q[0], k / 6), z = lerp(p[1], q[1], k / 6); B.o(x, 2.4, z, [.86, .5], .4, 4.8, .4, C('#d9d5ca')); B.cot.push([x, z, .35, 4.6]); } });
    B.phang([[4040, -505], [4052, -512], [4070, -501], [4080, -505], [4092, -520], [4098, -512], [4078, -488], [4052, -492]], .07, C('#b8b2a4')); }
  // nhà mục vụ trắng mái bằng bên tây, tháp thánh giá trước sân
  B.hop(4030.5, -507.5, [.628, -.778], 31, 12.4, 0, 13.4, { lop: FI.t5, col: mau('#efeee9'), tang: 4, buoc: 4, colMai: [.93, .93, .9] }); if (ct) { B.hop(4028, -504, [.628, -.778], 12, 8, 13.4, 16.2, { lop: FI.blank, col: mau('#efeee9'), va: false }); B.dan(4038, -517, [.628, -.778], 8, 8, 3, 2, 13.4, [1.8, 1.4, 1.8], MAY); }
  B.o(4087, 5.5, -506, [.86, .5], 1.4, 11, .7, C('#e4e0d6')); thanhGia(B, 4087, 10.6, -506, [.86, .5], 3.4, C('#55565a')); B.cot.push([4087, -506, .8, 10]);
  { const a = [4056, -486], b = [4092, -513], [ux, uz, l] = huong(a, b); B.o((a[0] + b[0]) / 2, .8, (a[1] + b[1]) / 2, [ux, uz], l * .5, 1.6, .4, C('#4b4c4f')); B.rails.push([lerp(a[0], b[0], .25), lerp(a[1], b[1], .25), lerp(a[0], b[0], .75), lerp(a[1], b[1], .75), -.5, 1.6]); if (ct) B.bien('ntt', (a[0] + b[0]) / 2 - uz * .22, .95, (a[1] + b[1]) / 2 + ux * .22, -uz, ux, 9, 1); }
  B.den.push([4066, -500, 13, [255, 232, 196], 1.5], [4050, -500, 11, [255, 232, 196], 1.5]);
});
moc('nha-tho-my-hoa', 6679, 1960, 29, B => {
  const u = [-.142, .99]; thanhDuong(B, 6679.5, 1957.5, u, 41, 15.6, 8, 15, { ngoi: '#cf5a4a', tuong: '#efe2c6' });
  B.hop(6676, 1975, u, 11, 20, 0, 8, { lop: FI.t10, col: mau('#efe2c6'), mai: null, buoc: 4.4 }); B.hip(6676, 1975, [u[1], -u[0]], 21.6, 12, 7.9, 13, { col: mau('#cf5a4a'), thu: 0, tran: TRANG, diem: TRANG });
  { const g = Math.atan2(u[1], u[0]), c = [6674.8, 1980]; const O = r => giac(c[0], c[1], r, B.ct ? 16 : 8, g); B.khoi(O(7), 0, 7.4, { lop: FI.t10, col: mau('#efe2c6'), buoc: 2.7, mai: null }); B.mai(O(7.7), O(.1), 7.3, 11.6, { col: mau('#cf5a4a'), cong: 0, m: 1, k: 1, tran: TRANG, diem: TRANG }); }
  thapChuong(B, 6687.6, 1940, u, 4, 16, 0, mau('#efe2c6'), mau('#cf5a4a')); B.den.push([6684, 1928, 12, [255, 226, 180], 1.5]);
});
moc('nha-tho-tan-lap', 6836, 1758, 35, B => {
  const u = [.98, .2], v = [-.2, .98], ngoi = '#d9665a'; thanhDuong(B, 6834.5, 1753, u, 50, 27, 8.6, 17.4, { ngoi, tuong: '#efe4cc', mt: 2.2 });
  // cánh ngang và gian phụ phía nam: mặt bằng hình thánh giá
  B.hop(6848, 1760, v, 41, 16.5, 0, 9, { lop: FI.t10, col: mau('#efe4cc'), buoc: 4.2, mai: null }); B.hip(6848, 1760, v, 43, 18.4, 8.9, 16.4, { col: mau(ngoi), thu: 0, tran: TRANG, diem: TRANG, bo: C('#8f4636') }); for (const e of [-1, 1]) { const p = [6848 + v[0] * e * 20.8, 1760 + v[1] * e * 20.8]; B.tam(p[0], p[1], u, [[-8.3, 0], [-8.3, 9], [0, 16.4], [8.3, 9], [8.3, 0]], .35, C('#efe6d2')); B.bien('hoahong', p[0] + v[0] * e * .2, 11, p[1] + v[1] * e * .2, v[0] * e, v[1] * e, 3.4); }
  B.hop(6832, 1772, u, 22, 11, 0, 6.4, { lop: FI.t10, col: mau('#efe4cc'), mai: null }); B.hip(6832, 1772, u, 23.6, 12.6, 6.3, 9.8, { col: mau(ngoi), tran: TRANG, diem: TRANG });
  { const x = 6845, z = 1755; B.khoi(giac(x, z, 2, 8, 0), 16, 19.4, { lop: FI.blank, col: mau('#efe4cc'), mai: null }); B.mai(giac(x, z, 2.5, 8, 0), giac(x, z, .1, 8, 0), 19.3, 23, { col: mau(ngoi), cong: 0, m: 1, k: 1 }); thanhGia(B, x, 22.8, z, v, 2.2, C('#dfe3e4')); }
  B.den.push([6804, 1746, 13, [255, 226, 180], 1.5]);
});
moc('nha-tho-cong-thanh', 4883, 2159, 29, B => {
  thanhDuong(B, 4882.6, 2158.8, [-.41, .912], 45, 15, 5.6, 11.6, { ngoi: '#96584a', tuong: '#e6d3ad', bo: '#6d3a2c' });
  { const g = Math.atan2(.912, -.41), c = [4873.6, 2178.6], O = r => giac(c[0], c[1], r, B.ct ? 12 : 6, g); B.khoi(O(6), 0, 5.2, { lop: FI.t10, col: mau('#e6d3ad'), buoc: 2.7, mai: null }); B.mai(O(6.7), O(.1), 5.1, 9, { col: mau('#96584a'), cong: 0, m: 1, k: 1, tran: TRANG, diem: TRANG }); }
  thapChuong(B, 4883, 2134.4, [-.41, .912], 3.8, 13.4, 0, mau('#e6d3ad'), mau('#96584a')); B.den.push([4893, 2130, 12, [255, 226, 180], 1.5]);
});
// hội thánh Tin Lành Thủ Thiêm: mái lục giác nâu đỏ
moc('nha-tho-tin-lanh-thu-thiem', 1319, 1586, 12, B => {
  const L = (r, g = 0) => giac(1319, 1586, r, 6, g), nau = mau('#9a5444'); B.khoi(L(10), 0, 4.8, { lop: FI.t10, col: mau('#ece3cf'), buoc: 3.4, mai: null }); B.mai(L(11.6), L(3.4), 4.5, 8.6, { col: nau, cong: .1, m: 1, k: 2, tran: TRANG, diem: TRANG, bo: C('#6d3a2c') }); B.khoi(L(3.3), 8.4, 10, { lop: FI.glassA, col: mau('#ece3cf'), buoc: 3.4, mai: null, va: false }); B.mai(L(4.1), L(.1), 9.9, 13.4, { col: nau, cong: .1, m: 1, k: 1, tran: TRANG, diem: TRANG, bo: C('#6d3a2c') });
  thanhGia(B, 1319, 13.2, 1586, [1, 0], 2.6, C('#eceae2')); B.den.push([1319, 1599, 10, [255, 228, 186], 1.5]);
});
// hai ngôi chùa mái lớn nhận ra từ trên cao: Vĩnh Đức (ngói cam nhiều lớp), Thiền Tôn 1 (ngói xanh sẫm)
const chuaLon = (B, x, z, u, l, w, h, ngoi, bo, tuong) => {
  const s = { cong: .35, vuot: .7, xoe: .4, m: 6, k: 3, tran: C('#c9a878'), diem: C('#8a4a2c'), bo: C(bo), sung: 1 }, ct = B.ct; B.hop(x, z, u, l - 3, w - 3, 0, h * .5, { lop: FI.chua, col: mau(tuong), buoc: 4.6, tang: 1, mai: null }); B.hip(x, z, u, l, w, h * .46, h * .7, { ...s, col: mau(ngoi), thu: w * .3 }); B.hop(x, z, u, l * .66, w * .56, h * .58, h * .78, { lop: FI.chua, col: mau(tuong), buoc: 4, mai: null, va: false }); B.hip(x, z, u, l * .76, w * .7, h * .75, h, { ...s, col: mau(ngoi), thu: w * .22 });
  if (!ct) return; const T = truc(x, z, u); for (const s of [-.3, 0, .3]) for (const e of [-1, 1]) { const p = T(s * l, e * (w / 2 - .5)); B.o(p[0], h * .44, p[1], u, .5, .62, .5, C('#8f2f24')); B.den2(p[0], h * .44 - .33, p[1], u, .42, .42); for (const f of [-1, 1]) B.bien('den', p[0] - u[1] * .27 * f, h * .44, p[1] + u[0] * .27 * f, -u[1] * f, u[0] * f, .36, .46); }
  for (let i = 0; i <= Math.round(l / 4.6); i++) for (const e of [-1, 1]) { const p = T(-l / 2 + 1 + i * (l - 2) / Math.round(l / 4.6), e * (w / 2 - .9)); B.tru(p[0], p[1], .24, 0, h * .47, C('#8f2f24'), 8); } for (const e of [-1, 1]) { const p = T(e * .6, 0); B.thanh([p[0], h + .3, p[1]], [T(e * 1.4, 0)[0], h + .9, T(e * 1.4, 0)[1]], .16, .2, VANG); } B.tien(x, z, [[.5, h + .1], [.36, h + .5], [.5, h + .8], [.1, h + 1.6]], 8, VANG);
};
moc('chua-vinh-duc', 5414, 2004, 29, B => { const u = [.951, -.308]; chuaLon(B, 5414.3, 2004.5, u, 45, 27.6, 12.8, '#e06a35', '#b04a22', '#ead9b4'); const p = truc(5414.3, 2004.5, u)(9, -8); B.hip(p[0], p[1], [-u[1], u[0]], 26, 15, 9.4, 12.6, { col: mau('#e06a35'), thu: 5, tran: C('#c9a878'), diem: C('#8a4a2c'), bo: C('#b04a22') }); B.den.push([5414, 2024, 12, [255, 214, 150], 1.5]); });
moc('chua-thien-ton-1', 5225, 2647, 24, B => { chuaLon(B, 5225.6, 2647.4, [.961, -.277], 37.6, 20, 11.8, '#1f6a4a', '#17503a', '#e8dcb8'); B.den.push([5222, 2660, 11, [255, 214, 150], 1.5]); });

// ================= Chợ, trạm xăng =================
const HANGHOA = ['#c8452f', '#e2a02e', '#5f9a3a', '#d9742c', '#b23a52', '#e8d9a8', '#3f7f8a', '#8a5a34'].map(C), GO = C('#7a5a3c'), BAT = ['#2f6fb0', '#c23a2e', '#e3b23a', '#3c8a56'].map(C), DAT = mau('#a88a63');
// sạp hàng: bàn, thùng hàng nhiều màu, giàn treo
const sap = (B, x, z, u, k) => {
  const T = truc(x, z, u), h = (i, j) => B.K.hash(k * 13 + i, j + 5); B.o(x, .4, z, u, 2, .8, 1.5, GO, false); for (let i = 0; i < 4; i++) { const p = T(i % 2 ? .5 : -.5, i > 1 ? .37 : -.37), H = .12 + h(i, 2) * .3; B.o(p[0], .8 + H / 2, p[1], u, .9, H, .66, HANGHOA[Math.floor(h(i, 1) * 8)], false); }
  for (const s of [-.95, .95]) { const p = T(s, .7); B.o(p[0], 1.5, p[1], u, .06, 1.4, .06, THEP, false); } const q = T(0, .7); B.o(q[0], 2.2, q[1], u, 2, .07, .07, THEP, false); for (let i = 0; i < 3; i++) { const p = T(-.6 + i * .6, .7); if (h(i, 9) > .35) B.o(p[0], 1.86, p[1], u, .34, .5, .2, HANGHOA[Math.floor(h(i, 7) * 8)], false); }
};
const du = (B, x, z, c, r = 1.35) => { B.o(x, 1.2, z, [1, 0], .05, 2.4, .05, TRANG, false); B.tien(x, z, [[r, 2.05], [.04, 2.62]], 8, c); B.tien(x, z, [[.04, 2.6], [r, 2.03]], 8, c); };
// nhà chợ mái tôn: P = [trước trái, trước phải, sau phải, sau trái]; nóc chạy từ giữa cạnh trước tới giữa cạnh sau
const nhaCho = (B, P, he, hr, o) => {
  const [a, b, c, d] = P, ct = B.ct, m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m1 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], [ux, uz, L] = huong(m0, m1), u = [ux, uz], F = (s, t) => [lerp(lerp(a[0], b[0], t), lerp(d[0], c[0], t), s), lerp(lerp(a[1], b[1], t), lerp(d[1], c[1], t), s)], W = huong(a, b)[2], tuong = o.tuong || mau('#d8cfb4');
  const X = p => [lerp((m0[0] + m1[0]) / 2, p[0], 1.03), lerp((m0[1] + m1[1]) / 2, p[1], 1.05)], Z = [X(m0), X(m1)]; B.mai(P.map(X), [Z[0], Z[0], Z[1], Z[1]], he, hr, { lop: FI.roofT, col: mau(o.mai), cong: 0, m: 1, k: 1, tran: C('#a9a79c'), tranT: 1, diem: C(o.diem || '#c9c4b2') });
  // nóc thông gió nâng cao
  if (o.noc !== 0) { const w = W * .22, y = lerp(he, hr, .78); B.hop((Z[0][0] + Z[1][0]) / 2, (Z[0][1] + Z[1][1]) / 2, u, L * .8, w, y, hr + .7, { lop: FI.ton, col: mau('#b9b8ae'), buoc: 3, mai: null, va: false }); B.hip((Z[0][0] + Z[1][0]) / 2, (Z[0][1] + Z[1][1]) / 2, u, L * .82, w + 1.2, hr + .7, hr + 1.5, { lop: FI.roofT, col: mau(o.mai), thu: 0, tran: TRANG, diem: TRANG }); }
  // vách: hông và sau có chân tường, song sắt, tôn phía trên; mặt trước để trống
  const canh = [[b, c], [c, d], [d, a]].slice(o.chung ? 1 : 0); // chung: vách phải là của nhịp bên cạnh
  for (const [p, q] of canh) { const [vx, vz, l] = huong(p, q), n = Math.max(1, Math.round(l / 5)), S = B.w, tr = (y0, y1, lop, col) => { const A = Math.sign((p[0] - m0[0] - m1[0] + (q[0])) || 1); const cx = (m0[0] + m1[0]) / 2, cz = (m0[1] + m1[1]) / 2, ra = ((p[0] + q[0]) / 2 - cx) * vz - ((p[1] + q[1]) / 2 - cz) * vx > 0; const [g, h] = ra ? [p, q] : [q, p]; B.tuong(g, h, y0, y1, Math.round(l / 2.5), 1, lop, col); if (ct) B.tuong(h, g, y0, y1, Math.round(l / 2.5), 1, lop, col.map(v => v * .8)); }; if (ct) { tr(0, 1.15, FI.blank, tuong); tr(he - 1.5, he + .05, FI.ton, mau('#c3c0b2')); B.songSat(p, q, 1.15, he - 1.5, 0); for (let i = 0; i <= n; i++) B.o(lerp(p[0], q[0], i / n), he / 2, lerp(p[1], q[1], i / n), [vx, vz], .32, he, .32, C('#cfc8b4'), false); } else tr(0, he + .05, FI.ton, tuong); }
  for (const q of canh) B.rails.push([...q[0], ...q[1], -.5, he]);
  // mặt trước: trụ, đầu hồi mang tên chợ, bạt che
  const [ex, ez] = huong(a, b), e = [ex, ez], dn = ez * ux - ex * uz > 0 ? -1 : 1, nx = ez * dn, nz = -ex * dn, g = [Z[0][0] + nx * .2, Z[0][1] + nz * .2], ngua = ex * nz - ez * nx > 0 ? -1 : 1; B.tam(g[0], g[1], [e[0] * ngua, e[1] * ngua], [[-W / 2, he - 1.4], [-W / 2, he + .5], [0, hr + .4], [W / 2, he + .5], [W / 2, he - 1.4]], .24, C(o.hoi || '#d9d2ba')); B.bien(o.ten, g[0] + nx * .2, lerp(he, hr, .3), g[1] + nz * .2, nx, nz, Math.min(W * .6, o.chu || 12));
  if (!ct) return; const n = Math.max(2, Math.round(W / 5)); for (let i = 0; i <= n - (o.chung ? 1 : 0); i++) { const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]; B.o(p[0], (he - 1.2) / 2, p[1], e, .42, he - 1.2, .42, C('#cfc8b4'), false); B.cot.push([p[0], p[1], .35, he - 1]); }
  for (let i = 0; i < n; i++) { const p = [lerp(a[0], b[0], (i + .5) / n), lerp(a[1], b[1], (i + .5) / n)], w = W / n - .3, y = 3.1, q = [p[0] + nx * 2.1, p[1] + nz * 2.1], V = (s, c0, yy) => [c0[0] + ex * s * w / 2, yy, c0[1] + ez * s * w / 2]; const cc = BAT[(i + (o.k || 0)) % 4]; B.thanh([p[0], y, p[1]], [q[0], y - .55, q[1]], w, .05, cc); B.o(q[0], y - .68, q[1], e, w, .26, .05, cc); }
  B.phang(P, .1, C('#8f8b80')); // nền xi măng
  { let k = 0; const hang = Math.max(3, Math.floor(W / 3.4)), so = Math.floor(L / 2.9); for (let i = 0; i < so; i++) for (let j = 0; j < hang; j++) { if (j === hang >> 1) continue; const p = F((i + .7) / (so + .4), (j + .5) / hang); if (B.K.hash(i * 5 + j, o.k + 3) < .1) continue; sap(B, p[0], p[1], j % 2 ? u : [-ux, -uz], k++); B.cot.push([p[0], p[1], 1, 1.4]); } }
  for (let i = 0; i < Math.round(L / 7); i++) for (const t of [.28, .72]) { const p = F((i + .5) / Math.round(L / 7), t); B.den2(p[0], he - .45, p[1], u, 1.5, .3); B.o(p[0], he - .36, p[1], u, 1.6, .14, .4, TRANG); }
  (o.du || []).forEach(([x, z], i) => { du(B, x, z, BAT[(i * 3 + 1) % 4]); sap(B, x + .3, z + .2, e, 90 + i); });
  B.den.push([m0[0] + nx * 3, m0[1] + nz * 3, 17, [255, 240, 205], 1.5], [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, 20, [240, 244, 235], 1.5]);
};
moc('cho-thao-dien', 1285, 9, 32, B => { nhaCho(B, [[1256.4, 0], [1302.8, -8.6], [1309, 11], [1276.5, 30]], 5, 8.2, { mai: '#f0f1ec', ten: 'ctd', k: 1, noc: 0, chu: 15, du: [[1262, -4.5], [1290, -9.6]] }); });
moc('cho-binh-trung', 4278, 1498, 27, B => { nhaCho(B, [[4290.4, 1517.4], [4270.4, 1520], [4265, 1478.8], [4285, 1476.3]], 5.2, 8, { mai: '#7a3b34', ten: 'cbt', k: 2, chu: 12, noc: 0, diem: '#5e2d28', du: [[4274, 1523.2], [4288, 1521.4]] }); });
moc('cho-binh-khanh', 2394, 1754, 37, B => {
  nhaCho(B, [[2380.5, 1786.5], [2362.8, 1755], [2365, 1738.8], [2378, 1732.4]].map((p, i) => i === 0 ? [2396, 1768.6] : i === 1 ? [2380.6, 1776.2] : i === 2 ? [2363.6, 1739.6] : [2378.4, 1732.6]), 6, 10.4, { mai: '#c9b184', ten: 'cbk', k: 3, chu: 11, du: [[2388, 1777], [2395, 1773.4]] }); nhaCho(B, [[2404, 1720.4], [2383.6, 1730.8], [2399.4, 1761.4], [2419.6, 1751.2]], 4.6, 6.6, { mai: '#a99b78', ten: 'cbk', k: 4, chu: 9 });
  B.hop(2414, 1764.5, [.885, -.465], 24, 8, 0, 4.2, { lop: FI.ton, col: mau('#b4b0a2'), buoc: 2.5, mai: FI.roofT, colMai: mau('#a98a62') });
});
moc('cho-thanh-my-loi', 5585, 3647, 39, B => {
  // hai nhịp mái kem so le như ảnh vệ tinh
  nhaCho(B, [[5564.5, 3627.5], [5574, 3617], [5614, 3656], [5605, 3666]].map((p, i) => [[5563.8, 3626.8], [5573.8, 3616.9], [5614.4, 3656.4], [5604.6, 3666.2]][i]), 6.6, 9.4, { mai: '#ece7cf', ten: 'cml', k: 5, chu: 8, noc: 0 }); nhaCho(B, [[5554.2, 3636.8], [5563.6, 3627], [5604.4, 3666.4], [5594.8, 3676]], 6.6, 9.4, { mai: '#ece7cf', ten: 'cml', k: 6, chu: 8, noc: 0, chung: 1, du: [[5551, 3631], [5558, 3625]] });
});

// trạm xăng: mái phẳng viền màu, trụ, cột bơm, nhà bán hàng, bảng giá
const tramXang = (B, o) => {
  const { x, z, u, l, w } = o, ct = B.ct, h = o.h || 5.2, T = truc(x, z, u), c = C(o.mau), y = h + .5, n = [-u[1], u[0]];
  // o.da: mái cắt chéo theo mép đường (bốn góc thật); không có thì mái chữ nhật l x w
  const trongDa = (px, pz) => { if (!o.da) return true; let k = 0; for (let i = 0; i < o.da.length; i++) { const a = o.da[i], b = o.da[(i + 1) % o.da.length], [ex, ez, L] = huong(a, b), d = ex * (pz - a[1]) - ez * (px - a[0]); if (L > 0) k += d > .9 ? 1 : d < -.9 ? -1 : 1e3; } return Math.abs(k) === o.da.length; };
  if (o.da) { const g = o.da.reduce((q, p) => [q[0] + p[0] / o.da.length, q[1] + p[1] / o.da.length], [0, 0]), vien = o.da.map(p => { const [ax, az] = huong(g, p); return [p[0] + ax * .17, p[1] + az * .17]; }); B.khoi(o.da, y - .5, y + .1, { lop: FI.blank, col: mau('#eef0f0'), va: false, mai: null, duoi: { color: mau('#e6e8e8') } }); B.khoi(vien, y - .23, y + .39, { lop: FI.blank, col: mau(o.mau), va: false, colMai: mau(o.nen || '#eef0ec') }); }
  else { B.o(x, y, z, u, l, 1, w, C('#eef0f0')); for (const [s, t, L, W, e] of [[0, w / 2, l + .24, .12, 1], [0, -w / 2, l + .24, .12, 1], [l / 2, 0, .12, w, 0], [-l / 2, 0, .12, w, 0]]) { const p = T(s, t); B.o(p[0], y + .08, p[1], u, L, .62, W, c); } B.phang(cn(x, z, u, l - .5, w - .5), y + .52, FI.roofT, mau(o.nen || '#eef0ec')); }
  if (o.bd) B.bien(o.bien, o.bd[0], y + .08, o.bd[1], o.bd[2], o.bd[3], 5, .6); else for (const [t, e] of [[w / 2 + .08, 1], [-w / 2 - .08, -1]]) { const p = T(o.bs || 0, t); B.bien(o.bien, p[0], y + .06, p[1], n[0] * e, n[1] * e, 5, .92); }
  for (const [s, t] of o.cot) { const p = T(s, t); B.o(p[0], h / 2, p[1], u, .5, h, .5, C('#e4e6e6'), false); if (ct) B.o(p[0], .8, p[1], u, .62, 1.6, .62, c, false); B.cot.push([p[0], p[1], .4, h]); }
  { const k = o.nha; if (k) { B.hop(k[0], k[1], k[2], k[3], k[4], 0, k[5] || 3.8, { lop: FI.s8, col: mau('#e8e8e2'), buoc: 3.4, colMai: [.8, .8, .77] }); B.hop(k[0], k[1], k[2], k[3] + .3, k[4] + .3, (k[5] || 3.8) - .8, (k[5] || 3.8) + .3, { lop: FI.blank, col: mau(o.mau), va: false, colMai: [.8, .8, .77] }); } }
  { const [gx, gz, a, b] = o.gia, L = Math.hypot(a, b), e = [b / L, -a / L]; B.o(gx, 2.9, gz, e, 1.8, 5.8, .36, c); for (const s of [1, -1]) { B.bien('gia', gx + a / L * .21 * s, 3.7, gz + b / L * .21 * s, a * s, b * s, 1.66, 3.8); } B.cot.push([gx, gz, .8, 5.8]); }
  if (!ct) return; B.phang(o.san || cn(x, z, u, l + 3, w + 3), .07, C('#9a978c'));
  for (const [s, t] of o.tru) { // đảo bơm
    const p = T(s, t), q = (a, b) => T(s + a, t + b); B.o(p[0], .1, p[1], u, 4.2, .24, 1.1, C('#d8d6cc'), false); for (const a of [-1, 1]) { const m = q(a, 0); B.o(m[0], .98, m[1], u, .82, 1.55, .5, C('#eceeee'), false); B.o(m[0], 1.86, m[1], u, .86, .26, .54, c); for (const f of [-1, 1]) { const d = q(a, f * .262); B.o(d[0], 1.45, d[1], u, .56, .34, .02, C('#1a2226')); const v = q(a + .3, f * .28); B.o(v[0], .95, v[1], u, .1, .42, .07, C('#20262a')); } } for (const a of [-2.3, 2.3]) { const m = q(a, 0); B.o(m[0], .45, m[1], u, .14, .9, .14, C('#e0b32c')); } B.cot.push([...q(-1, 0), .6, 1.9], [...q(1, 0), .6, 1.9]); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = T((i - 1) * l / 3, (j - 1) * w / 3); if (trongDa(p[0], p[1])) B.den2(p[0], h - .02, p[1], u, 1.3, 1.3); } B.den.push([x, z, 17, [244, 248, 255], 1.5], [o.gia[0], o.gia[1], 7, [150, 180, 255], 4]);
};
moc('tram-xang-song-hanh', 2037, 151, 19, B => tramXang(B, { x: 2037, z: 151, u: [.992, -.122], l: 12.4, w: 13.8, mau: '#1f7a4a', bien: 'xd2', cot: [[-4, -4.4], [4, -4.4], [-4, 4.4], [4, 4.4]], tru: [[0, -3], [0, 3.2]], nha: [2035.6, 137, [1, -.03], 9.6, 6.6], gia: [2024, 163.4, .99, -.12] }));
moc('tram-xang-hoa-hiep', 3233, 2066, 21, B => tramXang(B, { x: 3232.6, z: 2066, u: [.922, -.386], l: 19.2, w: 20.4, h: 5.6, mau: '#c8372b', bien: 'xd2', cot: [[-5.6, -6], [5.6, -6], [-5.6, 6], [5.6, 6]], tru: [[-3.4, 3.4], [-3.4, -3.4], [4, 0]], nha: [3247, 2059.5, [.386, .922], 16, 6], gia: [3217.4, 2057, -.922, .386] }));
moc('tram-xang-tran-nao', 1485, 1183, 27, B => { const u = [.99, .14]; tramXang(B, { x: 1485.4, z: 1184, u, l: 22, w: 15, h: 5.4, mau: '#1f56a5', bien: 'xd', cot: [[-7, -4.6], [7, -4.6], [-7, 4.6], [7, 4.6]], tru: [[-4.6, 0], [4.6, 0]], nha: [1475.6, 1168.7, u, 12, 8], gia: [1498, 1205.6, .3, .95] }); });
moc('tram-xang-so-6', 1441, 1502, 23, B => tramXang(B, { x: 1441, z: 1502, u: [.03, 1], l: 26, w: 15.4, h: 5.6, mau: '#1f56a5', bien: 'xd', cot: [[-8.6, -4.8], [8.6, -4.8], [-8.6, 4.8], [8.6, 4.8]], tru: [[-6, 0], [0, 0], [6, 0]], nha: [1428, 1500, [.03, 1], 18, 7], gia: [1454, 1519, 1, 0] }));
moc('tram-xang-nguyen-thi-dinh', 5179, 2629, 21, B => tramXang(B, { x: 5181.2, z: 2627.7, u: [.962, -.27], l: 26, w: 12.6, h: 5.2, mau: '#1f56a5', bien: 'xd', da: [[5171, 2624.4], [5196, 2621.8], [5195.6, 2635.4], [5179.5, 2638.2]], san: [[5168.8, 2622.6], [5196.2, 2620.4], [5195.9, 2632.6], [5180, 2638.4]], bd: [5175.05, 2631.42, -.851, .525], cot: [[-6, -3.03], [-1.53, 6.94], [1.44, -2.19], [5.09, 7.76], [7.82, -1.23], [10.94, 8.36]], tru: [[-3.4, 0], [3.4, .4]], nha: [5192.6, 2624.5, [.27, .962], 9, 5], gia: [5165.2, 2619, -.5, .86] }));

// ================= Công trường nút An Phú và nút Mỹ Thủy (cầu đang xây, theo tim tuyến "construction" của OSM) =================
const GI = C('#8a4a2e'), GI2 = C('#6e3a26'), BT = C('#b9b6ac'), BTM = C('#cfccc2'), VANGM = C('#e2a51f'), DO = C('#c23a22'), XANHL = C('#2f8f86'), DEN = C('#23272a'), CAM = C('#e0672a');
// điểm và hướng trên đường gấp khúc theo quãng đường s
const doc = P => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + huong(P[i - 1], P[i])[2]); const f = s => { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const [ux, uz] = huong(P[i - 1], P[i]), d = s - S[i - 1]; return [P[i - 1][0] + ux * d, P[i - 1][1] + uz * d, [ux, uz]]; }; f.dai = S[S.length - 1]; return f; };
// dầm quét dọc tuyến: prof = [[ngang, cao]...] theo thứ tự mặt trên (+ sang -), sườn -, đáy, sườn +
const dam = (B, f, s0, s1, prof, c, dt = 0, nap = true) => { // prof là mảng, hoặc hàm s -> mảng khi mặt cắt đổi dọc tuyến; c là màu hoặc hàm theo mặt
  const ham = typeof prof === 'function', n = Math.max(1, Math.round((s1 - s0) / (B.ct ? 5 : ham ? 28 : 16))), D = Array.from({ length: n + 1 }, (_, i) => { const s = lerp(s0, s1, i / n), p = f(s), a = f(Math.max(0, s - 2))[2], b = f(s + 2)[2], u = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(u[0], u[1]); return [p[0], p[1], u[0] / l, u[1] / l, ham ? prof(s) : prof]; }), at = (d, [t, y]) => [d[0] - d[3] * (t + dt), y, d[1] + d[2] * (t + dt)], m = D[0][4].length, mauM = typeof c === 'function' ? c : () => c;
  for (let k = 0; k < m; k++) if (mauM(k)) B.luoi(B.d, [D.map(d => at(d, d[4][k])), D.map(d => at(d, d[4][(k + 1) % m]))], mauM(k));
  if (nap) for (const [d, h] of [[D[0], -1], [D[n], 1]]) { const g = B.d, c = mauM(1), V = q => { const p = at(d, q); return g.v(p[0], p[1], p[2], d[2] * h, 0, d[3] * h, c); }, id = d[4].map(V); if (ham) id.push(id[0]), id.unshift(V([(d[4][0][0] + d[4][1][0]) / 2, d[4][0][1]])); for (let i = 2; i < id.length; i++) h < 0 ? g.tg(id[0], id[i - 1], id[i]) : g.tg(id[0], id[i], id[i - 1]); }
};
// trụ cầu loe đầu: thân vát, xà mũ rộng w
const truLoe = (B, x, z, u, h, w, o = {}) => {
  const e = [-u[1], u[0]], c = o.c || BT, a = o.than || 2.6, b = o.day || 1.7; B.o(x, h / 2 - .6, z, e, a, h + 1.2, b, c, false); if (w) { B.tam(x, z, e, [[-a / 2, h - 2.4], [-w / 2, h - .9], [-w / 2, h], [w / 2, h], [w / 2, h - .9], [a / 2, h - 2.4]], b + .16, c); }
  if (B.ct) { B.o(x, .2, z, e, a + 1.3, .7, b + 1.8, BT, false); if (o.sat) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) B.o(x + e[0] * (i / 8 - .5) * (w || a) * .9 + u[0] * s * b * .38, h + .65, z + e[1] * (i / 8 - .5) * (w || a) * .9 + u[1] * s * b * .38, e, .06, 1.4, .06, GI, false); B.cot.push([x, z, Math.max(a, b) / 2 + .2, h]); }
};
// lồng thép trụ mới buộc và ván khuôn thép xanh
const longThep = (B, x, z, u, h, vk) => { const e = [-u[1], u[0]]; if (vk) { B.o(x, vk / 2, z, e, 3, vk, 2.1, XANHL); if (B.ct) for (let y = .5; y < vk; y += .9) B.o(x, y, z, e, 3.24, .12, 2.34, C('#236b64')); } if (B.ct) { for (let i = 0; i < 7; i++) for (const s of [-.7, .7]) B.o(x + e[0] * (i / 6 - .5) * 2.4 + u[0] * s, h / 2, z + e[1] * (i / 6 - .5) * 2.4 + u[1] * s, e, .07, h, .07, GI, false); for (let y = .6; y < h; y += .55) B.o(x, y, z, e, 2.5, .05, 1.5, GI2); B.o(x, .15, z, e, 3.7, .5, 3.4, BT, false); B.cot.push([x, z, 1.7, h]); } else if (!vk) B.o(x, h / 2, z, e, 2.2, h, 1.3, GI); };
// hàng rào tôn sóng, sọc trắng đỏ
const raoTon = (B, P, col = '#2f7a55', soc = 1, cao = 2.2) => {
  const q = mau(col); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], [ux, uz, l] = huong(a, b), n = Math.max(1, Math.round(l / 1.6)), d = .03, A = s => [[a[0] + uz * d * s, a[1] - ux * d * s], [b[0] + uz * d * s, b[1] - ux * d * s]]; B.tuong(...A(1), -.1, cao, n, 1, FI.ton, q, .2); B.tuong(...A(-1).reverse(), -.1, cao, n, 1, FI.ton, q, .2); if (!B.ct) continue; const m = Math.max(1, Math.round(l / 8)); if (soc) for (let k = 0; k < m; k++) for (const s of [1, -1]) B.bien('rao', lerp(a[0], b[0], (k + .5) / m) + uz * .08 * s, 1.95, lerp(a[1], b[1], (k + .5) / m) - ux * .08 * s, uz * s, -ux * s, l / m - .04, .34); for (let k = 0; k <= m; k++) B.o(lerp(a[0], b[0], k / m), cao / 2 + .02, lerp(a[1], b[1], k / m), [ux, uz], .1, cao + .16, .16, THEP, false); }
  B.chan(P, -.5, cao, false);
};
// dải phân cách nhựa trắng đỏ
const raoNhua = (B, a, b) => { if (!B.ct) return; const [ux, uz, l] = huong(a, b), n = Math.round(l / 1.9); for (let i = 0; i < n; i++) { const x = a[0] + ux * (i + .5) * l / n, z = a[1] + uz * (i + .5) * l / n; B.o(x, .28, z, [ux, uz], 1.7, .56, .46, i % 2 ? TRANG : DO, false); B.o(x, .72, z, [ux, uz], 1.7, .4, .24, i % 2 ? TRANG : DO, false); } B.rails.push([...a, ...b, -.5, .95]); };
// cẩu bánh xích cần giàn: goc hướng cần, dai chiều dài, nang góc nâng (rad)
const cau = (B, x, z, goc, dai, nang, c, cc = C('#d9a21c')) => {
  const u = [Math.cos(goc), Math.sin(goc)], e = [-u[1], u[0]], P = (a, y, t) => [x + u[0] * a + e[0] * t, y, z + u[1] * a + e[1] * t], O = (a, y, t, l, h, w, k) => { const p = P(a, y, t); B.o(p[0], p[1], p[2], u, l, h, w, k); };
  for (const t of [-2.1, 2.1]) O(0, .55, t, 6.4, 1.1, .9, DEN); O(0, 1.2, 0, 3, .4, 3.4, DEN); O(-.8, 2.2, 0, 6, 1.6, 3, cc); O(-4.2, 2, 0, 1.4, 2, 3.6, DEN); O(2.1, 2.5, 1.5, 1.8, 1.9, 1.1, cc); if (B.ct) { O(2.6, 2.8, 1.5, .9, 1, 1.14, C('#2a3942')); B.cot.push([x, z, 3.2, 3]); }
  const c0 = Math.cos(nang), s0 = Math.sin(nang), Q = (s, a, t) => P(1.6 + c0 * s - s0 * a, 2 + s0 * s + c0 * a, t), W = s => .75 * Math.min(1, .25 + s / 6, .22 + (dai - s) / 5); // tiết diện vuông, thon hai đầu
  if (B.ct) { const n = Math.round(dai / 2); for (const [a, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const [p, q] of [[0, 5], [5, dai - 4], [dai - 4, dai]]) B.thanh(Q(p, W(p) * a, W(p) * t), Q(q, W(q) * a, W(q) * t), .11, .11, c); for (let i = 0; i < n; i++) { const p = i / n * dai, q = (i + 1) / n * dai, k = i % 2 ? 1 : -1; for (const f of [1, -1]) { B.thanh(Q(p, W(p) * f, W(p) * k), Q(q, W(q) * f, -W(q) * k), .055, .055, c); B.thanh(Q(p, W(p) * k, W(p) * f), Q(q, -W(q) * k, W(q) * f), .055, .055, c); } } } else B.thanh(Q(0, 0, 0), Q(dai, 0, 0), .8, .8, c);
  const D = Q(dai, 0, 0), H = Math.max(4, D[1] * .42); if (B.ct) { for (const t of [-.6, .6]) { B.thanh(P(-3.6, 7.4, t), Q(dai - .4, .5, t * .3), .05, .05, DEN); B.thanh(P(-3.6, 7.4, t), P(-3.8, 3, t), .1, .1, c); B.thanh(P(1.2, 3, t), P(-3.6, 7.4, t), .12, .12, c); } B.o(D[0], (D[1] + H) / 2, D[2], u, .05, D[1] - H, .05, DEN, false); B.o(D[0], H, D[2], u, .5, 1, .4, VANGM); }
};
const mayXuc = (B, x, z, goc) => { const u = [Math.cos(goc), Math.sin(goc)], e = [-u[1], u[0]], P = (a, y, t) => [x + u[0] * a + e[0] * t, y, z + u[1] * a + e[1] * t], O = (a, y, t, l, h, w, k) => { const p = P(a, y, t); B.o(p[0], p[1], p[2], u, l, h, w, k); }; for (const t of [-1.1, 1.1]) O(0, .45, t, 3.8, .9, .6, DEN); O(-.4, 1.6, 0, 3.2, 1.2, 2.5, VANGM); O(.7, 2.4, .7, 1.4, 1.5, 1, VANGM); if (B.ct) { O(.76, 2.55, .7, 1.48, .9, 1.08, DEN); B.cot.push([x, z, 2, 2.6]); } B.thanh(P(1.2, 1.8, -.2), P(3.6, 4.6, -.2), .4, .5, VANGM); B.thanh(P(3.6, 4.6, -.2), P(5.4, 1.9, -.2), .32, .4, VANGM); O(5.2, 1.2, -.2, .9, 1.1, 1.1, C('#5b5a55')); };
const thung = (B, x, z, u, c, y = 0) => { B.hop(x, z, u, 6.06, 2.44, y, y + 2.6, { lop: FI.ton, col: mau(c), buoc: 1.4, mai: FI.roofT, colMai: mau(c), va: y < 1 }); if (B.ct) { const p = truc(x, z, u)(-1.2, -1.24); B.o(p[0], y + 1.1, p[1], u, .9, 2, .06, C('#e8e8e2')); const q = truc(x, z, u)(1.2, -1.24); B.o(q[0], y + 1.5, q[1], u, 1.3, .9, .06, C('#33454f')); } };
const dongDat = (B, x, z, r, h, c = '#9a7650') => { const n = B.ct ? 11 : 6, k = C(c), k2 = C('#a8845c'), R = [[1, -.1], [.72, .42], [.36, .82], [.02, 1]].map(([a, y], j) => Array.from({ length: n + 1 }, (_, i) => { const g = i / n * PI2, m = 1 + (B.K.hash(i % n * 3 + j, x | 0) - .5) * .4; return [x + Math.cos(g) * r * a * m, y * h, z + Math.sin(g) * r * a * m]; })); B.luoi(B.d, R, (i, j) => (i + j) % 3 ? k : k2, true); if (B.ct) B.cot.push([x, z, r * .7, h * .6]); };
const boSat = (B, x, z, u, n = 9, c = GI) => { if (!B.ct) return; for (let i = 0; i < n; i++) { const p = truc(x, z, u)((i % 3) * .3, (i - n / 2) * .26); B.o(p[0], .16 + (i % 2) * .12, p[1], u, 9, .16, .18, c, false); } };
// rừng giàn giáo thép gỉ đỡ dầm
const gianGiao = (B, f, s0, s1, w, y1, c1 = GI, c2 = GI2) => { const n = Math.round((s1 - s0) / (B.ct ? 2.3 : 13)), m = B.ct ? 6 : 1, P = (i, j) => { const p = f(lerp(s0, s1, i / n)), t = (j / m - .5) * w; return [p[0] - p[2][1] * t, p[1] + p[2][0] * t, p[2]]; }; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = P(i, j); B.o(p[0], y1 / 2, p[1], p[2], .13, y1, .13, (i + j) % 3 ? c1 : c2, false); } if (!B.ct) { for (const y of [y1 * .5]) for (let i = 0; i < n; i++) for (const j of [0, m]) { const a = P(i, j), b = P(i + 1, j); B.thanh([a[0], y, a[1]], [b[0], y, b[1]], .3, 1.6, c1); } return; }
  for (const y of [.5, 2.1, 3.7, 5.2]) { if (y > y1) continue; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i += 3) { const a = P(i, j), b = P(Math.min(n, i + 3), j); B.thanh([a[0], y, a[1]], [b[0], y, b[1]], .07, .07, c1); } for (let i = 0; i <= n; i++) { const a = P(i, 0), b = P(i, m); B.thanh([a[0], y + .1, a[1]], [b[0], y + .1, b[1]], .07, .07, c2); } } for (let i = 0; i < n; i += 2) for (const j of [0, m]) { const a = P(i, j), b = P(i + 1, j); B.thanh([a[0], .4, a[1]], [b[0], y1 - .3, b[1]], .06, .06, c2); }
  for (let i = 0; i <= n; i += 4) { const a = P(i, 0), b = P(i, m); B.cot.push([a[0], a[1], .3, y1], [b[0], b[1], .3, y1]); } { const L = [[], []]; for (let i = 0; i <= n; i += 3) { L[0].push(P(i, 0)); L[1].push(P(i, m)); } for (const l of L) B.chan(l, -.5, y1, false); } };
// cột đèn pha công trường
const denPha = (B, x, z, goc) => { if (!B.ct) return; const u = [Math.cos(goc), Math.sin(goc)], e = [-u[1], u[0]]; B.o(x, .5, z, u, 1.6, 1, 1.2, VANGM); B.tru(x, z, .09, 0, 8.4, C('#c9cdce'), 6); for (const t of [-.62, .62]) { const p = [x + e[0] * t, z + e[1] * t]; B.o(p[0], 8.4, p[1], u, .22, .74, 1.1, DEN); B.bien('den', p[0] + u[0] * .14, 8.4, p[1] + u[1] * .14, u[0], u[1], 1, .62); } };
// mặt đất trần của nền game (loại 10), đặt ngay trên dải giữa (cao 0,28 m); ho: lỗ chừa ra
const datTran = (B, P, y = .3, ho) => { if (!ho) return B.phang(P, y, { k: 10 }); const Q = [...P, ...ho], id = Q.map(p => B.g.v(p[0], y, p[1], 0, 1, 0, { k: 10 })), V = L => L.map(p => new THREE.Vector2(p[0], p[1])); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V(P), [V(ho)])) (Q[b][0] - Q[a][0]) * (Q[c][1] - Q[a][1]) - (Q[b][1] - Q[a][1]) * (Q[c][0] - Q[a][0]) > 0 ? B.g.tg(id[a], id[c], id[b]) : B.g.tg(id[a], id[b], id[c]); };
const datBun = (B, P, y = .06) => { if (B.ct) B.phang(P, y, FI.roofC, mau('#b58c62'), 7); };
const bangCT = (B, x, z, nx, nz) => { const L = Math.hypot(nx, nz), e = [nz / L, -nx / L]; if (B.ct) for (const s of [-2.6, 2.6]) B.o(x + e[0] * s, 1.7, z + e[1] * s, e, .12, 3.4, .12, THEP, false); B.o(x, 2.9, z, e, 6.4, 1.1, .1, THEP); for (const s of [1, -1]) B.bien('ct', x + nx / L * .08 * s, 2.9, z + nz / L * .08 * s, nx * s, nz * s, 6.2, .8); };

// ---- cầu đang xây: mặt cầu bê tông, lan can, trụ nêm, giàn đỡ ----
const BTS = mau('#cfcabd'), GI_DO = C('#a3352a'), GI_DO2 = C('#7f2a22'), GI_DEN = C('#3a3633'), GI_DEN2 = C('#2b2826'), GI_CAM = C('#8f5a3d'), LUOI = C('#4f9c86');
const noi = (L, s) => { let i = 1; while (i < L.length - 1 && L[i][0] < s) i++; const [a, p] = L[i - 1], [b, q] = L[i], t = Math.min(1, Math.max(0, (s - a) / (b - a))); return p + (q - p) * t; };
// dời tuyến sang ngang theo bảng [[s, t]...], t dương bên phải chiều đi
const doi = (P, L) => { const f = doc(P), n = Math.ceil(f.dai / 5), R = []; for (let i = 0; i <= n; i++) { const s = i / n * f.dai, p = f(s), [ux, uz] = huong(f(Math.max(0, s - 4)), f(Math.min(f.dai, s + 4))), t = noi(L, s); R.push([p[0] - uz * t, p[1] + ux * t]); } return doc(R); };
// dốc lên từ 0 tới 1, hai đầu cong đứng
const doc01 = (t, k = .15) => { t = Math.min(1, Math.max(0, t)); const m = 1 / (1 - k); return t < k ? m * t * t / 2 / k : t > 1 - k ? 1 - m * (1 - t) ** 2 / 2 / k : m * (t - k / 2); };
const ben = (f, s, t) => { const p = f(s), [ux, uz] = huong(f(Math.max(0, s - 2)), f(Math.min(f.dai, s + 2))); return [p[0] - uz * t, p[1] + ux * t, [ux, uz]]; };
// mặt cầu quét dọc tuyến f từ s0 tới s1: w(s) = [nửa rộng trái, phải], y(s) cao độ; dac: dốc đắp đất có tường chắn; sat: đầu hở còn chờ đổ tiếp (0 đầu s0, 1 đầu s1)
const matCau = (B, f, s0, s1, w, y, o = {}) => {
  const day = o.day ?? 1.6, g0 = B.ct ? 0 : .6; // bản xa: gộp gờ lan can vào mặt cầu
  dam(B, f, s0, s1, s => { const [a, b] = w(s), h = y(s); return o.dac ? [[b, h + g0], [-a, h + g0], [-a, -.3], [b, -.3]] : [[b, h + g0], [-a, h + g0], [-a, h - .3], [1.9 - a, h - .6], [2.8 - a, h - day], [b - 2.8, h - day], [b - 1.9, h - .6], [b, h - .3]]; }, i => i ? BT : null);
  { const n = Math.max(1, Math.round((s1 - s0) / (B.ct ? 5 : 28))), R = [-1, 1].map(k => Array.from({ length: n + 1 }, (_, i) => { const s = lerp(s0, s1, i / n), p = ben(f, s, k < 0 ? -w(s)[0] : w(s)[1]); return [p[0], y(s) + g0, p[1]]; })); B.luoi(B.g, R, { k: 13 }, true); }
  if (B.ct) for (const k of [-1, 1]) { const t = s => k < 0 ? -w(s)[0] : w(s)[1] - .24; dam(B, f, s0, s1, s => { const a = t(s), h = y(s); return [[a + .24, h + .62], [a, h + .62], [a, h - .02], [a + .24, h - .02]]; }, BTM);
    const n = Math.round((s1 - s0) / 2.4), g = B.r; let q = null; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), p = ben(f, s, t(s) + .12), h = y(s), c = [p[0], h + 1.12, p[1]]; if (i % 2 === 0) B.o(p[0], h + .87, p[1], p[2], .08, .52, .08, THEP, false); if (q) { B.thanh(q, c, .09, .07, THEP); const e = [-p[2][1], p[2][0]], V = (r, d, u, v) => g.v(r[0], r[1] + d, r[2], e[0], 0, e[1], { uv: [u, v] }); g.quad(V(q, -.5, .497, .504), V(q, 0, .497, .996), V(c, 0, .253, .996), V(c, -.5, .253, .504)); } q = c; } }
  if (o.dac) { const n = Math.max(1, Math.round((s1 - s0) / 12)), P = k => Array.from({ length: n + 1 }, (_, i) => { const s = lerp(s0, s1, i / n), p = ben(f, s, k < 0 ? -w(s)[0] : w(s)[1]); return [p[0], p[1], y(s) + 1.2]; }); for (const L of [P(-1), P(1)]) for (let i = 0; i < n; i++) B.rails.push([L[i][0], L[i][1], L[i + 1][0], L[i + 1][1], -.5, L[i + 1][2]]); }
  for (const k of o.sat || []) if (B.ct) { const s = k ? s1 : s0, [a, b] = w(s), h = y(s), m = Math.round((a + b) / .55), d = k ? 1 : -1; for (let i = 0; i <= m; i++) for (const v of [-.12, -.42, i % 5 ? 0 : -day + .2]) { if (!v) continue; const t = lerp(-a + .3, b - .3, i / m); if (v < -.5 && (t < 2.9 - a || t > b - 2.9)) continue; const p = ben(f, s, t); B.thanh([p[0], h + v, p[1]], [p[0] + p[2][0] * d * 1.1, h + v, p[1] + p[2][1] * d * 1.1], .05, .05, GI); } }
};
// trụ hình nêm chân hẹp đầu rộng (nhánh N1.2), hai mặt có ô lõm; sat: thép chờ trên đầu trụ
const truNem = (B, x, z, u, h, w0 = 2.7, w1 = 4.8, d = 1.7, sat = 1) => { const e = [-u[1], u[0]]; B.tam(x, z, e, [[-w0 / 2, 0], [-w1 / 2, h - .7], [-w1 / 2, h], [w1 / 2, h], [w1 / 2, h - .7], [w0 / 2, 0]], d, BTM); if (!B.ct) return; for (const f of [-1, 1]) for (const [a, b] of [[[-w0 * .3, .9], [-w1 * .33, h - 1]], [[w0 * .3, .9], [w1 * .33, h - 1]], [[-w1 * .33, h - 1], [w1 * .33, h - 1]], [[-w0 * .3, .9], [w0 * .3, .9]]]) { const V = ([s, y]) => [x + e[0] * s + u[0] * f * (d / 2 + .005), y, z + e[1] * s + u[1] * f * (d / 2 + .005)]; B.thanh(V(a), V(b), .05, .05, BT); }
  if (sat) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) B.o(x + e[0] * (i / 8 - .5) * w1 * .6 + u[0] * s * d * .33, h + .75, z + e[1] * (i / 8 - .5) * w1 * .6 + u[1] * s * d * .33, e, .06, 1.6, .06, GI, false); B.chan(cn(x, z, e, w0 + .3, d + .3), -.5, h); };
// rào lưới thép thấp trên chân nhựa
const raoLuoi = (B, P, h = 1.7) => { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], [ux, uz, l] = huong(a, b), u = [ux, uz], n = Math.max(1, Math.round(l / 2.6)); if (!B.ct) { B.o((a[0] + b[0]) / 2, h * .5, (a[1] + b[1]) / 2, u, l, h * .5, .05, C('#8f9896')); continue; } B.songSat(a, b, .12, h, 1, 2.6); for (const y of [.14, h]) B.o((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, u, l, .06, .05, C('#aab2b0')); for (let k = 0; k <= n; k++) B.o(lerp(a[0], b[0], k / n), h / 2 + .02, lerp(a[1], b[1], k / n), u, .07, h, .07, C('#aab2b0'), false); } B.chan(P, -.5, h, false); };
// chồng trụ chống thép đỏ tháo ra xếp đứng dọc đoạn a-b
const truDo = (B, a, b, w, h) => { const [ux, uz, l] = huong(a, b); B.ct ? gianGiao(B, doc([a, b]), 0, l, w, h, GI_DO, GI_DO2) : B.o((a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2, [ux, uz], l, h, w, GI_DO2); };
// chồng thanh thép hình gỉ, chồng tấm ván khuôn
const dongThep = (B, x, z, u, l, n, c = GI, k = .42) => { if (!B.ct) return; for (let j = 0; j < 3; j++) for (let i = 0; i < n - j; i++) { const h = B.K.hash(i * 7 + j, x | 0) - .5, p = truc(x, z, u)(h * 1.4, (i - (n - j - 1) / 2) * k); B.o(p[0], .5 + j * .3, p[1], u, l * (.86 + .2 * Math.abs(h)), .26, k * .72, (i + j) % 3 ? c : GI2, false); } B.chan(cn(x, z, u, l, n * k), -.5, 1.4); };
const vanKhuon = (B, x, z, u, n) => { if (!B.ct) return; for (let i = 0; i < n; i++) { const h = B.K.hash(i, x | 0) - .5; B.o(x + h * .3, .38 + i * .16, z + h * .24, [u[0] + h * .1, u[1]], 3, .12, 1.5, i % 3 ? GI_CAM : GI2, false); } B.cot.push([x, z, 1.4, n * .16]); };

// Hiện trạng theo ảnh báo Tuổi Trẻ 14/12/2026 (ảnh chụp thẳng đứng nắn vào bản đồ, sai số khoảng 5 m): N1.1 đổ xong tới lý trình ~464, thêm một khoang ván khuôn trên giàn giáo; N1.3 kéo tới ~512, bắc qua đường w1347376161. Chưa nhánh nào thông xe.
moc('cong-truong-nut-an-phu', 3940, 985, 330, function* (B) {
  const ct = B.ct, may = ct ? (...a) => mayXuc(B, ...a) : () => {}, G1 = [[3926.9, 594.2], [3917.8, 685.3], [3874.3, 932.6], [3861.7, 1003.6], [3859.7, 1021.8], [3861.4, 1040.1], [3866.6, 1057.7], [3875.2, 1073.9], [3886.8, 1088.1], [3901.2, 1099.9], [3917.6, 1108.6], [3935.4, 1113.8], [3953.9, 1115.5], [3975.6, 1113.5], [3999.8, 1108.1], [4035.2, 1094.2], [4073.7, 1077.3], [4124.4, 1055.4]];
  // tim OSM dời ra khỏi làn Mai Chí Thọ cho mép cầu không lấn đường
  const N1 = doi(G1, [[0, -6], [60, -6], [80, -4.6], [100, -3.7], [200, -2.9], [300, -2.1], [400, -1.6], [446, -1.9], [466, 0], [763, 0]]), N2 = doc([[3888.7, 1142.2], [3932.1, 1136.4], [3962.3, 1128.5], [3988.2, 1118.3], [4019.8, 1102.8], [4035.2, 1094.2]]);
  const H = 7.3, A0 = 84, A1 = N1.dai, y = s => H * (s < 400 ? doc01((s - A0) / 170) : doc01((A1 - s) / 160)), W = () => [4.7, 4.7], S1 = 464, S3 = 512, NOI = 606; // cao mặt cầu 7,3 m: hơn nhánh N2 đang chạy 0,3 m; gầm trống 5,7 m
  // N1.3 rộng thêm ở chỗ N1.2 nhập vào
  const nhap = [[NOI, 13.2], [622, 10.4], [640, 8.1], [664, 5.6], [676, 4.7]], W3 = s => [4.7, s < NOI ? 4.7 : noi(nhap, s)];
  matCau(B, N1, A0, 182, W, y, { dac: 1 }); matCau(B, N1, 182, S1, W, y, { sat: [1] }); yield;
  matCau(B, N1, S3, NOI, W, y, { sat: [0] }); matCau(B, N1, NOI, 668, W3, y, {}); matCau(B, N1, 668, A1, W3, y, { dac: 1 }); matCau(B, N2, 80, 94, () => [4.3, 4.3], () => H - .02, { sat: [0] }); yield;
  for (const s of [184, 216, 248, 280, 312, 344, 376, 408, 438, 461]) { const p = N1(s); truLoe(B, p[0], p[1], p[2], y(s) - 1.6, 5.4, { than: 2.4, day: 1.8, c: BTM }); }
  for (const s of [517, 556, 588, 620, 650]) { const p = ben(N1, s, s > NOI ? (W3(s)[1] - 4.7) / 2 : 0); truLoe(B, p[0], p[1], p[2], y(s) - 1.6, s > NOI ? 7 : 5.4, { than: 2.4, day: 1.8, c: BTM }); }
  // khoang đang đóng ván khuôn trên giàn giáo thép đen, sắt sàn đã trải một nửa
  gianGiao(B, N1, 466, 490, 8.6, 5.5, GI_DEN, GI_DEN2); dam(B, N1, 465, 484, [[2.9, 5.78], [-2.9, 5.78], [-2.9, 5.6], [2.9, 5.6]], GI_CAM); for (const k of [-1, 1]) { dam(B, N1, 465, 480, [[2.9 * k + .06, 6.7], [2.9 * k - .06, 6.7], [2.9 * k - .06, 5.7], [2.9 * k + .06, 5.7]], GI_CAM); dam(B, N1, 465, 480, k > 0 ? [[4.9, 7.05], [2.8, 6.75], [2.8, 6.65], [4.9, 6.95]] : [[-2.8, 6.75], [-4.9, 7.05], [-4.9, 6.95], [-2.8, 6.65]], GI_CAM); }
  if (ct) { for (let s = 465.5; s < 477; s += .9) { const a = ben(N1, s, -4.4), b = ben(N1, s, 4.4); B.thanh([a[0], 7.12, a[1]], [b[0], 7.12, b[1]], .05, .05, GI); } for (let t = -4.2; t <= 4.3; t += .84) { const a = ben(N1, 464.4, t), b = ben(N1, 477, t); B.thanh([a[0], 7.18, a[1]], [b[0], 7.18, b[1]], .05, .05, GI); } for (let s = 484.6; s < 490; s += .9) { const p = N1(s); B.o(p[0], 5.62, p[1], [-p[2][1], p[2][0]], 8.8, .2, .16, GI_DEN2, false); } } yield;
  // dải công trường giữa hai chiều Mai Chí Thọ (đất trần, bỏ dải cỏ: sua-nen.json)
  const T = [[3896.4, 799], [3890.6, 831.2], [3881.8, 878.4], [3873, 925.6], [3864.6, 972.9], [3857.4, 1020.4], [3859.6, 1045.6], [3866, 1070], [3874.6, 1088]], D = [[3914, 800], [3907.8, 834.3], [3899.5, 881.5], [3891.2, 928.8], [3889.5, 960], [3889, 985], [3888.4, 1010], [3888, 1035], [3888.4, 1055], [3890.6, 1066], [3893, 1074]], HD = [-.17, .985];
  raoTon(B, [D[0], T[0], ...T.slice(1), D[10], ...[...D].reverse().slice(1)], '#2f7a55', 0);
  // trụ chống thép đỏ tháo ra xếp đứng dọc chân cầu: thứ dễ nhận nhất trong ảnh
  truDo(B, [3880.6, 953], [3874, 1001], 4.6, 5.6); truDo(B, [3885.8, 979], [3885.2, 996], 5, 4.8); truDo(B, [3875.4, 1046], [3882.6, 1062], 4.4, 6);
  B.hop(3884.6, 1019, HD, 9, 4.6, 0, 3, { lop: FI.ton, col: mau('#e4e6e2'), buoc: 1.6, colMai: mau('#8fb0a6'), mai: FI.roofT }); thung(B, 3885, 1030, HD, '#2f6f9a'); thung(B, 3904.4, 826, HD, '#e4e6e3'); thung(B, 3904.4, 826, HD, '#3a78b0', 2.6);
  cau(B, 3883, 1041, 1.9, 34, 1.1, C('#4a4f52'), C('#c2402a')); may(3893, 862, 2.2); may(3885, 935, -1.2); for (const [x, z, r, h] of [[3899, 846, 3.4, 1.7], [3887, 905, 3, 1.5], [3881, 1010, 2.4, 1.2]]) dongDat(B, x, z, r, h); dongThep(B, 3884, 948, HD, 9, 6); vanKhuon(B, 3880, 1033, HD, 7); vanKhuon(B, 3889, 918, HD, 5); bangCT(B, 3885, 1080.6, -.55, .83); bangCT(B, 3905, 797.6, -.17, -.985); yield;
  // rào chặn hai đầu dốc: mặt cầu chưa thông xe
  for (const [s, k] of [[A0 - .5, -1], [A1 + .3, 1]]) { const q = t => { const p = ben(N1, Math.min(A1, s), t); return [p[0] + p[2][0] * (s > A1 ? .3 : 0), p[1] + p[2][1] * (s > A1 ? .3 : 0)]; }; raoNhua(B, q(-4.8), q(4.8)); const a = ben(N1, s - k * 5, 0); raoTon(B, [[a[0] + a[2][1] * 4.4, a[1] - a[2][0] * 4.4], [a[0] - a[2][1] * 4.4, a[1] + a[2][0] * 4.4]], '#2f7a55'); B.rails.push([...q(-5), ...q(5), -.5, 3]); bangCT(B, a[0], a[1], a[2][0] * k, a[2][1] * k); }
  // bãi dưới N1.3: đất trần, thép xếp chồng, trụ N1.2 đứng chờ
  const E = [[3951, 1101.4], [3993, 1088.6], [4031, 1076.2], [4036.6, 1088.4], [4041.4, 1099.4], [4022.7, 1110.3], [3998.9, 1120.5], [3974.2, 1130.3], [3948, 1138.6], [3935, 1141.4], [3925.6, 1134], [3922.6, 1118], [3928, 1106.4]]; raoTon(B, [...E.slice(4), ...E.slice(0, 4)], '#2f7a55', 0);
  truDo(B, [3944, 1126.6], [3966, 1121.4], 4.2, 4.8); { const p = N2(50), q = N2(85); truNem(B, p[0], p[1], p[2], 5.5); truLoe(B, q[0], q[1], q[2], H - 1.62, 5, { than: 2.4, day: 1.8, c: BTM }); }
  dongThep(B, 3988, 1096.4, [.95, -.31], 9, 7); dongThep(B, 4010, 1090, [.95, -.31], 8, 5, GI_DO2); thung(B, 3956, 1107.6, [.95, -.31], '#8fb3b8'); may(4000, 1115.4, 2.8); dongDat(B, 3936, 1118, 2.6, 1.3); vanKhuon(B, 3972, 1106, [.98, -.2], 6); yield;
  // đồ thi công còn bỏ trên mặt N1.3
  if (ct) for (const [s, t, k] of [[522, -2.6, 0], [530, 1.8, 1], [543, -2.4, 1], [552, 2, 0], [566, -2, 1], [584, 1.4, 0], [598, 6, 1], [612, 7.4, 0], [618, -2.4, 1]]) { const p = ben(N1, Math.min(s, 600), s > 600 ? 1 : t > 4 ? 2 : t), h = y(s); for (let i = 0; i < 6; i++) B.o(p[0] - p[2][1] * (i - 2.5) * .32, h + .14 + (i % 2) * .1, p[1] + p[2][0] * (i - 2.5) * .32, p[2], k ? 5 : 3, .16, .22, i % 3 ? k ? GI : GI_CAM : C('#b99b6b'), false); }
  // rào ôm chân trụ đầu N1.3 trên đảo
  { const R = [[3885, 1088.4], [3893, 1088.6], [3901.4, 1094.6], [3903.6, 1100.6], [3899.6, 1104], [3890, 1099.4], [3884.4, 1093.4]]; datTran(B, R, .05); raoTon(B, [...R, R[0]], '#2f7a55', 0, 1.5); }
  // lòng nút: ô hầm hở HC1-02 (hố thật nằm trong dữ liệu đường), rào ôm, hai trụ N1.2, thép và máy
  { const R = [[3861, 1131.4], [3870.4, 1121], [3878, 1117.4], [3880.8, 1118.7], [3889.6, 1128.6], [3894.4, 1138], [3890.6, 1149.6], [3881, 1155.6], [3870, 1148.4], [3861.6, 1141.6]], ho = [[3880.4, 1120], [3886.9, 1126.7], [3875.9, 1137.6], [3868.6, 1131]], v = [-.71, .7]; datTran(B, R, .05, ho); raoTon(B, [...R, R[0]], '#2f7a55', 0, 1.5);
    const p = N2(3); truNem(B, p[0] - .6, p[1] + .8, p[2], 5.5); longThep(B, 3866.4, 1143, [.99, -.08], 6.4, 0); dongThep(B, 3890, 1134.4, v, 6, 5, GI_CAM); dongThep(B, 3880.4, 1141.4, v, 8, 7); if (ct) { for (const k of [-.7, .7]) { B.o(3884.4 + k, 1.5, 1148.4 + k, [.71, .7], 7, .3, .3, GI_DO, false); B.o(3884.4 + k, .5, 1148.4 + k, [.71, .7], 7, .3, .3, GI_DO, false); for (let i = 0; i < 7; i++) B.o(3884.4 + k + (i - 3) * .7, 1, 1148.4 + k + (i - 3) * .69, [.71, .7], .14, .9, .14, GI_DO, false); } B.o(3879, 1.4, 1150.4, [.8, .6], 2.2, 2.6, 2, C('#c9ccbd')); B.cot.push([3879, 1150.4, 1.4, 2.7]); }
    may(3865.4, 1134.6, .8); bangCT(B, 3876, 1150.8, -.6, .8); } yield;
  // N1.2 dọc dải giữa Lương Định Của: trụ nêm đứng chờ dầm, rào lưới hai bên
  { const u = [.998, -.052]; for (const [x, z, w0, w1] of [[3819.4, 1145.8, 2.7, 4.8], [3795, 1147, 2.7, 4.8], [3763, 1150.8, 2.7, 4.8], [3742, 1153.6, 2.2, 3.4]]) truNem(B, x, z, u, 5.5, w0, w1); const L = [[3806, 1134.4], [3790, 1138.4], [3762, 1146.6], [3740, 1151.6]], S = [[3740, 1155.4], [3762, 1155], [3798, 1153.6], [3804, 1150]]; raoLuoi(B, [...S, ...L, S[0]]);
    may(3785, 1149.6, -.1); vanKhuon(B, 3777, 1147, [1, 0], 6); vanKhuon(B, 3774, 1152.6, [.98, .2], 4); dongDat(B, 3754, 1151.4, 2, 1); dongThep(B, 3801, 1141.6, [.97, -.24], 7, 4); }
  // trụ N1.2 giữa Mai Chí Thọ đứng ở khe hai nhóm làn: rào lưới ôm riêng, hai đầu chặn thanh nhựa, đèn báo trên mũi rào
  { const t = [-.18, .984], V = (n, s) => [3819.4 + t[0] * s + t[1] * n, 1145.8 + t[1] * s - t[0] * n], R = [[-1.4, -3.8], [.75, -5.4], [2.9, -3.8], [2.9, 3.8], [.75, 5.4], [-1.4, 3.8]].map(q => V(...q)); raoLuoi(B, [...R, R[0]]); for (const s of [-6.3, 6.3]) raoNhua(B, V(-1.2, s), V(2.7, s));
    for (const p of [R[1], R[4]]) { if (ct) B.o(p[0], 1, p[1], t, .07, 2, .07, GI, false); B.longDen(p[0], 2.14, p[1], t, .22, .24, VANGM); B.den.push([p[0], p[1], 11, [255, 176, 84], 1.5]); } }
  // cột đèn giao thông chỗ dải ngăn đã phá: đứng trên đế bê tông sọc đỏ trắng
  for (const [x, z, a] of [[3832.49, 1092.72, 2.97], [3856.38, 1074.99, -2.793]]) { const u = [Math.sin(a), Math.cos(a)]; B.o(x, .22, z, u, 2.2, .44, 1.2, BTM); for (const s of [-1, 1]) { B.bien('rao', x + u[0] * s * 1.11, .26, z + u[1] * s * 1.11, u[0] * s, u[1] * s, 1.2, .2); B.bien('rao', x - u[1] * s * .61, .26, z + u[0] * s * .61, -u[1] * s, u[0] * s, 2.2, .2); } B.cot.push([x, z, .6, .6]); }
  denPha(B, 3884, 972, 1.9); denPha(B, 3872.4, 1035, -1.2); denPha(B, 3978, 1127.2, -1); denPha(B, 4034, 1092, 2.4); denPha(B, 3869, 1124.6, .8);
  B.den.push([3882, 940, 26, [255, 240, 210], 1.5], [3874, 1030, 24, [255, 240, 210], 1.5], [3985, 1110, 30, [255, 240, 210], 1.5], [3956, 1118, 22, [255, 240, 210], 1.5], [3875, 1134, 24, [255, 240, 210], 1.5]);
});

moc('cong-truong-nut-my-thuy', 6410, 3620, 262, function* (B) {
  const ct = B.ct, F = doc([[6628, 3753.1], [6573.9, 3688], [6550, 3646.1], [6533.2, 3610.3], [6507.6, 3563.8], [6484.2, 3536.4], [6453.2, 3518], [6417.9, 3510.5], [6382, 3514.8], [6358.9, 3518.3], [6338.7, 3526.2], [6325, 3535.1], [6309.2, 3559.7], [6292.6, 3584.6], [6283, 3617.9], [6277.9, 3650.3], [6271, 3683], [6269.1, 3695.7], [6262.3, 3715.6], [6248.6, 3742.6], [6195, 3818.2]]), thep = C('#7f9188'), thep2 = C('#64766e');
  // hai dải dầm hộp thép đã lao, đà ngang chìa ra hai bên
  const s0 = 530, s1 = 657; for (const t of [-2.3, 2.3]) dam(B, F, s0, s1, [[1, 13], [-1, 13], [-1, 11.3], [1, 11.3]], thep, t); if (ct) for (let s = s0 + 1; s < s1; s += 2.6) { const p = F(s), e = [-p[2][1], p[2][0]]; B.o(p[0], 12.78, p[1], e, 9.4, .26, .22, thep2); B.o(p[0], 12.1, p[1], e, 2.6, 1, .16, thep2, false); }
  // trụ dưới dầm có sàn thao tác màu cam; các trụ còn lại đứng chờ dầm
  for (const s of [534, 575, 616, 654]) { const p = F(s), e = [-p[2][1], p[2][0]]; truLoe(B, p[0], p[1], p[2], 11.1, 7.4, { than: 2.8, day: 2 }); B.o(p[0], 11.2, p[1], e, 10.4, .2, 3.4, CAM); if (ct) for (const a of [-1, 1]) { const q = [p[0] + p[2][0] * a * 1.6, p[1] + p[2][1] * a * 1.6]; for (const y of [11.8, 12.3]) for (const b of [-1, 1]) B.o(q[0] + e[0] * b * 4.4, y, q[1] + e[1] * b * 4.4, e, 1.6, .06, .06, CAM, false); for (const b of [-5.1, -3.7, 3.7, 5.1]) B.o(q[0] + e[0] * b, 11.8, q[1] + e[1] * b, e, .06, 1.1, .06, CAM, false); } }
  [[492, 11.1], [352, 11.1], [324, 10.8], [224, 10.6], [192, 10.6], [160, 9.8], [128, 8.6], [98, 6.6]].forEach(([s, h], i) => { const p = F(s); truLoe(B, p[0], p[1], p[2], h, i % 3 === 2 ? 0 : 7.4, { than: 2.8, day: 2, sat: i % 3 !== 0, c: i % 2 ? BTM : BT }); }); { const p = F(68); longThep(B, p[0], p[1], p[2], 5.4, 3.4); }
  // bãi thi công trong lòng nhánh rẽ: đất đỏ, cẩu giàn, dầm chờ, thùng văn phòng, ván khuôn
  const Q = [[6262, 3601], [6300, 3598], [6309, 3618], [6303, 3650], [6292, 3676], [6279, 3701], [6262, 3722], [6252, 3745], [6240, 3738], [6240, 3725], [6246, 3700], [6257, 3660], [6260, 3630]]; datBun(B, Q); raoTon(B, [Q[8], Q[9], Q[10], Q[11], Q[12], Q[0], Q[1], Q[2], Q[3]], '#3d7f8f'); raoNhua(B, Q[3], Q[4]); raoNhua(B, Q[4], Q[5]);
  cau(B, 6298, 3634, 2.75, 48, 1.15, C('#7d94a3'), C('#3f6f94')); mayXuc(B, 6271, 3612, .5); thung(B, 6266, 3626, [.1, .995], '#d9dcd8'); thung(B, 6266, 3626, [.1, .995], '#c2562e', 2.6); thung(B, 6262.6, 3662, [.25, .97], '#3a78b0'); for (const [x, z, r, h] of [[6296, 3611, 3.6, 1.9], [6262, 3684, 2.8, 1.4], [6286, 3672, 2.6, 1.2]]) dongDat(B, x, z, r, h, '#a5744a');
  if (ct) { for (let i = 0; i < 3; i++) { B.o(6294 - i * 1.4, .7 + (i % 2) * .02, 3652 - i * .4, [.35, -.937], 11, 1.2, .9, thep); B.cot.push([6294 - i * 1.4, 3652, .8, 1.4]); } boSat(B, 6255, 3708, [.5, .866]); B.o(6271.4, 1.2, 3640, [.15, .99], 3.4, 2.4, 1.2, XANHL); }
  bangCT(B, 6281, 3598.4, 0, -1); raoNhua(B, [6520, 3622], [6508, 3598]); raoNhua(B, [6560, 3690], [6545, 3664]);
  denPha(B, 6264, 3650, -.6); denPha(B, 6303, 3612, 2.4); denPha(B, 6248, 3716, -1);
  B.den.push([6280, 3630, 26, [255, 240, 210], 1.5], [6268, 3690, 24, [255, 240, 210], 1.5], [6296, 3612, 18, [255, 240, 210], 1.5]);
  // cầu vượt nhánh phải Võ Chí Công (w1413293950): mặt cầu đã có hai đầu, hở giữa nút; tim lệch về phía cầu đang chạy 3,1 m cho khỏi lấn đường gom. Cao độ theo cầu bên trái
  { const V = doi([[6269.6, 3789.5], [6288.5, 3766.2], [6303.1, 3748.1], [6419.6, 3609.1], [6534.6, 3476], [6609, 3389]], [[0, -3.1], [600, -3.1]]), W = () => [8.5, 8.5], y = s => 7.2 * (s < 220 ? doc01(s / 142, .12) : doc01((468 - s) / 146, .12)), day = 1.9;
    matCau(B, V, 1, 62, W, y, { dac: 1 }); matCau(B, V, 62, 163, W, y, { day, sat: [1] }); yield; matCau(B, V, 262, 408, W, y, { day, sat: [0] }); matCau(B, V, 408, 466, W, y, { dac: 1 }); yield;
    for (const s of [66, 90, 122, 157, 268, 302, 336, 370, 402]) { const p = ben(V, s, 0); truLoe(B, p[0], p[1], p[2], y(s) - day, 11, { than: 4, day: 2, c: BTM }); }
    for (const [a, b] of [[62, 90], [380, 408]]) for (const t of [-8.5, 8.5]) { const p = ben(V, a, t), q = ben(V, b, t); B.rails.push([p[0], p[1], q[0], q[1], -.5, y((a + b) / 2)]); } // gầm thấp dưới 2,6 m: không chui vào được
    for (const [s, k] of [[1, 1], [466, -1]]) { const p = ben(V, s, -8.6), q = ben(V, s, 8.6), a = ben(V, s + k * 5, -8.2), b = ben(V, s + k * 5, 8.2), m = ben(V, s + k * 5, 0); raoNhua(B, p.slice(0, 2), q.slice(0, 2)); B.rails.push([p[0], p[1], q[0], q[1], -.5, 3]); raoTon(B, [[a[0], a[1]], [b[0], b[1]]]); bangCT(B, m[0], m[1], -m[2][0] * k, -m[2][1] * k); }
    // hố móng trụ giữa: máy đào, lồng thép trụ kẹp dầm chữ I gỉ
    const R = [[168, -7.6], [196, -7.6], [196, 3.4], [168, 4.2]].map(([s, t]) => { const p = ben(V, s, t); return [p[0], p[1]]; }); datTran(B, R); raoTon(B, [...R, R[0]], '#2f7a55', 0); { const p = ben(V, 188, -1.6), e = [-p[2][1], p[2][0]]; longThep(B, p[0], p[1], p[2], 5.6, 1.8); for (const a of [-1.9, 1.9]) for (const b of [-1.4, 1.4]) B.o(p[0] + e[0] * a + p[2][0] * b, 3, p[1] + e[1] * a + p[2][1] * b, e, .3, 6, .3, GI_CAM, false); for (const h of [1.9, 3.8]) for (const b of [-1.4, 1.4]) B.o(p[0] + p[2][0] * b, h, p[1] + p[2][1] * b, e, 4.6, .3, .26, GI_CAM); }
    { const p = ben(V, 176, -2), q = ben(V, 174, 1.6); mayXuc(B, p[0], p[1], -.6); dongThep(B, q[0], q[1], q[2], 7, 5); }
    if (ct) { for (const [s, t] of [[158, -6], [150, 3], [266, 5], [274, -4], [288, 2], [300, -5.5], [350, 4]]) { const p = ben(V, s, t), h = y(s); for (let i = 0; i < 5; i++) B.o(p[0] - p[2][1] * (i - 2) * .34, h + .14 + (i % 2) * .1, p[1] + p[2][0] * (i - 2) * .34, p[2], 5, .16, .22, i % 2 ? GI : C('#b99b6b'), false); } for (const s of [161.5, 263.5]) for (const t of [-8.3, 8.3]) { const p = ben(V, s, t); B.o(p[0], y(s) + .5, p[1], p[2], 5, 1.3, .06, LUOI); } { const p = ben(V, 292, 5); B.o(p[0], y(292) + 1.1, p[1], p[2], 2.2, 2.2, 1.8, C('#4f6f9a')); } }
    B.den.push([...ben(V, 180, 0).slice(0, 2), 20, [255, 240, 210], 1.5]); { const p = ben(V, 195, -6.6); denPha(B, p[0], p[1], 2.4); } }
});

// ================= Lô Lotte Eco Smart City (khởi công 23/10/2026): đất san trống, khoan cọc thử, chưa có toà nào. Ranh theo rào OSM w1222153999; chỗ đặt từng máy là đoán =================
// giàn khoan cọc nhồi, đóng cọc: thân bánh xích, tháp giàn đứng, cần khoan
const mayKhoan = (B, x, z, goc, h, c) => {
  const u = [Math.cos(goc), Math.sin(goc)], e = [-u[1], u[0]], P = (a, y, t) => [x + u[0] * a + e[0] * t, y, z + u[1] * a + e[1] * t], O = (a, y, t, l, hh, w, k) => { const p = P(a, y, t); B.o(p[0], p[1], p[2], u, l, hh, w, k); };
  for (const t of [-1.9, 1.9]) O(0, .5, t, 5.6, 1, .8, DEN); O(-.6, 1.9, 0, 5.4, 1.7, 2.8, c); O(1.5, 2.3, 1.3, 1.6, 1.8, 1, c); O(-3.6, 1.8, 0, 1, 1.8, 3.2, DEN); if (!B.ct) { O(3.6, h / 2, 0, .9, h, .9, c); return; }
  O(1.56, 2.6, 1.3, 1.64, .9, 1.06, C('#2a3942')); const n = Math.round(h / 1.8); for (const a of [-.5, .5]) for (const t of [-.5, .5]) B.thanh(P(3.6 + a, .4, t), P(3.6 + a, h, t), .1, .1, c);
  for (let i = 0; i < n; i++) { const y0 = .4 + (h - .4) * i / n, y1 = .4 + (h - .4) * (i + 1) / n, k = i % 2 ? .5 : -.5; for (const t of [-.5, .5]) B.thanh(P(3.6 + k, y0, t), P(3.6 - k, y1, t), .055, .055, c); for (const a of [-.5, .5]) B.thanh(P(3.6 + a, y0, k), P(3.6 + a, y1, -k), .055, .055, c); }
  O(4.4, h * .56, 0, .42, h * .84, .42, C('#8d9290')); O(4.4, 1, 0, 1.1, 1.8, 1.1, GI2); O(4, h * .5, 0, 1, 1.6, 1.3, DEN); O(3.9, h + .2, 0, 2, .4, .8, DEN); for (const t of [-.7, .7]) B.thanh(P(-2.4, 2.8, t), P(3.2, h * .62, t * .6), .16, .16, C('#c9cdce')); B.thanh(P(-3, 2.8, 0), P(3.2, h - .6, 0), .05, .05, DEN); B.cot.push([x, z, 2.8, 3], [...[0, 2].map(i => P(4, 0, 0)[i]), 1, h]);
};
moc('lotte-eco-smart-city', -157, 3333, 215, function* (B) {
  const P = [[-326, 3213], [-140, 3206], [-23, 3201], [-22.5, 3245], [-18, 3296.5], [-8.5, 3342], [9, 3411], [-88, 3431], [-188.9, 3449], [-291, 3466], [-303, 3416], [-311, 3364], [-319, 3277]], TR = '#e6e8e6', XR = '#2b6a5e', ct = B.ct;
  // rào tôn trắng, xen vài mảng xanh, chừa cổng xe (đóng)
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], n = Math.max(1, Math.round(huong(a, b)[2] / 34)); for (let k = 0; k < n; k++) { const q = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; raoTon(B, [q(k / n), q((k + 1) / n)], ct && (i * 3 + k) % 5 === 2 ? XR : TR, 0, 2.6); } }
  if (ct) { B.bien('lt', -312.5, 2, 3350, -1, .09, 8, .9); B.bien('lt', -12.9, 2, 3320, 1, -.21, 8, .9); B.bien('lt', -140, 2, 3440.5, .176, .98, 8, .9); } yield;
  // đường tạm bê tông giữa lô, bãi nhựa góc tây nam, vệt bùn
  for (const [Q, c] of [[[[-310, 3352], [-160, 3339], [-12, 3325], [-14, 3319], [-160, 3333], [-311, 3346]], 13], [[[-163, 3339], [-157, 3339], [-145, 3438], [-151, 3439]], 13], [[[-289, 3463], [-300, 3412], [-254, 3404], [-244, 3455]], 12]]) B.phang(Q, .07, { k: c }); yield;
  const XL = C('#2f9c8c'), DO2 = C('#b5342a'), LAM = C('#3f6fa8'); [[-212, 3398, .4, 27, XL], [-96, 3388, 2.6, 24, XL], [-58, 3290, 1.4, 29, DO2], [-190, 3268, -.8, 25, XL], [-266, 3288, .2, 22, DO2]].forEach(a => mayKhoan(B, ...a)); yield;
  for (const [x, z, g, l, n, c] of [[-128, 3302, 2.2, 38, 1.3, XL], [-86, 3244, .7, 42, 1.26, XL], [-236, 3326, -1.9, 34, 1.2, LAM]]) cau(B, x, z, g, l, n, c, c); yield;
  for (const [x, z, g] of [[-240, 3372, .5], [-124, 3410, 2.4], [-60, 3256, -2.2], [-168, 3230, 1.2]]) ct && mayXuc(B, x, z, g); for (const [x, z, r, h] of [[-248, 3380, 5, 2.4], [-56, 3246, 4.4, 2.2], [-160, 3222, 4, 1.9], [-106, 3414, 3.6, 1.6]]) dongDat(B, x, z, r, h, '#7f5a3c');
  // văn phòng, kho: hai dãy container, nhà mái đỏ sát Mai Chí Thọ, bồn bentonit xanh
  B.hop(-28, 3405, [.98, -.2], 24, 11, 0, 6.4, { lop: FI.s8, col: mau('#eceae4'), buoc: 3.4, tang: 2, mai: FI.roofT, colMai: mau('#a5342c') }); const u = [.986, -.166]; for (let i = 0; i < 4; i++) { thung(B, -214 + i * 7, 3444 - i * 1.18, u, i % 2 ? '#dfe2df' : '#3a78b0'); if (i < 3) thung(B, -214 + i * 7, 3444 - i * 1.18, u, '#e4e6e3', 2.6); } thung(B, -311, 3318, [.09, 1], '#4a7f5a'); thung(B, -310.4, 3326, [.09, 1], '#c2562e');
  for (let i = 0; i < 4; i++) { const x = -196 + i * 4.2, z = 3420 - i * .6; B.tru(x, z, 1.7, 0, 7.4, C('#3b78a8'), ct ? 12 : 6); } for (const [x, z, g, n] of [[-140, 3366, .3, 7], [-112, 3352, .1, 6], [-206, 3352, -.2, 7], [-78, 3356, 1.2, 5]]) dongThep(B, x, z, [Math.cos(g), Math.sin(g)], 11, n, n > 6 ? GI : C('#4f6f86')); vanKhuon(B, -138, 3380, [1, 0], 6);
  denPha(B, -299, 3400, .4); denPha(B, -160, 3438, -1.4); denPha(B, -22, 3334, 2.8); denPha(B, -160, 3212, 1.5);
  for (const [x, z] of [[-210, 3398], [-96, 3382], [-66, 3282], [-184, 3270], [-256, 3290], [-90, 3240]]) B.den.push([x, z, 34, [255, 244, 220], 1.5]);
});

// ================= Bến du thuyền Đảo Kim Cương, nhạc nước Global City =================
const NUOC = -1.7;
// du thuyền nhỏ: vỏ trắng, dải kính tối, buồng lái, sàn nóc
const duThuyen = (B, x, z, u, L, k) => {
  const T = truc(x, z, u), W = L * .27, y = NUOC, n = B.ct ? 9 : 3, vo = C('#f0f1ef'), kinh = C('#1d2a33'), go = C('#a9825a'), b = s => W / 2 * (s < .55 ? .94 + .1 * s : Math.max(.03, 1 - ((s - .55) / .45) ** 2.1)), R = [];
  for (const [q, d] of [[.72, -.35], [.9, .35], [1, 1.35]]) { const h = []; for (let i = 0; i <= n; i++) { const s = i / n, p = T((s - .5) * L * (q < 1 && s === 1 ? .95 : 1), b(s) * q); h.push([p[0], y + d + (d > 1 ? .45 * s * s : 0), p[1]]); } for (let i = n; i >= 0; i--) { const s = i / n, p = T((s - .5) * L * (q < 1 && s === 1 ? .95 : 1), -b(s) * q); h.push([p[0], y + d + (d > 1 ? .45 * s * s : 0), p[1]]); } h.push(h[0]); R.push(h); }
  B.luoi(B.d, R, vo); { const g = B.d, h = R[2]; for (let i = 0; i < n; i++) { const m = 2 * n + 1, P = [h[i], h[i + 1], h[m - i - 1], h[m - i]].map(p => g.v(p[0], p[1], p[2], 0, 1, 0, i < n * .35 ? go : vo)); g.tg(P[0], P[1], P[2]); g.tg(P[0], P[2], P[3]); } } // boong
  const O = (s, yy, l, h, w, c) => { const p = T(s * L, 0); B.o(p[0], y + yy, p[1], u, l * L, h, w * W, c); }; O(-.02, 1.95, .5, 1.3, .74, vo); O(-.01, 2.12, .515, .6, .76, kinh); O(-.05, 2.68, .52, .16, .86, vo); if (L > 11) { O(-.02, 3.2, .26, .8, .56, vo); O(.02, 3.42, .22, .4, .58, kinh); O(-.06, 4.4, .3, .1, .66, vo); }
  if (B.ct) { for (const e of [-1, 1]) { const p = T(-.16 * L, e * W * .3), q = T(.06 * L, e * W * .3); for (const v of [p, q]) B.o(v[0], y + 3.5, v[1], u, .07, 1.8, .07, C('#c9cdce'), false); for (let i = 0; i < 5; i++) { const v = T((.22 + i * .055) * L, e * b(.72 + i * .055) * .94); B.o(v[0], y + 2, v[1], u, .04, .7, .04, C('#c9cdce'), false); } } const m = T(-.12 * L, 0); B.o(m[0], y + 5, m[1], u, .06, 1.6, .06, C('#c9cdce'), false); }
};
moc('ben-du-thuyen-dao-kim-cuong', 3312, 2486, 56, B => {
  const ct = B.ct, a = [3262, 2510.4], b = [3345, 2466.9], [ux, uz, l] = huong(a, b), u = [ux, uz], F = (s, t) => [a[0] + ux * s + uz * t, a[1] + uz * s - ux * t], ke = C('#b5b0a2'), go = C('#9a7a55'); // t dương ra phía sông
  // kè đá, lối dạo lát gỗ, lan can
  { const m = F(l / 2, -.6); B.o(m[0], -1.6, m[1], u, l, 3.4, 1.2, ke); const p = F(l / 2, -3.4); if (ct) B.o(p[0], .06, p[1], u, l, .16, 5, go, false); B.songSat(F(.5, -.3), F(l - 25, -.3), .1, 1.15, 1); B.rails.push([...F(0, -.3), ...F(l, -.3), -.5, 1.2]); }
  // cầu phao và bốn tàu đậu chéo
  { const P = F(66, 5.2), D = 26; B.o(P[0], NUOC + .32, P[1], u, D, .5, 2.6, C('#c9c3b2')); if (ct) { B.o(P[0], NUOC + .6, P[1], u, D - .1, .06, 2.4, go, false); for (let i = 0; i < 5; i++) { const q = F(54 + i * 6, 6.8); B.tru(q[0], q[1], .19, -5, 1.6, C('#dfe2e2'), 8); B.tien(q[0], q[1], [[.2, 1.6], [.02, 2]], 8, C('#2f5f86')); } const g0 = F(61, -.6), g1 = F(56, 4.6); B.thanh([g0[0], .1, g0[1]], [g1[0], NUOC + .66, g1[1]], 1.3, .14, C('#aeb4b5')); for (const e of [-.6, .6]) B.thanh([g0[0] + ux * e, 1, g0[1] + uz * e], [g1[0] + ux * e, NUOC + 1.6, g1[1] + uz * e], .06, .06, C('#c9cdce')); for (let i = 0; i < 4; i++) { const q = F(55.4 + i * 7, 4.4); B.o(q[0], NUOC + 1.1, q[1], u, .24, 1, .24, TRANG); } }
    const V = [[-.35, .94, 17, 53, 15.2], [-.42, .91, 13, 62, 13.4], [-.42, .91, 14.4, 69, 14.2], [-.42, .91, 11, 76, 12.2]]; V.forEach(([, , L, s], i) => { const q = F(s, 7.4 + L / 2), w = [uz * .96 + ux * -.28, -ux * .96 + uz * -.28], m = Math.hypot(...w); duThuyen(B, q[0], q[1], [w[0] / m, w[1] / m], L, i); }); }
  // nhà câu lạc bộ bến tàu: hộp kính mái trắng, dãy mái che dọc bờ
  { const c = [3313.4, 2495.8], w = [ux, uz], T = truc(c[0], c[1], w); B.hop(c[0], c[1], w, 17, 9.4, 0, 6.6, { lop: FI.glassB, col: mau('#e9e6dd'), buoc: 3.4, tang: 2, mai: null }); B.o(c[0], 6.9, c[1], w, 19.6, .55, 12, TRANG); if (ct) { B.o(c[0], 3.4, c[1], w, 18.4, .3, 10.8, TRANG); for (let i = 0; i < 6; i++) { const p = T(-9 + i * 3.6, -5.4); B.o(p[0], 3.3, p[1], w, .24, 6.6, .24, TRANG); B.cot.push([p[0], p[1], .2, 6.6]); } } }
  for (let i = 0; i < 3; i++) { const p = F(20 + i * 8.4, -10.5); B.o(p[0], 3.1, p[1], u, 7.2, .2, 5.4, i % 2 ? C('#d9dcd9') : TRANG); if (ct) { for (const x of [-3, 3]) for (const t of [-2.2, 2.2]) { const q = F(20 + i * 8.4 + x, -10.5 + t); B.o(q[0], 1.55, q[1], u, .14, 3.1, .14, THEP, false); } for (const x of [-1.6, 1.6]) { const q = F(20 + i * 8.4 + x, -10.5); B.o(q[0], .72, q[1], u, 1.1, .08, 1.1, go); B.o(q[0], .36, q[1], u, .12, .7, .12, THEP, false); for (const y of [-.9, .9]) { const r = F(20 + i * 8.4 + x + y, -10.5); B.o(r[0], .42, r[1], u, .45, .84, .45, C('#5d6a6e'), false); } } } }
  for (const s of [14, 40, 68, 88]) { const p = F(s, -5.6); if (ct) { B.tru(p[0], p[1], .07, 0, 4, DEN, 6); B.o(p[0], 4.1, p[1], u, .5, .2, .5, C('#fff4d8')); } B.den.push([p[0], p[1], 16, [255, 226, 176], 1.5]); }
});

// nhạc nước: tia nước là dải mặt mỏng có toạ độ (u ngang, v cao, pha, màu); ban ngày tắt, đêm phun theo nhịp
const nuocMat = patch(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, color: 0xffffff }), {
  key: 'q2nhacnuoc', vPars: 'uniform float uNight;attribute vec4 tia;attribute vec4 cao;varying vec4 vTia;varying float vCao;',
  vert: 'vTia=tia;{float t=uTime,n=.5+.5*sin(t*1.7+tia.z*1.3);n*=.6+.4*sin(t*.61+tia.z*.23);float k=mix(.34,1.,clamp(n,0.,1.))*smoothstep(.35,.9,uNight),v=tia.y;vCao=cao.x*k;if(tia.w<.5){transformed.y+=(1.3*v-.3*v*v*(1.+length(cao.zw)))*vCao;transformed.xz+=cao.zw*(.75+.25*sin(t*.8+tia.z*.1))*vCao*v*(.45+.55*v);}}',
  fPars: 'varying vec4 vTia;varying float vCao;', color: '{float d=clamp(abs(vTia.x),0.,1.),v=clamp(vTia.y,-1.,1.),s=fract(sin(mod(floor(vTia.x*7.+v*3.)+floor((v*vCao-uTime*8.)*2.6)*17.3+vTia.z,628.3))*43758.5);float a=(1.-d)*(1.-d)*(.5+.5*s)*(1.-.75*v)*(1.-smoothstep(.7,1.,v))+.5*(1.-smoothstep(0.,.3,d))*(1.-v);if(vTia.w>.5)a=.34*pow(max(0.,1.-length(vec2(vTia.x,v))),1.6);vec3 c=mix(vec3(.42,.22,1.),vec3(.12,.6,1.),.5+.5*sin(uTime*.5+vTia.z*.35));c=mix(c,vec3(1.,.25,.7),smoothstep(.5,1.,sin(uTime*.33+vTia.z*.12)));c=mix(c,vec3(1.),.3*(1.-v)*step(vTia.w,.5)*(1.-d));diffuseColor.rgb=c*1.6;diffuseColor.a=clamp(a,0.,1.)*smoothstep(.3,.9,uNight);}',
});
// L: [x, z, cao, rộng, pha, nghiêng x, nghiêng z]; cao = 0: quầng sáng trên mặt nước, rộng là bán kính
const tiaNuoc = L => {
  const P = [], A = [], H = [], I = []; for (const [x, z, h, w, f, nx = 0, nz = 0] of L) {
    if (!h) { const v = P.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + a * w, NUOC + .16, z + b * w); A.push(a, b, f, 1); H.push(0, 0, 0, 0); } I.push(v, v + 2, v + 1, v, v + 3, v + 2); continue; }
    const m = nx || nz ? 5 : 2; for (let k = 0; k < 2; k++) for (let j = 0; j < m; j++) { const v = P.length / 3, t = j / (m - 1), r = w * (.35 + .65 * t); for (const a of [-1, 1]) { P.push(x + (k ? 0 : r * a), NUOC + .1, z + (k ? r * a : 0)); A.push(a, t, f, 0); H.push(h, 0, nx, nz); } if (j < m - 1) I.push(v, v + 1, v + 3, v, v + 3, v + 2); }
  }
  const g = new THREE.BufferGeometry(), T = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); T('position', P, 3); T('tia', A, 4); T('cao', H, 4); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 30; return g;
};
moc('nhac-nuoc-global-city', 6240, -250, 198, B => {
  const ct = B.ct, F = doc([[6204, -400], [6212, -360], [6226, -325], [6240, -300], [6247, -270], [6240, -245], [6246, -212], [6262, -185], [6272, -160]]), ong = C('#3b444a'), tia = [];
  // giàn vòi: hai hàng dọc kênh, ba vòng tròn, một cụm cột cao
  const n = ct ? 84 : 22; for (let i = 0; i < n; i++) for (const t of [-3.2, 3.2]) { const p = F((i + .5) / n * F.dai), e = [-p[2][1], p[2][0]], k = Math.sign(t) * (i % 2 ? .5 : .16); tia.push([p[0] + e[0] * t, p[1] + e[1] * t, 9 + 4 * Math.sin(i * .6), .8, i * .3 + (t > 0 ? 1.4 : 0), e[0] * k, e[1] * k]); if (i % 4 === 0 && t > 0) tia.push([p[0], p[1], 0, 9, i * .3]); }
  for (const [s, r] of [[40, 7], [118, 8.5], [196, 7]]) { const p = F(s), m = ct ? 22 : 7; tia.push([p[0], p[1], 0, 20, s]); for (let i = 0; i < m; i++) { const g = i / m * PI2, c = Math.cos(g), d = Math.sin(g); tia.push([p[0] + c * r, p[1] + d * r, 9, .9, g * 2 + s, -c * .45, -d * .45]); if (ct || i % 2) tia.push([p[0] + c * 2.4, p[1] + d * 2.4, 15, 1.1, g + s, c * .5, d * .5]); } for (let i = 0; i < (ct ? 7 : 3); i++) tia.push([p[0] + Math.cos(i * .9) * (i ? 1.3 : 0), p[1] + Math.sin(i * .9) * (i ? 1.3 : 0), i ? 22 : 31, 1.7, s * .5 + i * .2]); if (ct) for (let i = 0; i < 18; i++) { const a = i / 18 * PI2, b = (i + 1) / 18 * PI2; B.thanh([p[0] + Math.cos(a) * r, NUOC + .12, p[1] + Math.sin(a) * r], [p[0] + Math.cos(b) * r, NUOC + .12, p[1] + Math.sin(b) * r], .16, .12, ong); } }
  if (ct) for (const t of [-3.2, 3.2]) { let q = null; for (let i = 0; i <= 30; i++) { const p = F(i / 30 * F.dai), v = [p[0] - p[2][1] * t, NUOC + .12, p[1] + p[2][0] * t]; if (q) B.thanh(q, v, .18, .12, ong); q = v; } }
  B.them = () => { const m = new THREE.Mesh(tiaNuoc(tia), nuocMat); m.renderOrder = 6; m.matrixAutoUpdate = false; return m; };
  // bờ tây: lối dạo gạch đỏ uốn theo mép kênh, bậc ngồi, lan can kính, chòi mái trắng
  const W = [[6199.7, -438.4], [6182, -356.4], [6182.4, -350.9], [6184.2, -349], [6229, -302.8], [6232.6, -296.2], [6233.7, -288.6], [6219.3, -222.5], [6218.1, -215.8], [6218.7, -210], [6220.4, -203.5], [6266.1, -140.4], [6268.7, -133], [6268.6, -126.8], [6261, -97.8], [6261.2, -92.6], [6262.8, -88.6], [6288.9, -61.8]], Wf = doc(W), do2 = C('#a4553f'), da = C('#d6d2c6'), dai = (t0, t1, y, c) => { const R = []; for (const t of [t0, t1]) { const h = []; for (let i = 0; i < W.length; i++) { const u0 = huong(W[Math.max(0, i - 1)], W[Math.max(1, i)]), u1 = huong(W[Math.min(W.length - 2, i)], W[Math.min(W.length - 1, i + 1)]); let nx = -(u0[1] + u1[1]), nz = u0[0] + u1[0]; const m = Math.hypot(nx, nz); nx /= m; nz /= m; h.push([W[i][0] + nx * t, y, W[i][1] + nz * t]); } R.push(h); } return R; };
  // t dương: phía bờ (tây), t âm: phía nước
  B.luoi(B.d, dai(5.6, .4, .09, 0), do2); B.luoi(B.d, dai(.4, 0, .2, 0), da); if (ct) { B.luoi(B.d, dai(0, -.02, .2, 0), da); const a = dai(0, 0, .2, 0)[0], b = dai(0, 0, -2.6, 0)[0]; B.luoi(B.d, [a, b], da); B.luoi(B.d, [dai(.4, .4, .09, 0)[0], dai(.4, .4, .2, 0)[0]], da); for (let i = 0; i < W.length - 1; i++) { const [x, z] = W[i], [p, q] = W[i + 1]; B.songSat([x, z], [p, q], .2, 1.25, 1, 2); } }
  B.chan(W, -.5, 1.3, false);
  for (const s of [150, 262]) { const p = Wf(s), nx = -p[2][1], nz = p[2][0], c = [p[0] + nx * 12, p[1] + nz * 12]; B.tien(c[0], c[1], [[5.2, 3.5], [5.3, 3.75], [.1, 4.5]], ct ? 20 : 8, TRANG); if (ct) { B.tien(c[0], c[1], [[.1, 3.5], [5.2, 3.5]], 20, C('#c9b28a')); for (let i = 0; i < 8; i++) { const g = i / 8 * PI2; B.tru(c[0] + Math.cos(g) * 4.4, c[1] + Math.sin(g) * 4.4, .12, 0, 3.6, TRANG, 8); } B.phang(giac(c[0], c[1], 5.6, 14, 0), .1, C('#cfcabd')); } }
  if (ct) { for (let i = 0; i < 16; i++) { const p = Wf(30 + i * 23), nx = -p[2][1], nz = p[2][0], q = [p[0] + nx * 5.2, p[1] + nz * 5.2]; B.tru(q[0], q[1], .08, 0, 4.4, DEN, 6); B.o(q[0], 4.45, q[1], p[2], .5, .12, .5, C('#fff0cf')); if (i % 2) { const r = Wf(38 + i * 23), m = [r[0] - r[2][1] * 4.4, r[1] + r[2][0] * 4.4]; B.o(m[0], .42, m[1], r[2], 2.2, .12, .5, C('#8d6a48')); for (const e of [-.8, .8]) B.o(m[0] + r[2][0] * e, .2, m[1] + r[2][1] * e, r[2], .12, .4, .44, DEN, false); } } }
  for (let i = 0; i < 8; i++) { const p = Wf(30 + i * 46); B.den.push([p[0] - p[2][1] * 5.2, p[1] + p[2][0] * 5.2, 17, [255, 224, 176], 1.5]); } for (const s of [40, 118, 196]) { const p = F(s); B.den.push([p[0], p[1], 26, [150, 110, 255], 2]); }
  { const p = Wf(205), nx = -p[2][1], nz = p[2][0], c = [p[0] + nx * 7, p[1] + nz * 7]; B.o(c[0], .85, c[1], p[2], 5.4, 2, .3, C('#e6e3da')); B.bien('gc', c[0] - nx * .17, 1.2, c[1] - nz * .17, -nx, -nz, 4.6, 1); B.bien('gc', c[0] + nx * .17, 1.2, c[1] + nz * .17, nx, nz, 4.6, 1); if (ct) B.cot.push([c[0], c[1], 1, 1.9]); }
});

export default MOC;

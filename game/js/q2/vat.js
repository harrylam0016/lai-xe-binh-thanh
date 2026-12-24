// Đồ vật của một khối quận 2, chạy trong worker (tho.js): đèn đường, hàng cây theo kiểu đường, bờ nước, đồ vỉa hè,
// vật thể đơn, ảnh đèn đêm. Mọi luật theo kd (kiểu đường) trong toan.json, không theo tên đường.
import { W, at, hash, clamp, thuoc, cuaLoi, docTuyen } from '../data.js';
import { obox, pillars, rails, SWH, elevAt } from '../ground.js';
import { surf, clear, ys } from '../props.js';
import { LOAI, raiVeg, raiBo, Rung } from './cay.js';

export const LE = 32, CANH = 640, RONG = CANH + LE * 2; // lề raster (ô 0,75 m), cạnh khối, cạnh cả trang

export function giaiRaster(s) { // base64, cặp byte [mã, độ dài]
  const b = atob(s), o = new Uint8Array(RONG * RONG); let n = 0;
  for (let i = 0; i + 1 < b.length; i += 2) { const v = b.charCodeAt(i), l = b.charCodeAt(i + 1); o.fill(v, n, n + l); n += l; }
  if (n !== RONG * RONG) throw Error('raster thiếu ô: ' + n);
  return o;
}

// ---- tra cạnh đường gần một điểm (lưới 32 m, dựng một lần cho cả vùng) ----
const OL = 32, okk = (x, z) => (Math.floor(x / OL) + 4096) * 16384 + Math.floor(z / OL) + 4096;
const luoi = new Map(), RONGO = [];
export function chiMuc() {
  for (const e of W.roads) {
    if (e.tat) continue; const r = e.w / 2 + 4;
    for (let k = 1; k < e.p.length; k++) {
      const a = e.p[k - 1], b = e.p[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 60));
      for (let q = 0; q < n; q++) {
        const u = q / n, v = (q + 1) / n, x0 = a[0] + (b[0] - a[0]) * u, x1 = a[0] + (b[0] - a[0]) * v, z0 = a[1] + (b[1] - a[1]) * u, z1 = a[1] + (b[1] - a[1]) * v;
        for (let i = Math.floor((Math.min(x0, x1) - r) / OL); i <= Math.floor((Math.max(x0, x1) + r) / OL); i++)
          for (let j = Math.floor((Math.min(z0, z1) - r) / OL); j <= Math.floor((Math.max(z0, z1) + r) / OL); j++) {
            const kk = okk(i * OL + 1, j * OL + 1), L = luoi.get(kk); if (!L) luoi.set(kk, [e]); else if (L[L.length - 1] !== e && !L.includes(e)) L.push(e);
          }
      }
    }
  }
}
W.duoi = (x, z) => luoi.get(okk(x, z)) || RONGO;
export function duongQuanh(x0, z0, x1, z1) {
  const S = new Set(); for (let x = x0; x < x1 + OL; x += OL) for (let z = z0; z < z1 + OL; z += OL) for (const e of W.duoi(x, z)) S.add(e);
  return [...S].sort((a, b) => a.i - b.i);
}

const tren = (x, z, r) => { let h = null; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const v = elevAt(x + a, z + b, 99); if (v !== null && (h === null || v < h)) h = v; } return h; }; // mặt cầu thấp nhất phía trên
const canhDen = (x, z) => W.sig.some(s => Math.abs(s.x - x) < 60 && Math.abs(s.z - z) < 60 && s.ap.some(a => { const q = at(a.e, a.end ? a.e.len - a.dist : a.dist); return Math.hypot(q[0] - x, q[1] - z) < 7; }));

// điểm nằm trên (hoặc cách mép dưới m) một cạnh khác thoả ok(cạnh, hướng dx, dz, cao độ)
const canh = (e, x, z, m, ok) => W.duoi(x, z).some(f => f !== e && !f.tat && f.p.some((b, i) => { if (!i) return false; const a = f.p[i - 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, t = ((x - a[0]) * dx + (z - a[1]) * dz) / l / l; return t >= 0 && t <= 1 && Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < f.w / 2 + m && ok(f, dx / l, dz / l, f.h ? f.h[i - 1] + (f.h[i] - f.h[i - 1]) * t : 0); }));

// ---- đèn đường ----
// loại: '' không, 'don' cần đơn hai lề, 'doi' cần đôi giữa dải phân cách, 'xanh1', 'xanh2' cột sơn xanh cần đơn, đôi
const VANG = [214, 170, 112], TRANG = [206, 190, 158];
export function denDuong(kq) {
  const kh = W.kh, { cot, den } = kq;
  // đèn của khối bên cạnh, sát ranh: chỉ lấy phần sáng hắt sang để ảnh đèn hai khối liền nhau
  const gan = (x, z) => thuoc(x, z) || kh.gan(x, z, 22) && !cuaLoi(x, z);
  const dat = (ten, x, z, y, a, s, sang) => { if (thuoc(x, z)) kq.vat[ten].push({ x, z, y, a, s }); for (const [o, r] of sang) den.push({ x: x + Math.sin(a) * o, z: z + Math.cos(a) * o, r, c: s > 1 ? VANG : TRANG, y: Math.max(0, y) }); if (thuoc(x, z)) for (const [o] of sang) kq.quang.push([x + Math.sin(a) * o, y + 8.25 * s, z + Math.cos(a) * o]); };
  // dốc hầm hở: cột đèn đứng trên mặt đất hai bên, ở đây chỉ rọi xuống lòng dốc theo cao độ mặt đường (vùng sáng của đèn mặt đất tắt dần từ 1,5 m trở xuống). Đoạn miệng hầm sông do mốc tự rọi
  const docTram = e => { for (let s = 8; s < e.len; s += 22) { const [x, z, , , h] = at(e, s); if (gan(x, z) && !W.khongTuong?.some(q => { const X = x - q.goc[0], Z = z - q.goc[1], a = X * q.ra[0] + Z * q.ra[1]; return a > -8 && a < q.dai && Math.abs(Z * q.ra[0] - X * q.ra[1]) < 22; })) den.push({ x, z, r: 27, c: VANG, y: h }); } };
  for (const e of W.roads) {
    if (e.len < 14) continue; const kd = e.kd, loai = kd ? kd.den : e.cls >= 2 ? 'don' : ''; if (e.elev === 4 && kd && e.cls >= 3) { docTram(e); continue; } if (!loai || e.elev >= 4) continue;
    const xanh = loai.startsWith('xanh'), doi = loai === 'doi' || loai === 'xanh2', don = xanh ? 'den3' : 'den', kep = xanh ? 'den4' : 'den2';
    if (e.elev) { // trên cầu: sát lan can bên phải (cầu hai chiều thì cả hai bên)
      if (e.cls < 2) continue;
      for (let s = 14; s < e.len; s += 28) { const [x, z, ux, uz, h] = at(e, s).slice(); if (!gan(x, z)) continue; for (const sd of e.ow || e.w < 9 ? [1] : [-1, 1]) { let o = sd * (e.w / 2 + .1), X = x - uz * o, Z = z + ux * o; if (canh(e, X, Z, 2.9, (f, dx, dz, y) => f.elev && f.elev < 4 && f.cls >= 2 && f.len > 28 && f.kd?.den && !/^bt/.test(f.kd.giua) && (dx * ux + dz * uz) * (f.ow ? 1 : Math.sign(dx * ux + dz * uz)) > .7 && Math.abs(y - h) < .6)) continue; while (Math.abs(o) < e.w / 2 + 12 && canh(e, X, Z, 0, (f, dx, dz, y) => f.elev && f.elev < 4 && !f.kd?.den && f.a !== e.a && f.a !== e.b && f.b !== e.a && f.b !== e.b && Math.abs(y - h) < .6)) { o += sd * .3; X = x - uz * o; Z = z + ux * o; } dat(don, X, Z, h, Math.atan2(uz * sd, -ux * sd), .92, [[2.4 * .92, 21]]); } } // mặt cầu nối liền với nhánh kề bên (khe dưới 2,8 m, không tường): chỗ đó là vạch giữa lòng đường, để nhánh ngoài mang đèn. Nhánh kề không có đèn (làn xe máy cầu Phú Mỹ) thì dời cột ra lan can ngoài của nhánh đó
      continue;
    }
    const to = e.cls >= 4, buoc = e.cls <= 1 ? 32 : to ? 32 : 28, s0 = e.cut[0] + 10, s1 = e.len - e.cut[1] - 4; if (e.link && e.len < 40) continue;
    for (let s = s0, k = 0; s < s1; s += buoc, k++) {
      const [x, z, ux, uz] = at(e, s).slice(); if (!kh.gan(x, z, 30)) continue;
      if (doi) { // tìm dải phân cách: đường một chiều thì ở bên trái, hai chiều thì ở giữa
        let c = null, q = e.ow && ux * .8 + uz * .6 < 0 ? -1 : 1; // tho.js bỏ cột cách dưới 18 m cùng góc: hai chiều chung một dải thì quay cùng góc, dải giữa đường chính và nhánh song hành thì quay ngược lại (cần đôi, nhìn như nhau)
        if (e.ow) { let o0 = e.w / 2 - .3, n = 0; const P = o => [x + uz * o, z - ux * o]; while (n++ < 6 && surf(...P(o0)) !== 3 && surf(...P(o0)) !== 4) o0 += .3; if (n <= 6) { let o1 = o0; while (o1 - o0 < 16 && [3, 4].includes(surf(...P(o1 + .25)))) o1 += .25; if (o1 - o0 > .3) { c = P((o0 + o1) / 2); if (canh(e, ...P(o1 + 1.5), .5, (f, dx, dz) => f.ow && dx * ux + dz * uz > .7)) q = -q; } } } else if (surf(x, z) === 3) c = [x, z];
        if (c) { if (gan(c[0], c[1]) && tren(c[0], c[1], .4) === null) { const a = Math.atan2(uz * q, -ux * q); dat(kep, c[0], c[1], .25, a, to ? 1.15 : 1, [[2.4, to ? 27 : 23], [-2.4, to ? 27 : 23]]); if (thuoc(c[0], c[1])) cot.push([c[0], c[1], .16]); } continue; }
      }
      for (const sd of e.cls >= 4 || e.w > 12 ? [-1, 1] : [1]) {
        let o = sd * (e.w / 2 + .5), X = x - uz * o, Z = z + ux * o, v = surf(X, Z);
        if (v === 1 && kd && to && sd > 0 && e.ow && !doi) { for (let d = 1; d < 24 && v === 1; d += .5) { o = e.w / 2 + .5 + d; X = x - uz * o; Z = z + ux * o; v = surf(X, Z); } if (v !== 2 && v !== 3) continue; o += .4; X = x - uz * o; Z = z + ux * o; v = surf(X, Z); if (cot.some(c => Math.hypot(c[0] - X, c[1] - Z) < 14)) continue; } // dải ngăn làn xe máy đã phá (nút An Phú): cột đứng ở vỉa hè ngoài cùng bên phải
        if (!gan(X, Z)) continue; if (!(v === 2 || v === 3 && !doi || (e.cls <= 1 || !kq.viahe(e)) && (v === 0 || v === 4)) || tren(X, Z, .4) !== null || !clear(X, Z, .3, q => q === 6)) continue;
        const sc = to ? 1.1 : e.cls <= 1 ? .66 : .92; dat(don, X, Z, v === 2 ? .1 : 0, Math.atan2(uz * sd, -ux * sd), sc, [[2.4 * sc, to ? 27 : e.cls <= 1 ? 15 : 22]]); if (thuoc(X, Z)) cot.push([X, Z, .14]);
      }
    }
  }
  // làn xe máy tách riêng (kd.den rỗng vì đèn đứng ở dải tách): chỗ dải tách đã phá thì không đèn nào rọi tới, dựng cột ở vỉa hè bên phải
  for (const e of W.roads) {
    if (!e.kd || e.kd.den || !e.kd.xm || e.cls < 4 || !e.ow || e.elev || e.len < 14) continue; const ten = /^Mai Chí Thọ/.test(e.name) ? 'den3' : 'den';
    for (let s = e.cut[0] + 10; s < e.len - e.cut[1] - 4; s += 16) {
      const [x, z, ux, uz] = at(e, s).slice(), o = e.w / 2 + .5, X = x - uz * o, Z = z + ux * o; if (!gan(X, Z) || surf(X, Z) !== 2 || den.some(l => Math.hypot(l.x - x, l.z - z) < 25) || tren(X, Z, .4) !== null || !clear(X, Z, .3, q => q === 6)) continue;
      dat(ten, X, Z, .1, Math.atan2(uz, -ux), 1.1, [[2.64, 27]]); if (thuoc(X, Z)) cot.push([X, Z, .14]);
    }
  }
}

// hướng dọc của đường gần nhất, để xoay hốc cây và dời cây dọc theo vỉa hè
const doc = [1, 0];
function docDuong(x, z) {
  let bd = 1e9; for (const e of W.duoi(x, z)) { if (e.elev) continue; for (let i = 1; i < e.p.length; i++) { const a = e.p[i - 1], b = e.p[i], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l, 0, 1), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) - e.w / 2; if (d < bd) { bd = d; const m = Math.sqrt(l); doc[0] = dx / m; doc[1] = dz / m; } } }
  return doc;
}
// cây hàng phố đã tính sẵn chỗ (nen.mjs) nhưng chưa biết cột đèn, cột điện, đèn giao thông: vướng thì dời dọc đường, không dời được thì bỏ. Trả [x, z, ux, uz] hoặc null
const DOI = [0, 1.9, -1.9, 2.8, -2.8];
function choCay(x, z, loai, v, cot, day) {
  const [ux, uz] = docDuong(x, z); if (loai > 4 && loai !== 8) return [x, z, ux, uz]; // bụi, hoa: cột đứng giữa bụi cũng được
  for (const o of DOI) {
    const X = x + ux * o, Z = z + uz * o; if (o && (surf(X, Z) !== v || !clear(X, Z, .9, q => q === 6 || q === 9 || q === 10 || q === 5) || !clear(X, Z, .3, q => q === 1) || !W.kh.gan(X, Z, 0) || W.cross.some(c => Math.hypot(c[0] / 100 - X, c[1] / 100 - Z) < 3.6))) continue;
    if (cot.some(c => Math.abs(c[0] - X) < 1.7 && Math.abs(c[1] - Z) < 1.7) || day.near(X, Z, 1.6) || v === 2 && canhDen(X, Z)) continue;
    return [X, Z, ux, uz];
  }
  return null;
}

// ---- cây: đơn lẻ (tr; phần tử thứ năm = 1 là cây hàng phố, có hốc cây), mảng (veg), hàng dừa nước (bo kiểu 3), hàng cây theo kiểu đường ----
export function cayCoi(kq, f, day) {
  const kh = W.kh, L = [], cot = kq.cot, cot0 = cot.slice(); // cot0: cột đèn, cột điện có trước khi trồng cây
  const them = (x, z, y, a, s, loai, b) => { L.push({ x, z, y, a, s, loai, b }); const r = LOAI[loai]?.than; if (r) cot.push([x, z, Math.max(.18, r * s)]); };
  for (const t of f.tr || []) { let x = t[0] / 100, z = t[1] / 100; const loai = t[3] || 0, v = surf(x, z), h = hash(t[0], t[1]); if (!LOAI[loai] || v === 1 || v === 6 || v === 9 || v === 10 || (v === 5 && loai !== 5) || tren(x, z, 2.4) !== null) continue;
    if (t[4]) { const q = choCay(x, z, loai, v, cot0, day); if (!q) continue; x = q[0]; z = q[1]; if (v === 2 && loai !== 6) kq.vat.ho.push({ x, z, y: SWH, a: Math.atan2(q[2], q[3]) }); }
    const tan = t[2] ? t[2] / 20 : 0, s = tan ? clamp(tan / LOAI[loai].tan, .5, 1.7) : .8 + h * .4; them(x, z, v === 5 ? -1.72 : v === 2 ? .1 : 0, h * 44, s, loai, h * 9 % 1 < .5 ? 0 : 1); }
  for (const t of raiVeg(f.veg, hash, surf)) if (tren(t.x, t.z, 2) === null) them(t.x, t.z, t.y, t.a, t.s, t.loai, t.b);
  for (const [k, p] of f.bo || []) if (k === 3) for (const t of raiBo(p, hash, surf)) if (tren(t.x, t.z, 2) === null) them(t.x, t.z, t.y, t.a, t.s, t.loai, t.b);
  const giua = new Set(); // dải phân cách hai chiều dùng chung: mỗi chỗ một cây
  for (const e of W.roads) {
    const c = e.kd?.cay; if (!c || e.elev || e.link && e.len < 40 || e.len < 14 || !LOAI[c[0]]) continue; const [loai, buoc, ti] = c, s0 = e.cut[0] + 4, s1 = e.len - e.cut[1] - 4;
    for (const sd of [-1, 1]) for (let s = s0 + hash(e.i, sd + 2) * 5, k = 0; s < s1; s += buoc, k++) {
      const h = q => hash(e.i * 7 + k * 131 + sd, q), S = s + (h(1) - .5) * buoc * .3, [x, z, ux, uz] = at(e, clamp(S, 0, e.len)).slice(); if (!kh.gan(x, z, 24)) continue;
      const P = o => [x - uz * o * sd, z + ux * o * sd]; let [X, Z] = P(e.w / 2 + .85), v = surf(X, Z);
      if (v === 3 || v === 4) { // dải phân cách: trồng giữa dải
        let o0 = e.w / 2, o1 = o0; while (surf(...P(o0)) !== v && o0 < e.w / 2 + 1) o0 += .25; o1 = o0; while (o1 - o0 < 14 && surf(...P(o1 + .25)) === v) o1 += .25; if (v === 3 && o1 - o0 < .9) continue; [X, Z] = P(Math.min((o0 + o1) / 2, o0 + 3)); const kk = Math.floor(X / buoc * 1.3) * 8192 + Math.floor(Z / buoc * 1.3); if (giua.has(kk)) continue; giua.add(kk);
      } else if (v !== 2 || !clear(X, Z, 1.15, q => q === 6 || q === 1 && loai > 9)) continue;
      if (h(3) > ti || !thuoc(X, Z) || tren(X, Z, 3) !== null || v === 2 && canhDen(X, Z) || day.near(X, Z, 1.6)) continue;
      them(X, Z, v === 2 ? .1 : v === 3 ? .15 : 0, h(4) * 6.28, (v === 2 ? .7 : .8) + h(5) * .3, loai, h(6) < .5 ? 0 : 1); if (v === 2) kq.vat.ho.push({ x: X, z: Z, y: SWH, a: Math.atan2(ux, uz) });
    }
  }
  const O = L.filter(t => LOAI[t.loai]), R = { kh: new Map(), C: 40, go() { } }; Rung.prototype.them.call(R, 'k', O); kq.cay = R.kh.get('k'); kq.soCay = O.length;
}

// ---- bờ đất tự nhiên: dốc từ mép xuống dưới mặt nước, mép lồi lõm nhẹ ----
export function boDat(g, bo) {
  for (const [k, q] of bo || []) {
    if (k !== 0 && k !== 3) continue; const P0 = docTuyen(q), P = [P0[0]]; for (let i = 1; i < P0.length; i++) { const a = P0[i - 1], b = P0[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let u = 1; u <= n; u++) P.push([a[0] + (b[0] - a[0]) * u / n, a[1] + (b[1] - a[1]) * u / n]); }
    const n = P.length; if (n < 2) continue; let phai = 0; for (let i = 1; i < n; i += Math.max(1, n >> 3)) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; phai += (surf(x + nx * 1.6, z + nz * 1.6) === 5 ? 1 : 0) - (surf(x - nx * 1.6, z - nz * 1.6) === 5 ? 1 : 0); }
    const sg = phai < 0 ? -1 : 1, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * sg, (b[0] - a[0]) / l * sg]; }); // pháp tuyến chỉ ra nước
    const H = [[0, -.028, 9], [.7, -.42, 9], [1.7, -1.25, 0], [3.4, -2.6, 0]];
    for (let r = 1; r < H.length; r++) { let pa = -1, pb = -1; const [o0, y0, k0] = H[r - 1], [o1, y1] = H[r], dy = y0 - y1, dl = Math.hypot(o1 - o0, dy), ny = (o1 - o0) / dl, nh = dy / dl;
      for (let i = 0; i < n; i++) { const [x, z] = P[i], [nx, nz] = N[i], j = i && i < n - 1 ? (hash(Math.round(x * 3), Math.round(z * 3)) - .5) * 1.1 : 0, V = (o, y) => { const d = o ? o + j * Math.min(1, o) : 0; return g.v(x + nx * d, y + (o && o < 3 ? j * .12 : 0), z + nz * d, nx * nh, ny, nz * nh, { k: k0 }); }, a = V(o0, y0), b = V(o1, y1); if (i) sg > 0 ? g.quad(pa, a, b, pb) : g.quad(pa, pb, b, a); pa = a; pb = b; } }
  }
}

// ---- đồ vỉa hè trước nhà: xe dựng, ghế nhựa, dù, xe đẩy ----
export function doVia(kq, spots) {
  const { xe, ghe, du, quay } = kq.vat, xau = q => q === 1 || q === 6;
  for (const s of spots) {
    const n = s.main && s.shop ? Math.floor(s.s * 1.25 * s.l / .85) : s.s < .4 ? 1 + Math.floor(s.s * 6) : 0, an = s.main && s.shop && ((s.s > .3 && s.s < .46) || (s.fd && s.s < .8));
    if (s.shop) kq.den.push({ x: s.x + s.nx * .4, z: s.z + s.nz * .4, r: s.main ? 8.5 : 6, c: s.s < .5 ? [118, 108, 88] : [96, 106, 112], y: 0 });
    if (an) { const c = [s.x + s.nx * .5, s.z + s.nz * .5]; if (clear(c[0], c[1], .6, xau)) {
      for (let k = 0; k < 2; k++) { const o = (k - .5) * 2, x = c[0] + s.ux * o, z = c[1] + s.uz * o; du.push({ x, z, y: ys(x, z), a: s.s * 9 + k, s: .95, m: k * 3 }); for (let j = 0; j < 4; j++) { const A = j * 1.571 + s.s * 5, X = x + Math.cos(A) * .62, Z = z + Math.sin(A) * .62; ghe.push({ x: X, z: Z, y: ys(X, Z), a: A, m: 8 + k * 2 + (j & 1) }); if (hash(j + k * 7, Math.floor(s.s * 1e4)) < .5) kq.ngoi.push([X, ys(X, Z), Z, Math.atan2(-Math.cos(A), -Math.sin(A))]); } }
      if (s.s < .4) quay.push({ x: c[0] + s.ux * 2.4, z: c[1] + s.uz * 2.4, y: ys(c[0] + s.ux * 2.4, c[1] + s.uz * 2.4), a: Math.atan2(s.nx, s.nz), m: 12 }); continue; } }
    for (let k = 0; k < Math.min(n, 9); k++) { const o = (k - (n - 1) / 2) * .72 + (hash(k, n) - .5) * .12, x = s.x + s.ux * o + s.nx * .25, z = s.z + s.uz * o + s.nz * .25; if (!clear(x, z, .55, xau)) continue; xe.push({ x, z, y: s.y !== undefined ? s.y : ys(x, z), a: Math.atan2(s.nx, s.nz) + (hash(k, Math.floor(s.s * 1e4)) - .5) * .25 + (s.s < .5 ? Math.PI : 0), m: Math.floor(hash(k * 7, Math.floor(s.s * 1e4)) * 8) }); }
  }
}
export const MAU = ['#c22a22', '#1e2023', '#e9e9e6', '#2a4f8f', '#7d8388', '#1d5b4a', '#b8b2a4', '#5b1f26', '#c9332a', '#2a68b5', '#c9332a', '#2f8f52', '#ffffff']; // màu theo chỉ số m

// ---- vật thể đơn (vt): 0 container 40 feet, 1 container 20 feet; màu là chỉ số hoặc '#rrggbb' ----
const CT = [[.36, .06, .04], [.03, .13, .30], [.05, .22, .13], [.42, .20, .03], [.30, .31, .32], [.02, .24, .30], [.55, .53, .48], [.20, .03, .05]];
export function vatDon(kq, vt, lin) {
  for (const [k, xc, zc, goc = 0, co = 100, mau = 0] of vt || []) {
    if (k > 1) continue; const x = xc / 100, z = zc / 100, a = goc * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), l = (k ? 6.06 : 12.19) * co / 100, w = 2.44 * co / 100, h = 2.6 * co / 100, c = typeof mau === 'string' ? lin(mau) : CT[Math.abs(mau) % CT.length], d = W.kh.lay(x, z).d;
    let y = 0; const kk = Math.round(x) * 8192 + Math.round(z); y = (kq.chong.get(kk) || 0) * h; kq.chong.set(kk, y / h + 1); // trùng chỗ thì xếp chồng
    obox(d, x, y + h / 2, z, ux, uz, l, h, w, { color: c }); for (const s of [-1, 1]) { obox(d, x + ux * s * (l / 2 - .06), y + h / 2, z + uz * s * (l / 2 - .06), ux, uz, .16, h + .02, w + .04, { color: c.map(v => v * .7) }); for (let o = -l / 2 + .6; o < l / 2 - .4; o += .6) obox(d, x + ux * o - uz * s * w / 2, y + h / 2, z + uz * o + ux * s * w / 2, ux, uz, .22, h - .3, .05, { color: c.map(v => v * .85) }); }
    if (y < h) { const p = (s, t) => [x + ux * s * l / 2 - uz * t * w / 2, z + uz * s * l / 2 + ux * t * w / 2]; for (const [m, n] of [[p(-1, -1), p(1, -1)], [p(1, -1), p(1, 1)], [p(1, 1), p(-1, 1)], [p(-1, 1), p(-1, -1)]]) rails.push([...m, ...n, -1, h * 3]); }
  }
}

// ---- ảnh đèn đêm 512 x 512 của khối: rgb cộng dồn, a = cao độ chân đèn ((m + 32) / 96) ----
const MOC = [[0, 1], [.25, .72], [.55, .32], [.8, .1], [1, 0]], suy = t => { for (let i = 1; i < 5; i++) if (t < MOC[i][0]) { const [a, u] = MOC[i - 1], [b, v] = MOC[i]; return u + (v - u) * (t - a) / (b - a); } return 0; }, BANG = Float32Array.from({ length: 257 }, (_, i) => suy(Math.sqrt(i / 256)));
export function anhDen(den, x0, z0, cu) {
  const N = 512, k = N / 480, o = cu || new Uint8Array(N * N * 4), M = new Float32Array(N * N); if (!cu) for (let i = 3; i < o.length; i += 4) o[i] = 85;
  for (const l of den) {
    const x = (l.x - x0) * k, y = (l.z - z0) * k, r = l.r * k, a = Math.round(clamp(((l.y || 0) + 32) / 96, 0, 1) * 255), i0 = Math.max(0, Math.floor(x - r)), i1 = Math.min(N - 1, Math.ceil(x + r)), j0 = Math.max(0, Math.floor(y - r)), j1 = Math.min(N - 1, Math.ceil(y + r)), r2 = 256 / (r * r);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = ((i + .5 - x) ** 2 + (j + .5 - y) ** 2) * r2; if (d >= 256) continue; const v = BANG[d | 0], q = j * N + i, p = q * 4; o[p] = Math.min(255, o[p] + l.c[0] * v); o[p + 1] = Math.min(255, o[p + 1] + l.c[1] * v); o[p + 2] = Math.min(255, o[p + 2] + l.c[2] * v); if (v > M[q]) { M[q] = v; o[p + 3] = a; } }
  }
  return o;
}

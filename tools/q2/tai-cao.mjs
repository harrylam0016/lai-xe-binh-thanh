// Chiều cao nhà đo từ vệ tinh: Google Open Buildings 2.5D Temporal v1 (30/06/2023, CC BY 4.0).
//
//   npm i --prefix data/new/q2/goi @duckdb/node-api geotiff proj4     (một lần)
//   node tools/q2/tai-cao.mjs luoi    -> height2023-rong.bin/.json, presence2023-rong.bin/.json (lưới 2 m, khoảng 2 phút)
//   node tools/q2/tai-cao.mjs do      -> do-nha-rong.json (cùng thứ tự overture-rong.json), thap-tu-luoi-rong.json
// Tuỳ chọn: --ra=thư/mục. Bước "do" cần overture-rong.json và ranh.json (tai-overture.mjs rong ranh).
//
// Lưới thẳng trục theo toạ độ game, đọc giống tools/height2023.json:
//   i = floor(A[0][0]*x + A[0][1]*z + O[0]), j = floor(A[1][0]*x + A[1][1]*z + O[1]), cao = bin[j*w + i] * step
// Trùng ô với height2023.bin hẹp trước đây (cùng gốc chẵn), chỉ rộng hơn.
// Lưới bão hoà quanh 95-99 m; nhà cao lệch về tây bắc (hơn 60 m: -4,7 m, -2,2 m) nên lấy mẫu có bù.
import fs from 'node:fs';
import path from 'node:path';
import { KHUNG, P, LL, UA, thamSo, log, docJ, ghi, goi, THO } from './tai-chung.mjs';

const { viec, ra } = thamSo();
if (!viec.length) { console.log('Dùng: node tools/q2/tai-cao.mjs luoi|do'); process.exit(1); }

const NEN = 'https://storage.googleapis.com/open-buildings-temporal-data/v1/';
const KE = NEN + 'manifests/31_EPSG_32648_2023_06_30.json';
const G = 2, STEP = .4, STEP_P = .005;
const [gx0, gz1] = P(KHUNG.rong[0], KHUNG.rong[1]), [gx1, gz0] = P(KHUNG.rong[2], KHUNG.rong[3]);
const tron = (v, f) => f(v / 50) * 50;
const X0 = tron(gx0, Math.floor), Z0 = tron(gz0, Math.floor), X1 = tron(gx1, Math.ceil), Z1 = tron(gz1, Math.ceil);
const W = (X1 - X0) / G, H = (Z1 - Z0) / G;

async function luoi() {
  const proj4 = (await goi('proj4')).default, { fromUrl } = await goi('geotiff');
  proj4.defs('U', '+proj=utm +zone=48 +datum=WGS84 +units=m');
  const toU = proj4('WGS84', 'U'), g2u = (x, z) => toU.forward(LL(x, z));
  const goc = [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]].map(p => g2u(...p)), le = 6;
  const e0 = Math.floor(Math.min(...goc.map(p => p[0]))) - le, e1 = Math.ceil(Math.max(...goc.map(p => p[0]))) + le;
  const n0 = Math.floor(Math.min(...goc.map(p => p[1]))) - le, n1 = Math.ceil(Math.max(...goc.map(p => p[1]))) + le;
  const uw = e1 - e0, uh = n1 - n0;
  log('lưới', W, 'x', H, 'gốc', X0, Z0, '| UTM', e0, n0, e1, n1);

  // các ô COG chạm khung
  const m = await (await fetch(KE, { headers: { 'User-Agent': UA } })).json(), o = [];
  for (const t of m.tilesets) for (const s of t.sources) {
    const a = s.affineTransform, d = s.dimensions, x0 = a.translateX, y1 = a.translateY, x1 = x0 + d.width * a.scaleX, y0 = y1 + d.height * a.scaleY;
    if (x0 < e1 && x1 > e0 && y0 < n1 && y1 > n0) o.push([s.uris[0], x0, y0, x1, y1]);
  }
  log('ô ảnh', o.length);
  // đọc tầng tổng quát 1 m (ảnh thứ 14), giữ theo cm và phần vạn cho nhẹ bộ nhớ; 65535 = thiếu
  const cao = new Uint16Array(uw * uh).fill(65535), co = new Uint16Array(uw * uh).fill(65535);
  for (const [uri, x0, y0, x1, y1] of o) {
    const a = Math.max(e0, x0), b = Math.min(e1, x1), c = Math.max(n0, y0), d = Math.min(n1, y1);
    if (a >= b || c >= d) continue;
    const im = await (await fromUrl(NEN + 'geotiffs/31' + uri)).getImage(14);
    const rong = b - a, dai = d - c, KH = 1024; // đọc theo dải ngang
    for (let y = 0; y < dai; y += KH) {
      const hh = Math.min(KH, dai - y), r = await im.readRasters({ window: [a - x0, y1 - d + y, b - x0, y1 - d + y + hh], samples: [1, 2] });
      for (let j = 0; j < hh; j++) for (let i = 0; i < rong; i++) {
        const q = (n1 - d + y + j) * uw + (a - e0) + i, k = j * rong + i;
        cao[q] = Math.max(0, Math.min(65000, Math.round(r[0][k] * 100)));
        co[q] = Math.max(0, Math.min(10000, Math.round(r[1][k] * 10000)));
      }
    }
    log('đọc', uri, rong, 'x', dai);
  }
  let thieu = 0;
  for (const v of cao) if (v === 65535) thieu++;
  log('điểm thiếu dữ liệu', thieu);

  // game -> UTM: nội suy giữa các nút 100 m (sai dưới 1 mm)
  const nx = Math.ceil(W * G / 100) + 1, nz = Math.ceil(H * G / 100) + 1, K = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) K.push(g2u(X0 + i * 100, Z0 + j * 100));
  const oh = Buffer.alloc(W * H), op = Buffer.alloc(W * H);
  let mx = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let s = 0, p = 0;
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
      const fx = (i + (a + .5) / 4) * G / 100, fz = (j + (b + .5) / 4) * G / 100;
      const c = Math.min(nx - 2, Math.floor(fx)), d = Math.min(nz - 2, Math.floor(fz)), u = fx - c, v = fz - d;
      const q0 = K[d * nx + c], q1 = K[d * nx + c + 1], q2 = K[(d + 1) * nx + c], q3 = K[(d + 1) * nx + c + 1];
      const E = (q0[0] * (1 - u) + q1[0] * u) * (1 - v) + (q2[0] * (1 - u) + q3[0] * u) * v;
      const N = (q0[1] * (1 - u) + q1[1] * u) * (1 - v) + (q2[1] * (1 - u) + q3[1] * u) * v;
      const q = Math.floor(n1 - N) * uw + Math.floor(E - e0);
      if (cao[q] !== 65535) { s += cao[q]; p += co[q]; }
    }
    s /= 1600; p /= 160000;
    if (s > mx) mx = s;
    oh[j * W + i] = Math.min(255, Math.round(s / STEP));
    op[j * W + i] = Math.min(255, Math.round(p / STEP_P));
  }
  const chung = { w: W, h: H, A: [[1 / G, 0], [0, 1 / G]], O: [-X0 / G, -Z0 / G] }, nguon = b => `Google Open Buildings 2.5D Temporal v1, 2023-06-30, ${b}, CC BY 4.0`;
  ghi(path.join(ra, 'height2023-rong.bin'), oh);
  ghi(path.join(ra, 'height2023-rong.json'), JSON.stringify({ ...chung, step: STEP, nguon: nguon('building_height') }));
  ghi(path.join(ra, 'presence2023-rong.bin'), op);
  ghi(path.join(ra, 'presence2023-rong.json'), JSON.stringify({ ...chung, step: STEP_P, nguon: nguon('building_presence') }));
  log('cao nhất đo được', mx.toFixed(1), 'm');
}

// ---------- đo từng nhà ----------
const dienTich = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(a / 2); };
const manh = g => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []).map(p => p.map(r => r.map(c => P(c[0], c[1]))));
const trong = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
class Ras { // mặt nạ, tô chẵn lẻ
  constructor(g) { this.g = g; this.w = Math.ceil((X1 - X0) / g); this.h = Math.ceil((Z1 - Z0) / g); this.v = new Uint8Array(this.w * this.h); }
  to(vong, f) {
    const { g, w, h, v } = this, R = vong.map(r => r.map(p => [(p[0] - X0) / g - .5, (p[1] - Z0) / g - .5]));
    let a = 1e9, b = -1e9;
    for (const r of R) for (const p of r) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let j = Math.max(0, Math.ceil(a)); j <= Math.min(h - 1, b); j++) {
      const xs = [];
      for (const r of R) for (let i = 0, k = r.length - 1; i < r.length; k = i++) { const p = r[i], q = r[k]; if ((p[1] > j) !== (q[1] > j)) xs.push(p[0] + (q[0] - p[0]) * (j - p[1]) / (q[1] - p[1])); }
      xs.sort((s, t) => s - t);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let k = Math.max(0, Math.ceil(xs[i])); k <= Math.min(w - 1, xs[i + 1]); k++) v[j * w + k] = f(v[j * w + k]);
    }
  }
  lay(x, z) { const i = Math.floor((x - X0) / this.g), j = Math.floor((z - Z0) / this.g); return i < 0 || j < 0 || i >= this.w || j >= this.h ? 0 : this.v[j * this.w + i]; }
}
const o1 = f => { const g = path.join(ra, f); return fs.existsSync(g) ? g : path.join(THO, f); };

function doNha() {
  const B = docJ(o1('overture-rong.json')), HB = fs.readFileSync(o1('height2023-rong.bin')), PB = fs.readFileSync(o1('presence2023-rong.bin'));
  const phuong = new Ras(5), chan = new Ras(G);
  docJ(o1('ranh.json')).forEach((d, k) => { for (const p of manh(d.g)) phuong.to(p, () => k + 1); });
  const mau = (r, hop, dx, dz) => { // mẫu cao và presence trong đa giác, có dịch
    const st = Math.max(.9, Math.min(3, Math.sqrt(dienTich(r)) / 9)), v = [];
    let pr = 0;
    for (let z = hop[1] + st / 2; z < hop[3]; z += st) for (let x = hop[0] + st / 2; x < hop[2]; x += st) if (trong(r, x, z)) {
      const i = Math.floor((x + dx - X0) / G), j = Math.floor((z + dz - Z0) / G);
      if (i < 0 || j < 0 || i >= W || j >= H) continue;
      v.push(HB[j * W + i] * STEP); pr += PB[j * W + i] * STEP_P;
    }
    v.sort((a, b) => a - b);
    return { n: v.length, h: v.length < 3 ? 0 : v[Math.floor(v.length * .85)], pr: v.length ? pr / v.length : 0 };
  };
  const V = [];
  for (const b of B) {
    const ps = manh(b.g).sort((a, c) => dienTich(c[0]) - dienTich(a[0]));
    if (!ps.length) { V.push([0, 0, 0, 0, 0]); continue; }
    const r = ps[0][0], A = ps.reduce((s, p) => s + dienTich(p[0]) - p.slice(1).reduce((t, h) => t + dienTich(h), 0), 0), hop = [1e9, 1e9, -1e9, -1e9];
    for (const q of r) { hop[0] = Math.min(hop[0], q[0]); hop[1] = Math.min(hop[1], q[1]); hop[2] = Math.max(hop[2], q[0]); hop[3] = Math.max(hop[3], q[1]); }
    let m = mau(r, hop, 0, 0);
    if (m.h > 30) { const m2 = mau(r, hop, m.h > 60 ? -4.7 : -3.7, m.h > 60 ? -2.2 : -3); if (m2.h > m.h) m = m2; }
    let tong = 0, chong = 0;
    for (const p of ps) chan.to(p, o => { tong++; if (o) chong++; return 1; });
    V.push([Math.round(A), +(m.h < 1.6 ? 0 : m.h + .8).toFixed(1), +m.pr.toFixed(2), phuong.lay((hop[0] + hop[2]) / 2, (hop[1] + hop[3]) / 2), +(tong ? chong / tong : 0).toFixed(2)]);
  }
  ghi(path.join(ra, 'do-nha-rong.json'), JSON.stringify({ ghichu: 'cùng thứ tự với overture-rong.json: [diện tích m2, cao đo 2023 = p85+0,8 (0 = không đo được), presence trung bình, phường 0 ngoài/1 Cát Lái/2 Bình Trưng/3 An Khánh, tỉ lệ bị hình trước đè lên]', v: V }));

  // cụm ô cao >= 35 m, có hộp bao xoay: bù cho tháp thiếu hình bao
  const hopXoay = pts => {
    let b = null;
    for (let a = 0; a < 90; a++) {
      const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const [x, z] of pts) { const u = x * c + z * s, v = -x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const A = (u1 - u0 + G) * (v1 - v0 + G), cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
      if (!b || A < b.A) b = { A, a, l: u1 - u0 + G, w: v1 - v0 + G, x: cu * c - cv * s, z: cu * s + cv * c };
    }
    return b;
  };
  const qua = new Uint8Array(W * H), kq = [], NG = 35 / STEP;
  for (let k = 0; k < W * H; k++) {
    if (qua[k] || HB[k] < NG) continue;
    const st = [k], m = [];
    let mx = 0, co = 0;
    qua[k] = 1;
    while (st.length) {
      const c = st.pop(), i = c % W;
      m.push(c); mx = Math.max(mx, HB[c] * STEP); if (chan.v[c]) co++;
      for (const q of [i + 1 < W ? c + 1 : -1, i ? c - 1 : -1, c + W, c - W]) if (q >= 0 && q < W * H && !qua[q] && HB[q] >= NG) { qua[q] = 1; st.push(q); }
    }
    if (m.length < 38) continue;
    const pts = m.map(c => [X0 + (c % W + .5) * G, Z0 + (Math.floor(c / W) + .5) * G]), r = hopXoay(pts), n = pts.length;
    kq.push({ x: +(r.x + 4.7).toFixed(1), z: +(r.z + 2.2).toFixed(1), l: +r.l.toFixed(1), w: +r.w.toFixed(1), a: r.a, dt: n * G * G, day: +(n * G * G / r.A).toFixed(2), hmax: +mx.toFixed(1), phu: +(co / n).toFixed(2), ph: phuong.lay(r.x, r.z) });
  }
  kq.sort((a, b) => a.phu - b.phu || b.dt - a.dt);
  ghi(path.join(ra, 'thap-tu-luoi-rong.json'), JSON.stringify({ ghichu: 'cụm ô >= 35 m trên lưới 2023; x,z tâm hộp bao xoay (đã bù lệch ảnh +4,7, +2,2), l,w cạnh, a góc độ của cạnh l so với trục x, dt m2 thật của cụm, day = dt/(l*w), hmax bão hoà ~95 m, phu = tỉ lệ đã có hình bao Overture, ph = phường (0 = ngoài quận 2)', v: kq }).replace(/\},\{/g, '},\n{'));
  log('nhà', V.length, 'cụm cao', kq.length, 'thiếu hình bao (phu < 0,3)', kq.filter(t => t.phu < .3).length);
}

for (const v of viec) if (v === 'luoi') await luoi(); else if (v === 'do') doNha(); else console.log('Không hiểu việc', v);

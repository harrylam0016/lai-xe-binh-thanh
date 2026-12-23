// Tải dữ liệu OpenStreetMap cho quận 2, dải nối quận 1 và vành ngoài, qua Overpass.
//
//   node tools/q2/tai-osm.mjs q2       -> osm.json, khu-pho.json   (đủ mọi nhóm thẻ, 3 x 3 ô + dải bù tây, đông, nam)
//   node tools/q2/tai-osm.mjs q1       -> osm-q1.json              (đủ mọi nhóm thẻ, dải Nguyễn Hữu Cảnh - Võ Văn Kiệt)
//   node tools/q2/tai-osm.mjs vanh     -> osm-vanh.json            (vành 1,5 km: nước, đường từ tertiary, mảng lớn, nhà có chiều cao)
// Tuỳ chọn: --ra=thư/mục, --gop (chỉ gộp lại từ bản thô, không tải).
//
// Bản thô nằm ở data/new/q2/tho-osm/; xoá tệp nào thì tệp đó tải lại. Chạy lại chỉ tải phần còn thiếu.
// Ba tệp kết quả KHÔNG trùng nhau: q1 bỏ phần tử đã có trong osm.json; vanh bỏ phần tử đã có trong hai tệp kia.
// Đọc cả ba bằng docOsm() trong tools/q2/vung.mjs.
// Mỗi tệp: {"osm_base":[mốc...],"elements":[...]}, out body geom, mỗi phần tử một dòng.
// Máy chủ chính maps.mail.ru; overpass-api.de xin đừng tải hàng loạt nên chỉ thử khi mail.ru hỏng nhiều lần.
// Dữ liệu © OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import path from 'node:path';
import { KHUNG, UA, KX, KZ, LL, thamSo, log, ngu, docJ, ghi, ghiDong, goThe, THO } from './tai-chung.mjs';

const { viec, co, ra } = thamSo();
if (!viec.length) { console.log('Dùng: node tools/q2/tai-osm.mjs q2|q1|vanh'); process.exit(1); }
const NHAP = path.join(co.nhap ? path.resolve(co.nhap) : THO, 'tho-osm');
fs.mkdirSync(NHAP, { recursive: true });

// ---------- khung: [nam, tây, bắc, đông] như Overpass ----------
const lung = (b, m) => [b[0] - m / KZ, b[1] - m / KX, b[2] + m / KZ, b[3] + m / KX];
const tuGame = (x0, z0, x1, z1) => { const [w, n] = LL(x0, z0), [e, s] = LL(x1, z1); return [s, w, n, e]; };
const chu = b => b.map(v => v.toFixed(6)).join(',');
const chia = (b, n, m) => {
  const o = [], f = (a, c, k, t) => a + (c - a) * k / t;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) o.push([`${i}${j}`, [f(b[0], b[2], i, n), f(b[1], b[3], j, m), f(b[0], b[2], i + 1, n), f(b[1], b[3], j + 1, m)]]);
  return o;
};

// ---------- nhóm thẻ đầy đủ ----------
const XE = '^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|road)';
const KHU = ['leisure', 'landuse', 'amenity', 'tourism', 'man_made', 'power', 'historic', 'place', 'military', 'golf', 'office', 'shop', 'healthcare', 'craft', 'embankment', 'attraction'];
const KHU_R = ['leisure', 'landuse', 'amenity', 'tourism', 'man_made', 'historic', 'place', 'military'];
const DIEM = ['amenity', 'shop', 'tourism', 'office', 'leisure', 'natural', 'man_made', 'power', 'historic', 'place', 'healthcare', 'craft', 'landuse', 'attraction', 'waterway', 'seamark:type'];
const NHOM = {
  a: b => `way[highway~'${XE}'](${b});`,
  d: b => `way[highway][highway!~'${XE}'](${b});way['area:highway'](${b});`,
  e: b => `way[railway](${b});way[public_transport](${b});node[highway](${b});node[railway](${b});node[public_transport](${b});node[barrier](${b});node[traffic_calming](${b});relation[type=restriction](${b});way[barrier](${b});`,
  b: b => `way[building](${b});relation[building](${b});way['building:part'](${b});relation['building:part'](${b});`,
  c: b => KHU.map(k => `way[${k}](${b});`).join('') + KHU_R.map(k => `relation[${k}](${b});`).join('') + `way[bridge][!highway][!railway](${b});relation[type=bridge](${b});`,
  n: b => DIEM.map(k => `node['${k}'](${b});`).join(''),
  w: b => `way[natural](${b});relation[natural](${b});way[waterway](${b});relation[waterway][type=multipolygon](${b});way[route=ferry](${b});way[water](${b});`,
};
// ---------- nhóm thẻ gọn cho vành ----------
const DAT_LON = '^(forest|grass|meadow|industrial|commercial|retail|residential|cemetery|farmland|farmyard|orchard|military|construction|brownfield|greenfield|recreation_ground|port|railway|religious|village_green|basin|reservoir|salt_pond|aquaculture)$';
const VANH = {
  duong: b => `way[highway~'^(motorway|trunk|primary|secondary|tertiary)(_link)?$'](${b});`,
  nuoc: b => `way[natural~'^(water|coastline)$'](${b});relation[natural=water](${b});way[waterway~'^(river|canal|riverbank|dock)$'](${b});relation[waterway=riverbank](${b});way[route=ferry](${b});`,
  mang: b => `way[landuse~'${DAT_LON}'](${b});relation[landuse~'${DAT_LON}'](${b});way[natural~'^(wood|scrub|wetland|grassland|heath|sand|beach|mud)$'](${b});relation[natural~'^(wood|scrub|wetland|grassland)$'](${b});way[leisure~'^(park|golf_course|nature_reserve|garden|stadium|sports_centre)$'](${b});relation[leisure~'^(park|golf_course|nature_reserve|stadium)$'](${b});way[man_made=bridge](${b});relation[man_made=bridge](${b});`,
  nha: b => ['way', 'relation'].map(t => ["building']['building:levels", "building']['height", "building:part']['building:levels", "building:part']['height"].map(k => `${t}['${k}'](${b});`).join('')).join(''),
};

function viecQ2() {
  const LOI = [KHUNG.q2[1], KHUNG.q2[0], KHUNG.q2[3], KHUNG.q2[2]], B = lung(LOI, 300), BN = lung(LOI, 800), ds = [];
  for (const g in NHOM) for (const [ten, b] of chia(g === 'w' ? BN : B, 3, 3)) ds.push([`${g}_${ten}`, NHOM[g](chu(b))]);
  // ranh ba phường rộng hơn khung ban đầu: bù dải tây, đông, nam cho đủ lề 300 m (nước 800 m)
  for (const g in NHOM) {
    const m = g === 'w' ? 800 : 300, h = g === 'w' ? BN : B, n = tuGame(-930 - m, -1910 - m, 10236 + m, 6681 + m);
    const dai = [[n[0], n[1], h[2], h[1]], [n[0], h[3], h[2], n[3]], [n[0], h[1], h[0], h[3]]];
    if (g === 'b' || g === 'n') dai.forEach((b, i) => ds.push([`${g}_S${i}`, NHOM[g](chu(b))])); else ds.push([`${g}_S`, dai.map(b => NHOM[g](chu(b))).join('')]);
  }
  // ranh: cấp phường, khu phố và quận cũ; không lấy cấp tỉnh (hình rất nặng)
  ds.push(['bound', `relation[boundary=administrative][admin_level~'^[6-9]$'](${chu(B)});relation[boundary=historic][name~'^(Quận|Huyện|Thành phố Thủ Đức)'](${chu(B)});`]);
  return ds;
}
// dải quận 1: từ đầu Nguyễn Hữu Cảnh (mép khung lõi) tới quá miệng hầm Võ Văn Kiệt 500 m, lề 300 m
const Q1 = tuGame(-2900, 1500, -1050, 4900);
const viecQ1 = () => Object.keys(NHOM).flatMap(g => (g === 'b' || g === 'n' ? chia(Q1, 2, 1) : [['0', Q1]]).map(([t, b]) => [`q1_${g}_${t}`, NHOM[g](chu(b))]));
const viecVanh = () => { const [w, s, e, n] = KHUNG.rong; return Object.keys(VANH).flatMap(g => chia([s, w, n, e], 2, 2).map(([t, b]) => [`vanh_${g}_${t}`, VANH[g](chu(b))])); };

// ---------- tải một việc, có lưu đệm và chờ tăng dần ----------
const MAY = {
  mail: 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  kumi: 'https://overpass.kumi.systems/api/interpreter',
  coffee: 'https://overpass.private.coffee/api/interpreter',
  de: 'https://overpass-api.de/api/interpreter',
};
const chon = k => k % 6 === 0 ? 'de' : k % 6 === 3 ? ((k / 3 | 0) % 2 ? 'coffee' : 'kumi') : 'mail';
async function tai(ten, than) {
  const f = path.join(NHAP, ten + '.json');
  if (fs.existsSync(f)) return true;
  if (co.gop) { log('thiếu bản thô', ten); return false; }
  const q = `[out:json][timeout:120];(${than});out body geom;`;
  for (let k = 1; k <= 30; k++) {
    const may = chon(k), t0 = Date.now();
    let vi = '', cho = 0;
    try {
      const r = await fetch(MAY[may], { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q), signal: AbortSignal.timeout(180e3) });
      const s = await r.text();
      if (r.status === 429) cho = 30e3;
      if (+r.headers.get('retry-after')) cho = Math.max(cho, 1e3 * +r.headers.get('retry-after'));
      if (!r.ok) vi = 'HTTP ' + r.status;
      else {
        let d = null;
        try { d = JSON.parse(s); } catch { vi = 'không phải JSON'; }
        if (d?.remark) vi = 'báo ' + d.remark;
        else if (d && !d.osm3s?.timestamp_osm_base) vi = 'thiếu mốc thời gian';
        else if (d) {
          fs.writeFileSync(f + '.tam', JSON.stringify({ host: may, q: ten, ts: d.osm3s.timestamp_osm_base, elements: d.elements }));
          fs.renameSync(f + '.tam', f);
          log('ok  ', ten, may, d.elements.length, 'phần tử', (s.length / 1e6).toFixed(2) + ' MB', ((Date.now() - t0) / 1e3).toFixed(1) + ' giây, lần', k);
          return true;
        }
      }
    } catch (e) { vi = e.name + ' ' + (e.cause?.code || e.message); }
    log('hỏng', ten, may, 'lần', k, vi);
    await ngu(Math.max(cho, Math.min(60e3, 3e3 * 1.35 ** k) * (.8 + Math.random() * .4)));
  }
  log('BỎ CUỘC', ten);
  return false;
}
async function taiHet(ds) {
  const hang = [...ds];
  let thieu = 0;
  await Promise.all([0, 1].map(async () => { while (hang.length) { const v = hang.shift(), coSan = fs.existsSync(path.join(NHAP, v[0] + '.json')); if (!await tai(...v)) thieu++; if (!coSan) await ngu(700); } }));
  if (thieu) throw Error(`Còn thiếu ${thieu} việc, chạy lại lệnh này để tải tiếp`);
}

// ---------- gộp: bỏ trùng (giữ bản đầy đủ hơn), gỡ thẻ liên hệ ----------
const khoa = e => e.type + e.id;
function gop(ds, boQua = new Set(), loc = () => true) {
  const m = new Map(), ts = new Set();
  for (const [ten] of ds) {
    const d = docJ(path.join(NHAP, ten + '.json'));
    ts.add(d.ts);
    for (const e of d.elements) {
      const k = khoa(e), o = m.get(k);
      if (boQua.has(k) || !loc(e)) continue;
      if (o && JSON.stringify(e).length <= JSON.stringify(o).length) continue;
      m.set(k, e);
    }
  }
  const els = [...m.values()];
  let go = 0;
  for (const e of els) go += goThe(e);
  log('gộp', ds.length, 'tệp thô ->', els.length, 'phần tử, gỡ', go, 'thẻ liên hệ');
  return { ts: [...ts].sort(), els };
}
const xuat = (ten, { ts, els }) => ghiDong(path.join(ra, ten), els, '{"osm_base":' + JSON.stringify(ts) + ',"elements":[\n', '\n]}\n');
const daCo = ten => { const f = path.join(fs.existsSync(path.join(ra, ten)) ? ra : THO, ten); return fs.existsSync(f) ? docJ(f).elements.map(khoa) : (log('chưa có', ten, 'nên không bỏ trùng được'), []); };

for (const v of viec) {
  if (v === 'q2') {
    const ds = viecQ2();
    await taiHet(ds);
    const g = gop(ds);
    const kp = g.els.filter(e => e.tags?.boundary === 'administrative' && e.tags.admin_level === '9'), bo = new Set(kp);
    ghi(path.join(ra, 'khu-pho.json'), JSON.stringify({ osm_base: g.ts, elements: kp }));
    xuat('osm.json', { ts: g.ts, els: g.els.filter(e => !bo.has(e)) });
  } else if (v === 'q1') {
    const ds = viecQ1();
    await taiHet(ds);
    xuat('osm-q1.json', gop(ds, new Set(daCo('osm.json'))));
  } else if (v === 'vanh') {
    const ds = viecVanh();
    await taiHet(ds);
    // mảng đất dưới 3.000 m2 (theo hộp bao) nhìn từ xa không thấy
    const nho = e => { const t = e.tags || {}, b = e.bounds; return b && (t.landuse || t.leisure || (t.natural && !/water|coastline/.test(t.natural))) && !t.building && (b.maxlon - b.minlon) * KX * (b.maxlat - b.minlat) * KZ < 3000; };
    xuat('osm-vanh.json', gop(ds, new Set([...daCo('osm.json'), ...daCo('osm-q1.json')]), e => !nho(e)));
  } else console.log('Không hiểu việc', v);
}

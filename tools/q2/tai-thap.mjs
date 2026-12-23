// Bảng chiều cao đúng của các toà cao nhất thấy được từ Thủ Thiêm (quận 1, quận 4, quận 7, bờ Bình Thạnh).
// Lưới chiều cao vệ tinh 2023 bão hoà ở khoảng 95 m nên mọi toà trên 90 m phải lấy từ bảng này.
//
//   node tools/q2/tai-thap.mjs [--ra=thu/muc]
//
// Cần có trước: overture-rong.json, building_part-rong.json (tai-overture.mjs rong),
// do-nha-rong.json, thap-tu-luoi-rong.json (tai-cao.mjs do), osm*.json (tai-osm.mjs).
// Ghi data/new/q2/cao-that.json. Không tải gì từ mạng: số liệu chép tay từ các nguồn ghi ở NGUON.
import fs from 'node:fs';
import path from 'node:path';
import { P, GOC, THO, thamSo, ghi, docJ, log } from './tai-chung.mjs';
import { cuaLoi, trongVung, un, WB, TAT } from './vung.mjs';

export const NGUON = {
  en: 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Ho_Chi_Minh_City',
  vi: 'https://vi.wikipedia.org/wiki/Danh_sách_tòa_nhà_cao_nhất_Thành_phố_Hồ_Chí_Minh',
  ctbuh: 'https://www.skyscrapercenter.com/city/ho-chi-minh-city',
  osm: 'https://www.openstreetmap.org (thẻ height, building:levels)',
};

// [tên, cao m, tầng, năm, quận, nguồn, id OSM của hình bao (nhiều id: thử lần lượt), ghi chú]
// Không có hình bao: thay id bằng [x, z] gần cụm cao trên lưới 2023, hình lấy theo cụm.
const BANG = [
  ['Bitexco Financial Tower', 262.5, 68, 2010, 'Q1', 'en,vi,ctbuh', 'w804073951', 'hình bao gồm cả đế; thân tháp lấy theo phan'],
  ['Saigon Marina IFC', 240, 55, 2025, 'Q1', 'en,vi,osm', 'w1151026868', 'hình bao là đế bán lẻ 3 tầng; thân tháp lấy theo phan; năm 2023 mới xây tới khoảng 84 m'],
  ['Vietcombank Tower', 206, 35, 2015, 'Q1', 'en,ctbuh', 'w402859385'],
  ['IFC One Saigon', 195.3, 42, 2022, 'Q1', 'en,vi,ctbuh', 'w306578560'],
  ['Saigon Centre 2', 193.7, 42, 2017, 'Q1', 'en', 'w802125674', 'bảng tiếng Việt ghi 191,8'],
  ['Saigon Centre 1', 106, 25, 1996, 'Q1', 'ctbuh', 'w802125676', 'OSM ghi 170 m, không khớp CTBUH 106 m và 25 tầng'],
  ['Grand Marina, tháp Cove', 188, 47, 2025, 'Q1', 'en,vi,osm', 'w1151026866'],
  ['Grand Marina, tháp Sea', 188, 47, 2025, 'Q1', 'en,vi,osm', 'w1151026867'],
  ['Grand Marina, tháp Lagoon', 188, 45, 2025, 'Q1', 'en,vi,osm', 'w1595534714,w1151026865'],
  ['Grand Marina, tháp Lake', 182, 47, 2023, 'Q1', 'en,vi', 'w781472132', 'OSM ghi 188'],
  ['Golden River Aqua 1', 184.5, 50, 2018, 'Q1', 'en,vi', 'w781446086,w1595757583'],
  ['Golden River Aqua 2', 184.5, 50, 2018, 'Q1', 'en,vi', 'w781446085,w1595757582'],
  ['Golden River Aqua 3', 157.3, 42, 2018, 'Q1', 'en,vi', 'w781446084,w1595757581'],
  ['Golden River Aqua 4', 135.9, 36, 2018, 'Q1', 'en,vi', 'w700018338'],
  ['Golden River Luxury 6', 184.5, 50, 2018, 'Q1', 'en,vi', 'w781446087'],
  ['Saigon Times Square', 164.9, 40, 2012, 'Q1', 'en,osm', 'w165491082', 'bảng tiếng Việt ghi 163,5'],
  ['Lancaster Legacy A, B, C', 160, 38, 2025, 'Q1', 'en,vi', [-3217, 4186], 'ba tháp chung đế ở 230 Nguyễn Trãi; vị trí suy từ cụm đang xây năm 2023 (48 m), chưa có hình bao riêng'],
  ['Hilton Saigon', 154, 34, 2024, 'Q1', 'en,osm', 'w741084351', 'bảng tiếng Việt ghi 171'],
  ['Saigon Trade Center', 145, 33, 1997, 'Q1', 'en,vi', 'w1151427612', 'hình bao thân tháp; đế là w39598511'],
  ['The Nexus 2 (The Kross)', 141, 36, 2023, 'Q1', 'en,vi,osm', 'w1435251318'],
  ['The Nexus 1', 137, 35, 2022, 'Q1', 'osm', 'w1116582924', 'chỉ có nguồn OSM'],
  ['The Grand Manhattan B1, B2', 140, 39, 2025, 'Q1', 'en,vi', [-2407, 4288], 'hai tháp chung cụm, chưa tách được'],
  ['Lim Tower', 124.5, 34, 2013, 'Q1', 'en', 'w193085711'],
  ['Ascott Waterfront Saigon', 122, 27, 2016, 'Q1', 'en,osm', 'w409004246'],
  ['Soho Residence', 120.5, 36, 2021, 'Q1', 'en,vi', [-2167, 4294], 'không có hình bao lẫn cụm cao trên lưới 2023: đặt theo tâm khu đất OSM w1101382176'],
  ['The Marq', 118.4, 26, 2022, 'Q1', 'en', 'w1219251752', 'hình bao gồm cả đế'],
  ['Vincom Center Đồng Khởi A, B', 115, 28, 2010, 'Q1', 'en,osm', 'w1217481835', 'hình bao là đế; hai tháp 115 m lấy theo phan'],
  ['Sonatus Building', 113, 26, 2019, 'Q1', 'en', 'w1074973278', 'OSM ghi 86,5'],
  ['Riverfront Financial Centre', 97.5, 25, null, 'Q1', 'osm', 'w1116582923'],
  ['Riverbank Place', 92, 23, null, 'Q1', 'osm', 'w820801081'],
  ['Saigon Royal', 123, 35, 2019, 'Q4', 'en,vi', 'w808241904', 'hai tháp chung hình bao'],
  ['The Tresor TS1', 120, 34, 2014, 'Q4', 'en,vi', 'w1161724030', 'chưa rõ toà nào là TS1'],
  ['The Tresor TS2', 116, 33, null, 'Q4', 'uoc', 'w682692503', 'ước theo TS1; lưới 2023 bão hoà ở 98 m'],
  ['The River Gate', 118, 33, 2017, 'Q4', 'en', 'w848385108', 'số của tháp A; hình bao gồm cả đế'],
  ['Masteri Millennium A, B', 113.2, 34, 2018, 'Q4', 'en', 'w682689444', 'hai tháp chung hình bao'],
  ['The Gold View A', 112, 33, 2017, 'Q4', 'en', [-2676, 5081], 'thân tháp phía sông theo cụm; hình bao w848100975 gồm cả đế'],
  ['Hoàng Anh Thanh Bình B', 136, 40, 2016, 'Q7', 'en', 'w1155363494', 'bảng tiếng Việt ghi 143,6'],
  ['Hoàng Anh Thanh Bình A', 126, 37, 2016, 'Q7', 'en', 'w1155363495'],
  ['Hoàng Anh Thanh Bình C', 126, 37, 2016, 'Q7', 'en', 'w1155363496'],
  ['Sunrise CityView B', 143, 37, 2019, 'Q7', 'en,vi', 'w1155273634'],
  ['Sunrise CityView A', 139, 36, 2019, 'Q7', 'en,vi', 'w1155272471'],
  ['Sunrise City North X1', 139, 35, 2016, 'Q7', 'en,vi', 'w1155368252'],
  ['Sunrise City North X2', 139, 35, 2016, 'Q7', 'en,vi', 'w1155368253'],
  ['Sunrise City Central W1', 139, 35, 2015, 'Q7', 'en,vi', 'w1155962192'],
  ['Sunrise City Central W2', 130.9, 34, 2012, 'Q7', 'en,vi', 'w1155962195'],
  ['Sunrise City Central W3', 130.9, 34, 2012, 'Q7', 'en,vi', 'w1155962194'],
  ['Sunrise City Central W4', 139, 35, 2015, 'Q7', 'en,vi', 'w1155962193'],
  ['Sunrise City South V6', 139, 35, 2012, 'Q7', 'en,vi', 'w263313880'],
  ['Sunrise City South V1', 130.9, 31, 2012, 'Q7', 'en,vi', 'w263313883'],
  ['Sunrise City South V2', 130.9, 31, 2012, 'Q7', 'en,vi', 'w263313884'],
  ['Sunrise City South V3', 130.9, 31, 2012, 'Q7', 'en,vi', 'w263313885'],
  ['Sunrise City South V4', 130.9, 31, 2012, 'Q7', 'en,vi', 'w263313878'],
  ['Eco Green Sài Gòn, block A', 123, 36, 2020, 'Q7', 'en,vi', 'w1308559985', 'thứ tự tên HR1A..HR2B chưa đối chiếu, bốn toà cùng cao'],
  ['Eco Green Sài Gòn, block B', 123, 36, 2020, 'Q7', 'en,vi', 'w1308559986'],
  ['Eco Green Sài Gòn, block C', 123, 36, 2020, 'Q7', 'en,vi', 'w1308559987'],
  ['Eco Green Sài Gòn, block D', 123, 36, 2020, 'Q7', 'en,vi', 'w1308559988'],
  ['Landmark 81', 461.2, 81, 2018, 'BT', 'en,vi', 'w622296615', 'nằm trong lõi cũ, game đã dựng riêng'],
];

const vong = g => (g.type === 'Polygon' ? g.coordinates : g.coordinates[0])[0].map(q => P(q[0], q[1]));
const tam = r => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return [(x0 + x1) / 2, (z0 + z1) / 2]; };
const dt = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(s / 2); };
const trong = (x, z, r) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };
const lam = (v, n = 1) => +v.toFixed(n);
const hop = t => { const c = Math.cos(t.a * Math.PI / 180), s = Math.sin(t.a * Math.PI / 180); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [t.x + i * t.l / 2 * c - j * t.w / 2 * s, t.z + i * t.l / 2 * s + j * t.w / 2 * c]); };

const { ra } = thamSo();
const B = docJ(path.join(THO, 'overture-rong.json')), DO = docJ(path.join(THO, 'do-nha-rong.json')).v;
const PHAN = docJ(path.join(THO, 'building_part-rong.json')), CUM = docJ(path.join(THO, 'thap-tu-luoi-rong.json')).v;
const theoOsm = new Map();
B.forEach((b, i) => { if (b.osm) theoOsm.set(b.osm, i); });

// nhà của lõi cũ (game/data/buildings.json) còn giữ: toà nào nằm trong lõi thì ghi kèm số thứ tự và chiều cao đang dùng
const tatB = new Set(TAT.b), CU = docJ(path.join(GOC, 'game/data/buildings.json')).map((b, i) => tatB.has(i) ? null : { i, h: b[1] / 10, r: un(b[3]) });

const kq = [];
for (const [ten, h, tang, nam, q, nguon, vt, ghichu] of BANG) {
  const o = { ten, h, tang, nam, q, nguon: nguon.split(','), ov: -1, osm: null, x: 0, z: 0, vt: '' };
  let r = null;
  if (typeof vt === 'string') {
    const id = vt.split(',').find(id => theoOsm.has(id));
    if (!id) { log('KHÔNG THẤY', ten, vt); continue; }
    o.ov = theoOsm.get(id); o.osm = id; o.vt = 'hinhbao';
    r = vong(B[o.ov].g);
    [o.x, o.z] = tam(r); o.dt = Math.round(dt(r)); o.do2023 = DO[o.ov][1];
    if (B[o.ov].height) o.hOsm = B[o.ov].height;
    // phần nhà cao: thân tháp thật khi hình bao gồm cả đế
    const ph = PHAN.filter(p => p.building_id === B[o.ov].id && (p.height || 0) > h * .55).map(p => ({ h: Math.min(p.height, h), osm: p.osm, r: vong(p.g).map(q => q.map(v => lam(v, 2))) }));
    if (ph.length) o.phan = ph.sort((a, b) => b.h - a.h);
  } else [o.x, o.z] = vt;
  // cụm cao trên lưới 2023 trùng toà: hộp thân tháp khi hình bao rộng hơn thân
  const c = CUM.filter(t => r ? trong(t.x, t.z, r) || Math.hypot(t.x - o.x, t.z - o.z) < 15 : Math.hypot(t.x - o.x, t.z - o.z) < 30).sort((a, b) => b.dt - a.dt)[0];
  if (c) { o.cum = { x: c.x, z: c.z, l: c.l, w: c.w, a: c.a, dt: c.dt }; if (!r) { o.vt = 'cum'; [o.x, o.z] = [c.x, c.z]; o.dt = c.dt; o.do2023 = c.hmax; r = hop(c); } }
  if (!r) { o.vt = 'uoc'; o.dt = 900; r = hop({ x: o.x, z: o.z, l: 30, w: 30, a: 40 }); }
  if (o.vt !== 'hinhbao') o.r = r.map(q => q.map(v => lam(v, 2)));
  o.x = lam(o.x); o.z = lam(o.z);
  o.vung = cuaLoi(o.x, o.z) ? 'loi' : trongVung(o.x, o.z) ? 'choi' : o.x > WB[0] && o.x < WB[2] && o.z > WB[1] && o.z < WB[3] ? 'khung' : 'ngoai';
  if (o.vung === 'loi') { const c = CU.filter(b => b && (trong(o.x, o.z, b.r) || trong(...tam(b.r), r))).sort((a, b) => b.h - a.h)[0]; o.cu = c ? [c.i, c.h] : null; }
  if (ghichu) o.ghichu = ghichu;
  kq.push(o);
}
kq.sort((a, b) => b.h - a.h);
ghi(path.join(ra, 'cao-that.json'), JSON.stringify({
  ghichu: 'chiều cao đúng của toà cao. h m tới đỉnh kiến trúc; ov = chỉ số trong overture-rong.json (-1: không có hình bao, dùng r); vt: hinhbao | cum (hộp từ lưới 2023) | uoc (đặt theo tâm khu đất); phan = thân tháp theo OSM building:part; cum = hộp thân tháp từ lưới 2023 (x, z tâm, l, w cạnh, a độ của cạnh l so với trục x); do2023 = cao đo vệ tinh (bão hoà khoảng 95 m); vung: loi | choi | khung | ngoai; cu = [số thứ tự trong buildings.json cũ, cao m đang dùng] khi toà nằm trong lõi cũ (null: lõi chưa có nhà)',
  nguon: NGUON, v: kq,
}).replace(/\},\{"ten"/g, '},\n{"ten"'));
for (const o of kq) console.log(String(o.h).padStart(6), o.q.padEnd(3), o.vung.padEnd(6), o.vt.padEnd(8), `${o.x},${o.z}`.padEnd(16), `dt ${o.dt}`.padEnd(9), `đo ${o.do2023 ?? '-'}`.padEnd(9), o.phan ? `phan ${o.phan.length} ` : '', o.cum ? 'cum ' : '', o.ten, 'cu' in o ? `| lõi cũ: ${o.cu}` : '');
log(kq.length, 'toà,', kq.filter(o => o.vt === 'hinhbao').length, 'có hình bao');

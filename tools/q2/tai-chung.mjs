// Phần dùng chung của các script tải dữ liệu quận 2 (tai-osm, tai-overture, tai-cao).
// Không chạy trực tiếp. Dữ liệu tải về nằm ở data/new/q2/ (gitignore).
//
// Hai script Overture và chiều cao cần thêm gói ngoài, không đưa vào tools/package.json:
//   npm i --prefix data/new/q2/goi @duckdb/node-api geotiff proj4
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const THO = path.join(GOC, 'data/new/q2');
export const UA = 'osm-game-prototype/0.1';

// ---------- toạ độ game (giống tools/build.mjs) ----------
export const LAT0 = 10.8025, LON0 = 106.7165, KX = 109362, KZ = 110608;
export const P = (lon, lat) => [(lon - LON0) * KX, (LAT0 - lat) * KZ];
export const LL = (x, z) => [LON0 + x / KX, LAT0 - z / KZ];

// ---------- các khung tải, [lon0, lat0, lon1, lat1] ----------
export const KHUNG = {
  q2: [106.712, 10.744, 106.803, 10.822],      // khung ban đầu của overture.json, places.json
  rong: [106.683, 10.729, 106.826, 10.838],    // vùng chơi + vành 1,5 km (đủ trung tâm quận 1, quận 4, mũi Nhơn Trạch)
  choi: [106.695, 10.739, 106.813, 10.823],    // hộp bao vùng chơi, dùng cho địa điểm
};

// tham số dòng lệnh: node x.mjs viec1 viec2 --ra=thu/muc --de
export function thamSo() {
  const viec = [], co = {};
  for (const a of process.argv.slice(2)) {
    const m = a.match(/^--([\w-]+)(?:=(.*))?$/);
    if (m) co[m[1]] = m[2] ?? true; else viec.push(a);
  }
  const ra = path.resolve(co.ra || THO);
  fs.mkdirSync(ra, { recursive: true });
  return { viec, co, ra };
}

const T0 = Date.now();
export const log = (...a) => console.log('[' + ((Date.now() - T0) / 1000).toFixed(1).padStart(6) + 's]', ...a);
export const ngu = ms => new Promise(r => setTimeout(r, ms));
export const docJ = f => JSON.parse(fs.readFileSync(f, 'utf8'));

// ghi qua file tạm rồi đổi tên: người đang đọc không bao giờ thấy file dở
export function ghi(f, noiDung) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f + '.tam', noiDung);
  fs.renameSync(f + '.tam', f);
  log('ghi', path.relative(GOC, f), (fs.statSync(f).size / 1e6).toFixed(2) + ' MB');
}
// mảng bản ghi, mỗi bản ghi một dòng; ghi theo khúc vì chuỗi có thể rất dài
export function ghiDong(f, ds, dau = '[\n', cuoi = '\n]\n') {
  const fd = fs.openSync(f + '.tam', 'w');
  fs.writeSync(fd, dau);
  for (let i = 0; i < ds.length; i += 5000) {
    const s = ds.slice(i, i + 5000).map(o => JSON.stringify(o)).join(',\n');
    fs.writeSync(fd, (i ? ',\n' : '') + s);
  }
  fs.writeSync(fd, cuoi);
  fs.closeSync(fd);
  fs.renameSync(f + '.tam', f);
  log('ghi', path.relative(GOC, f), ds.length, 'dòng', (fs.statSync(f).size / 1e6).toFixed(2) + ' MB');
}

// nạp gói ngoài: thử tools/node_modules trước, rồi data/new/q2/goi
export async function goi(ten) {
  try { return await import(ten); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
  const rq = createRequire(path.join(THO, 'goi', 'x.js'));
  try { return await import(pathToFileURL(rq.resolve(ten))); } catch (e) {
    if (e.code !== 'MODULE_NOT_FOUND') throw e;
    console.error(`Thiếu gói ${ten}. Chạy: npm i --prefix data/new/q2/goi @duckdb/node-api geotiff proj4`);
    process.exit(1);
  }
}

// ---------- gỡ thông tin liên hệ ----------
const SO = /(?:hotline|đt|sđt|sdt|tel|zalo|phone|lh|liên hệ|call|dđ)?\s*[:.\-–(]*\s*(?<!\d|\d\.)(?:\(?\+?84\)?|0)[\s.\-]{0,3}\d(?:[\s.\-]{0,3}\d){7,9}(?!\d)\)?/giu;
const TONG_DAI = /\b1[89]00[\s.\-]?\d{2,4}(?:[\s.\-]?\d{2,4})?\b/g;
const MANG = /(?:https?:\/\/|www\.)\S+|\S+@\S+\.\S+/gi;
export function sach(s) {
  if (!s) return s;
  const t = s.replace(MANG, '').replace(SO, '').replace(TONG_DAI, '');
  if (t === s) return s;
  return t.replace(/\s*(hotline|sđt|sdt|zalo|điện thoại|liên hệ|đt|tel|phone)\s*[:.]*\s*$/iu, '')
    .replace(/[\s\-–:|,.(/]+$/u, '').replace(/^[\s\-–:|,.)/]+/u, '').replace(/\s{2,}/g, ' ').trim() || null;
}
const THE_LH = /^ref:vatin$|(^|:)(phone|fax|mobile|email|website|url|facebook|instagram|twitter|tiktok|youtube|whatsapp|telegram|zalo|viber|skype|line|wechat|linkedin|sms)(:|_|$)|^contact(:|$)/i;
const THE_GIU = /^(line|power|railway|voltage|public_transport|route|bus|subway)/;
const GT_LH = /https?:|www\.|zalo\.me|\bfb\.|facebook\.|\w@\w/i;
const GT_SO = /[\w.+-]+@[\w-]+\.\w{2,}|(\+?84|\b0)[\s.()-]?\d{2,3}([\s.()-]?\d{3}){2,3}\b/i;
const KHONG_SO = /^(ref|gtfs|source|wikidata|wikipedia|CEMT|seamark|height|start_date|check_date|opening_hours)/;
// sửa thẻ OSM tại chỗ, trả số thẻ đã gỡ
export function goThe(e) {
  let n = 0;
  for (const k in e.tags || {}) {
    const v = e.tags[k];
    if ((THE_LH.test(k) && !THE_GIU.test(k)) || GT_LH.test(v) || (GT_SO.test(v) && !KHONG_SO.test(k))) { delete e.tags[k]; n++; }
  }
  return n;
}

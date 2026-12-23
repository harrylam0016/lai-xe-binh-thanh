// Tải nhà, khối nhà, địa điểm, ranh phường từ Overture Maps (parquet trên S3 công khai) bằng DuckDB.
//
//   npm i --prefix data/new/q2/goi @duckdb/node-api geotiff proj4     (một lần)
//   node tools/q2/tai-overture.mjs q2        -> overture.json, building_part.json, places.json
//   node tools/q2/tai-overture.mjs rong      -> overture-rong.json, building_part-rong.json (vùng chơi + vành 1,5 km)
//   node tools/q2/tai-overture.mjs diadiem   -> places-rong.json (hộp bao vùng chơi)
//   node tools/q2/tai-overture.mjs ranh      -> ranh.json (ba phường An Khánh, Bình Trưng, Cát Lái)
// Tuỳ chọn: --ra=thư/mục, --ban=2026-12-16.0. Mỗi việc 1 tới 3 phút.
//
// overture-rong.json CHỨA TRỌN overture.json (cùng thứ tự ở đầu nếu có sẵn, nhà mới nối sau).
// Không đọc cột phones, emails, websites, socials; tên và địa chỉ có số điện thoại viết lẫn thì gỡ.
// Nguồn: Overture Maps Foundation (OpenStreetMap, Microsoft, Google Open Buildings), ODbL.
import fs from 'node:fs';
import path from 'node:path';
import { KHUNG, thamSo, log, docJ, ghiDong, goi, sach } from './tai-chung.mjs';

const { viec, co, ra } = thamSo();
if (!viec.length) { console.log('Dùng: node tools/q2/tai-overture.mjs q2|rong|diadiem|ranh'); process.exit(1); }
const BAN = co.ban || '2026-12-16.0';

const { DuckDBInstance } = await goi('@duckdb/node-api');
const con = await (await DuckDBInstance.create(':memory:')).connect();
for (const s of ['INSTALL httpfs', 'LOAD httpfs', 'INSTALL spatial', 'LOAD spatial', "SET s3_region='us-west-2'", 'SET threads=12']) await con.run(s);
const hoi = async s => (await con.runAndReadAll(s)).getRowObjectsJson();
const bang = (chuDe, loai) => `read_parquet('s3://overturemaps-us-west-2/release/${BAN}/theme=${chuDe}/type=${loai}/*', hive_partitioning=1)`;
const giao = ([x0, y0, x1, y1]) => `bbox.xmin <= ${x1} AND bbox.xmax >= ${x0} AND bbox.ymin <= ${y1} AND bbox.ymax >= ${y0}`;

const boTrung = ds => { const co = new Set(); return ds.filter(o => !co.has(o.id) && co.add(o.id)); };
const maOsm = b => b.rec && b.src === 'OpenStreetMap' ? b.rec.split('@')[0] : undefined;

async function nha(khung) {
  const ds = await hoi(`SELECT id, names.primary AS name, height, num_floors, class, subtype,
      sources[1].dataset AS src, sources[1].record_id AS rec, min_height,
      roof_shape, roof_height, facade_color, roof_color, has_parts, ST_AsGeoJSON(geometry) AS g
    FROM ${bang('buildings', 'building')} WHERE ${giao(khung)}`);
  log('nhà', ds.length);
  return boTrung(ds).map(b => {
    const o = { id: b.id, name: sach(b.name), height: b.height, num_floors: b.num_floors, class: b.class, subtype: b.subtype, src: b.src, g: JSON.parse(b.g) };
    for (const k of ['min_height', 'roof_shape', 'roof_height', 'facade_color', 'roof_color']) if (b[k] !== null) o[k] = b[k];
    if (b.has_parts) o.has_parts = true;
    if (maOsm(b)) o.osm = maOsm(b);
    return o;
  });
}

async function khoiNha(khung) {
  const ds = await hoi(`SELECT id, building_id, names.primary AS name, height, min_height, num_floors, roof_shape,
      sources[1].dataset AS src, sources[1].record_id AS rec, ST_AsGeoJSON(geometry) AS g
    FROM ${bang('buildings', 'building_part')} WHERE ${giao(khung)}`);
  log('khối nhà', ds.length);
  return boTrung(ds).map(p => {
    const o = { id: p.id, building_id: p.building_id, name: sach(p.name), height: p.height, min_height: p.min_height, num_floors: p.num_floors, src: p.src, osm: p.rec?.split('@')[0], g: JSON.parse(p.g) };
    if (p.roof_shape) o.roof_shape = p.roof_shape;
    return o;
  });
}

async function diaDiem([x0, y0, x1, y1]) {
  const ds = await hoi(`SELECT names.primary AS name, basic_category AS cat, confidence AS conf,
      addresses[1].freeform AS addr, operating_status AS st, brand.names.primary AS brand,
      ST_X(geometry) AS lon, ST_Y(geometry) AS lat
    FROM ${bang('places', 'place')} WHERE bbox.xmin BETWEEN ${x0} AND ${x1} AND bbox.ymin BETWEEN ${y0} AND ${y1}`);
  log('địa điểm', ds.length);
  const kq = [];
  for (const p of ds) {
    const name = sach(p.name);
    if (!name) continue;
    const o = { name, cat: p.cat, conf: p.conf, addr: sach(p.addr), st: p.st, lon: +p.lon.toFixed(8), lat: +p.lat.toFixed(8) };
    const hieu = sach(p.brand);
    if (hieu) o.brand = hieu;
    kq.push(o);
  }
  return kq.sort((a, b) => a.lat - b.lat || a.lon - b.lon);
}

for (const v of viec) {
  if (v === 'q2') {
    ghiDong(path.join(ra, 'overture.json'), await nha(KHUNG.q2));
    ghiDong(path.join(ra, 'building_part.json'), await khoiNha(KHUNG.q2));
    ghiDong(path.join(ra, 'places.json'), await diaDiem(KHUNG.q2));
  } else if (v === 'rong') {
    const f = path.join(ra, 'overture.json'), cu = fs.existsSync(f) ? docJ(f) : [], co2 = new Set(cu.map(b => b.id));
    const ds = await nha(KHUNG.rong), moi = ds.filter(b => !co2.has(b.id)).sort((a, b) => a.id < b.id ? -1 : 1);
    log('đã có', cu.length, 'mới', moi.length);
    ghiDong(path.join(ra, 'overture-rong.json'), cu.concat(moi));
    ghiDong(path.join(ra, 'building_part-rong.json'), await khoiNha(KHUNG.rong));
  } else if (v === 'diadiem') {
    ghiDong(path.join(ra, 'places-rong.json'), await diaDiem(KHUNG.choi));
  } else if (v === 'ranh') {
    const ds = await hoi(`SELECT names.primary AS name, subtype, ST_AsGeoJSON(geometry) AS g
      FROM ${bang('divisions', 'division_area')} WHERE ${giao(KHUNG.q2)} AND country='VN'`);
    const TEN = ['Phường An Khánh', 'Phường Bình Trưng', 'Phường Cát Lái'];
    const r = ds.filter(d => TEN.includes(d.name) && d.subtype === 'locality');
    if (r.length !== 3) throw Error('Phải có đúng ba phường, được ' + r.length);
    ghiDong(path.join(ra, 'ranh.json'), r.map(d => ({ name: d.name, src: 'Overture divisions (OpenStreetMap)', g: JSON.parse(d.g) })));
  } else console.log('Không hiểu việc', v);
}
process.exit(0);

import { W } from './data.js';
// Dac diem tung duong, doc tu anh Google Street View (ghi thang/nam anh). Dung cho vach, dai phan cach, bo via, cay, cot dien.
const near = (x, z, a, b, r) => Math.hypot(x - a, z - b) < r;
// vach tim duong hai chieu, chi ke khi co anh chung minh: 'dash' vang dut, 'solid' vang lien, 'white' trang dut, '' khong ke.
// Ung Van Khiem 05/2024, Nguyen Van Thuong 05/2026, D5 06/2024, Nguyen Van Lac 02/2019, hem 602 03/2026: vang dut; Nguyen Gia Tri 08/2022 vang lien, phia bac Ung Van Khiem 06/2024 vang dut
export function centre(n, x, z) {
  if (n === 'Nguyễn Gia Trí') return z < -560 ? 'dash' : 'solid';
  if (n === 'Chu Văn An' || n === 'Ngô Tất Tố') return 'solid'; // Ngo Tat To 12/2018: vang lien. Vo Oanh 05/2019, Tan Cang 01/2019: khong co vach
  if (n === 'Trường Sa') return x > -900 ? 'dash' : '';
  if (n === 'Nguyễn Văn Thương') return z < 0 ? 'dash' : ''; // 05/2026 va 01/2019: phia bac co vach vang dut; doan gan Dien Bien Phu 01/2019 khong thay vach
  if (/^(Ung Văn Khiêm|Bùi Đình Tuý|Đường D5|Huỳnh Mẫn Đạt|Nguyễn Văn Lạc|Hẻm 602 Điện Biên Phủ|Trần Trọng Kim)$/.test(n)) return 'dash';
  if (/^(Tầm Vu|Phạm Viết Chánh|Hoàng Sa|Nguyễn Xí)$|^Cầu /.test(n)) return 'white';
  return '';
}
// loai dai phan cach theo cho: rail = rao sat 2 thanh ngang sam mau; bars = rao song dung xam, dau tru do nau; pipe = ong thep xanh nhat; jersey = be tong; spike = rao sat dau nhon; hedge = bui cat thap; '' = chi co go
export function median(n, x, z) {
  if (n === 'Điện Biên Phủ') return x < -1000 ? 'rail' : x > -905 && x < -785 ? 'jersey' : x > -330 && x < 60 ? 'spike' : ''; // 05/2023-06/2024: gan Nguyen Gia Tri rao sat nhon, tru quan bang cam
  if (n === 'Bạch Đằng') return 'bars'; // 08/2022
  if (n === 'Nguyễn Thị Minh Khai') return 'pipe'; // 01/2019
  if (n === 'Xô Viết Nghệ Tĩnh') return z > 415 ? 'bars' : ''; // 09/2022, 05/2024: rao song sam tru cam bat dau tu (-599, 420)
  if (n === 'Nguyễn Hữu Cảnh') return 'hedge'; // 2019-2022
  return '';
}
// bo via dai phan cach: mac dinh be tong tron; son do trang o Nguyen Huu Canh, Hang Xanh, doan Nguyen Gia Tri, doc cau Kinh va dau dao nho
export const redKerb = (x, z, per) => W.kh ? per < 34 : !fig(x, z) && (per < 34 || near(x, z, -565, 118, 150) || (x > -330 && x < 800 && z > 60 && z < 420) || (x > -330 && x < 900 && z > 540 && z < 1640 && !(x > 480 && z > 900)) || (near(x, z, 60, -1270, 190)) || near(x, z, -809, 160, 45));
// dao cay da giua duong song hanh va lan chinh Dien Bien Phu, phia dong dau Nguyen Gia Tri: lat gach, bo via xam, khong rao (ve tinh 2026, 03/2025, 05/2026)
const FIG = [[-131.6, 167.9], [-120, 171.4], [-108, 175.9], [-98, 180]]; export const fig = (x, z) => x > -137 && x < -92 && segD(x, z, FIG) < 3.6;
// san truoc CII Tower (ve tinh 2026, Street View 05/2024, 06/2024). D(s, n): s doc duong song hanh Dien Bien Phu, n vao trong; V(k, m): k doc Nguyen Van Thuong, m sang phia toa nha
export const D = (s, n) => [107 + s * .891 + n * .454, 269 + s * .454 - n * .891], V = (k, m) => [168 + k * .435 - m * .9, 273 - k * .9 - m * .435];
export const yard = (x, z) => { const s = (x - 107) * .891 + (z - 269) * .454, n = (x - 107) * .454 - (z - 269) * .891, k = (x - 168) * .435 - (z - 273) * .9; return s > -34 && s < 62 && n > 4 && n < 46 && k > -8 && k < 36 || (s > -34 && s < 40 && n > 4 && n < 46); };
// cay lon dat tay theo anh: [x, z, kieu (0 cao tan thua, 1 tan day, 2 tron), co, cao do goc]
export const bigTrees = [[-128, 169, 1, 1.5, .28], [-121.4, 171, 1, 1.62, .28], [-114.4, 173.5, 1, 1.55, .28], [-107, 176.3, 1, 1.4, .28], ...[[9.8, 10.4, 2, 1.35, .16], [18.8, 10.2, 0, .95, .16], [27.8, 10.4, 0, 1, .16], [34.6, 15.4, 1, 1.75, .3], [-10.5, 11, 1, 1.2, .16], [-19, 11.5, 1, 1.45, .16], [-28, 11.5, 1, 1.5, .16], [12.5, 28.7, 1, .8, .2], [18, 28.7, 1, .85, .2], [23.4, 28.7, 1, .78, .2], [32.5, 29.5, 1, .8, 1.15], [38, 28.6, 1, .86, 1.15]].map(q => [...D(q[0], q[1]), ...q.slice(2)]), ...[[11.5, 11.4], [16, 11.6], [20.6, 11.4], [25.2, 11.6]].map(q => [...V(...q), 1, .72, 1.15])];
// vach va dai lat rieng: [x, z, ux, uz, dai, rong, k]; vach di bo: [x, z, ux, uz, be ngang, dai soc]
const B = [.454, -.891], A = [.891, .454];
export const paint = [...Array.from({ length: 9 }, (_, i) => [...D(9.4 + i * 2.75, 20.2), ...B, 4.6, .12, 7]), [113.6, 237.4, -.41, .912, 14.6, 1.25, 3], [108.2, 249.2, -.42, .907, 11, 1.25, 3], [154.9, 266.8, -.885, .465, 15.4, 1.1, 3]];
export const zebra2 = [[...D(-.8, 12.7), ...B, 14, 3.3], [...D(46.4, 10.8), ...B, 13, 3.4]]; // loi vao CII Tower; mieng Nguyen Van Thuong rong 18 m
export const darkYard = [[V(38, 10), V(38, -5), V(-4, -7), D(62, 2), D(38, 2), D(35, 18), D(41, 26)], [[-182, 148], [-134, 160], [-134, 176], [-182, 166]], [D(-8, 4), D(6.5, 4), D(6.5, 18), D(38, 18), D(41, 26), V(7, 7), V(36, 7), [160.8, 245], [123.3, 227.6], [103, 213], D(-34, 34), D(-34, 13), D(-8, 13)]];
// mat do cay tren via he theo anh (1 = kin hang)
const TD = { 'Xô Viết Nghệ Tĩnh': .06, 'Ung Văn Khiêm': .1, 'Võ Oanh': .12, 'Tân Cảng': .15, 'Nguyễn Văn Thương': .14, 'Nguyễn Gia Trí': .3, 'Đường D5': .3, 'Bạch Đằng': .1, 'Đinh Bộ Lĩnh': .2, 'Bùi Đình Tuý': .2, 'Quốc lộ 13': .1, 'Nguyễn Xí': .15, 'Ngô Tất Tố': .15, 'Nguyễn Văn Lạc': .3, 'Phan Văn Hân': .15, 'Phú Mỹ': .1, 'Phạm Viết Chánh': .35, 'Huỳnh Mẫn Đạt': .35, 'Chu Văn An': .3, 'Nguyễn Cửu Vân': .25, 'Điện Biên Phủ': .75, 'Nguyễn Hữu Cảnh': .4, 'Trường Sa': 1, 'Hoàng Sa': 1, 'Trần Trọng Kim': 1, 'Tầm Vu': .5 };
export const treeD = n => TD[n] ?? (/^(Hẻm|Đường số)/.test(n) ? .15 : .35);
export const slim = n => /Trường Sa|Hoàng Sa|Trần Trọng Kim|Tầm Vu/.test(n) || n === 'Điện Biên Phủ'; // cay cao, tan thua
// khong co cot dien: khu Vinhomes, Saigon Pearl (cap ngam, 03/2026); Xo Viet Nghe Tinh phia bac Hang Xanh da ngam hoa (06/2024)
export const noPole = (n, x, z) => ngtN(n, z) || (n === 'Xô Viết Nghệ Tĩnh' && x > -640 && z < 60 && z > -420) || n === 'Trần Trọng Kim' || (x > 255 && x < 1100 && z > 600 && z < 1700);
export const noBigTree = (x, z) => near(x, z, -462, -838, 52); // dao Xo Viet Nghe Tinh / QL13 / Nguyen Xi: co va bui thap (06/2024)
export const zebras = [['Nguyễn Văn Thương', 556, -136], ['Đinh Bộ Lĩnh', -788, -640], ['Nguyễn Xí', -432, -830], ['Trường Sa', -617, 1602]]; // 05/2026, 05/2024, 02/2015, 03/2026

const segD = (x, z, a) => { let d = 1e9; for (let i = 1; i < a.length; i++) { const [x0, z0] = a[i - 1], [x1, z1] = a[i], X = x1 - x0, Z = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * X + (z - z0) * Z) / (X * X + Z * Z))); d = Math.min(d, Math.hypot(x0 + X * t - x, z0 + Z * t - z)); } return d; };
// hai go phan cach hep hai ben Dien Bien Phu truoc CII Tower, Pearl Plaza: chi lat be tong, khong cay, khong cot den (anh ve tinh 2026, anh 05/2024); go giua tren cau Van Thanh 1 lat gach (05/2024)
// cho thang va duoi gam cau bo hanh truoc Pearl Plaza: khong cay, khong cot den
const BARE = [[[210.2, 314.4], [244.4, 333.4]], [[177.2, 369.6], [210.7, 389.7]], [[227.3, 323.9], [193.9, 379.6]], [[60, 253.6], [187, 317]], [[38, 279], [169, 347]], [[-54, 217.2], [-7.3, 238.7], [2, 243]]];
export const bareMed = (x, z) => BARE.some(a => segD(x, z, a) < 3.2);
// go giua Dien Bien Phu gan Nguyen Gia Tri: tham co, rao sat dau nhon, hang cay tan tron (anh 05/2024, 06/2024)
const TMED = [[-226, 157.4], [-214, 161.1], [-202, 164.7], [-190, 168.4], [-178, 172.0], [-166, 175.7], [-154, 179.7], [-142, 183.7], [-130, 187.7], [-118, 192.0], [-106, 196.5], [-94, 201.4], [-82, 206.2], [-70, 211.1], [-60, 215.2]];
export const treeMed = (x, z) => x > -226 && x < -58 && segD(x, z, TMED) < 4;
export const treeRow = step => { const o = []; let L = step / 2; for (let i = 1; i < TMED.length; i++) { const [x0, z0] = TMED[i - 1], [x1, z1] = TMED[i], l = Math.hypot(x1 - x0, z1 - z0); for (; L < l; L += step) o.push([x0 + (x1 - x0) * L / l, z0 + (z1 - z0) * L / l]); L -= l; } return o; };
// Nguyen Gia Tri noi dai: khong cot dien, chi vai cay non (anh 06/2024)
export const ngtN = (n, z) => n === 'Nguyễn Gia Trí' && z < -590;

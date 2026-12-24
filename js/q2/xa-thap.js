// Tháp quận 1: dáng dựng tay cho đường chân trời nhìn từ bờ Thủ Thiêm, cầu Ba Son, cầu Sài Gòn. Một lưới, một lệnh vẽ, luôn hiện; tường va chạm ở moc/quan-1.js.
// Hình bao theo OSM (building, building:part), chiều cao theo cao-that.json, chỗ sân bay Bitexco đo trên ảnh vệ tinh. Màu kính, kiểu mặt đứng: theo ảnh, ước lượng.
// Hộp nhà trùng chỗ: nha.mjs bỏ theo moc-quan-1.json (sinh bằng node tools/q2/xa.mjs --moc), xa.mjs bỏ theo XOA.
// Mỗi tháp: { id, ten, k: [[kiểu, màu, y0, y1, vòng]...] }; kiểu 0 khối trơn, 2 kính liền, 3 dải ngang, 4 ô cửa.

const V = s => { const a = s.split(' ').map(Number), o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const VCB = V('-1222.2 2986.2 -1181.2 2989 -1178.2 2983 -1175.6 2977.8 -1173.1 2972.6 -1170.3 2966.9 -1168.5 2963.4 -1199.5 2937.9 -1229.2 2968.6');
const co = (p, t, cx, cz) => { const x = cx ?? p.reduce((s, q) => s + q[0], 0) / p.length, z = cz ?? p.reduce((s, q) => s + q[1], 0) / p.length; return p.map(q => [x + (q[0] - x) * t, z + (q[1] - z) * t]); };
const tron = (x, z, r, n = 12, a0 = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * 6.2832) * r, z + Math.sin(a0 + i / n * 6.2832) * r]);
const hcn = (x, z, l, w, ux, uz) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + ux * l / 2 * a - uz * w / 2 * b, z + uz * l / 2 * a + ux * w / 2 * b]);
const STC = tron(-1410.5, 2043.4, 21, 16, .2);

export const THAP = [
  { ten: 'Saigon Marina IFC', k: [
    [2, '#3a4d58', 0, 26, V('-893.7 2218.5 -920.1 2194 -941.4 2216.5 -977.5 2254.9 -951.1 2279.4 -914.9 2241.1')],
    [2, '#41555f', 26, 236, V('-941.4 2216.5 -977.5 2254.9 -951.1 2279.4 -914.9 2241.1')], [3, '#a9b0b0', 222, 240, V('-927.3 2236.7 -941.1 2223.9 -969.9 2254.5 -956.1 2267.3')]] },
  { ten: 'Vietcombank Tower', k: [[3, '#c9cdca', 0, 178, VCB], ...[[178, 184, .93], [184, 189.5, .84], [189.5, 195, .73], [195, 200, .58], [200, 206, .36]].map(([a, b, t]) => [3, '#d6d8d4', a - 1, b, co(VCB, t, -1181, 2972)])] },
  { ten: 'IFC One Saigon', k: [
    [2, '#34525f', 0, 176, V('-1237.5 3579 -1236.4 3558.1 -1170 3561 -1170.8 3582.5 -1166.9 3587.5 -1171.2 3592.9 -1176.4 3597.5 -1182.2 3600.6 -1188.5 3603.1 -1194.9 3604.9 -1201.6 3605.6 -1208.1 3605.1 -1214 3603.9 -1219.3 3602.3 -1225.2 3599.5 -1229.4 3596.7 -1226.5 3592.8 -1224.9 3579.6')],
    [2, '#3c5b67', 175, 187, V('-1236.4 3558.1 -1170 3561 -1170.8 3582.5 -1224.9 3579.6')], [3, '#9ba4a4', 186, 195.3, V('-1214.1 3562.3 -1214.6 3582 -1202.7 3583.9 -1189.7 3582.8 -1189.2 3563.1')]] },
  { ten: 'Saigon Centre 2', k: [
    [2, '#4a5c64', 0, 193, V('-1716.6 3242.8 -1709.8 3258.3 -1703.1 3276.8 -1742.3 3293.6 -1749.2 3277.7 -1754.8 3277.1 -1761.4 3262.1 -1720 3244.3')], [3, '#8d9694', 0, 172, V('-1763.7 3247.9 -1725.3 3231.5 -1720 3244.3 -1758.7 3260.9')]] },
  { ten: 'Saigon Centre 1', k: [[3, '#a7aaa4', 0, 28, V('-1684.1 3171.4 -1699.5 3167.1 -1711.5 3173.8 -1774.6 3242.7 -1748.4 3305.7 -1691.6 3280.7 -1686.7 3290.7 -1642.2 3271.3')], [3, '#b9bcb6', 0, 106, V('-1687.5 3184.1 -1677 3208.1 -1705.6 3219.7 -1718.4 3197.5 -1717.4 3193.9 -1701.9 3173.3 -1695.9 3175')]] },
  { ten: 'Times Square', k: [
    [2, '#2c3f49', 0, 158, V('-1328 3168.7 -1311.6 3183.6 -1265.8 3139.5 -1258.4 3135.9 -1279.1 3116.8')], [2, '#33464f', 0, 165, V('-1279.1 3116.8 -1237.5 3155.1 -1253.9 3171.3 -1291 3131')], [4, '#b3a994', 0, 34, V('-1328 3168.7 -1295.3 3198.5 -1258.5 3175.9 -1237.5 3155.1 -1279.1 3116.8')]] },
  { ten: 'Hilton Saigon', k: [[3, '#c6c9c6', 0, 149, V('-1186.9 3011.5 -1176.2 3011.9 -1174 3034.9 -1168.5 3048.2 -1183.3 3058.4 -1193.7 3035.9 -1187.3 3024.6')], [3, '#d3d5d1', 148, 154.5, V('-1186 3014 -1177.5 3014 -1175.5 3034 -1183 3040')]] },
  { ten: 'Saigon Trade Center', k: [[4, '#b9c0be', 0, 112, STC], [2, '#4c6470', 0, 104, tron(-1410.5, 2043.4, 23.4, 8, .6)], [3, '#c4c8c4', 111, 122, co(STC, .72)], [3, '#c4c8c4', 121, 129, co(STC, .42)], [0, '#c9ccc9', 128, 145, tron(-1410.5, 2043.4, .8, 6)]] },
  { ten: 'The Kross', k: [[2, '#46575e', 0, 137, V('-1042.9 2509.4 -1071.1 2494.5 -1031.7 2447.4 -1014.5 2456.5 -1019 2464.9 -1035.9 2496.4')], [3, '#a4aaa7', 130, 141, V('-1035.9 2496.4 -1049.3 2489.3 -1045.1 2481.6 -1027.8 2460.2 -1019 2464.9')]] },
  { ten: 'The Nexus', k: [[2, '#3e5662', 0, 137, V('-1085.8 2512 -1110.5 2541.5 -1074.8 2560.2 -1057.2 2526.5')]] },
  { ten: 'Lim Tower', k: [[2, '#3b4f5c', 0, 124.5, V('-1124.2 2274.1 -1141.1 2270.5 -1149.3 2279.9 -1124.2 2301.4 -1116.8 2313.6 -1101.1 2293.9 -1117.6 2279.7')]] },
  { ten: 'Saigon Royal', k: [[4, '#c9c4b8', 0, 123, V('-1432.2 3929.2 -1418.2 3944.5 -1393.4 3928.6 -1386.2 3901.6 -1400 3909.5 -1419.1 3921.1')], [4, '#cfcabf', 0, 118, V('-1393.4 3928.6 -1373.7 3968.5 -1354.1 3965.1 -1368.2 3932.9 -1386.2 3901.6')], [4, '#c9c4b8', 0, 112, V('-1415.3 3968.9 -1424.6 3982.3 -1407.1 4009.6 -1390 3984.8')]] },
  { ten: 'The Waterfront Saigon', k: [[2, '#3d5763', 0, 112, V('-998.1 2444.1 -969.4 2459.1 -963.2 2439.4 -961 2430.5 -962.5 2424.5 -988.3 2400.1 -998.5 2411.2 -985.3 2418.9')], [3, '#a9afac', 110, 122, V('-976.7 2437.7 -971.5 2427.7 -980.2 2423.3 -985.4 2433.4')], [4, '#b8b2a4', 0, 88, V('-1018.8 2433.2 -998.1 2444.1 -985.3 2418.9 -998.5 2411.2')]] },
  { ten: 'Riverfront Financial Centre', k: [[2, '#405860', 0, 97.5, V('-1038.2 2536.1 -1004.7 2553 -1014.7 2592 -1055.7 2570.4')]] },
  { ten: 'Riverbank Place', k: [[2, '#4b6a72', 0, 92, V('-1005.8 2460.8 -980.6 2473.4 -984.3 2488 -988.1 2499 -994.1 2513.4 -1002.7 2530.4 -1021.6 2519.7 -1034 2514.7')]] },
  { ten: 'Vincom Đồng Khởi', k: [[4, '#a9a294', 0, 14, V('-1546.5 2695.7 -1590.3 2742.8 -1648.4 2689.5 -1604.6 2642.4')], [4, '#b7afa0', 0, 115, V('-1604.6 2643.4 -1647.4 2689.4 -1627.9 2707.4 -1585 2661.3')], [4, '#b7afa0', 0, 115, V('-1610 2723.7 -1590.4 2741.7 -1547.6 2695.6 -1567.2 2677.7')], [2, '#47585f', 0, 88, V('-1624.6 2703.8 -1606.7 2720.2 -1570.4 2681.1 -1588.2 2664.7')]] },
  { ten: 'Masteri Millennium', k: [[4, '#c2bcae', 0, 113, V('-1797 4389.6 -1840.1 4404.7 -1829.4 4385.1 -1802 4375.5')], [4, '#c2bcae', 0, 113, V('-1840.3 4354.5 -1829.4 4385.1 -1840.1 4404.7 -1873.2 4311.9 -1825.9 4295.3 -1820 4311.7 -1850 4322')]] },
  // nằm trong hộp lõi nhưng vắt qua mép nam nên lõi không có nhà này; tháp kia (Cove Tower) lõi đã dựng riêng ở caooc.js
  { ten: 'Grand Marina Lagoon', loi: 1, k: [[4, '#b9b6ab', 0, 188, V('-882.9 1981.6 -897.9 1997.6 -863.9 2028.8 -849 2012.8')], [2, '#4f6068', 0, 182, V('-882.4 1983.6 -887 1979.3 -852.6 2008.6 -848.2 2012.2')]] }
];
// Bitexco: vỏ kính hai lớp hình búp sen, lớp trước (đông nam) dừng ở tầng 52 với sân bay trực thăng nhô ra, lớp sau thon dần tới 262,5 m
const BXD = V('-1349.9 3374.2 -1343.8 3372.6 -1332.1 3377.5 -1317.2 3392.9 -1306.8 3417.2 -1296.3 3405.8 -1282.9 3398.6 -1278.2 3386.8 -1278.9 3381.6 -1315.4 3349.5 -1328.8 3355.2'); // đế 22,5 m
export const BITEXCO = { x: -1332, z: 3402, ux: .6, uz: .8, pad: [-1315, 3416, 191, 13] }; // ux, uz: trục dài
const BX = [[0, 0, 29, 18.5], [30, 0, 31, 20], [70, 0, 32.5, 21.2], [110, -.5, 32, 21], [145, -1.5, 30, 20], [172, -2.8, 27, 18.3], [190, -4, 24, 16.8]]; // y, dời theo trục dài, nửa dài, nửa rộng
const BS = [[180, -10.5, 18.6, 17.2], [198, -11.6, 16.8, 15.2], [214, -12.6, 14.2, 12.6], [230, -13.8, 11, 9.4], [244, -15, 7.6, 5.8], [255, -16, 4.6, 3], [262.5, -16.8, 1.8, 1]];

// vòng chân tháp: [tên, vòng, cao, 1 = trong khung lõi]
export const VONG = [...THAP.flatMap(t => t.k.filter(k => k[0] && k[2] === 0).map(k => [t.ten, k[4], k[3], t.loi || 0])), ['Bitexco', BXD, 22.5, 0], ['Bitexco', tron(-1332, 3402, 26, 14), 190, 0]];
export const XOA = [...VONG.slice(0, -1).filter(v => !v[3]).map(v => v[1]), tron(-1332, 3402, 34, 16)]; // tâm hộp nhà nằm trong các vòng này thì bỏ

export function hinhThap(lin) {
  const P = [], N = [], H = [], X = [], C = [], I = []; let so = 0;
  const v = (x, y, z, a, b, c, hx, hy, hz, d, col) => { P.push(x, y, z); N.push(a, b, c); H.push(hx, hy, hz); X.push(...d); C.push(...col); return P.length / 3 - 1; };
  const nap = (p, y, col, d) => { let x = 0, z = 0; for (const q of p) { x += q[0] / p.length; z += q[1] / p.length; } const m = v(x, y, z, 0, 1, 0, 0, y, -1, d, col), b = p.map(q => v(q[0], y, q[1], 0, 1, 0, 0, y, -1, d, col)); for (let i = 0; i < p.length; i++) I.push(m, b[(i + 1) % p.length], b[i]); };
  const thuan = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s < 0 ? p.slice().reverse() : p; };
  for (const T of [...THAP, { k: [[2, '#5b6f78', 0, 22.5, BXD]] }]) for (const [k, m, y0, y1, p0] of T.k) {
    const p = thuan(p0), col = lin(m), sd = (++so * .37) % 1, h = y1 - y0; let len = 0; const D = p.map((q, i) => { const r = p[(i + 1) % p.length]; return Math.hypot(r[0] - q[0], r[1] - q[1]); });
    // cạnh ngắn liền nhau (mặt cong) tính chung một mặt để cột cửa không vỡ
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = D[i], cong = l < 9 && p.length > 8, L = cong ? 60 : l, x0 = cong ? len % 60 - 30 : -l / 2, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, d = [sd, 1, k, L], H1 = k ? h : -1, o = [v(a[0], y0, a[1], nx, 0, nz, x0, 0, H1, d, col), v(a[0], y1, a[1], nx, 0, nz, x0, h, H1, d, col), v(b[0], y1, b[1], nx, 0, nz, x0 + l, h, H1, d, col), v(b[0], y0, b[1], nx, 0, nz, x0 + l, 0, H1, d, col)]; I.push(o[0], o[1], o[2], o[0], o[2], o[3]); len += l; }
    nap(p, y1, k === 2 ? lin('#6d706c') : lin('#8b8a84'), [sd, 1, k, 20]);
  }
  // vỏ cong của Bitexco
  const B = BITEXCO, M = 28, vo = (R, col, sd) => { const L = 162; let tr = null; for (const [y, s, a, b] of R) { const r = []; for (let i = 0; i <= M; i++) { const t = i / M * 6.2832, c = Math.cos(t), e = Math.sin(t), px = Math.sign(c) * Math.abs(c) ** .86 * a + s, pz = Math.sign(e) * Math.abs(e) ** .92 * b, nl = Math.hypot(c / a, e / b), nx = c / a / nl, nz = e / b / nl; r.push(v(B.x + B.ux * px - B.uz * pz, y, B.z + B.uz * px + B.ux * pz, B.ux * nx - B.uz * nz, y > 200 ? .3 : 0, B.uz * nx + B.ux * nz, (i / M - .5) * L, y, 262, [sd, 1, 2, L], col)); } if (tr) for (let i = 0; i < M; i++) I.push(tr[i], r[i], r[i + 1], tr[i], r[i + 1], tr[i + 1]); tr = r; } };
  const kinh = lin('#4d6876'); vo(BX, kinh, .31); vo(BS, kinh, .31);
  { const [y, s, a, b] = BX.at(-1), p = Array.from({ length: 20 }, (_, i) => { const t = i / 20 * 6.2832, x = Math.cos(t) * a + s, z = Math.sin(t) * b; return [B.x + B.ux * x - B.uz * z, B.z + B.uz * x + B.ux * z]; }); nap(p, y, lin('#7d8482'), [.3, 1, 2, 20]); }
  { const [x, z, y, r] = B.pad, g = lin('#b7bbb8'), d = [.5, 0, 0, 20]; for (const [r0, y0, r1, y1] of [[r * .3, y - 7, r, y - 1.2], [r, y - 1.2, r, y]]) for (let i = 0; i < 20; i++) { const q = j => { const t = j / 20 * 6.2832; return [Math.cos(t), Math.sin(t)]; }, a = q(i), b = q(i + 1), w = (c, R, Y) => v(x + c[0] * R, Y, z + c[1] * R, c[0], r0 < r ? -.5 : 0, c[1], 0, .1, -1, d, g), o = [w(a, r0, y0), w(a, r1, y1), w(b, r1, y1), w(b, r0, y0)]; I.push(o[0], o[1], o[2], o[0], o[2], o[3]); } nap(tron(x, z, r, 20), y, lin('#8f9693'), d); }
  { const [y, s] = BS.at(-1), x = B.x + B.ux * s, z = B.z + B.uz * s, p = tron(x, z, .5, 5), g = lin('#c9ccc9'); for (let i = 0; i < 5; i++) { const a = p[i], b = p[(i + 1) % 5], d = [.5, 0, 0, 5], o = [v(a[0], y - 2, a[1], a[0] - x, 0, a[1] - z, 0, .1, -1, d, g), v(a[0], 269, a[1], a[0] - x, 0, a[1] - z, 0, .1, -1, d, g), v(b[0], 269, b[1], b[0] - x, 0, b[1] - z, 0, .1, -1, d, g), v(b[0], y - 2, b[1], b[0] - x, 0, b[1] - z, 0, .1, -1, d, g)]; I.push(o[0], o[1], o[2], o[0], o[2], o[3]); } }
  return { P, N, H, X, C, I };
}

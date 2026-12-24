// Bon nuoc hai bac, bon cay, bien va cho o dau xe truoc sanh CII Tower. So do tren ve tinh 12/2021, 01/2025, 03/2026 va anh mat dat 2024: bon 15,0 x 3,5 m, tam (137,5; 246,5);
// cach via sanh 6 m, cach bon cay nam 3 m, dau dong cach tuong vuon 8-9 m, nen o to chay tron vong quanh bon. Uoc luong: khoang cach voi nuoc, loai cay, cho dat hop do.
import { hash } from './data.js';
import { T } from './ciiyard.js';
import { DA } from './dung.js';
import { rails } from './ground.js';
import { sanDi } from './themnoi.js';
import { KINDS } from './player.js';
const { sin, cos, max, round, PI, atan2 } = Math, G0 = atan2(.421, .907), KEM = '#e9e4d6';
function bonNuoc(K) {
  const L = 5.75, U = 20.8, V = -11.2, D1 = { k: 12, c: '#b3ada0', g: '#a29b8d', b: .68, f: .35, l: .12 }, D2 = { k: 12, c: '#4a4b4e', g: '#6a6b6c', b: .35, f: .11, l: .3 };
  const vien = (R, y0, y1, S) => { const s = K.mat(T(U - L, V - R), T(U + L, V - R)), n = K.mat(T(U + L, V + R), T(U - L, V + R)); s.son(0, s.L, y0, y1, S); n.son(0, n.L, y0, y1, S); const e = T(U + L, V), w = T(U - L, V); K.tron(...e, R, R, y0, y1, S, { a0: G0 - PI / 2, a1: G0 + PI / 2, n: 14 }); K.tron(...w, R, R, y0, y1, S, { a0: G0 + PI / 2, a1: G0 + PI * 1.5, n: 14 }); };
  const mat = (R, y, S) => { const P = []; for (const e of [1, -1]) for (let i = 0; i <= 14; i++) { const a = -PI / 2 + i / 14 * PI; P.push(T(U + e * (L + cos(a) * R), V + e * sin(a) * R)); } K.phang(P, y, S); return P; };
  mat(1.9, .035, { k: 9, c: '#bdb8ad' }); vien(1.75, 0, .7, D1); mat(1.75, .7, { k: 12, c: '#b9b1a3', g: '#91897b', b: .5, f: .5, l: .15 }); vien(1.3, .7, 1.15, D2); const v = mat(1.3, 1.11, { k: 9, c: '#1c1e20' });
  if (K.mo) for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; K.thanh([a[0], 1.12, a[1]], [b[0], 1.12, b[1]], .28, .07, '#26282b'); }
  { const P = []; for (const e of [1, -1]) for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i / 5 * PI; P.push(T(U + e * (L + cos(a) * 1.75), V + e * sin(a) * 1.75)); } P.forEach((p, i) => K.rao(p, P[(i + 1) % P.length], 1.15)); }
  for (let i = -2; i <= 2; i++) { const p = T(U + i * 2.6, V); K.ong(...p, .9, 1.2, .035, .035, '#8f979b', 7); K.ong(...p, 1.1, 1.46, .022, .03, '#b9b6ac', 6); } // nam cong voi; chup nuoc trong ve o ciiyard.js
  for (let i = 0; i < 9; i++) { const s = -5 + i * 1.25 + hash(i, 3) * .5, p = T(U + s, V - 1.752), g = G0; K.hop(p[0], .42, p[1], g, .03 + hash(i, 5) * .03, .5 + hash(i, 8) * .1, .006, '#8d8779'); } K.den(...T(U, V - 3), 11, [205, 215, 210]); K.den(...T(U, V + 3.4), 11, [225, 205, 165]);
}
// bon cay tuong kem goc bo tron: u0..u1, v0..v1 (v am la ra san)
function bon(K, u0, u1, v0, v1, h, bui, { c = KEM, y = 0, tron = .5 } = {}) {
  const P = [], r = Math.min(tron, (v1 - v0) / 2); for (const [cu, cv, a0] of [[u1 - r, v0 + r, -PI / 2], [u1 - r, v1 - r, 0], [u0 + r, v1 - r, PI / 2], [u0 + r, v0 + r, PI]]) for (let i = 0; i <= 4; i++) { const a = a0 + i / 4 * PI / 2; P.push(T(cu + cos(a) * r, cv + sin(a) * r)); }
  for (const m of K.quanh(P)) { m.son(0, m.L, y, y + h, { k: 9, c }); m.hop(0, m.L, y + h - .03, y + h + .05, -.2, .03, c); K.rao(m.P(0), m.P(m.L), y + h + .3); } K.phang(P, y + h - .06, { k: 9, c: '#5b4a36' });
  if (K.mo && bui) { const n = max(2, round((u1 - u0 - .5) / .55)), k = max(1, round((v1 - v0 - .5) / .6)); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const p = T(u0 + .5 + (u1 - u0 - 1) * i / (n - 1), k === 1 ? (v0 + v1) / 2 : v0 + .42 + (v1 - v0 - .84) * j / (k - 1)), q = hash(i * 7 + round(u0), j); K.hop(p[0], y + h + bui / 2 - .06, p[1], G0 + q * .3, .66, bui * (.92 + q * .16), .7, ['#3f6a28', '#4b7a30', '#36602a', '#578536'][(i + j * 2 + round(u0)) % 4]); } }
}
function san(K) {
  bonNuoc(K); bon(K, 7.8, 14.1, -3.5, -1.9, .85, 0, { tron: .8 }); bon(K, 30.7, 38, -3.5, -1.9, .85, 0, { tron: .8 });
  bon(K, 19.4, 24.6, -17.9, -16.5, .8); bon(K, 26.6, 30.6, -17.9, -16.5, .8); bon(K, 30.7, 33.4, -17.9, -16.9, .45);
  // dai thap phia o dau xe: tuong da xam luc, bui xen dai lien toi vuon goc
  { const A = T(37.4, -19.1), B = T(19.3, -18.9), m = K.mat(B, A), S = { k: 12, c: '#6f766b', g: '#4f564c', b: .5, f: .16, l: .3 }; m.son(0, m.L, 0, .48, S, 0); K.mat(T(19.3, -17.92), B).son(0, 1, 0, .48, S); K.phang([B, A, T(37.4, -17.92), T(19.3, -17.92)], .47, { k: 9, c: '#5b4a36' }); K.rao(B, A, .9); K.rao(T(19.3, -17.9), B, .9); }
  for (const u of [21.9, 28.4]) { const p = T(u, -17.2); if (K.mo) for (let i = 0; i < 4; i++) { const a = .5 + i * 1.571; K.thanh([p[0] + cos(a) * .7, .9, p[1] + sin(a) * .7], [p[0] + cos(a) * .1, 2.5, p[1] + sin(a) * .1], .06, .06, '#a08457'); } } // coc chong hai cay lon (cay o facts.js)
  { const p = T(19.9, -17.1); K.ong(...p, .7, 6.6, .05, .035, '#3a3d40', 8); K.hop(p[0], 6.62, p[1], G0 + PI / 2, .7, .07, .16, '#3a3d40'); K.den(...T(20, -13.6), 13, [225, 215, 190]); }
  { const m = K.mat(T(22.6, -15.86), T(23.4, -15.86)); void m; const b = K.mat(T(24.35, -16.95), T(23.6, -16.6)); b.hop(0, b.L, .75, 2.95, -.06, .06, '#17181a'); b.chu(b.L / 2, 2.55, .2, 'CII TOWER', { c: '#e8e6e0', max: .7 }, .08); b.chu(b.L / 2, 2.1, .15, 'LỐI VÀO', { c: '#e8e6e0', max: .7 }, .08); b.chu(b.L / 2, 1.88, .15, 'SẢNH CHÍNH', { c: '#e8e6e0', max: .7 }, .08); b.hop(.22, .56, 1.42, 1.56, .06, .075, '#e8e6e0'); b.hop(.3, .48, 1.56, 1.66, .06, .075, '#e8e6e0'); }
  { const p = T(31.8, -17.2); K.hop(p[0], .85, p[1], G0, .8, .8, .36, '#c5281f'); K.hop(p[0], .85, p[1], G0, .5, .5, .38, '#d8443a'); }
  // tam kinh nho o khe giua, rao di dong son trang do dau day o dau
  { const m = K.mat(T(24.9, -16.9), T(26.3, -16.9)); m.hop(0, m.L, .02, .07, -.03, .03, '#8f979b'); m.hop(0, .05, 0, 1.2, -.03, .03, '#8f979b'); m.hop(m.L - .05, m.L, 0, 1.2, -.03, .03, '#8f979b'); }
  { const m = K.mat([125.6, 254.1], [124.1, 253.5]); for (let i = 0; i < 6; i++) m.hop(m.L * i / 6, m.L * (i + 1) / 6, .72, .9, -.03, .03, i & 1 ? '#c5342e' : '#eeece6'); for (const s of [.12, m.L - .12]) for (const e of [-.25, .25]) { const a = m.P(s, e), b = m.P(s); K.thanh([a[0], 0, a[1]], [b[0], .95, b[1]], .05, .05, '#eeece6'); } K.rao(m.P(0), m.P(m.L), .9); }
  if (K.mo) for (const [x, z] of [[127, 254.7], [130.2, 256], [133.2, 257.5], [135.8, 259], [138.6, 260.5], [141.4, 262]]) for (const i of [0, 1, 4, 5]) { const c = [x + .32 * 4.75 + 1.45, z + .95 * 4.75 + .62], s = (i - 2.5) * .3; K.hop(c[0] + s * .95, .06, c[1] - s * .32, atan2(-.32, .95), .3, .1, .14, i & 1 ? '#e0b32a' : '#26282b'); } // cuc chan banh vang den
  // chot bao ve trang mai chop
  { const H = K.nha(107.3, 237.4, .907, .421, 2, 2); for (const k of ['T', 'R', 'S', 'L']) { const m = H[k]; m.son(0, 2, 0, 2.3, DA('#eceae4', 2, 2.3)); if (k !== 'S') m.hop(.35, 1.65, 1, 1.95, 0, .03, '#39464c'); K.rao(m.P(0), m.P(2), 2.4); } H.S.hop(.6, 1.4, 0, 2, 0, .03, '#b9b5aa'); K.doc(H, 2.3, .5, .28, { k: 11, c: '#dfe1de', d: '#c9c9c4' }, 'bon'); K.den(108.8, 238.2, 8, [230, 220, 195]); if (!K.mo) for (const [x, z, a, y = .02] of [[109.2, 238.9, 1.2], [127.2, 231.2, 2.2, .64], [135.2, 237.4, .9], [135.8, 237.9, -2.2]]) K.props.sit.push({ x, z, y, a, st: 1 }); }
  if (!K.mo) { const [x, z] = T(10, -4.75), y = atan2(-.907, -.421), k = KINDS.car; K.xeDung = [{ kind: 'car', k: 4, x, y: 0, z, yaw: y, fx: -.907, fz: -.421, L: k.L, W: k.W, c1: [.52, .54, .56], c2: [.9, .9, .9], c3: [.9, .9, .9] }]; } // mot o to bac dung o lan bac, dau quay ve tay
  if (!K.mo) { for (const [v, h, r] of [[-2.95, .31, .2], [-2.55, .47, .2], [-1.1, .62, 1.2]]) sanDi(T(.4, v), T(41, v), h, h, r); rails.push([...T(-.1, -3.45), ...T(41.5, -3.45), -1, .5, 1]); for (const u of [11, 21, 31]) K.den(...T(u, -2.5), 7, [225, 205, 165]); }
  // cot xien op kim loai o dau dong mai don
}
export default function sancii(K) { K.dong('Sân trước CII Tower', 136, 247, 30, san, 700); }

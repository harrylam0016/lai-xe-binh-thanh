// Cot dien va mang day tren khong. Dung theo anh Street View 05/2026 (Nguyen Gia Tri) va 06/2024 (Ung Van Khiem):
// cot be tong tron thuon, xa ngang 3 su day trung the o tren cung, bo cap vien thong den to chay doc via he cao khoang 5 m,
// cap vat ngang duong o nga tu, cuon cap thua, hop noi, tu xam duoi chan cot, day re vao tung nha.
import * as THREE from './three.js';
import { W, at, hash, thuoc } from './data.js';
import { MB } from './models.js';
import { Scat, surf } from './props.js';
import { noPole } from './facts.js';
const CELL = 96, BL = [3, 3, 4];
// duong co cot hai ben; con lai mot ben
const TWO = new Set(['Nguyễn Gia Trí', 'Ung Văn Khiêm', 'Nguyễn Văn Thương']); // Nguyen Van Thuong: 01/2019, 05/2026
const FAT = { 'Nguyễn Gia Trí': [.17, 11], 'Ung Văn Khiêm': [.14, 9], 'Nguyễn Văn Thương': [.13, 9], 'Võ Oanh': [.12, 8] }; // ban kinh bo cap, so soi roi

class Net { // gom day thanh ong ba canh (soi le) hoac sau canh (bo cap), chi co vi tri va mau
  constructor() { this.p = []; this.c = []; this.i = []; }
  tube(path, r, k = 3, col = BL) { // path: [x, y, z, he so ban kinh]
    const n = path.length, b = this.p.length / 3; let hx = path[n - 1][0] - path[0][0], hz = path[n - 1][2] - path[0][2]; const l = Math.hypot(hx, hz) || 1; hx /= l; hz /= l; const rx = -hz, rz = hx;
    for (let j = 0; j < n; j++) { const [x, y, z, q = 1] = path[j]; for (let a = 0; a < k; a++) { const t = a / k * 6.2832 + .5, s = Math.sin(t), o = Math.cos(t) * r * q, up = s > .2 ? 7 : 0; this.p.push(x + rx * o, y + s * r * q, z + rz * o); this.c.push(col[0] + up, col[1] + up, col[2] + up); } }
    for (let j = 1; j < n; j++) for (let a = 0; a < k; a++) { const u = b + (j - 1) * k + a, v = b + (j - 1) * k + (a + 1) % k; this.i.push(u, u + k, v + k, u, v + k, v); } }
  mesh(m) { if (!this.i.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.c), 3, true)); g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; this.p = this.c = this.i = null; return o; }
}

export function buildWires(scene, { over, blocked, spots, col, lamps, pm, low }) {
  const poles = [], far = new Map(), near = new Map(), kh = W.kh, RAC = { tube() { } }, cell = (M, x, z) => { if (W.q2 && !thuoc(x, z)) return RAC; const C = kh ? M === far ? 1e6 : 160 : CELL, k = Math.floor(x / C) + ',' + Math.floor(z / C); let n = M.get(k); if (!n) M.set(k, n = new Net()); return n; };
  const R = (a, b) => hash(Math.round(a * 7), Math.round(b * 7)), dens = low ? .5 : 1;
  // ---- cho dat cot ----
  const seen = (W.pho?.poles || []).filter(q => q.used === undefined), ends = [], grid = new Map(), gk = (x, z) => Math.floor(x / 24) * 4096 + Math.floor(z / 24);
  const nearP = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of grid.get(gk(x + i * 24, z + j * 24)) || []) if ((q.x - x) ** 2 + (q.z - z) ** 2 < r * r) return q; return null; };
  const add = (x, z, ux, uz, sd, e, kit) => { const o = { x, z, ux, uz, sd, e, ...kit, y: 0, a: Math.atan2(sd * uz, -sd * ux), s: 1, lx: (R(x, z) - .5) * .05, lz: (R(z, x) - .5) * .05 }; const k = gk(x, z); (grid.get(k) || grid.set(k, []).get(k)).push(o); poles.push(o); col(x, z, .18); if (kit.cab) { const c = [x - sd * ux * .8, z - sd * uz * .8]; if (surf(...c) === 2) col(c[0], c[1], .34); else o.cab = false; } return o; };
  const PT = (e, s, off) => { const [x, z, ux, uz] = at(e, s); return [x - uz * off, z + ux * off, ux, uz]; };
  const span = (a, b) => { let k = 0; for (const t of [.25, .5, .75]) { const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; if (over(x, z, .4) !== null) return false; if (surf(x, z) === 6) k++; } return k < 2; };
  for (const e of W.roads) {
    if (e.elev || e.cls < 1 || e.cls > 3 || e.link || e.len <= 30 || (e.kd ? !e.kd.day : noPole(e.name, ...at(e, e.len / 2)))) continue;
    const s0 = e.cut[0] + 4, s1 = e.len - e.cut[1] - 4; if (s1 - s0 < 6) continue; let main = hash(e.i, 3) < .5 ? -1 : 1; const day = e.kd?.day === 2, two = e.kd ? day && !e.ow && e.w > 9 : TWO.has(e.name) && !e.ow;
    { const wet = q => { for (const s of [e.len * .25, e.len * .5, e.len * .75]) for (let o = e.w / 2 + 1; o < 18; o += 2) if (surf(...PT(e, s, q * o)) === 5) return true; return false; }; if (wet(main)) main = -main; } // khong dat cot sat bo kenh
    if (TWO.has(e.name)) main = at(e, 0)[2] * .3 - at(e, 0)[3] > 0 === (e.name === 'Nguyễn Gia Trí') ? 1 : -1; // day trung the: bo dong Nguyen Gia Tri
    const big = e.cls >= 2, fat = e.kd ? day ? [.14, 9] : big ? [.08, 5] : [.05, 2] : FAT[e.name] || (big ? [.10, 6] : [.05, 2]);
    for (const sd of two ? [main, -main] : [main]) {
      const off = sd * (e.w / 2 + (big ? .45 : .15)), pos = [];
      // cot da xem tren anh
      for (const q of seen) { if (q.road !== e.name) continue; let bs = -1, bd = 1e9; for (let s = 0; s <= e.len; s += 1) { const p = PT(e, s, off), d = Math.hypot(p[0] - q.x, p[1] - q.z); if (d < bd) { bd = d; bs = s; } } if (bd < 5 && bs > s0 - 3 && bs < s1 + 3 && !pos.some(p => Math.abs(p[0] - bs) < 9)) pos.push([bs, q]); }
      pos.sort((a, b) => a[0] - b[0]); const gap = big ? 33 : 31;
      { const full = [], L = [[s0, null, 1], ...pos, [s1, null, 1]]; for (let i = 0; i < L.length; i++) { const [s, q, v] = L[i]; if (!v) full.push([s, q]); else if (!pos.length || Math.abs(s - (i ? pos.at(-1)[0] : pos[0][0])) > 20) full.push([s, null]); const n = L[i + 1]; if (n && n[0] - s > gap * 1.45) { const m = Math.round((n[0] - s) / gap); for (let k = 1; k < m; k++) full.push([s + (n[0] - s) * k / m + (sd === main ? 0 : 4), null]); } } full.sort((a, b) => a[0] - b[0]); pos.splice(0, pos.length, ...full); }
      let prev = null, first = null; pos.forEach(([s, q], i) => {
        let [x, z, ux, uz] = PT(e, Math.max(0, Math.min(e.len, s)), off); const v = surf(x, z); if (v === 6 || v === 9 || over(x, z, .4) !== null || ((v === 1 || v === 2 || v === 3) && blocked(x, z)) || nearP(x, z, 5)) { prev = null; return; }
        const h = R(x, z), k = q?.kit || [], has = t => k.some(w => w.includes(t)), mv = big && sd === main; const o = add(x, z, ux, uz, sd, e, { mv, tr: q ? has('may bien ap') && mv : mv && h < .11, cab: q ? has('tu xam') : big && h > (e.kd ? day ? .6 : .9 : FAT[e.name] ? .55 : .9), junk: h * 10 % 1 < .75 || has('cuon cap'), H: big ? (mv ? 10.2 : 8.4) : 7.4, fat });
        if (e.cls === 1) lamps.push({ x: x + uz * sd * 1.4, z: z - ux * sd * 1.4, r: 14, c: [150, 138, 112] });
        if (!first) first = o; if (prev && span(prev, o)) wire(prev, o); prev = o; o.end = 0; });
      if (first && big) { first.end = -1; ends.push(first); } if (prev && prev !== first && big) { prev.end = 1; ends.push(prev); }
    }
  }
  // ---- cang day giua hai cot ----
  function strand(M, A, B, sag, r, o = {}) { const N = o.n || 8, p = [], dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz) || 1, ox = -dz / l, oz = dx / l, j = o.j || 0, ph = o.ph || 0; for (let i = 0; i <= N; i++) { const t = i / N, k = 4 * t * (1 - t), w = j * Math.sin(t * 9 + ph) * k; p.push([A[0] + dx * t + ox * w, A[1] + (B[1] - A[1]) * t - sag * k + w * .4, A[2] + dz * t + oz * w, o.f ? .75 + .55 * R(ph + i, l) : 1]); } M.tube(p, r, o.k || 3, o.c); return p; }
  function bundle(a, b, ra, n, ya, yb, seed) { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, F = cell(far, mx, mz), M = cell(near, mx, mz), sag = .28 + R(seed, mx) * .4; const A = [a.x, ya, a.z], B = [b.x, yb, b.z];
    const core = strand(F, A, B, sag, ra * (ra > .07 ? .62 : 1), { k: 5, f: 1, j: .05, ph: seed, n: 9 });
    if (ra > .07) { const l = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1, ox = -(B[2] - A[2]) / l, oz = (B[0] - A[0]) / l, m = low ? 4 : 7; for (let k = 0; k < m; k++) { const a0 = k / m * 6.283 + seed, tw = 1.6 + R(k, seed) * 2.4, q = ra * (.62 + R(seed, k) * .55); M.tube(core.map((p, i) => { const t = a0 + i / 9 * tw * 3, w = q * (.8 + .5 * R(k * 7 + i, seed)); return [p[0] + ox * Math.cos(t) * w, p[1] + Math.sin(t) * w - (k % 3 === 0 ? .05 * Math.sin(i / 9 * 3.14) : 0), p[2] + oz * Math.cos(t) * w]; }), ra * (.2 + R(k, 3 + seed) * .14), 4, k % 4 === 3 ? [10, 10, 12] : BL); } } for (let k = 0; k < Math.round(n * dens); k++) { const h = R(seed + k * 3.1, mz), g = R(mx + k * 5.3, seed), q = ra * 1.5, u = (h - .5) * 2 * q, w = (g - .5) * 2 * q; strand(k < 2 ? F : M, [A[0] + u, A[1] + w, A[2] - u], [B[0] - w, B[1] + u, B[2] + w], sag + (g ** 3) * 1.15 - .06, .011 + h * .013, { j: .1 + g * .16, ph: k * 1.7 + seed, c: h > .86 ? [13, 14, 16] : BL }); }
    // cuon cap thua va hop noi treo tren bo cap
    if (ra > .07 && R(seed, 9) < .55 && !low) { const p = core[2 + Math.floor(R(seed, 4) * 5)]; for (let k = 0; k < 4; k++) { const r = .2 + k * .035, c = []; const l = Math.hypot(B[0] - A[0], B[2] - A[2]), ux = (B[0] - A[0]) / l, uz = (B[2] - A[2]) / l; for (let i = 0; i <= 11; i++) { const t = i / 11 * 6.2832; c.push([p[0] + ux * Math.cos(t) * r + uz * k * .02, p[1] - r * .9 + Math.sin(t) * r * 1.15, p[2] + uz * Math.cos(t) * r - ux * k * .02]); } M.tube(c, .013, 3); } }
    if (ra > .07 && R(seed, 2) < .6) { const p = core[1]; M.tube([[p[0], p[1] - .14, p[2]], [p[0] + (core[2][0] - p[0]) * .16, p[1] - .16, p[2] + (core[2][2] - p[2]) * .16]], .085, 6, [7, 7, 8]); } }
  function wire(a, b) { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, sd = Math.round(mx * 3 + mz); const F = cell(far, mx, mz), rx = -a.uz, rz = a.ux;
    if (a.mv && b.mv) { for (const o of [-.85, 0, .85]) strand(F, [a.x + rx * o, 10.12, a.z + rz * o], [b.x + rx * o, 10.12, b.z + rz * o], .5, .013); strand(F, [a.x, 7.5, a.z], [b.x, 7.5, b.z], .65, .032); }
    else if (a.H > 8) strand(F, [a.x, 7.6, a.z], [b.x, 7.6, b.z], .6, .026);
    else { strand(F, [a.x, 6.9, a.z], [b.x, 6.9, b.z], .5, .02); }
    const y = a.H > 8 ? 5.15 : 4.95; bundle(a, b, (a.fat[0] + b.fat[0]) / 2, a.fat[1], y + R(a.x, a.z) * .4, y + R(b.x, b.z) * .4, sd); }
  // ---- vat ngang nga tu: noi dau cap cua hai doan duong ----
  for (const a of ends) { if (a.lk >= 2) continue; const c = ends.filter(b => b !== a && b.e !== a.e && (b.lk || 0) < 2).map(b => [b, Math.hypot(a.x - b.x, a.z - b.z)]).filter(q => q[1] > 6 && q[1] < 46).sort((p, q) => p[1] - q[1]); for (const [b, d] of c.slice(0, 2)) { if ((a.lk || 0) >= 2 || (b.L || []).includes(a) || !span(a, b)) continue; a.lk = (a.lk || 0) + 1; b.lk = (b.lk || 0) + 1; (a.L ||= []).push(b); (b.L ||= []).push(a); bundle(a, b, Math.min(a.fat[0], b.fat[0]) * .62, Math.round(a.fat[1] * .7), 5.35, 5.35, a.x + b.z); if (a.mv && b.mv && d < 40) { const F = cell(far, a.x, a.z); for (const o of [-.7, 0, .7]) strand(F, [a.x - a.uz * o, 10.12, a.z + a.ux * o], [b.x - b.uz * o, 10.12, b.z + b.ux * o], .6, .013); } } }
  // giua doan: cap vat sang ben kia duong (chi duong co cot hai ben)
  for (const a of poles) { if (!a.mv || !TWO.has(a.e.name) || R(a.z, a.x) > .3) continue; let b = null, bd = 27; for (const q of poles) if (q.e === a.e && q.sd !== a.sd) { const d = Math.hypot(a.x - q.x, a.z - q.z); if (d < bd) { bd = d; b = q; } } if (b && span(a, b)) bundle(a, b, .05 + R(a.x, 3) * .04, 4, 5.5, 5.3, a.z); }
  // ---- day re vao nha ----
  const SG = new Map(); for (const s of spots) { const k = gk(s.x, s.z); (SG.get(k) || SG.set(k, []).get(k)).push(s); }
  for (const o of poles) { const big = o.H > 8, c = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of SG.get(gk(o.x + i * 24, o.z + j * 24)) || []) { const d = Math.hypot(s.x - o.x, s.z - o.z); if (d > 2 && d < (big ? 21 : 13) && (o.x - s.x) * s.nx + (o.z - s.z) * s.nz > -.6) c.push([d, s]); } c.sort((a, b) => a[0] - b[0]);
    const M = cell(near, o.x, o.z); for (const [d, s] of c.slice(0, Math.round((big ? 7 : 3) * dens))) { const h = R(s.x, o.z), u = (h - .5) * s.l * .7, B = [s.x - s.nx * .92 + s.ux * u, 3.5 + R(o.x, s.z) * 2.9, s.z - s.nz * .92 + s.uz * u]; strand(M, [o.x, 4.9 + h * .9, o.z], B, .25 + h * .7, .009 + h * .006, { n: 5, j: .08, ph: h * 9 }); if (h > .6 && big) strand(M, [o.x, 5.1, o.z], [B[0] + s.ux * .3, B[1] - .3, B[2] + s.uz * .3], .5 + h * .6, .009, { n: 5, j: .1, ph: h * 5 }); } }
  if (kh) { const P = poles.filter(p => thuoc(p.x, p.z)); return { poles: P, near: nearP, far: [...far.values()][0], gan: [...near.values()], vat: { cot2: P.filter(p => !p.mv && p.H > 8), cot1: P.filter(p => p.H < 8), cotmv: P.filter(p => p.mv), bienap: P.filter(p => p.tr), cuon0: P.filter(p => p.junk && !(R(p.z, p.x) > .5)), cuon1: P.filter(p => p.junk && R(p.z, p.x) > .5), tu: P.filter(p => p.cab).map(p => ({ x: p.x - p.sd * p.ux * .8, z: p.z - p.sd * p.uz * .8, y: .15, a: p.a, s: 1 })) } }; }
  // ---- mo hinh cot ----
  const conc = '#a29e94', out = [];
  const base = (m, H) => { m.tube([0, -.1, 0], [0, H, 0], .175, .105, conc, 0, 9); m.tube([0, 0, 0], [0, .42, 0], .19, .186, '#6e6a61', 0, 9); for (const [y, an, c, w, h] of [[1.55, .3, '#e9e6da', .2, .28], [1.85, 1.6, '#d6dfe8', .17, .22], [1.35, 2.7, '#ece3c8', .19, .26], [1.75, 3.9, '#d9b3b0', .16, .2], [1.5, 5.1, '#e6e6e2', .2, .3], [2.15, .9, '#b9cbe0', .16, .2]]) m.box(Math.sin(an) * .163, y, Math.cos(an) * .163, w, h, .012, c, 0, 0, an); // giay dan quang cao tren than cot
    for (const y of [4.85, 5.45]) m.tube([0, y, 0], [0, y + .07, 0], .155, .155, '#6f7274', 0, 9); m.box(0, 5.2, .16, .1, .1, .22, '#5e6164', 0); };
  { const P = new MB(); base(P, 8.5); P.box(0, 7.6, 0, .09, .1, .5, '#77756d', 0); P.tube([0, 7.62, .2], [0, 7.75, .2], .04, .03, '#7a3b2a', 0, 5); out.push(new Scat(scene, [[P.geo(), pm, true, 220]], poles.filter(p => !p.mv && p.H > 8), 330, 'cot2')); }
  { const P = new MB(); base(P, 7.4); P.box(0, 6.9, 0, .08, .09, .5, '#77756d', 0); P.tube([0, 6.6, 0], [0, 7.1, 1.3], .028, .024, '#7f8487', 0, 6); P.box(0, 7.12, 1.5, .18, .08, .5, '#8b9195', 0); P.box(0, 7.07, 1.52, .14, .03, .4, '#fff6e0', 4); out.push(new Scat(scene, [[P.geo(), pm, true, 260]], poles.filter(p => p.H < 8), 210, 'cot1')); }
  { const P = new MB(); base(P, 10.2); for (const [y, l] of [[9.85, 2.05], [9.35, 1.2]]) P.box(0, y, 0, .1, .1, l, '#7d7a72', 0); for (const z of [-.7, .7]) P.tube([0, 9.35, z * .15], [0, 9.8, z], .02, .02, '#7d7a72', 0, 5); for (const z of [-.85, 0, .85]) { P.tube([0, 9.9, z], [0, 10.1, z], .055, .035, '#7a3b2a', 0, 6); } P.box(0, 7.5, .14, .08, .5, .1, '#5e6164', 0); for (const y of [7.35, 7.5, 7.65]) P.tube([0, y, .16], [0, y, .26], .035, .035, '#c9c2b2', 0, 6); out.push(new Scat(scene, [[P.geo(), pm, true, 220]], poles.filter(p => p.mv), 380, 'cotmv')); }
  { const P = new MB(); P.box(0, 6.35, -.36, .9, .09, .62, '#6b6e70', 0); P.tube([0, 6.4, -.5], [0, 7.35, -.5], .36, .36, '#8f9799', 0, 14); P.tube([0, 7.35, -.5], [0, 7.42, -.5], .38, .3, '#7d8587', 0, 14); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; P.box(Math.sin(a) * .39, 6.85, -.5 + Math.cos(a) * .39, .05, .7, .07, '#7d8587', 0, 0, a); } for (const x of [-.18, 0, .18]) P.tube([x, 7.4, -.5], [x, 7.72, -.5], .035, .025, '#7a3b2a', 0, 5); P.box(0, 3.4, .24, .55, .8, .28, '#b8bcbc', 0); P.tube([.12, 3.8, .2], [.12, 6.35, .12], .035, .035, '#1b1b1d', 0, 5); out.push(new Scat(scene, [[P.geo(), pm, true, 40]], poles.filter(p => p.tr), 300, 'bienap')); } // may bien ap tren cot
  const junk = k => { const P = new MB(), r = q => hash(k * 13 + q, 5); for (let i = 0; i < 6; i++) P.add(new THREE.TorusGeometry(.19 + i * .028, .015, 4, 14), new THREE.Matrix4().makeRotationY((k - 1) * .7 + (r(i) - .5) * .5).setPosition(.06 * (i % 2), 4.35 - i * .05 - k * .2, .17 + i * .012), '#101113', 0); for (let i = 0; i < 3; i++) P.tube([-.22 + i * .2, 5.02 + r(i + 9) * .5, .17], [.16 + i * .2, 5.0 + r(i + 9) * .5, .17], .075, .075, '#141517', 0, 8); P.box(.1 - k * .12, 3.75, .2, .3, .42, .16, '#c9cccb', 0); P.box(-.13, 3.05 - k * .2, .2, .26, .34, .16, k ? '#9da2a3' : '#d8d6cc', 0); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .5; P.tube([Math.sin(a) * .15, .2 + i * .35, Math.cos(a) * .165], [Math.sin(a) * .13, 5.1, Math.cos(a) * .14], .017 + r(i + 20) * .012, .016, '#131416', 0, 5); } P.tube([.1, 0, .16], [.1, 1.25, .16], .045, .045, k ? '#d9782a' : '#8d9294', 0, 7); return P.geo(); };
  for (const k of [0, 1]) out.push(new Scat(scene, [[junk(k), pm, false, 200]], poles.filter(p => p.junk && (R(p.z, p.x) > .5) === !!k), 120, 'cuon' + k));
  { const P = new MB(), l = poles.filter(p => p.cab).map(p => ({ x: p.x - p.sd * p.ux * .8, z: p.z - p.sd * p.uz * .8, y: .15, a: p.a, s: 1 })); P.box(0, .09, 0, .78, .2, .5, '#9b978d', 0); P.box(0, .78, 0, .6, 1.2, .36, '#a9aeae', 0); P.box(0, 1.4, 0, .66, .06, .42, '#8b9091', 0); P.box(0, .78, .183, .53, 1.08, .012, '#b5baba', 0); P.box(.2, .8, .195, .03, .14, .015, '#3a3d3f', 0); P.box(-.1, 1.12, .192, .2, .16, .008, '#e8e4d2', 0); P.box(.08, .5, .192, .24, .2, .008, '#d6dde2', 0); out.push(new Scat(scene, [[P.geo(), pm, true, 90]], l, 160, 'tu')); } // tu vien thong xam duoi chan cot
  // ---- luoi day: phan to ve xa, soi le chi ve gan ----
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true }), cells = []; buildWires.mat = mat; for (const [M, rad] of [[far, 520], [near, low ? 90 : 170]]) for (const [k, n] of M) { const o = n.mesh(mat); if (!o) continue; const [i, j] = k.split(',').map(Number); o.visible = false; scene.add(o); cells.push([o, (i + .5) * CELL, (j + .5) * CELL, rad + CELL * .7]); }
  out.push({ parts: [], update(cx, cz, fx, fz, kr = 1) { for (const [o, x, z, r] of cells) o.visible = (x - cx) ** 2 + (z - cz) ** 2 < (r * kr) ** 2; } });
  return { scat: out, poles, near: nearP, counts: { cot: poles.length, doan: cells.length } };
}

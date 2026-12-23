// Hinh thay the cho khu Landmark 81 khi thieu data/l81.json hoac mot mang bi loi: nha kieu 7, 10 va mat cau gian van con vat can,
// nen phai co hinh don gian dung cho do, khong de nguoi choi dam vao tuong vo hinh hay dung lo lung tren cau khong thay.
import * as THREE from 'three';
import { W, hash } from './data.js';
import { GB, fillPoly, obox } from './ground.js';
import { gian, isGian } from './footbridge.js';
import { FI } from './textures.js';
import { TRONG } from './props.js';
const hyp = Math.hypot;
// hong: ten cac mang khong dung duoc trong ['thap', 'san', 'vin']; TAM: truc thap
export function thayThe(k, hong, TAM) {
  const g = new GB({ fa: 4, col: 3 }), d = new GB({ color: 3 }), THEP = { color: [.36, .37, .38] };
  const khoi = (P, y0, y1, lay, bay, fh, col, sd) => { let A = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) A += P[j][0] * P[i][1] - P[i][0] * P[j][1]; const p = A < 0 ? P.slice().reverse() : P, v1 = Math.max(1, Math.round((y1 - y0) / fh));
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < .05) return; const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, u = Math.max(1, Math.round(l / bay)), V = (q, y, s, t) => g.v(q[0], y, q[1], nx, 0, nz, { fa: [s, t, lay, sd], col }); g.quad(V(a, y0, u, 0), V(a, y1, u, v1), V(b, y1, 0, v1), V(b, y0, 0, 0)); });
    const t = new GB({}), s = g.p.length / 3; fillPoly(t, [p], y1, {}); for (let i = 0; i < t.p.length; i += 3) g.v(t.p[i], y1, t.p[i + 2], 0, 1, 0, { fa: [t.p[i] / 5, t.p[i + 2] / 5, FI.roofC, sd], col: [.62, .61, .58] }); for (const i of t.i) g.i.push(i + s); };
  for (const b of W.bld) { if (TRONG.test(b.name)) continue;
    if (b.type === 7 && hong.includes('thap')) { khoi(b.p, -.03, 26, FI.glassA, 8, 5, [.6, .74, .9], .3); const o = 8.6, C = Math.cos(.9), S = Math.sin(.9), Q = (x, z) => [TAM[0] + x * C - z * S, TAM[1] + x * S + z * C]; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const a = Math.abs(i - 2.5), c = Math.abs(j - 2.5), m = Math.max(a, c), h = m < 1 ? 400 + hash(i, j) * 28 : m < 2 ? 268 + (3 - a - c) * 34 + hash(i + 3, j) * 30 : 96 + (5 - a - c) * 36 + hash(i, j + 9) * 30, x = (i - 3) * o, z = (j - 3) * o; khoi([Q(x + .2, z + .2), Q(x + o - .2, z + .2), Q(x + o - .2, z + o - .2), Q(x + .2, z + o - .2)], 26, h, FI.glassA, 4.3, 3.9, [.44, .66, .92], .37); } obox(d, TAM[0], 437, TAM[1], C, S, 4, 48, 4, { color: [.78, .8, .82] }); }
    if (b.type === 10 && hong.includes('vin')) { const cao = b.h > 60, bt = b.name === 'Biệt thự'; khoi(b.p, -.03, b.h, cao ? FI.vin : bt ? FI.t1 : FI.blank, cao ? 6.5 : 4, cao ? 3.35 : 3.5, cao ? [.86, .85, .82] : bt ? [.90, .87, .80] : [.66, .64, .58], hash(b.i, 3)); } }
  if (hong.includes('san')) for (const f of W.fb) { if (f.k !== 1 || !isGian(f)) continue; for (const r of gian(f).di) { const phang = r.cao(r.s0) === r.cao(r.s1), n = phang ? 1 : Math.ceil((r.s1 - r.s0) / .42), l = (r.s1 - r.s0) / n; for (let i = 0; i < n; i++) { const s = r.s0 + (i + .5) * l, y = r.cao(s), P = o => [r.ax + r.ux * s - r.uz * o, r.az + r.uz * s + r.ux * o], q = P(0); if (y < .05) continue; obox(d, q[0], y - .13, q[1], r.ux, r.uz, l + .02, .24, r.w * 2, THEP); if (phang) for (const e of [-1, 1]) { const v = P(e * r.w); obox(d, v[0], y + .55, v[1], r.ux, r.uz, l, 1.1, .06, THEP); } } } }
  for (const [b, m] of [[g, k.blds.fmat], [d, k.dmat]]) { if (!b.i.length) continue; const o = new THREE.Mesh(b.geo(), m); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; k.scene.add(o); }
}

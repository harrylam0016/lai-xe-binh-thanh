// Di bo len hai cau bo hanh (truoc Pearl Plaza, vao ga Tan Cang): cao do mat cau, bac thang, lan can. Cung cong thuc voi footbridge.js
import { W, clamp } from './data.js';
import { isPearl, isTanCang } from './footbridge.js';
import { walls, wkey } from './player.js';
const hyp = Math.hypot;
export class Cau {
  constructor(P) { this.P = P; this.dungCau(); P.deck = (x, z, y) => this.deck(x, z, y); }
  update() { const P = this.P; if (P.K.foot && !P.air && P.y > 1.2) this.lanCan(); }
  dungCau() { this.cau = []; for (const f of W.fb) { const pe = isPearl(f), tc = !pe && isTanCang(f); if ((!pe && !tc) || (f.k !== 1 && f.k !== 3)) continue; const A = f.p[0], B = f.p[f.p.length - 1], L = hyp(B[0] - A[0], B[1] - A[1]), r = { ax: A[0], az: A[1], ux: (B[0] - A[0]) / L, uz: (B[1] - A[1]) / L, pe };
      if (f.k === 1) { const H = pe ? f.h0 * 1.08 + .02 : 5.9, e = pe ? 1.5 : 1; Object.assign(r, { w: pe ? 1.85 : 2.1, wi: pe ? .95 : 1.75, s0: -e, s1: L + e, cao: () => H, H }); }
      else if (pe) { const H = f.h0 * 1.08, N = Math.round(H / .165), tr = Math.min(.36, (L - 2) / N), run = N * tr, flat = Math.max(0, L - run - 1.8), n1 = Math.round(N / 2), a = n1 * tr; Object.assign(r, { w: 1.35, wi: 1.02, s0: 0, s1: flat + run + 1.8, H, cao: s => s <= flat ? H : (s -= flat) < a ? H - s / tr * (H / N) : s < a + 1.8 ? H - n1 * (H / N) : Math.max(0, H - (s - 1.8) / tr * (H / N)) }); }
      else { const H = 5.9, run = Math.min(L - 2, 15); Object.assign(r, { w: 1.5, wi: 1.15, s0: 0, s1: 2 + run, H, cao: s => s < 2 ? H : Math.max(0, H - (s - 2) / run * H) }); }
      this.cau.push(r); } this.box = null; for (const r of this.cau) for (const s of [r.s0, r.s1]) { const x = r.ax + r.ux * s, z = r.az + r.uz * s, b = r.box || (r.box = [1e9, 1e9, -1e9, -1e9]); b[0] = Math.min(b[0], x - r.w - .2); b[1] = Math.min(b[1], z - r.w - .2); b[2] = Math.max(b[2], x + r.w + .2); b[3] = Math.max(b[3], z + r.w + .2); }
    // tru cau duoc xep cao 6 m nen chan ngang bac thang va mat cau: ha dinh vat can xuong duoi mat buoc
    const seen = new Set(); for (const r of this.cau) for (let s = r.s0; s <= r.s1; s += 1.5) for (const o of [-1.2, 0, 1.2]) for (const g of walls.get(wkey(r.ax + r.ux * s - r.uz * o, r.az + r.uz * s + r.ux * o)) || []) { if (seen.has(g) || !g[6] || g[5] !== 6) continue; const dx = g[0] - r.ax, dz = g[1] - r.az, q = dx * r.ux + dz * r.uz, t = Math.abs(dx * -r.uz + dz * r.ux); if (q < r.s0 - 1 || q > r.s1 + 1 || t > r.w + g[6]) continue; const h = r.cao(clamp(q, r.s0, r.s1)); if (h > 1.4) { g[5] = Math.min(g[5], h - .35); seen.add(g); } } }
  deck(x, z, y) { let b = null; if (x < 170 || x > 725 || z < 315 || z > 425) return b; for (const r of this.cau) { const q = r.box; if (x < q[0] || x > q[2] || z < q[1] || z > q[3]) continue; const dx = x - r.ax, dz = z - r.az, s = dx * r.ux + dz * r.uz; if (s < r.s0 || s > r.s1 || Math.abs(dx * -r.uz + dz * r.ux) > r.w) continue; const h = r.cao(s); if (h <= y + .6 && (b === null || h > b)) b = h; } return b; }
  // lan can: dang o tren cao thi khong buoc ra ngoai mep; diem gan nhat trong hop cac nhanh
  lanCan() { const P = this.P, h = this.deck(P.x, P.z, P.y + .1); if (h === null || Math.abs(h - P.y) > .5) return; let bd = 1e9, bx = 0, bz = 0; for (const r of this.cau) { const dx = P.x - r.ax, dz = P.z - r.az, s = dx * r.ux + dz * r.uz, o = dx * -r.uz + dz * r.ux, a = clamp(s, r.s0 + (r.s0 < 0 ? .3 : 0), r.s1 - (r.s0 < 0 ? .3 : 0)), c = clamp(o, -r.wi, r.wi), d = hyp(s - a, o - c); if (Math.abs(r.cao(a) - P.y) > 1) continue; if (d < 1e-6) return; if (d < bd) { bd = d; bx = r.ax + r.ux * a - r.uz * c; bz = r.az + r.uz * a + r.ux * c; } } if (bd < 1.6) { P.x = bx; P.z = bz; } }
}

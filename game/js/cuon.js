// Anh cuon theo nguoi choi: thay cho anh phu ca ban do (den duong, cap duong). Texture vong (RepeatWrapping), moi o 160 m, di toi dau ve lai o toi do.
import * as THREE from './three.js';
const { floor, max, abs } = Math;
export const OV = 160;
export class Cuon {
  constructor(px, n, ve) { // px diem anh moi canh o, n o moi canh cua so, ve(i, j, a): ghi RGBA cua o vao a
    const N = px * n; this.px = px; this.n = n; this.ve = ve; this.N = N; this.a = new Uint8Array(N * N * 4); this.k = new Array(n * n).fill(''); this.hd = []; this.o = new Uint8Array(px * px * 4);
    const t = this.t = new THREE.DataTexture(this.a, N, N, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; this.ban = 0; this.xa = (n / 2 - 1) * OV; }
  cho(i, j) { const n = this.n; return ((j % n + n) % n) * n + (i % n + n) % n; }
  mot(i, j) { const { px, n, N, a, o } = this, s = this.cho(i, j), si = s % n, sj = (s - si) / n; o.fill(0); this.ve(i, j, o); for (let r = 0; r < px; r++) a.set(o.subarray(r * px * 4, (r + 1) * px * 4), ((sj * px + r) * N + si * px) * 4); this.k[s] = i + ',' + j; if (this.xong) for (let r = 0; r < px; r++) this.t.addUpdateRange(((sj * px + r) * N + si * px) * 4, px * 4); this.t.needsUpdate = true; }
  tim(ci, cj) { const h = this.n >> 1, L = this.hd = []; for (let j = cj - h; j < cj + h; j++) for (let i = ci - h; i < ci + h; i++) if (this.k[this.cho(i, j)] !== i + ',' + j) L.push([max(abs(i - ci), abs(j - cj)), i, j]); L.sort((p, q) => q[0] - p[0]); this.ci = ci; this.cj = cj; }
  toi(x, z, ms = 2.5) { // goi moi khung hinh; lan dau ve het
    const ci = floor(x / OV + .5), cj = floor(z / OV + .5); if (ci !== this.ci || cj !== this.cj || this.ban) { this.ban = 0; this.tim(ci, cj); } if (!this.hd.length) return; const t0 = performance.now(); while (this.hd.length && (!this.xong || this.hd.at(-1)[0] < 3 || performance.now() - t0 < ms)) { const [, i, j] = this.hd.pop(); this.mot(i, j); } if (!this.xong) { this.xong = 1; this.t.clearUpdateRanges(); } }
  xoa(x, z, r) { for (let j = floor((z - r) / OV); j <= floor((z + r) / OV); j++) for (let i = floor((x - r) / OV); i <= floor((x + r) / OV); i++) { const s = this.cho(i, j); if (this.k[s] === i + ',' + j) { this.k[s] = ''; this.ban = 1; } } } // noi dung o da doi, ve lai
}
export const CUON = []; // moi anh cuon trong game, main.js goi toi() moi khung hinh
export const cuon = (x, z, ms) => { for (const c of CUON) c.toi(x, z, ms); };

// Nhiem vu 9 toi 12 dung co che moi (vao nha, di lam, an uong, danh nhau, dua), hoi lam lai khi hong, huong dan sau buoc cho nguoi moi. Nhan vat hu cau.
import { MISSIONS } from './gta.js';
import { rgb } from './models.js';
import { at } from './data.js';
import { nearest } from './game.js';
import { surf } from './props.js';
import { collide } from './player.js';
const hyp = Math.hypot, VAN = 'Ngày đi làm đầu tiên', HEM = [-347, -215], CII = [141, 238, .62], QUAN = [-66, -52], CHO = 40;
const TEN = [['Thằng Lùn', 60, 'tay', '#8f2f38'], ['Thằng Sẹo', 70, 'gay', '#23262b'], ['Thằng Cao', 80, 'tay', '#4f7a55']];
// buoc huong dan: [chu may tinh, chu cam ung]
const HD = [['Dùng ~W A S D~ để đi, rê chuột để nhìn quanh', 'Kéo cần bên trái để đi, vuốt màn hình để nhìn quanh'], ['Giữ ~Shift~ để chạy', 'Chạm ~Chạy~ để chạy'], ['Tới cạnh một chiếc xe rồi nhấn ~F~ để lên xe', 'Tới cạnh một chiếc xe rồi chạm ~Lên xe~'], ['Nhấn ~M~ để mở bản đồ và chọn chỗ muốn tới', 'Chạm bản đồ tròn ở góc để chọn chỗ muốn tới'], ['Tới dấu ~!~ màu vàng rồi nhấn ~E~ để nhận việc', 'Tới dấu ~!~ màu vàng rồi chạm dòng gợi ý để nhận việc'], ['Đói thì ghé quán, đứng trước cửa nhấn ~E~ để vào ăn', 'Đói thì ghé quán, đứng trước cửa rồi chạm dòng gợi ý']];

// bon viec ben quan 2: giao hang, chay xe, ngam canh; them vao cuoi chuoi cu
const Q2 = [
  { t: 'Qua cầu Ba Son', who: 'Chị Hạnh', at: [-118, 62], pay: 12e5, hour: 16.8, say: 'Chị mới có mối bên Thủ Thiêm. Chạy qua sông giao giùm chị, tiện ngắm hoàng hôn luôn.', end: 'Bên đó mát ha. Từ nay chị gọi em chạy hai bên sông.', steps: [{ veh: 'any', d: 'Lên một chiếc xe' }, { go: [-243, 2408], d: 'Chạy qua sông tới chân cầu Ba Son', time: 600 }, { go: [-636, 3631], d: 'Giao hàng ở công viên bờ sông Thủ Thiêm', time: 260 }] },
  { t: 'Bánh nóng Thảo Điền', who: 'Cô Vy', at: [1770, -98], pay: 14e5, hour: 6.5, say: 'Cô nướng xong mẻ bánh rồi mà thằng giao hàng xin nghỉ. Em chạy một vòng giao giùm cô trước khi bánh nguội.', end: 'Khách nhắn bánh còn giòn rụm. Cảm ơn em nghe.', steps: [{ veh: 'two', d: 'Lên một chiếc xe máy' }, { pts: [[2030, -144], [2100, -364], [1820, -388], [1645, -230], [1768, 64]], veh: 'two', d: 'Giao bánh', time: 260 }, { go: [1770, -98], d: 'Về báo cô Vy', time: 120 }] },
  { t: 'Thùng hàng ra bến phà', who: 'Anh Tài', at: [4549, 3231], pay: 2e6, hour: 9, say: 'Xe anh nằm đường rồi. Em kiếm chiếc ô tô chở giùm thùng trái cây ra bến phà Cát Lái, đường đó container nhiều, chạy cẩn thận.', end: 'Kịp chuyến phà rồi. Ghé uống nước đi em.', steps: [{ veh: 'car4', d: 'Lấy một chiếc ô tô' }, { lose: 1, d: 'Cắt đuôi đội tuần tra trước đã' }, { go: [7780, 4800], veh: 'car4', care: 55, d: 'Chở hàng tới bến phà Cát Lái, giữ xe trên 55%', time: 480 }] },
  { t: 'Một vòng quận 2', who: 'Tí Cận', at: [-1072, 2988], pay: 4e6, hour: 17, say: 'Đố bạn chạy hết một vòng quận 2 rồi về lại đây trước khi trời tối hẳn. Cầu, đại lộ, bờ sông, có đủ.', end: 'Giờ thì hai bên sông bạn rành hết rồi đó.', steps: [{ veh: 'any', d: 'Lên xe' }, { pts: [[665, 2883], [2774, 30], [1770, -98], [1516, 1203]], d: 'Qua các mốc quanh quận 2', time: 1200 }, { go: [-1072, 2988], d: 'Về lại bến Bạch Đằng', time: 620 }] }];

export default class Story {
  constructor(ctx) { this.ctx = ctx; this.P = ctx.P; this.gta = ctx.gta; this.indoor = true; this.b = 0; this.hd = null; this.lai = 0; this.m0 = null; this.d0 = ctx.gta.done; this.n = { vao: 0, an: 0, mang: 0, ca: 0 }; this.cuoi = ''; this.loai = ''; this.mk = []; if (MISSIONS.length < 12) { MISSIONS.push(...this.them()); if (ctx.W?.q2) MISSIONS.push(...Q2); } ctx.gta.setStart(); }
  // ---- dem su kien trong nha: nghe bao tu interiors, va doc bo dem ev cua interiors neu co
  onVao(ten, loai) { this.n.vao++; this.cuoi = String(ten ?? ''); this.loai = String(loai ?? ''); } onRa() { this.loai = ''; }
  onMua(loai) { if (loai === 'mon') this.n.an++; else if (loai === 'mang') this.n.mang++; else if (loai === 'ca') this.n.ca++; }
  dem(k) { const e = this.ctx.interiors?.ev, v = e && typeof e === 'object' ? e[k] : 0; return this.n[k] + (typeof v === 'number' ? v : typeof v?.n === 'number' ? v.n : 0); }
  trong(k) { const I = this.ctx.interiors, P = this.P; if (!this.ctx.room()) return false; const d = I?.door, a = `${this.loai} ${d?.loai ?? ''} ${d?.kind ?? ''} ${d?.k ?? ''} ${d?.id ?? ''} ${Array.isArray(d) ? d[0] + ' ' + d[1] : ''}`.toLowerCase(); return a.split(/\s+/).includes(k) || (k === 'cii' && /CII/i.test(P.inn?.name || '')); }
  phong(k) { const R = this.ctx.interiors?.R; return !!this.ctx.room() && [R?.k, R?.kind, R?.id, R?.loai, R?.ten, this.ctx.interiors?.rk].includes(k); }
  them() { const S = this, { ctx } = this, moi = (m, k) => { const c = m['_' + k] ??= S.dem(k); return S.dem(k) > c; }, gan = (p, r) => hyp(p[0] - S.P.x, p[1] - S.P.z) < r;
    return [
      { t: VAN, who: 'Anh Quân', at: [100, 262], pay: 12e5, hour: 8, say: 'Công ty trên CII đang thiếu người. Em lên tầng 18 thử một ca coi hợp không.', end: 'Được đó. Mai cứ lên làm tiếp.', steps: [
        { go: CII, foot: 1, d: 'Vào CII Tower', chk: () => ctx.interiors ? S.trong('cii') : gan(CII, 3) },
        { go: CII, foot: 1, d: 'Đi thang máy lên tầng 18', chk: (g, dt, m) => !ctx.interiors || S.phong('vanphong') || moi(m, 'ca') },
        { go: CII, foot: 1, d: 'Làm xong một ca', chk: (g, dt, m) => !ctx.interiors || moi(m, 'ca') }] },
      { t: 'Phần ăn cho cả nhóm', who: 'Chị Hạnh', at: [-118, 62], pay: 8e5, hour: 7, say: 'Chị kẹt hàng quá, em ăn giùm bữa sáng rồi mua thêm phần mang về cho chị.', end: 'Còn nóng nè, cảm ơn em.', steps: [
        { go: QUAN, foot: 1, d: 'Tới quán bún bò', chk: (g, dt, m) => { S.lotDa(m); return ctx.interiors ? S.trong('quan') : gan(QUAN, 3); } },
        { go: QUAN, foot: 1, d: 'Ngồi ăn một bữa', chk: (g, dt, m) => !ctx.interiors || moi(m, 'an') },
        { go: QUAN, foot: 1, d: 'Mua một phần mang về', chk: (g, dt, m) => { const q = ctx.life?.s; if (q && q.no > 88) q.no = 88; return !ctx.interiors || moi(m, 'mang'); } },
        { go: [-118, 62], foot: 1, time: 300, d: 'Đem về cho chị Hạnh' }] },
      { t: 'Lấy lại chiếc ví', who: 'Tí Cận', at: [-203, -229], pay: 25e5, say: 'Ba thằng ở cuối hẻm giựt ví của em. Lấy lại giùm, đừng làm lớn chuyện.', end: 'Trời, bạn đánh ghê vậy!', steps: [
        { go: HEM, d: 'Tới cuối hẻm', chk: (g, dt, m) => { S.duaGay(m); const p = m.pts[0], d = hyp(p.x - S.P.x, p.z - S.P.z); if (d < 75) S.doiThu(m, dt); return d < 13 && Math.abs(S.P.v) < 7; } },
        { d: 'Hạ ba tên giựt ví', chk: (g, dt, m) => S.doiThu(m, dt, 1) },
        { d: 'Nhặt lại chiếc ví', chk: (g, dt, m) => S.vi(m) },
        { lose: 1, d: 'Cắt đuôi đội tuần tra' }, { go: [-203, -229], d: 'Đem ví về cho Tí Cận' }] },
      { t: 'Trận cuối ở Điện Biên Phủ', who: 'Khánh Lì', at: [-430, 100], pay: 5e6, hour: 22.5, say: 'Lần này đua thật. Về nhất thì khu này của bạn.', end: 'Phục. Không ai chạy lại bạn.', steps: [
        { veh: 'car4', d: 'Lấy một chiếc ô tô' }, { lose: 1, d: 'Cắt đuôi đội tuần tra trước đã' }, { go: [-430, 100], veh: 'car4', d: 'Đưa xe tới vạch xuất phát' },
        { d: 'Về nhất', chk: (g, dt, m) => S.dua(g, dt, m) }] }]; }
  // quan cho nhiem vu 10: quan bun bo gan nhat trong bang hieu that, khong co thi quan an gan nhat
  timQuan() { const L = this.ctx.interiors?.doors; if (!Array.isArray(L) || !L.length) return; this.qn = 1; const c = MISSIONS.find(m => m.t === 'Phần ăn cho cả nhóm'), xa = d => hyp(d.x - c.at[0], d.z - c.at[1]), Q = L.filter(d => d.kind === 'quan' && Number.isFinite(d.x) && xa(d) > 60 && xa(d) < 420).sort((a, b) => xa(a) - xa(b)), q = Q.find(d => /bún bò/i.test(d.ten)) || Q[0]; if (!q) return; for (let i = 0; i < 3; i++) c.steps[i].go = [q.x + (q.nx || 0) * .6, q.z + (q.nz || 0) * .6]; c.steps[0].d = `Tới quán ${q.ten}`; }
  // chi Hanh ung truoc tien an, bung khong qua no thi moi an duoc
  lotDa(m) { if (m.lot) return; m.lot = 1; const { life, G } = this.ctx; if (life?.s && life.s.no > 70) life.s.no = 70; if (G.money < 2e5) { if (life?.earn) life.earn(2e5, 'Chị Hạnh'); else G.money += 2e5; this.ctx.ui.toast('Chị Hạnh đưa trước 200.000 đ', 'good'); } }
  duaGay(m) { if (m.gay) return; m.gay = 1; const C = this.ctx.combat; if (C?.has && !C.has('gay') && C.give) { C.give('gay'); this.ctx.ui.toast('Tí Cận đưa bạn cây gậy phòng thân', 'good'); } }
  // ---- nhiem vu 11: ba doi thu, mat vi di xa thi sinh lai, nga het thi rot vi
  doiThu(m, dt, danh) { const N = this.ctx.npc, T = this.ctx.traffic, g = this.gta; if (!N?.foe) return true; m.f ||= TEN.map(() => ({ o: null, ha: 0, t: 0 })); let con = 0; m.f.forEach((q, i) => { if (q.ha) return; con++; if (q.o && (q.o.ai === 'ko' || q.o.hp <= 0)) { this.ha(q); con--; return; } if (q.o && T.peds.includes(q.o) && !q.o.dead) return; if ((q.t -= dt || .016) > 0) return; q.t = 1; const [ten, hp, arm, c] = TEN[i], p = this.dungHem(i); q.o = N.foe(p.x, p.z, { hp, arm, c: rgb(c), ten, idle: 1, nv: 1 }) || null; if (q.o && q.o.y === undefined) q.o.y = p.y; }); if (danh && !m.keu) { m.keu = 1; const o = m.f.find(q => q.o)?.o; if (o) N.bark?.(o, 'danh'); g.say(TEN[1][0], 'Ví nào? Muốn lấy thì nhào vô.', 3.5); m.nhao = 2.2; } if (m.nhao > 0 && (m.nhao -= dt) <= 0) for (const q of m.f) if (q.o && !q.ha) q.o.idle = 0; return !con; }
  // cho dung giua long hem, khong lot vao san nha co cong
  dungHem(i) { const n = nearest(HEM[0], HEM[1], 0, e => e.cls >= 1 && !e.elev, 60); if (n) for (let k = 0; k < 8; k++) { const t = at(n.e, Math.max(.5, Math.min(n.e.len - .5, n.s + [-1.6, 1.5, .1][i] + k * .9))), o = [-.9, .8, 1.2][i] * Math.min(1, n.e.w / 4), x = t[0] - t[3] * o, z = t[1] + t[2] * o; if (surf(x, z) !== 6 && surf(x, z) !== 5 && !collide(x, z, .1, .35, true)) return { x, z, y: t[4] || 0 }; } return this.gta.snap(HEM, true); }
  ha(q) { q.ha = 1; const o = q.o; this.roi = { x: o.x, z: o.z, y: Math.max(0, Math.min(1, o.y || 0)) }; }
  onKo(o) { const q = this.gta.m?.f?.find(q => q.o === o); if (q && !q.ha) this.ha(q); }
  vi(m) { if (m.nhat) return true; const C = this.ctx.combat; if (!C?.drop) return true; if (!m.vi || (C.roi && !C.roi.includes(m.vi))) { if (m.vi && !m.vi2) { m.vi2 = 1; return false; } m.vi2 = 0; const p = this.roi || { x: HEM[0], z: HEM[1], y: 0 }, ok = surf(p.x, p.z) !== 6 && surf(p.x, p.z) !== 5 && !collide(p.x, p.z, .1, .3, true), q = ok ? p : this.gta.snap([p.x, p.z], true); m.vi = C.drop({ x: q.x, z: q.z, y: q.y, vi: 1, n: 1, giu: 1 }); if (!m.vi) return false; } return false; }
  onNhat(q) { const m = this.gta.m; if (m?.vi && q && (q === m.vi || q.vi)) { m.nhat = 1; this.ctx.ui.toast('Đã lấy lại chiếc ví', 'good'); } }
  don(m) { const C = this.ctx.combat, T = this.ctx.traffic; if (m.vi && !m.nhat) { m.vi.giu = 0; m.vi.het = Math.min(m.vi.het || 0, .05); } for (const q of m.f || []) if (q.o && !q.ha && T.peds.includes(q.o)) { const o = q.o; if (this.ctx.npc?.tha) this.ctx.npc.tha(o); else Object.assign(o, { foe: null, ai: null, row: undefined, tilt: 0, free: 1, cross: 0, down: 0, t: 8, sp: 3.4 }); } }
  // ---- nhiem vu 12: goi cuoc dua cua jobs, phai ve nhat
  dua(g, dt, m) { const J = this.ctx.jobs; if (!J?.start) return true; if (!m.dua) { if ((m.td = (m.td || 0) - dt) > 0 || this.ctx.hud?.cat || !g.isVeh('car4')) return false; m.td = 1.5; if (J.start('dua1', { nv: 1 }) !== false) { m.dua = 1; m.td = 2; } return false; } if ((m.td -= dt) > 0) return false; const r = J.last; if (r && r.id === 'dua1') { if (r.hang === 1) return true; g.fail('Không về nhất'); } else if (!J.j && !this.ctx.hud?.cat) g.fail('Cuộc đua bị hủy'); return false; }

  // ---- lam lai nhiem vu vua hong
  theoDoi() { const g = this.gta, m = g.m; if (m && m !== this.m0) { this.lai = 0; this.m0 = m; this.d0 = g.done; } else if (!m && this.m0) { const c = this.m0; this.m0 = null; this.don(c); const bo = [...(this.ctx.$('toasts')?.children || [])].some(e => (e.textContent || '').startsWith('Đã bỏ nhiệm vụ')); if (g.done === this.d0 && g.lock <= 0 && !g.how && !bo && g.start) this.lai = 20; } this.d0 = m ? this.d0 : g.done; }
  lamLai() { const { ctx, gta, P } = this; if (this.lai <= 0 || gta.m || gta.lock > 0 || !gta.start || ctx.hud?.cat) return; if (gta.st > 0) { ctx.ui.toast('Cắt đuôi đội tuần tra trước đã', 'bad'); return; } if (ctx.jobs?.j || ctx.G.m) { ctx.ui.toast('Xong cuốc đang chạy đã', 'bad'); return; } this.lai = 0; const f = () => { if (gta.lock > 0 || gta.m || !gta.start) return; const s = gta.start; P.inn = null; if (P.K.foot) { P.x = s.x + .8; P.z = s.z; P.y = s.y; P.v = 0; P.air = 0; P.kd = 0; P.cam.sy = P.yaw; P.cam.py = P.cam.k = undefined; } else ctx.place(s.x, s.z); gta.hp = Math.max(gta.hp, 60); if (gta.vh < 60 && !P.K.foot) gta.vh = 60; ctx.traffic.first = undefined; gta.begin(); }; const c = ctx.hud?.cut; if (!c || c.call(ctx.hud, f) === false) f(); }
  prompts() { return this.lai > 0 && !this.gta.m && !this.ctx.jobs?.j && !this.ctx.G.m ? [{ d: 5, key: 'E', text: 'Làm lại nhiệm vụ ngay', run: () => this.lamLai() }] : []; }

  // ---- huong dan van moi: menu goi batDau()
  batDau() { this.tiep = 0; if (this.ctx.opt?.goiy === false) { this.b = HD.length; return; } this.b = 0; this.buoc(); }
  buoc() { const { P, gta, ctx } = this; if (this.b >= HD.length) { this.hd = null; ctx.hud?.help?.('Vậy là đủ rồi. Khu phố này giờ là của bạn', { m: 'Vậy là đủ rồi. Khu phố này giờ là của bạn', t: 5 }); return; } this.hd = { t: 0, d: 0, x: (P.inn?.ex || P).x, z: (P.inn?.ex || P).z, an: this.dem('an') + this.dem('mang'), done: gta.done, nghi: this.b ? 1.2 : .4, hien: 0, map: 0 }; if (this.b === 3) { this.mo?.disconnect(); this.mo = new MutationObserver(() => { if (document.body.dataset.s === 'pause' && this.hd) this.hd.map = 1; }); this.mo.observe(document.body, { attributes: true, attributeFilter: ['data-s'] }); } }
  huongDan(dt) { const h = this.hd, { P, gta, ctx } = this; if (!h) return; if (ctx.hud?.cat || ctx.hud?.modal?.() || gta.lock > 0) return; if (!P.K.foot && this.b < 3) { ctx.hud?.help?.(''); this.b = 3; this.buoc(); return; } if (h.nghi > 0) { h.nghi -= dt; return; } if (!h.hien) { h.hien = 1; const [t, m] = HD[this.b]; ctx.hud?.help?.(t, { m, t: CHO }); } h.t += dt; const q = P.inn?.ex || P, s = hyp(q.x - h.x, q.z - h.z); h.x = q.x; h.z = q.z; if (s < 2 && P.K.foot && !P.inn && (this.b !== 1 || P.v > 3.6)) h.d += s; const xong = [h.d > 15, h.d > 20, !P.K.foot, h.map, !!gta.m || gta.done > h.done, this.dem('an') + this.dem('mang') > h.an][this.b]; if (xong || h.t > CHO) { if (this.b === 3) { this.mo?.disconnect(); this.mo = null; } if (xong && h.t < CHO) ctx.fx?.sfx?.('chon'); ctx.hud?.help?.(''); this.b++; this.buoc(); } }

  update(dt) { const { gta, ctx } = this; if (!this.qn) this.timQuan(); if (this.tiep) { this.tiep = 0; if (ctx.opt?.goiy !== false && !this.hd) this.buoc(); } this.theoDoi(); if (this.lai > 0) this.lai -= dt; if (ctx.room() && gta.m) { if (ctx.G.goal) { ctx.G.goal = null; ctx.G.setRoute(null); } if (gta.lock <= 0) gta.mission(gta.m.q.last ? dt : 0); } this.huongDan(dt); }
  marks() { const a = this.mk, m = this.gta.m; a.length = 0; if (m?.f) { for (const q of m.f) if (q.o && !q.ha) a.push([q.o.x, q.o.z, '#e8493f', '', 1]); if (m.vi && !m.nhat) a.push([m.vi.x, m.vi.z, '#e9a400', '', 1]); } return a; }
  // cac buoc cua nhiem vu dang lam, cho menu
  journal() { const m = this.gta.m; if (!m) return []; const a = []; m.M.steps.forEach((q, i) => { if (q.d) a.push({ t: q.d, xong: i < m.s, dang: i === m.s }); }); return a; }
  onEnd() { this.lai = 0; } onWin() { this.lai = 0; }
  save() { return { b: this.b }; }
  load(o) { const b = +o?.b; this.b = Number.isFinite(b) ? Math.max(0, Math.min(HD.length, Math.floor(b))) : 0; this.hd = null; this.mo?.disconnect(); this.mo = null; this.lai = 0; this.m0 = this.gta.m; this.tiep = this.b > 0 && this.b < HD.length ? 1 : 0; }
}

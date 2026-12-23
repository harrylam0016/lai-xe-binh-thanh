// Khung noi cac mang choi: nap module, goi theo thu tu, gom goi y va dau ban do, noi cac diem chen vao P, gta. main.js chi goi cac ham o day.
import { MISSIONS } from './gta.js';
import * as ARM from './arms.js';
const TEN = ['fx', 'hud', 'life', 'garage', 'khach', 'combat', 'npc', 'xe', 'interiors', 'dilai', 'jobs', 'story', 'radio', 'phone', 'bigmap', 'save', 'menu'];
const nap = Promise.all(TEN.map(t => import(`./${t}.js`).catch(e => { console.error('Không nạp được ' + t, e); return null; })));
export async function lap(ctx) {
  const L = await nap, { P, G, gta, snd, sky } = ctx, mods = ctx.mods = []; gta.thoat.A = ARM; let ht = 0;
  const goi = (m, f, ...a) => { try { return m[f](...a); } catch (e) { const k = '_l' + f; if (!m[k]) { m[k] = 1; console.error(m.id + '.' + f, e?.stack || e); } if (m.busy) { m.busy = false; P.dang = null; ctx.grab = null; try { m.abort?.(); } catch { } } } }, moi = (f, ...a) => { for (const m of mods) if (m[f]) goi(m, f, ...a); };
  const goiY = dt => { if ((ht -= dt) > 0) return; ht = .1; if (ctx.grab || gta.gi || ctx.hud?.modal() || ctx.hud?.cat) { ctx.hints.E = ctx.hints.F = null; return; } const own = mods.find(m => m.busy), E = [], F = [], gan = q => q.sort((a, b) => a.d - b.d)[0] || null;
    if (!own && !P.inn && gta.lock <= 0) { if (gta.nearM) E.push({ d: 0, key: 'E', text: 'Nhận việc: ' + MISSIONS[gta.done].t, run: () => gta.begin() }); if (P.K.foot && !P.swim) { const v = gta.veh(); if (v) F.push({ d: 0, key: 'F', text: v.pk ? v.own ? 'Lên xe của bạn' : 'Lên xe' : 'Lấy xe này', run: () => gta.toggle() }); } }
    if (gta.lock <= 0) for (const m of mods) { if (!m.prompts || (own && m !== own) || (P.inn && m.id !== P.inn.own)) continue; for (const p of goi(m, 'prompts') || []) (p.key === 'F' ? F : E).push(p); } ctx.hints.E = gan(E); ctx.hints.F = gan(F); };
  Object.assign(ctx, { bao: (f, ...a) => moi(f, ...a), slow: 1, hold: 0, grab: null, hints: { E: null, F: null },
    room: () => !!P.inn && !P.inn.out, busy: () => ctx.hold > 0 || !!ctx.hud?.cat || mods.some(m => m.busy),
    key(e, xuong) { if (ctx.grab) { if (xuong) ctx.grab(e); return true; } return !!ctx.hud?.key(e, xuong); },
    input(go) { ctx.hud?.input(go); }, eye: () => ctx.menu?.view() || null, cine: (dt, cam, cv) => !!ctx.menu?.cine(dt, cam, cv), still: () => !!ctx.menu?.still(),
    use() { if (gta.lock <= 0 && !ctx.hud?.cat) ctx.hints.E?.run(); },
    xeKey() { if (gta.lock > 0 || P.kd > 0 || P.inn || P.swim || ctx.busy()) return; if (!P.K.foot) { ctx.xe ? ctx.xe.out() : gta.toggle(); return; } ctx.hints.F ? ctx.hints.F.run() : gta.toggle(); },
    viec() { if (gta.lock > 0 || P.inn) return; if (gta.m) { const t = performance.now(); if (t - (gta.qt || 0) < 2500) gta.fail('Đã bỏ nhiệm vụ'); else { gta.qt = t; ctx.ui.toast('Nhấn G lần nữa để bỏ nhiệm vụ', 'info'); } } else if (ctx.jobs) ctx.jobs.work(); else G.m ? G.cancel() : G.offer(P); },
    coi() { if (P.K.foot) return; if ((P.K.cop || P.kind === 'amb') && ctx.xe) ctx.xe.siren(); else ctx.horn(); },
    marks() { const a = gta.marks(); for (const m of mods) if (m.marks) a.push(...(goi(m, 'marks') || [])); return a; },
    update(dt) { if (ctx.hold > 0) ctx.hold -= dt; for (const m of mods) if (m !== ctx.hud && m.update) goi(m, 'update', dt); goiY(dt); }, render(cv, nt) { moi('render', cv, nt); }, end(dt, cv) { if (ctx.hud) goi(ctx.hud, 'update', dt, cv); },
    inside(dt) { if (!ctx.room()) return false; goi(ctx.inn, 'frame', dt, ctx.inp); if (ctx.state === 'play' && dt > 0) { if (ctx.hold > 0) ctx.hold -= dt; gta.t += dt; gta.fx = Math.max(0, (gta.fx || 0) - dt); gta.hr = Math.max(0, (gta.hr || 0) - dt); if (gta.lock > 0) ctx.inn.abort?.(); for (const m of mods) if (m.indoor && m.update) goi(m, 'update', dt); goiY(dt); } snd.update(P, ctx.inn.tr, sky.rain * .15, 0); snd.siren(1e9); if (ctx.hud) goi(ctx.hud, 'update', dt, null); return true; },
    ready() { if (ctx.save) goi(ctx.save, 'ready'); else moi('load', {}); if (ctx.menu) goi(ctx.menu, 'ready'); else { ctx.state = 'menu'; const g = ctx.$('go'); if (g) { g.onclick = () => { if (ctx.state === 'menu') sky.hour = ctx.opt.hour; ctx.resume(); }; g.focus({ preventScroll: true }); } } } });
  TEN.forEach((t, i) => { const C = L[i]?.default; if (!C) return; try { const m = new C(ctx); m.id = t; ctx[t] = m; if (t === 'interiors') ctx.inn = m; if (t === 'combat') ctx.wpn = m; mods.push(m); } catch (e) { console.error('Không tạo được ' + t, e); } });
  // ---- mot noi duy nhat boc cac ham cu; module chi khai bao onBump, onHit, onHurt, onEnd, onRevive, onWin, take
  const b0 = P.onBump, h0 = P.onHit, hu = gta.hurt.bind(gta), en = gta.end.bind(gta), rv = gta.revive.bind(gta), wi = gta.win.bind(gta), cr = gta.crime.bind(gta);
  P.onBump = i => { b0?.(i * (ctx.life?.k?.bump ?? 1)); moi('onBump', i); }; P.onHit = (v, rel) => { for (const m of mods) if (m.onHit && goi(m, 'onHit', v, rel)) return; h0?.(v, rel); }; P.onFall = v => gta.hurt((v - 8) * 9, 'nga');
  gta.hurt = (d, k = 'xe') => { if (gta.lock > 0 || gta.gi || !(d > 0)) return; if (ctx.combat) d = goi(ctx.combat, 'absorb', d, k) ?? d; if (d > 0) hu(d); else gta.fx = .3; moi('onHurt', d, k); };
  gta.crime = (id, n, t) => { if (ctx.npc) goi(ctx.npc, 'law', id, n, t, cr); else cr(id, n, t); };
  gta.end = k => { if (gta.lock > 0) return; P.dang = P.face = null; P.slow = 1; ctx.grab = null; en(k); moi('onEnd', k); };
  gta.revive = () => { P.inn = null; P.swim = 0; rv(); moi('onRevive', gta.how); }; gta.win = () => { const n = gta.done; wi(); moi('onWin', n); };
  P.take = (dt, inp) => { for (const m of mods) if (m.take && goi(m, 'take', dt, inp)) return true; return false; };
  P.hero.over = (R, S, dt, s) => { const a = P.dang; if (a?.fn) { try { a.fn(R, S, dt, s); } catch (e) { P.dang = null; console.error('P.dang', e?.stack || e); } } else if (ctx.combat) goi(ctx.combat, 'over', R, S, dt, s); };
  return ctx;
}

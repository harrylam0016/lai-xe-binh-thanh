// Hat (khoi, lua, bui, tia lua), vet dan, chu noi tren dau, va moi am thanh mot lan. Tu tong hop het, khong tai gi.
import * as THREE from 'three';
import { clamp, lerp } from './data.js';
const R = Math.random, SO = 17, BUI = [.45, .43, .4]; // SO: so o nho moi hat, thu tu: x y z vx vy vz tuoi doi co0 co1 r g b alpha cong trong hatgiong

// ---- tieng: moi kieu la mot ham (n, o, k): n nhieu qua bo loc, o dao dong, k tieng cach kim loai. Tra ve gi cung duoc.
// n(loai loc, tan so dau, cuoi, dai, to, tre, vao, Q) o(dang song, tan so dau, cuoi, dai, to, tre, vao) k(tre, to, cao do)
const TIENG = {
  ngan(n, o) { n('highpass', 3800, 3800, .018, .5); n('lowpass', 2600, 300, .16, 1.5); o('sine', 160, 50, .16, .75); },
  lien(n, o) { n('highpass', 4200, 4200, .012, .35); n('lowpass', 2900, 420, .09, 1.15); o('sine', 175, 62, .09, .5); },
  san(n, o, k) { n('highpass', 3000, 3000, .02, .5); n('lowpass', 3000, 180, .3, 1.8); o('sine', 125, 38, .3, .9); k(.35, .3, 1); k(.49, .36, .8); },
  dam(n, o) { n('lowpass', 260, 200, .08, 1.7); o('sine', 118, 52, .1, .5); n('bandpass', 1500, 900, .03, .3); },
  xit(n) { n('highpass', 2600, 1500, 1.6, .5); n('bandpass', 900, 500, 1.1, .5); },
  vut(n) { n('bandpass', 900, 300, .15, 1.9, 0, .045, 1.1); },
  ton(n, o) { o('square', 410, 402, .12, .14); o('square', 630, 622, .1, .11); o('square', 980, 968, .12, .08); n('bandpass', 1700, 900, .05, .7); },
  vo(n, o) { n('highpass', 3000, 4200, .25, .55); for (let i = 0; i < 6; i++) o('sine', 2900 + R() * 3100, 2800 + R() * 2600, .05 + R() * .1, .07, .02 + R() * .2); },
  no(n, o) { n('highpass', 2000, 900, .06, .8); n('lowpass', 500, 60, 1.4, 3.2, 0, .008); n('lowpass', 1500, 120, .5, 1.1); o('sine', 72, 26, 1, 1); for (let i = 0; i < 5; i++) n('bandpass', 900 + R() * 1600, 700, .04 + R() * .05, .22, .35 + R() * .8, .002, 2); },
  nap(n, o, k) { k(0, .42, 1); k(.18, .5, 1.25); }, can(n, o, k) { k(0, .34, .75); k(.05, .4, .9); }, het(n, o, k) { k(0, .2, 1.5); }, chup(n, o, k) { k(0, .3, 1.6); k(.04, .22, 1.2); },
  cua(n, o) { o('sine', 1320, 1320, .55, .15); o('sine', 2640, 2640, .22, .035); o('sine', 990, 990, .8, .15, .16); o('sine', 1980, 1980, .3, .03, .16); },
  ting(n, o) { o('sine', 1568, 1568, .9, .2); o('sine', 3136, 3136, .35, .035); },
  tien(n, o) { o('triangle', 1760, 1760, .08, .17); o('triangle', 2349, 2349, .24, .17, .07); },
  hup(n) { n('bandpass', 480, 1050, .11, 2, 0, .03, 2.2); n('bandpass', 620, 1300, .13, 2.3, .1, .03, 2.4); }, phim(n) { n('highpass', 2000 + R() * 500, 2000, .02, .3); n('bandpass', 700, 600, .014, .25); },
  keo(n) { n('highpass', 4000, 4600, .035, .7); n('highpass', 4400, 3800, .03, .8, .07); }, ta(n, o) { o('sine', 70, 56, .12, .75); n('lowpass', 420, 200, .05, .6); o('square', 412, 405, .1, .03); o('square', 985, 970, .13, .022); },
  nuoc(n, o) { n('bandpass', 520, 380, .5, 1.3, 0, .015, .8); n('highpass', 2200, 1500, .22, .28, .02, .02); for (let i = 0; i < 4; i++) o('sine', 260 + R() * 200, 620 + R() * 320, .07, .1, .1 + R() * .3, .01); },
  chon(n, o) { o('square', 660, 660, .03, .07); }, dai(n) { n('bandpass', 700, 3600, .13, .9, 0, .02, 1.4); n('bandpass', 2600, 900, .12, .8, .12, .02, 1.4); }
};
export const KIEU = Object.keys(TIENG);
// dung duoc voi OfflineAudioContext de thu; tra ve luc tieng cuoi cung tat
export function tieng(c, out, nb, kieu, t = c.currentTime) { let end = t;
  const vo = (d, g, tre, vao) => { const e = c.createGain(), s = t + tre; e.gain.setValueAtTime(0, s); e.gain.linearRampToValueAtTime(g, s + vao); e.gain.exponentialRampToValueAtTime(.0006, s + Math.max(d, vao + .008)); e.connect(out); end = Math.max(end, s + d + .02); return e; };
  const n = (type, f0, f1, d, g, tre = 0, vao = .001, q = .7) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), T = t + tre; s.buffer = nb; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + d); s.connect(f).connect(vo(d, g, tre, vao)); s.start(T, R() * Math.max(0, nb.duration - d - .1)); s.stop(T + d + .02); };
  const o = (type, f0, f1, d, g, tre = 0, vao = .003) => { const s = c.createOscillator(), T = t + tre; s.type = type; s.frequency.setValueAtTime(f0, T); if (f1 !== f0) s.frequency.exponentialRampToValueAtTime(f1, T + d); s.connect(vo(d, g, tre, vao)); s.start(T); s.stop(T + d + .02); };
  const k = (tre, g, h) => { n('bandpass', 2300 * h, 1500 * h, .03, g * 3, tre, .001, 1.6); o('square', 1250 * h, 640 * h, .018, g * .3, tre, .001); };
  TIENG[kieu]?.(n, o, k); return end; }

// ---- to mau hat: g.x = 1 la phat sang (cong), 0 la khoi (che). Muc low khong co hau ky nen bot sang cho lua khoi trang. Mep lon xon de khoi khong tron nhu vien bi; do sau keo ve phia may nua co hat de mat dat khong cat ngang
const VS = 'attribute vec4 c;attribute vec3 k;uniform float px,mx;varying vec4 q;varying vec2 g;void main(){vec4 v=viewMatrix*vec4(position,1.),u=projectionMatrix*vec4(v.xy,min(v.z+k.x*.5,-.35),1.);gl_Position=projectionMatrix*v;gl_Position.z=u.z/u.w*gl_Position.w;gl_PointSize=min(px*k.x/max(.01,-v.z),mx);q=c;q.a*=smoothstep(.15,.9,-v.z);g=k.yz;}';
const FS = `varying vec4 q;varying vec2 g;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p),s=g.y,w=sin(p.x*4.3+s)*sin(p.y*3.9+s*1.7)+.55*sin(p.x*9.1-s*2.3)*sin(p.y*8.3+s*3.1),h=exp(-d*4.);
float a=q.a*smoothstep(1.,.15,d+w*.3)*smoothstep(1.,.72,d);vec3 c=mix(q.rgb*(.88-.2*p.y-.14*w),q.rgb*(.45+1.9*h)+vec3(0.,.42,.08)*h*q.r,g.x);
#ifdef TONE_MAPPING
a*=1.-.45*g.x;c.g*=1.-.22*g.x;
#endif
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-g.x));}`;
const X = v => v.x ?? v[0], Y = v => v.y ?? v[1], Z = v => v.z ?? v[2];

export default class Fx {
  constructor(ctx) { this.ctx = ctx; this.indoor = true; const n = this.n = ctx.low ? 140 : 320; this.S = new Float32Array(n * SO); this.i = 0; this.live = 0; this.nt = ctx.U?.uNight.value || 0; this.am = 3; this.en = []; this.lan = {}; this.lb = []; this.v = new THREE.Vector3();
    const g = new THREE.BufferGeometry(), A = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.aP = A('position', 3); this.aC = A('c', 4); this.aK = A('k', 3); g.setDrawRange(0, 0);
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { px: { value: 800 }, mx: { value: ctx.low ? 200 : 420 } }, vertexShader: VS, fragmentShader: FS }); this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 5; ctx.scene.add(this.pts);
    this.tn = 0; this.T = new Float32Array(16 * 7); this.tr = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, .02, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.4), toneMapped: false, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 16); this.tr.frustumCulled = false; this.tr.count = 0; ctx.scene.add(this.tr); this.o3 = new THREE.Object3D(); }

  // ---- hat
  e(x, y, z, vx, vy, vz, doi, s0, s1, r, g, b, a, cong = 0, trong = 0) { if (!(x - x === 0 && y - y === 0 && z - z === 0)) return; const S = this.S, n = this.n; let i = this.i; for (let j = 0; j < 6; j++) { const q = (this.i + j) % n; if (!S[q * SO + 7]) { i = q; break; } } this.i = (i + 1) % n; i *= SO; S[i] = x; S[i + 1] = y; S[i + 2] = z; S[i + 3] = vx; S[i + 4] = vy; S[i + 5] = vz; S[i + 6] = 0; S[i + 7] = doi; S[i + 8] = s0; S[i + 9] = s1; S[i + 10] = r; S[i + 11] = g; S[i + 12] = b; S[i + 13] = a; S[i + 14] = cong; S[i + 15] = trong; S[i + 16] = R() * 40; this.live = this.live || 1; }
  puff(x, y, z, n = 5, col = BUI) { if (this.ctx.low) n = Math.ceil(n * .6); for (let i = 0; i < n; i++) { const a = R() * 6.283, v = .3 + R() * .9; this.e(x, y, z, Math.cos(a) * v, .25 + R() * .7, Math.sin(a) * v, .4 + R() * .2, .1, .4 + R() * .2, col[0], col[1], col[2], .4); } }
  smoke(x, y, z, den = 0) { const c = lerp(.72, .035, den), t = R() * 6.283; this.e(x + Math.cos(t) * .08, y, z + Math.sin(t) * .08, .2 + (R() - .5) * .5, 1.1 + R() * .25, (R() - .5) * .5, 2 + R() * .4, .4, 1.6 + R() * .4, c, c * .985, c * .96, lerp(.22, .5, den)); }
  may(x, y, z) { const c = .62 + R() * .16; this.e(x, y, z, (R() - .5) * .5, .12 + R() * .2, (R() - .5) * .5, 2.6 + R() * .8, 1.1, 2.6 + R() * .8, c, c, c * 1.02, .42); }
  flame(x, y, z, k = 1) { const t = R() * 6.283, r = R() * .16 * k; this.e(x + Math.cos(t) * r, y, z + Math.sin(t) * r, (R() - .5) * .5, 1.3 + R() * .9, (R() - .5) * .5, .36 + R() * .18, .5 * k, .15 * k, 1, .36 + R() * .1, .07, .68, .92); }
  spark(x, y, z, n = 6, v = 4, d = .25) { if (this.ctx.low) n = Math.ceil(n * .6); for (let i = 0; i < n; i++) { const a = R() * 6.283, h = R() * 1.4 - .25, c = Math.cos(h), s = v * (.55 + R() * .6); this.e(x, y, z, Math.cos(a) * c * s, Math.sin(h) * s + .8, Math.sin(a) * c * s, d * (.7 + R() * .6), .055, .03, 1.6, .85, .3, 1, 1, 9); } }
  flash(x, y, z, s = .5) { this.e(x, y, z, 0, 0, 0, .05, s, s * .8, 1.8, 1.25, .55, 1, 1); }
  boom(x, y, z) { const P = this.ctx.P, d = Math.hypot(P.x - x, P.z - z), q = this.ctx.low ? .5 : 1; this.e(x, y + 2.1, z, 0, 0, 0, .1, 5, 4, 2.4, 1.6, .8, 1, 1);
    for (let i = 0; i < 26 * q; i++) { const a = R() * 6.283, h = R() * 1.35, c = Math.cos(h), v = 2.5 + R() * 5; this.e(x + Math.cos(a) * .4, y + 1 + R() * .7, z + Math.sin(a) * .4, Math.cos(a) * c * v, Math.sin(h) * v + 1.2, Math.sin(a) * c * v, .4 + R() * .55, 1.5 + R(), .5, 1.25, .42 + R() * .14, .09, .9, .85); }
    for (let i = 0; i < 20 * q; i++) { const a = R() * 6.283, v = .6 + R() * 2.4, c = .03 + R() * .05; this.e(x + Math.cos(a) * R() * 1.2, y + .5 + R() * 1.4, z + Math.sin(a) * R() * 1.2, Math.cos(a) * v, 1.6 + R() * 2.2, Math.sin(a) * v, 2 + R() * 1.8, 1.1 + R() * .5, 3.2 + R() * 1.6, c, c * .97, c * .92, .62); }
    this.spark(x, y + .5, z, 14, 9, .8); if (P.cam) P.cam.sh = Math.max(P.cam.sh || 0, .35 / (1 + d * .06)); }
  // vet dan: doan sang ngan chay tu a toi b trong .06 giay
  tracer(a, b) { const T = this.T, i = this.tn++ % 16 * 7; T[i] = X(a); T[i + 1] = Y(a); T[i + 2] = Z(a); T[i + 3] = X(b); T[i + 4] = Y(b); T[i + 5] = Z(b); T[i + 6] = .06; this.tl = 1; }
  veDan(dt) { const T = this.T, o = this.o3; let n = 0; for (let i = 0; i < 112; i += 7) { if (!(T[i + 6] > 0)) continue; const u = 1 - T[i + 6] / .06, dx = T[i + 3] - T[i], dy = T[i + 4] - T[i + 1], dz = T[i + 5] - T[i + 2], L = Math.hypot(dx, dy, dz); T[i + 6] -= dt; if (!(L > .3)) continue; const l = Math.min(L, 5 + L * .3), m = (l / 2 + (L - l) * u) / L; o.position.set(T[i] + dx * m, T[i + 1] + dy * m, T[i + 2] + dz * m); o.lookAt(T[i + 3], T[i + 4], T[i + 5]); o.scale.set(1.1 - u * .5, 1.1 - u * .5, l); o.updateMatrix(); this.tr.setMatrixAt(n++, o.matrix); } this.tr.count = n; this.tr.visible = n > 0; this.tl = n; if (n) this.tr.instanceMatrix.needsUpdate = true; }

  // ---- chu noi tren dau o {x, y, z}, theo nguoi do; toi da 2, cai cu nhuong cho
  label(o, text, s = 2) { if (!o || !text) return; if (!this.box) { const h = document.getElementById('hud'); if (!h) return; this.box = Object.assign(document.createElement('div'), { id: 'fxl' }); this.box.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; h.append(this.box); }
    let q = this.lb.find(l => l.o === o); if (!q) { q = this.lb.length < 2 ? null : this.lb.reduce((a, b) => a.t < b.t ? a : b); if (!q) { q = { el: document.createElement('span') }; q.el.style.cssText = 'position:absolute;left:0;top:0;display:none;max-width:210px;width:max-content;text-align:center;font:600 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#f4f1e6;text-shadow:1px 0 #000,-1px 0 #000,0 1px #000,0 -1px #000,1px 1px 1px #000,-1px -1px 1px #000,1px -1px 1px #000,-1px 1px 1px #000;will-change:transform'; this.box.append(q.el); this.lb.push(q); } } q.o = o; q.t = s; q.el.textContent = text; q.el.style.display = 'none'; q.on = false; }
  veChu() { if (!this.lb.length) return; const { cam, P } = this.ctx, v = this.v, w = innerWidth, h = innerHeight; let oy = -1e4, ox = 0; for (const q of this.lb) { let on = q.t > 0; if (on) { const o = q.o, d = Math.hypot(o.x - P.x, o.z - P.z); v.set(o.x, (o.y || 0) + (o.cao ?? 1.98), o.z).project(cam); on = d < 14 && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.1; } if (on !== q.on) { q.on = on; q.el.style.display = on ? '' : 'none'; } if (!on) continue; const x = (v.x * .5 + .5) * w; let y = (.5 - v.y * .5) * h; if (Math.abs(x - ox) < 170 && Math.abs(y - oy) < 24) y = oy - 24; ox = x; oy = y; q.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; q.el.style.opacity = Math.min(1, q.t * 4); } }

  // ---- am thanh mot lan. x null la ngay tai nguoi choi
  sfx(kieu, x = null, z = null, to = 1) { const { snd, P } = this.ctx, c = snd.c; if (!c || !snd.on || !snd.m || c.state !== 'running' || !(to > 0)) return false; if (!TIENG[kieu]) { if (!this.la?.[kieu]) { (this.la ??= {})[kieu] = 1; console.warn('fx.sfx: không có tiếng ' + kieu); } return false; }
    let d = 0, pan = 0; if (x !== null && x !== undefined) { const dx = x - P.x, dz = z - P.z, w = P.cam?.yaw || 0; d = Math.hypot(dx, dz); if (!(d <= 120)) return false; pan = clamp((dx * -Math.cos(w) + dz * Math.sin(w)) / (d + 5), -1, 1); }
    const now = c.currentTime, L = this.en; for (let i = L.length - 1; i >= 0; i--) if (L[i] <= now) L.splice(i, 1); if ((L.length >= 10 && kieu !== 'no') || now - (this.lan[kieu] ?? -1) < .02) return false; this.lan[kieu] = now;
    const g = c.createGain(); g.gain.value = to / (1 + d * .05); let v = g; if (d > 14) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 9000 / (1 + (d - 14) * .05); v = v.connect(f); } if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; v = v.connect(p); } v.connect(snd.m);
    if (!this.ctx.low && /^(ngan|lien|san|no)$/.test(kieu) && !this.ctx.room?.()) { const e = this.vang(); if (e) v.connect(e); } L.push(tieng(c, g, snd.nb, kieu, now + Math.min(.3, d / 343))); return true; }
  // tieng doi giua hai day nha, chi cho sung va no
  vang() { if (this.vg) return this.vg; const c = this.ctx.snd.c; if (!c.createConvolver) return null; const n = Math.floor(c.sampleRate * .7), b = c.createBuffer(2, n, c.sampleRate); for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); let l = 0; for (let i = 0; i < n; i++) { const t = i / n; l += (R() * 2 - 1 - l) * .28; d[i] = l * Math.exp(-t * 5.5) * (t < .05 ? .25 : 1) + (Math.abs(t - .13 - h * .02) < .004 || Math.abs(t - .29 + h * .03) < .005 ? l * 2 : 0); } } const v = this.vg = c.createConvolver(), g = c.createGain(); v.buffer = b; g.gain.value = .3; v.connect(g).connect(this.ctx.snd.m); return v; }
  // ri lien tuc cho thang may: goi lai de doi cao do; g = 0 la tat
  hum(f, g) { const { snd } = this.ctx, c = snd.c, H = this.hm; if (!(g > 0)) { if (H) { this.hm = null; H.g.gain.setTargetAtTime(0, c.currentTime, .08); H.o.stop(c.currentTime + .6); H.s.stop(c.currentTime + .6); } return; } if (!c || !snd.on || !snd.m) return; if (H) { H.o.frequency.setTargetAtTime(f, c.currentTime, .12); H.g.gain.setTargetAtTime(g, c.currentTime, .1); return; }
    const o = c.createOscillator(), l = c.createBiquadFilter(), e = c.createGain(), s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); o.type = 'triangle'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 200; s.buffer = snd.nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = 310; b.Q.value = 1.5; a.gain.value = .3; e.gain.value = 0; e.gain.setTargetAtTime(g, c.currentTime, .15); o.connect(l).connect(e); s.connect(b).connect(a).connect(e); e.connect(snd.m); o.start(); s.start(); this.hm = { o, s, g: e }; }

  // ---- moi khung hinh
  update(dt) { const sc = (this.ctx.room?.() && this.ctx.inn?.sc) || this.ctx.scene; if (this.pts.parent !== sc) { sc.add(this.pts); sc.add(this.tr); } if (this.live) this.chay(dt); if (this.tl) this.veDan(dt); for (const q of this.lb) if (q.t > 0) q.t -= dt; if (sc !== this.ctx.scene) this.veChu(); }
  chay(dt) { const S = this.S, p = this.aP.array, c = this.aC.array, k = this.aK.array, sang = lerp(.9, .1, this.nt), f = Math.exp(-dt * 1.6), h = Math.exp(-dt * .5); let m = 0; for (let i = 0; i < S.length; i += SO) { const L = S[i + 7]; if (!L) continue; const t = S[i + 6]; if (t >= L) { S[i + 7] = 0; continue; } S[i + 6] = t + dt; const G = S[i + 15], cg = S[i + 14], u = t / L; if (G) S[i + 4] -= G * dt; else { S[i + 3] *= f; S[i + 5] *= f; S[i + 4] *= h; } S[i] += S[i + 3] * dt; S[i + 1] += S[i + 4] * dt; S[i + 2] += S[i + 5] * dt;
      const a = cg > .5 ? 1 - u * u : Math.min(1, u * 9 + .25) * (1 - u) * 1.15, l = cg > .5 ? 1 : sang, a3 = m * 3, a4 = m * 4; p[a3] = S[i]; p[a3 + 1] = S[i + 1]; p[a3 + 2] = S[i + 2]; c[a4] = S[i + 10] * l; c[a4 + 1] = S[i + 11] * l; c[a4 + 2] = S[i + 12] * l; c[a4 + 3] = Math.min(1, S[i + 13] * a); k[a3] = S[i + 8] + (S[i + 9] - S[i + 8]) * (cg > .5 ? u : 1 - (1 - u) * (1 - u)); k[a3 + 1] = cg; k[a3 + 2] = S[i + 16]; m++; }
    this.live = m; this.pts.geometry.setDrawRange(0, m); this.pts.visible = m > 0; this.aP.needsUpdate = this.aC.needsUpdate = this.aK.needsUpdate = true; }
  render(cv, night) { this.nt = night; this.mat.uniforms.px.value = this.ctx.traffic.glow.mat.uniforms.px.value; if (this.am > 0) { this.am--; this.pts.visible = this.tr.visible = true; } else { this.pts.visible = this.live > 0; this.tr.visible = this.tl > 0; } this.veChu(); } // vai khung dau de hien cho bien dich san
  don() { this.S.fill(0); this.T.fill(0); this.live = this.tl = 0; this.pts.visible = this.tr.visible = false; this.pts.geometry.setDrawRange(0, 0); this.tr.count = 0; for (const q of this.lb) { q.t = 0; q.on = false; q.el.style.display = 'none'; } this.hum(0, 0); }
  onEnd() { this.hum(0, 0); } onRevive() { this.don(); } load() { this.don(); }
}

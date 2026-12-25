/* Beethoven đánh đàn theo nhạc.
   plan(): từ danh sách nốt (thời điểm, phím, độ mạnh) tính trước tay nào, ngón nào bấm, bàn tay dời lúc nào.
   makePlayer(): mỗi khung hình tính dáng người tại đúng giây nhạc đang phát, nên tua tới đâu cũng khớp.
   Hệ trục: x dương = bên trái của ông (nốt trầm), y lên trên, z dương = về phía đàn. Đơn vị mét. */
import * as THREE from 'three';

const W = 1.2246 / 52, X0 = .6123, TOP = .735, DIP = .0092, SKIN = .0085;   // bề ngang phím trắng, mép trái bàn phím, mặt phím, độ lún, nửa bề dày đầu ngón
const PC = [0, .5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6], BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
export const unit = p => Math.floor(p / 12) * 7 + PC[p % 12] - 12 + .5;   // vị trí phím tính theo phím trắng, La trầm nhất (21) = 0,5
const keyX = u => X0 - u * W, isB = p => BLACK[p % 12];
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, s5 = x => { x = cl(x); return x * x * x * (x * (6 * x - 15) + 10); };

/* ---------- chia tay, xếp ngón ---------- */
const N = 52, REACH = 4.1, OFF = [-2.3, -1.1, 0, 1.1, 2.3];
const COMB = [null, ...[1, 2, 3, 4, 5].map(n => { const o = []; for (let m = 0; m < 32; m++) { const a = [0, 1, 2, 3, 4].filter(b => m >> b & 1); if (a.length === n) o.push(a); } return o; })];
const LOW = 29, HIGH = 91, fold = ns => { const m = new Map(); for (const [p, v] of ns) { let q = p; while (q < LOW) q += 12; while (q > HIGH) q -= 12; m.set(q, Math.max(v, m.get(q) || 0)); } return [...m]; };   // đàn Walter khoảng 1800 chỉ có 62 phím (Fa1 tới Sol6): nốt nằm ngoài thì dời quãng tám
export function plan(ev) {   // ev: [[giây, [[phím, mạnh 0..1], ...]], ...]
  ev = ev.map(([t, n]) => [t, fold(n)]); const K = ev.length, S = N * N; if (!K) return null; let C = new Float32Array(S), D = new Float32Array(S); const from = new Uint16Array(S * K), ix = new Uint16Array(S);
  const home = new Float32Array(S); for (let l = 0; l < N; l++) for (let r = 0; r < N; r++) home[l * N + r] = r - l < 5 ? 1e6 : .004 * (Math.max(0, l - 23) ** 2 + Math.max(0, 23 - r) ** 2);
  const cov = new Float32Array(N);
  for (let k = 0; k < K; k++) {
    const dt = k ? ev[k][0] - ev[k - 1][0] : 1, lam = .09 + .045 / Math.max(dt, .08);
    // bàn tay càng dời xa, càng gấp thì càng "đắt"
    if (k) {
      for (let i = 0; i < S; i++) ix[i] = i;
      for (let l = 0; l < N; l++) { const b = l * N; for (let r = 1; r < N; r++) if (C[b + r - 1] + lam < C[b + r]) { C[b + r] = C[b + r - 1] + lam; ix[b + r] = ix[b + r - 1]; } for (let r = N - 2; r >= 0; r--) if (C[b + r + 1] + lam < C[b + r]) { C[b + r] = C[b + r + 1] + lam; ix[b + r] = ix[b + r + 1]; } }
      for (let r = 0; r < N; r++) { for (let l = 1; l < N; l++) { const a = l * N + r; if (C[a - N] + lam < C[a]) { C[a] = C[a - N] + lam; ix[a] = ix[a - N]; } } for (let l = N - 2; l >= 0; l--) { const a = l * N + r; if (C[a + N] + lam < C[a]) { C[a] = C[a + N] + lam; ix[a] = ix[a + N]; } } }
      from.set(ix, k * S);
    }
    D.set(home);
    for (const [p, v] of ev[k][1]) { const u = unit(p), drop = .9 + 3 * v; for (let c = 0; c < N; c++) { const a = Math.abs(u - c - .5); cov[c] = a > REACH ? drop : Math.min(drop, .018 * a * a + (a > 2.7 ? .12 : 0)); } for (let l = 0; l < N; l++) for (let r = l + 5; r < N; r++) D[l * N + r] += Math.min(cov[l], cov[r]); }
    for (let i = 0; i < S; i++) C[i] += D[i];
  }
  let s = 0; for (let i = 1; i < S; i++) if (C[i] < C[s]) s = i; const st = new Uint16Array(K); for (let k = K - 1; k >= 0; k--) { st[k] = s; if (k) s = from[k * S + s]; }
  const H = [0, 1].map(() => ({ t: [], c: [], v: [], blk: [], hold: [], ln: [], wd: [], sp: [], f: [[], [], [], [], []] })), beats = [];
  for (let k = 0; k < K; k++) {
    const t = ev[k][0], c = [(st[k] / N | 0) + .5, st[k] % N + .5], got = [[], []]; let mx = 0;
    for (const [p, v] of ev[k][1]) { const u = unit(p), a = Math.abs(u - c[0]), b = Math.abs(u - c[1]), h = a < b ? 0 : 1; if (Math.min(a, b) <= REACH) got[h].push([u, p, v]); mx = Math.max(mx, v); }
    beats.push([t, mx, got[0].length]);
    got.forEach((g, h) => {
      if (!g.length) return; if (g.length > 5) g = g.sort((a, b) => b[2] - a[2]).slice(0, 5); g.sort((a, b) => a[0] - b[0]); const o = H[h], m = (g[0][0] + g[g.length - 1][0]) / 2; let cc = c[h] + (m - c[h]) * (g.length > 1 ? .75 : .30); let best = null, bc = 1e9;
      for (const co of COMB[g.length]) { const fs = h ? co : [...co].reverse(); let q = 0; g.forEach(([u, p], i) => { const f = fs[i], L = o.f[f], z = L[L.length - 1]; q += (u - cc - (h ? OFF[f] : -OFF[f])) ** 2 + (isB(p) ? (f === 0 ? 1.4 : f === 4 ? .5 : 0) : 0) + (z && t - z.t0 < .3 && z.p !== p ? (.3 - (t - z.t0)) * (9 + 5 * Math.abs(u - z.u)) : 0); for (let e = 0; e < 5; e++) { const y = o.f[e][o.f[e].length - 1]; if (e !== f && y && t - y.t0 < .4 && (u - y.u) * (h ? 1 : -1) * (f - e) <= 0) q += (e && f ? 4 : 1.5) * (1 - (t - y.t0) / .4); } }); if (q < bc) { bc = q; best = fs; } }
      const sg = h ? 1 : -1, th = best.indexOf(0), pk = best.indexOf(4), a1 = th < 0 ? null : g[th][0] + sg * 2.85, a2 = pk < 0 ? null : g[pk][0] - sg * 3.6;   // ngón cái ngắn: kéo cả bàn tay về phía nó
      if (a1 !== null && (cc - a1) * sg > 0) cc = a1; if (a2 !== null && (a2 - cc) * sg > 0) cc = a1 === null ? a2 : (a1 + a2) / 2;
      const v = Math.max(...g.map(x => x[2])); o.t.push(t); o.c.push(cc); o.wd.push(cl((g[g.length - 1][0] - g[0][0] - 4.5) / 2)); o.v.push(v); o.ln.push(cl((g.reduce((s, x) => s + x[0], 0) / g.length - cc) / 3, -1, 1)); o.blk.push(g.some(([, p], i) => isB(p) && (best[i] === 0 || best[i] === 4)) ? 1 : Math.max(g.filter(x => isB(x[1])).length / g.length * .5, .45 * cl((g[g.length - 1][0] - g[0][0] - 4) / 2.5))); g.forEach(([u, p, v], i) => o.f[best[i]].push({ t0: t, t1: 0, u, p, b: isB(p), v }));
    });
  }
  H.forEach(o => { const n = o.t.length, g = o.t.map((t, i) => cl(Math.min(i ? t - o.t[i - 1] : 1, i + 1 < n ? o.t[i + 1] - t : 1), .05, .6)); o.sp = g.map((_, i) => { let s = 0, m = 0; for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) { const w = 5 - Math.abs(i - j); s += g[j] * w; m += w; } return s / m; }); });   // nhanh hay chậm quanh mỗi nốt
  H.forEach(o => {   // nhả phím: nối liền tới nốt sau của cùng bàn tay; hợp âm mạnh thì bật tay lên
    const end = new Map(); o.t.forEach((t, i) => { const g = i + 1 < o.t.length ? o.t[i + 1] - t : 1.2, st = o.v[i] > .62 && g > .33 && g < 1.4; end.set(t, t + (st ? Math.max(.12, g * .45) : Math.min(2.4, g + Math.min(.045, g * .14)))); o.hold.push(end.get(t) - t); });
    const idx = new Map(o.t.map((t, i) => [t, i])), leave = (n, t1) => { for (let i = idx.get(n.t0) + 1; i < o.t.length && o.t[i] < t1 + .05; i++) if (Math.abs(n.u - o.c[i]) > 3.1) return Math.max(n.t0 + .05, Math.min(t1, o.t[i] - Math.min((o.t[i] - o.t[i - 1]) * .7, .16 + .045 * Math.abs(o.c[i] - o.c[i - 1])))); return t1; };   // tay sắp dời xa thì ngón rời phím cùng lúc với tay, pedal giữ tiếng
    o.f.forEach(L => L.forEach((n, i) => { n.t1 = leave(n, end.get(n.t0)); const z = L[i + 1]; if (z) n.t1 = Math.max(n.t0 + .03, Math.min(n.t1, z.t0 - Math.min(.13, .4 * (z.t0 - n.t0)))); }));
  });
  // độ dạt dào (0..1), nhịp gật đầu, nhịp nhả pedal
  const T = ev[K - 1][0] + 3, dt = .1, n = Math.ceil(T / dt), e = new Float32Array(n + 1); for (const [t, v] of beats) e[Math.min(n, Math.round(t / dt))] += .25 + v; for (let q = 0; q < 2; q++) { let a = 0; for (let i = 0; i <= n; i++) e[i] = a += (e[i] - a) * .13; a = 0; for (let i = n; i >= 0; i--) e[i] = a += (e[i] - a) * .13; }
  const top = [...e].sort((a, b) => a - b)[Math.floor(n * .97)] || 1; for (let i = 0; i <= n; i++) e[i] = cl(e[i] / top); const nod = [], ped = []; for (const [t, v, bass] of beats) { if ((bass || v > .7) && (!nod.length || t - nod[nod.length - 1][0] > .62)) nod.push([t, v]); if (bass && (!ped.length || t - ped[ped.length - 1][0] > .7)) ped.push([t]); }
  return { H, e, dt, nod, ped, end: ev[K - 1][0] + 2.6 };
}
export const unpack = z => { let t = 0; return z.map(a => { t += a[0]; const n = []; for (let i = 1; i < a.length; i += 2) n.push([a[i], a[i + 1] / 9]); return [t / 1000, n]; }); };

/* ---------- cử động ---------- */
const at = (A, t, get) => { let a = 0, b = A.length; while (a < b) { const m = a + b >> 1; get(A[m]) <= t ? a = m + 1 : b = m; } return a - 1; };   // phần tử cuối cùng có giờ <= t
const F = ['thumb', 'f1', 'f2', 'f3', 'f4'], HAND = 22, P0 = 7; export const DEEP = [[.0114, .055], [.0461, .066], [.0537, .072], [.0403, .068], [.0053, .060]];   // đầu ngón đặt sâu bao nhiêu trên phím trắng, phím đen
// bóng chạm: mỗi ngón (và lòng bàn tay) coi như một con nhộng, che bớt ánh sáng tới mặt phím tuỳ theo khoảng cách
const TOUCH = `varying vec3 vP, vG; uniform vec4 capA[12]; uniform vec3 capB[12];
float touch() {
  float s = 1.; vec3 n = normalize(vG);
  for (int i = 0; i < 12; i++) { vec3 a = capA[i].xyz, d = capB[i] - a, v = a + d * clamp(dot(vP - a, d) / max(dot(d, d), 1e-6), 0., 1.) - vP; float r = capA[i].w, l = length(v), c = dot(n, v) / l; s *= 1. - clamp(c * .5 + .5, 0., 1.) * min(.84, r * r / (l * l) * 1.5); }
  return s;
}
void main() {`;
const DIPK = r => r * (r < 0 ? .95 : .5);   // khớp cuối: duỗi thì gần thẳng, co thì cũng không móc lại
// phím đen gần x nhất: trả về khoảng cách ngang (có dấu), không có thì 9
const near = x => { const r = Math.round((X0 - x) / W), i = ((r % 7) + 7) % 7; return r < 1 || r > 51 || i === 2 || i === 5 ? 9 : x - keyX(r); };
export const NEAT = [-2.05, -1.0, 0, .98, 1.95], FAR = [.2, 1, 1, .9, .3], LAX = [0, 0, .002, .007, .016];   // năm ngón để tự nhiên trên năm phím liền nhau
export const G = { wy: .7885, wz: -.096, pit: -.313, rol: .18, fwd: .024, theo: 1, trang: .8, nhun: .008, vom: 8, voi: .97, co: .86, ha: .3, deep: .004, hover: .0055, lift: .0035, liftV: .0085, glide: .20, roll: .075, yaw: .03 };   // cao, lùi, gập cổ tay; tầm với; độ lơi và độ nhấc của ngón
export function makePlayer(root, { mats, hair, tips, calm = false }) {
  const V = THREE.Vector3, Q = THREE.Quaternion, B = {}; root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isBone) { const p = new V(), q = new Q(); o.matrixWorld.decompose(p, q, new V()); B[o.name] = { o, p0: p, q0: q, P: p.clone(), D: new Q() }; } if (o.isSkinnedMesh) o.frustumCulled = false; }); for (const n in B) B[n].up = B[B[n].o.parent.name];
  if (!B.f1_1L || !B.headbone && !B.head) throw new Error('thiếu xương');
  // phím đàn: mỗi phím lún riêng
  const down = new Float32Array(88), capA = Array.from({ length: 12 }, () => new THREE.Vector4()), capB = Array.from({ length: 12 }, () => new V()), WHITE = []; for (let p = 21; p < 109; p++) if (!isB(p)) WHITE.push(p - 21);
  root.traverse(o => {
    if (!o.isMesh || !/^Phím/.test(o.material.name)) return; const w = o.material.name === 'Phím mun', p = o.geometry.attributes.position, a = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) { const u = (X0 - p.getX(i)) / W; if (w) a[i] = WHITE[cl(Math.floor(u), 0, 51)]; else { const r = Math.round(u); a[i] = WHITE[cl(r - 1, 0, 51)] + 1; } }
    o.geometry.setAttribute('aKey', new THREE.BufferAttribute(a, 1)); const m = o.material, old = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (s, r) => { old(s, r); s.uniforms.uKey = { value: down }; s.uniforms.capA = { value: capA }; s.uniforms.capB = { value: capB }; s.fragmentShader = s.fragmentShader.replace('void main() {', TOUCH).replace('#include <opaque_fragment>', 'outgoingLight *= touch();\n#include <opaque_fragment>'); s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float aKey; uniform float uKey[88]; varying vec3 vP, vG;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y -= uKey[int(aKey + .5)] * clamp((.25 - position.z) / .25, 0., 1.); vP = transformed; vG = normal;'); }; m.customProgramCacheKey = () => key + 'phim'; m.needsUpdate = true;
  });
  const pedal = root.getObjectByName('Pedal_phải') || root.getObjectByName('Pedal phải'), hair0 = hair && hair.matrix.clone(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), one = new V(1, 1, 1);
  // số đo tay, ngón ở dáng nghỉ
  const arm = ['L', 'R'].map((s, h) => {
    const g = n => B[n + s], S0 = g('uparm').p0, E0 = g('fore').p0, W0 = g('hand').p0, u = W0.clone().sub(S0), pole = E0.clone().sub(S0); pole.addScaledVector(u, -pole.dot(u) / u.lengthSq()).normalize();
    const fin = F.map((f, i) => {
      const a = g(f + '_1').p0, b = g(f + '_2').p0, c = g(f + '_3').p0, tip = new V(...tips[s][i]), o2 = b.clone().sub(a), o3 = c.clone().sub(b), o4 = tip.clone().sub(c), ax = o2.clone().cross(o3).normalize(), side = g('f4_1').p0.clone().sub(g('f1_1').p0), tab = [], q = new Q(), q2 = new Q();
      if (i) { side.addScaledVector(o2, -side.dot(o2) / o2.lengthSq()).normalize(); if (side.dot(ax) < 0) side.negate(); ax.copy(side); }   // bốn ngón dài gập thẳng vào lòng bàn tay, không vẹo ngang
      for (let d = -34; d <= (i ? 62 : 34); d += 2) { const r = d * Math.PI / 180; q.setFromAxisAngle(ax, r); q2.setFromAxisAngle(ax, DIPK(r)); const v = o4.clone().applyQuaternion(q2).add(o3).applyQuaternion(q).add(o2); tab.push([r, v.length(), v]); }
      let j = tab.findIndex(x => x[0] === 0); let lo = j, hi = j; while (lo > 0 && tab[lo - 1][1] > tab[lo][1]) lo--; while (hi < tab.length - 1 && tab[hi + 1][1] < tab[hi][1]) hi++; return { n: f, off: a.clone().sub(W0), ax, tab: tab.slice(lo, hi + 1), tip, rel: tip.clone().sub(W0), str: (o2.length() + o3.length() + o4.length()) / (o2.length() + o3.length()), lat: i ? g('f4_1').p0.clone().sub(g('f1_1').p0).normalize() : null };
    });
    return { s, sx: h ? -1 : 1, S0, E0, W0, la: E0.distanceTo(S0), lb: W0.distanceTo(E0), dU: E0.clone().sub(S0).normalize(), dF: W0.clone().sub(E0).normalize(), pole, fin, mid: fin[2].rel };
  });
  const LEN = P0 + 2 * HAND, rest = new Float32Array(LEN), want = new Float32Array(LEN), cur = new Float32Array(LEN), snap = new Float32Array(LEN), kd = new Float32Array(88), ksnap = new Float32Array(88);
  // dáng nghỉ: năm ngón đặt hờ trên năm phím trắng liền nhau, cùng thế tay với lúc đàn
  const q0 = new Q(), idle = () => arm.forEach((a, h) => {
    const b = P0 + h * HAND, dir = h ? -1 : 1, mx = keyX(Math.floor((X0 - a.W0.x - a.mid.x) / W) + .5), yaw = a.sx * .16, roll = a.sx * G.rol, m = a.mid.clone().applyQuaternion(q0.setFromEuler(new THREE.Euler(G.pit, yaw, roll, 'YXZ')));
    rest.set([mx - m.x, G.wy, G.wz, yaw, G.pit, roll], b); for (let f = 0; f < 5; f++) rest.set([mx + dir * NEAT[f] * W, TOP + SKIN, DEEP[f][0] + G.deep * FAR[f] + LAX[f]], b + 6 + f * 3);
  }); idle(); cur.set(rest);

  /* dáng tại giây t của bản nhạc.
     Bàn tay và ngón đều lấy trung bình có trọng số quanh giây t: đoạn chậm thì lướt mềm, đoạn nhanh thì gọn. Bàn tay lướt chậm hơn ngón. */
  const q1 = new Q(), q2 = new Q(), q3 = new Q(), v1 = new V(), v2 = new V(), v3 = new V(), eu = new THREE.Euler();
  const TAP = [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16], hd = new Float64Array(9), tp = new Float64Array(15), sm = new Float64Array(15), use = new Float64Array(5), ht = new Float64Array(5);
  const YAW = (a, mx, ln) => a.sx * .16 + cl((mx - (a.W0.x + a.mid.x)) * .8, -.4, .4) - ln * G.yaw, ROLL = (a, mx, ln) => a.sx * G.rol + (mx - a.W0.x) * .08 + ln * G.roll;
  const spot = (f, n, fx, fwd) => [keyX(n.u) + (n.b ? 0 : cl((fx - keyX(n.u)) * .3, f ? -.001 : -.004, f ? .001 : .004)), DEEP[f][n.b] + (n.b ? .002 : G.deep * FAR[f] + LAX[f] + fwd * G.trang), TOP + SKIN + (n.b ? .0125 : 0)];   // chỗ đầu ngón f chạm phím n
  function fit(S) {   // trước mỗi nốt, bàn tay chọn sẵn chỗ đứng sao cho ngón sắp bấm không phải rướn hay co
    S.H.forEach((H, h) => {
      const a = arm[h], N = H.t.length, on = H.t.map(() => []), ix = new Map(H.t.map((t, i) => [t, i])); H.sh = new Float32Array(3 * N); H.f.forEach((L, f) => L.forEach(n => on[ix.get(n.t0)].push([f, n])));
      for (let i = 0; i < N; i++) {
        const mx = keyX(H.c[i]), fwd = G.fwd * H.blk[i], dip = G.nhun * .5; q1.setFromEuler(eu.set(G.pit - dip * G.vom, YAW(a, mx, H.ln[i]), ROLL(a, mx, H.ln[i]), 'YXZ')); v2.copy(a.mid).applyQuaternion(q1); const x0 = mx - v2.x, y0 = G.wy - .011 * H.wd[i] - dip, z0 = G.wz + fwd; let x = 0, y = 0, z = 0;
        for (let q = 0; q < 12; q++) { v2.set(0, 0, 0); for (const [f, n] of on[i]) { const fi = a.fin[f], p = spot(f, n, mx + (h ? -1 : 1) * NEAT[f] * W, fwd); v1.copy(fi.off).applyQuaternion(q1); v3.set(p[0] - v1.x - x0 - x, p[2] - DIP - v1.y - y0 - y, p[1] - v1.z - z0 - z); const L = v3.length(), M = fi.tab[0][1], e = L > M * G.voi ? L - M * G.voi : L < M * G.co ? L - M * G.co : 0; if (e) v2.addScaledVector(v3, e / L * .7); } x += v2.x; y += v2.y * G.ha; z += v2.z; }
        H.sh[i * 3] = cl(x, -.03, .03); H.sh[i * 3 + 1] = cl(y, -.018, .012); H.sh[i * 3 + 2] = cl(z, -.025, .035);
      }
    }); S.fit = 1;
  }
  const pace = (H, t) => { const k = at(H.t, t, x => x), n = H.t.length; return k < 0 ? H.sp[0] : k > n - 2 ? H.sp[n - 1] : mix(H.sp[k], H.sp[k + 1], (t - H.t[k]) / (H.t[k + 1] - H.t[k])); };
  function handAt(H, t, w) {   // cộng dồn vào hd: vị trí, phím đen, độ nhấc, độ nghiêng, sức nhấn
    const n = H.t.length, k = at(H.t, t, x => x), j = Math.max(k, 0), nx = Math.min(k + 1, n - 1); let c = H.c[j], bk = H.blk[j], wd = H.wd[j], up = 0, g0 = 0, ln = k < 0 ? 0 : H.ln[j], sum = 0, push = 0;
    if (k >= 0 && nx > k) {
      const g = H.t[nx] - H.t[k], dc = Math.abs(H.c[nx] - c), du = Math.min(g * .94, G.glide + .05 * dc), s = s5((t - (H.t[nx] - .015 - du)) / du); c = mix(c, H.c[nx], s); bk = mix(bk, H.blk[nx], s); wd = mix(wd, H.wd[nx], s); g0 = s; up += Math.sin(Math.PI * s) ** 2 * Math.min(.040, .006 * dc) * cl((dc - 1.6) / 2);
      const d2 = Math.min(g * .96, .34); ln = mix(ln, H.ln[nx], s5((t - (H.t[nx] - d2)) / d2)); const free = H.hold[k] < g * .6;
      if (g > .4) up += Math.sin(Math.PI * s5((t - H.t[k] - g * .12) / (g * .88))) ** 2 * (free ? cl(.012 + .036 * H.v[nx], 0, .042) : .010) * cl((g - .4) / .6);
    }
    for (let i = nx; i >= 0 && t - H.t[i] < .36; i--) { const u = t - H.t[i], b = s5((u + .07) / .12) * (1 - s5((u - .05) / .30)); sum += (.0025 + .0055 * H.v[i]) * b; push = Math.max(push, H.v[i] * b); }   // cổ tay nhún nhẹ theo từng nốt
    const dip = G.nhun * (1 - Math.exp(-sum / G.nhun)); up -= .011 * wd; if (k === n - 1) up += .05 * s5((t - H.t[k] - 1.3) / 1.5);
    hd[0] += c * w; hd[1] += bk * w; hd[2] += up * w; hd[3] += ln * w; hd[4] += push * w; hd[5] += dip * w; for (let i = 0; i < 3; i++) hd[6 + i] += mix(H.sh[j * 3 + i], H.sh[nx * 3 + i], g0) * w;
  }
  function fingersAt(H, a, h, t, w, fwd, mx, up, sz) {   // cộng dồn vị trí 5 đầu ngón vào sm
    const dir = h ? -1 : 1;   // tay trái: ngón út ở phía x dương
    for (let f = 0; f < 5; f++) {
      const L = H.f[f], m = at(L, t, x => x.t0 + .014), z = L[m], y = L[m + 1], fx = mx + dir * NEAT[f] * W; let x = fx, zz = DEEP[f][0] + G.deep * FAR[f] + LAX[f] + fwd * G.theo + sz, base = TOP + SKIN + Math.max(0, up) * .85 + .0125 * ss((zz - .042) / .014), act = 0, hh = G.hover;
      const T = n => spot(f, n, fx, fwd), gap = z && y ? Math.max(.02, y.t0 - z.t1) : 9;
      if (gap < .40) { const k = (1 - ss((gap - .10) / .30)), s = s5((t - z.t1) / gap), p = T(z), e = T(y); x = mix(x, mix(p[0], e[0], s), k); zz = mix(zz, mix(p[1], e[1], s), k); base = mix(base, mix(p[2], e[2], s), k); act = k; }   // nhạc nhanh: đi thẳng sang phím kế, không vòng về giữa
      if (z) { const r = cl(gap * .55, .04, .34), q = 1 - s5((t - z.t1) / r); if (q > 0) { const p = T(z); x = mix(x, p[0], q); zz = mix(zz, p[1], q); base = mix(base, p[2], q); act = q; } hh = mix(-DIP, hh, s5((t - z.t1) / cl(gap * .7, .06, .20))); }
      if (y) {
        const u = y.t0 - t, st = cl(gap * .7, .05, mix(.15, .095, y.v)), r = cl(gap * .6, .05, .36), q = s5((t - (y.t0 - st * .45 - r)) / r); if (q > 0) { const p = T(y); x = mix(x, p[0], q); zz = mix(zz, p[1], q); base = mix(base, p[2], q); act = Math.max(act, q); }
        const pre = cl(gap, .05, .42), s = cl(1 - (u - st * .5) / pre); hh += Math.sin(Math.PI * ss(s) * .999) ** 2 * (G.lift + G.liftV * y.v) * cl(gap / .22) * (u > 0 ? 1 : 0); hh = mix(hh, -DIP, s5((st - u) / (st + .014)));   // nhấc nhẹ rồi hạ xuống êm, chạm đáy phím ngay sau tiếng nhạc
      }
      tp[f * 3] = x; tp[f * 3 + 1] = base; tp[f * 3 + 2] = zz; use[f] = act; ht[f] = hh;
    }
    for (let q = 0; q < 2; q++) for (let f = 0; f < 4; f++) {   // ngón rảnh nép theo ngón bên cạnh: không chồng lên nhau, không xoè cứng
      const g = (tp[f * 3 + 3] - tp[f * 3]) * dir, lo = f ? .0175 : .021, hi = f ? .029 : .046, e = g < lo ? lo - g : g > hi ? (hi - g) * .75 : 0; if (!e) continue; const a0 = 1.02 - use[f], a1 = 1.02 - use[f + 1], k = e * dir / (a0 + a1) * Math.min(1, (a0 + a1) * 1.6 - .06); tp[f * 3] -= k * a0; tp[f * 3 + 3] += k * a1;
    }
    for (let f = 0; f < 5; f++) {   // gân chung: ngón bên cạnh nhấc hay hạ thì ngón rảnh nhúc nhích theo
      let s = 0; if (f > 1) s += (ht[f - 1] - G.hover) * .30; if (f && f < 4) s += (ht[f + 1] - G.hover) * .30; if (f > 2) s += (ht[f - 2] - G.hover) * .10; const y = ht[f] + s * (1 - use[f]) * (ht[f] > 0 ? 1 : 0);
      sm[f * 3] += tp[f * 3] * w; sm[f * 3 + 1] += (tp[f * 3 + 1] + y) * w; sm[f * 3 + 2] += tp[f * 3 + 2] * w;
    }
  }
  function compose(S, t, o) {
    if (!S.fit) fit(S); kd.fill(0); const i = cl(t / S.dt, 0, S.e.length - 1.001), E = mix(S.e[i | 0], S.e[(i | 0) + 1], i % 1), xs = [0, 0]; let push = 0;
    for (let h = 0; h < 2; h++) {
      const a = arm[h], H = S.H[h], b = P0 + h * HAND; if (!H.t.length) { o.set(rest.subarray(b, b + HAND), b); xs[h] = a.W0.x; continue; }
      const sp = pace(H, t), dh = cl(sp * .15, .012, .055), df = cl(sp * .040, .003, .014); hd.fill(0); sm.fill(0); TAP.forEach((w, j) => handAt(H, t + (j - 2) * dh, w));
      const mx = keyX(hd[0]), bk = hd[1], up = hd[2], yaw = YAW(a, mx, hd[3]), roll = ROLL(a, mx, hd[3]), pit = G.pit + (up > 0 ? up * 2.2 : 0) - hd[5] * G.vom; push = Math.max(push, hd[4]);
      o[b + 3] = yaw; o[b + 4] = pit; o[b + 5] = roll; q1.setFromEuler(eu.set(pit, yaw, roll, 'YXZ')); v1.copy(a.mid).applyQuaternion(q1);
      const fwd = G.fwd * bk, wx = mx - v1.x + hd[6]; o[b] = wx; o[b + 1] = G.wy + up - hd[5] + hd[7]; o[b + 2] = G.wz + fwd + hd[8]; xs[h] = wx;
      TAP.forEach((w, j) => fingersAt(H, a, h, t + (j - 2) * df, w, fwd, mx + hd[6], up, hd[8])); o.set(sm, b + 6);
      for (let f = 0; f < 5; f++) {   // lướt ngang qua phím đen thì nhấc lên trên nó, còn ở giữa hai phím đen thì nép khỏi cạnh phím
        const j = b + 6 + f * 3, d = near(o[j]), e = Math.abs(d); if (e > .0118) continue;
        const sau = ss((o[j + 2] - .041) / .008), top = TOP + SKIN + .0125 - DIP * .9, k = (1 - ss((e - .0055) / .005)) * sau; if (k > 0 && o[j + 1] < top) o[j + 1] = sm[f * 3 + 1] = mix(o[j + 1], top, k);
        const q = sau * ss((top - o[j + 1]) / .008) * ss((e - .0035) / .004); if (q > 0) o[j] = sm[f * 3] = mix(o[j], o[j] + Math.sign(d) * (.0118 - e), q);
      }
      for (let f = 0; f < 5; f++) { const L = H.f[f], m = at(L, t, x => x.t0); for (const n of [L[m], L[m + 1]]) if (n && Math.abs(sm[f * 3] - keyX(n.u)) < .011) { const d = TOP + SKIN + (n.b ? .0125 : 0) - sm[f * 3 + 1]; if (d > 0 && (t < n.t0 ? n.t0 - t < .2 : t - n.t1 < .25)) kd[n.p - 21] = Math.max(kd[n.p - 21], Math.min(DIP, d)); } }   // phím lún đúng theo đầu ngón
    }
    // thân, đầu, chân
    const m = (xs[0] + xs[1]) / 2, far = cl(xs[0] - .40, 0, .2) - cl(-xs[1] - .40, 0, .2), w = calm ? .35 : 1, d = Math.PI / 180, k = at(S.nod, t, x => x[0]); let nod = 0;
    for (let j = Math.max(0, k - 1); j <= Math.min(S.nod.length - 1, k + 1); j++) { const [t0, v] = S.nod[j], u = t - t0; nod += (.4 + v) * (u < 0 ? -.45 * ss((u + .32) / .26) * (1 - ss((u + .06) / .06)) : (u / .12) * Math.exp(1 - u / .12)); }
    const slow = Math.sin(t * .83 + .6) * .6 + Math.sin(t * .49) * .7, side = Math.sin(t * .61 + 1.1) * .7 + Math.sin(t * .37) * .6;
    o[0] = ((E * 7.5 - 2) + slow * (2.3 + 1.6 * E) + nod * (.6 + .9 * E) + push * E * 1.4) * d * w; o[1] = (-(m * 26 + far * 60) - side * (1.7 + E) * w) * d; o[2] = (m * 14 + side * .8 * w) * d;
    o[3] = (nod * (2.8 + 3.4 * E) + slow * 2.6 + E * 2.5 - 2.5) * d * w; o[4] = side * (2.2 + 1.6 * E) * d * w; o[5] = (m * 34 + side * 1.6 * w) * d;
    const c = at(S.ped, t, x => x[0]); let p = 1; for (let j = Math.max(0, c); j <= Math.min(S.ped.length - 1, c + 1); j++) { const u = t - S.ped[j][0]; p = Math.min(p, 1 - ss((u + .05) / .06) * (1 - ss((u - .09) / .10))); } o[6] = S.ped.length ? p : 0;
  }

  /* đặt xương theo bảng số */
  // hướng ngón a -> b mà không làm ngón bị vặn quanh trục của nó: trục ngang của ngón luôn song song với hàng khớp bàn tay
  const ma = new THREE.Matrix4(), l1 = new V(), l2 = new V(), qa = new Q(), qb = new Q(), basis = (d, lat, q) => { l1.copy(lat).addScaledVector(d, -lat.dot(d)).normalize(); l2.crossVectors(d, l1); return q.setFromRotationMatrix(ma.makeBasis(d, l1, l2)); };
  const swing = (a, b, lat, q) => lat ? basis(b, lat, q).multiply(basis(a, lat, qa).invert()) : q.setFromUnitVectors(a, b);
  const turn = (n, q) => { const b = B[n]; b.D.copy(b.up.D); if (q) b.D.multiply(q); b.P.copy(b.p0).sub(b.up.p0).applyQuaternion(b.up.D).add(b.up.P); return b; };
  const rot = (x, y, z) => q3.setFromEuler(eu.set(x, y, z, 'YXZ'));
  function apply(o) {
    turn('spine', rot(o[0] * .5, o[2] * .4, o[1] * .5)); turn('chest', rot(o[0] * .5, o[2] * .6, o[1] * .5)); turn('neck', rot(o[3] * .35 - o[0] * .15, o[5] * .4, o[4] * .4 - o[1] * .25)); turn('head', rot(o[3] * .65 - o[0] * .25, o[5] * .6, o[4] * .6 - o[1] * .35));
    arm.forEach((a, h) => {
      const b = P0 + h * HAND, s = a.s; turn('clav' + s); const U = turn('uparm' + s), Fo = B['fore' + s], Ha = B['hand' + s]; v1.set(o[b], o[b + 1], o[b + 2]).sub(U.P); let d = v1.length(); const mx = (a.la + a.lb) * .997; if (d > mx) { v1.multiplyScalar(mx / d); d = mx; } const u = v2.copy(v1).divideScalar(d);
      v3.copy(a.pole); v3.x += (o[b] - a.W0.x) * 1.1; v3.addScaledVector(u, -v3.dot(u)).normalize(); const ca = (a.la * a.la + d * d - a.lb * a.lb) / (2 * a.la * d), e = u.clone().multiplyScalar(ca).addScaledVector(v3, Math.sqrt(Math.max(0, 1 - ca * ca)));   // khuỷu tay
      const c = a.dU.clone().applyQuaternion(U.D); U.D.premultiply(q1.setFromUnitVectors(c, e)); Fo.P.copy(U.P).addScaledVector(e, a.la); Ha.P.copy(U.P).add(v1); const f = Ha.P.clone().sub(Fo.P).normalize(); Fo.D.copy(U.D); c.copy(a.dF).applyQuaternion(Fo.D); Fo.D.premultiply(q1.setFromUnitVectors(c, f));
      Ha.D.copy(rot(o[b + 4], o[b + 3], o[b + 5])); q2.copy(Ha.D).invert();
      a.fin.forEach((fi, i) => {
        const b1 = B[fi.n + '_1' + s], b2 = B[fi.n + '_2' + s], b3 = B[fi.n + '_3' + s], j = b + 6 + i * 3; b1.P.copy(fi.off).applyQuaternion(Ha.D).add(Ha.P); v3.set(o[j], o[j + 1], o[j + 2]).sub(b1.P).applyQuaternion(q2); const L = v3.length(), T = fi.tab, n = T.length, st = cl(L / T[0][1], 1, i ? (i > 3 ? 1.13 : 1.09) : 1.22); /* với hết cỡ thì cho ngón dài thêm chút xíu */ let k = 0, r = 0; if (L >= T[0][1]) k = 0; else if (L <= T[n - 1][1]) { k = n - 2; r = 1; } else { while (k < n - 2 && T[k + 1][1] > L) k++; r = (T[k][1] - L) / (T[k][1] - T[k + 1][1]); }
        const an = mix(T[k][0], T[k + 1][0], r); c.copy(T[k][2]).lerp(T[k + 1][2], r).normalize(); b1.D.copy(Ha.D).multiply(swing(c, v3.divideScalar(L), fi.lat, qb)); turn(fi.n + '_2' + s, q1.setFromAxisAngle(fi.ax, an)); turn(fi.n + '_3' + s, q1.setFromAxisAngle(fi.ax, DIPK(an))); if (st > 1) { const k = 1 + (st - 1) * fi.str; b2.P.sub(b1.P).multiplyScalar(k).add(b1.P); b3.P.copy(b3.p0).sub(b2.p0).applyQuaternion(b2.D).multiplyScalar(k).add(b2.P); }
      });
    });
    arm.forEach((a, h) => {   // gửi vị trí ngón cho phần vẽ bóng chạm
      a.fin.forEach((fi, i) => { const b3 = B[fi.n + '_3' + a.s], c = h * 6 + i; v1.copy(fi.tip).sub(b3.p0).applyQuaternion(b3.D).add(b3.P); v1.lerp(b3.P, .22); capA[c].set(v1.x, v1.y, v1.z, .0082); capB[c].copy(b3.P); });
      const p = B['f2_1' + a.s].P, w = B['hand' + a.s].P; capA[h * 6 + 5].set(p.x, p.y, p.z, .026); capB[h * 6 + 5].copy(w);
    });
    const ft = B.footR; ft.D.setFromAxisAngle(v1.set(1, 0, 0), .315 + o[6] * .035);   // không có pedal: mũi chân chạm sàn, nhón gót để gối nâng cần gạt
    if (pedal) { const py = .615, pz = .06; pedal.rotation.x = o[6] * .07; pedal.position.set(0, py, pz).sub(v1.set(0, py, pz).applyQuaternion(pedal.quaternion)); }
    for (const n in B) { const b = B[n], p = b.up; if (!p) continue; q1.copy(p.D).multiply(p.q0).invert(); b.o.quaternion.copy(q1).multiply(q2.copy(b.D).multiply(b.q0)); b.o.position.copy(b.P).sub(p.P).applyQuaternion(q1); }
    if (hair0) { const b = B.head; M1.compose(b.P, b.D, one).multiply(M2.makeTranslation(-b.p0.x, -b.p0.y, -b.p0.z)); hair.matrix.copy(M1).multiply(hair0); hair.matrixWorldNeedsUpdate = true; }
  }

  /* vào nhạc thì đưa tay lên phím, dừng nhạc thì trở về dáng nghỉ */
  let score = null, w = 0, on = false, clock = 0, last = 0, fade = 1; const cut = () => { snap.set(cur); ksnap.set(down); fade = 0; };
  function step(now, media) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; on = !!(score && media && !media.paused && !media.ended); const t = media ? media.currentTime : 0;
    if (on || w > 0) { const nx = clock + (on ? dt * (media.playbackRate || 1) : 0); if (Math.abs(nx - t) > .16) { if (w > 0) cut(); clock = t; } else clock = nx + (t - nx) * .1; }
    const live = on && clock < (score ? score.end : 0); w = cl(w + dt * (live ? 1.5 : -1.05)); fade = cl(fade + dt * 2.6); if (score && w > 0) compose(score, clock, want); else { want.set(rest); kd.fill(0); }
    const k = s5(w), g = s5(fade); for (let i = 0; i < LEN; i++) { const x = mix(rest[i], want[i], k); cur[i] = g < 1 ? mix(snap[i], x, g) : x; } for (let i = 0; i < 88; i++) down[i] = g < 1 ? mix(ksnap[i], kd[i] * k, g) : kd[i] * k;
    apply(cur); const go = on || w > 0 || fade < 1; if (!go) last = 0; return go;
  }
  apply(cur);
  return { step, set: s => { if (w > 0) cut(); score = s; }, at: (s, t) => { compose(s, t, want); cur.set(want); down.set(kd); apply(cur); }, rest: () => { idle(); cur.set(rest); down.fill(0); apply(cur); }, B, arm, down, get cur() { return cur; }, get w() { return w; } };
}

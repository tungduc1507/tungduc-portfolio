/* Beethoven chơi piano, mô hình 3D dựng bằng Blender (scripts/web.py xuất ra assets/lab/beethoven/).
   Lưới người, quần áo, đàn nằm trong model.glb; tóc gồm khối lọn (trong model.glb) và lớp sợi mảnh dựng trên GPU từ hair.bin. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makePlayer, plan, unpack } from './beethoven-play.js?v=8';
import { makeSnow, dusted, SUN } from './beethoven-snow.js?v=6';

const DRACO = 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/libs/draco/gltf/';
const again = async (f, n = 3) => { for (let i = 1; ; i++) try { return await f(); } catch (e) { if (i >= n) throw e; await new Promise(r => setTimeout(r, 400 * i)); } };   // mạng chập chờn: thử tải lại
// dựng mô hình là việc nặng: chia thành nhiều phần nhỏ, giữa hai phần trả máy lại cho trang. Trên điện thoại còn chờ tay ngừng vuốt, để lướt trang không bị khựng
let cuon = -1e9; addEventListener('scroll', () => { cuon = performance.now(); }, { passive: true });
const nhip = small => () => new Promise(r => { const k = () => small && performance.now() - cuon < 180 ? setTimeout(k, 60) : r(); setTimeout(k, 16); });
const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
// góc máy trùng với ảnh tĩnh beethoven-snow.webp để lúc mô hình hiện ra không bị nhảy hình
const HOME = { pos: [-4.11, 1.42, 2.64], at: [.02, .95, .62] }, TALL = { pos: [-4.02, 1.42, 2.82], at: [.108, .95, .80] };   // TALL: màn hình dọc, đưa cả cây đàn vào giữa
const FACE = { pos: [-.66, 1.31, .30], at: [-.01, 1.165, -.28] };
const HANDS = { pos: [-.70, 1.05, .125], at: [-.04, .765, -.02] };
// đầu ngón tay ở dáng nghỉ (đuôi xương ngón trong Blender): cái, trỏ, giữa, áp út, út
const TIPS = { L: [[.137, .7447, -.0414], [.1641, .7414, .0173], [.1956, .7626, .0526], [.2242, .7436, .0345], [.2694, .744, .0176]], R: [[-.1186, .7446, -.0307], [-.1491, .744, .0332], [-.1787, .7439, .0544], [-.2135, .7691, .0615], [-.2556, .7533, .0341]] };
// màu, độ nhám, kim loại của các chi tiết nhỏ (lấy từ vật liệu Blender)
const BITS = {
  'Da ghế': [.055, .012, .010, .38, 0], 'Dây thép': [.72, .72, .70, .28, 1], 'Dây đồng': [.70, .33, .17, .32, 1], 'Gang mạ vàng': [.78, .50, .16, .34, 1], 'Đồng thau': [.80, .56, .22, .22, 1], 'Giấy': [.80, .74, .60, .85, 0], 'Mực': [.02, .017, .015, .8, 0], 'Nỉ đỏ': [.24, .012, .014, .95, 0],
  'Phím mun': [.012, .011, .011, .30, 0], 'Phím ngà': [.80, .76, .66, .26, 0], 'Vải trắng': [.78, .765, .73, .8, 0], 'Đen mờ': [.012, .012, .012, .6, 0], 'Đế giày': [.022, .015, .011, .6, 0], 'Lụa đỏ': [.33, .0024, .0020, .52, 0], 'Da giày': [.010, .009, .009, .28, 0]
};
// AgX cộng tương phản quanh màu xám giữa, giống 'AgX - Medium High Contrast' trong Blender (r160 chỉ có bản mặc định)
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('color = agxDefaultContrastApprox( color );', 'color = agxDefaultContrastApprox( clamp( ( color - .594 ) * 1.2 + .594, 0., 1. ) );').replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { return clamp( AgXToneMapping( color ), 0., 1. ); }');
// tối: đêm trăng, áo nâu theo tranh tường người dùng chọn, quần sáng, trăng chiếu ngược từ sau đàn, đèn lồng hắt sáng ấm lên tay và mặt
// sáng: trời nắng, áo đen quần đen, nắng từ phía đuôi đàn bên phải người xem
const LOOKS = {
  night: { wood: lin(1.55, 1.50, 1.40), coat: lin(.150, .084, .044), pants: lin(.36, .345, .32), thread: lin(.075, .034, .013), env: 1.0, key: 1.5, keyc: lin(.66, .79, 1), fill: .85, fillc: lin(.70, .82, 1), face: .34, facec: lin(.95, .93, .92), lamp: .15, exposure: 1.5, skin: .10, bounce: lin(.10, .060, .028), amb: lin(.045, .052, .066), gnd: lin(.030, .034, .042) },
  day: { wood: lin(2.05, 1.46, 1.22), coat: lin(.0060, .0065, .0090), pants: lin(.0070, .0070, .0085), thread: lin(.075, .080, .092), env: .62, key: 2.6, keyc: lin(1, .95, .86), fill: .5, fillc: lin(.74, .86, 1), face: .75, facec: lin(1, .985, .96), lamp: 0, exposure: 1.10, skin: .26, bounce: lin(.40, .42, .30), amb: lin(.72, .78, .88), gnd: lin(.40, .40, .40) }
};

/* ---- bóng khe nướng sẵn trong màu đỉnh: chỉ làm tối ánh sáng môi trường, và một phần ánh sáng chiếu thẳng ---- */
const SKIN = { value: 0 };   // da thật cho ánh sáng lọt qua: mặt dưới gờ mày, mũi, cằm không bao giờ đen hẳn
function withAO(m, tint = 'vec3(1.)', direct = .45, skin = false, gloss = '1.') {   // gloss: bớt loá trắng cho lụa, giữ màu đỏ thắm
  m.vertexColors = true;
  m.onBeforeCompile = s => {
    s.uniforms.uSkin = SKIN; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uSkin;\nvoid main() {').replace('#include <color_fragment>', 'vec3 vAO = pow(vec3(clamp(vColor.r, 0.03, 1.)), ' + tint + ');')
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= vAO; reflectedLight.indirectSpecular *= vAO * vAO; reflectedLight.directDiffuse *= mix(vec3(1.), vAO, ${direct}); reflectedLight.directSpecular *= mix(vec3(1.), vAO, ${direct}); reflectedLight.indirectSpecular *= ${gloss}; reflectedLight.directSpecular *= ${gloss};` + (skin ? 'reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .74, .62) * uSkin * (.55 - .45 * dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz));' : ''));
  };
  m.customProgramCacheKey = () => 'ao' + tint + direct + skin + gloss;
  return m;
}

/* ---- bóng mềm cho bàn tay và phím: lấy trung bình nhiều điểm quanh mép bóng, để không có vạch cứng cắt ngang ngón tay ----
   rad: bề rộng vùng chuyển (mét), min: chỗ tối nhất còn bao nhiêu sáng (da cho ánh sáng lọt qua) */
function soft(m, rad, min, taps) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey(), f = x => x.toFixed(5);
  m.onBeforeCompile = (s, r) => {
    old(s, r); s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
float softSh(sampler2D m, vec4 c, float nl) {
  vec3 p = c.xyz / c.w; if (p.z > 1.) return 1.;
  float s = 0., sl = min(2.4, sqrt(max(0., 1. - nl * nl)) / max(.12, nl)) * ${f(3.4 / 7)};
  for (int q = 0; q < ${taps}; q++) { float r = sqrt((float(q) + .5) / ${taps}.) * ${f(rad / 3.4)}, a = float(q) * 2.399963; s += step(p.z - .0006 - r * sl, unpackRGBAToDepth(texture2D(m, p.xy + r * vec2(cos(a), sin(a))))); }
  return mix(${f(min)}, 1., s / ${taps}.);
}
#endif`).replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap[^;]*?vDirectionalShadowCoord\[ i \] \)/, 'softSh( directionalShadowMap[ i ], vDirectionalShadowCoord[ i ], dot( geometryNormal, directLight.direction ) )'));
  };
  m.customProgramCacheKey = () => key + 'mem' + rad + min + taps; return m;
}

/* ---- nếp khớp, móng, gân, vân da: ảnh xám, nửa trên là độ nghiêng theo v, nửa dưới theo u; độ nhám nằm ở kênh alpha của ảnh màu ---- */
function relief(m, t) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    old(s, r); s.uniforms.tBump = { value: t }; s.uniforms.uBump = BUMP; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D tBump;\nuniform float uBump;\nvoid main() {')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * diffuseColor.a;').replace('#include <normal_fragment_maps>', `{
  vec2 e = vec2(texture2D(tBump, vec2(vMapUv.x, .5 + .5 * vMapUv.y)).g, 1. - texture2D(tBump, vec2(vMapUv.x, .5 * vMapUv.y)).g) * 2. - 1.; e *= uBump;
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition), a1 = cross(q1, normal), a0 = cross(normal, q0); vec2 s0 = dFdx(vMapUv), s1 = dFdy(vMapUv);
  vec3 T = a1 * s0.x + a0 * s1.x, B = a1 * s0.y + a0 * s1.y; float d = max(dot(T, T), dot(B, B)), k = d == 0. ? 0. : faceDirection * inversesqrt(d);
  normal = normalize(T * (e.x * k) + B * (e.y * k) + normal * sqrt(max(.08, 1. - dot(e, e))));
}`);
  };
  m.customProgramCacheKey = () => key + 'da'; return m;
}
const BUMP = { value: 1 };

// mặt gỗ phẳng: đèn chiếu thẳng dễ làm cả nắp đàn loá trắng, nên giảm phần loá, giữ phản chiếu của phòng
const BOUNCE = { value: new THREE.Color() };   // ánh sáng hắt từ khung đàn vàng lên mặt dưới nắp
function calm(m) { m.onBeforeCompile = s => { s.uniforms.uBounce = BOUNCE; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uBounce;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.08)) * 1.02;'); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= vec3(1.02, 1.22, .92); reflectedLight.indirectDiffuse *= vec3(1.02, 1.22, .92); float wy = (cameraPosition - vViewPosition * mat3(viewMatrix)).y, dn = max(0., -(normal * mat3(viewMatrix)).y); reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * dn * mix(.30, 1., smoothstep(1.02, 1.12, wy)); reflectedLight.directSpecular *= .10; clearcoatSpecularDirect *= .06; reflectedLight.indirectSpecular *= vec3(.52, .44, .32) / (1. + 14. * reflectedLight.indirectSpecular); clearcoatSpecularIndirect *= vec3(1.25, 1.10, .92) / (1. + 14. * clearcoatSpecularIndirect); reflectedLight.indirectSpecular += vec3(.0010, .0024, .0026);'); }; m.customProgramCacheKey = () => 'calm'; return m; }

/* ---- tóc ---- */
// khối lọn: kênh đỏ = bóng khe, kênh lục = đậm nhạt; vân sợi vẽ theo toạ độ ngang (uv.x) và dọc (uv.y) của từng lọn
const LOCKS = 170;
function locksMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: .46, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vLoc;\nvoid main() { vLoc = uv;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec2 vLoc;
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float ns(float x, float k) { float i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return mix(h1(i + k), h1(i + 1. + k), f); }
void main() {`).replace('#include <color_fragment>', `float lk = vLoc.y * ${LOCKS}., id = floor(lk), q = clamp((fract(lk) - .05) / .9, 0., 1.), fw = fwidth(vLoc.x), x = vLoc.x + .02 * sin(q * 5. + id);
float g1 = ns(x * 26., id * 7.) - .5, g2 = ns(x * 74., id * 13.) - .5, f1 = 1. - smoothstep(.02, .05, fw), f2 = 1. - smoothstep(.006, .018, fw), sh = clamp(vColor.g * .86 + .06 + g1 * .34 * f1 + g2 * .24 * f2, 0., 1.);
vec3 vAO = vec3(mix(.14, 1., pow(vColor.r, .62))); diffuseColor.rgb = sh < .45 ? mix(vec3(.050, .056, .056), vec3(.160, .177, .172), sh / .45) : mix(vec3(.160, .177, .172), vec3(.50, .54, .52), (sh - .45) / .55);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec2 a = dFdx(vLoc), b = dFdy(vLoc); float dt = a.x * b.y - a.y * b.x; vec3 B = (px * b.y - py * a.y) * sign(dt); float l = length(B);
  if (l > 1e-9) { float e = .006, sl = (ns((x + e) * 26., id * 7.) - ns((x - e) * 26., id * 7.)) * f1 + .5 * (ns((x + e) * 74., id * 13.) - ns((x - e) * 74., id * 13.)) * f2; normal = normalize(normal - B / l * sl * 1.1); } }`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vAO; reflectedLight.indirectSpecular *= vAO * vAO * .8; reflectedLight.directDiffuse *= mix(vec3(1.), vAO, .6); reflectedLight.directSpecular *= vAO * .8;');
  };
  m.customProgramCacheKey = () => 'toc'; return m;
}
const HAIR_VERT = `
uniform sampler2D tPos, tSide, tNrm; uniform float uK, uR, uPx;
attribute vec3 aOff; attribute float aIdx; attribute vec4 aRnd; attribute vec4 aFly; attribute vec3 aFly2;
varying vec3 vT, vN, vV; varying float vS, vAO, vQ;
vec4 at(sampler2D t, float q) { float f = clamp(q, 0., 1.) * (uK - 1.), i = min(floor(f), uK - 2.); int y = int(aIdx + .5); return mix(texelFetch(t, ivec2(int(i), y), 0), texelFetch(t, ivec2(int(i) + 1, y), 0), f - i); }
vec3 strand(float q, out vec3 n, out float ao) {
  vec4 g = at(tPos, q), s = at(tSide, q); vec3 nn = at(tNrm, q).xyz; n = nn; ao = g.w;
  float pr = .0074 * s.w * (1. - .18 * q) * (1. - pow(clamp((q - .55) / .45, 0., 1.), 1.6) * .86);
  vec3 p = mix(g.xyz + aOff, g.xyz + s.xyz * aRnd.x * pr + nn * (aRnd.y * .42 + .22) * pr, smoothstep(0., .16, q));
  return p + (aFly.xyz * .00065 * sin(q * 9. + aFly.w * 6.) + aFly2 * .0011 * pow(max(q, 1e-4), 1.3));
}
void hair(out vec4 mv) {
  float q = uv.y * aRnd.w; vec3 n, n2; float ao, a2; vec3 p = strand(q, n, ao), p2 = strand(q + .012, n2, a2);
  mv = modelViewMatrix * vec4(p, 1.); vec3 t = normalize((modelViewMatrix * vec4(p2 - p, 0.)).xyz + vec3(1e-7));
  bool ortho = projectionMatrix[3][3] > .5; vec3 v = ortho ? vec3(0., 0., 1.) : normalize(-mv.xyz);
  float r = uR * (1. - .75 * pow(clamp((uv.y - .6) / .4, 0., 1.), 1.5)); if (!ortho) r = max(r, uPx * -mv.z);
  mv.xyz += normalize(cross(t, v) + vec3(1e-7)) * r * (uv.x * 2. - 1.);
  vT = t; vN = normalize((modelViewMatrix * vec4(n, 0.)).xyz); vV = v; vS = aRnd.z; vAO = ao; vQ = q;
}`;
const hairMat = u => new THREE.ShaderMaterial({
  uniforms: u, side: THREE.DoubleSide,
  vertexShader: HAIR_VERT + 'void main() { vec4 mv; hair(mv); gl_Position = projectionMatrix * mv; }',
  fragmentShader: `
uniform vec3 uL[4], uLc[4], uAmb, uGnd; uniform vec3 uUp; varying vec3 vT, vN, vV; varying float vS, vAO, vQ;
void main() {
  vec3 T = normalize(vT), N = normalize(vN), V = normalize(vV), c0 = vec3(.045, .050, .050), c1 = vec3(.125, .139, .135), c2 = vec3(.40, .43, .415);
  vec3 c = vS < .5 ? mix(c0, c1, vS * 2.) : mix(c1, c2, vS * 2. - 1.); float ao = mix(.30, 1., vAO), tip = smoothstep(.62, .95, vQ); ao = mix(ao, 1., .7 * tip) * mix(.62, 1., smoothstep(.0, .22, vQ));
  vec3 o = c * mix(uGnd, uAmb, mix(dot(N, uUp) * .5 + .5, .9, tip)) * ao;   // đuôi tóc mảnh, sáng lọt qua: không để thành que đen
  for (int i = 0; i < 4; i++) {
    vec3 L = uL[i], H = normalize(L + V); float tl = dot(T, L), th = dot(T, H), sl = sqrt(max(0., 1. - tl * tl)), w = mix(clamp(dot(N, L) * .65 + .35, 0., 1.), .75, .7 * tip);
    float s1 = pow(sqrt(max(0., 1. - pow(th + .06, 2.))), 90.), s2 = pow(sqrt(max(0., 1. - pow(th - .10, 2.))), 18.);
    o += uLc[i] * w * ao * (c * sl * .62 + vec3(.95, 1., .98) * s1 * .16 * (.4 + vS) + c * s2 * .55);
  }
  gl_FragColor = vec4(o, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
const hairDepth = u => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: HAIR_VERT + 'varying vec2 vZ; void main() { vec4 mv; hair(mv); gl_Position = projectionMatrix * mv; vZ = gl_Position.zw; }', fragmentShader: '#include <packing>\nvarying vec2 vZ; void main() { gl_FragColor = packDepthToRGBA(.5 * vZ.x / vZ.y + .5); }' });

function makeHair(buf, count) {
  const nh = new DataView(buf).getUint32(0, true), h = new Float32Array(buf, 4, nh), [ng, K, nr, lim, ol] = h, M = h.subarray(8, 24), wd = h.subarray(24, 24 + ng), gs = h.subarray(24 + ng, 24 + 2 * ng);
  const o1 = 4 + nh * 4, G = new Int16Array(buf, o1, ng * K * 4), RT = new Int16Array(buf, o1 + G.byteLength, nr * 4), n = Math.min(count, nr), pos = new Float32Array(ng * K * 4), side = new Float32Array(ng * K * 4), nrm = new Float32Array(ng * K * 4);
  for (let i = 0; i < ng * K; i++) { for (let c = 0; c < 3; c++) pos[i * 4 + c] = G[i * 4 + c] / 32767 * lim; pos[i * 4 + 3] = G[i * 4 + 3] / 32767; }
  const d = new THREE.Vector3(), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (let g = 0; g < ng; g++) for (let k = 0; k < K; k++) {   // hệ trục của lọn: dọc lọn, hướng ra ngoài, ngang
    const i = (g * K + k) * 4, a = (g * K + Math.max(0, k - 1)) * 4, b = (g * K + Math.min(K - 1, k + 1)) * 4;
    d.set(pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]).normalize(); p.set(pos[i], pos[i + 1], pos[i + 2]); p.addScaledVector(d, -p.dot(d)).normalize(); s.crossVectors(d, p);
    side.set([s.x, s.y, s.z, wd[g]], i); nrm.set([p.x, p.y, p.z, 0], i);
  }
  const tex = a => { const t = new THREE.DataTexture(a, K, ng, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  let seed = 7; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
  const off = new Float32Array(n * 3), idx = new Float32Array(n), r4 = new Float32Array(n * 4), f1 = new Float32Array(n * 4), f2 = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const g = RT[i * 4]; idx[i] = g; for (let c = 0; c < 3; c++) off[i * 3 + c] = RT[i * 4 + 1 + c] / 32767 * ol;
    const rr = Math.sqrt(rnd()), a = 6.2832 * rnd(), x = rr * Math.cos(a), fly = rnd() < .07 ? 1.6 + 2.6 * rnd() : .8;
    r4.set([x, rr * Math.sin(a), Math.min(1, gs[g] * .52 + (.5 + .5 * Math.sin(x * 7 + g * 1.7)) * .26 + rnd() * .22), .78 + .22 * rnd()], i * 4); f1.set([gauss() * fly, gauss() * fly, gauss() * fly, rnd()], i * 4); f2.set([gauss() * fly, gauss() * fly, gauss() * fly], i * 3);
  }
  const SEG = 18, geo = new THREE.InstancedBufferGeometry(), uv = [], ix = []; for (let j = 0; j <= SEG; j++) uv.push(0, j / SEG, 1, j / SEG); for (let j = 0; j < SEG; j++) { const a = j * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setIndex(ix); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(uv.length / 2 * 3), 3));
  for (const [k, a, c] of [['aOff', off, 3], ['aIdx', idx, 1], ['aRnd', r4, 4], ['aFly', f1, 4], ['aFly2', f2, 3]]) geo.setAttribute(k, new THREE.InstancedBufferAttribute(a, c)); geo.instanceCount = n;
  const u = { tPos: { value: tex(pos) }, tSide: { value: tex(side) }, tNrm: { value: tex(nrm) }, uK: { value: K }, uR: { value: .0001 * Math.min(3.2, 62000 / n * .72) }, uPx: { value: 0 }, uL: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uLc: { value: [0, 1, 2, 3].map(() => new THREE.Color()) }, uAmb: { value: new THREE.Color() }, uGnd: { value: new THREE.Color() }, uUp: { value: new THREE.Vector3() } };
  const mesh = new THREE.Mesh(geo, hairMat(u)); mesh.customDepthMaterial = hairDepth(u); mesh.frustumCulled = false; mesh.castShadow = true; mesh.matrixAutoUpdate = false;
  mesh.matrix.set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1).multiply(new THREE.Matrix4().set(...M)).multiply(new THREE.Matrix4().makeTranslation(h[5], h[6], h[7])); return { mesh, u, max: n };
}

/* ---- dây đàn cổ: căng song song, nhìn ngang thì các sợi sát nhau hơn một điểm ảnh và sinh vân lạ, nên mờ dần theo khoảng cách sợi trên màn hình ---- */
const WPX = { value: 800 };
function wires(m) {
  m.transparent = true; m.onBeforeCompile = s => {
    s.uniforms.uPx = WPX; s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vZ;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZ = position.z;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uPx; varying float vZ;\nvoid main() {').replace('#include <opaque_fragment>', 'float gap = .0165 * abs(dot(normalize(vViewPosition), (viewMatrix * vec4(0., 1., 0., 0.)).xyz)) * uPx / vViewPosition.z; diffuseColor.a *= mix(1., smoothstep(1.4, 5., gap) * mix(.28, 1., smoothstep(.45, 1.3, .0012 * uPx / vViewPosition.z)), step(.443, vZ));\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'day'; return m;
}

// canvas trải khắp nền trang; pad là khung nhận thao tác, cũng là chỗ cây đàn nằm: máy quay tính theo pad rồi nới tầm nhìn ra hết canvas
export async function createBeethoven(canvas, { base = new URL('../assets/lab/beethoven/', import.meta.url).href, small = false, pad = canvas, day = false, onframe, onnear } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); let cap = Math.min(2, devicePixelRatio || 1), dpr = cap;
  renderer.setPixelRatio(dpr); renderer.toneMapping = THREE.CustomToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.debug.checkShaderErrors = false;
  const scene = new THREE.Scene(), yen = nhip(small);
  const big = !small && renderer.capabilities.maxTextureSize >= 4096, TL = new THREE.TextureLoader(), draco = new DRACOLoader().setDecoderPath(DRACO), gl = new GLTFLoader().setDRACOLoader(draco);
  const tx = async (f, srgb, flip = false) => { const t = await again(() => TL.loadAsync(base + f)); t.flipY = flip; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  const [gltf, hairBuf, tSkin, tEye, tWood, tWoodAO, tHand, tBump, snow] = await Promise.all([again(() => gl.loadAsync(base + 'model.glb')), again(() => fetch(base + 'hair.bin').then(r => { if (!r.ok) throw new Error('hair ' + r.status); return r.arrayBuffer(); })), tx('skin.webp', true), tx('eye.webp', true), tx(big ? 'wood.webp' : 'wood-2k.webp', true), tx('wood-ao.webp', false), tx(small ? 'hand-1k.webp' : 'hand.webp', true), tx(small ? 'hand-bump-1k.webp' : 'hand-bump.webp', false), again(() => makeSnow({ renderer, scene, gl, tx, base, small, yen, tall: pad.clientWidth < pad.clientHeight }))]); draco.dispose(); await yen();

  /* ---- vật liệu ---- */
  const S = THREE.MeshStandardMaterial, P = THREE.MeshPhysicalMaterial, D2 = THREE.DoubleSide, mats = {};
  const make = {
    'Tóc khối': locksMat,
    'Gỗ gụ': () => calm(new P({ map: tWood, color: lin(1.55, 1.50, 1.40), aoMap: tWoodAO, roughness: .34, clearcoat: .8, clearcoatRoughness: .07, side: D2 })),
    'Da mặt': () => withAO(new S({ map: tSkin, color: lin(1.38, 1.17, 1.04), roughness: .47 }), 'vec3(.26, .46, .54)', .12, true), 'Da tay': () => relief(soft(withAO(new S({ map: tHand, roughness: 1 }), 'vec3(.40, .62, .70)', .25, true), .022, .30, small ? 14 : 28), tBump),
    'Mắt': () => withAO(new P({ map: tEye, color: lin(1.9, 1.8, 1.7), roughness: .10, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.4 }), 'vec3(.22)', .10), 'Da giày': o => withAO(new P({ color: o.color, roughness: .30, clearcoat: .4, clearcoatRoughness: .1 })),
    'Vải áo khoác': () => dusted(withAO(new S({ roughness: .92, side: D2 }), 'vec3(.8)')), 'Vải quần': () => withAO(new S({ roughness: .94, side: D2 }), 'vec3(.8)'), 'Lụa đỏ': o => withAO(new S({ color: o.color, roughness: .52, side: D2 }), 'vec3(.95)', .65, false, '.30'), 'Chỉ': () => withAO(new S({ roughness: .85 })),
    'Lông mày web': () => new S({ color: lin(.125, .104, .086), roughness: .7 }), 'Lông mi web': () => new S({ color: lin(.085, .060, .045), roughness: .7 })
  };
  make['Đồng thau'] = () => new S({ color: lin(.80, .56, .22), roughness: .36, metalness: .85 });   // bịt chân nhỏ sát sàn: bóng khe làm đồng đen thui nên bỏ
  make['Dây thép'] = make['Dây đồng'] = o => wires(new S({ color: o.color, roughness: .30, metalness: 1 }));
  make['Phím ngà'] = () => withAO(new S({ color: lin(.93, .87, .73), roughness: .34 }));   // phím ngắn bọc xương
  make['Phím mun'] = o => withAO(new P({ color: o.color, roughness: .42, specularIntensity: .42 }));   // phím dài gỗ mun: bớt loá để không trông như phím trắng
  gltf.scene.traverse(o => {
    if (!o.isMesh) return; const src = o.material, k = src.name.normalize('NFC'), b = BITS[k] || [.5, .5, .5, .6, 0]; src.color = lin(b[0], b[1], b[2]);
    o.material = mats[k] ||= (make[k] ? make[k](src) : withAO(new S({ color: src.color, roughness: b[3], metalness: b[4], side: D2 }))); if (/^Phím/.test(k) && !o.material.userData.soft) { o.material.userData.soft = true; soft(o.material, .012, .0, small ? 12 : 24); } o.material.name = k; o.castShadow = !/Lông|Mực|^Dây/.test(k); o.receiveShadow = true;
  });
  scene.add(gltf.scene);
  await yen(); const hair = makeHair(hairBuf, small ? 11000 : 24000); scene.add(hair.mesh);
  const still = matchMedia('(prefers-reduced-motion: reduce)'); let player = null; try { player = makePlayer(gltf.scene, { mats, hair: hair.mesh, tips: TIPS, calm: still.matches }); } catch (e) { console.warn('3D', e); }   // thiếu xương thì vẫn xem được, chỉ không cử động
  const hair0 = hair.mesh.matrix.clone().invert();   // đốm tuyết trên tóc đi theo đầu

  /* ---- đèn: đứng yên theo mô hình nên bóng chỉ cần tính một lần ---- */
  const sun = (c, x, y, z) => { const l = new THREE.DirectionalLight(c, 1); l.position.set(x, y, z); l.target.position.set(0, .9, .6); scene.add(l, l.target); return l; };
  const at = (c, n) => { const d = snow.from(n).setLength(6); return sun(c, d.x, d.y + .9, d.z + .6); }, key = at(lin(1, 1, 1), 'Trăng'), fill = at(lin(1, 1, 1), 'Viền'), front = sun(lin(1, 1, 1), -1.6, 1.7, 1.9), keyAt = [key.position.clone(), new THREE.Vector3(...SUN).setLength(6).add(new THREE.Vector3(0, .9, .6))], fillAt = [fill.position.clone(), new THREE.Vector3(-3.4, 5.6, -1.6)];
  key.castShadow = true; key.shadow.mapSize.setScalar(big ? 4096 : 2048); Object.assign(key.shadow.camera, { left: -1.95, right: 1.95, top: 1.95, bottom: -1.95, near: 3, far: 10 }); key.shadow.bias = -.0004; key.shadow.normalBias = .006; key.shadow.radius = 5;
  const lampDir = snow.lamp.clone().sub(new THREE.Vector3(-.02, 1.16, -.24)), lampK = lampDir.length() ** -1.3; lampDir.normalize();   // tóc chỉ biết đèn chiếu thẳng: coi đèn lồng như một hướng sáng từ dưới lên

  const cam = new THREE.PerspectiveCamera(29, 4 / 3, .06, 140), ctl = new OrbitControls(cam, pad); pad.style.touchAction = 'pan-y';   // vuốt dọc vẫn cuộn trang, vuốt ngang xoay mô hình
  Object.assign(ctl, { enableDamping: true, dampingFactor: .09, rotateSpeed: .75, zoomToCursor: true, minDistance: .38, maxDistance: 6.2, minPolarAngle: .02, touches: { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN } });
  let raf = 0, fly = null, slow = 0, frames = 0, last = 0, media = null, moving = false, seen = true, clock = 0, shown = 0, stir = true; const v3 = a => new THREE.Vector3(...a), ask = () => { raf ||= requestAnimationFrame(tick); };
  // nhìn cả cây đàn thì tự lùi vừa đủ để góc nắp không bị cụt; đã phóng to thì thôi
  const hull = [], R0 = v3(HOME.pos).distanceTo(v3(HOME.at)); gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(o => { if (!o.isMesh || !/Gỗ|Vải|Da giày/.test(o.material.name)) return; const p = o.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 260)); for (let i = 0; i < p.count; i += st) hull.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); });
  const q = new THREE.Vector3(), pv = new THREE.Matrix4(), box = { w: 1, h: 1, x: 0, y: 0, cw: 1, ch: 1 }; let near = -1;
  function fit() {
    cam.updateMatrixWorld(); const w = THREE.MathUtils.smoothstep(cam.position.distanceTo(ctl.target) / R0, .80, .97); let z = 1;
    if (w > 0) { cam.zoom = 1; cam.updateProjectionMatrix(); pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); let m = 0; for (const p of hull) { q.copy(p).applyMatrix4(pv); m = Math.max(m, Math.abs(q.x), Math.abs(q.y)); } z = 1 + (Math.max(.56, Math.min(1, .90 / m)) - 1) * w; }
    if (cam.zoom !== z) { cam.zoom = z; cam.updateProjectionMatrix(); }
    const n = Math.round(50 * (1 - THREE.MathUtils.smoothstep(cam.position.distanceTo(ctl.target) / R0, .50, .88))) / 50; if (n !== near) onnear?.(near = n);   // nhìn gần: trang che bớt phần hình lấn lên chữ
  }
  function draw() {
    fit(); const PH = box.h * dpr; WPX.value = PH * .5 * cam.projectionMatrix.elements[5]; const u = hair.u; front.position.copy(cam.position).sub(ctl.target).normalize().multiplyScalar(4).add(front.target.position); front.position.y += 1.6;   // đèn phụ đi theo góc nhìn, để mặt nào cũng đủ sáng
    [key, fill, front].forEach((l, i) => { u.uL.value[i].copy(l.position).sub(l.target.position).normalize().transformDirection(cam.matrixWorldInverse); u.uLc.value[i].copy(l.color).multiplyScalar(l.intensity); }); u.uL.value[3].copy(lampDir).transformDirection(cam.matrixWorldInverse); u.uLc.value[3].copy(snow.fire.color).multiplyScalar(snow.fire.intensity * lampK * .8);
    u.uUp.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); snow.flecks.matrix.multiplyMatrices(hair.mesh.matrix, hair0); snow.flecks.matrixWorldNeedsUpdate = true; snow.update(clock, cam, ctl.target, PH); u.uPx.value = .42 * 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / (PH || 1);
    cam.setViewOffset(box.w, box.h, -box.x, -box.y, box.cw, box.ch); renderer.render(scene, cam); cam.clearViewOffset(); onframe?.();
  }
  function tick(t) {
    raf = 0; const snowing = seen && !still.matches, playing = !!(media && !media.paused); const lazy = snowing && !playing && !fly && !stir; if (lazy && t - shown < (small ? 30 : 14)) return ask();   // chỉ có tuyết và mây: không cần vẽ quá 60 hình một giây, máy nhỏ thì 30
    if (snowing) clock += Math.min(.1, (t - shown) / 1000); shown = t; stir = false; let go = false; const alive = !!(player && seen && player.step(t, media)); if (alive) { renderer.shadowMap.needsUpdate = true; moving = true; } else if (moving) { renderer.shadowMap.needsUpdate = true; moving = false; }
    if (fly) { const k = Math.min(1, (t - fly.t0) / fly.ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; ctl.target.lerpVectors(fly.a0, fly.a1, e); const sp = new THREE.Spherical(THREE.MathUtils.lerp(fly.s0.radius, fly.s1.radius, e), THREE.MathUtils.lerp(fly.s0.phi, fly.s1.phi, e), fly.s0.theta + fly.dth * e); cam.position.setFromSpherical(sp).add(ctl.target); cam.lookAt(ctl.target); go = k < 1; if (!go) { fly = null; ctl.enabled = true; ctl.update(); } }
    else { ctl.target.clamp(LO, HI); ctl.maxPolarAngle = Math.acos(Math.max(-1, Math.min(1, (.16 - ctl.target.y) / cam.position.distanceTo(ctl.target)))); go = ctl.update(); }   // không chui xuống dưới tuyết
    stir = go; draw(); go ||= alive || snowing;
    if (go && last && t - last < 400) { frames++; slow += t - last; if (frames === 24) { if (slow / 24 > (small ? 45 : 34) && quality()) { } frames = slow = 0; } } last = go ? t : 0; if (go) ask();
  }
  const open = () => pad.clientWidth < pad.clientHeight ? TALL : HOME;
  const LO = v3([-.75, .1, -.75]), HI = v3([.75, 1.55, 1.9]);
  function quality() { if (hair.mesh.geometry.instanceCount > 9000) { hair.mesh.geometry.instanceCount = Math.round(hair.mesh.geometry.instanceCount * .6); hair.u.uR.value *= 1.45; return true; } if (cap > 1) { cap = Math.max(1, Math.min(cap, dpr) * .75); resize(); return true; } return false; }   // máy yếu: bớt sợi tóc, rồi bớt độ nét
  function to(view, ms = 900) {
    const a1 = v3(view.at), p1 = v3(view.pos); if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 1; const s0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), s1 = new THREE.Spherical().setFromVector3(p1.sub(a1)); let dth = (s1.theta - s0.theta) % (2 * Math.PI); if (dth > Math.PI) dth -= 2 * Math.PI; if (dth < -Math.PI) dth += 2 * Math.PI;
    ctl.enabled = false; fly = { a0: ctl.target.clone(), a1, s0, s1, dth, t0: performance.now(), ms }; ask();
  }
  function resize() {
    const p = pad.getBoundingClientRect(), c = canvas.getBoundingClientRect(); if (!p.width || !p.height || !c.width || !c.height) return;
    Object.assign(box, { w: p.width, h: p.height, x: p.left - c.left, y: p.top - c.top, cw: c.width, ch: c.height }); dpr = Math.min(cap, Math.sqrt((small ? 2.4e6 : 5.6e6) / (c.width * c.height))); renderer.setPixelRatio(dpr); renderer.setSize(c.width, c.height, false); cam.aspect = p.width / p.height; cam.updateProjectionMatrix(); draw(); ask();
  }
  let sunny = day, want = day;
  function dress(d) {
    const t = LOOKS[d ? 'day' : 'night'], i = d ? 1 : 0; sunny = d; snow.look(d); mats['Gỗ gụ'].color.copy(t.wood); mats['Vải áo khoác'].color.copy(t.coat); mats['Vải quần'].color.copy(t.pants); mats['Chỉ'].color.copy(t.thread); for (const m of Object.values(mats)) m.envMapIntensity = t.env * (/^Vải (áo|quần)/.test(m.name) ? .55 : 1);
    SKIN.value = t.skin; BOUNCE.value.copy(t.bounce); key.color.copy(t.keyc); key.intensity = t.key; key.position.copy(keyAt[i]); fill.color.copy(t.fillc); fill.intensity = t.fill; fill.position.copy(fillAt[i]); front.color.copy(t.facec); front.intensity = t.face; snow.fire.userData.i = t.lamp;
    renderer.toneMappingExposure = t.exposure; hair.u.uAmb.value.copy(t.amb); hair.u.uGnd.value.copy(t.gnd); renderer.shadowMap.needsUpdate = true;
  }
  // đổi giao diện: ảnh đã có sẵn thì đổi và vẽ ngay trong lúc gọi, để hiệu ứng chuyển sáng tối của trang chụp đúng cảnh mới
  const theme = d => { want = d; const p = snow.ready(d), go = () => { if (want !== d || sunny === d) return; dress(d); draw(); ask(); }; if (p.done) go(); else p.then(go).catch(e => console.warn('3D', e)); return p; };
  await again(() => snow.ready(day)); dress(day);
  // trước khung hình đầu: nạp từng ảnh một lên card hình, rồi để card hình soạn vật liệu ở nền. Làm dồn vào khung đầu thì trang đứng hình một nhịp
  const anh = new Set([tSkin, tEye, tWood, tWoodAO, tHand, tBump]); scene.traverse(o => { for (const u of Object.values(o.material?.uniforms || {})) if (u.value?.isTexture && u.value.image && !u.value.isRenderTargetTexture) anh.add(u.value); });
  for (const t of anh) { try { await t.image.decode(); } catch (e) { } await yen(); renderer.initTexture(t); }
  await yen(); try { await renderer.compileAsync(scene, cam); } catch (e) { console.warn('3D', e); } await yen();
  const turn = (az, pol) => { const s = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)); s.theta += az; s.phi = Math.max(.02, Math.min(Math.PI - .02, s.phi + pol)); cam.position.setFromSpherical(s).add(ctl.target); cam.lookAt(ctl.target); ask(); };
  const zoom = k => { const v = cam.position.clone().sub(ctl.target), r = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, v.length() * k)); to({ pos: v.setLength(r).add(ctl.target).toArray(), at: ctl.target.toArray() }, 260); };
  const follow = el => { media = el; for (const e of ['play', 'playing', 'seeked', 'pause', 'ended']) el.addEventListener(e, ask); ask(); };
  const score = notes => { if (!player) return; const s = notes && notes.length ? plan(notes) : null; player.set(s); ask(); };   // notes: [[giây, [[phím, mạnh 0..1], ...]], ...]
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) ask(); }).observe(canvas);   // cuộn khỏi màn hình thì thôi vẽ
  ctl.addEventListener('change', ask); ctl.addEventListener('start', () => { stir = true; ask(); }); still.addEventListener('change', ask); { const h = open(); cam.position.set(...h.pos); ctl.target.set(...h.at); } ctl.update(); resize(); { const ro = new ResizeObserver(resize); ro.observe(canvas); if (pad !== canvas) ro.observe(pad); } cancelAnimationFrame(raf); raf = 0; draw(); ask();
  return { THREE, yen, renderer, scene, cam, ctl, hair, mats, snow, theme, dress, LOOKS, preload: d => snow.ready(d), sunny: () => sunny, lights: { key, fill, front }, turn, zoom, home: () => to(open()), face: () => to(FACE), hands: () => to(HANDS), follow, score, unpack, player, draw, info: () => ({ tris: renderer.info.render.triangles, calls: renderer.info.render.calls, strands: hair.mesh.geometry.instanceCount, dpr }) };
}

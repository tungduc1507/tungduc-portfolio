/* Khung cảnh quanh cây đàn, trải ra làm nền trang. Giao diện tối: trời đen, trăng khuyết, tuyết rơi thưa, đèn lồng, cùng tông với bìa ngoài Home.
   Giao diện sáng: trời nắng có mây trôi, nền tuyết trắng tan vào nền trang (scripts/bia_tuyet.py --den [--ngay] --web xuất ra).
   Ánh sáng và bóng trên nền tuyết nướng sẵn trong snow.webp, snow-day.webp; mây tính sẵn trong sky.webp (nửa trên là sáng tối, nửa dưới là độ dày). */
import * as THREE from 'three';

const V3 = THREE.Vector3, FOG = 'const vec3 FOG = vec3(.0010, .0011, .0014);', OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n', PAGE = 'gl_FragColor.rgb = max(gl_FragColor.rgb, vec3(.0392));\n';
const NOISE = `float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
/* trăng khuyết là quả cầu được chiếu từ phía sau: uR, uU là trục ngang và dọc của mặt trăng, MR là bán kính góc */
const SKY = `${FOG} ${NOISE} uniform vec3 uMoon, uR, uU;
vec3 sky(vec3 d) {
  const float MR = .0300; vec2 m = vec2(dot(d, uR), dot(d, uU)) / MR; float r2 = dot(m, m), ang = acos(min(dot(d, uMoon), .9999999)), w = fwidth(r2);
  float lit = m.x * .831 - m.y * .312 - .46 * sqrt(max(0., 1. - r2)), disc = (1. - smoothstep(1. - w, 1. + w, r2)) * step(.5, dot(d, uMoon)), face = .55 + .45 * smoothstep(.36, .64, n3(d * 150.) * .65 + n3(d * 340.) * .35);
  return FOG + vec3(.016, .018, .022) * pow(1. - smoothstep(0., .1745, ang), 2.8) + vec3(2.5, 2.5, 2.4) * disc * (smoothstep(0., .30, lit) * face + .0004);
}`;
const FULL = 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); }';
const dome = (uniforms, body) => new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms, vertexShader: FULL, fragmentShader: `varying vec3 vD; ${body}` }));
/* thứ mà gỗ bóng và da giày soi vào: bốn tấm đèn mềm đặt đúng chỗ các đèn trong Blender, trên nền gần đen, và tuyết mờ ở dưới */
const ROOM = `uniform vec3 uA, uB, uC, uD; float tam(vec3 d, vec3 l, float a, float b) { return smoothstep(b, a, dot(d, normalize(l))); }
void main() { vec3 d = normalize(vD); gl_FragColor = vec4(vec3(.010, .012, .016) + vec3(.030, .034, .042) * smoothstep(.05, -.6, d.y) + vec3(.66, .79, 1.) * 3.2 * tam(d, uA, .985, .86) + vec3(.70, .82, 1.) * 2.0 * tam(d, uB, .98, .82) + vec3(.74, .84, 1.) * .34 * tam(d, uC, .97, .70) + vec3(.95, .93, .92) * .55 * tam(d, uD, .97, .72), 1.); }`;

/* trời nắng: màu ghi thẳng ra màn hình (không qua bước nén sáng) để chân trời trùng khít màu nền trang */
export const SUN = [-.4172, .6148, .6687];
const DAY = `uniform sampler2D tSky; uniform float uT; const vec3 HZ = vec3(.985, .992, 1.), SUN = vec3(${SUN});
vec3 day(vec3 d) {
  float e = max(d.y, 0.), y = clamp(pow(asin(min(e, 1.)) / 1.0472, .6), .002, .998), u = atan(d.z, d.x) / 6.2831853 + .5 + uT * .00016, mu = max(0., dot(d, SUN));
  vec3 c = mix(mix(HZ, vec3(.735, .865, .985), smoothstep(0., .20, e)), vec3(.42, .665, .935), smoothstep(.12, .62, e)); c = mix(c, vec3(1., .985, .945), min(1., .34 * pow(mu, 7.) + .62 * pow(mu, 130.) + smoothstep(.99965, .9998, mu)));
  float s = texture2D(tSky, vec2(u, .5 + .5 * y)).r * 1.1, a = texture2D(tSky, vec2(u, .5 * y)).r * smoothstep(.0, .03, e); return mix(c, mix(vec3(.66, .74, .86), vec3(1., .998, .99), smoothstep(.16, .98, s)), a);
}`;

/* tuyết bám mỏng trên mặt hướng lên của vải: vân bám theo dáng nghỉ nên không trôi khi người cử động */
export const SNOWY = { value: 1 };   // 0: trời nắng, áo không bám tuyết
export function dusted(m) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    old(s, r); s.uniforms.uSnowy = SNOWY; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vR0, vN0;\nvoid main() { vR0 = position; vN0 = normal;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vR0, vN0; uniform float uSnowy; ${NOISE}\nvoid main() {`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
if (uSnowy > .5) { float up = smoothstep(.38, .98, normalize(vN0).y) * smoothstep(.93, 1.06, vR0.y), d = up * smoothstep(.12, .85, n3(vR0 * 26.) * .55 + n3(vR0 * 64.) * .45 + up * .28 - .12), px = length(fwidth(vR0));   // d: chỗ dày chỗ mỏng, mép tan dần
  float g = n3(vR0 * 620.) * .55 + n3(vR0 * 1500.) * .45, hat = smoothstep(.98 - d * .62, 1.16 - d * .62, g + .25) * smoothstep(.02, .16, d); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .84, .93), mix(hat, d * .60, smoothstep(.0006, .0022, px)) * .92); }`);
  };
  m.customProgramCacheKey = () => key + 'tuyet'; return m;
}

const MOON = [.838, .077, -.545], MOON_TALL = [.800, .125, -.600];   // chỗ trăng trên trời, canh cho vừa khoảng trống giữa đầu ông và nắp đàn ở góc mở đầu
export async function makeSnow({ renderer, scene, gl, tx, base, small, tall }) {
  const [gltf, info] = await Promise.all([gl.loadAsync(base + 'scene.glb'), fetch(base + 'scene.json').then(r => { if (!r.ok) throw new Error('scene ' + r.status); return r.json(); })]);

  const moon = new V3(...(tall ? MOON_TALL : MOON)).normalize(), side = new V3().crossVectors(moon, new V3(0, 1, 0)).normalize(), up = new V3().crossVectors(side, moon), mid = new V3(0, .8, .5), from = n => new V3(...info.anh[n]).sub(mid), lamp = new V3(...info.den), M = {}; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(o => { if (o.isMesh) M[o.name.normalize('NFC').replace(/_/g, ' ')] = o; });
  const sky = dome({ uMoon: { value: moon }, uR: { value: side }, uU: { value: up } }, `${SKY} void main() { gl_FragColor = vec4(sky(normalize(vD)), 1.);${OUT}${PAGE}}`), blue = dome({ tSky: { value: null }, uT: { value: 0 } }, `${DAY} void main() { vec3 d = normalize(vD); gl_FragColor = vec4(d.y < 0. ? HZ : day(d) + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255., 1.); }`); blue.frustumCulled = false; blue.renderOrder = -20; scene.add(blue); sky.frustumCulled = false; sky.renderOrder = -20; scene.add(sky);
  const env = (uniforms, body) => { const s = new THREE.Scene(), e = dome(uniforms, body), pm = new THREE.PMREMGenerator(renderer); s.add(e); const t = pm.fromScene(s, .02, .1, 10).texture; pm.dispose(); e.geometry.dispose(); e.material.dispose(); return t; }, room = {};
  const envOf = d => room[d] ||= d ? env({ tSky: blue.material.uniforms.tSky, uT: { value: 0 } }, `${DAY} void main() { vec3 d = normalize(vD), c = d.y < 0. ? vec3(.76, .77, .79) : pow(day(d), vec3(2.2)) * 1.05; gl_FragColor = vec4(mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, .38), 1.); }`) : env({ uA: { value: from('Trăng') }, uB: { value: from('Viền') }, uC: { value: from('Trời') }, uD: { value: from('Mặt') } }, ROOM);

  /* ---- nền tuyết ---- */
  const ground = M['Nền'], VP = 'varying vec2 vU; varying vec3 vP; void main() { vU = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', HEAD = 'uniform sampler2D t; uniform float k; varying vec2 vU; varying vec3 vP;'; ground.renderOrder = -10; scene.add(ground);
  const dark = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: info.sang } }, vertexShader: VP, fragmentShader: `${HEAD} ${FOG} void main() { gl_FragColor = vec4(mix(texture2D(t, vU).rgb * k, FOG, smoothstep(.6, 3.5, length(vec2(vP.x, vP.z * .80 - .60)))), 1.);${OUT}${PAGE}}` });
  const light = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: info.sangngay } }, vertexShader: VP, fragmentShader: `${HEAD} void main() { vec3 c = pow(min(texture2D(t, vU).rgb * k * vec3(1.08, 1.06, 1.05), 1.), vec3(.4545)); gl_FragColor = vec4(mix(c, vec3(.985, .992, 1.), smoothstep(1.6, 8., length(vec2(vP.x, vP.z - .6)))), 1.); }` });

  /* ---- gờ tuyết trên đàn, đốm tuyết trên tóc, đèn lồng ---- */
  const S = THREE.MeshStandardMaterial, white = new S({ color: new THREE.Color().setRGB(.80, .85, .93, THREE.LinearSRGBColorSpace), roughness: .75, side: THREE.DoubleSide });
  const ridge = M['Gờ tuyết'], flecks = M['Đốm tóc']; ridge.material = flecks.material = white; ridge.receiveShadow = true; scene.add(ridge, flecks); flecks.matrixAutoUpdate = false; flecks.frustumCulled = false;
  const lantern = M['Đèn lồng'], candle = M['Nến'], flame = M['Ngọn lửa']; lantern.material = new S({ color: new THREE.Color().setRGB(.62, .40, .15, THREE.LinearSRGBColorSpace), roughness: .38, metalness: .85 }); candle.material = new S({ color: new THREE.Color().setRGB(.86, .74, .50, THREE.LinearSRGBColorSpace), roughness: .5, emissive: new THREE.Color(1, .42, .12), emissiveIntensity: .35 });
  flame.material = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(5, 2.4, .75, THREE.LinearSRGBColorSpace) }); scene.add(lantern, candle, flame); const f0 = flame.scale.clone();
  const fire = new THREE.PointLight(new THREE.Color().setRGB(1, .56, .24, THREE.LinearSRGBColorSpace), 1, 3.2, 1.3); fire.position.copy(lamp); scene.add(fire);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(.72, .72), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 v; void main() { v = position.xy; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy; p.z += .05; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float k; varying vec2 v; void main() { gl_FragColor = vec4(vec3(1., .60, .27) * .62 * k * pow(1. - smoothstep(0., .34, length(v)), 3.), 1.); }' })); glow.position.copy(lamp); glow.renderOrder = 5; scene.add(glow);

  /* ---- tuyết rơi: hộp 16 x 7,5 x 16 mét quanh cây đàn, mỗi bông rơi hết hộp thì quay lại từ trên; bông ở gần nhoè ra như ngoài tiêu cự ---- */
  const N = small ? 2900 : 6600, a = new Float32Array(N * 3), b = new Float32Array(N * 4), g = new THREE.BufferGeometry(); let seed = 11; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < N; i++) { a.set([rnd() * 16, rnd() * 7.5, rnd() * 16], i * 3); b.set([.0022 + .0034 * rnd() * rnd(), .55 + .5 * rnd(), 6.283 * rnd(), .03 + .10 * rnd()], i * 4); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('b', new THREE.BufferAttribute(b, 4));
  const U = { uT: { value: 0 }, uPx: { value: 600 }, uF: { value: 4.4 }, uLamp: { value: lamp } };
  const flakes = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: `uniform float uT, uPx, uF; uniform vec3 uLamp; attribute vec4 b; varying float vA; varying vec3 vC;
void main() {
  vec3 p = position; p.y = mod(p.y - uT * b.y, 7.5); float k = p.y / 7.5; p.x = mod(p.x + uT * .16 + b.w * sin(uT * .9 + b.z), 16.) - 8.; p.z = mod(p.z + uT * .05 + b.w * sin(uT * .7 + b.z * 2.3), 16.) - 7.4;
  vec4 v = viewMatrix * vec4(p, 1.); float z = max(.05, -v.z), r = b.x * uPx / z, blur = uPx * .010 * abs(1. / z - 1. / uF), R = max(.75, r + blur); gl_Position = projectionMatrix * v; gl_PointSize = 2. * R + 1.;
  vA = min(1., pow(r / R, 1.15) * 1.3) * smoothstep(.25, .7, z) * smoothstep(0., .04, k) * (1. - smoothstep(.93, 1., k)) * (1. - .75 * smoothstep(5., 13., z)); vec3 d = p - uLamp; vC = vec3(.40, .46, .56) + vec3(1., .52, .18) * .9 * exp(-dot(d, d) * 9.);
}`, fragmentShader: `varying float vA; varying vec3 vC; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC, vA * (1. - smoothstep(.45, 1., r)));${OUT}}` })); flakes.frustumCulled = false; flakes.renderOrder = 10; scene.add(flakes);

  /* ---- đổi ngày đêm: ảnh của giao diện nào thì lúc cần mới tải ---- */
  const night = [sky, ridge, flecks, lantern, candle, flame, glow, flakes], got = {};
  const ready = d => got[d] ||= (d ? Promise.all([tx(small ? 'snow-day-1k.webp' : 'snow-day.webp', true, false), tx(small || renderer.capabilities.maxTextureSize < 8192 ? 'sky-4k.webp' : 'sky.webp', false, true)]).then(([g, s]) => { s.wrapS = THREE.RepeatWrapping; s.generateMipmaps = false; s.minFilter = THREE.LinearFilter; s.anisotropy = 1; light.uniforms.t.value = g; blue.material.uniforms.tSky.value = s; }) : tx(small ? 'snow-1k.webp' : 'snow.webp', true, false).then(g => { dark.uniforms.t.value = g; })).then(() => { envOf(d); got[d].done = true; }).catch(e => { delete got[d]; throw e; });
  const look = d => { night.forEach(o => { o.visible = !d; }); blue.visible = d; ground.material = d ? light : dark; scene.environment = envOf(d); SNOWY.value = d ? 0 : 1; };
  return { moon, lamp, fire, from, flecks, ready, look, update(t, cam, target, h) {   // t: giây
    blue.position.copy(cam.position); blue.material.uniforms.uT.value = t;
    U.uT.value = t; U.uPx.value = h * .5 * cam.projectionMatrix.elements[5]; U.uF.value = cam.position.distanceTo(target); sky.position.copy(cam.position);
    const f = 1 + .07 * Math.sin(3.9 * t + .4) + .05 * Math.sin(8.6 * t + 1.9) + .035 * Math.sin(13.3 * t + .7); fire.intensity = fire.userData.i * f; glow.material.uniforms.k.value = f; flame.scale.set(f0.x, f0.y * (.92 + .10 * f * f), f0.z);
  } };
}

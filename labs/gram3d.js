/* Máy nghe đĩa than 3D: tải mô hình .glb dựng bằng Blender (blender/build_turntable.py) và dựng cảnh three.js.
   Dùng chung cho trang labs/turntable.html và cho video xem trước. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// hằng số khớp với blender/build_turntable.py (toạ độ Blender: x phải, y ra sau, z lên)
export const K = { C: [-.062, -.008], PIV: [.168, .098], LEN: .236, R0: .105, R1: .048, REST: .19 };

export async function createGram(canvas, { url, alpha = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = 1.3;
  const key = new THREE.DirectionalLight(0xfff1e0, 2.4); key.position.set(-.6, 1.6, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -.45, right: .45, top: .45, bottom: -.45, near: .2, far: 4 }); key.shadow.bias = -.0003; key.shadow.normalBias = .004; scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd0ff, .9); rim.position.set(1.2, .8, -1); scene.add(rim);
  const gltf = await new GLTFLoader().loadAsync(url); const model = gltf.scene; const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const box = new THREE.Box3().setFromObject(model), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()); model.position.sub(ctr);
  const radius = size.length() / 2;
  const cam = new THREE.PerspectiveCamera(28, 1, .05, 20);
  const parts = {}; ['Record', 'Arm', 'KnobPlay', 'KnobPitch'].forEach(n => parts[n] = model.getObjectByName(n));
  const armBase = parts.Arm.quaternion.clone(), armY0 = parts.Arm.position.y, swY0 = parts.KnobPlay.position.y;
  const tipYaw = rr => { const [cx, cy] = K.C, [px, py] = K.PIV, dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy), base = Math.atan2(dy, dx), ph = Math.acos(Math.max(-1, Math.min(1, (K.LEN * K.LEN + d * d - rr * rr) / (2 * K.LEN * d)))), sols = [base - ph, base + ph].map(a => [py + Math.sin(a) * K.LEN, a]); return sols.sort((a, b) => a[0] - b[0])[0][1]; };
  const yaw0 = tipYaw(K.R0);
  const api = {
    THREE, renderer, scene, cam, pivot, model, parts, size, K,
    view: { pos: [0, 0, 0], rot: [.62, -.5, 0], dist: 1 },
    resize(w, h) { renderer.setSize(w, h, false); cam.aspect = w / h; const vf = THREE.MathUtils.degToRad(cam.fov / 2), hf = Math.atan(Math.tan(vf) * cam.aspect), d = Math.max(radius / Math.sin(vf), radius / Math.sin(hf)) * .74 * api.view.dist; cam.position.set(0, 0, d); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); },
    applyView() { const v = api.view; pivot.position.set(v.pos[0], v.pos[1], v.pos[2]); pivot.rotation.set(v.rot[0], v.rot[1], v.rot[2], 'YXZ'); },
    setArm(p, lift = 0) { const rr = p == null ? K.REST : K.R0 + (K.R1 - K.R0) * Math.max(0, Math.min(1, p)); const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), tipYaw(rr) - yaw0); parts.Arm.quaternion.copy(q).multiply(armBase); parts.Arm.position.y = armY0 + lift * .012; },
    setSwitch(on) { parts.KnobPlay.position.y = swY0 - (on ? .0018 : 0); },
    armPoint(ndcX, ndcY) { const ray = new THREE.Raycaster(); ray.setFromCamera({ x: ndcX, y: ndcY }, cam); const wp = new THREE.Vector3(); parts.Arm.getWorldPosition(wp); const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0).applyQuaternion(pivot.quaternion), -new THREE.Vector3(0, 1, 0).applyQuaternion(pivot.quaternion).dot(wp)), hit = new THREE.Vector3(); if (!ray.ray.intersectPlane(plane, hit)) return null; const l = model.worldToLocal(hit.clone()); return Math.hypot(l.x - K.C[0], -l.z - K.C[1]); },
    pick(ndcX, ndcY) { const ray = new THREE.Raycaster(); ray.setFromCamera({ x: ndcX, y: ndcY }, cam); const hits = ray.intersectObject(model, true); for (const h of hits) { let o = h.object; while (o && o !== model) { if (['KnobPlay', 'KnobPitch', 'Arm', 'Record'].includes(o.name)) return o.name; o = o.parent; } } return null; },
    setCover(img) { if (parts.Record.userData.cover) parts.Record.remove(parts.Record.userData.cover); const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const m = new THREE.Mesh(new THREE.CircleGeometry(.0455, 48), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); m.rotation.x = -Math.PI / 2; m.position.y = .0297; m.receiveShadow = true; parts.Record.add(m); parts.Record.userData.cover = m; },
    render() { api.applyView(); renderer.render(scene, cam); }
  };
  printLabel(THREE, renderer, parts.Record);
  api.setArm(null, 1); return api;
}

/* Chữ in trên nhãn đĩa. Nhãn trong .glb chỉ là màu trơn, tròn đều, nên khi đĩa quay mắt không thấy gì chuyển động.
   Lớp mực trong suốt này (con của Record) quay cùng đĩa, giữ nguyên màu nhãn gốc; ảnh bìa tải lên nằm cao hơn và che nó. */
function printLabel(THREE, renderer, record) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = S / 2, ink = 'rgba(66,38,16,.88)';
  g.translate(R, R); g.fillStyle = ink; g.strokeStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const sans = '"Helvetica Neue", Helvetica, Arial, sans-serif', serif = 'Georgia, "Times New Roman", serif';
  const fit = (txt, font, px, maxW) => { g.font = font.replace('#', px); const w = g.measureText(txt).width; if (w > maxW) g.font = font.replace('#', Math.floor(px * maxW / w)); };
  // chữ chạy theo cung tròn: top = phía trên đọc xuôi, còn lại là phía dưới đọc xuôi
  const arc = (txt, r, px, font, top, spread) => {
    g.font = font.replace('#', px); const ws = [...txt].map(ch => g.measureText(ch).width + px * spread), tot = ws.reduce((a, b) => a + b, 0);
    let a = (top ? -Math.PI / 2 : Math.PI / 2) + (top ? -1 : 1) * tot / r / 2;
    for (let i = 0; i < ws.length; i++) { const step = ws[i] / r, m = a + (top ? 1 : -1) * step / 2; g.save(); g.rotate(m); g.translate(r, 0); g.rotate(top ? Math.PI / 2 : -Math.PI / 2); g.fillText([...txt][i], 0, 0); g.restore(); a += (top ? 1 : -1) * step; }
  };
  arc("TUNG DUC'S LAB", 330, 54, `700 #px ${sans}`, true, .32);
  arc('LUDWIG VAN BEETHOVEN · OP. 27 Nº 2', 345, 30, `500 #px ${sans}`, false, .22);
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 262, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 395, 0, Math.PI * 2); g.stroke();
  fit('Moonlight Sonata', `italic 400 #px ${serif}`, 64, 420); g.fillText('Moonlight Sonata', 0, -128);
  g.font = `700 96px ${sans}`; g.fillText('A', -150, 6);
  g.font = `600 52px ${sans}`; g.fillText('33⅓', 150, -4); g.font = `500 22px ${sans}`; g.fillText('RPM', 150, 38);
  g.font = `500 26px ${sans}`; g.fillText('STEREO · TD-1801', 0, 132);
  g.beginPath(); g.moveTo(-60, 92); g.lineTo(60, 92); g.lineWidth = 2; g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const m = new THREE.Mesh(new THREE.CircleGeometry(.0455, 64), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.name = 'LabelPrint'; m.rotation.x = -Math.PI / 2; m.position.y = .02955; m.receiveShadow = true; record.add(m); return m;
}

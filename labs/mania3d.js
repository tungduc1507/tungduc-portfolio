/* Loa di động tròn kiểu Devialet Mania: tải mô hình .glb dựng bằng Blender (blender/build_mania.py) và dựng cảnh three.js.
   API giống createGram (view, resize, pick, render) để trang turntable dùng chung bộ điều khiển; thêm setLevel() để mâm loa đập theo bass. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export async function createMania(canvas, { url, alpha = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = 1.1;
  const key = new THREE.DirectionalLight(0xfff1e0, 2.0); key.position.set(-.6, 1.6, 1.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: .2, far: 6 }); key.shadow.bias = -.0003; key.shadow.normalBias = .01; scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd0ff, .8); rim.position.set(1.2, .8, -1); scene.add(rim);
  const gltf = await new GLTFLoader().loadAsync(url); const model = gltf.scene; const pivot = new THREE.Group(); const pulse = new THREE.Group(); pulse.add(model); pivot.add(pulse); scene.add(pivot);
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const box = new THREE.Box3().setFromObject(model), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()); model.position.sub(ctr);
  const radius = size.length() / 2;
  const cam = new THREE.PerspectiveCamera(28, 1, .05, 30);
  const woofer = model.getObjectByName('Woofer'), w0 = woofer ? woofer.scale.clone() : null;
  let level = 0;
  const api = {
    THREE, renderer, scene, cam, pivot, model, size, parts: { Woofer: woofer },
    view: { pos: [0, 0, 0], rot: [.12, .55, 0], dist: 1.25 },
    resize(w, h) { renderer.setSize(w, h, false); cam.aspect = w / h; const vf = THREE.MathUtils.degToRad(cam.fov / 2), hf = Math.atan(Math.tan(vf) * cam.aspect), d = Math.max(radius / Math.sin(vf), radius / Math.sin(hf)) * .74 * api.view.dist; cam.position.set(0, 0, d); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); },
    applyView() { const v = api.view; pivot.position.set(v.pos[0], v.pos[1], v.pos[2]); pivot.rotation.set(v.rot[0], v.rot[1], v.rot[2], 'YXZ'); },
    /* chạm vào loa thì bật/tắt nhạc: trả về 'Record' để dùng chung nhánh với máy đĩa */
    pick(ndcX, ndcY) { const ray = new THREE.Raycaster(); ray.setFromCamera({ x: ndcX, y: ndcY }, cam); return ray.intersectObject(model, true).length ? 'Record' : null; },
    /* l: 0..1, năng lượng bass; mâm loa nhô ra và cả thân phập phồng rất nhẹ */
    setLevel(l) { level += (l - level) * .45; if (woofer) woofer.scale.set(w0.x * (1 + .025 * level), w0.y * (1 + .025 * level), w0.z * (1 + .55 * level)); const s = 1 + .012 * level; pulse.scale.set(s, s, s); },
    render() { api.applyView(); renderer.render(scene, cam); }
  };
  return api;
}

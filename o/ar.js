import * as THREE from 'three';
import { sobrat } from './scena3d.js';
const panel = document.getElementById('t'), txt = panel.querySelector('p'), kn = panel.querySelector('button'), canvas = document.getElementById('k');
const param = new URLSearchParams(location.search);
const skazat = s => { panel.className = s ? '' : 'net'; if (s) txt.textContent = s; };
const oshibka = (s, nadpis, delo) => { txt.textContent = s; kn.textContent = nadpis; kn.disabled = false; kn.removeAttribute('aria-busy'); kn.onclick = () => { kn.disabled = true; kn.setAttribute('aria-busy', 'true'); delo(); }; panel.className = 'oshibka'; };
const bezKamery = () => { location.search = param.has('den') ? `?prosmotr&den=${den}` : '?prosmotr'; };
const den = document.documentElement.dataset.den || param.get('den') || '1';
const { mir, kadr, teni, F } = sobrat(den);

if (param.has('prosmotr')) prosmotr(); else ar();

// касания: палец -> луч -> координаты открытки (мм)
function igra(camera, mozhno = () => true) {
  if (!F) return { kamera() {}, podskazka() {} };
  const luch = new THREE.Raycaster(), n = new THREE.Vector2(), v = new THREE.Vector3(), q = new THREE.Quaternion();
  let tronul = false, zhmu = false;
  const kamera = () => { camera.updateMatrixWorld(); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); mir.updateWorldMatrix(true, false);
    F.kam = mir.worldToLocal(camera.getWorldPosition(new THREE.Vector3())); F.povorot = mir.getWorldQuaternion(q).clone().invert().multiply(camera.getWorldQuaternion(new THREE.Quaternion())); };
  F.ekran = p => { v.copy(p); mir.localToWorld(v).project(camera); return { x:(v.x+1)/2*innerWidth, y:(1-v.y)/2*innerHeight, vidno:v.z < 1 }; };
  const sobytie = (e, vid) => { if (!mozhno()) return; kamera(); n.set(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2); luch.setFromCamera(n, camera);
    const o = mir.worldToLocal(luch.ray.origin.clone()), d = mir.worldToLocal(luch.ray.origin.clone().add(luch.ray.direction)).sub(o).normalize();
    const pol = (y = .5) => { const k = (y-o.y)/d.y; return k > 0 ? o.clone().addScaledVector(d, k) : null; }, stena = z => { const k = (z-o.z)/d.z; return k > 0 ? o.clone().addScaledVector(d, k) : null; };
    F.kasanie({ vid, x:e.clientX, y:e.clientY, pol, stena }); if (!tronul && vid !== 'vverh') { tronul = true; skazat(''); } };
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', e => { zhmu = true; sobytie(e, 'vniz'); }); canvas.addEventListener('pointermove', e => zhmu && sobytie(e, 'vedu'));
  for (const w of ['pointerup', 'pointercancel']) canvas.addEventListener(w, e => { zhmu = false; sobytie(e, 'vverh'); });
  let byla = false;
  return { kamera, podskazka(t) { if (!byla && !tronul && t > (F.kogda || 2.6)) { byla = true; skazat(F.podskazka); setTimeout(() => { if (!tronul) skazat(''); }, 9000); } } };
}

function prosmotr() {                              // сценка без камеры: запасной путь
  skazat('');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true;
  const s = new THREE.Scene(); s.background = new THREE.Color('#d8142c'); s.add(mir);
  const c = new THREE.PerspectiveCamera(32, 1, 1, 600);
  const razmer = () => { r.setSize(innerWidth, innerHeight, false); c.aspect = innerWidth/innerHeight; c.updateProjectionMatrix(); }; razmer(); addEventListener('resize', razmer);
  let u = +(param.get('ugol') ?? .32), x0 = null; const t0 = performance.now();
  canvas.style.touchAction = 'none';
  const I = igra(c);
  if (!F) canvas.onpointerdown = e => { x0 = e.clientX; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (x0 !== null) { u -= (e.clientX-x0)*.008; x0 = e.clientX; } }; canvas.onpointerup = canvas.onpointercancel = () => { x0 = null; };
  r.setAnimationLoop(() => { const d = 120*Math.max(1, .82/c.aspect); c.position.set(Math.sin(u)*d*.8, d*.55 + 12, Math.cos(u)*d*.8); c.lookAt(0, 17, 0);
    I.kamera(); const t = param.has('t') ? +param.get('t') : (performance.now()-t0)/1000; I.podskazka(t); kadr(t); r.render(s, c); });
}

async function ar() {
  if (!navigator.mediaDevices?.getUserMedia) return oshibka('Здесь камера недоступна. Открой ссылку в Safari или Chrome.', 'Посмотреть без камеры', bezKamery);
  window.THREE = { ...THREE };
  let metka;
  try {
    metka = await (await fetch(new URL(`metka/den-${den}.json`, import.meta.url))).json(); metka.imagePath = new URL(metka.imagePath, import.meta.url).href;
    await new Promise((da, net) => {
      if (window.XR8) return da();
      addEventListener('xrloaded', da, { once: true });
      const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous'; s.dataset.preloadChunks = 'slam';
      s.src = 'https://cdn.jsdelivr.net/npm/@8thwall/engine@0.1.0/dist/xr.js'; s.onerror = net; document.head.append(s); setTimeout(net, 40000);
    });
  } catch { return oshibka('Не загрузилось. Проверь интернет.', 'Повторить', () => location.reload()); }

  const XR8 = window.XR8, yakor = new THREE.Group(), cel = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: 1 };
  yakor.visible = false; mir.rotation.x = Math.PI/2; yakor.add(mir);   // открытка лежит в плоскости XY метки
  let t0 = 0, poteryano = 0, vidno = false, I = null;
  const polozhenie = d => { cel.p.copy(d.position); cel.q.copy(d.rotation); cel.s = d.scale*(d.scaledHeight || 1)/52; window.__poza = d; };
  const nashel = ({ detail: d }) => { polozhenie(d);
    if (!yakor.visible) { yakor.position.copy(cel.p); yakor.quaternion.copy(cel.q); yakor.scale.setScalar(cel.s); }
    if (!t0 || !F && !yakor.visible || !F && performance.now() - poteryano > 4000 && !vidno) t0 = performance.now();
    vidno = yakor.visible = true; skazat(''); };
  const razmer = () => { const k = Math.min(devicePixelRatio, 2); canvas.width = Math.round(innerWidth*k); canvas.height = Math.round(innerHeight*k); };
  razmer(); addEventListener('resize', razmer);
  XR8.XrController.configure({ imageTargetData: [metka], disableWorldTracking: true });
  XR8.addCameraPipelineModules([ XR8.GlTextureRenderer.pipelineModule(), XR8.Threejs.pipelineModule(), XR8.XrController.pipelineModule(), {
    name: 'otkrytka',
    onStart: () => { const { scene, camera, renderer } = XR8.Threejs.xrScene(); renderer.shadowMap.enabled = true; scene.add(yakor); camera.position.set(0, 2, 0); I = igra(camera, () => yakor.visible);
      XR8.XrController.updateCameraProjectionMatrix({ origin: camera.position, facing: camera.quaternion }); skazat('Переверни открытку и наведи камеру на картинку'); },
    onUpdate: () => { if (!yakor.visible) return; const k = .35;
      yakor.position.lerp(cel.p, k); yakor.quaternion.slerp(cel.q, k); yakor.scale.setScalar(yakor.scale.x + (cel.s - yakor.scale.x)*k);
      teni(yakor.scale.x); I.kamera(); I.podskazka((performance.now() - t0)/1000); kadr((performance.now() - t0)/1000);
      if (!vidno && performance.now() - poteryano > 1500) { yakor.visible = false; skazat('Наведи камеру на открытку'); } },
    onCameraStatusChange: ({ status }) => { if (status === 'requesting') skazat('Нажми «Разрешить», чтобы включить камеру'); if (status === 'failed') oshibka('Камера не включилась. Разреши доступ к ней в настройках браузера.', 'Посмотреть без камеры', bezKamery); },
    onException: e => { console.error(e); oshibka('На этом телефоне камера не заработала.', 'Посмотреть без камеры', bezKamery); },
    listeners: [ { event: 'reality.imagefound', process: nashel }, { event: 'reality.imageupdated', process: ({ detail }) => { polozhenie(detail); vidno = true; } }, { event: 'reality.imagelost', process: () => { vidno = false; poteryano = performance.now(); } } ],
  } ]);
  XR8.run({ canvas, allowedDevices: XR8.XrConfig.device().ANY });
}
if (location.hostname === 'localhost') window.F_ = F;

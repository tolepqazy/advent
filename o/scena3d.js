import * as THREE from 'three';
import { C, W, H } from './formy.js';
import { scenaDnya } from './dni.js';
import { FOKUSY } from './fokusy.js';
const spokojno = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pruzhina = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.9; return 1 + (c+1)*(t-1)**3 + c*(t-1)**2; };
const plavno = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1-t)**3;

export function sobrat(den = '1') {
  const S = scenaDnya(den), truby = [];
  const mir = new THREE.Group(), mat = {}, detali = [], okna = [];
  const m = c => mat[c] ||= new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
  const shape = (p, holes = []) => { const s = new THREE.Shape(p.map(a => new THREE.Vector2(...a))); s.holes = holes.map(h => new THREE.Path(h.map(a => new THREE.Vector2(...a)))); return s; };

  // снег: ложится поверх открытки и чуть выходит за её край
  const kraj = Array.from({ length: 72 }, (_, i) => { const a = i/72*Math.PI*2, k = 1 + .014*Math.sin(a*5+1) + .012*Math.sin(a*9);
    const c = Math.cos(a), s = Math.sin(a), n = 12, r = 1/((Math.abs(c)**n + Math.abs(s)**n)**(1/n)); return [c*r*(W/2+3)*k, s*r*(H/2+2.5)*k]; });
  const sneg = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(kraj, S.dyra ? [S.dyra.map(([x, z]) => [x, -z])] : []), { depth: .5, bevelEnabled: false }), S.noch ? m(C.snow).clone() : m(C.snow));
  sneg.rotation.x = -Math.PI/2; sneg.receiveShadow = true; mir.add(sneg);

  if (!S.polPechat) S.pol.forEach((l, i) => { const q = new THREE.Mesh(new THREE.ShapeGeometry(shape(l.p.map(([x, z]) => [x, -z]))), m(l.c)); q.rotation.x = -Math.PI/2; q.position.y = .53 + i*.03; q.receiveShadow = true; q.userData.pol = 1; mir.add(q); });
  const shag = Math.min(.13, 1.05/S.el.length);
  S.el.filter(e => !e.pechat).forEach((e, n) => {
    const petlya = new THREE.Group(), telo = new THREE.Group(); petlya.position.set(e.x, .5, e.z); petlya.add(telo); if (e.truba) truby.push(e.truba);
    e.sloi.forEach((l, i) => {
      const osnova = i === 0 || l.tol;
      const g = new THREE.ExtrudeGeometry(shape(l.p, l.h), { depth: l.tol || (osnova ? .35 : .12), bevelEnabled: false });
      const mesh = new THREE.Mesh(g, l.okno ? new THREE.MeshLambertMaterial({ color: l.c }) : m(l.c));
      const dom = e.dom, ob = dom && i > 2;           // окна и дверь на лицевой стороне домика
      mesh.position.z = ob ? 1.6 + (i - 2)*.004 : l.tol ? 0 : dom ? .3 + i*.03 : i ? .3 + i*.03 : 0;
      mesh.castShadow = !l.okno; mesh.receiveShadow = true; telo.add(mesh);
      if (l.okno) okna.push({ o:mesh.material, c:new THREE.Color(l.c) });
    });
    mir.add(petlya); detali.push({ id:e.id, petlya, telo, piv:e.piv || [0,0], nakl:e.nakl || 0, dvizh:e.dvizh, start: e.start ?? .25 + n*shag + (e.dom ? .25 : 0) });
  });

  // дым и снег: бумажные кружки
  const kr = new THREE.CircleGeometry(1, 20), dym = [], hlopya = [];
  for (let i = 0; i < 6*truby.length; i++) { const q = new THREE.Mesh(kr, new THREE.MeshBasicMaterial({ color:'#fff', transparent:true, side:THREE.DoubleSide })); mir.add(q); dym.push(q); }
  const bel = new THREE.MeshBasicMaterial({ color:'#fff', side:THREE.DoubleSide });
  if (!S.bezSnega) for (let i = 0; i < 70; i++) { const q = new THREE.Mesh(kr, bel), r = k => { const v = Math.sin((i+1)*k)*43758.5453; return v - Math.floor(v); };
    q.scale.setScalar(.22 + r(3.1)*.3); q.userData = { x:(r(12.98)-.5)*44, z:(r(78.2)-.5)*56, f:r(37.7), v:.055 + r(9.4)*.05 }; mir.add(q); hlopya.push(q); }

  const svet = new THREE.Group(); svet.add(new THREE.AmbientLight('#fff6f6', 2.15));
  const s = new THREE.DirectionalLight('#fff4e6', 1.5); s.position.set(-28, 60, 42); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.002; s.shadow.normalBias = .08; s.shadow.radius = 3;
  Object.assign(s.shadow.camera, { left:-45, right:45, top:45, bottom:-45, near:1, far:170 }); svet.add(s, s.target);
  mir.add(svet); mir.userData.solnce = s;

  // ночь: картинка камеры темнеет, сценка остаётся яркой
  let noch = null;
  if (S.noch) { noch = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ blending:THREE.CustomBlending, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor, depthTest:false, depthWrite:false, uniforms:{ a:{ value:0 } },
      vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader:'uniform float a;void main(){gl_FragColor=vec4(.10,.004,.02,a);}' })); noch.frustumCulled = false; noch.renderOrder = -100; mir.add(noch); }
  const nochnoj = new THREE.Color(den == 6 ? C.deep : C.dark), vkl = new THREE.Color(C.light);
  const F = S.fokus ? FOKUSY[S.fokus]({ mir, S, C, m, shape, pruzhina, plavno, spokojno, detal: id => detali.find(d => d.id === id) }) : null;
  let proshloe = 0;
  const kadr = t => {                                  // t — секунды с начала появления
    if (spokojno) t += 10;
    const razv = Math.max(.001, plavno(t/.45)); sneg.scale.setScalar(razv); mir.children.forEach(q => { if (q.userData.pol) q.scale.setScalar(razv); });
    for (const d of detali) { const k = pruzhina((t - d.start)/.65); d.petlya.rotation.x = -Math.PI/2*(1-k); d.petlya.visible = t > d.start && !d.net;
      const v = d.dvizh && !spokojno && t > d.start + .8 ? d.dvizh(t - d.start - .8) : {}, z = plavno((t - d.start - .8)/.5), s1 = 1 + ((v.s ?? 1) - 1)*z, r = d.nakl + (v.rz || 0)*z, [px, py] = d.piv, co = Math.cos(r)*s1, si = Math.sin(r)*s1;
      d.telo.rotation.z = r; d.telo.scale.set(s1, s1, 1); d.telo.position.set(px + (v.dx || 0)*z - (px*co - py*si), py + (v.dy || 0)*z - (px*si + py*co), (v.dz || 0)*z); }
    const N = okna.length, sh = N <= 8 ? .22 : 1.8/N;
    okna.forEach(({ o, c }, i) => { const por = N === 8 ? [5,2,7,0,3,6,1,4][i] : (i*7 + 3) % N, k = plavno((t - 2.5 - por*sh)/.18); o.color.lerpColors(c, vkl, k); o.emissive.copy(vkl).multiplyScalar(k*.35); });
    dym.forEach((q, j) => { const i = j % 6, [tx, ty, tz] = truby[j/6 | 0], est = t > 2.6, f = ((t*.16 + i/6 + (j/6 | 0)*.4) % 1), g = spokojno ? i/6 : f; q.visible = est; q.position.set(tx + Math.sin(g*5+i)*g*1.6 + g*2.5, ty + g*13, tz); q.scale.setScalar(.5 + g*1.7); q.material.opacity = Math.min(1, g*8)*(1-g)*.95*plavno((t-2.6)/.6); });
    if (noch) { const k = plavno((t-.3)/1.6); noch.material.uniforms.a.value = S.noch*k; sneg.material.color.set(C.snow).lerp(nochnoj, k); }
    const dt = Math.min(.05, Math.max(0, t - proshloe)); proshloe = t; F?.kadr(t, dt);
    hlopya.forEach(q => { const u = q.userData, f = spokojno ? u.f : (u.f + t*u.v) % 1; q.visible = t > 1.6 + u.f*1.5; q.position.set(u.x + Math.sin(t*.9 + u.f*20)*(spokojno?0:1.2), 44*(1-f)+.7, u.z); });
  };
  // в камере сценка мельче, чем здесь: границы теней подгоняются под её масштаб
  const teni = k => { const c = s.shadow.camera; c.left = c.bottom = -45*k; c.right = c.top = 45*k; c.near = k; c.far = 170*k; s.shadow.normalBias = .08*k; c.updateProjectionMatrix(); };
  kadr(-1);
  return { mir, kadr, teni, F };
}

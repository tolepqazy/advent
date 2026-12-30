// Шесть фокусов. Каждый возвращает { kadr(t, dt), kasanie(e), podskazka }. Координаты — миллиметры открытки, y вверх.
import * as THREE from 'three';
import { CIFRY } from './cifry.js';
import { OZERO, oval, ryba, cifraNaPolu, ELKA4, CHETYRE, PROCHIE4, SHEST, DEVYAT, KOM0, RAKETY } from './dni.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a = 0, b = 1) => a + Math.random()*(b-a), DV = THREE.DoubleSide;
const zvezda = (r, r2, n, f = Math.PI/2) => Array.from({ length:n*2 }, (_, i) => { const q = i%2 ? r2 : r, a = f + i*Math.PI/n; return [q*Math.cos(a), q*Math.sin(a)]; });
const serdce = s => Array.from({ length:40 }, (_, i) => { const a = i/40*6.2832; return [s*Math.sin(a)**3, s*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16]; });
// бумажные кружки одним куском: быстро даже на старом телефоне
function kruzhki(mir, n, cvet = '#fff', geo = new THREE.CircleGeometry(1, 10)) {
  const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color:cvet, side:DV }), n), o = new THREE.Object3D(), T = new THREE.Color();
  im.frustumCulled = false; mir.add(im); const nol = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { im.setMatrixAt(i, nol); im.setColorAt(i, T.set('#fff')); }
  return { im, stav(i, p, s, q) { o.position.copy(p); o.scale.setScalar(Math.max(0, s)); if (q) o.quaternion.copy(q); else o.rotation.set(0, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }, cvet(i, c) { im.setColorAt(i, T.set(c)); im.instanceColor.needsUpdate = true; }, gotovo() { im.instanceMatrix.needsUpdate = true; } };
}
// точки внутри текста: из них складываются слова и цифры
function tochki(stroki, shirina, maks, vysota = 99) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently:true }), K = 100; x.font = `700 ${K}px Akrobat, sans-serif`;
  const w = Math.max(...stroki.map(s => x.measureText(s).width)); c.width = Math.ceil(w)+8; c.height = stroki.length*K*1.02+30; x.font = `700 ${K}px Akrobat, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  stroki.forEach((s, i) => x.fillText(s, c.width/2, (i+.55)*K*1.02)); const d = x.getImageData(0, 0, c.width, c.height).data, k = Math.min(shirina/c.width, vysota/c.height); let shag = 4, r;
  do { r = []; for (let j = 0; j < c.height; j += shag) for (let i = 0; i < c.width; i += shag) if (d[(Math.floor(j)*c.width+Math.floor(i))*4+3] > 130) r.push([(i-c.width/2)*k, (c.height/2-j)*k]); shag += .5; } while (r.length > maks);
  return { r, shag:(shag-.5)*k, h:c.height*k, w:c.width*k };
}

export const FOKUSY = {
  // ---------------- 2 января: окно под лёд ----------------
  prorub({ mir, C, m, shape, plavno, spokojno }) {
    const pol = p => p.map(([x, z]) => [x, -z]), GL = 24, kr = OZERO, sz = (p, k) => p.map(([x, z]) => [x*k, 3.4+(z-3.4)*k]);
    // невидимая маска: всё, что глубже стола, видно только сквозь прорубь
    const maska = new THREE.Mesh(new THREE.ShapeGeometry(shape([[-400,-400],[400,-400],[400,400],[-400,400]], [pol(kr)])), new THREE.MeshBasicMaterial({ colorWrite:false, side:DV })); maska.rotation.x = -Math.PI/2; maska.position.y = .02; maska.renderOrder = -50; mir.add(maska);
    const cveta = ['#fbe6e9', '#f0b3bb', '#e2707f', '#d8142c', '#b81025', '#930c1f', '#6f0716'];
    cveta.forEach((c, i) => { const g = new THREE.ExtrudeGeometry(shape(pol(sz(kr, 1.75)), [pol(sz(kr, 1.0-i*.055).map(([x, z], j) => [x+Math.sin(j*.39+i*2)*.5, z+Math.cos(j*.29+i)*.5]))]), { depth:.6, bevelEnabled:false }); const q = new THREE.Mesh(g, m(c)); q.rotation.x = -Math.PI/2; q.position.y = -1.2-i*3.2; q.receiveShadow = q.castShadow = true; mir.add(q); });
    const dno = new THREE.Mesh(new THREE.ShapeGeometry(shape(pol(sz(kr, 1.75)))), m('#3d040d')); dno.rotation.x = -Math.PI/2; dno.position.y = -GL; mir.add(dno);
    const dv = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(pol(cifraNaPolu('2', 21, 0, 2)[0])), { depth:1.4, bevelEnabled:false }), new THREE.MeshBasicMaterial({ color:C.light })); dv.rotation.x = -Math.PI/2; dv.position.y = -GL+.2; mir.add(dv);
    // лёд с цифрой: сначала целый, потом тает
    const led = new THREE.Mesh(new THREE.ShapeGeometry(shape(pol(kr), [pol(cifraNaPolu('2', 25, 0, 3)[0])])), new THREE.MeshBasicMaterial({ color:'#fff', transparent:true, side:DV })); led.rotation.x = -Math.PI/2; led.position.y = .3; mir.add(led);
    const vodorosli = [...Array(9)].map((_, i) => { const a = i/9*6.28+.3, h = 5+(i*37%5), q = new THREE.Mesh(new THREE.ShapeGeometry(shape([[-.7,0],[.7,0],[1.1,h*.3],[.2,h*.6],[.7,h],[-.5,h*.65],[.1,h*.3]])), m(i%2 ? C.red : C.deep)); q.position.set(Math.cos(a)*9.6, -GL, 3.4+Math.sin(a)*12); q.rotation.y = -a+1.2; mir.add(q); return q; });
    const stai = [[C.white,1.15,9,11,-5,.5],[C.red,1.5,7.5,10,-9,-.38],['#f0b3bb',.8,6,8,-12,.7],[C.light,.9,9,9,-15,-.55],[C.white,.75,5,7.5,-7.5,-.8],[C.red,.9,8.5,12,-18,.42],['#f0b3bb',1.2,4.5,6,-16,.3]].map(([c, s, rx, rz, y, v], i) => { const g = new THREE.Group(), q = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(ryba(s)), { depth:.35, bevelEnabled:false }), m(c)); q.castShadow = true; q.rotation.x = -Math.PI/2+.35; g.add(q);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(.2*s, 10), m('#3d040d')); gl.position.set(-1.5*s, .45, -.25*s); gl.rotation.x = -Math.PI/2; g.add(gl); mir.add(g); return { g, q, s, rx, rz, y, v, f:i*1.7, pryg:-1, x:0, z:0 }; });
    const bryzgi = kruzhki(mir, 60), br = []; let tt = 0;
    const krugi = [...Array(3)].map(() => { const q = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ color:'#fff', transparent:true, side:DV })); q.rotation.x = -Math.PI/2; q.position.y = .25; q.visible = false; mir.add(q); return { q, t:9 }; });
    const plesk = (x, z) => { for (let i = 0; i < 18; i++) br.push({ p:V(x, .5, z), v:V(rnd(-9,9), rnd(12,26), rnd(-9,9)), s:rnd(.2,.5) }); while (br.length > 60) br.shift(); const k = krugi.reduce((a, b) => a.t > b.t ? a : b); k.t = 0; k.q.position.x = x; k.q.position.z = z; };
    const vnutri = (x, z) => ((x/12.6)**2 + ((z-3.4)/15.4)**2) < 1;
    return { podskazka:'Коснись воды', kogda:4.4, get schet() { return stai.filter(r => r.pryg >= 0).length; },
      kasanie(e) { if (e.vid !== 'vniz' || tt < 2.8) return; let p = e.pol(0); if (!p) return; if (!vnutri(p.x, p.z)) p = V(rnd(-6,6), 0, rnd(-4,10)); const r = stai.filter(r => r.pryg < 0).sort((a, b) => Math.hypot(a.g.position.x-p.x, a.g.position.z-p.z) - Math.hypot(b.g.position.x-p.x, b.g.position.z-p.z))[0]; if (!r) return; r.pryg = 0; r.x = p.x*.75; r.z = 3.4+(p.z-3.4)*.75; r.n = r.g.position.clone(); r.storona = Math.random() < .5 ? -1 : 1; },
      kadr(t, dt) { tt = t; const taet = plavno((t-2.4)/1.4); led.material.opacity = 1-taet; led.visible = t > .35 && taet < 1; led.position.y = .3-taet*2.5;
        dv.material.color.set(C.light).multiplyScalar(.82+.18*Math.sin(t*2.2)); vodorosli.forEach((q, i) => { q.rotation.z = spokojno ? 0 : Math.sin(t*1.1+i)*.16; });
        for (const r of stai) { const a = r.f + t*r.v*(spokojno ? .3 : 1), X = Math.cos(a)*r.rx, Z = 3.4+Math.sin(a)*r.rz;
          if (r.pryg >= 0) { const p0 = r.pryg; r.pryg += dt/1.7; const p = r.pryg; if (p < .28) { const k = p/.28; r.g.position.set(r.n.x+(r.x-r.storona*5-r.n.x)*k, r.n.y+(-1-r.n.y)*k, r.n.z+(r.z-r.n.z)*k); r.g.rotation.set(0, r.storona > 0 ? Math.PI : 0, 0); }
            else if (p < .8) { const k = (p-.28)/.52; r.g.position.set(r.x+r.storona*(k*10-5), -1+4*k*(1-k)*21, r.z); r.g.rotation.set(1.05, r.storona > 0 ? Math.PI : 0, 0); r.g.rotation.z = r.storona*(k-.5)*-2*(r.storona > 0 ? -1 : 1)*.9; if (p0 < .28) plesk(r.x-r.storona*5, r.z); }
            else { if (p0 < .8) plesk(r.x+r.storona*5, r.z); const k = Math.min(1, (p-.8)/.35); r.g.rotation.set(0, 0, 0); r.g.position.set((r.x+r.storona*5)*(1-k)+X*k, -1+(r.y+1)*k, r.z*(1-k)+Z*k); if (k >= 1) r.pryg = -1; } }
          else { r.g.position.set(X, r.y+Math.sin(t*.7+r.f)*.8, Z); r.g.rotation.set(0, Math.atan2(-Math.cos(a)*r.rz*r.v, -Math.sin(a)*r.rx*r.v)+Math.PI, 0); }
          r.q.scale.x = 1+Math.sin(t*7+r.f)*.05; }
        br.forEach((b, i) => { b.v.y -= 60*dt; b.p.addScaledVector(b.v, dt); bryzgi.stav(i, b.p, b.p.y > 0 ? b.s : 0, this.povorot); }); bryzgi.gotovo();
        for (const k of krugi) { k.t += dt; k.q.visible = k.t < 1.1; k.q.scale.setScalar(1+k.t*7); k.q.material.opacity = Math.max(0, 1-k.t/1.1); } } };
  },
  // ---------------- 4 января: наряди сам ----------------
  elka({ mir, C, m, shape, pruzhina, plavno }) {
    const E = ELKA4, mesta = [...CHETYRE.map(p => ({ p, ch:true })), ...PROCHIE4.map(p => ({ p }))].map(o => ({ ...o, q:null })), igr = []; const yar = new THREE.Color(C.light);
    const kr = r => Array.from({ length:28 }, (_, i) => [r*Math.cos(i/28*6.2832), r*Math.sin(i/28*6.2832)]);
    const formy = [() => [[C.red, kr(1.5)], [C.white, kr(1.5).map(([x, y]) => [x, Math.max(-.35, Math.min(.35, y))])]], () => [[C.white, kr(1.45)], [C.red, zvezda(.95, .4, 5)]], () => [[C.white, serdce(1.6)]], () => [[C.white, zvezda(1.9, .8, 5)]], () => [[C.red, zvezda(1.8, 1.1, 8)], [C.white, kr(.6)]], () => [[C.white, [[-1.2,-1.1],[1.2,-1.1],[.8,.9],[0,1.6],[-.8,.9]]], [C.red, kr(.45).map(([x, y]) => [x, y-1.2])]]];
    const novaya = (mesto, zad) => { const g = new THREE.Group(), n = igr.length; formy[n%formy.length]().forEach(([c, p], i) => { const q = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(p), { depth:.4, bevelEnabled:false }), new THREE.MeshLambertMaterial({ color:c, side:DV })); q.position.z = i*.2; q.castShadow = true; q.userData.c = new THREE.Color(c); g.add(q); });
      mir.add(g); g.visible = false; const o = { g, mesto, t:-zad, ot:V(-13.4, 6, 16.5), k:V(E.x+mesto.p[0], .5+mesto.p[1], E.z+1.9) }; mesto.q = o; igr.push(o); };
    const zv = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(zvezda(3.4, 1.4, 5)), { depth:.8, bevelEnabled:false }), new THREE.MeshLambertMaterial({ color:C.light, emissive:C.light, emissiveIntensity:.4 })); zv.visible = false; zv.castShadow = true; mir.add(zv);
    const konf = kruzhki(mir, 160), kf = [...Array(160)].map((_, i) => ({ v:V(rnd(-26,26), rnd(16,52), rnd(-14,26)), f:rnd(0,6), s:rnd(.35,.75) })); kf.forEach((_, i) => konf.cvet(i, ['#ffffff', C.red, C.light][i%3])); let konec = -1, tt = 0;
    return { podskazka:'Наряди ёлку: нажимай на ветки', kogda:2.2, get schet() { return igr.length; }, get konec() { return konec; },
      kasanie(e) { if (e.vid !== 'vniz' || tt < 1.4) return; const p = e.stena(E.z+1.5) || V(0, 15, 0), x = p.x-E.x, y = p.y-.5; mesta.filter(o => !o.q).sort((a, b) => Math.hypot(a.p[0]-x, a.p[1]-y) - Math.hypot(b.p[0]-x, b.p[1]-y)).slice(0, 2).forEach((o, i) => novaya(o, i*.16)); },
      kadr(t, dt) { tt = t; let vse = igr.length === mesta.length;
        for (const o of igr) { o.t += dt; const k = plavno(o.t/.6); o.g.visible = o.t > 0; if (o.t < .9) vse = false; o.g.position.lerpVectors(o.ot, o.k, k); o.g.position.y += Math.sin(Math.min(1, k)*Math.PI)*9; o.g.position.z += Math.sin(Math.min(1, k)*Math.PI)*5; const z = o.t-.6; o.g.rotation.z = z < 0 ? (1-k)*5 : Math.sin(z*9)*.45*Math.exp(-z*2.4); o.g.scale.setScalar(.4+.6*pruzhina(o.t/.6)); }
        if (vse && konec < 0) konec = 0; if (konec >= 0) { konec += dt; const k = pruzhina(konec/.8); zv.visible = true; zv.scale.setScalar(Math.max(.01, k)); zv.position.set(E.x, .5+E.h+1.5+(1-plavno(konec/.8))*22, E.z); zv.rotation.y = (1-plavno(konec/1.2))*9;
          igr.forEach(o => { if (!o.mesto.ch) { o.g.scale.setScalar(1-.5*plavno((konec-.9)/.5)); return; } const i = CHETYRE.indexOf(o.mesto.p), g = plavno((konec-.9-i*.09)/.25); o.g.scale.setScalar(1+g*(.04+.05*Math.sin(konec*4+i))); o.g.children.forEach(q => { q.material.color.lerpColors(q.userData.c, yar, g); q.material.emissive.copy(yar).multiplyScalar(g*.45); }); });
          const z = konec-.7; if (z > 0) kf.forEach((f, i) => { const s = Math.min(z, 5), y = E.h+f.v.y*(1-Math.exp(-s*1.6))*.6-s*s*3.2; konf.stav(i, V(E.x+f.v.x*(1-Math.exp(-s*1.5)), Math.max(.8, y), E.z+f.v.z*(1-Math.exp(-s*1.5))), f.s, new THREE.Quaternion().setFromEuler(new THREE.Euler(y > .8 ? s*4+f.f : Math.PI/2, f.f+s*2, 0))); }); konf.gotovo(); } } };
  },
  // ---------------- 6 января: самая яркая звезда ----------------
  zvezdy({ mir, C, m, shape, plavno, pruzhina }) {
    const geo = new THREE.ShapeGeometry(shape(zvezda(1, .3, 4))), zz = [], N = 96, glav = 57; let sobr = -1, tt = 0, naj = false;
    for (let i = 0; i < N; i++) { const a = i*2.39996, r = 12+Math.sqrt(i/N)*44, q = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color:i === glav ? C.light : '#fff', side:DV, transparent:true })); const h = 14+((i*0.618)%1)*46; q.position.set(Math.cos(a)*r, h, Math.sin(a)*r*.8-6); mir.add(q); zz.push({ q, d:q.position.clone(), s:i === glav ? 2.7 : .45+((i*.37)%1)*.65, f:i*1.3, pad:-1 }); }
    zz[glav].d.set(-19, 33, 2); const cel = SHEST.map(([x, y]) => V(x*2.3, 29+y*2.3, -2)), uch = [glav, ...zz.map((_, i) => i).filter(i => i !== glav && i%8 === 3)].slice(0, 12);
    const lin = cel.slice(1).map((b, i) => { const a = cel[i], q = new THREE.Mesh(new THREE.PlaneGeometry(1, .6), new THREE.MeshBasicMaterial({ color:C.light, side:DV })); q.userData = { a, d:b.clone().sub(a) }; q.visible = false; mir.add(q); return q; });
    const zam = new THREE.Mesh(new THREE.PlaneGeometry(1, .6), lin[0].material); zam.userData = { a:cel[11], d:cel[4].clone().sub(cel[11]) }; zam.visible = false; mir.add(zam); lin.push(zam);
    return { podskazka:'Коснись самой яркой звезды', kogda:2.6, get konec() { return sobr; }, glavnaya:() => zz[glav].q.position,
      kasanie(e) { if (e.vid !== 'vniz' || tt < 1.8 || sobr >= 0) return; let luch = null, md = 48; zz.forEach((o, i) => { const s = this.ekran(o.q.position); if (!s.vidno) return; const d = Math.hypot(s.x-e.x, s.y-e.y) - (i === glav ? 14 : 0); if (d < md) { md = d; luch = i; } });
        if (luch === glav) { sobr = 0; uch.forEach((i, k) => { zz[i].ot = zz[i].q.position.clone(); zz[i].k = cel[k]; }); } else if (luch !== null) zz[luch].pad = 0; },
      kadr(t, dt) { tt = t; if (sobr >= 0) sobr += dt; const im = uch;
        zz.forEach((o, i) => { const v = pruzhina((t-.7-(i%24)*.05)/.5); let s = o.s*Math.max(0, v)*(1+.22*Math.sin(t*(i === glav ? 3.4 : 1.7)+o.f)); if (i === glav) s *= 1+.35*Math.sin(t*3.4); o.q.position.copy(o.d); o.q.quaternion.copy(this.povorot || o.q.quaternion);
          if (o.pad >= 0) { o.pad += dt; const k = o.pad; if (k < .7) { o.q.position.add(V(k*26, -k*k*40, 0)); s *= 1-k/.7; } else if (k < 1.6) s = 0; else { s *= plavno((k-1.6)/.5); if (k > 2.2) o.pad = -1; } }
          if (sobr >= 0) { const n = im.indexOf(i); if (n >= 0) { const k = plavno((sobr-n*.07)/1.1); o.q.position.lerpVectors(o.ot, o.k, k); s = o.s*(1-k)+k*(1.9+.25*Math.sin(t*3+n)); o.q.material.color.set(C.light); } else { s *= 1-.55*plavno(sobr); } }
          o.q.scale.setScalar(Math.max(.001, s)); });
        lin.forEach((q, i) => { const k = plavno((sobr-1.7-i*.13)/.3); q.visible = k > 0; if (!q.visible) return; const { a, d } = q.userData; q.scale.x = Math.max(.001, d.length()*k); q.position.copy(a).addScaledVector(d, k/2); q.rotation.z = Math.atan2(d.y, d.x); }); } };
  },
  // ---------------- 9 января: снежный ком ----------------
  kom({ mir, C, m, shape, pruzhina, plavno, spokojno }) {
    const sf = new THREE.IcosahedronGeometry(1, 2), bel = new THREE.MeshLambertMaterial({ color:'#fff', flatShading:true }), sfera = (r, x, y, z) => { const q = new THREE.Mesh(sf, bel); q.scale.setScalar(r); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; mir.add(q); return q; };
    const kom = sfera(2.1, KOM0[0], 2.6, KOM0[1]), sug = DEVYAT.map(([x, z]) => { const q = sfera(1.8, x, .6, z); q.scale.set(1.9, 1.35, 1.7); return { q, x, z, t:-1 }; });
    const pyatna = sug.map(o => { const q = new THREE.Mesh(new THREE.CircleGeometry(2.3, 26), new THREE.MeshBasicMaterial({ color:C.red })); q.rotation.x = -Math.PI/2; q.position.set(o.x, .64, o.z); q.scale.setScalar(.001); mir.add(q); return q; });
    const sled = kruzhki(mir, 500, '#e58b97', new THREE.CircleGeometry(1, 12).rotateX(-Math.PI/2)); let ns = 0, posl = V(KOM0[0], 0, KOM0[1]);
    const golova = sfera(1, 0, 0, 0), tors = sfera(1, 0, 0, 0); golova.visible = tors.visible = false;
    const cher = m(C.dark), sh = new THREE.Group(); const dob = (g, c, x, y, z, rx = 0) => { const q = new THREE.Mesh(g, m(c)); q.position.set(x, y, z); q.rotation.x = rx; q.castShadow = true; sh.add(q); return q; };
    dob(new THREE.CylinderGeometry(2.9, 2.9, .4, 24), C.dark, 0, 2, 0); dob(new THREE.CylinderGeometry(1.8, 1.8, 2.8, 24), C.dark, 0, 3.5, 0); dob(new THREE.CylinderGeometry(1.86, 1.86, .6, 24), C.red, 0, 2.6, 0); dob(new THREE.ConeGeometry(.42, 2.6, 10), C.red, 0, 0, 3.3, Math.PI/2); dob(new THREE.SphereGeometry(.3, 10, 8), C.dark, -.85, .7, 2.15); dob(new THREE.SphereGeometry(.3, 10, 8), C.dark, .85, .7, 2.15); sh.visible = false; mir.add(sh);
    const sharf = new THREE.Mesh(new THREE.TorusGeometry(2, .55, 8, 28), m(C.red)); sharf.rotation.x = Math.PI/2; sharf.visible = false; sharf.castShadow = true; mir.add(sharf);
    const v = V(0, 0, 0); let r = 2.1, cel = null, baza = null, konec = -1, tt = 0, os = new THREE.Quaternion();
    return { podskazka:'Веди ком пальцем или наклоняй открытку. Собери все сугробы', kogda:1.8, get schet() { return sug.filter(o => o.t >= 0).length; }, get konec() { return konec; }, gde:() => kom.position, sug,
      kasanie(e) { const p = e.pol(r); cel = e.vid === 'vverh' || !p ? null : p; },
      kadr(t, dt) { tt = t; const p = kom.position; if (t < 1.4) { baza = null; }
        if (konec < 0 && dt > 0 && t > 1.4) {
          const a = V(0, 0, 0); if (cel) { a.set(cel.x-p.x, 0, cel.z-p.z); const d = a.length(); a.multiplyScalar(Math.min(1, d/5)*95/(d || 1)); }
          else if (this.kam) { const n = this.kam.clone().normalize(); if (!baza) baza = n.clone(); const nx = baza.x-n.x, nz = baza.z-n.z; baza.lerp(n, dt*.25); if (Math.hypot(nx, nz) > .05) a.set(nx*150, 0, nz*150); }
          v.addScaledVector(a, dt); v.multiplyScalar(Math.exp(-dt*(cel ? 2.6 : 1.5))); const s = v.length(); if (s > 34) v.multiplyScalar(34/s); p.addScaledVector(v, dt);
          const X = 17-r, Z0 = -12+r*.6, Z1 = 22-r*.6; if (Math.abs(p.x) > X) { p.x = Math.sign(p.x)*X; v.x *= -.45; } if (p.z < Z0) { p.z = Z0; v.z *= -.45; } if (p.z > Z1) { p.z = Z1; v.z *= -.45; }
          p.y = .5+r; if (s > .1) { os.setFromAxisAngle(V(v.z, 0, -v.x).normalize(), v.length()*dt/r); kom.quaternion.premultiply(os); }
          if (Math.hypot(p.x-posl.x, p.z-posl.z) > .7) { posl.copy(p); sled.stav(ns++%500, V(p.x, .6+(ns%50)*.0004, p.z), r*.62); sled.gotovo(); }
          for (const o of sug) if (o.t < 0 && Math.hypot(o.x-p.x, o.z-p.z) < r+1.5) { o.t = 0; r += .2; }
          if (sug.every(o => o.t >= 0)) { konec = 0; this.s = p.clone(); } }
        const rr = kom.scale.x+(r-kom.scale.x)*Math.min(1, dt*8); kom.scale.setScalar(rr);
        sug.forEach((o, i) => { if (o.t < 0) return; o.t += dt; const k = plavno(o.t/.25); o.q.visible = k < 1; o.q.scale.multiplyScalar(1-k*.3); pyatna[i].scale.setScalar(Math.max(.001, pruzhina((o.t-.1)/.35)*(konec > 0 ? 1+.12*Math.sin(konec*4+i*.7) : 1))); });
        if (konec >= 0) { konec += dt; const g = V(-11, .5+r, 17.5), k = plavno(konec/1); p.lerpVectors(this.s, g, k); p.y = .5+r+Math.sin(k*Math.PI)*8; const X = g.x, Z = g.z, pad = (q, y, rad, z) => { const f = Math.min(1, Math.max(0, (konec-z)/.35)); q.visible = konec > z; q.position.set(X, y+(1-f*f)*38, Z); if (rad) q.scale.setScalar(rad); };
          pad(tors, .5+r*1.75+2.3, 2.9, 1.1); pad(golova, .5+r*1.75+6.6, 2.3, 1.6); pad(sh, .5+r*1.75+6.8, 0, 2.1); pad(sharf, .5+r*1.75+4.7, 0, 1.9); sh.rotation.y = spokojno ? 0 : Math.sin(konec*1.4)*.18*plavno((konec-3)/1); } } };
  },
  // ---------------- 11 января: пар складывается в слова ----------------
  chaj({ mir, C, m, shape, plavno, pruzhina }) {
    const FRAZY = [['Ты', 'молодец'], ['Всё', 'получится'], ['С тобой', 'тепло'], ['Отдохни', 'сегодня'], ['Обнимаю', 'крепко']], N = 900, par = kruzhki(mir, N), pt = [...Array(N)].map((_, i) => ({ p:V(i%2 ? 4.6 : -5.2, 5, 12.6), ot:V(0,0,0), k:V(0,0,0), s:.01, s0:0, s1:0, z:rnd() }));
    const Y = 36, Z = 8, oblako = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(Array.from({ length:120 }, (_, i) => { const a = i/120*6.2832, k = 1+.05*Math.abs(Math.sin(a*5.5)); const c = Math.cos(a), s = Math.sin(a), r = 1/((Math.abs(c)**3.4+Math.abs(s)**3.4)**(1/3.4)); return [c*r*k*21.5, s*r*k*12]; })), { depth:1, bevelEnabled:false }), m(C.red)); oblako.position.set(0, Y, Z-1.6); oblako.castShadow = true; oblako.visible = false; mir.add(oblako);
    let n = -1, tp = 0, obl = 0, tt = 0, gotov = false; document.fonts?.load('700 100px Akrobat', 'Ты11').then(() => { gotov = true; }, () => { gotov = true; });
    const sobrat = (stroki, w, h, y, iz) => { const T = tochki(stroki, w, N, h); pt.forEach((o, i) => { o.ot.copy(iz && n >= 0 ? V(rnd(6,8), rnd(6,9), 21.6) : o.p); const q = T.r[i % T.r.length]; o.k.set(q[0], y+q[1], Z); o.s0 = o.s; o.s1 = i < T.r.length ? T.shag*.62 : 0; }); tp = 0; };
    let odin = false;
    return { podskazka:'Нажми на чайник', kogda:4.2, get schet() { return n+1; },
      kasanie(e) { if (e.vid !== 'vniz' || tt < 3 || (n >= 0 && tp < 1.6)) return; n++; sobrat(FRAZY[n%FRAZY.length], 37, 19, Y, true); },
      kadr(t, dt) { tt = t; if (!odin && t > 1.5 && gotov) { odin = true; sobrat(['11'], 30, 27, 23); } if (!odin) return; tp += dt; if (n >= 0) obl = Math.min(1, obl+dt/.6); oblako.visible = obl > 0; oblako.scale.setScalar(Math.max(.001, pruzhina(obl)));
        const q = this.povorot; pt.forEach((o, i) => { const k = plavno((tp-o.z*.8)/1.1), vz = Math.sin(k*Math.PI); o.p.lerpVectors(o.ot, o.k, k); o.p.x += Math.sin(o.z*40+tp*3)*vz*3.4; o.p.y += vz*4+Math.sin(t*1.6+o.k.x*.25)*.22*k; o.p.z += Math.cos(o.z*30+tp*2)*vz*2.5; o.s = o.s0+(o.s1-o.s0)*k+vz*.12; par.stav(i, o.p, o.s, q); }); par.gotovo(); } };
  },
  // ---------------- 13 января: салют по касанию ----------------
  salyut({ mir, C, shape, detal, plavno }) {
    const N = 1500, isk = kruzhki(mir, N), pp = [...Array(N)].map(() => ({ zh:0, p:V(0,0,0), v:V(0,0,0), s:0, tyag:0 })), let_ = [], ost = RAKETY.map((_, i) => i); let sl = 0, tt = 0, konec = -1, zap = 0; const cv = ['#ffffff', C.light, '#ff4d5f', '#ffb3bc'];
    const iskra = (p, v, zh, s, c, cel) => { const i = sl++%N, o = pp[i]; o.p.copy(p); o.v.copy(v); o.zh = o.zh0 = zh; o.s = s; o.cel = cel || null; o.ot = cel ? p.clone() : null; isk.cvet(i, c); };
    const vzryv = (p, vid) => { const a = cv[vid%4], b = cv[(vid+1)%4]; const n = 95; for (let i = 0; i < n; i++) { let v; const u = i/n*6.2832;
        if (vid%5 === 0) { const y = 1-2*(i+.5)/n, r = Math.sqrt(1-y*y), f = i*2.39996; v = V(Math.cos(f)*r, y, Math.sin(f)*r).multiplyScalar(19); }
        else if (vid%5 === 1) { const q = serdce(1.55)[i%40], k = i < 40 ? 1 : i < 80 ? .72 : .4; v = V(q[0]*k*14, q[1]*k*14, rnd(-1,1)); }
        else if (vid%5 === 2) { const l = i%6, k = Math.floor(i/6)/15; v = V(Math.cos(l*1.0472)*k, Math.sin(l*1.0472)*k, 0).multiplyScalar(22); }
        else if (vid%5 === 3) { const k = i%2 ? 1 : .55; v = V(Math.cos(u*2)*k, Math.sin(u*2)*k, Math.sin(u*2)*.5*k).multiplyScalar(19); }
        else { const q = zvezda(1, .45, 5), j = i%10, k = Math.floor(i/10)/9.5, w = q[j], z = q[(j+1)%10]; v = V(w[0]+(z[0]-w[0])*k, w[1]+(z[1]-w[1])*k, 0).multiplyScalar(20); }
        iskra(p, v, rnd(1.5,2.1), rnd(.32,.6), i%3 ? a : b); } };
    return { podskazka:'Запускай ракеты: нажимай на них', kogda:2.6, get schet() { return zap; }, get konec() { return konec; },
      kasanie(e) { if (e.vid !== 'vniz' || tt < 1.9 || !ost.length) return; const s = ost.map(i => ({ i, e:this.ekran(V(RAKETY[i][0], 4, RAKETY[i][1])) })).sort((a, b) => Math.hypot(a.e.x-e.x, a.e.y-e.y)-Math.hypot(b.e.x-e.x, b.e.y-e.y))[0].i; ost.splice(ost.indexOf(s), 1); const n = zap++; let_.push({ d:detal('r'+s), t:0, n, x:RAKETY[s][0], z:RAKETY[s][1], tx:RAKETY[s][0]*.9+rnd(-4,4), h:rnd(27,37) }); },
      kadr(t, dt) { tt = t;
        for (const r of let_) { if (r.vse) continue; r.t += dt; const k = Math.min(1, r.t/.95), e = k*k*(3-2*k), x = r.x+(r.tx-r.x)*e, y = e*r.h, z = r.z+(-4-r.z)*e; r.d.petlya.position.set(x, .5+y, z); r.d.petlya.rotation.z = -(r.tx-r.x)*.012; if (dt > 0) for (let i = 0; i < 2; i++) iskra(V(x+rnd(-.4,.4), .5+y, z), V(rnd(-3,3), rnd(-14,-5), rnd(-3,3)), rnd(.3,.6), rnd(.25,.5), cv[1+i%2]); if (k >= 1) { r.vse = true; r.d.net = true; vzryv(V(x, y+6, z), r.n); } }
        if (zap === RAKETY.length && konec < 0 && let_.every(r => r.vse)) konec = 0;
        if (konec >= 0) { const b = konec; konec += dt; if (b < 1.3 && konec >= 1.3) { const T = tochki(['13'], 30, 420, 27); T.r.forEach((q, i) => iskra(V(0, 26, 0), V(0,0,0), 9999, T.shag*.6, i%3 ? C.light : '#ffffff', V(q[0], 27+q[1], -2))); } if (konec > 3.4 && Math.floor(konec/1.5) !== Math.floor(b/1.5) && konec < 14) vzryv(V(rnd(-18,18), rnd(28,46), -14), Math.floor(rnd(0,5))); }
        const tr = Math.exp(-dt*1.7); pp.forEach((o, i) => { if (o.zh <= 0) return; o.zh -= dt; let s = o.s; if (o.cel) { const k = plavno((o.zh0-o.zh)/.8); o.p.lerpVectors(o.ot, o.cel, k); s *= 1+.18*Math.sin(t*5+i); } else { o.v.multiplyScalar(tr); o.v.y -= 7*dt; o.p.addScaledVector(o.v, dt); s *= Math.min(1, o.zh/.7); } isk.stav(i, o.p, o.zh > 0 ? s : 0, this.povorot); }); isk.gotovo(); } };
  },
};

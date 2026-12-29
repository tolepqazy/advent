// Шесть сценок. Каждая: что напечатано на открытке = что встаёт в камере. Миллиметры, как в formy.js
import { CIFRY } from './cifry.js';
import { C, elka, shapka, krug, box, den1, zvezdy, zemlya, sledy } from './formy.js';

// ---------- домик из любой цифры: окна сами встают туда, где стена достаточно широкая ----------
const ploshad = p => p.reduce((s, a, i) => { const b = p[(i+1)%p.length]; return s + a[0]*b[1]-b[0]*a[1]; }, 0)/2;
function proemy(konturi, y0, y1) {                 // сплошные участки стены на всей высоте y0..y1
  let r = null;
  for (let i = 0; i <= 8; i++) { const y = y0 + (y1-y0)*i/8 + 1e-4, xs = [];
    for (const p of konturi) p.forEach((a, j) => { const b = p[(j+1)%p.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y-a[1])/(b[1]-a[1])*(b[0]-a[0])); });
    xs.sort((a, b) => a-b); const s = []; for (let j = 0; j+1 < xs.length; j += 2) s.push([xs[j], xs[j+1]]);
    r = r ? r.flatMap(([a, b]) => s.map(([c, d]) => [Math.max(a, c), Math.min(b, d)])).filter(([a, b]) => b-a > .5) : s; }
  return r || [];
}
function dom(cifra, x, z, h, { truba, dver = true, start, tc = C.dark } = {}) {
  const k = CIFRY[cifra].map(c => c.map(([a, b]) => [a*h, b*h])).sort((a, b) => Math.abs(ploshad(b)) - Math.abs(ploshad(a)));
  const u = h/33, ow = 1.65*u, oh = 2.7*u, okna = []; let vhod = null;
  if (dver) for (const dh of [6.3, 5.4, 4.4]) { const w = 2.8*u, s = proemy(k, 0, dh*u).filter(([a, b]) => b-a > w+1.4*u).sort((a, b) => (b[1]-b[0])-(a[1]-a[0]))[0];
    if (s) { const m = (s[0]+s[1])/2, r = w/2; vhod = { x:m, h:dh*u, p:[[m-r,0],[m+r,0],...krug(m, dh*u-r, r).slice(0, 21)], ruchka:krug(m+r*.6, dh*u*.43, .24*u) }; break; } }
  for (let y = h - oh - 1.6*u; y > 1.2*u; y -= 4.6*u) for (const [a, b] of proemy(k, y-.7*u, y+oh+.7*u)) {
    const n = Math.min(4, Math.floor((b-a-.9*u)/(ow+.6*u))); if (n < 1) continue;
    const shag = ow + (n > 2 ? 1.5 : .6)*u, w0 = Math.min(shag, (b-a-1.2*u-ow)/Math.max(1, n-1)), l = (a+b)/2 - ((n-1)*w0+ow)/2;
    for (let i = 0; i < n; i++) { const ox = l+i*w0; if (vhod && y < vhod.h+.8*u && ox < vhod.x+2.2*u && ox+ow > vhod.x-2.2*u) continue; okna.push(box(ox, y, ow, oh)); } }
  const verh = X => { let m = 0; for (const p of k) p.forEach((a, j) => { const b = p[(j+1)%p.length]; if ((a[0] > X) !== (b[0] > X)) m = Math.max(m, a[1] + (X-a[0])/(b[0]-a[0])*(b[1]-a[1])); }); return m; };
  const tx = truba ?? 0, ty = Math.min(verh(tx-.9*u), verh(tx+.9*u));
  return { id:'dom'+cifra+x, x, z, dom:true, start, truba:[x+tx, ty+4.6*u, z+.6], sloi:[
    { c:tc, p:box(tx-.95*u, ty-1.6*u, 1.9*u, 4.4*u) }, { c:C.white, p:box(tx-1.25*u, ty+2.5*u, 2.5*u, .9*u) },
    { c:C.white, p:k[0], h:k.slice(1), tol:1.6 }, ...okna.map(p => ({ c:C.deep, p, okno:true })),
    ...(vhod ? [{ c:C.red, p:vhod.p }, { c:C.white, p:vhod.ruchka }] : []) ] };
}
// ---------- мелкие герои ----------
const sdvig = (p, x, y, s = 1) => p.map(([a, b]) => [a*s+x, b*s+y]);
const luch = (x, y, r, r2, n, f = Math.PI/2) => Array.from({ length:n*2 }, (_, i) => { const q = i%2 ? r2 : r, a = f + i*Math.PI/n; return [x+q*Math.cos(a), y+q*Math.sin(a)]; });
const LICO = '#ffe1d6';
const chelovek = (s, palto, shapkaC, y = 0, x = 0) => [
  { c:C.dark, p:sdvig(box(-.9,0,.7,1.6), x, y, s) }, { c:C.dark, p:sdvig(box(.2,0,.7,1.6), x, y, s) },
  { c:palto, p:sdvig([[-1.9,1.3],[1.9,1.3],[1.1,5.2],[-1.1,5.2]], x, y, s) }, { c:LICO, p:sdvig(krug(0,6.3,1.45), x, y, s) }, { c:C.dark, p:sdvig(krug(-.5,6.4,.17,12), x, y, s) }, { c:C.dark, p:sdvig(krug(.5,6.4,.17,12), x, y, s) },
  { c:shapkaC, p:sdvig([[-1.6,7],[1.6,7],[1.05,8.5],[-1.05,8.5]], x, y, s) }, { c:C.white, p:sdvig(krug(0,8.8,.55), x, y, s) },
  { c:C.white, p:sdvig(box(-1.25,4.7,2.5,.65), x, y, s) } ];
const lampy = (tochki, r = .55) => tochki.map(([x, y]) => ({ c:C.white, p:krug(x, y, r, 16), okno:true }));
const holmy = (id, z, c, p) => ({ id, x:0, z, sloi:[{ c, p }] });
const snegopad = (seed, n, y1 = -9) => Array.from({ length:n }, (_, i) => { const r = k => { const v = Math.sin((i+1)*k*seed)*43758.5453; return v-Math.floor(v); }; return [(r(12.9)-.5)*37, -25+r(78.2)*(25+y1), .25+r(37.7)*.35]; });

// ---------- дни ----------
const DNI = {
  1: den1,
  // каток: двое катаются по льду перед домом
  2: () => { const led = Array.from({ length:48 }, (_, i) => { const a = i/48*6.2832; return [.5+16.2*Math.cos(a)*(1+.04*Math.sin(3*a)), 17.2+6*Math.sin(a)]; });
    const krugi = (f, r) => t => { const a = f - t*.75; return { dx:r*13*(Math.cos(a)-Math.cos(f)), dz:r*4*(Math.sin(a)-Math.sin(f)), dy:0, rz:-Math.sin(a)*.16+Math.sin(f)*.16 }; };
    return { nebo:C.deep, zvezdy:snegopad(1.7, 22), pol:[{ c:'#e58b97', p:led.map(([x, y]) => [.5+(x-.5)*1.03, 17.2+(y-17.2)*1.07]) }, { c:C.white, p:led }, { c:C.shade, p:[[-9,15.6],[5,13.9],[5.1,14.2],[-9,16]] }, { c:C.shade, p:[[-4,20.6],[11,18.4],[11,18.8],[-4,20.9]] }], sledy:[], el:[
      holmy('gory1', -5, C.dark, [[-19.5,-1],[19.5,-1],[19.5,6],[12,9],[4,6],[-5,10],[-12,6.5],[-19.5,9]]),
      { id:'e1', x:-16, z:-1, sloi:elka(13,7,1,C.red,C.deep) }, { id:'e2', x:-9.8, z:1, sloi:elka(16,8,2,C.red,C.deep) }, { id:'e3', x:16.4, z:-1, sloi:elka(12,6,4,C.red,C.deep) }, { id:'e4', x:12.6, z:2, sloi:elka(17,8,3,C.red,C.deep) },
      dom('2', 1.6, 6.5, 28, { truba:3 }),
      { id:'k1', x:-7, z:16.5, sloi:chelovek(1, C.red, C.dark), dvizh:krugi(2.6,.8) }, { id:'k2', x:7.5, z:19.6, sloi:chelovek(.78, C.dark, C.red), dvizh:krugi(.6,.72) } ] }; },
  // ёлка с гирляндой, под ней коробки календаря
  4: () => { const H = 33, W = 18, ogni = [[-5.6,6.5],[-1.9,5.4],[2.2,5.9],[6,7.2],[-4.2,12.6],[-.6,11.8],[3.2,12.6],[-3,18.8],[.5,18.2],[3,19.4],[-1.4,24.4],[1.2,24.9]];
    const kor = (x, z, s, c, l) => ({ id:'p'+x, x, z, sloi:[{ c, p:box(-s/2,0,s,s) }, { c:l, p:box(-s*.09,0,s*.18,s) }, { c:l, p:box(-s/2,s*.42,s,s*.17) }, { c:l, p:[[0,s],[-s*.32,s*1.32],[-s*.4,s*1.02]] }, { c:l, p:[[0,s],[s*.32,s*1.32],[s*.4,s*1.02]] }] });
    return { nebo:C.red, zvezdy:snegopad(2.3, 26), zerkalo:true, sledy:[], el:[
      holmy('gory1', -4, C.deep, [[-19.5,-1],[19.5,-1],[19.5,9],[11,12],[3,8.5],[-6,11],[-13,14],[-19.5,12]]),
      dom('4', -9.3, 8, 28, { truba:3.4 }),
      { id:'elka', x:9.3, z:16, sloi:[...elka(H,W,5,C.dark,C.red), ...lampy(ogni, .62), { c:C.white, p:luch(0, H+.6, 2.9, 1.25, 5), okno:true }] },
      kor(-2.6, 19.5, 4.6, C.red, C.white), kor(2.6, 21.5, 3.6, C.dark, C.white), kor(15.6, 21, 4, C.red, C.white),
      { id:'c', x:-10.5, z:20.5, sloi:chelovek(1.05, C.deep, C.red) } ] }; },
  // ночь: звезда поднимается над домом
  6: () => ({ nebo:C.dark, zvezdy:snegopad(3.1, 40, -4), pol:[], sledy:[[-12,24],[-10.6,22.6],[-11.2,21],[-9.6,19.8]], el:[
      { id:'zvezda', x:-10.5, z:-5, sloi:[{ c:C.white, p:luch(0,14,6,1.5,4), okno:true }, { c:C.white, p:luch(0,14,3.4,1.2,4,Math.PI/4), okno:true }], dvizh:t => ({ dy:18*(1-Math.exp(-t*.9)), rz:Math.sin(t*.8)*.12, s:1+.09*Math.sin(t*2.4) }), piv:[0,14] },
      holmy('gory1', 0, C.deep, [[-19.5,-1],[19.5,-1],[19.5,9],[13,6.5],[5,7],[-3,3.5],[-11,5],[-19.5,3]]),
      dom('6', 7, 12, 31, { truba:2.2, tc:C.red }),
      { id:'e1', x:-15.8, z:9, sloi:elka(11,6,2,C.red,C.deep) }, { id:'e2', x:16.6, z:19, sloi:elka(12,5.8,5,C.red,C.deep) },
      { id:'c1', x:-8, z:18, sloi:chelovek(1.15, C.red, C.dark) }, { id:'c2', x:-3.6, z:19, sloi:chelovek(.8, C.deep, C.red) } ] }),
  // горка: санки съезжают по склону
  9: () => { const verh = [[-19.5,17.5],[-15,17.2],[-11,15.4],[-5,10.2],[1,5.6],[7,2.9],[13,1.9],[19.5,1.6]];
    const f = x => { let i = 1; while (i < verh.length-1 && verh[i][0] < x) i++; const [a, b] = [verh[i-1], verh[i]]; return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); }, x0 = -14, fy = f(x0);
    const ugol = x => Math.atan2(f(x+1.5)-f(x-1.5), 3);
    const sani = (x, y) => [{ c:C.dark, p:sdvig([[-2.6,.0],[2.4,.0],[3.2,.9],[2.9,1.1],[2.2,.4],[-2.6,.4]], x, y) }, { c:C.dark, p:sdvig(box(-2.4,.9,4.4,.6), x, y) }, ...chelovek(.72, C.red, C.dark, y+1.2, x-.3)];
    return { nebo:C.red, zvezdy:snegopad(4.7, 20), pol:[], sledy:[], el:[
      holmy('gory2', -3.5, C.deep, [[-19.5,-1],[19.5,-1],[19.5,12],[14,16],[8,9],[1,14],[-6,8],[-13,12],[-19.5,9]]),
      dom('9', 9.6, 5, 28, { truba:-1.5 }),
      { id:'e0', x:-17, z:4.6, sloi:elka(13,6,3,C.dark,C.deep) },
      { id:'gorka', kraj:true, x:0, z:16, sloi:[{ c:C.white, p:[[-19.5,0],[19.5,0],...[...verh].reverse()] }, { c:C.shade, p:[[-19.5,0],[12,0],[4,1.6],[-4,5],[-12,9.4],[-19.5,11]] }] },
      { id:'sani', x:x0, z:17, sloi:sani(0, fy), piv:[0,fy], nakl:ugol(x0), dvizh:t => { const p = t%5.2, k = p < 2 ? (p/2)**2 : p < 2.8 ? 1 : p < 4.8 ? 1-(p-2.8)/2 : 0, x = x0+k*28; return { dx:x-x0, dy:f(x)-fy, rz:ugol(x)-ugol(x0) }; } },
      { id:'e5', x:-13.8, z:24.2, sloi:elka(9.5,6,6,C.dark,C.deep) }, { id:'c', x:14.6, z:23, sloi:chelovek(.95, C.deep, C.red) } ] }; },
  // гости: два дома, между ними гирлянда, посередине чайник и чашки
  11: () => { const prov = x => 21.5 + (x*x)*.1 - 1.2, nit = Array.from({ length:13 }, (_, i) => -6.7+i*13.4/12), L = nit.map(x => [x, prov(x)]);
    return { nebo:C.deep, zvezdy:snegopad(5.9, 26), pol:[], sledy:[], el:[
      holmy('gory1', -3, C.dark, [[-19.5,-1],[19.5,-1],[19.5,7],[13,10],[5,7],[-2,12],[-9,8],[-19.5,11]]),
      { id:'e1', x:-1.1, z:4, sloi:elka(10,5.6,4,C.red,C.deep) },
      dom('1', -12.6, 11, 30, { truba:2.2, start:.9 }), dom('1', 11, 11, 30, { truba:2.2, start:1.1 }),
      { id:'girlyanda', x:-1.1, z:13.1, start:1.9, sloi:[{ c:C.white, p:[...L, ...[...L].reverse().map(([x, y]) => [x, y+.35])] }, ...lampy(nit.slice(1,-1).filter((_, i) => i%2 === 0).map(x => [x, prov(x)-.7]), .8)] },
      { id:'c1', x:-6.6, z:20, sloi:chelovek(1.1, C.red, C.dark) }, { id:'c2', x:7.4, z:20, sloi:chelovek(1.1, C.dark, C.red) }, { id:'c3', x:11, z:21.5, sloi:chelovek(.8, C.red, C.deep) },
      { id:'stol', x:.4, z:21.5, sloi:[{ c:C.deep, p:box(-3.4,0,.6,2.6) }, { c:C.deep, p:box(2.8,0,.6,2.6) }, { c:C.dark, p:box(-4,2.6,8,.7) },
        { c:C.red, p:[...krug(-.2,4.9,1.65)] }, { c:C.red, p:[[1.1,4.4],[3,5.8],[2.6,6.1],[1,5.4]] }, { c:C.white, p:box(-1,6.3,1.6,.4) }, { c:C.white, p:krug(-.2,7,.38) }, { c:C.white, p:[[-3.5,3.3],[-2.3,3.3],[-2.1,4.4],[-3.7,4.4]] }, { c:C.white, p:[[2.2,3.3],[3.2,3.3],[3.4,4.2],[2,4.2]] }] } ] }; },
  // салют в ночь на старый Новый год
  13: () => { const zalp = (id, x, y, r, n, f) => ({ id, x, z:-3, sloi:[{ c:C.red, p:luch(0,y,r,r*.3,n), okno:f%2 === 0 }, { c:C.white, p:luch(0,y,r*.62,r*.2,n,Math.PI/2+Math.PI/n), okno:f%2 === 1 }, { c:C.white, p:krug(0,y,r*.13) }], piv:[0,y],
      dvizh:t => { const p = ((t+f*.9)%3.2)/3.2, k = Math.min(1, p*3.2); return { dy:14, s:.12+1.35*(1-(1-k)**3)*(p > .8 ? (1-p)/.2 : 1), rz:p*.5 }; } });
    return { nebo:C.dark, zvezdy:snegopad(6.3, 24, -8), zerkalo:true, pol:[], sledy:[], el:[
      zalp('s1', -12, 15.5, 6.6, 9, 0), zalp('s2', 1.2, 17.5, 5.2, 8, 1), zalp('s3', 13.2, 14.5, 6.4, 10, 2),
      holmy('gory1', -1, C.deep, [[-19.5,-1],[19.5,-1],[19.5,5],[12,3.5],[4,6],[-4,3.5],[-12,6],[-19.5,4]]),
      dom('1', -9.4, 12, 24, { truba:1.6, start:.8, tc:C.red }), dom('3', 4.6, 12, 24, { truba:.4, start:1, tc:C.red }),
      { id:'e1', x:16.2, z:14.5, sloi:elka(13,6,2,C.red,C.deep) },
      { id:'c1', x:-11.5, z:21.5, sloi:chelovek(.95, C.red, C.dark) }, { id:'c2', x:-7, z:22.3, sloi:chelovek(1.1, C.dark, C.red) }, { id:'c3', x:-2.8, z:21.8, sloi:chelovek(.75, C.red, C.deep) }, { id:'c4', x:8.5, z:22, sloi:chelovek(1.05, C.deep, C.red) } ] }; },
};
// снежинки на небе не налезают на дома, ёлки и друг на друга
const doRebra = (x, y, a, b) => { const dx = b[0]-a[0], dy = b[1]-a[1], t = Math.max(0, Math.min(1, ((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy || 1))); return Math.hypot(x-a[0]-t*dx, y-a[1]-t*dy); };
const chisto = S => { const li = S.el.filter(e => !e.id.startsWith('gory')).flatMap(e => e.sloi.map(l => l.p.map(([x, y]) => [e.x+x, e.z-y])));
  return S.zvezdy.filter(([x, z, r], i, v) => li.every(p => p.every((a, j) => doRebra(x, z, a, p[(j+1)%p.length]) > r+.5)) && v.slice(0, i).every(q => Math.hypot(q[0]-x, q[1]-z) > q[2]+r+.8)); };
export const scenaDnya = den => { const S = { nebo:C.red, zvezdy, zemlya, sledy, pol:[], ...DNI[den]() }; if (String(den) !== '1') S.zvezdy = chisto(S); return S; };

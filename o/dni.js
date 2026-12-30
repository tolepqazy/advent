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

// ---------- дни: у каждого свой фокус (само действие — в fokusy.js) ----------
export const oval = (cx, cz, rx, rz, n = 64, v = .035) => Array.from({ length:n }, (_, i) => { const a = i/n*6.2832, k = 1 + v*Math.sin(3*a+.6) + v*.6*Math.sin(5*a+2); return [cx+rx*k*Math.cos(a), cz+rz*k*Math.sin(a)]; });
export const OZERO = oval(0, 3.4, 14.6, 17.6);
export const cifraNaPolu = (c, h, x, z) => CIFRY[c].map(k => k.map(([a, b]) => [x+a*h, z+h/2-b*h]));
export const ryba = (s = 1) => [[-2.6,0],[-1.6,.95],[0,1.25],[1.5,.7],[2.3,0],[3.8,1.15],[3.4,0],[3.8,-1.15],[2.3,0],[1.5,-.7],[0,-1.25],[-1.6,-.95]].map(([x, y]) => [x*s, y*s]);
const polosa = (t, w) => t.slice(1).map((b, i) => { const a = t[i], d = Math.hypot(b[0]-a[0], b[1]-a[1]), nx = -(b[1]-a[1])/d*w/2, ny = (b[0]-a[0])/d*w/2; return [[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]; });
export const ELKA4 = { x:2.6, z:15.5, h:40, w:26 };
export const CHETYRE = [[2,31],[2,26.4],[2,21.8],[2,17],[2,12.2],[2,7.8],[-.6,27.2],[-2.7,23.4],[-4.5,20],[-6.2,16.8],[-2.2,17],[5.8,17]].map(([x, y]) => [x*.95, y*.93]);
export const PROCHIE4 = [[-7.4,9.6],[7.2,10.6],[-2.9,10.8],[5.2,23],[-9.6,6.6],[9.4,6.7]].map(([x, y]) => [x*.95, y*.93]);
export const SHEST = [[3.6,9],[.5,9.8],[-2.6,7.8],[-4.1,4],[-4.1,0],[-2.5,-3],[.5,-4],[3.4,-2.6],[4.1,.6],[2.5,3.4],[-.4,4.1],[-3,2.8]];
export const DEVYAT = [[.4,-10.8],[-4.8,-8.2],[-5.2,-2.6],[-.4,.4],[4.8,-2],[5.6,-7.4],[5.4,3.4],[3.8,8.4],[-.8,11.8]];
export const KOM0 = [-11.5, 15.5];
export const RAKETY = [...Array(7)].map((_, i) => [-15+i*5, 13.5]).concat([...Array(6)].map((_, i) => [-12.5+i*5, 20.5]));
const raketa = (c, s = 1) => [{ c:C.shade, p:box(-.16*s,0,.32*s,3.4*s) }, { c, p:box(-1.05*s,2.6*s,2.1*s,4.4*s) }, { c:C.white, p:box(-1.05*s,4.1*s,2.1*s,.9*s) }, { c:c === C.red ? C.white : C.red, p:[[-1.4*s,7*s],[1.4*s,7*s],[0,9.4*s]] }];
const DNI = {
  1: den1,
  // прорубь: открытка становится окном под лёд
  2: () => ({ nebo:C.snow, zvezdy:[], sledy:[], rovno:true, zemlya:[[-19.5,-40],[19.5,-40]], polPechat:true, dyra:OZERO, bezSnega:true, fokus:'prorub',
    pol:[{ c:'#e58b97', p:oval(0,3.4,15.3,18.3) }, { c:C.white, p:OZERO },
      ...[[[-4,-7],[-9,-11],[-10.5,-10.4]],[[6,-6],[10,-9]],[[-6.5,12],[-10.5,11],[-12,13]],[[7,13],[10.6,16]],[[-5,1],[-10,2.4],[-11.6,.6]],[[6,3],[11,2],[12.4,4]]].flatMap(t => polosa(t, .35)).map(p => ({ c:C.shade, p })),
      { c:C.dark, p:cifraNaPolu('2', 25, 0, 3)[0] }, { c:C.red, p:ryba(.72).map(([x, y]) => [x-.4, y+13.2]) }, { c:C.shade, p:ryba(.6).map(([x, y]) => [-x+1, y-7.4]) }, { c:C.red, p:ryba(.5).map(([x, y]) => [x*.8+y*.6+.6, -x*.6+y*.8+4.6]) }],
    el:[ { id:'e1', x:-15.3, z:-13, sloi:elka(12,7,1,C.red,C.deep) }, { id:'e2', x:15.2, z:-12.4, sloi:elka(12.5,7.4,2,C.dark,C.deep) }, { id:'e3', x:-7.4, z:-16.2, sloi:elka(9,5.4,4,C.dark,C.red) }, { id:'e5', x:5.6, z:-16.6, sloi:elka(8.4,5,3,C.red,C.deep) },
      { id:'konki', x:-14.6, z:23.4, sloi:[[-2.3,0],[1.9,.5]].flatMap(([a, b]) => [{ c:C.dark, p:[[a-1.9,b+.1],[a+2.2,b+.1],[a+2.7,b+.6],[a+2.5,b+.8],[a+2,b+.5],[a-1.9,b+.5]] }, { c:C.dark, p:box(a-1.3,b+.4,.4,1) }, { c:C.dark, p:box(a+1,b+.4,.4,1) }, { c:C.red, p:[[a-1.6,b+1.3],[a+1.9,b+1.3],[a+1.9,b+2.3],[a+.5,b+3.1],[a+.4,b+5.4],[a-1.6,b+5.4]] }, { c:C.white, p:box(a-1.8,b+4.9,2.4,.9) }]) },
      { id:'udochka', x:14.6, z:22.4, sloi:[{ c:C.dark, p:[[-1,3.4],[-.7,3.1],[-8.8,11.9],[-9.1,12]] }, { c:C.dark, p:box(-9.12,6.5,.16,5.5) }] },
      { id:'rybak', x:15.4, z:23.6, sloi:chelovek(1.05, C.red, C.dark) } ] }),
  // голая ёлка: наряжается касаниями
  4: () => { const E = ELKA4, g = [[-6.6,24.2],[-6.6,17.6],[-11.4,22],[-4.6,22]];
    return { nebo:C.red, zvezdy:snegopad(2.3, 26), zerkalo:true, sledy:[], bezSnega:true, fokus:'elka',
      pol:[...polosa(g, .4).map(p => ({ c:C.dark, p })), ...[[-6.6,24],[-6.6,19.8],[-6.6,17.6],[-9,19.8],[-11.4,22],[-9,22],[-4.6,22]].map(([x, z]) => ({ c:C.red, p:krug(x, z, .62, 16) }))],
      el:[ holmy('gory1', -4, C.deep, [[-19.5,-1],[19.5,-1],[19.5,9],[11,12],[3,8.5],[-6,11],[-13,14],[-19.5,12]]),
        { id:'e1', x:-16.2, z:0, sloi:elka(11,6,2,C.red,C.dark) }, { id:'e2', x:-11.4, z:3, sloi:elka(8,5,1,C.dark,C.red) },
        { id:'elka', x:E.x, z:E.z, start:.7, sloi:elka(E.h, E.w, 5, C.dark, '#870a1a').filter((l, i) => i < 1 || i % 2 === 1) },
        { id:'korobka', x:-13.4, z:15.5, sloi:[{ c:C.dark, p:krug(-2.2,5.1,1.3) }, { c:C.white, p:krug(.4,5.4,1.4) }, { c:C.deep, p:krug(2.6,5,1.2) }, { c:C.red, p:box(-4,0,8,5) }, { c:C.white, p:box(-4,2.1,8,.9) }] },
        { id:'kot', x:13.8, z:22.6, sloi:[{ c:C.dark, p:[[1.6,.4],[3.6,.6],[4.2,3.4],[3.5,3.5],[3.1,1.4],[1.6,1.4]] }, { c:C.dark, p:[[-2,0],[2,0],[1.7,3],[.9,4.6],[-.9,4.6],[-1.7,3]] }, { c:C.dark, p:krug(0,5.7,1.7) }, { c:C.dark, p:[[-1.6,6.2],[-1.5,8.3],[-.3,7.2]] }, { c:C.dark, p:[[1.6,6.2],[1.5,8.3],[.3,7.2]] }, { c:C.light, p:krug(-.6,5.9,.27,12) }, { c:C.light, p:krug(.6,5.9,.27,12) }, { c:C.red, p:box(-1.2,3.9,2.4,.6) }] } ] }; },
  // ночь: найти самую яркую звезду
  6: () => ({ nebo:C.dark, zvezdy:[...SHEST.map(([x, y]) => [x*1.5-5, -12-y*1.15+3, .72]), ...snegopad(3.1, 60, 4)], pol:[], sledy:[], bezSnega:true, noch:.8, fokus:'zvezdy', zemlya:[[-19.5,4],[-9,2.6],[2,4.6],[11,3],[19.5,4.4]], el:[
      { id:'e1', x:-16, z:12, sloi:elka(8,5,2,C.red,C.deep) }, { id:'e2', x:16.4, z:13, sloi:elka(10,5.6,5,C.red,C.deep) }, { id:'e3', x:12, z:11.5, sloi:elka(6.5,4,3,C.deep,C.red) },
      { id:'teleskop', x:4.6, z:20, sloi:[{ c:C.dark, p:[[-.3,5],[.3,5],[-2.4,0],[-3,0]] }, { c:C.dark, p:[[-.3,5],[.3,5],[3,0],[2.4,0]] }, { c:C.dark, p:box(-.25,0,.5,5) }, { c:C.red, p:[[-3.4,3.2],[-2.7,2],[5.4,7.4],[4.4,9.1]] }, { c:C.white, p:[[4.4,9.1],[5.4,7.4],[6.2,7.9],[5.2,9.7]] }] },
      { id:'c1', x:-1.8, z:20.6, sloi:chelovek(1.15, C.red, C.dark) }, { id:'c2', x:-6.6, z:21.6, sloi:chelovek(.82, C.deep, C.red) } ] }),
  // снежный ком: собрать девять сугробов
  9: () => ({ nebo:C.snow, zvezdy:[], sledy:[], rovno:true, zemlya:[[-19.5,-40],[19.5,-40]], bezSnega:true, fokus:'kom', pol:[{ c:C.shade, p:oval(0,2.4,17.4,21) }],
    el:[ { id:'e1', x:-15.6, z:-14, sloi:elka(11,6.6,1,C.dark,C.deep) }, { id:'e2', x:-8.8, z:-15.4, sloi:elka(9.6,6,2,C.red,C.deep) }, { id:'e3', x:9.4, z:-15.2, sloi:elka(10,6,4,C.dark,C.red) }, { id:'e4', x:15.8, z:-13.4, sloi:elka(11.6,6.8,3,C.red,C.deep) }, { id:'e5', x:0, z:-17, sloi:elka(8,5,6,C.dark,C.deep) },
      ...DEVYAT.map(([x, z], i) => ({ id:'sug'+i, pechat:true, x, z, sloi:[{ c:'#d98792', p:krug(.25,.35,1.95).map(([a, b]) => [a, b*.62]) }, { c:C.white, p:krug(0,.8,1.75).map(([a, b]) => [a, b*.8]) }] })),
      { id:'kom', pechat:true, x:KOM0[0], z:KOM0[1], sloi:[{ c:'#d98792', p:krug(.4,1,2.3) }, { c:C.white, p:krug(0,1.6,2.1) }] },
      { id:'c1', x:14.6, z:21.5, sloi:chelovek(1.15, C.red, C.dark) },
      { id:'sanki', x:-14, z:24, sloi:[{ c:C.dark, p:[[-3,0],[3,0],[4,1.2],[3.6,1.4],[2.8,.5],[-3,.5]] }, { c:C.dark, p:box(-2.2,.4,.4,1.4) }, { c:C.dark, p:box(1.8,.4,.4,1.4) }, { c:C.red, p:box(-3,1.7,6,.8) }] } ] }),
  // чай: пар складывается в слова
  11: () => { const chashka = [{ c:C.shade, p:krug(0,.35,3.4).map(([a, b]) => [a, b*.24+.35]) }, { c:C.red, p:[[1.9,1.4],[3.7,1.8],[3.7,3.7],[1.9,4],[1.9,3.3],[3,3.1],[3,2.3],[1.9,2]] }, { c:C.red, p:[[-1.5,.4],[1.5,.4],[2.4,4.6],[-2.4,4.6]] }, { c:C.white, p:[[-2.1,3],[2.1,3],[2.25,3.7],[-2.25,3.7]] }];
    const odin = h => CIFRY['1'].map(c => c.map(([x, y]) => [x*h, y*h+5.2]))[0];
    return { nebo:C.red, zvezdy:[], sledy:[], rovno:true, zemlya:[[-19.5,2],[19.5,2]], bezSnega:true, fokus:'chaj', pol:[{ c:C.white, p:oval(0,16,17.6,8.4,64,0) }, { c:C.shade, p:oval(0,16,15.6,7,64,0) }, { c:C.snow, p:oval(0,16,15,6.6,64,0) }],
      el:[ { id:'goryokno', x:0, z:-3, sloi:[{ c:C.shade, p:box(-13.5,2,27,20.5) }, { c:C.dark, p:box(-12.3,3.4,11.6,17.8) }, { c:C.dark, p:box(.7,3.4,11.6,17.8) }, ...[[-10,17],[-5,19],[-8,12],[-3,14],[-11,8],[4,18],[9,15],[3,11.5],[11,19.4],[7.5,9]].map(([x, y], i) => ({ c:C.white, p:krug(x, y, .3+(i%3)*.12, 12) })),
          { c:C.deep, p:[[-17.4,1],[-11.4,1],[-12.6,9],[-9.6,22.8],[-17.4,22.8]] }, { c:C.deep, p:[[17.4,1],[11.4,1],[12.6,9],[9.6,22.8],[17.4,22.8]] }] },
        { id:'par1', pechat:true, x:-4.6, z:12.6, sloi:[{ c:C.white, p:odin(19) }] }, { id:'par2', pechat:true, x:5, z:12.6, sloi:[{ c:C.white, p:odin(19) }] },
        { id:'ch1', x:-5.2, z:12.6, sloi:chashka }, { id:'ch2', x:4.6, z:12.6, sloi:chashka },
        { id:'chajnik', x:-.6, z:21.6, sloi:[{ c:C.dark, p:[[3.4,2.6],[7.8,6.6],[7,7.4],[3,5]] }, { c:C.dark, p:[[-3.6,2],[-6.8,3],[-6.8,6.4],[-3.4,6.6],[-3.4,5.6],[-5.8,5.4],[-5.8,3.8],[-3.6,3.1]] }, { c:C.dark, p:krug(0,3.9,4.1).map(([a, b]) => [a, Math.max(0, b)]) }, { c:C.red, p:box(-3.9,3,7.8,1.3) }, { c:C.white, p:box(-2,7.6,4,.6) }, { c:C.white, p:krug(0,8.8,.8) }] },
        { id:'pech', x:13.4, z:19, sloi:[{ c:C.dark, p:krug(-1.4,1.5,1.5) }, { c:C.deep, p:krug(1.2,1.5,1.5) }, { c:C.red, p:krug(0,3.6,1.5) }, { c:C.white, p:krug(-.4,4,.25,10) }, { c:C.white, p:krug(.5,3.2,.25,10) }] } ] }; },
  // тринадцать ракет: каждую запускает палец
  13: () => { const doma = [[-19.5,8],[-16,8],[-16,11],[-13,13.4],[-10,11],[-10,7],[-7,7],[-7,12],[-2,12],[-2,8],[.5,8],[3,10.4],[5.5,8],[5.5,13],[10,13],[10,9],[13,9],[15,11],[17,9],[19.5,9]].reverse();
    return { nebo:C.dark, zvezdy:snegopad(6.3, 40, -9), pol:[], sledy:[], bezSnega:true, noch:.62, fokus:'salyut', el:[
      { id:'gorydoma', x:0, z:0, sloi:[{ c:C.deep, p:[[-19.5,-1],[19.5,-1],...doma] }, ...[[-14.4,7],[-12.6,7],[-14.4,3.6],[-5.8,8.6],[-3.8,8.6],[-5.8,5],[2.4,5.6],[7,9.6],[8.8,9.6],[7,6],[8.8,2.6],[14.4,5.4]].map(([x, y]) => ({ c:C.white, p:box(x-.55, y, 1.1, 1.7), okno:true }))] },
      { id:'c1', x:-15.2, z:6.6, sloi:chelovek(.72, C.red, C.deep) }, { id:'c2', x:-11.6, z:6.8, sloi:chelovek(.62, C.dark, C.red) }, { id:'c3', x:11.4, z:6.6, sloi:chelovek(.72, C.dark, C.red) }, { id:'c4', x:15, z:6.9, sloi:chelovek(.6, C.red, C.deep) },
      ...RAKETY.map(([x, z], i) => ({ id:'r'+i, x, z, sloi:raketa([C.red, C.dark, C.deep][i%3], .82) })) ] }; },
};
export const scenaPoDnyu = d => DNI[d];
// снежинки на небе не налезают на дома, ёлки и друг на друга
const doRebra = (x, y, a, b) => { const dx = b[0]-a[0], dy = b[1]-a[1], t = Math.max(0, Math.min(1, ((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy || 1))); return Math.hypot(x-a[0]-t*dx, y-a[1]-t*dy); };
const chisto = S => { const li = S.el.filter(e => !e.id.startsWith('gory')).flatMap(e => e.sloi.map(l => l.p.map(([x, y]) => [e.x+x, e.z-y])));
  return S.zvezdy.filter(([x, z, r], i, v) => li.every(p => p.every((a, j) => doRebra(x, z, a, p[(j+1)%p.length]) > r+.5)) && v.slice(0, i).every(q => Math.hypot(q[0]-x, q[1]-z) > q[2]+r+.8)); };
export const scenaDnya = den => { const S = { nebo:C.red, zvezdy, zemlya, sledy, pol:[], ...DNI[den]() }; if (String(den) !== '1') S.zvezdy = chisto(S); return S; };

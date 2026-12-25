/* Motor do jogo: controles, câmera, conversas, capítulos */
'use strict';
const CAPS = LIVRO.trim().split(/^@@/m).filter(Boolean).map(t => {
  const [cab, ...ls] = t.trim().split('\n').map(s => s.trim()).filter(Boolean), [tit, sub] = cab.split('|'), k = ls.indexOf('>>>'), k2 = ls.indexOf('>>>', k + 1);
  return {tit, sub, a: ls.slice(0, k), b: ls.slice(k + 1, k2 < 0 ? undefined : k2), d: k2 < 0 ? null : ls.slice(k2 + 1)};
});
const ULT = CAPS.length - 1, CH = 'nossahistoria3d', rot = i => i === ULT ? 'Epílogo' : `Capítulo ${i + 1}`;
let cap = -1, feitos = [], ELA, ELE, SPIKE, JUDITE, EU, OUTRO, segue = false, preso = 0, livre = false, temPulo = false, TOK = 0, tempo = 0, tremor = 0, chuva = 0;
const P = {x: 0, y: 0, z: 0, vy: 0, chao: true, atordoa: 0, lado: 0, tl: 0}, trilha = [];
const salva = (c = cap) => { try { localStorage.setItem(CH, JSON.stringify({cap: c, feitos})); } catch {} };
const liberado = () => { let i = 0; while (i < ULT && feitos.includes(i)) i++; return i; };

/* ---------- espera: cada função roda por quadro até devolver algo ---------- */
let fila = [];
const passo = f => new Promise(ok => fila.push({tk: TOK, f, ok}));
const espera = s => passo(dt => (s -= dt) <= 0);
const anima = (s, f) => { let t = 0; return passo(dt => { t = Math.min(1, t + dt / s); f(t); return t >= 1; }); };
const nunca = () => new Promise(() => {});

/* ---------- tela ---------- */
const objetivo = (t, grande) => { $('missao').hidden = !t; $('alvo').textContent = t || ''; $('missao').className = grande ? 'grande' : ''; if (!t) { placar(''); barra(-1); aponta(null); } };
const placar = t => $('placar').textContent = t;
const barra = p => { $('barra').hidden = p < 0; if (p >= 0) $('barra').firstChild.style.width = lim(p, 0, 1) * 100 + '%'; };
let tAviso = 0; const aviso = (t, s = 2.6) => { $('aviso').textContent = t; $('aviso').classList.add('on'); tAviso = s; };
const veu = async (f, cor) => { $('veu').classList.add('on'); await espera(.45); await f(); await espera(.12); $('veu').classList.remove('on'); };
async function cartaz(tit, sub, s = 2.8) { $('cTit').textContent = tit; $('cSub').textContent = sub || ''; $('cartaz').classList.add('on'); await espera(s); $('cartaz').classList.remove('on'); }

/* ---------- fotos 3D na frente da câmera ---------- */
const MOSTRA = new T.Group(); let fotoT = 0, fotoSai = null;
function mostraFotos(ks) {
  tiraFotos(); const g = new T.Group(); g.userData.n = ks.length; ks.forEach((k, i) => { const p = polaroid(k, 1); p.userData.i = i; g.add(p); p.userData.pronto.then(() => p.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.depthTest = false; o.material.fog = false; o.material.transparent = true; o.renderOrder = o === p.userData.foto ? 1002 + i * 2 : 1001 + i * 2; o.castShadow = o.receiveShadow = false; } })); }); MOSTRA.add(g); g.userData.t = 0; S.vira();
}
function tiraFotos() { MOSTRA.children.forEach(g => g.userData.sai = true); }
function andaFotos(dt) {
  const d = 3, hT = 2 * d * Math.tan(cam.fov * PI / 360), wT = hT * cam.aspect, folha = $('fala').hidden ? 0 : $('falaF').offsetHeight / innerHeight, alt = 1 - folha - .035, topo = innerHeight > 560 ? .085 : .03;
  for (const g of [...MOSTRA.children]) {
    const u = g.userData; u.t = u.sai ? u.t - dt * 3.4 : Math.min(1, u.t + dt * 1.7); if (u.t <= 0 && u.sai) { MOSTRA.remove(g); continue; }
    const e = CALMO ? 1 : 1 - Math.pow(1 - u.t, 3), H = hT * (alt - topo), W = wT * .9, n = u.n;
    g.position.set(0, hT / 2 - hT * topo - H / 2, -d);
    g.children.forEach((p, i) => { const q = p.userData; if (!q.w) return; const cx = n > 1 ? (i % 2 - .5) : 0, cy = n > 1 ? .5 - Math.floor(i / 2) : 0, s = n > 1 ? Math.min(H / 2.15 / q.h, W / 2.1 / q.w, .9) : Math.min(H / q.h, W / q.w); p.scale.setScalar(s * mix(.2, 1, e)); const tt = tempo + i * 1.7;
      p.position.set(cx * s * 1.12 * q.w, cy * s * 1.1 * q.h + (1 - e) * -hT, 0); p.rotation.set(Math.sin(tt * 1.1) * .05 * (CALMO ? 0 : 1), (1 - e) * 5 + Math.sin(tt * .8) * .13 * (CALMO ? 0 : 1), (n > 1 ? (i % 3 - 1) * .05 : -.025) + (1 - e) * .5); });
  }
}

/* ---------- conversas ---------- */
let falaOk = null, falaCorta = null;
function paginas(ls) { const pg = []; for (const l of ls) { if (l.startsWith('FOTO:')) { const [k, leg] = l.slice(5).split('|').map(s => s.trim()); pg.push({fotos: [k], t: leg || ''}); } else if (l.startsWith('ALBUM:')) { const [k, leg] = l.slice(6).split('|').map(s => s.trim()); pg.push({fotos: k.split(',').map(s => s.trim().replace('m-', '')), t: leg || ''}); } else if (l[0] === '!') pg.push({q: 1, t: l.slice(1)}); else { const u = pg[pg.length - 1]; if (u && u.ps && u.t.length + l.length < 230) { u.ps.push(l); u.t += l; } else pg.push({ps: [l], t: l}); } } return pg; }
async function fala(ls, o = {}) {
  const pg = paginas(ls), tk = TOK; if (!pg.length) return; livre = false; para(); document.body.classList.add('lendo'); JU.modo = 'segue'; if (!o.cam) camConversa(); $('fala').hidden = false; let pulou = false;
  for (let i = 0; i < pg.length && !pulou; i++) {
    const p = pg[i], T1 = $('falaT'); T1.className = p.q ? 'q' : p.fotos ? 'leg' : ''; T1.replaceChildren(...(p.ps || [p.t]).map(t => { const e = document.createElement('span'); e.textContent = t; return e; })); T1.hidden = !p.t; T1.scrollTop = 0;
    $('falaN').textContent = `${i + 1} de ${pg.length}`; if (p.fotos) mostraFotos(p.fotos); else tiraFotos(); if (p.q) S.coracao();
    $('corta').hidden = pg.length < 3; $('segue').focus({preventScroll: true});
    await new Promise(ok => { falaOk = ok; falaCorta = () => { pulou = true; ok(); }; }); if (tk !== TOK) return nunca(); S.toca();
  }
  falaOk = null; $('fala').hidden = true; document.body.classList.remove('lendo'); tiraFotos(); camLivre(); livre = true;
}
$('falaF').onclick = e => { if (e.target.id === 'corta') falaCorta && falaCorta(); else if (falaOk) falaOk(); };
function escolha(tit, desc, ops) { const tk = TOK; livre = false; para(); return new Promise(ok => { $('pT').textContent = tit; $('pD').textContent = desc || ''; $('painel').hidden = false; $('pO').replaceChildren(...ops.map((o, i) => { const b = document.createElement('button'); b.textContent = o; b.onclick = () => { if (tk !== TOK) return; S.certo(); $('painel').hidden = true; livre = true; ok(i); }; return b; })); $('pO').firstChild.focus({preventScroll: true}); }); }

/* ---------- câmera ---------- */
const C = {yaw: 0, inc: .4, d: 8, cine: null, px: new T.Vector3(0, 4, 12), ol: new T.Vector3(), quieto: 0};
const camLivre = () => { C.cine = null; };
const camEm = (pos, olha, o = {}) => { C.cine = {pos: new T.Vector3(...pos), olha: new T.Vector3(...olha), k: o.k || 2.2, gira: o.gira || 0}; if (o.ja) { C.px.copy(C.cine.pos); C.ol.copy(C.cine.olha); } };
function camConversa() { // de frente para quem está andando, com ele na parte de cima da tela
  const x = P.x, z = P.z, y = P.y, d = innerWidth < innerHeight ? 5.4 : 5.8, I = ILHAS.find(i => i.montada && Math.hypot(x - i.x, z - i.z) < i.R + 1), fora = I && Math.hypot(x - I.x, z - I.z) > 3 ? Math.atan2(x - I.x, z - I.z) : C.yaw; let a = fora + .4, mel = -99;
  for (const o of [.4, -.4, .85, -.85, 1.35, -1.35, 1.9, -1.9, 2.5, -2.5, 3.1]) { // procura um ângulo sem nada na frente
    const sx = Math.sin(fora + o), sz = Math.cos(fora + o); let folga = 9; if (I) for (const c of I.col) { const cx = I.x + c.x - x, cz = I.z + c.z - z, t = lim(cx * sx + cz * sz, .5, d + .8); folga = Math.min(folga, Math.hypot(cx - sx * t, cz - sz * t) - c.r); } if (I && I.i === 9) folga -= Math.max(0, I.alt(x + sx * d - I.x, z + sz * d - I.z) - y) * 2; const n = Math.min(folga, 1.1) * 4 - Math.abs(o); if (n > mel) { mel = n; a = fora + o; } }
  EU.alvoRy = a - .25; EU.olha = null; C.cine = {ang: a, fn: t => { const g = a + Math.sin(t * .16) * .22; C.a1.set(x + Math.sin(g) * d, y + 2.1, z + Math.cos(g) * d); C.a2.set(x, y + (innerWidth < innerHeight ? -.15 : .3), z); }, t: 0, k: 2.4}; }
C.a1 = new T.Vector3(); C.a2 = new T.Vector3();
function andaCam(dt) {
  const v = C.cine; let k = 7;
  if (v) { k = v.k; if (v.fn) { v.t += dt; v.fn(v.t); } else { C.a1.copy(v.pos); C.a2.copy(v.olha); } }
  else {
    const alto = innerWidth < innerHeight, d = C.d * (alto ? 1.22 : .95), h = Math.sin(C.inc) * d, r = Math.cos(C.inc) * d;
    C.a1.set(P.x + Math.sin(C.yaw) * r, P.y + 1.1 + h, P.z + Math.cos(C.yaw) * r); C.a2.set(P.x - Math.sin(C.yaw) * 1.6, P.y + 1.35, P.z - Math.cos(C.yaw) * 1.6);
    const hc = chao(C.a1.x, C.a1.z, 99); if (hc !== null && C.a1.y < hc + .8) C.a1.y = hc + .8;
  }
  const e = 1 - Math.exp(-dt * k); C.px.lerp(C.a1, e); C.ol.lerp(C.a2, 1 - Math.exp(-dt * (k + 1.5))); cam.position.copy(C.px);
  if (tremor > 0) { tremor = Math.max(0, tremor - dt * 1.4); if (!CALMO) { cam.position.x += Math.sin(tempo * 61) * tremor * .25; cam.position.y += Math.sin(tempo * 73) * tremor * .25; } } cam.lookAt(C.ol);
}

/* ---------- controles ---------- */
const teclas = {}, J = {x: 0, y: 0, on: null, sx: 0, sy: 0}; let ir = null, giro = null;
const para = () => { J.x = J.y = 0; J.on = null; ir = null; for (const k in teclas) teclas[k] = false; $('joy').classList.remove('on'); };
const DIR = {ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd'};
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || $('menu').open) return; if (DIR[e.code] && livre) { teclas[DIR[e.code]] = true; ir = null; e.preventDefault(); } if (e.code === 'Space' && livre && e.target.tagName !== 'BUTTON') { salta(); e.preventDefault(); } });
addEventListener('keyup', e => { if (DIR[e.code]) teclas[DIR[e.code]] = false; }); addEventListener('blur', () => para());
const salta = () => { if (livre && temPulo && P.chao && !P.atordoa) { P.vy = 7.9; P.chao = false; S.pop(); } };
$('pulaB').onpointerdown = e => { e.preventDefault(); salta(); }; $('pulaB').onclick = e => { if (e.detail === 0) salta(); };
{ const c = $('tela'); let t0 = 0, mv = 0;
  c.onpointerdown = e => { document.activeElement?.blur?.(); if (!livre) return; const toque = e.pointerType !== 'mouse'; try { c.setPointerCapture(e.pointerId); } catch {} if (J.on === null && !giro) { t0 = performance.now(); mv = 0; }
    if (toque && J.on === null) { J.on = e.pointerId; J.sx = e.clientX; J.sy = e.clientY; } else giro = {id: e.pointerId, x: e.clientX, y: e.clientY}; };
  c.onpointermove = e => { if (e.pointerId === J.on) { let dx = e.clientX - J.sx, dy = e.clientY - J.sy, l = Math.hypot(dx, dy); mv = Math.max(mv, l); if (l > 9) { ir = null; if (l > 58) { J.sx += dx * (1 - 58 / l); J.sy += dy * (1 - 58 / l); dx *= 58 / l; dy *= 58 / l; l = 58; } J.x = dx / 58; J.y = dy / 58; const j = $('joy'); j.style.left = J.sx + 'px'; j.style.top = J.sy + 'px'; j.firstChild.style.transform = `translate(${dx}px,${dy}px)`; j.classList.add('on'); } }
    else if (giro && e.pointerId === giro.id) { const dx = e.clientX - giro.x, dy = e.clientY - giro.y; mv += Math.abs(dx) + Math.abs(dy); if (mv > 5) { C.yaw -= dx * .006; C.inc = lim(C.inc + dy * .004, .12, 1.1); C.quieto = 2.5; } giro.x = e.clientX; giro.y = e.clientY; } };
  const fim = e => { if (e.pointerId === J.on) { J.on = null; J.x = J.y = 0; $('joy').classList.remove('on'); } else if (giro && e.pointerId === giro.id) giro = null; else return; if (e.type === 'pointerup' && mv < 9 && performance.now() - t0 < 350 && livre) toque(e.clientX, e.clientY); };
  c.onpointerup = fim; c.onpointercancel = fim; c.oncontextmenu = e => e.preventDefault(); c.onwheel = e => { C.d = lim(C.d + e.deltaY * .006, 5, 13); }; }
const raio = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 1, 0), 0), anel = {t: 0};
function toque(x, y) { raio.setFromCamera({x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2}, cam); let p = null; const I = ILHAS.find(i => i.montada && Math.hypot(P.x - i.x, P.z - i.z) < i.R + 1); if (I && I.solo) { const h = raio.intersectObject(I.solo)[0]; if (h && h.point.y > -.3) p = h.point; } if (!p) { plano.constant = -P.y; p = raio.ray.intersectPlane(plano, new T.Vector3()); } if (!p || Math.hypot(p.x - P.x, p.z - P.z) > 45) return; ir = {x: p.x, z: p.z, t: 6}; anel.t = 1; ANEL.position.set(p.x, p.y + .06, p.z); }

/* ---------- seta e farol que mostram para onde ir ---------- */
let SETA, FAROL, ANEL, alvo = null;
function montaGuias() {
  const s = new T.Shape(); s.moveTo(0, .42); s.lineTo(.34, -.2); s.lineTo(0, -.04); s.lineTo(-.34, -.2); s.closePath(); SETA = new T.Mesh(new T.ExtrudeGeometry(s, {depth: .07, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2}).rotateX(PI / 2), new T.MeshBasicMaterial({color: '#ffd15a', fog: false})); cena.add(SETA);
  FAROL = new T.Group(); const c = new T.Mesh(coracao(.2), new T.MeshLambertMaterial({color: '#ff4f6d', emissive: '#ff4f6d', emissiveIntensity: .45})); c.scale.setScalar(.6); const f = new T.Mesh(new T.CylinderGeometry(.5, .5, 7, 20, 1, true), new T.ShaderMaterial({transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;void main(){gl_FragColor=vec4(1.,.8,.4,(1.-h)*.34);}'})); f.position.y = 3.5; FAROL.add(c, f); FAROL.c = c; cena.add(FAROL); SETA.visible = FAROL.visible = false;
  ANEL = new T.Mesh(new T.RingGeometry(.32, .45, 30).rotateX(-PI / 2), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0, depthWrite: false})); cena.add(ANEL);
}
const aponta = (x, z, y, farol = true) => { alvo = x === null || x === undefined ? null : {x, z, y, farol}; };
function andaGuias(dt) {
  const v = alvo && livre && !C.cine; FAROL.visible = !!v && alvo.farol; SETA.visible = false; anel.t = Math.max(0, anel.t - dt * 2); ANEL.material.opacity = anel.t; ANEL.scale.setScalar(2 - anel.t);
  if (!v) return; const y = alvo.y === undefined ? (chao(alvo.x, alvo.z, 0) || 0) : alvo.y; FAROL.position.set(alvo.x, y, alvo.z); FAROL.c.position.y = 2.7 + Math.sin(tempo * 3) * .16; FAROL.c.rotation.y = tempo * 1.6;
  const dx = alvo.x - P.x, dz = alvo.z - P.z, l = Math.hypot(dx, dz); if (l > 3) { SETA.visible = true; const q = 1.15 + Math.sin(tempo * 5) * .09; SETA.position.set(P.x + dx / l * q, P.y + .13, P.z + dz / l * q); SETA.rotation.y = Math.atan2(dx, dz); }
}

/* ---------- céu ---------- */
const CA = {}; let ceuAlvo = CEUS[0], ceuVel = 1.1;
const CORES_CEU = ['topo','meio','hor','solCor','nuvCor','agua','hs','hg','dc'], NUM_CEU = ['az','el','solTam','estrelas','nuvem','hi','di'];
CORES_CEU.forEach(k => CA[k] = new T.Color(CEUS[0][k])); NUM_CEU.forEach(k => CA[k] = CEUS[0][k]);
const _ct = new T.Color();
const misturaCeu = (a, b, t) => { const r = {}; CORES_CEU.forEach(k => r[k] = '#' + new T.Color(a[k]).lerp(new T.Color(b[k]), t).getHexString()); NUM_CEU.forEach(k => r[k] = mix(a[k], b[k], t)); return r; };
function andaCeu(dt) {
  const e = 1 - Math.exp(-dt * ceuVel); CORES_CEU.forEach(k => CA[k].lerp(_ct.set(ceuAlvo[k]), e)); NUM_CEU.forEach(k => CA[k] = mix(CA[k], ceuAlvo[k], e));
  for (const k of ['topo','meio','hor','solCor','nuvCor','agua']) U[k].value.copy(CA[k]); U.solTam.value = CA.solTam; U.estrelas.value = CA.estrelas; U.nuvem.value = CA.nuvem; const c = Math.cos(CA.el); U.solDir.value.set(Math.sin(CA.az) * c, Math.sin(CA.el), -Math.cos(CA.az) * c);
  cena.fog.color.copy(CA.hor).lerp(CA.meio, .25); if (U.cinza.value) { const l = _ct.copy(cena.fog.color), g = l.r * .3 + l.g * .59 + l.b * .11; cena.fog.color.lerp(_ct.setRGB(g, g, g), U.cinza.value); }
  ceuLuz.color.copy(CA.hs); ceuLuz.groundColor.copy(CA.hg); ceuLuz.intensity = CA.hi; solLuz.color.copy(CA.dc); solLuz.intensity = CA.di * (1 - chuva * .35);
  const f = C.cine ? C.ol : P; solLuz.target.position.set(f.x, Math.max(0, P.y), f.z); solLuz.position.set(f.x + 9, Math.max(0, P.y) + 17, f.z + 9); CEU.position.copy(cam.position); SERRAS.position.set(cam.position.x, 0, cam.position.z); AGUA.position.x = cam.position.x; AGUA.position.z = cam.position.z; CHUVA.position.set(P.x, P.y - 1, P.z);
}

/* ---------- caminhar ---------- */
const poeEu = (x, z, ry = PI) => { P.x = x; P.z = z; P.vy = 0; P.y = chao(x, z, 99) || 0; EU.poe(x, P.y, z, ry); EU.alvoRy = ry; trilha.length = 0; ir = null; };
function empurra(x, z, r = .34) { for (const I of ILHAS) { if (!I.montada || Math.abs(I.z - z) > 30) continue; for (const c of I.col) { const dx = x - I.x - c.x, dz = z - I.z - c.z, l = Math.hypot(dx, dz), m = c.r + r; if (l < m && l > .001 && P.y < (c.y || 99)) { x += dx / l * (m - l); z += dz / l * (m - l); } } } return [x, z]; }
function andaEu(dt) {
  let dx = 0, dz = 0, f = 0; P.atordoa = Math.max(0, P.atordoa - dt);
  if (livre && !P.atordoa) {
    let jx = J.x + (teclas.d ? 1 : 0) - (teclas.e ? 1 : 0), jy = J.y + (teclas.b ? 1 : 0) - (teclas.c ? 1 : 0); const l = Math.hypot(jx, jy); if (l > 1) { jx /= l; jy /= l; }
    const s = Math.sin(C.yaw), c = Math.cos(C.yaw); dx = jx * c + jy * s; dz = -jx * s + jy * c; f = Math.min(1, l);
    if (f > .05 && C.quieto <= 0) { const a = Math.atan2(-dx, -dz), d = difAng(C.yaw, a); if (Math.abs(d) < 2.3) C.yaw += d * dt * .85 * f; }
    if (f < .05 && ir) { const ax = ir.x - P.x, az = ir.z - P.z, q = Math.hypot(ax, az); ir.t -= dt; if (q < .25 || ir.t < 0) ir = null; else { dx = ax / q; dz = az / q; f = Math.min(1, q); const d = difAng(C.yaw, Math.atan2(-dx, -dz)); if (Math.abs(d) < 2.3) C.yaw += d * dt * .6; } }
  } C.quieto -= dt; if (auto) { dx = auto.x; dz = auto.z; f = 1; }
  const nopier = preso < 0 && PIERES.some(p => p.aberto && p.em(P.x, P.z)), vel = (nopier ? 7.2 : 5.4) * (P.lento || 1), ox = P.x, oz = P.z;
  if (auto) { P.x += dx * vel * dt; P.z += dz * vel * dt; EU.alvoRy = Math.atan2(dx, dz); } // travessia sozinha: nada segura
  else if (f > .05) {
    const pas = vel * dt; let [nx, nz] = empurra(P.x + dx * pas, P.z + dz * pas);
    if ((nx - P.x) * dx + (nz - P.z) * dz < pas * .55) { // bateu em algo: contorna pelo lado mais livre
      const a = Math.atan2(dx, dz); let mel = -9, r = null; for (const g of [.7, 1.1, 1.5]) for (const l of [1, -1]) { const b = a + g * l, [qx, qz] = empurra(P.x + Math.sin(b) * pas, P.z + Math.cos(b) * pas), q = (qx - P.x) * Math.sin(b) + (qz - P.z) * Math.cos(b) - g * pas * .22 + (P.lado === l ? pas * .5 : 0); if (q > mel) { mel = q; r = [qx, qz, l]; } } if (r) { [nx, nz] = r; P.lado = r[2]; P.tl = .6; }
    } else if ((P.tl -= dt) < 0) P.lado = 0; const ok = (x, z) => { const h = chao(x, z, P.y, preso); return h !== null && h < P.y + .75; };
    if (ok(nx, nz)) { P.x = nx; P.z = nz; } else if (ok(nx, P.z)) P.x = nx; else if (ok(P.x, nz)) P.z = nz; else { // escorrega pela beirada redonda
      const I = ILHAS.find(i => Math.hypot(P.x - i.x, P.z - i.z) < i.R + 1); if (I) { const cx = P.x - I.x, cz = P.z - I.z, r = Math.hypot(cx, cz), tx = -cz / r, tz = cx / r, d = dx * tx + dz * tz, a = P.x + tx * d * vel * dt - cx / r * .03, b = P.z + tz * d * vel * dt - cz / r * .03; if (ok(a, b)) { P.x = a; P.z = b; } } }
    EU.alvoRy = Math.atan2(dx, dz);
  }
  const h = P.fixo ? P.y : chao(P.x, P.z, P.y, -1) || 0; if (P.chao && h < P.y - .5) P.chao = false; if (P.chao) P.y = mix(P.y, h, Math.min(1, dt * 18)); else { P.vy -= 19 * dt; P.y += P.vy * dt; if (P.y <= h && P.vy <= 0) { P.y = h; P.chao = true; P.vy = 0; } }
  EU.vel = mix(EU.vel, Math.hypot(P.x - ox, P.z - oz) / Math.max(dt, .001), Math.min(1, dt * 14)); EU.ar = !P.chao; EU.g.position.set(P.x, P.y, P.z);
  const u = trilha[0]; if (!u || Math.hypot(u.x - P.x, u.z - P.z) > .16) { trilha.unshift({x: P.x, y: P.y, z: P.z}); if (trilha.length > 90) trilha.pop(); }
  if (segue && OUTRO.g.visible) { // a outra pessoa vem atrás, de mãos dadas com a trilha
    const o = OUTRO.g.position, yw = C.cine && C.cine.ang !== undefined ? C.cine.ang : C.yaw; let t = {x: P.x + Math.cos(yw) * 1.02 + Math.sin(yw) * -.18, z: P.z - Math.sin(yw) * 1.02 + Math.cos(yw) * -.18, y: P.y}; if (chao(t.x, t.z, P.y) === null) t = trilha[Math.min(trilha.length - 1, 7)]; if (t) { const ax = t.x - o.x, az = t.z - o.z, q = Math.hypot(ax, az), v = q > 6 ? 99 : q > .12 ? Math.min(8, q * 5) : 0; if (v) { let nx = o.x + ax / q * Math.min(q, v * dt), nz = o.z + az / q * Math.min(q, v * dt); o.x = nx; o.z = nz; if (v > 1.2) OUTRO.alvoRy = Math.atan2(ax, az); } if (v < 1.2) OUTRO.alvoRy = EU.alvoRy; OUTRO.vel = mix(OUTRO.vel, Math.min(v, 7), Math.min(1, dt * 10)); const h2 = chao(o.x, o.z, o.y + .3); o.y = mix(o.y, h2 === null ? t.y : h2, Math.min(1, dt * 12)); }
  }
}

/* ---------- Judite: acompanha a história inteira e não resiste a uma lambida ---------- */
const JU = {modo: 'segue', anda: false, presa: 0, lamb: 6}; // segue | fica | cena (o capítulo 9 é que manda nela)
const juFica = (x, z, ry, y) => { JU.modo = 'fica'; JUDITE.vel = 0; JUDITE.poe(x, y === undefined ? chao(x, z, 99) || 0 : y, z, ry); };
function juPerto() { for (const a of [2.4, -2.4, PI, 1.6, -1.6, .8, -.8, 0]) { const b = EU.ry + a, x = P.x + Math.sin(b) * 1.6, z = P.z + Math.cos(b) * 1.6, h = chao(x, z, P.y, preso), [ex, ez] = empurra(x, z, .3); if (h === null || Math.hypot(ex - x, ez - z) > .01 || (OUTRO.g.visible && Math.hypot(OUTRO.g.position.x - x, OUTRO.g.position.z - z) < .8)) continue; JUDITE.poe(x, h, z, EU.ry); break; } JU.presa = 0; }
function andaJudite(dt) {
  if (!JUDITE.g.visible || JU.modo !== 'segue') return; const g = JUDITE.g.position, cv = C.cine && C.cine.ang; let ax = P.x, az = P.z, para1 = 1.5, para2 = 2.5;
  if (cv !== null && cv !== undefined) { ax += Math.sin(cv - .72) * 1.2; az += Math.cos(cv - .72) * 1.2; para1 = .15; para2 = .5; } // nas conversas senta ao lado, virada para a câmera
  const dx = ax - g.x, dz = az - g.z, l = Math.hypot(dx, dz); if (l > 13) return juPerto(); if (l > para2) JU.anda = true; if (l < para1) JU.anda = false; let v = JU.anda ? Math.min(8, 1.4 + l * 1.5) : 0;
  if (v) { const q = Math.min(l, v * dt); let [x, z] = empurra(g.x + dx / l * q, g.z + dz / l * q, .25); const o = OUTRO.g.position, ex = x - o.x, ez = z - o.z, e = Math.hypot(ex, ez); if (OUTRO.g.visible && e < .6 && e > .01) { x += ex / e * (.6 - e); z += ez / e * (.6 - e); }
    const andou = Math.hypot(x - g.x, z - g.z), h = chao(x, z, g.y + .3, preso); if (h !== null) { g.x = x; g.z = z; } if (h === null || andou < q * .4) { v = 0; if ((JU.presa += dt) > 1.2) { JU.anda = false; if (l > 3.5) juPerto(); else JU.presa = 0; } } else JU.presa = 0; JUDITE.ry += difAng(JUDITE.ry, Math.atan2(dx, dz)) * Math.min(1, dt * 9);
  } else JUDITE.ry += difAng(JUDITE.ry, cv !== null && cv !== undefined ? cv : Math.atan2(P.x - g.x, P.z - g.z)) * Math.min(1, dt * 6);
  JUDITE.vel = v; const h = chao(g.x, g.z, g.y + .3, preso); if (h !== null) g.y = mix(g.y, h, Math.min(1, dt * 14));
  JU.lamb -= dt; if (JU.lamb < 0 && !v && EU.vel < .3 && Math.hypot(P.x - g.x, P.z - g.z) < 1.9 && Math.abs(P.y - g.y) < .8) { JU.lamb = 14 + Math.random() * 8; JUDITE.late = .6; S.beijo(); solta(g.x, g.y + 1.2, g.z, 7, 2); }
}
let auto = null;
// fim de capítulo: a tela pisca, o píer sobe e quem joga atravessa sozinho até a próxima ilha
async function atravessa(I, B, p) {
  livre = false; para(); objetivo(''); JU.modo = 'segue'; const junto = ELA.g.visible && ELE.g.visible, d = p.d;
  await veu(() => { camLivre(); C.d = 8; C.inc = .4; preso = -1; EU.pose = OUTRO.pose = 'parado'; EU.olha = OUTRO.olha = null; P.fixo = false; P.atordoa = 0; poeEu(I.x + d.x * (I.R - 3.4), I.z + d.z * (I.R - 3.4), Math.atan2(d.x, d.z)); C.yaw = Math.atan2(-d.x, -d.z); if (junto) { segue = true; OUTRO.poe(P.x + Math.cos(C.yaw) * 1.02, P.y, P.z - Math.sin(C.yaw) * 1.02, EU.ry); OUTRO.alvoRy = EU.ry; } juPerto(); p.abre(); });
  S.escala(6); aviso('Próxima parada: ' + rot(B.i - 1).toLowerCase(), 2.6); await espera(1.3); livre = false; para(); auto = d; let t = 0; await passo(dt => (t += dt) > 9 || (P.x - B.x) * d.x + (P.z - B.z) * d.z > -(B.R - 4)); auto = null;
}
const dist = (x, z) => Math.hypot(P.x - x, P.z - z);

/* ---------- capítulos ---------- */
function quem(ela) { const a = EU; EU = ela ? ELA : ELE; OUTRO = ela ? ELE : ELA; for (const b of [ELA, ELE]) { b.pose = 'parado'; b.humor(0); b.olha = null; b.vel = 0; b.alvoRy = b.ry; for (const c of [...b.g.children]) if (c.userData.extra) b.g.remove(c); } }
const veste = (b, o, y) => { o.userData.extra = true; o.position.y = y; b.g.add(o); return o; };
function limpaTudo() {
  TOK++; fila = []; auto = null; JU.modo = 'segue'; for (const i of ['fala','painel','acoes','pulaB']) $(i).hidden = true; document.body.classList.remove('lendo'); $('cartaz').classList.remove('on'); $('veu').classList.remove('on'); falaOk = null; tiraFotos(); objetivo(''); camLivre(); para(); temPulo = false; segue = false; chuva = 0; C.d = 8; C.inc = .4; P.atordoa = 0; P.lento = 1; P.fixo = false; P.chao = true; U.cinza.value = CINZA_AGUA.value = 0; SPIKE.g.visible = false; SPIKE.g.scale.setScalar(1); $('aviso').classList.remove('on'); ceuVel = 1.1;
  soltos.forEach(o => cena.remove(o)); soltos.length = 0;
}
const soltos = [], poeSolto = o => { cena.add(o); soltos.push(o); return o; };
const mostraIlhas = c => ILHAS.forEach(I => { if (I.g) I.g.visible = Math.abs(I.i - c) <= 1; });
function festa(q = 60) { S.festa(); solta(P.x, P.y + 1.6, P.z, q, 5); }

async function roda(n, andando) {
  limpaTudo(); const tk = TOK, I = ILHAS[n + 1], c = CAPS[n]; if (!andando) $('veu').classList.add('on'); cap = n; salva(); preso = I.i; livre = false; $('hud').hidden = false; $('onde').textContent = rot(n);
  const ela = n > 5 && n !== 9, troca = !andando || (ela !== (EU === ELA)) || n === 9; if (andando && troca) { $('veu').classList.add('on'); await espera(.45); }
  if (!I.nova) I.monta(); I.nova = false; mostraIlhas(I.i); quem(ela); OUTRO.g.visible = false; PIERES.forEach(p => { if (p.i !== I.i - 1) p.fecha(); }); if (!andando) PIERES[I.i - 1].fecha();
  if (troca) { poeEu(I.x + I.ent.x * (I.R - 4), I.z + I.ent.z * (I.R - 4), Math.atan2(-I.ent.x, -I.ent.z)); C.yaw = Math.atan2(I.ent.x, I.ent.z); }
  if (n > 6 && n !== 9) { segue = true; OUTRO.poe(P.x + I.ent.z * 1.1 + I.ent.x * .5, P.y, P.z - I.ent.x * 1.1 + I.ent.z * .5, EU.ry); OUTRO.alvoRy = EU.ry; }
  if (!andando || troca || !JUDITE.g.visible) juPerto(); ceuAlvo = CEUS[I.i]; S.tema(n); if (PREPARA[n]) PREPARA[n](I);
  const e = I.ent, H = I.i === 9 ? 15 : 8.5, alto = innerWidth < innerHeight ? 1.35 : 1; camEm([I.x + e.x * (I.R + 9) * alto + e.z * 7, H * alto, I.z + e.z * (I.R + 9) * alto - e.x * 7], [I.x, I.i === 9 ? 3 : .8, I.z - 2], {ja: troca, k: 1.1}); await espera(.1); $('veu').classList.remove('on');
  await espera(.5); C.cine.pos.set(I.x + e.x * (I.R + 3) * alto - e.z * 5, H * .62 * alto, I.z + e.z * (I.R + 3) * alto + e.x * 5); await cartaz(c.tit, c.sub || (n === ULT ? '' : rot(n)), 3);
  if (n === 6) await fala(['Daqui em diante, você é você. Pode ir, Nessinha.']); if (n === 9) await fala(['Neste capítulo a gente troca de lugar: você vai ser eu. Boa sorte!']);
  await fala(c.a); livre = true;
  try { await DESAFIOS[n](I); } catch (e) { console.error(e); if (tk !== TOK) return; } objetivo(''); // um erro no desafio nunca prende ninguém no capítulo
  temPulo = false; $('pulaB').hidden = true;
  if (!feitos.includes(n)) feitos.push(n); salva(); await fala(c.b);
  if (n === 9) { await ACALMA(I); objetivo(''); await fala(c.d); } if (n === ULT) return FINAL(I);
  const fs = c.b.concat(c.d || [], c.a).filter(l => l.startsWith('FOTO:')).map(l => l.slice(5).split('|')[0].trim()); penduraFotos(I, fs);
  const p = PIERES[I.i], B = ILHAS[I.i + 1]; B.monta(); B.nova = true; B.g.visible = true; salva(n + 1); await atravessa(I, B, p); roda(n + 1, true);
}
function penduraFotos(I, fs) { const r = semente(I.i * 7 + 3), y = f => { const p = polaroid(f, 1.9); return p; }; let k = 0; const ang = [2.5, .65, 3.6, 5.8]; fs.slice(0, 3).forEach(f => { let a, x, z, t = 0; do { a = ang[k++ % 4] + (t > 3 ? r() * 6 : 0); x = Math.cos(a) * (I.R - 3.2); z = Math.sin(a) * (I.R - 3.2); } while (t++ < 14 && (I.col.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1) || [I.ent, I.sai].some(o => x * o.x + z * o.z > (I.R - 3) * .93))); const p = y(f), h = I.alt(x, z); I.por(p, x, h + 1.75, z, Math.atan2(-x, -z)); p.rotation.x = 0; const M = new Monte(); for (const l of [-1, 1]) M.add(caps(.045, 2.3), '#8a4b2d', l * .5, 1, -.16, {rx: .1}); const q = M.malha(); I.por(q, x, h, z, Math.atan2(-x, -z)); I.bate(x, z, .8); p.scale.setScalar(.01); passo(dt => { p.scale.setScalar(Math.min(1, p.scale.x + dt * 1.6)); return p.scale.x >= 1; }); }); }

/* ---------- portão do Spike ---------- */
async function portao() {
  limpaTudo(); preso = 0; livre = false; const I = ILHAS[0]; if (!I.montada) I.monta(); mostraIlhas(0); quem(true); OUTRO.g.visible = false; ELA.g.visible = JUDITE.g.visible = false; poeEu(I.x, I.z + 6, PI); ceuAlvo = CEUS[0]; S.tema(2);
  SPIKE.g.scale.setScalar(2.1); SPIKE.poe(I.x, 0, I.z - 3.6, 0); SPIKE.bravinho = true; SPIKE.vel = 0; const alto = innerWidth < innerHeight; camEm([I.x + .8, alto ? 2.4 : 2.1, I.z + (alto ? 5.4 : 4.4)], [I.x, alto ? .75 : 1.05, I.z - 4], {ja: true}); $('porta').hidden = false; $('hud').hidden = true;
}
async function entra() {
  const I = ILHAS[0]; livre = false; await espera(.4); SPIKE.bravinho = false; SPIKE.late = .8; S.latido(); passo(() => { SPIKE.ry += .0; return false; }); anima(1.6, t => { const e = suave(t); I.folhas[0].rotation.y = e * 1.9; I.folhas[1].rotation.y = -e * 1.9; }); solta(I.x, 5, I.z - 3, 70, 5); await espera(2);
  $('porta').hidden = true; $('hud').hidden = false; $('onde').textContent = 'Entrada'; EU.g.visible = true; poeEu(I.x + .9, I.z + 2.2, PI); anima(1, t => { SPIKE.g.scale.setScalar(mix(2.1, 1.15, t)); SPIKE.g.position.set(I.x - 1.7 * t, 0, I.z - 3.6 + 2.2 * t); }); EU.alvoRy = .3; EU.pose = 'acena'; S.tema(13); JUDITE.poe(I.x + 2.2, 0, I.z - 6, 0); S.latidinho();
  const lib = liberado(); await cartaz('Nossa história', 'Para a minha Nessinha', 2.6); EU.pose = 'parado';
  if (feitos.length) { const alvoCap = Math.max(0, Math.min(cap, lib)); const k = await escolha('Que bom que você voltou!', 'O Spike guardou o seu lugar.', [`Continuar: ${rot(alvoCap).toLowerCase()}`, 'Começar de novo']); if (!k) return roda(alvoCap); feitos = []; cap = -1; salva(); }
  await fala(INTRO);
  await veu(() => { quem(false); OUTRO.g.visible = false; EU.g.visible = true; poeEu(I.x, I.z + 1.5, PI); C.yaw = 0; }); const B = ILHAS[1]; B.monta(); B.nova = true; mostraIlhas(0); PIERES[0].abre(); preso = -1; livre = true; objetivo(matchMedia('(pointer:coarse)').matches ? 'Arraste o dedo na tela para andar. Siga o coração!' : 'Ande com as setas ou WASD, ou clique no chão. Siga o coração!'); aponta(B.x + B.ent.x * (B.R - 5), B.z + B.ent.z * (B.R - 5), 0);
  passo(() => { SPIKE.ry = Math.atan2(P.x - SPIKE.g.position.x, P.z - SPIKE.g.position.z); return false; }); let t = 0; await passo(dt => (t += dt) > 25 || Math.hypot(P.x - B.x, P.z - B.z) < B.R - 3.4); if (Math.hypot(P.x - B.x, P.z - B.z) >= B.R - 3.4) await atravessa(I, B, PIERES[0]); roda(0, true);
}
{ const F = $('porta'), Q = $('senha'); let erros = 0, abriu = false; const num = () => Q.value.replace(/\D/g, '').slice(0, 8), rosna = d => { if (!abriu) S.rosna(d); };
  Q.onfocus = () => rosna(1); Q.oninput = () => { const v = num(); Q.value = [v.slice(0, 2), v.slice(2, 4), v.slice(4)].filter(Boolean).join('/'); S.digita(); if (v.length && v.length % 3 === 0) rosna(.5); };
  F.onsubmit = e => { e.preventDefault(); if (abriu) return; const v = num(), dia = +v.slice(0, 2), mes = +v.slice(2, 4), ano = +v.slice(4), certo = DADOS.senha;
    if (v !== certo) { $('dica').textContent = v.length < 8 ? 'AU! Só isso? Faltam números! São 8, e eu contei nas patas.' : mes < 1 || mes > 12 || dia < 1 || dia > 31 ? 'Grrr! Essa data nem existe! Nem cachorro acredita nesse calendário.' : new Date(ano, mes - 1, dia) > new Date() ? 'AU! Essa data nem chegou ainda! Calma, apressadinha.' : v.slice(0, 4) === certo.slice(0, 4) ? 'Grrr... quase! Dia e mês certos. O ano é que fugiu com a minha bolinha.' : DADOS.errosSenha[erros % DADOS.errosSenha.length]; SPIKE.late = .75; S.bravo(); tremor = .5; F.querySelector('.go').textContent = DADOS.botoesSenha[erros++ % DADOS.botoesSenha.length]; Q.focus(); if (v.length === 8) Q.select(); return; }
    abriu = true; Q.blur(); $('dica').textContent = 'Ah... é você! Desculpa a braveza. Entra logo, antes que a Judite te encha de lambidas.'; S.festa(); entra(); }; }

/* ---------- menu e som ---------- */
const botaoSom = () => $('somB').setAttribute('aria-pressed', S.on); botaoSom(); $('somB').onclick = () => { S.troca(); botaoSom(); };
$('menuB').onclick = () => { para(); const m = liberado(); $('lista').replaceChildren(...CAPS.map((c, i) => { const b = document.createElement('button'); b.textContent = rot(i) + (i > m ? '' : ': ' + c.tit); b.disabled = i > m; if (i === cap) b.className = 'now'; b.onclick = () => { $('menu').close(); roda(i); }; return b; })); $('menu').showModal(); };
$('fecha').onclick = () => $('menu').close(); $('menu').onclick = e => { if (e.target === $('menu')) $('menu').close(); };

/* ---------- laço principal ---------- */
let ult = 0, pr = 1, lentos = 0, quadros = 0;
function tamanho() { const w = innerWidth, h = innerHeight; R3.setPixelRatio(pr); R3.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 64 : 50; cam.updateProjectionMatrix(); }
function atualiza(dt) {
  tempo += dt; U.t.value = tempo; for (const q of [...fila]) { if (q.tk !== TOK) { fila = fila.filter(x => x !== q); continue; } const r = q.f(dt); if (r) { fila = fila.filter(x => x !== q); q.ok(r); } }
  andaEu(dt); andaJudite(dt); for (const b of [ELA, ELE, SPIKE, JUDITE]) if (b.g.visible) b.anda(dt); PIERES.forEach(p => p.anda(dt)); ILHAS.forEach(I => { if (I.g && I.g.visible) I.anima.forEach(f => f(tempo, dt)); });
  andaCam(dt); andaCeu(dt); andaGuias(dt); andaParticulas(dt, chuva); andaFotos(dt); if (tAviso > 0 && (tAviso -= dt) <= 0) $('aviso').classList.remove('on');
}
function quadro(t) {
  requestAnimationFrame(quadro); if (document.hidden) { ult = t; return; } const real = (t - ult) / 1000; ult = t; if ($('menu').open) return; const dt = Math.min(.05, real); atualiza(dt); R3.render(cena, cam);
  if (++quadros > 40 && real < .5) { lentos = lentos * .96 + (real > .027 ? 1 : 0) * .04; if (lentos > .62 && quadros > 120) { quadros = 41; lentos = 0; if (pr > 1) { pr = Math.max(1, pr - .3); tamanho(); } else if (pr > .75) { pr = .75; tamanho(); solLuz.shadow.mapSize.set(768, 768); solLuz.shadow.map?.dispose(); solLuz.shadow.map = null; } } }
}
async function comeca() {
  const prog = p => $('carga').querySelector('i').style.width = p + '%', respira = () => new Promise(r => setTimeout(r, 30));
  try { const s = JSON.parse(localStorage.getItem(CH)); if (s) { feitos = Array.isArray(s.feitos) ? s.feitos.filter(Number.isInteger) : []; cap = s.cap | 0; } } catch {}
  prog(10); await respira(); if (document.fonts) await Promise.race([Promise.all([document.fonts.load('400 40px Shrikhand'), document.fonts.load('800 40px Nunito')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  try { montaCena(); } catch { $('cargaTxt').textContent = 'Este aparelho não conseguiu abrir o 3D. Tente em outro navegador ou celular.'; return; }
  prog(30); await respira(); montaParticulas(); ELA = boneco('ela'); ELE = boneco('ele'); SPIKE = fazSpike(true); JUDITE = fazSpike(false, true); JUDITE.g.scale.setScalar(.82); JUDITE.g.visible = false; EU = ELA; OUTRO = ELE; cena.add(ELA.g, ELE.g, SPIKE.g, JUDITE.g); cam.add(MOSTRA); montaGuias(); prog(60); await respira(); montaMundo(); ILHAS[0].monta(); prog(90); await respira();
  pr = Math.min(devicePixelRatio || 1, 2); tamanho(); addEventListener('resize', tamanho);
  const H = self.claude?.hot, ini = d => { if (d && d.dentro) { ELA.g.visible = false; roda(lim(d.cap, 0, liberado())); } else portao(); }; try { H?.snapshot(() => ({dentro: $('porta').hidden && cap >= 0, cap})); } catch {} H?.ready ? H.ready(ini) : ini(H?.data); atualiza(.016); R3.render(cena, cam); prog(100); $('carga').classList.add('fim'); setTimeout(() => $('carga').remove(), 700); requestAnimationFrame(t => { ult = t; quadro(t); });
}
addEventListener('DOMContentLoaded', comeca);

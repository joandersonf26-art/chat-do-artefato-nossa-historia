/* Bonecos: Nessinha, ele, Spike e as ovelhas. Tudo olhando para +z */
'use strict';
const PELE_ELA = '#a5673f', PELE_ELE = '#b97a50', CACHO = '#241110', CACHO2 = '#3a201a';

function estampa(tipo) {
  return telinha(512, 256, x => {
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (tipo === 'ela') { x.font = '800 104px "Arial Narrow",Nunito,sans-serif'; x.fillStyle = '#ffc53d'; x.fillText('JOÃO', 158, 128, 230); x.fillStyle = '#fff'; x.fillText('3:30', 382, 128, 190); }
    else { x.font = '900 124px Rockwell,Georgia,serif'; x.lineWidth = 26; x.strokeStyle = '#1d2b3a'; x.strokeText('JESUS', 256, 88, 440); x.fillStyle = '#d9efff'; x.fillText('JESUS', 256, 88, 440); x.font = '900 62px "Arial Narrow",Nunito,sans-serif'; x.fillStyle = '#3f4a1c'; x.fillText('TRANSFORMA', 256, 194, 440); }
  });
}

const POSES = { // tronco, braços [x,z,cotovelo] E e D, pernas E e D, baixa
  parado: {},
  ajoelha: {b: -.36, pe: [-1.45, 1.5], pd: [.25, 1.55], be: [-.9, .25, -1.2], bd: [-.9, .25, -1.2], t: .12, cab: .25},
  acena: {bd: [-.1, 2.6, -.5]},
  festa: {be: [-.2, 2.7, -.2], bd: [-.2, 2.7, -.2], pulo: 1},
  carrega: {be: [-.15, 2.75, -.25], bd: [-.15, 2.75, -.25]},
  abraca: {be: [-1.35, .15, -.6], bd: [-1.35, .15, -.6], t: .1},
  entrega: {be: [-1.25, .05, -.35], bd: [-1.25, .05, -.35]},
  carinho: {bd: [-2.1, .1, -.5], t: .08},
  beija: {t: .3, be: [.3, .2, 0], bd: [.3, .2, 0]},
  senta: {b: -.32, pe: [-1.5, 1.4], pd: [-1.5, 1.4], be: [-.5, .12, -.5], bd: [-.5, .12, -.5]},
  brava: {be: [.35, .75, -1.7], bd: [.35, .75, -1.7], t: .08},
  prega: {bd: [-1.2, .4, -.8], be: [-.6, .3, -.9], fala: 1}
};

function boneco(tipo) {
  const ela = tipo === 'ela', pele = ela ? PELE_ELA : PELE_ELE, blusa = ela ? '#a3142e' : '#f2de1f', blusa2 = ela ? '#c62440' : '#fff04a', calca = ela ? '#1d1a24' : '#35538a';
  const g = new T.Group(), corpo = new T.Group(); g.add(corpo);
  const m = mat({borda: .22});
  // pernas (quadril e joelho)
  const perna = l => { const q = new T.Group(); q.position.set(l * .125, .7, 0); q.add(new Monte().add(caps(.108, .2), calca, 0, -.15, 0).malha(m));
    const j = new T.Group(); j.position.y = -.33; const M = new Monte().add(caps(.092, .2), calca, 0, -.12, 0).add(cil(.1, .098, .05), ela ? '#2b2733' : '#4d6da6', 0, -.24, 0);
    M.add(caps(.082, .13), ela ? '#17141c' : '#22222a', 0, -.3, .055, {rx: PI / 2, s: [1, 1, .85]}).add(caixa(.185, .05, .33, .07), '#f5f1ea', 0, -.352, .055);
    if (ela) M.add(cubo(.11, .02, .12), '#fff', 0, -.232, .08, {rx: .35}).add(rosca(.05, .011, PI, 8), '#fff', -.088, -.32, .06, {ry: PI / 2}).add(rosca(.05, .011, PI, 8), '#fff', .088, -.32, .06, {ry: PI / 2});
    j.add(M.malha(m)); q.add(j); corpo.add(q); return {q, j}; };
  const pe = perna(-1), pd = perna(1);
  // tronco
  const tr = new T.Group(); tr.position.y = .68; corpo.add(tr);
  const perfil = (ela ? [[0,-.1],[.235,-.1],[.25,-.06],[.225,.12],[.222,.3],[.215,.42],[.15,.51],[.085,.545],[0,.55]] : [[0,-.08],[.225,-.08],[.24,-.04],[.235,.12],[.25,.3],[.25,.43],[.175,.525],[.09,.56],[0,.565]]).map(p => new T.Vector2(...p));
  const lathe = new T.LatheGeometry(perfil, 24);
  const Mt = new Monte().add(lathe, blusa, 0, 0, 0, {s: [1, 1, .74], c2: blusa2}).add(cil(.082, .088, .16), pele, 0, .58, 0).add(rosca(.092, .02, TAU, 18), ela ? '#7d0d22' : '#d3bf10', 0, .54, 0, {rx: PI / 2});
  tr.add(Mt.malha(m));
  const dec = new T.Mesh(new T.CylinderGeometry(.2475, .245, ela ? .13 : .2, 18, 1, true, -.85, 1.7), new T.MeshLambertMaterial({map: estampa(tipo), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2})); dec.scale.z = .765; dec.position.y = .27; if (!ela) dec.scale.set(1.035, 1, .79); tr.add(dec);
  // braços
  const braco = l => { const o = new T.Group(); o.position.set(l * (ela ? .235 : .27), .43, 0);
    o.add(new Monte().add(caps(ela ? .078 : .088, .13), blusa, 0, -.06, 0).add(cil(ela ? .082 : .092, ela ? .09 : .1, .05), blusa, 0, -.15, 0).add(caps(.056, .1), pele, 0, -.2, 0).malha(m));
    const c = new T.Group(); c.position.y = -.27; const M = new Monte().add(caps(.052, .16), pele, 0, -.09, 0).add(esfera(.07, 12, 10), pele, 0, -.225, 0, {s: [.85, 1.1, 1]}).add(esfera(.028, 8, 6), pele, 0, -.2, .065);
    if (l > 0) M.add(cil(.058, .058, .03), ela ? '#d9b04a' : '#c9ccd2', 0, -.155, 0).add(cil(.032, .032, .02), '#fff', l * .058, -.155, 0, {rz: PI / 2});
    c.add(M.malha(m)); o.add(c); tr.add(o); return {o, c}; };
  const be = braco(-1), bd = braco(1);
  // cabeça
  const cab = new T.Group(); cab.position.y = .62; tr.add(cab);
  const cb = new T.Group(); cb.position.y = .3; cab.add(cb);
  const Mc = new Monte().add(esfera(.32, 28, 22), pele, 0, 0, 0, {s: [.98, 1.04, .96]}).add(esfera(.05, 12, 10), ela ? '#965a35' : '#a96b43', 0, -.045, .315, {s: [1.05, .8, .8]});
  for (const l of [-1, 1]) Mc.add(esfera(.068, 10, 8), pele, l * .315, -.03, 0, {s: [.5, 1, .8]}).add(esfera(.055, 10, 8), ela ? '#c96f55' : '#c27c55', l * .185, -.095, .235, {s: [1, .62, .5], ry: l * .6});
  if (ela) {
    const r = semente(77);
    for (const l of [-1, 1]) Mc.add(esfera(.02, 8, 6), '#ffe08a', l * .335, -.09, .02);
    Mc.add(esfera(.345, 24, 16), CACHO, 0, .035, -.045, {s: [1, 1.03, .97]}).add(esfera(.2, 14, 10), CACHO, -.13, .2, .1, {s: [1.05, .62, 1]}).add(esfera(.2, 14, 10), CACHO, .13, .2, .1, {s: [1.05, .62, 1]});
    for (let k = 0; k < 8; k++) { const y = .22 - k * .095, R = .265 + Math.min(k, 5) * .028, n = 13; for (let i = 0; i < n; i++) { const a = mix(k < 2 ? .75 : .98, TAU - (k < 2 ? .75 : .98), (i + (k % 2) * .5) / (n - .5)), q = R + (r() - .5) * .05; Mc.add(esfera(.078 + r() * .03, 8, 6), r() < .35 ? CACHO2 : CACHO, Math.sin(a) * q, y + (r() - .5) * .05, Math.cos(a) * q * .95 - .03); } }
    // os parafusinhos
    for (let i = 0; i < 15; i++) { const a = mix(.95, TAU - .95, i / 14), h = .34 + r() * .16, v = 3.2, fase = r() * 6; class Mola extends T.Curve { getPoint(t, o = new T.Vector3()) { return o.set(Math.cos(t * v * TAU + fase) * .034 * (1 - t * .3), -t * h, Math.sin(t * v * TAU + fase) * .034 * (1 - t * .3)); } }
      Mc.add(new T.TubeGeometry(new Mola(), 30, .021, 5), i % 3 ? CACHO : CACHO2, Math.sin(a) * .385, -.12 - r() * .08, Math.cos(a) * .37 - .03); }
  } else {
    Mc.add(new T.SphereGeometry(.342, 26, 14, 0, TAU, 0, PI * .47), '#1a1012', 0, .035, -.025, {s: [1, 1.08, 1], rx: -.22}).add(new T.SphereGeometry(.338, 20, 12, PI, PI, PI * .3, PI * .36), '#1a1012', 0, .02, -.01);
    for (let i = 0; i < 9; i++) Mc.add(esfera(.08, 8, 6), i % 2 ? '#241719' : '#1a1012', (i - 4) * .058, .275 + Math.sin(i * 2) * .012 - Math.abs(i - 4) * .013, .17 - Math.abs(i - 4) * .018, {s: [1, .8, 1.1]});
    // barba
    Mc.add(new T.SphereGeometry(.327, 26, 12, .02, PI - .04, PI * .57, PI * .3), '#4a2c20', 0, 0, .002, {s: [1, 1.05, .975]});
    Mc.add(caps(.013, .1, 6), '#3a2119', 0, -.098, .306, {rz: PI / 2, rx: .1});
  }
  cb.add(Mc.malha(m));
  // rosto que muda
  const olhos = new T.Group(); cb.add(olhos);
  const Mo = new Monte(); for (const l of [-1, 1]) { Mo.add(esfera(.047, 12, 10), '#1c0b0a', l * .115, .028, .286, {s: [.8, 1.12, .5]}).add(esfera(.015, 8, 6), '#fff', l * .115 + .012, .048, .312).add(esfera(.008, 6, 5), '#fff', l * .115 - .012, .012, .313);
    if (ela) Mo.add(rosca(.05, .009, PI * .8, 10), '#1c0b0a', l * .117, .03, .291, {rz: PI * .1, s: [.95, 1.15, 1]}).add(caps(.007, .025, 5), '#1c0b0a', l * .168, .068, .275, {rz: -l * .9}); }
  olhos.add(Mo.malha(mat({emissive: '#fff', emissiveIntensity: 0, borda: 0}), false));
  const sob = [-1, 1].map(l => { const s = new Monte().add(caps(ela ? .0105 : .016, .075, 6), '#1c0b0a', 0, 0, 0, {rz: PI / 2}).malha(m, false); s.position.set(l * .115, .115, .29); s.rotation.y = l * .3; cb.add(s); return s; });
  const meiaLua = G('boca', () => { const s = new T.Shape(); s.moveTo(-.095, 0); s.quadraticCurveTo(0, -.028, .095, 0); s.quadraticCurveTo(.075, -.088, 0, -.09); s.quadraticCurveTo(-.075, -.088, -.095, 0); return new T.ExtrudeGeometry(s, {depth: .012, bevelEnabled: false, curveSegments: 10}); });
  const bocas = {
    feliz: new Monte().add(meiaLua, '#7a1f2b', 0, -.112, .272, {rx: .28, s: 1.1}).add(meiaLua, '#fff', 0, -.117, .284, {rx: .28, s: [.96, .78, 1]}),
    seria: new Monte().add(caps(.011, .1, 6), '#5a1a1a', 0, -.14, .29, {rz: PI / 2}),
    brava: new Monte().add(rosca(.055, .012, PI, 12), '#5a1a1a', 0, -.18, .275, {rx: .15}),
    bico: new Monte().add(esfera(.032, 10, 8), '#c4475a', 0, -.13, .305)
  };
  for (const k in bocas) { bocas[k] = bocas[k].malha(mat({borda: 0}), false); bocas[k].visible = k === 'feliz'; cb.add(bocas[k]); }
  const raiva = new T.Group(); cb.add(raiva); raiva.visible = false;
  for (let i = 0; i < 3; i++) { const s = new T.Mesh(esfera(.07, 8, 6), new T.MeshBasicMaterial({color: '#fff', transparent: true})); s.position.set((i - 1) * .22, .55, 0); raiva.add(s); }

  const J = {t: 0, cab: 0, b: 0, be: [0, 0, 0], bd: [0, 0, 0], pe: [0, 0], pd: [0, 0]}; let fase = Math.random() * 6, pisca = 2, tt = Math.random() * 9;
  const eu = {g, corpo, tr, cb, tipo, pose: 'parado', humorAtual: 'feliz', vel: 0, ar: false, alvo: null, ry: 0,
    humor(h) { // 0 feliz, 1 séria, 2 irritada, 3 estressada, ou nome da boca
      const b = typeof h === 'string' ? h : ['feliz', 'seria', 'brava', 'brava'][h]; for (const k in bocas) bocas[k].visible = k === b;
      const n = typeof h === 'number' ? h : 0; sob.forEach((s, i) => { const l = i ? 1 : -1; s.rotation.z = l * n * .22; s.position.y = .115 - n * .012; }); raiva.visible = n > 2; m.userData.humor = n; },
    poe(x, y, z, ry = 0) { g.position.set(x, y, z); g.rotation.y = eu.ry = ry; g.visible = true; return eu; },
    anda(dt) {
      tt += dt; const P = POSES[eu.pose] || {}, k = 1 - Math.exp(-dt * 11), v = eu.vel, c = Math.min(1, v / 4.6); fase += dt * (4 + v * 1.75);
      const s = Math.sin(fase) * c, s2 = Math.sin(fase + PI) * c, resp = Math.sin(tt * 2) * .025, livre = !P.be, livreD = !P.bd;
      const al = eu.ar ? {be: [-.5, 1.5, -.5], bd: [-.5, 1.5, -.5], pe: [-.7, 1.1], pd: [.2, .8]} : null;
      const A = (o, a) => { for (let i = 0; i < a.length; i++) o[i] += (a[i] - o[i]) * k; };
      A(J.be, al ? al.be : livre ? [s2 * .85, .13 + resp, -.25 - c * .75] : P.be); A(J.bd, al ? al.bd : livreD ? [s * .85, .13 + resp, -.25 - c * .75] : P.bd);
      A(J.pe, al ? al.pe : P.pe || [s * .85, Math.max(0, -Math.sin(fase + .9)) * 1.05 * c]); A(J.pd, al ? al.pd : P.pd || [s2 * .85, Math.max(0, -Math.sin(fase + PI + .9)) * 1.05 * c]);
      const pul = P.pulo && !CALMO ? Math.abs(Math.sin(tt * 6)) * .2 : 0;
      J.t += ((P.t || 0) + c * .12 - J.t) * k; J.cab += ((P.cab || 0) - J.cab) * k; J.b += ((P.b || 0) - J.b) * k;
      corpo.position.y = J.b + pul + Math.abs(Math.cos(fase)) * .045 * c; tr.rotation.x = J.t; tr.rotation.z = Math.sin(fase) * .035 * c; tr.scale.y = 1 + resp * .35;
      be.o.rotation.set(J.be[0], 0, -J.be[1]); be.c.rotation.x = J.be[2]; bd.o.rotation.set(J.bd[0], 0, J.bd[1] + (eu.pose === 'acena' ? Math.sin(tt * 9) * .28 : 0)); bd.c.rotation.x = J.bd[2];
      if (P.fala) bd.c.rotation.x += Math.sin(tt * 3) * .35;
      if (eu.pose === 'carinho') bd.c.rotation.z = Math.sin(tt * 8) * .3; else bd.c.rotation.z = 0;
      pe.q.rotation.x = J.pe[0]; pe.j.rotation.x = J.pe[1]; pd.q.rotation.x = J.pd[0]; pd.j.rotation.x = J.pd[1];
      let ox = 0, oy = 0; if (eu.olha) { _v.copy(eu.olha); g.worldToLocal(_v); oy = lim(Math.atan2(_v.x, _v.z), -.9, .9); ox = lim(-Math.atan2(_v.y - 1.55, Math.hypot(_v.x, _v.z)), -.5, .4); }
      cab.rotation.y += (oy - cab.rotation.y) * k * .5; cab.rotation.x += (ox + J.cab - J.t * .6 - cab.rotation.x) * k * .5; cb.rotation.z = Math.sin(tt * 1.3) * .035;
      pisca -= dt; if (pisca < 0) pisca = 2 + Math.random() * 3; olhos.scale.y = pisca < .1 ? .12 : 1; olhos.position.y = pisca < .1 ? .025 : 0;
      if (raiva.visible) raiva.children.forEach((f, i) => { const q = (tt * 1.1 + i * .33) % 1; f.position.y = .42 + q * .4; f.scale.setScalar(.5 + q); f.material.opacity = (1 - q) * .85; });
      eu.ry += difAng(eu.ry, eu.alvoRy === undefined ? eu.ry : eu.alvoRy) * (1 - Math.exp(-dt * 12)); g.rotation.y = eu.ry;
    }};
  return eu;
}

/* ---------- Spike e Judite ---------- */
function fazSpike(bone, branca) {
  const g = new T.Group(), m = mat({borda: .3}), P = branca ? '#fffaf4' : '#241a18', C = branca ? '#ffffff' : '#c98244', COL = branca ? '#ff5d8f' : '#e0222f', M = new Monte();
  if (branca) { const r = semente(11); for (let i = 0; i < 22; i++) { const a = r() * TAU, b = r(); M.add(esfera(.1 + r() * .05, 9, 7), i % 3 ? '#ffffff' : '#f6ece2', Math.cos(a) * .2, .55 + Math.sin(a) * .2, .22 - b * .66); } }
  M.add(caps(.25, .42, 16), P, 0, .52, -.12, {rx: PI / 2 - .12}).add(esfera(.24, 16, 12), P, 0, .58, .2, {s: [1, 1.12, .95]}).add(esfera(.15, 12, 10), C, 0, .5, .34, {s: [1, 1.2, .62]});
  for (const [x, z] of [[-.15, .22], [.15, .22], [-.15, -.42], [.15, -.42]]) M.add(caps(.075, .22), P, x, .3, z).add(caps(.07, .06), C, x, .13, z).add(esfera(.09, 10, 8), C, x, .06, z + .04, {s: [1, .62, 1.3]});
  M.add(rosca(.21, .045, TAU, 20), COL, 0, .74, .24, {rx: PI / 2 - .5}).add(cone(.13, .22, 4), COL, .02, .6, .44, {rx: PI - .25, s: [1, 1, .3]});
  g.add(M.malha(m));
  const rabo = new T.Group(); rabo.position.set(0, .62, -.52); rabo.add(new Monte().add(caps(.045, .3), P, 0, .15, -.06, {rx: -.4}).malha(m)); g.add(rabo);
  const cab = new T.Group(); cab.position.set(0, .93, .32); g.add(cab);
  const H = new Monte().add(esfera(.25, 20, 16), P, 0, 0, 0, {s: [1, .95, .95]}).add(esfera(.135, 14, 12), C, 0, -.07, .22, {s: [1, .8, 1.25]}).add(esfera(.05, 10, 8), '#0c0707', 0, -.015, .385, {s: [1.2, .85, .8]}).add(esfera(.015, 6, 5), '#8b7a78', .015, .012, .42);
  for (const l of [-1, 1]) H.add(esfera(.042, 12, 10), '#0c0606', l * .1, .06, .205).add(esfera(.014, 8, 6), '#fff', l * .1 + .012, .078, .24).add(esfera(.035, 8, 6), branca ? '#fffaf4' : '#e3a05a', l * .1, .135, .19, {s: [1.2, .55, .6]}).add(esfera(.09, 10, 8), C, l * .13, -.08, .13);
  if (branca) for (const [x, y, z] of [[0, .22, .06], [-.1, .2, 0], [.1, .2, 0], [0, .2, -.1], [-.17, .02, -.08], [.17, .02, -.08]]) H.add(esfera(.09, 9, 7), '#ffffff', x, y, z);
  cab.add(H.malha(m));
  const or = [-1, 1].map(l => { const o = new T.Group(); o.position.set(l * .2, .13, 0); o.add(new Monte().add(esfera(branca ? .13 : .12, 12, 10), branca ? '#f1dfd2' : '#3b2217', l * .05, -.14, 0, {s: [.42, 1.35, .95], rz: l * .18}).malha(m)); cab.add(o); return o; });
  const lingua = new Monte().add(caixa(.09, .03, .16, .013), '#ff6b7d', 0, 0, .06).malha(m, false); lingua.position.set(0, -.15, .27); lingua.rotation.x = .5; cab.add(lingua);
  const queixo = new Monte().add(esfera(.1, 12, 8), branca ? '#f3e4da' : '#a96a35', 0, 0, 0, {s: [1, .45, 1.2]}); for (const l of [-1, 1]) queixo.add(cone(.02, .06, 6), '#fff', l * .055, .045, .07); const qx = queixo.malha(m, false); qx.position.set(0, -.15, .23); cab.add(qx);
  if (bone) { const b = new Monte().add(cil(.27, .2, .15, 20), '#d92f4b', 0, .3, -.02).add(cil(.212, .212, .05, 20), '#ffd15a', 0, .215, -.02).add(cil(.24, .24, .025, 20), '#1c0b0a', 0, .195, .07, {rx: .15}).add(coracao(.05), '#ffd15a', 0, .31, .235, {s: .1, rx: -.25}).malha(m); b.rotation.z = -.08; cab.add(b); }
  if (branca) { const L = new Monte().add(esfera(.045, 10, 8), '#ff5d8f', 0, 0, 0); for (const l of [-1, 1]) L.add(cone(.085, .16, 10), '#ff7da6', l * .09, 0, 0, {rz: l * PI / 2}); const la = L.malha(m); la.position.set(.13, .27, .1); la.rotation.z = -.35; cab.add(la); }
  let t = 0; const eu = {g, vel: 0, bravo: 0, late: 0, ry: 0, bravinho: false,
    poe(x, y, z, ry = 0) { g.position.set(x, y, z); g.rotation.y = eu.ry = ry; g.visible = true; return eu; },
    anda(dt) { t += dt; eu.late = Math.max(0, eu.late - dt); const v = eu.vel; rabo.rotation.z = Math.sin(t * (eu.bravinho ? 3 : 16)) * (eu.bravinho ? .12 : .6);
      const l = eu.late > 0 ? Math.abs(Math.sin(eu.late * 13)) : 0; cab.rotation.x = -l * .35 + Math.sin(t * 2) * .03; cab.position.y = .93 + l * .06; qx.rotation.x = l * .6 + (eu.bravinho ? .18 : 0); lingua.visible = !eu.bravinho; lingua.rotation.x = .5 + Math.sin(t * 7) * .12;
      cab.rotation.z = eu.bravinho ? Math.sin(t * 50) * .012 * (CALMO ? 0 : 1) : Math.sin(t * 1.7) * .1; or.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (l * .5 + Math.min(.5, v * .08) * Math.abs(Math.sin(t * 9))); });
      g.children[0].position.y = v > .1 ? Math.abs(Math.sin(t * 11)) * .09 : 0; g.rotation.x = v > .1 ? Math.sin(t * 11) * .07 : 0; g.rotation.y = eu.ry; }};
  return eu;
}

function fazOvelha() {
  const g = new T.Group(), M = new Monte(), r = semente(5);
  for (let i = 0; i < 26; i++) { const a = r() * TAU, b = Math.acos(2 * r() - 1); M.add(esfera(.17, 10, 8), i % 4 ? '#ffffff' : '#f3ebe4', Math.sin(b) * Math.cos(a) * .3, .55 + Math.cos(b) * .22, Math.sin(b) * Math.sin(a) * .42); }
  M.add(esfera(.32, 12, 10), '#fff', 0, .55, 0, {s: [1, .85, 1.3]});
  for (const [x, z] of [[-.16, .24], [.16, .24], [-.16, -.26], [.16, -.26]]) M.add(caps(.055, .2), '#3b2430', x, .2, z);
  M.add(esfera(.19, 14, 12), '#4a2f3c', 0, .68, .55, {s: [.85, 1.05, 1.05]}).add(esfera(.12, 10, 8), '#fff', 0, .87, .48);
  for (const l of [-1, 1]) M.add(esfera(.045, 10, 8), '#fff', l * .08, .73, .71).add(esfera(.024, 8, 6), '#1c0b0a', l * .08, .73, .75).add(esfera(.08, 8, 6), '#4a2f3c', l * .2, .74, .48, {s: [1.4, .5, .7], rz: -l * .4}).add(esfera(.03, 6, 5), '#e88a98', l * .11, .62, .7);
  const ma = M.malha(mat({borda: .1})); g.add(ma); let t = Math.random() * 9;
  return {g, ry: 0, vel: 0, anda(dt) { t += dt; ma.position.y = this.vel > .2 ? Math.abs(Math.sin(t * 9)) * .16 : 0; ma.rotation.z = Math.sin(t * 9) * Math.min(.1, this.vel * .04); g.rotation.y = this.ry; }};
}

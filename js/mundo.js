/* O mundo: um lago com uma ilha para cada capítulo, ligadas por píeres */
'use strict';
let LEVE = false; // árvores simples para as ilhotas distantes
const ALT0 = () => 0;
const morro = (x, z) => { const r = Math.hypot(x, z + 1); return 8.5 * suave((17.5 - r) / 13.5); };

/* ---------- enfeites (entram num Monte) ---------- */
const E = {
  arvore(M, x, y, z, s = 1, c = '#4f9d4a', c2 = '#a7d65c') { M.em(x, y, z, x * 3, s, M => { M.add(cil(.13, .22, 1.5, 9), '#7a4a2f', 0, .7, 0); [[0,2.1,0,.95],[.6,1.75,.2,.62],[-.55,1.8,-.15,.66],[.1,1.7,-.6,.6],[-.1,1.7,.6,.58],[.15,2.7,.05,.6]].forEach(b => M.add(LEVE ? esfera(1, 7, 5) : esfera(1, 14, 10), c, b[0], b[1], b[2], {s: b[3], c2})); }); },
  pinheiro(M, x, y, z, s = 1, c = '#2f6f5b', c2 = '#5fae7b') { M.em(x, y, z, x, s, M => { M.add(cil(.1, .16, .8, 8), '#6b412b', 0, .4, 0); for (let i = 0; i < 4; i++) M.add(cone(.95 - i * .2, 1, LEVE ? 6 : 10), c, 0, 1.05 + i * .55, 0, {c2}); }); },
  coqueiro(M, x, y, z, s = 1, g = .3) { M.em(x, y, z, x * 2, s, M => { let px = 0; for (let i = 0; i < 9; i++) { M.add(cil(.1 - i * .004, .13 - i * .004, .46, 8), i % 2 ? '#a9774a' : '#8f6038', px, .2 + i * .42, 0, {rz: -g * i / 9}); px += Math.sin(g * i / 9) * .42; }
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; for (let j = 0; j < 4; j++) M.add(esfera(.34, 8, 6), '#2f8f55', px + Math.cos(a) * (.35 + j * .42), 4.05 + Math.sin(j * .9 + .4) * .3 - j * j * .1, Math.sin(a) * (.35 + j * .42), {s: [1.05, .16, .42 - j * .07], ry: -a, rz: .35 - j * .4, c2: '#8fd06a'}); }
    for (let k = 0; k < 3; k++) M.add(esfera(.15, 8, 6), '#7a4a26', px + Math.cos(k * 2) * .2, 3.82, Math.sin(k * 2) * .2); }); },
  casa(M, x, y, z, ry, s, par, tel) { M.em(x, y, z, ry, s, M => { M.add(caixa(3, 2.2, 2.6, .1), par, 0, 1.1, 0); for (const l of [-1, 1]) M.add(caixa(2.15, .16, 3.1, .06), tel, l * .82, 2.72, 0, {rz: -l * .62}); M.add(cil(.02, 1.3, .98, 4), par, 0, 2.62, 0, {ry: PI / 4, s: [1.1, 1, .98]});
    M.add(caixa(.75, 1.35, .1, .05), '#6b3a26', -.75, .68, 1.32).add(esfera(.05, 8, 6), '#ffd15a', -.5, .68, 1.4).add(caixa(1.05, .95, .08, .05), '#fff1e0', .6, 1.3, 1.31).add(caixa(1.2, .1, .2, .04), '#8a5a3c', .6, .78, 1.38).add(caixa(.35, .9, .35, .04), tel, .85, 3, -.5); }); },
  flor(M, x, y, z, c = '#ff5d8f', s = 1) { M.add(cil(.018 * s, .018 * s, .34 * s, 5), '#3c8055', x, y + .17 * s, z); for (let i = 0; i < 5; i++) M.add(esfera(.07 * s, 7, 5), c, x + Math.cos(i * 1.257) * .075 * s, y + .36 * s, z + Math.sin(i * 1.257) * .075 * s, {s: [1, .6, 1]}); M.add(esfera(.05 * s, 7, 5), '#ffd15a', x, y + .38 * s, z); },
  tufo(M, x, y, z, c = '#6fb04c', s = 1) { for (let i = 0; i < 4; i++) M.add(cone(.05 * s, .42 * s, 4), c, x + Math.cos(i * 1.7) * .07 * s, y + .17 * s, z + Math.sin(i * 1.7) * .07 * s, {rz: Math.cos(i * 1.7) * -.35, rx: Math.sin(i * 1.7) * .35, c2: '#c3e27a'}); },
  pedra(M, x, y, z, s = 1, c = '#8f8790') { M.add(G('pd', () => new T.IcosahedronGeometry(.5, 1)), c, x, y + .12 * s, z, {s: [s * 1.2, s * .75, s], ry: x * 7, c2: '#c9c0c2'}); },
  poste(M, x, y, z, c = '#3b2247') { M.add(cil(.05, .08, 2.6, 8), c, x, y + 1.3, z).add(cil(.16, .1, .1, 8), c, x, y + 2.62, z).add(cone(.2, .16, 8), c, x, y + 3.02, z); },
  banco(M, x, y, z, ry = 0, c = '#e8734f') { M.em(x, y, z, ry, 1, M => { for (let i = 0; i < 3; i++) M.add(caixa(2, .07, .17, .03), c, 0, .5, -.2 + i * .2); for (let i = 0; i < 2; i++) M.add(caixa(2, .17, .06, .025), c, 0, .8 + i * .24, -.34, {rx: -.12}); for (const l of [-.8, .8]) M.add(cubo(.08, .5, .5), '#7a2f36', l, .25, 0).add(cubo(.08, .7, .07), '#7a2f36', l, .75, -.38, {rx: -.12}); }); },
  lirio(M, x, y, z, s = 1) { M.em(x, y, z, x * 5, s, M => { M.add(cil(.02, .025, .8, 6), '#3c8055', 0, .4, 0); for (let i = 0; i < 6; i++) M.add(esfera(.13, 8, 6), i % 2 ? '#ffe3ea' : '#ffffff', Math.cos(i * 1.047) * .15, .87, Math.sin(i * 1.047) * .15, {s: [1.35, .3, .55], ry: -i * 1.047, rz: .65}); for (let i = 0; i < 4; i++) M.add(cil(.008, .008, .17, 4), '#e08a2e', Math.cos(i * 1.6) * .04, .95, Math.sin(i * 1.6) * .04); for (const l of [-1, 1]) M.add(esfera(.2, 8, 6), '#3c8055', l * .16, .3, 0, {s: [1, .16, .4], rz: l * .7}); }); },
  chocolate(M) { M.add(caixa(.62, .9, .13, .04), '#fff0cf', 0, .5, 0); for (let i = 0; i < 6; i++) M.add(caixa(.22, .2, .05, .03), '#ffe2a6', (i % 2 - .5) * .28, .82 - Math.floor(i / 2) * .25, .075); M.add(caixa(.68, .4, .17, .03), '#d92f4b', 0, .22, 0).add(coracao(.02), '#fff', 0, .23, .09, {s: .2}); },
  batata(M) { for (let i = 0; i < 9; i++) M.add(caixa(.1, .62, .1, .02), i % 2 ? '#ffd15a' : '#ffbe3b', (i % 5 - 2) * .11, .62 + (i * 7 % 4) * .06, (i > 4 ? -.07 : .07), {rz: (i % 5 - 2) * -.08}); M.add(cil(.36, .25, .55, 4), '#d92f4b', 0, .3, 0, {ry: PI / 4, s: [1.15, 1, .72]}).add(coracao(.02), '#ffd15a', 0, .32, .215, {s: .24, rx: .13}); }
};

/* ---------- céu e luz de cada lugar ---------- */
const ceu = (topo, meio, hor, az, el, solCor, solTam, estrelas, nuvem, nuvCor, agua, hs, hg, hi, dc, di) => ({topo, meio, hor, az, el, solCor, solTam, estrelas, nuvem, nuvCor, agua, hs, hg, hi, dc, di});
const CEUS = [
  ceu('#2b1a4f','#9a3f74','#ff9b7a',.1,.13,'#ffd98a',.07,.6,.5,'#ff9f8a','#3a2a5c','#ffc9d6','#6d3a63',.62,'#ffd9b0',.72),
  ceu('#130a30','#2b1a5c','#6a4f9e',.28,.36,'#ffe7ad',.055,1.2,.25,'#4d3b86','#1c1440','#a59af0','#3a2a63',.62,'#c3bcff',.5),
  ceu('#4aa9d6','#ffcf80','#fff0c2',-.3,.3,'#fff3b8',.06,0,.55,'#fff7e6','#3d8f9c','#fff2d6','#c08a4a',.68,'#fff0c8',.8),
  ceu('#190d38','#4a2d78','#a878c8',-.2,.34,'#ffeec4',.1,1.1,.35,'#7a55a8','#241748','#c6a8f5','#4a2f6b',.62,'#d9c6ff',.52),
  ceu('#ff7f9d','#ffb3ab','#fff0dc',.25,.32,'#fff6d6',.05,0,.7,'#ffffff','#d9788f','#fff0ee','#d98a94',.74,'#fff2e0',.7),
  ceu('#230614','#5e163b','#c0506b',.2,.2,'#ff9d86',.05,.25,.95,'#33101f','#35102a','#f0a3b8','#4a1530',.62,'#ffc0b0',.55),
  ceu('#ff7a5f','#ffb08c','#ffedc9',-.2,.22,'#fff1b0',.075,0,.6,'#fff3e2','#d0705c','#fff0dd','#c97a5a',.7,'#fff0d0',.75),
  ceu('#6a3478','#ff7a50','#ffd383',0,.19,'#ffe79c',.115,.05,.6,'#ffb36b','#a0466a','#ffdcb8','#a05560',.66,'#ffd9a0',.82),
  ceu('#2f9bd6','#86d9e6','#f0fff0',-.35,.42,'#fff8c9',.05,0,.6,'#ffffff','#1f8f9c','#f2fbff','#7fb05a',.72,'#fffbe2',.82),
  ceu('#3f86a8','#93cfd3','#e6f3df',.25,.3,'#fff6cf',.05,0,.8,'#f7fbf6','#2c7680','#e8f7f7','#5a8a5a',.7,'#fff6df',.72),
  ceu('#ee6a8c','#f9a3b6','#ffeae6',.2,.3,'#fff0d9',.06,0,.6,'#fff4f2','#c65a7d','#ffeef2','#d9839b',.74,'#fff2e6',.72),
  ceu('#070b26','#1b2256','#6b5a9c',0,.26,'#ffe7ad',.05,1.6,.2,'#3d3f80','#101640','#9aa6f0','#2a2f66',.62,'#c6ceff',.5),
  ceu('#2a0b40','#a03462','#ffa25f',0,.12,'#ffdf9c',.1,.9,.6,'#ff8f7a','#5a1f50','#ffcfc0','#7a3358',.68,'#ffdcb0',.78)
];
const CEU_NOITE = ceu('#0e0a2c','#2d2163','#8a5a94',.35,.42,'#fff0c9',.06,1.2,.2,'#4d3b7c','#1f1a48','#b8b0f0','#43305f',.68,'#d9d4ff',.56);
const CEU_MORRO = ceu('#5d7fae','#e8b48a','#ffc46a',.1,.14,'#fff0b0',.07,0,.95,'#fff1d2','#5f6f8c','#ffe9cf','#7a7a58',.68,'#ffe0a8',.82);

const CFG = [
  {R: 13, chao: '#8a6fa8', c2: '#a884b8'}, {R: 16, chao: '#4a3f7a', c2: '#5d4f92'}, {R: 17, chao: '#7fb84e', c2: '#a6cf5c'}, {R: 14.5, chao: '#574086', c2: '#6d529c'},
  {R: 17, chao: '#ff9fae', c2: '#ffbcc2'}, {R: 15, chao: '#7a2647', c2: '#923458'}, {R: 15.5, chao: '#f08a62', c2: '#ffa777'}, {R: 17, chao: '#f2cf94', c2: '#ffe0a8'},
  {R: 17, chao: '#67b84f', c2: '#94d163'}, {R: 24, chao: '#4c9a5c', c2: '#86c06a', alt: morro}, {R: 16, chao: '#f79bb0', c2: '#ffb6c4'}, {R: 17, chao: '#26306e', c2: '#33408a'}, {R: 17, chao: '#8a4a72', c2: '#a45e80'}
];

class Ilha {
  constructor(i) {
    const c = CFG[i]; Object.assign(this, c, {i, alt: c.alt || ALT0, x: Math.sin(i * 1.25) * 9, z: 0, montada: false});
    this.z = i ? ILHAS[i - 1].z - ILHAS[i - 1].R - this.R - 15 : 0;
  }
  liga() { // direções de entrada e saída
    const a = ILHAS[this.i - 1], b = ILHAS[this.i + 1], n = (p, s) => { const dx = p.x - this.x, dz = p.z - this.z, l = Math.hypot(dx, dz); return {x: dx / l, z: dz / l}; };
    this.ent = a ? n(a) : {x: 0, z: 1}; this.sai = b ? n(b) : {x: 0, z: -1};
  }
  limpa() { if (!this.g) return; cena.remove(this.g); this.g.traverse(o => { if (o.isMesh || o.isLineSegments) { if (!Object.values(guarda).includes(o.geometry)) o.geometry.dispose(); } }); this.g = null; this.montada = false; }
  monta() {
    this.limpa(); this.g = new T.Group(); this.g.position.set(this.x, 0, this.z); cena.add(this.g); this.col = []; this.plats = []; this.anima = []; this.luzes = []; this.montada = true;
    const {R} = this, A = 46, S = 100, pos = [], cor = [], idx = [], r1 = semente(this.i * 97 + 11), w = [r1() * 6, r1() * 6, r1() * 6];
    const cc = new T.Color(this.chao), c2 = new T.Color(this.c2), areia = new T.Color(['#c9a7c4','#7d6cb0','#f3dca0','#8c74b8','#ffe3dc','#b05a72','#ffd9a8','#fff0c9','#f6e6ae','#e9dba6','#ffe9ea','#5b68b8','#e0a0a0'][this.i]), trilha = areia.clone().lerp(cc, .18), k = new T.Color();
    const borda = a => .35 + .55 * Math.sin(a * 3 + w[0]) + .4 * Math.sin(a * 5 + w[1]) + .25 * Math.sin(a * 9 + w[2]);
    const dseg = (x, z, d) => { const t = lim(x * d.x + z * d.z, 0, R); return Math.hypot(x - d.x * t, z - d.z * t); };
    for (let j = 0; j <= A; j++) for (let s = 0; s <= S; s++) {
      const a = s / S * TAU, f = j / A, Rx = R + 1.6 + Math.max(0, borda(a)), r = f * Rx, x = Math.cos(a) * r, z = Math.sin(a) * r, b = (r - (R - 1.4)) / (Rx - R + 1.4);
      let y = this.alt(x, z); if (b > 0) y = mix(y, -1.7, b * b * .55 + b * .45);
      pos.push(x, y, z); const n = .5 + .5 * Math.sin(x * 1.1 + w[0]) * Math.cos(z * 1.3 + w[1]); k.copy(cc).lerp(c2, n * .75 + r1() * .12);
      const p = Math.min(dseg(x, z, this.ent), dseg(x, z, this.sai)); if (this.i !== 11 && p < 1.7) k.lerp(trilha, suave((1.7 - p) / .7) * .9);
      k.lerp(areia, suave((b + .35) / .45)); if (y < -.6) k.multiplyScalar(.8); cor.push(k.r, k.g, k.b);
    }
    for (let j = 0; j < A; j++) for (let s = 0; s < S; s++) { const a = j * (S + 1) + s, b = a + S + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.setIndex(idx); g.computeVertexNormals();
    this.solo = new T.Mesh(g, mat({borda: 0})); this.solo.receiveShadow = true; this.g.add(this.solo);
    const es = new T.Mesh(new T.RingGeometry(R + .4, R + 3.6, 72).rotateX(-PI / 2), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .16, depthWrite: false})); es.position.y = -.585; this.g.add(es); this.anima.push(t => { es.scale.setScalar(1 + Math.sin(t * 1.1) * .012); es.material.opacity = .14 + Math.sin(t * 1.1) * .05; });
    CENARIO[this.i](this, semente(this.i * 31 + 5));
  }
  por(o, x, y, z, ry) { o.position.set(x, y, z); if (ry !== undefined) o.rotation.y = ry; this.g.add(o); return o; }
  bate(x, z, r) { this.col.push({x, z, r}); }
  // pontos soltos pela ilha, longe da trilha e do meio
  espalha(q, r, dentro, fora, f) { let n = 0, k = 0; while (n < q && k++ < q * 30) { const a = r() * TAU, d = mix(dentro, fora, Math.sqrt(r())), x = Math.cos(a) * d, z = Math.sin(a) * d, p = o => { const t = x * o.x + z * o.z; return t > 0 && Math.hypot(x - o.x * t, z - o.z * t) < 2.6; }; if (p(this.ent) || p(this.sai) || this.col.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .7)) continue; f(x, this.alt(x, z), z, n++); } }
  lampada(x, y, z, c = '#ffd98a', r = .16) { const l = new T.Mesh(esfera(r, 12, 10), luz(c, {fog: false})); this.por(l, x, y, z); const h = clarao(c, r * 9, .5); this.por(h, x, y, z); return [l, h]; }
  vaga(q = 26, c = '#ffe39a') { // vaga-lumes
    const p = [], r = semente(q + this.i); for (let i = 0; i < q; i++) p.push((r() - .5) * this.R * 1.7, .5 + r() * 3.2, (r() - .5) * this.R * 1.7); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    const m = new T.Points(g, new T.PointsMaterial({color: c, size: .13, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending, map: BRILHO()})); this.g.add(m); this.anima.push(t => { m.position.y = Math.sin(t * .8) * .35; m.position.x = Math.sin(t * .33) * .5; m.material.opacity = .65 + Math.sin(t * 2.3) * .3; });
  }
}
const BRILHO = () => guarda.bri || (guarda.bri = telinha(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ffffffaa'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));

const clarao = (cor, tam, op = .6) => { const s = new T.Sprite(new T.SpriteMaterial({map: BRILHO(), color: cor, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false})); s.scale.setScalar(tam); return s; };

/* ---------- píeres ---------- */
class Pier {
  constructor(i) { // liga a ilha i à i+1
    const a = ILHAS[i], b = ILHAS[i + 1], d = a.sai; this.i = i; this.d = d; this.ax = a.x + d.x * (a.R - 2.4); this.az = a.z + d.z * (a.R - 2.4); this.bx = b.x - d.x * (b.R - 2.4); this.bz = b.z - d.z * (b.R - 2.4); this.L = Math.hypot(this.bx - this.ax, this.bz - this.az); this.aberto = false; this.t = 9;
    this.n = Math.ceil(this.L / .62); this.m = new T.InstancedMesh(caixa(2.9, .14, .54, .05), new T.MeshLambertMaterial(), this.n); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; const cs = ['#b9774a','#c98a58','#a8683f']; for (let k = 0; k < this.n; k++) this.m.setColorAt(k, _c.set(cs[k * 7 % 3]));
    this.g = new T.Group(); this.g.add(this.m); this.ry = Math.atan2(d.x, d.z); const M = new Monte(); this.pp = new T.Group();
    for (let k = 1; k < 5; k++) for (const l of [-1, 1]) { const s = this.L * k / 5, x = this.ax + d.x * s + d.z * l * 1.52, z = this.az + d.z * s - d.x * l * 1.52; M.add(cil(.09, .11, 2, 8), '#7a4a2f', x, 0, z).add(cil(.13, .13, .08, 8), '#ffd15a', x, 1.02, z); }
    this.pp.add(M.malha()); this.g.add(this.pp); this.g.visible = false; cena.add(this.g);
  }
  abre(ja) { if (this.aberto) return; this.aberto = this.g.visible = true; this.t = ja ? 99 : 0; this.poe(); }
  fecha() { this.aberto = false; this.g.visible = false; }
  poe() { let fim = true; for (let k = 0; k < this.n; k++) { const s = (k + .5) / this.n * this.L, u = lim((this.t - k * .06) / .55, 0, 1), e = u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 7); if (u < 1) fim = false; _e.set(0, this.ry, 0); this.m.setMatrixAt(k, _m.compose(_v.set(this.ax + this.d.x * s, mix(-2.2, .06, e), this.az + this.d.z * s), _q.setFromEuler(_e), _s.set(1, 1, 1))); } this.m.instanceMatrix.needsUpdate = true; this.pp.position.y = mix(-2.4, 0, suave(this.t / 1.6)); if (fim) this.t = 99; }
  anda(dt) { if (this.aberto && this.t < 99) { this.t += dt; this.poe(); } }
  em(x, z) { const dx = x - this.ax, dz = z - this.az, s = dx * this.d.x + dz * this.d.z; return s > -.5 && s < this.L + .5 && Math.abs(dx * this.d.z - dz * this.d.x) < 1.28; }
}
const ILHAS = [], PIERES = [];
function montaMundo() {
  for (let i = 0; i < 13; i++) ILHAS.push(new Ilha(i)); ILHAS.forEach(i => i.liga()); for (let i = 0; i < 12; i++) PIERES.push(new Pier(i));
  // serras ao longe, na cor do céu
  const g = new T.BufferGeometry(), p = [], f = [], ix = [], N = 160; [[330, 1, 0], [300, .62, 1]].forEach(([R, h, l], c) => { const o = c * (N + 1) * 2; for (let k = 0; k <= N; k++) { const a = k / N * TAU, y = 9 + h * (16 + 9 * Math.sin(a * 5 + c * 2) + 6 * Math.sin(a * 11 + c) + 3 * Math.sin(a * 23)); p.push(Math.cos(a) * R, -4, Math.sin(a) * R, Math.cos(a) * R, y, Math.sin(a) * R); f.push(l, 0, l, 1); if (k < N) { const q = o + k * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } });
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(f, 2)); g.setIndex(ix);
  SERRAS = new T.Mesh(g, new T.ShaderMaterial({uniforms: U, side: T.DoubleSide, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 hor,meio,topo,agua;uniform float cinza;void main(){vec3 c=mix(mix(hor,meio,.45),agua,u.x>.5?.55:.3);c=mix(hor,c,smoothstep(0.,.55,u.y)*.85+.1);c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),cinza);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}));
  SERRAS.renderOrder = -9; SERRAS.frustumCulled = false; cena.add(SERRAS);
  // ilhotas soltas no lago
  LEVE = true; const M = new Monte(), r = semente(42); for (let i = 0; i < 40; i++) { const l = i % 2 ? 1 : -1, x = l * (38 + r() * 70), z = 30 - r() * 660, s = 2 + r() * 6; M.add(esfera(1, 14, 8), '#e8d5a0', x, -.7, z, {s: [s * 1.15, .5, s * .85]}).add(esfera(1, 14, 8), '#4f8a55', x, -.5, z, {s: [s, s * .22, s * .7], c2: '#8abf68'}); for (let k = 0; k < 4; k++) { const a = r() * TAU, d = r() * s * .5; (r() < .6 ? E.pinheiro : E.arvore)(M, x + Math.cos(a) * d, s * .12 - .3, z + Math.sin(a) * d * .7, .7 + r() * .6); } }
  LEVE = false; const il = M.malha(MAT, false); il.frustumCulled = false; cena.add(il);
}
let SERRAS;
// altura do chão no ponto, ou null se for água. py = altura dos pés
function chao(x, z, py = 0, preso = -1) {
  let h = null;
  for (const I of ILHAS) { if (!I.montada || Math.abs(I.z - z) > 30 || (preso >= 0 && preso !== I.i)) continue; const dx = x - I.x, dz = z - I.z; if (Math.hypot(dx, dz) < I.R - .9) { h = I.alt(dx, dz); for (const p of I.plats) if (p.y <= py + .45 && p.y > h && Math.hypot(dx - p.x, dz - p.z) < p.r) h = p.y; } }
  if (preso < 0) for (const p of PIERES) if (p.aberto && p.t > .9 && p.em(x, z)) h = Math.max(h === null ? -9 : h, .13);
  return h;
}

/* ---------- cenário de cada ilha ---------- */
const grama = (I, M, r, q, c, a = 3, b = I.R - 2) => I.espalha(q, r, a, b, (x, y, z) => E.tufo(M, x, y, z, c, .7 + r() * .7));
const janelaLuz = (I, x, y, z, ry, w = 1, h = .9) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: '#2a1d4a'})); return I.por(m, x, y, z, ry); };
const CENARIO = [
  // portão do Spike
  (I, r) => {
    const M = new Monte(); for (const l of [-1, 1]) { M.add(caixa(1.3, 4.4, 1.3, .12), '#7a3f63', l * 3, 2.2, -5.5).add(caixa(1.6, .3, 1.6, .1), '#ffd15a', l * 3, 4.5, -5.5).add(esfera(.45, 16, 12), '#ff6b57', l * 3, 5.05, -5.5); for (let i = 0; i < 7; i++) { M.add(caps(.07, 1.7), '#fff1e6', l * (4.1 + i * .85), 1, -5.5 + i * i * .1).add(cone(.12, .28, 6), '#ffd15a', l * (4.1 + i * .85), 2.1, -5.5 + i * i * .1); } }
    const arco = new T.TorusGeometry(3, .22, 10, 40, PI); M.add(arco, '#ffd15a', 0, 4.6, -5.5); for (let i = 0; i < 26; i++) { const a = PI * i / 25; M.add(esfera(.22, 8, 6), ['#ff5d8f','#ffd15a','#fff1e6','#ff8fa3'][i % 4], Math.cos(a) * 3.05, 4.6 + Math.sin(a) * 3.05, -5.42 + (i % 2) * .16); }
    M.add(coracao(.3), '#ff4f6d', 0, 7.9, -5.5, {s: 1.1}); for (const l of [-1, 1]) { E.poste(M, l * 4.4, 0, 1); I.lampada(l * 4.4, 2.82, 1); }
    grama(I, M, r, 60, '#7a5f98'); I.espalha(26, r, 4, 11, (x, y, z, i) => E.flor(M, x, y, z, ['#ff8fa3','#ffd15a','#fff1e6'][i % 3], 1.2)); I.espalha(5, r, 8, 11, (x, y, z) => { if (z < 0) E.arvore(M, x, y, z, 1.1, '#5b3a7a', '#c06a9a'); }); I.g.add(M.malha());
    // folhas do portão
    I.folhas = [-1, 1].map(l => { const p = new T.Group(); p.position.set(l * 2.35, 0, -5.5); const F = new Monte(); for (let i = 0; i < 5; i++) F.add(caps(.06, 2.9), '#ffd15a', -l * (.25 + i * .47), 1.65, 0).add(cone(.1, .25, 6), '#ff6b57', -l * (.25 + i * .47), 3.3, 0); for (const y of [.6, 2.6]) F.add(cubo(2.3, .1, .08), '#ffd15a', -l * 1.17, y, 0); F.add(coracao(.08), '#ff4f6d', -l * 1.17, 1.65, .08, {s: .75}); p.add(F.malha()); I.g.add(p); return p; });
    I.bate(-3, -5.5, 1); I.bate(3, -5.5, 1); I.vaga(30);
  },
  // 1. Miracema à noite
  (I, r) => {
    const M = new Monte(); I.casas = []; const C = [[-9.6, 4.5, '#6a5aa8'], [-10.8, -2.6, '#7c5a9e'], [9.6, 4.2, '#5a6ab0'], [10.8, -2.8, '#7a63b0'], [-6.8, -8.8, '#5f55a0']];
    C.forEach(([x, z, c]) => { const ry = Math.atan2(-x, -z * .4 + 1.5); E.casa(M, x, 0, z, ry, 1.05, c, '#3a2560'); I.bate(x, z, 2.1); const j = janelaLuz(I, x + Math.sin(ry) * 1.42 + Math.cos(ry) * .63, 1.36, z + Math.cos(ry) * 1.42 - Math.sin(ry) * .63, ry); I.casas.push({x: x + Math.sin(ry) * 2.6, z: z + Math.cos(ry) * 2.6, j, tx: x, tz: z}); });
    // igrejinha
    M.em(7, 0, -8.6, -.62, 1, M => { M.add(caixa(3.4, 3, 4, .1), '#8f84c8', 0, 1.5, 0); for (const l of [-1, 1]) M.add(caixa(2.5, .18, 4.5, .06), '#43286b', l * .92, 3.6, 0, {rz: -l * .68}); M.add(cil(.02, 1.55, 1.25, 4), '#8f84c8', 0, 3.55, 0, {ry: PI / 4, s: [1.05, 1, 1.25]}).add(caixa(1.2, 5.6, 1.2, .08), '#9c92d4', 0, 2.8, 1.9).add(cone(1, 1.5, 4), '#43286b', 0, 6.3, 1.9, {ry: PI / 4}).add(cubo(.1, .9, .1), '#ffd98a', 0, 7.4, 1.9).add(cubo(.5, .1, .1), '#ffd98a', 0, 7.5, 1.9).add(caixa(.85, 1.6, .1, .05), '#4d2a4a', 0, .8, 2.52); });
    const ry = -.62, jx = 7 + Math.sin(ry) * 2.53, jz = -8.6 + Math.cos(ry) * 2.53, j = I.por(new T.Mesh(new T.CircleGeometry(.36, 24), new T.MeshBasicMaterial({color: '#2a1d4a'})), jx, 3.1, jz, ry); I.bate(7, -8.6, 2.6); I.casas.push({x: 7 + Math.sin(ry) * 3.7, z: -8.6 + Math.cos(ry) * 3.7, j, igreja: 1, tx: 7, tz: -8.6});
    for (const [x, z] of [[-3, 8], [3.4, 6], [-3.4, -1], [3.2, -4.5]]) { E.poste(M, x, 0, z, '#241a4a'); I.lampada(x, 2.82, z, '#ffcf8a'); I.bate(x, z, .25); }
    E.banco(M, -2.8, 0, 3.4, .6, '#5a4a92'); I.bate(-2.8, 3.4, .8); I.espalha(8, r, 9, 14, (x, y, z) => { E.pinheiro(M, x, y, z, .9 + r() * .5, '#2a2360', '#4a4390'); I.bate(x, z, .4); }); grama(I, M, r, 60, '#4c4488'); I.g.add(M.malha()); I.vaga(26);
  },
  // 2. culto e aprisco
  (I, r) => {
    const M = new Monte();
    M.em(-7.5, 0, -8.2, .62, 1.12, M => { M.add(caixa(4.6, 3.3, 4.4, .1), '#fff6e2', 0, 1.65, -.4); for (const l of [-1, 1]) M.add(caixa(3.3, .2, 5, .06), '#c9502f', l * 1.2, 4, -.4, {rz: -l * .66}); M.add(cil(.02, 2.05, 1.6, 4), '#fff6e2', 0, 4, -.4, {ry: PI / 4, s: [1.08, 1, 1.02]}).add(caixa(1.4, 6, 1.4, .08), '#fff1d0', 0, 3, 1.9).add(cone(1.15, 1.7, 4), '#c9502f', 0, 6.8, 1.9, {ry: PI / 4}).add(cubo(.12, 1, .12), '#ffd15a', 0, 8, 1.9).add(cubo(.56, .12, .12), '#ffd15a', 0, 8.12, 1.9).add(caixa(1, 1.9, .12, .05), '#8a4b2d', 0, .95, 2.62).add(cil(.35, .35, .1, 20), '#ff9b7a', 0, 3.4, 2.62, {rx: PI / 2}); for (const l of [-1, 1]) M.add(caixa(.6, 1.3, .1, .05), '#ff9b7a', l * 1.6, 1.7, 1.82); }); I.bate(-7.5, -8.2, 3.6);
    // púlpito
    M.add(cil(2.2, 2.4, .35, 28), '#d99a5a', -2.4, .17, -3.8).add(caixa(1.25, 1.1, .5, .06), '#8a4b2d', -2.2, .88, -3.05, {ry: .1}).add(caixa(1.4, .1, .65, .04), '#a8623a', -2.2, 1.46, -3.05, {rx: .22, ry: .1}).add(cubo(.07, .5, .04), '#ffd15a', -2.17, .95, -2.78, {ry: .1}).add(cubo(.3, .07, .04), '#ffd15a', -2.17, 1.05, -2.78, {ry: .1}).add(caixa(.6, .06, .4, .02), '#fff', -2.2, 1.55, -3.05, {rx: .22}); I.bate(-2.4, -3.7, 2.3);
    for (const l of [0, 1]) for (const k of [-1, 1]) E.banco(M, -2.4 + k * 1.9, 0, .6 + l * 1.7, PI, '#c98a58'); for (const l of [0, 1]) for (const k of [-1, 1]) I.bate(-2.4 + k * 1.9, .6 + l * 1.7, .9);
    // aprisco: cerca redonda com entrada virada para o meio
    const ax = 7.6, az = -4.2, R = 3.6, ab = Math.atan2(4.2, -7.6 + 3); I.aprisco = {x: ax, z: az, R, px: ax + Math.cos(ab) * (R + 1), pz: az + Math.sin(ab) * (R + 1)}; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = Math.abs(difAng(a, ab)); if (d < .52) continue; const x = ax + Math.cos(a) * R, z = az + Math.sin(a) * R; M.add(caps(.09, .85), '#a8623a', x, .5, z); for (const y of [.42, .8]) M.add(cubo(.92, .1, .07), '#c98a58', x, y, z, {ry: PI / 2 - a}); I.bate(x, z, .42); }
    for (let i = 0; i < 26; i++) M.add(caixa(.5, .08, .1, .02), i % 2 ? '#ffd98a' : '#f0bf5e', ax + (r() - .5) * 4, .04, az + (r() - .5) * 4, {ry: r() * 6});
    const p = placa('Aprisco', 1.9, {fundo: '#c98a58', cor: '#fff7ee', fonte: 'Shrikhand', peso: 400, px: 96}); I.por(p, ax + Math.cos(ab + .62) * (R + .1), 1.75, az + Math.sin(ab + .62) * (R + .1), -.25); M.add(cil(.05, .05, 1.6, 6), '#8a4b2d', ax + Math.cos(ab + .62) * (R + .1), .8, az + Math.sin(ab + .62) * (R + .1) - .03);
    I.espalha(8, r, 9, 14.5, (x, y, z) => { E.arvore(M, x, y, z, .9 + r() * .4); I.bate(x, z, .5); }); grama(I, M, r, 150, '#6aa544'); I.espalha(40, r, 4, 15, (x, y, z, i) => E.flor(M, x, y, z, ['#fff','#ffd15a','#ff9b57'][i % 3])); I.g.add(M.malha());
  },
  // 3. o quartinho
  (I, r) => {
    const M = new Monte(); M.em(-4.6, 0, -2.2, .42, 1, M => {
      M.add(caixa(6, .24, 5.2, .1), '#a8623a', 0, .06, 0); for (let i = 0; i < 9; i++) M.add(cubo(5.9, .01, .03), '#7d452a', 0, .19, -2.4 + i * .6);
      M.add(caixa(6, 3.4, .22, .08), '#8a6cc0', 0, 1.8, -2.55).add(caixa(.22, 3.4, 5.2, .08), '#9a7ccc', -2.95, 1.8, 0).add(caixa(6.3, .18, .4, .06), '#5a3f92', 0, 3.55, -2.55).add(caixa(.4, .18, 5.4, .06), '#5a3f92', -2.95, 3.55, 0);
      M.add(caixa(1.7, 1.5, .1, .05), '#fff1e0', .9, 2.1, -2.42).add(caixa(1.5, 1.3, .08, .03), '#1f1140', .9, 2.1, -2.38).add(cil(.32, .32, .04, 20), '#ffe7ad', 1.15, 2.3, -2.33, {rx: PI / 2}).add(cubo(.06, 1.3, .06), '#fff1e0', .9, 2.1, -2.33).add(cubo(1.5, .06, .06), '#fff1e0', .9, 2.1, -2.33);
      M.add(caixa(1.7, .4, 3.2, .1), '#8a4b2d', -1.9, .42, -.7).add(caixa(1.6, .34, 3.05, .14), '#fff1e0', -1.9, .74, -.7).add(caixa(1.66, .36, 2, .14), '#e8734f', -1.9, .79, -.2).add(caixa(1.2, .24, .55, .1), '#ffffff', -1.9, 1, -1.9).add(caixa(1.8, 1.2, .16, .08), '#8a4b2d', -1.9, .8, -2.3);
      M.add(caixa(.8, .8, .7, .06), '#a8623a', -.4, .55, -2).add(cil(.06, .1, .3, 8), '#ffd15a', -.4, 1.1, -2).add(cil(.12, .26, .3, 12), '#fff1c9', -.4, 1.38, -2).add(cil(1.15, 1.15, .04, 28), '#d95c7a', .8, .2, .3).add(cil(.8, .8, .05, 28), '#ff9fae', .8, .205, .3).add(caixa(.36, .07, .5, .02), '#4d0d2f', .1, 1, -2.05).add(caixa(.5, .1, .36, .03), '#5a2a1a', -1.05, .98, -1.1); });
    I.lampada(-5.75, 1.5, -3.9, '#ffe39a', .1); I.tapete = {x: -3.75, z: -2.25}; I.plats.push({x: -4.6, z: -2.2, y: .2, r: 2.75}); I.bate(-6.6, -1.4, 1.35); I.bate(-6.2, -3.6, 1.3); I.bate(-5, -4.7, .9); I.bate(-3.3, -5.2, .9); I.bate(-2.3, -5.4, .7);
    // moldura grande da foto
    const c = I.quadro = new T.Group(); c.position.set(5.6, 0, -5.6); c.rotation.y = -.5; I.g.add(c); const Q = new Monte().add(caixa(4.9, 4.9, .3, .14), '#ffd15a', 0, 3, 0).add(caixa(4.4, 4.4, .1, .05), '#4a2d78', 0, 3, .14); for (const l of [-1, 1]) Q.add(caps(.1, 3.2), '#8a4b2d', l * 1.7, 1, -.45, {rx: .22}); Q.add(coracao(.2), '#ff4f6d', 0, 5.75, 0, {s: .75}); c.add(Q.malha());
    texFoto('balanco').then(t => { if (!t) return; const f = new T.Mesh(new T.PlaneGeometry(4.3, 4.3), new T.MeshBasicMaterial({map: t, fog: false})); f.position.set(0, 3, .21); c.add(f); });
    I.tampas = []; for (let i = 0; i < 36; i++) { const m = new T.Mesh(caixa(.7, .7, .1, .06), new T.MeshLambertMaterial({color: (i + Math.floor(i / 6)) % 2 ? '#c65a78' : '#d97891'})); m.position.set((i % 6 - 2.5) * .72, 3 + (Math.floor(i / 6) - 2.5) * .72, .28); m.castShadow = true; c.add(m); I.tampas.push(m); } I.bate(5.6, -5.6, 1.6); I.bate(4.2, -6.4, 1); I.bate(7, -4.9, 1);
    I.espalha(9, r, 9, 12.6, (x, y, z) => { E.arvore(M, x, y, z, .8 + r() * .5, '#3a2a70', '#8a6cc8'); I.bate(x, z, .5); }); grama(I, M, r, 80, '#5d4a94'); I.espalha(24, r, 4, 12, (x, y, z, i) => E.flor(M, x, y, z, i % 2 ? '#ffb3d0' : '#d9c6ff')); I.g.add(M.malha()); I.vaga(34);
  },
  // 4. o celular gigante
  (I, r) => {
    const M = new Monte(), X = I.cx = -5; M.em(X, 0, 0, 0, 1, M => { M.add(caixa(6.4, 11, .7, .7), '#4d0d2f', 0, 5.7, -10).add(caixa(5.9, 10.4, .1, .5), '#fff7ee', 0, 5.7, -9.68).add(caixa(1.5, .28, .08, .13), '#4d0d2f', 0, 10.4, -9.6).add(esfera(.34, 16, 12), '#ff6b57', -2.25, 9.6, -9.6, {s: [1, 1, .2]}).add(caixa(2.2, .22, .05, .1), '#e5cfc0', -.55, 9.7, -9.6).add(caixa(1.4, .16, .05, .07), '#eadcd2', -.95, 9.38, -9.6).add(caixa(3.4, .2, .05, .09), '#e5cfc0', -.8, 2.2, -9.6).add(caixa(2.2, .2, .05, .09), '#eadcd2', -1.4, 1.75, -9.6); }); for (const l of [-2.2, 0, 2.2]) I.bate(X + l, -10, 1.2);
    texFoto('lago').then(t => { if (!t) return; const f = new T.Mesh(new T.PlaneGeometry(5.3, 5.24), new T.MeshBasicMaterial({map: t, fog: false})); I.por(f, X, 6.3, -9.58); });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3, x = Math.cos(a) * 12.4, z = Math.sin(a) * 12.4; if (z < -7 || z > 9) continue; M.add(caps(.09, 1.4), '#fff7ee', x, .9, z).add(coracao(.3), i % 2 ? '#ff4f6d' : '#ff8fa3', x, 2.3, z, {s: 1.05, ry: PI / 2 - a}); I.bate(x, z, .3); }
    I.espalha(8, r, 9, 14, (x, y, z) => { E.arvore(M, x, y, z, .8 + r() * .5, '#ff7d95', '#ffd0d6'); I.bate(x, z, .5); }); grama(I, M, r, 70, '#ff8fa3'); I.espalha(30, r, 4, 14, (x, y, z, i) => E.flor(M, x, y, z, i % 2 ? '#fff' : '#ffd15a')); I.g.add(M.malha());
  },
  // 5. a mesa do bilhete
  (I, r) => {
    const M = new Monte(); // luminária e lápis gigantes
    M.add(cil(1.4, 1.6, .3, 24), '#2c0719', 8, .15, -7).add(caps(.14, 5), '#2c0719', 8, 2.8, -7, {rz: -.22}).add(caps(.14, 3.4), '#2c0719', 7.4, 6.5, -6.6, {rz: 1.05}).add(cil(.5, 1.5, 1.5, 20), '#ffd15a', 5.3, 7, -6.2, {rz: -.55}); I.bate(8, -7, 1.6); I.lampada(5, 6.55, -6.2, '#ffe39a', .5);
    const cz = new T.Mesh(new T.ConeGeometry(4.6, 7, 28, 1, true), new T.MeshBasicMaterial({color: '#ffd98a', transparent: true, opacity: .09, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending})); I.por(cz, 3.6, 3.3, -5.6); cz.rotation.z = -.3;
    const lapis = (x, y, z, rz, ry, c) => M.em(x, y, z, ry, 1, M => { M.add(cil(.3, .3, 4.6, 6), c, 0, 0, 0, {rz}).add(cil(.3, .06, .8, 6), '#f3d3a6', -Math.sin(rz) * -2.7, Math.cos(rz) * -2.7, 0, {rz}).add(cil(.31, .31, .5, 12), '#ff8fa3', -Math.sin(rz) * 2.5, Math.cos(rz) * 2.5, 0, {rz}); }); lapis(-8, .35, -6, PI / 2, .6, '#ffd15a'); I.bate(-8, -6, 1); I.bate(-9.6, -4.9, .9); I.bate(-6.4, -7.1, .9); lapis(-9.5, .32, 4.5, PI / 2, -.9, '#ff6b57'); I.bate(-9.5, 4.5, 1.2);
    I.espalha(16, r, 5, 12.6, (x, y, z) => { M.add(G('amas', () => { const g = new T.IcosahedronGeometry(.42, 1), p = g.attributes.position, s = semente(9), h = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(), f = h[k] || (h[k] = .75 + s() * .4); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals(); return g; }), '#ffe9dc', x, .3, z, {s: .7 + r() * .7, ry: r() * 6}); I.bate(x, z, .4); });
    grama(I, M, r, 50, '#93385a'); I.espalha(7, r, 10, 13, (x, y, z) => E.pinheiro(M, x, y, z, 1 + r() * .4, '#4a1530', '#8a2a4c')); I.g.add(M.malha());
  },
  // 6. as portas de março
  (I, r) => {
    const M = new Monte(); I.portas = [-1, 0, 1].map(l => { const a = l * .52, x = Math.sin(a) * 8.6, z = -Math.cos(a) * 8.6 + 1, ry = -a, c = ['#d92f4b','#2a8c94','#8a4a9a'][l + 1]; M.em(x, 0, z, ry, 1, M => { M.add(caixa(.4, 3.5, .5, .08), '#fff7ee', -1.25, 1.75, 0).add(caixa(.4, 3.5, .5, .08), '#fff7ee', 1.25, 1.75, 0).add(caixa(3.1, .45, .6, .1), '#fff7ee', 0, 3.55, 0).add(caixa(2.6, .12, 1.3, .05), '#ffd15a', 0, .05, .3); });
      const f = new T.Group(); f.position.set(x - Math.cos(ry) * 1.05, 0, z + Math.sin(ry) * 1.05); f.rotation.y = ry; f.add(new Monte().add(caixa(2.1, 3.25, .16, .06), c, 1.05, 1.66, 0).add(caixa(1.6, 1.15, .06, .05), c, 1.05, 2.4, .08, {c2: '#ffffff'}).add(caixa(1.6, 1.15, .06, .05), c, 1.05, .95, .08, {c2: '#ffffff'}).add(esfera(.1, 10, 8), '#ffd15a', 1.85, 1.65, .14).malha()); I.g.add(f); I.bate(x - Math.cos(ry) * 1.3, z + Math.sin(ry) * 1.3, .35); I.bate(x + Math.cos(ry) * 1.3, z - Math.sin(ry) * 1.3, .35);
      return {x, z, ry, f, c}; });
    // calendário de março
    M.em(-9.6, 0, 2.6, 1.1, 1, M => { M.add(caixa(4, 4.2, .3, .15), '#fff7ee', 0, 2.5, 0).add(caixa(4, 1.1, .36, .15), '#d92f4b', 0, 4.1, 0); for (let i = 0; i < 20; i++) M.add(caixa(.56, .5, .05, .05), i === 9 ? '#ffd15a' : '#f1d3c4', (i % 5 - 2) * .72, 3 - Math.floor(i / 5) * .64, .16); M.add(coracao(.05), '#d92f4b', 1.44, 2.36, .2, {s: .42}); for (const l of [-1, 1]) M.add(caps(.12, .5), '#4d0d2f', l * 1.2, 4.7, 0).add(caps(.1, .7), '#8a4b2d', l * 1.3, .35, 0); }); const p = placa('Março', 2.6, {fundo: 0, cor: '#fff', fonte: 'Shrikhand', peso: 400, px: 120}); I.por(p, -9.6 + Math.sin(1.1) * .22, 4.12, 2.6 + Math.cos(1.1) * .22, 1.1); I.bate(-9.6, 2.6, 1.7);
    I.espalha(9, r, 9.5, 13, (x, y, z) => { E.arvore(M, x, y, z, .9 + r() * .4, '#e8734f', '#ffd08a'); I.bate(x, z, .5); }); grama(I, M, r, 80, '#d9704a'); I.espalha(26, r, 4, 13, (x, y, z, i) => E.flor(M, x, y, z, i % 2 ? '#fff' : '#ffd15a')); I.g.add(M.malha());
  },
  // 7. Praia do Segredo
  (I, r) => {
    const M = new Monte(); [[-12, 3, 1.15, .4], [-12.6, -4, 1.3, .3], [12.4, 1, 1.2, -.35], [11.6, -6.5, 1.05, -.4], [-8, -11.5, 1.1, .3]].forEach(([x, z, s, g]) => { E.coqueiro(M, x, 0, z, s, g); I.bate(x, z, .4); });
    M.add(caixa(4.4, .06, 3.2, .025), '#d92f4b', 0, .04, -6.2, {rx: 0}); for (let i = 0; i < 16; i++) if (i % 2) M.add(cubo(.55, .02, .8), '#fff1e6', -1.65 + (i % 4) * 1.1 + (Math.floor(i / 4) % 2 ? 0 : -.55), .08, -7.4 + Math.floor(i / 4) * .8);
    M.add(caixa(1, .6, .7, .1), '#c98a58', 1.4, .35, -7).add(caixa(1.06, .1, .76, .04), '#a8623a', 1.4, .68, -7).add(rosca(.4, .035, PI, 14), '#a8623a', 1.4, .7, -7); M.em(1.1, .08, -5.5, .4, .7, E.batata); I.bate(1.4, -7, .6);
    // guarda-sol
    M.add(cil(.05, .05, 3, 8), '#fff7ee', -8.5, 1.5, -1.5, {rz: .12}); for (let i = 0; i < 8; i++) M.add(new T.SphereGeometry(1.7, 5, 6, i * PI / 4, PI / 4, 0, PI * .42), i % 2 ? '#fff7ee' : '#ff6b57', -8.7, 1.9, -1.5, {rz: .12}); I.bate(-8.5, -1.5, .3);
    I.espalha(22, r, 6, 15, (x, y, z, i) => i % 3 ? E.pedra(M, x, y, z, .4 + r() * .6, '#c9977a') : M.add(esfera(.16, 10, 6), ['#fff','#ffb199','#ffd0d6'][i % 9 / 3 | 0], x, .06, z, {s: [1, .5, .8]})); I.espalha(26, r, 11, 15.5, (x, y, z) => E.tufo(M, x, y, z, '#a5a04a', 1.2)); I.g.add(M.malha());
  },
  // 8. a ilha sem cor (cada parte tem o próprio material)
  (I, r) => {
    const p = I.partes = {}, novo = (k, f) => { const M = new Monte(); f(M); const m = mat(); m.userData.cinza.value = 1; I.g.add(M.malha(m)); p[k] = m; };
    I.solo.material.userData.cinza.value = 1; p.campo = I.solo.material;
    novo('casa', M => { E.casa(M, -8, 0, -6.5, .65, 1.45, '#ff9f8a', '#c22f4a'); M.add(caixa(3, .12, 1.6, .05), '#ffd15a', -6.4, .05, -4.4, {ry: .65}); }); I.bate(-8, -6.5, 2.8);
    novo('arvores', M => { I.espalha(9, r, 10, 14.5, (x, y, z) => { E.arvore(M, x, y, z, 1 + r() * .5, '#3f9d4a', '#b6e05c'); I.bate(x, z, .55); }); grama(I, M, r, 110, '#4f9d3a'); });
    novo('flores', M => I.espalha(110, r, 3.4, 14.5, (x, y, z, i) => E.flor(M, x, y, z, ['#ff3d7f','#ffd15a','#ff8a3d','#b06adf','#fff'][i % 5], 1.25)));
    novo('arcoiris', M => ['#ff4f5e','#ff9b3d','#ffd93d','#4fc66a','#3d9bff','#8a5adf'].forEach((c, i) => M.add(new T.TorusGeometry(10 - i * .55, .28, 8, 50, PI), c, 2.5, -.8, -12.5)));
    novo('moinho', M => { M.em(8.6, 0, -6, -.6, 1, M => { M.add(cil(1, 1.6, 4.4, 14), '#fff1e0', 0, 2.2, 0).add(cone(1.3, 1.3, 14), '#2a8c94', 0, 5, 0).add(caixa(.8, 1.4, .3, .05), '#8a4b2d', 0, .7, 1.4); for (let i = 0; i < 3; i++) M.add(cil(1.02 + i * .19, 1.06 + i * .19, .14, 14), '#ff6b57', 0, 3.8 - i * 1.3, 0); }); }); I.bate(8.6, -6, 1.8);
    { const h = new T.Group(); h.position.set(8.6 + Math.sin(-.6) * 1.35, 4.4, -6 + Math.cos(-.6) * 1.35); h.rotation.y = -.6; const M = new Monte(); for (let i = 0; i < 4; i++) M.add(caixa(.55, 2.3, .07, .05), i % 2 ? '#ffd15a' : '#ff8fa3', Math.sin(i * PI / 2) * 1.35, Math.cos(i * PI / 2) * 1.35, 0, {rz: -i * PI / 2}); M.add(esfera(.24, 12, 10), '#c22f4a', 0, 0, .05); const g = M.malha(p.moinho), v = new T.Group(); v.add(g); h.add(v); I.g.add(h); I.anima.push(t => v.rotation.z = -t * .9); }
  },
  // 9. Morro do Luau
  (I, r) => {
    const M = new Monte(); I.espalha(26, r, 7, 22, (x, y, z) => { (r() < .55 ? E.pinheiro : E.arvore)(M, x, y - .1, z, .8 + r() * .6, '#2f7d55', '#8fcf6a'); I.bate(x, z, .5); }); I.espalha(24, r, 6, 22, (x, y, z) => { const s = .6 + r() * .9; E.pedra(M, x, y, z, s, '#8d6a5a'); if (s > .8) I.bate(x, z, s * .5); });
    grama(I, M, r, 210, '#4f9a45', 2, 22); I.espalha(46, r, 3, 21, (x, y, z, i) => E.flor(M, x, y, z, ['#fff','#ffd15a','#ff8fa3'][i % 3]));
    // capim alto do mirante, como nas fotos
    for (let i = 0; i < 90; i++) { const a = PI + PI * (.12 + .76 * r()), d = 4.4 + r() * 1.3, x = Math.cos(a) * d, z = Math.sin(a) * d - 1; if (Math.abs(x - I.sai.x * 5) < 1.4) continue; E.tufo(M, x, I.alt(x, z) - .05, z, '#5f9a4a', 1.5 + r() * .9); }
    E.banco(M, 0, 8.5, -.6, PI, '#e8734f'); I.bate(0, -.6, .8); const p = placa('Morro do Luau', 2.7, {fundo: '#a8623a', cor: '#fff7ee', fonte: 'Shrikhand', peso: 400, px: 72}); I.por(p, 3, 10, .4, -.35); M.add(cil(.06, .06, 1.8, 6), '#7a4a2f', 3, 9.2, .36); I.bate(3, .4, .3); I.g.add(M.malha());
  },
  // 10. o jardim da Nessinha
  (I, r) => {
    const M = new Monte(); M.add(cil(2.5, 2.7, .1, 36), '#fff1e6', 0, .03, -2).add(cil(2, 2, .12, 36), '#ff6b8a', 0, .04, -2);
    I.sofa = {x: 0, z: -10.2}; M.em(0, 0, -10.2, 0, 1, M => { M.add(caixa(4.2, .7, 1.5, .2), '#a63a5e', 0, .42, 0).add(caixa(4.4, 1.5, .5, .22), '#8c2c4f', 0, 1.05, -.7); for (const l of [-1, 1]) M.add(caixa(.55, 1.1, 1.6, .22), '#8c2c4f', l * 2.1, .7, 0).add(caixa(1.75, .28, 1.35, .12), '#c25679', l * .92, .82, .08); M.add(caixa(.6, .6, .22, .1), '#ffd15a', -1.45, 1.2, -.35, {rz: .2, rx: -.2}); }); I.bate(-1.3, -10.2, 1.15); I.bate(0, -10.2, 1.15); I.bate(1.3, -10.2, 1.15);
    // fonte de chocolate e barras gigantes
    for (const [x, z, s, a] of [[-10.5, -5, 3.2, .7], [10.6, -5.6, 3.6, -.6], [11.5, 4, 2.6, -1.2]]) { M.em(x, -.2, z, a, s, E.chocolate); I.bate(x, z, s * .42); }
    I.espalha(10, r, 10, 13.6, (x, y, z) => { E.arvore(M, x, y, z, .9 + r() * .4, '#e0527a', '#ffc6d2'); I.bate(x, z, .5); }); grama(I, M, r, 80, '#e8809a'); I.espalha(50, r, 7, 14, (x, y, z, i) => E.flor(M, x, y, z, ['#fff','#ffd15a','#d92f4b'][i % 3], 1.2)); I.g.add(M.malha());
  },
  // 11. o chão de estrelas
  (I, r) => {
    const v = new T.Mesh(new T.CircleGeometry(15.4, 64).rotateX(-PI / 2), new T.MeshBasicMaterial({color: '#0f1540', transparent: true, opacity: .55})); I.por(v, 0, .02, 0); const p = []; for (let i = 0; i < 420; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 15; p.push(Math.cos(a) * d, .05, Math.sin(a) * d); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({color: '#cfd6ff', size: .2, map: BRILHO(), transparent: true, depthWrite: false, blending: T.AdditiveBlending})); I.g.add(m); I.anima.push(t => m.material.opacity = .7 + Math.sin(t * 1.7) * .3);
    const M = new Monte(); for (let i = 0; i < 9; i++) { const a = PI + PI * (i + .5) / 9; if (Math.abs(Math.cos(a) - I.sai.x) < .2) continue; const x = Math.cos(a) * 14, z = Math.sin(a) * 14, h = 1 + r() * 2.2; M.add(G('cris', () => new T.OctahedronGeometry(.5, 0)), '#6b78e0', x, h * .6, z, {s: [1, h * 1.4, 1], c2: '#ffd0f0', ry: r() * 3}); I.bate(x, z, .5); } I.g.add(M.malha(mat({emissive: '#3a3f90', emissiveIntensity: .5, borda: .5}))); I.vaga(46, '#cfd6ff');
  },
  // epílogo
  (I, r) => {
    const M = new Monte(); I.plats.push({x: 0, z: -8.4, y: .13, r: 5.2}); // deck e pergolado de flores no fim do caminho
    M.add(cil(5.2, 5.4, .22, 40), '#c98a58', 0, .02, -8.4); for (const [x, z] of [[-3.2, -5.6], [3.2, -5.6], [-3.2, -11.2], [3.2, -11.2]]) { M.add(cil(.13, .16, 4.2, 10), '#fff1e6', x, 2.1, z); I.bate(x, z, .25); for (let i = 0; i < 16; i++) M.add(esfera(.17, 8, 6), ['#ff5d8f','#ffd15a','#ff8fa3','#fff'][i % 4], x + Math.cos(i * 2) * .24, .4 + i * .25, z + Math.sin(i * 2) * .24); } for (const z of [-5.6, -11.2]) M.add(caixa(7.4, .22, .26, .06), '#fff1e6', 0, 4.25, z); for (let i = 0; i < 8; i++) M.add(caixa(.16, .16, 6.6, .05), '#ffe3d6', -3.2 + i * .915, 4.44, -8.4);
    for (let i = 0; i < 20; i++) { const x = -3.4 + i * .36, y = 4 - Math.sin(i / 19 * PI) * .75; I.lampada(x, y, -5.45, '#ffe39a', .07); }
    for (const [x, z] of [[-5, 6], [5, 6], [-6.5, -1], [6.5, -1]]) { E.poste(M, x, 0, z, '#4a1a45'); I.lampada(x, 2.82, z); I.bate(x, z, .25); }
    I.espalha(9, r, 11, 14.5, (x, y, z) => { E.arvore(M, x, y, z, 1 + r() * .4, '#a8406a', '#ffb07a'); I.bate(x, z, .5); }); grama(I, M, r, 80, '#9a5680'); I.espalha(26, r, 5, 14, (x, y, z, i) => i % 2 ? E.lirio(M, x, y, z, .9) : E.flor(M, x, y, z, '#ff8fa3', 1.2)); I.g.add(M.malha()); I.vaga(44);
  }
];

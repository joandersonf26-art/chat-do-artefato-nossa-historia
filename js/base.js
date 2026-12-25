/* Base 3D: cena, céu, água, construção de peças e letras de bloquinhos */
'use strict';
const T = THREE;
T.ColorManagement.legacyMode = false;
const $ = i => document.getElementById(i);
const TAU = Math.PI * 2, PI = Math.PI;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const suave = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
const mistura = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const semente = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const difAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- materiais ---------- */
// cor por vértice; "cinza" de 0 a 1 tira a cor (usado no capítulo 8)
function material(o = {}) {
  const m = new T.MeshLambertMaterial({vertexColors: true, ...o});
  m.userData.cinza = {value: 0}; m.userData.borda = {value: o.borda === undefined ? .16 : o.borda};
  delete m.borda;
  m.onBeforeCompile = s => {
    s.uniforms.cinza = m.userData.cinza; s.uniforms.borda = m.userData.borda;
    s.fragmentShader = 'uniform float cinza;uniform float borda;\n' + s.fragmentShader.replace('#include <output_fragment>', `
      float aro = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.);
      outgoingLight += diffuseColor.rgb * aro * borda * 3.;
      outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(.3, .59, .11))) * .9, cinza);
      #include <output_fragment>`);
  };
  m.customProgramCacheKey = () => 'aro';
  return m;
}
const mat = (o = {}) => { const {borda, ...r} = o; const m = material(r); if (borda !== undefined) m.userData.borda.value = borda; return m; };
const MAT = mat();
const luz = (cor, o = {}) => new T.MeshBasicMaterial({color: cor, ...o});

/* ---------- junta várias peças numa malha só ---------- */
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color(), _c2 = new T.Color(), _n = new T.Matrix3();
class Monte {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = null; }
  // tudo o que f adicionar fica posicionado em x,y,z, girado e na escala s
  em(x, y, z, ry, s, f) { const ant = this.b, m = new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s, s, s)).setPosition(x, y, z); this.b = ant ? ant.clone().multiply(m) : m; f(this); this.b = ant; return this; }
  // o: rx, ry, rz, s (número ou [x,y,z]), c2 (cor do topo, para degradê)
  add(geo, cor, x = 0, y = 0, z = 0, o = {}) {
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); _q.setFromEuler(_e);
    const s = o.s === undefined ? 1 : o.s; Array.isArray(s) ? _s.set(...s) : _s.set(s, s, s);
    _m.compose(_v.set(x, y, z), _q, _s); if (this.b) _m.premultiply(this.b); _n.getNormalMatrix(_m);
    const P = geo.attributes.position, N = geo.attributes.normal, I = geo.index, q = I ? I.count : P.count;
    _c.set(cor); let y0 = 0, y1 = 1; if (o.c2) { geo.computeBoundingBox(); y0 = geo.boundingBox.min.y; y1 = geo.boundingBox.max.y; _c2.set(o.c2); }
    for (let k = 0; k < q; k++) {
      const i = I ? I.getX(k) : k, t = o.c2 ? (P.getY(i) - y0) / (y1 - y0) : 0;
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.c.push(mix(_c.r, _c2.r, t), mix(_c.g, _c2.g, t), mix(_c.b, _c2.b, t));
    }
    return this;
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    return g;
  }
  malha(m = MAT, sombra = true) { const k = new T.Mesh(this.geo(), m); k.castShadow = sombra; k.receiveShadow = true; return k; }
}

/* ---------- formas ---------- */
const guarda = {}; const G = (k, f) => guarda[k] || (guarda[k] = f());
const cubo = (w = 1, h = 1, d = 1) => G(`c${w},${h},${d}`, () => new T.BoxGeometry(w, h, d));
const esfera = (r = 1, a = 16, b = 12) => G(`e${r},${a},${b}`, () => new T.SphereGeometry(r, a, b));
const cil = (a, b, h, n = 14) => G(`l${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 10) => cil(0, r, h, n);
const caps = (r, h, n = 12) => G(`p${r},${h},${n}`, () => new T.CapsuleGeometry(r, h, 5, n));
const rosca = (r, t, arco = TAU, n = 24) => G(`r${r},${t},${arco},${n}`, () => new T.TorusGeometry(r, t, 8, n, arco));
const caixa = (w, h, d, r = .08) => G(`b${w},${h},${d},${r}`, () => { // caixa de cantos redondos
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r, R = r * .999;
  s.absarc(x, y, R, 0, PI / 2); s.absarc(-x, y, R, PI / 2, PI); s.absarc(-x, -y, R, PI, PI * 1.5); s.absarc(x, -y, R, PI * 1.5, TAU);
  const b = Math.min(r * .5, d * .3), g = new T.ExtrudeGeometry(s, {depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 4});
  g.translate(0, 0, -(d - 2 * b) / 2); return g;
});
const FORMA_CORACAO = (() => { const s = new T.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.35, -.2, -.58, .02, -.55, .25); s.bezierCurveTo(-.52, .52, -.14, .58, 0, .27); s.bezierCurveTo(.14, .58, .52, .52, .55, .25); s.bezierCurveTo(.58, .02, .35, -.2, 0, -.5); return s; })();
const coracao = (d = .16) => G('h' + d, () => { const g = new T.ExtrudeGeometry(FORMA_CORACAO, {depth: d, bevelEnabled: true, bevelThickness: .09, bevelSize: .07, bevelSegments: 4, curveSegments: 10}); g.translate(0, 0, -d / 2); return g; });

/* ---------- letras de bloquinhos ---------- */
const PIX = {
  N: ['1...1','11..1','1.1.1','1..11','1...1','1...1'], O: ['.111.','1...1','1...1','1...1','1...1','.111.'], T: ['11111','..1..','..1..','..1..','..1..','..1..'], P: ['1111.','1...1','1111.','1....','1....','1....'],
  Ã: ['.1.1.','1.1..','.111.','1...1','11111','1...1','1...1','1...1'], S: ['.1111','1....','.111.','....1','....1','1111.'], I: ['111','.1.','.1.','.1.','.1.','111'], M: ['1...1','11.11','1.1.1','1...1','1...1','1...1'], '!': ['1','1','1','1','.','1'], '?': ['.111.','1...1','...1.','..1..','.....','..1..'],
  0: ['.111.','1...1','1...1','1...1','1...1','.111.'], 1: ['..1..','.11..','..1..','..1..','..1..','.111.'], 2: ['1111.','....1','..11.','.1...','1....','11111'], 3: ['1111.','....1','.111.','....1','....1','1111.'], 4: ['1..1.','1..1.','1..1.','11111','...1.','...1.'], 5: ['11111','1....','1111.','....1','....1','1111.'], 6: ['.111.','1....','1111.','1...1','1...1','.111.'], 7: ['11111','....1','...1.','..1..','..1..','..1..'], 8: ['.111.','1...1','.111.','1...1','1...1','.111.'], 9: ['.111.','1...1','1...1','.1111','....1','.111.']
};
function palavra3D(txt, cor, cor2, tam = .3, m = MAT) { // origem embaixo, no meio
  const M = new Monte(), larg = [...txt].map(c => PIX[c][0].length), tot = larg.reduce((a, b) => a + b + 1, -1); let x = -tot / 2 + .5;
  [...txt].forEach((c, k) => { const L = PIX[c]; L.forEach((l, j) => [...l].forEach((q, i) => { if (q === '1') M.add(caixa(1, 1, 1.5, .16), j < L.length / 2 ? cor : (cor2 || cor), (x + i) * tam, (L.length - j - .5) * tam, 0, {s: tam * .98}); })); x += larg[k] + 1; });
  return M.malha(m);
}

/* ---------- textos em tela ---------- */
function telinha(w, h, desenha) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); desenha(x, w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
}
function quebra(x, txt, larg) { const ls = []; let l = ''; for (const p of txt.split(' ')) { const n = l ? l + ' ' + p : p; if (x.measureText(n).width > larg && l) { ls.push(l); l = p; } else l = n; } ls.push(l); return ls; }
// plaquinha com texto. larg em metros
function placa(txt, larg = 2.4, o = {}) {
  const {fundo = '#fff7ee', cor = '#4d0d2f', fonte = 'Nunito', peso = 800, px = 64, bord = 0, luzPropria = true} = o, W = 512; let H = 0;
  const tx = (() => { const c = document.createElement('canvas').getContext('2d'); c.font = `${peso} ${px}px ${fonte},sans-serif`; const ls = quebra(c, txt, W - 70); H = Math.ceil(ls.length * px * 1.12 + px * .9);
    return telinha(W, H, x => { if (fundo) { x.fillStyle = fundo; x.beginPath(); x.roundRect ? x.roundRect(4, 4, W - 8, H - 8, 46) : x.rect(4, 4, W - 8, H - 8); x.fill(); if (bord) { x.lineWidth = 12; x.strokeStyle = bord; x.stroke(); } } x.fillStyle = cor; x.font = `${peso} ${px}px ${fonte},sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; ls.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * px * 1.12 + px * .05)); }); })();
  const m = new T.Mesh(new T.PlaneGeometry(larg, larg * H / W), new (luzPropria ? T.MeshBasicMaterial : T.MeshLambertMaterial)({map: tx, transparent: true, alphaTest: .05, side: T.DoubleSide, fog: false})); m.userData.alt = larg * H / W; return m;
}
const carregaTex = new T.TextureLoader(), FTX = {};
function texFoto(k) { return FTX[k] || (FTX[k] = new Promise(ok => carregaTex.load(`fotos/${k}.jpg`, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.generateMipmaps = true; ok(t); }, undefined, () => ok(null)))); }
// polaroid de verdade, com papel grosso. alt = altura da foto
function polaroid(k, alt = 1.6, o = {}) {
  const g = new T.Group(); g.userData.pronto = texFoto(k).then(t => {
    if (!t) return; const a = t.image.width / t.image.height, w = alt * a, b = alt * .05, p = alt * (o.leg === false ? .05 : .13);
    const papel = new T.Mesh(caixa(+(w + 2 * b).toFixed(2), +(alt + b + p).toFixed(2), +(alt * .035).toFixed(3), +(alt * .018).toFixed(3)), new T.MeshLambertMaterial({color: '#fff7ee', emissive: '#fff7ee', emissiveIntensity: .25})); papel.position.y = -(p - b) / 2; papel.castShadow = true;
    const f = new T.Mesh(new T.PlaneGeometry(w, alt), new T.MeshBasicMaterial({map: t, fog: false})); f.position.z = alt * .0185 + .003;
    g.add(papel, f); g.userData.w = w + 2 * b; g.userData.h = alt + b + p; g.userData.foto = f;
  });
  return g;
}

/* ---------- renderizador ---------- */
let R3, cena, cam, solLuz, ceuLuz, CEU, AGUA;
const U = {t: {value: 0}, topo: {value: new T.Color('#2b1a4f')}, meio: {value: new T.Color('#7a3a78')}, hor: {value: new T.Color('#ff9b7a')}, solDir: {value: new T.Vector3(0, .15, -1).normalize()}, solCor: {value: new T.Color('#ffd98a')}, solTam: {value: .06}, estrelas: {value: .3}, nuvem: {value: .5}, nuvCor: {value: new T.Color('#ffc7a0')}, agua: {value: new T.Color('#35305f')}, cinza: {value: 0}};
const CINZA_AGUA = {value: 0};
const RUIDO = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const CORCEU = `uniform vec3 topo,meio,hor,solDir,solCor;uniform float solTam;
vec3 corCeu(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,meio,smoothstep(0.,.28,h));c=mix(c,topo,smoothstep(.22,.8,h));float s=max(dot(d,solDir),0.);c+=solCor*(pow(s,8.)*.16+pow(s,60.)*.25);return c;}`;
function montaCena() {
  R3 = new T.WebGLRenderer({canvas: $('tela'), antialias: true, powerPreference: 'high-performance'});
  R3.outputEncoding = T.sRGBEncoding; R3.shadowMap.enabled = true; R3.shadowMap.type = T.PCFSoftShadowMap;
  cena = new T.Scene(); cena.fog = new T.Fog('#ff9b7a', 45, 150);
  cam = new T.PerspectiveCamera(55, 1, .1, 420); cena.add(cam);
  ceuLuz = new T.HemisphereLight('#fff', '#a88', .7); solLuz = new T.DirectionalLight('#fff', .9); solLuz.castShadow = true;
  solLuz.shadow.mapSize.set(1536, 1536); const s = solLuz.shadow.camera; s.left = s.bottom = -17; s.right = s.top = 17; s.near = 1; s.far = 70; solLuz.shadow.bias = -.0006; solLuz.shadow.normalBias = .035;
  cena.add(ceuLuz, solLuz, solLuz.target);
  CEU = new T.Mesh(new T.SphereGeometry(380, 40, 24), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float t,estrelas,nuvem,cinza;uniform vec3 nuvCor;${RUIDO}${CORCEU}
    void main(){vec3 v=normalize(d);vec3 c=corCeu(v);
      float s=dot(v,solDir),r=cos(solTam);c=mix(c,solCor*1.08+.06,smoothstep(r-.0009,r+.0009,s));
      if(v.y>.01){vec2 q=v.xz/(v.y+.18);
        if(nuvem>.01){vec2 w=vec2(q.x*.55+t*.006,q.y*1.5);float n=ns(w*1.4)*.55+ns(w*3.1+4.)*.28+ns(w*6.7)*.17;float m=smoothstep(.62-nuvem*.24,.86,n)*smoothstep(.01,.16,v.y);c=mix(c,nuvCor,m*.8);}
        if(estrelas>.01){vec2 g=vec2(atan(v.x,v.z)*28.,v.y*34.);vec2 i=floor(g);float h=hs(i);vec2 o=fract(g)-.5-vec2(hs(i+7.)-.5,hs(i+3.)-.5)*.6;float b=smoothstep(.13*fract(h*17.)+.03,0.,length(o))*step(.72,h)*(.6+.4*sin(t*2.+h*60.));c+=b*estrelas*vec3(1.,.93,.8);}}
      c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),cinza);gl_FragColor=vec4(c,1.);
      #include <encodings_fragment>
    }`})); CEU.renderOrder = -10; CEU.frustumCulled = false; cena.add(CEU);
  AGUA = new T.Mesh(new T.PlaneGeometry(700, 700).rotateX(-PI / 2), new T.ShaderMaterial({uniforms: {...U, cinza: CINZA_AGUA},
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float t,cinza;uniform vec3 agua;${RUIDO}${CORCEU}
    void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;float k=1./(1.+D*.035);
      vec2 p=w.xz;float a=ns(p*.55+vec2(t*.35,t*.2)),b=ns(p*1.3-vec2(t*.3,-t*.42)),e=ns(p*.16+t*.05);
      vec3 n=normalize(vec3((a-.5)*.42*k+(b-.5)*.3*k,1.,(b-.5)*.5*k+(a-.5)*.3*k+(e-.5)*.08));
      vec3 r=reflect(v,n);r.y=abs(r.y);float f=.24+.76*pow(1.-max(dot(-v,n),0.),3.);
      vec3 c=mix(agua,corCeu(r),f);float s=max(dot(r,solDir),0.);c+=solCor*(pow(s,220.)*1.1+pow(s,24.)*.16);
      c+=smoothstep(.71,.8,a*.6+b*.5)*.10*k;c=mix(c,hor,smoothstep(70.,190.,D));
      c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),cinza);gl_FragColor=vec4(c,1.);
      #include <encodings_fragment>
    }`})); AGUA.position.y = -.62; cena.add(AGUA);
}

/* ---------- partículas ---------- */
let CONF, CHUVA; const conf = [];
function montaParticulas() {
  const N = 170; CONF = new T.InstancedMesh(coracao(.1), new T.MeshBasicMaterial({fog: false}), N); CONF.frustumCulled = false; CONF.count = N;
  const cs = ['#ff4f6d', '#ffd15a', '#ff8fa3', '#fff1e6', '#ff6b57']; for (let i = 0; i < N; i++) { conf.push({v: 0, p: new T.Vector3(), d: new T.Vector3(), r: Math.random() * 6, s: 0}); CONF.setColorAt(i, _c.set(cs[i % 5])); CONF.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
  cena.add(CONF);
  const g = new T.BufferGeometry(), p = []; for (let i = 0; i < 420; i++) { const x = (Math.random() - .5) * 34, y = Math.random() * 16, z = (Math.random() - .5) * 34; p.push(x, y, z, x + .05, y - .55, z); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); CHUVA = new T.LineSegments(g, new T.LineBasicMaterial({color: '#e6f6ff', transparent: true, opacity: 0})); CHUVA.frustumCulled = false; CHUVA.visible = false; cena.add(CHUVA);
}
let nconf = 0;
function solta(x, y, z, q = 20, f = 4, tam = .22) { for (let i = 0; i < q; i++) { const c = conf[nconf++ % conf.length], a = Math.random() * TAU; c.v = 1.6 + Math.random() * 1.2; c.p.set(x, y, z); c.d.set(Math.cos(a) * Math.random() * f, f * (.7 + Math.random() * .9), Math.sin(a) * Math.random() * f); c.s = tam * (.6 + Math.random() * .8); } }
function andaParticulas(dt, chuva) {
  let mexeu = false;
  conf.forEach((c, i) => { if (c.v <= 0) return; mexeu = true; c.v -= dt; c.d.y -= 6 * dt; c.d.multiplyScalar(1 - .9 * dt); c.p.addScaledVector(c.d, dt); const s = c.v > 0 ? c.s * Math.min(1, c.v * 2) : 0; _e.set(0, c.r + c.v * 3, 0); CONF.setMatrixAt(i, _m.compose(c.p, _q.setFromEuler(_e), _s.set(s, s, s))); });
  if (mexeu) CONF.instanceMatrix.needsUpdate = true;
  const o = CHUVA.material; o.opacity += (chuva * .55 - o.opacity) * Math.min(1, dt * 2); CHUVA.visible = o.opacity > .02;
  if (CHUVA.visible) { const a = CHUVA.geometry.attributes.position, b = a.array; for (let i = 0; i < b.length; i += 6) { const d = 17 * dt; b[i + 1] -= d; b[i + 4] -= d; if (b[i + 1] < 0) { b[i + 1] += 16; b[i + 4] = b[i + 1] - .55; } } a.needsUpdate = true; }
}

/* Sons e músicas: tudo gerado na hora, sem arquivos. Uma música para cada capítulo. */
'use strict';
const S = (() => {
  let ac = null, out, ru, on = true, t0 = 0, k = 0, tr = 0;
  try { on = localStorage.getItem('nossahistoriasom') !== '0'; } catch {}
  const liga = () => {
    if (!on) return;
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ac = new A(); out = ac.createGain(); out.gain.value = .9; out.connect(ac.destination);
      ru = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ru.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  };
  const env = (t, d, v) => { const e = ac.createGain(); e.gain.value = 0; e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + Math.min(.02, d / 4)); e.gain.exponentialRampToValueAtTime(.0001, t + d); e.connect(out); return e; };
  const n = (f, d = .2, o = {}) => { // nota
    if (!on || !ac) return; const t = o.em || ac.currentTime + (o.t || 0), s = ac.createOscillator(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 9; lg.gain.value = o.vib; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + d); }
    s.connect(env(t, d, o.v || .2)); s.start(t); s.stop(t + d + .05);
  };
  const r = (d, f, o = {}) => { // ruído
    if (!on || !ac) return; const t = ac.currentTime + (o.t || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = ru; b.type = 'bandpass'; b.Q.value = o.q || 1; b.frequency.setValueAtTime(f, t); if (o.f2) b.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    s.connect(b); b.connect(env(t, d, o.v || .3)); s.start(t, Math.random() * .4); s.stop(t + d + .05);
  };
  const ESC = [262,294,330,392,440,523,587,659,784,880,1047];
  /* ---------- uma música para cada capítulo ----------
     t: duração do passo | ac: um acorde por compasso | i, m, b: instrumentos do acorde, da melodia e do baixo
     arp: nota do acorde em cada passo (x = acorde inteiro) | bx: passos do baixo | bu: passos do bumbo | ch: chocalho
     mel: melodia, um compasso por linha (números MIDI, ponto = pausa) */
  const INST = {
    harpa: {p:[['triangle',1,.8],['sine',2,.3],['sine',3,.08]], d:1.1, a:.004}, teclado: {p:[['sine',1,1],['sine',2,.25],['sine',7,.04]], d:1.6, a:.006}, coro: {p:[['triangle',1,.6],['sine',1.004,.6],['sine',2,.15]], d:2.6, a:.2, vib:3},
    cordas: {p:[['sawtooth',1,.16],['triangle',1.003,.8]], d:1.5, a:.11, vib:4}, assobio: {p:[['sine',1,1.1]], d:.7, a:.05, vib:7}, sino: {p:[['sine',1,1],['sine',2.76,.16],['sine',5.4,.04]], d:1, a:.003},
    uque: {p:[['triangle',1,1],['square',2,.05]], d:.32, a:.003}, baixo: {p:[['sine',1,1.1],['triangle',2,.3]], d:.42, a:.01}, sanfona: {p:[['sawtooth',1,.3],['triangle',1,1]], d:.36, a:.025, vib:5}
  };
  const acorde = n => { const [, l, s, m] = /^([A-G])([#b]?)(m?)$/.exec(n), r = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[l] + (s === '#' ? 1 : s === 'b' ? -1 : 0); return [40 + (r + 8) % 12, ...[0, m ? 3 : 4, 7].map(x => 55 + (r + x + 5) % 12).sort((a, b) => a - b)]; };
  const MUS = [
    // 1. chegada: valsa de harpa e cordas, sozinha na noite
    {t:.34, i:'harpa', m:'cordas', b:'teclado', ac:'Em C G D Em C Am B', arp:'123.32', bx:[0], mel:['71 . . . 67 .','72 . . . 71 .','71 . . 67 . .','69 . . . . .','71 . . . 76 .','76 . . 74 72 .','72 . . 71 69 .','71 . . . . .']},
    // 2. culto: teclado de louvor e coro
    {t:.3, i:'teclado', m:'coro', b:'baixo', ac:'F Am Bb C Dm Bb C F', arp:'x..x..2.', bx:[0,4], mel:['69 . . 72 . . 77 .','76 . . 72 . . 69 .','74 . . 77 . . 74 .','72 . . . . . 70 .','69 . . 74 . . 77 .','77 . . 74 . . 70 .','72 . . 76 . . 79 .','77 . . . . . . .']},
    // 3. oração: harpa e coro bem calmos
    {t:.42, i:'harpa', m:'coro', b:'teclado', ac:'Bm G D A Bm G Em A', arp:'1.3.2.3.', bx:[0], mel:['74 . . . 78 . . .','79 . . . 74 . . .','78 . . . 76 . 74 .','73 . . . . . . .','74 . . . 71 . . .','74 . . . 79 . . .','76 . . . 79 . 78 .','76 . . . . . . .']},
    // 4. curtida: passinho nervoso assobiado
    {t:.17, i:'teclado', m:'assobio', b:'baixo', ac:'C Am Dm G C Am F G', arp:'x..x..x.', bx:[0,3,6], bu:[0,4], ch:1, mel:['79 . 76 . 79 . . .','81 . 79 . 76 . . .','77 . 74 . 77 . . .','79 . 77 . 74 . . .','76 . 79 . 84 . . .','84 . 81 . 76 . . .','81 . 77 . 81 . 84 .','83 . . . . . . .']},
    // 5. o não: cordas em tom menor
    {t:.3, i:'teclado', m:'cordas', b:'baixo', ac:'Cm Ab Fm G Cm Eb Ab G', arp:'1.2.3...', bx:[0], mel:['75 . . . 74 . 72 .','72 . . . 68 . . .','68 . . . 72 . 77 .','74 . . . . . . .','79 . . . 75 . . .','79 . . . 82 . 79 .','80 . . . 75 . 72 .','71 . . . . . . .']},
    // 6. talvez: sininhos em três tempos, com esperança
    {t:.22, i:'harpa', m:'sino', b:'baixo', ac:'A E F#m D A E D E', arp:'121323', bx:[0,3], mel:['76 . . 81 . .','80 . . 76 . .','78 . . 81 . .','78 . . 74 . .','73 . . 76 . .','76 . . 71 . .','74 . . 78 . .','80 . . 83 . .']},
    // 7. praia: uquelele e assobio
    {t:.21, i:'uque', m:'assobio', b:'baixo', ac:'F C Dm Bb F C Bb C', arp:'x.xx.xx.', bx:[0,4], ch:1, mel:['77 . . 81 . . 84 .','79 . . 76 . . 72 .','77 . . 74 . . 69 .','70 . . 74 . . . .','72 . . 77 . . 81 .','79 . . 76 . . 79 .','82 . . 81 . . 77 .','79 . . . . . . .']},
    // 8. cores: sininhos animados
    {t:.16, i:'uque', m:'sino', b:'baixo', ac:'G D Em C G D C D', arp:'.x.x.x.x', bx:[0,4], bu:[0,4], ch:1, mel:['79 . 83 . 86 . 83 .','81 . 78 . 74 . . .','76 . 79 . 83 . 79 .','84 . 79 . 76 . . .','74 . 79 . 83 . 79 .','78 . 81 . 86 . . .','84 . 83 . 79 . 76 .','78 . 81 . . . . .']},
    // 9. morro: baião de sanfona para correr da Judite
    {t:.15, i:'uque', m:'sanfona', b:'baixo', ac:'A G D A A G D A', arp:'x..x..x.', bx:[0,3,6], bu:[0,3], ch:1, mel:['81 81 . 79 76 . 73 .','74 . 79 . 83 . 79 .','78 78 . 76 74 . 69 .','73 . 76 . . . . .','76 . 81 . 85 . 81 .','83 83 . 81 79 . 74 .','78 . 81 . 78 . 74 .','76 . 73 . 69 . . .']},
    // 10. minha Nessinha: balanço dengoso
    {t:.2, i:'teclado', m:'sino', b:'baixo', ac:'Bb Gm Eb F Bb Gm Cm F', arp:'x.x3.x', bx:[0,3], mel:['82 . 81 82 . 77','79 . 77 79 . 74','75 . 74 75 . 79','77 . . . . .','74 . 77 82 . 86','86 . 84 82 . 79','79 . 75 72 . 75','77 . . 81 . .']},
    // 11. 2027: coro debaixo das estrelas
    {t:.36, i:'sino', m:'coro', b:'coro', ac:'E B C#m A E B A B', arp:'1..2..3.', o:12, bx:[0], mel:['76 . . . 80 . . .','78 . . . . . 75 .','76 . . . 73 . . .','73 . . . . . 76 .','83 . . . 80 . . .','78 . . . 83 . . .','81 . . . 80 . 76 .','78 . . . . . . .']},
    // epílogo: teclado e cordas em três tempos
    {t:.32, i:'teclado', m:'cordas', b:'baixo', ac:'Ab Eb Fm Db Ab Eb Db Eb', arp:'123232', bx:[0], mel:['72 . . 75 . .','79 . . 75 . .','77 . . 72 . .','73 . . 77 . .','80 . . 75 . .','79 . . 82 . .','80 . . 77 . .','75 . . . . .']},
    // final: festa
    {t:.14, i:'uque', m:'assobio', b:'baixo', ac:'D Bm G A D Bm Em A', arp:'x.x.xx.x', bx:[0,4], bu:[0,4], ch:1, mel:['81 . 78 . 74 . 78 .','83 . 78 . . . 74 .','79 . 83 . 86 . 83 .','85 . 81 . . . . .','86 . 81 . 78 . 81 .','78 . 83 . . . 78 .','79 . 76 . 79 . 83 .','81 . . . . . . .']},
    // introdução: harpa quentinha
    {t:.26, i:'harpa', m:'teclado', b:'baixo', ac:'C Em F G C Am F G', arp:'1.23.1.2', bx:[0,4], mel:['76 . . 79 . . 76 .','71 . . 76 . . 79 .','77 . . 81 . . 77 .','74 . . . . . . .','79 . . 84 . . 79 .','81 . . 76 . . 72 .','77 . . 76 . . 72 .','74 . . 71 . . . .']}
  ].map(m => ({...m, ac: m.ac.split(' ').map(acorde), mel: m.mel.map(l => l.split(' ').map(Number))}));
  let tema = 0, tocando = -1, bus = null;
  const voz = (nome, midi, t, v) => {
    const I = INST[nome], f = 440 * 2 ** ((midi - 69) / 12), e = ac.createGain(); e.gain.value = 0; e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + I.a); e.gain.exponentialRampToValueAtTime(.0001, t + I.d); e.connect(bus);
    for (const [w, r, vol] of I.p) {
      const s = ac.createOscillator(), a = ac.createGain(); s.type = w; s.frequency.value = f * r; a.gain.value = vol;
      if (I.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5; lg.gain.value = I.vib; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + I.d); }
      s.connect(a); a.connect(e); s.start(t); s.stop(t + I.d + .02);
    }
  };
  const choca = (t, v) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(); e.gain.value = 0; s.buffer = ru; f.type = 'highpass'; f.frequency.value = 6000; e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + .05); s.connect(f); f.connect(e); e.connect(bus); s.start(t, Math.random() * .5); s.stop(t + .06); };
  const bumbo = t => { const s = ac.createOscillator(), e = ac.createGain(); e.gain.value = 0; s.frequency.setValueAtTime(115, t); s.frequency.exponentialRampToValueAtTime(46, t + .11); e.gain.setValueAtTime(.11, t); e.gain.exponentialRampToValueAtTime(.0001, t + .16); s.connect(e); e.connect(bus); s.start(t); s.stop(t + .18); };
  setInterval(() => {
    if (!on || !ac || document.hidden || ac.state !== 'running') return;
    const agora = ac.currentTime;
    if (tocando !== tema) { // troca de capítulo: a antiga some e a nova entra devagar
      if (bus) { const velho = bus; velho.gain.cancelScheduledValues(agora); velho.gain.setTargetAtTime(0, agora, .15); setTimeout(() => velho.disconnect(), 2500); }
      bus = ac.createGain(); bus.gain.setValueAtTime(.0001, agora); bus.gain.linearRampToValueAtTime(1.4, agora + 1.2); bus.connect(out);
      tocando = tema; k = 0; t0 = agora + .45;
    }
    if (t0 < agora) t0 = agora + .1;
    const M = MUS[tema], N = M.arp.length;
    while (t0 < agora + .8) {
      const p = k % N, comp = Math.floor(k / N), c = M.ac[comp % M.ac.length], q = M.arp[p], o = M.o || 0;
      if (M.bx.includes(p)) voz(M.b, c[0], t0, M.b === 'coro' ? .04 : .075); if (M.bu && M.bu.includes(p)) bumbo(t0);
      if (q === 'x') for (let i = 1; i < 4; i++) voz(M.i, c[i], t0, .022); else if (q !== '.') voz(M.i, c[+q] + o, t0, p % 2 ? .026 : .036);
      const m = M.mel[comp % M.mel.length][p]; if (m && (comp >> 3) % 3 !== 2) voz(M.m, m, t0, .055); // a cada três voltas, a melodia descansa uma
      if (M.ch) choca(t0, p % 4 === 2 ? .03 : .012);
      t0 += M.t; k++;
    }
  }, 200);
  document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : on && ac.resume())?.catch?.(() => {}); });
  document.addEventListener('pointerdown', liga, true); document.addEventListener('keydown', liga, true);
  return {
    liga, tema(i) { tema = i; }, get on() { return on; }, get estado() { return ac ? ac.state : 'desligado'; },
    troca() { on = !on; try { localStorage.setItem('nossahistoriasom', on ? '1' : '0'); } catch {} if (on) { liga(); this.toca(); } else if (ac) ac.suspend().catch(() => {}); },
    toca() { n(620, .09, {v:.14, f2:820}); }, pagina() { r(.35, 900, {f2:3200, v:.22}); }, vira() { r(.1, 2200, {v:.25}); n(480, .07, {v:.08}); },
    escala(i) { const f = ESC[Math.min(i, 10)]; n(f, .5, {v:.2}); n(f * 2, .35, {v:.07}); },
    certo() { n(659, .16, {v:.18}); n(988, .3, {t:.1, v:.18}); }, erro() { n(220, .16, {v:.13, w:'triangle', f2:170}); n(165, .25, {t:.14, v:.13, w:'triangle', f2:120}); },
    nao() { n(392, .3, {v:.16, w:'triangle'}); n(330, .3, {t:.28, v:.16, w:'triangle'}); n(247, .8, {t:.56, v:.17, w:'triangle', f2:220}); },
    festa() { [523,659,784,1047,784,1047].forEach((f, i) => { n(f, .32, {t:i * .11, v:.17, w:'triangle'}); n(f / 2, .3, {t:i * .11, v:.07}); }); },
    beee() { n(430, .5, {v:.09, w:'sawtooth', f2:350, vib:38}); }, risca() { const t = Date.now(); if (t - tr > 70) { tr = t; r(.09, 3000, {v:.2, q:.7}); } },
    coracao() { n(74, .16, {v:.6, f2:48}); n(66, .18, {t:.17, v:.42, f2:42}); }, digita() { r(.04, 2600, {v:.4, q:2}); n(300, .04, {v:.07}); },
    nhac() { r(.07, 1700, {v:.5}); r(.08, 1100, {t:.07, v:.4}); }, pop() { n(420, .12, {v:.22, f2:1000}); },
    bravo() { [0, .24, .48].forEach(t => { n(440, .14, {t, v:.2, w:'sawtooth', f2:150}); n(230, .12, {t, v:.14, w:'square', f2:95}); r(.1, 1500, {t, v:.4, f2:600}); }); },
    rosna(d = 1.1) { // ronco grave tremido
      if (!on || !ac) return; const t = ac.currentTime, e = env(t, d, .34), f = ac.createBiquadFilter(), am = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      f.type = 'lowpass'; f.frequency.value = 850; am.gain.value = .55; l.type = 'triangle'; l.frequency.setValueAtTime(24, t); l.frequency.linearRampToValueAtTime(31, t + d); lg.gain.value = .45; l.connect(lg); lg.connect(am.gain); am.connect(f); f.connect(e); l.start(t); l.stop(t + d);
      for (const q of [96, 143]) { const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(q, t); s.frequency.linearRampToValueAtTime(q * .8, t + d); s.connect(am); s.start(t); s.stop(t + d); }
    },
    beijo() { r(.05, 2600, {v:.35, q:3}); n(760, .1, {t:.04, v:.2, f2:1900}); }, afago() { [0, .22, .44].forEach(t => r(.2, 1500, {t, v:.16, f2:2600})); },
    chuva() { r(.5, 5000, {v:.06}); }, latidinho() { n(640, .08, {v:.1, w:'triangle', f2:400}); n(700, .09, {t:.14, v:.1, w:'triangle', f2:420}); }, latido() { n(330, .11, {v:.16, w:'sawtooth', f2:170}); n(350, .12, {t:.18, v:.16, w:'sawtooth', f2:170}); }
  };
})();

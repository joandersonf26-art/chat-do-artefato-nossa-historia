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
     t: duração do passo | ac: instrumento e acordes [baixo, 3 notas] | arp: nota do acorde em cada passo (x = acorde inteiro)
     bx: passos em que o baixo toca | mel: melodia, um compasso por linha (números MIDI, ponto = pausa) | ch: chocalho */
  const INST = {
    piano: {p:[['triangle',1,1],['sine',2,.35]], d:1.5, a:.008}, caixa: {p:[['sine',1,1],['sine',4,.2]], d:.9, a:.004}, marimba: {p:[['sine',1,1.2],['sine',4,.15]], d:.3, a:.003},
    flauta: {p:[['sine',1,1],['triangle',2,.12]], d:1.5, a:.09, vib:4}, orgao: {p:[['sine',1,1],['sine',2,.5],['sine',3,.22]], d:3.3, a:.18}, violao: {p:[['triangle',1,1],['sawtooth',1,.12]], d:.55, a:.004},
    tuba: {p:[['triangle',1,1],['square',1,.1]], d:.24, a:.012}, sanfona: {p:[['sawtooth',1,.3],['triangle',1,1]], d:.42, a:.03, vib:5}
  };
  const MUS = [
    // 1. sozinho: piano lento e triste
    {t:.42, i:'piano', m:'piano', b:'piano', ac:[[45,57,60,64],[41,53,57,60],[48,55,60,64],[40,55,59,64]], arp:'1.2.3.2.', bx:[0], mel:['76 . . . 74 . 72 .','69 . . . . . . .','67 . . . 72 . 71 .','71 . . . . . . .']},
    // 2. culto: órgão de igreja
    {t:.4, i:'orgao', m:'flauta', b:'orgao', ac:[[48,60,64,67],[41,60,65,69],[45,60,64,69],[43,59,62,67]], arp:'x.......', bx:[0], mel:['67 . 69 . 67 . 64 .','65 . 67 . 69 . . .','72 . 71 . 69 . 67 .','67 . 65 . 62 . . .']},
    // 3. oração: caixinha de música e flauta
    {t:.46, i:'caixa', m:'flauta', b:'piano', ac:[[41,57,60,65],[48,55,60,64],[50,57,62,65],[46,58,62,65]], arp:'12321232', o:12, bx:[0], mel:['72 . . . 69 . . .','67 . . . . . 64 .','65 . . . 69 . . .','65 . 62 . . . . .']},
    // 4. curtida: marimba nervosa, com baixo batendo feito coração
    {t:.19, i:'marimba', m:'marimba', b:'tuba', ac:[[50,57,62,66],[47,59,62,66],[43,59,62,67],[45,57,61,64]], arp:'1.32.31.', o:12, bx:[0,1], mel:['78 . . 78 . . 76 .','74 . . . . . . .','79 . . 79 . . 78 .','76 . . . 73 . . .']},
    // 5. o não: valsa triste
    {t:.3, i:'piano', m:'piano', b:'piano', ac:[[38,57,62,65],[43,58,62,67],[45,57,61,64],[38,57,62,65]], arp:'..x.x.', bx:[0], mel:['77 . . 76 . 74','74 . . 70 . .','73 . . 76 . 73','74 . . . . .']},
    // 6. talvez: arpejo que vai subindo
    {t:.25, i:'violao', m:'caixa', b:'piano', ac:[[43,59,62,67],[50,57,62,66],[40,59,64,67],[48,60,64,67]], arp:'12312323', bx:[0], mel:['71 . . 74 . . . .','69 . . 74 . . . .','71 . . 76 . . 74 .','72 . . 74 . 79 . .']},
    // 7. violão de beira de praia
    {t:.24, i:'violao', m:'flauta', b:'piano', ac:[[50,61,66,69],[47,62,66,69],[40,62,67,71],[45,61,64,67]], arp:'x..x..x.', bx:[0,4], ch:1, mel:['78 . . 76 . 73 . .','74 . . . . . 76 .','79 . . 78 . 74 . .','73 . . . . . . .']},
    // 8. cores: alegre e saltitante
    {t:.2, i:'marimba', m:'caixa', b:'tuba', ac:[[48,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69]], arp:'12321323', o:12, bx:[0,4], ch:1, mel:['76 . 79 . 84 . 79 .','74 . 79 . 83 . . .','76 . 81 . 84 . 81 .','77 . 81 . 84 . 83 .']},
    // 9. gargalhadas: bandinha de tuba
    {t:.17, i:'sanfona', m:'marimba', b:'tuba', ac:[[41,57,60,65],[46,58,62,65],[48,58,60,64],[41,57,60,65]], arp:'..x...x.', bx:[0,4], ch:1, mel:['77 . 76 77 . 72 . .','74 . 73 74 . 70 . .','72 74 76 77 79 . 76 .','77 . . 65 . . . .']},
    // 10. minha Nessinha: docinha e brincalhona
    {t:.27, i:'violao', m:'caixa', b:'tuba', ac:[[45,61,64,69],[42,61,66,69],[50,62,66,69],[40,59,64,68]], arp:'1.23.2x.', bx:[0,4], mel:['76 . 73 . 76 . 81 .','80 . 78 . . . 73 .','74 . 78 . 81 . 78 .','76 . . . 80 . . .']},
    // 11. 2027: céu estrelado
    {t:.4, i:'caixa', m:'flauta', b:'orgao', ac:[[48,64,67,71],[40,62,67,71],[41,64,69,72],[43,62,67,71]], arp:'3.1.2.3.', o:12, bx:[0], mel:['79 . . . . . 76 .','74 . . . . . . .','76 . . . 72 . . .','74 . . . . . 71 .']},
    // epílogo: piano emocionante
    {t:.36, i:'piano', m:'flauta', b:'piano', ac:[[48,60,64,67],[47,59,62,67],[45,60,64,69],[41,60,65,69]], arp:'12321232', bx:[0], mel:['76 . . . 79 . . .','74 . . . 71 . . .','72 . . . 76 . . .','72 . . . . . 74 .']},
    // convite do risoto: tango metido a chique
    {t:.25, i:'violao', m:'sanfona', b:'tuba', ac:[[45,57,60,64],[50,57,62,65],[40,56,62,64],[45,57,60,64]], arp:'x..xx.x.', bx:[0,3,4,6], mel:['76 . 77 76 . 72 . 69','77 . 79 77 . 74 . 69','76 . 74 . 71 . 68 .','69 . . . 64 . 69 .']},
    // introdução: violão calmo e quentinho
    {t:.3, i:'violao', m:'caixa', b:'piano', ac:[[43,59,62,67],[48,60,64,67],[45,60,64,69],[50,57,62,66]], arp:'1.2.3.2.', bx:[0,4], mel:['74 . . 71 . . 67 .','72 . . . 76 . . .','72 . . 69 . . 72 .','74 . . . . . 69 .']}
  ].map(m => ({...m, mel: m.mel.map(l => l.split(' ').map(Number))}));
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
      const p = k % N, comp = Math.floor(k / N), c = M.ac[comp % 4], q = M.arp[p], o = M.o || 0;
      if (M.bx.includes(p)) voz(M.b, c[0] + (M.b === 'tuba' && c[0] < 45 ? 12 : 0), t0, M.b === 'orgao' ? .035 : .07);
      if (q === 'x') for (let i = 1; i < 4; i++) voz(M.i, c[i], t0, .022); else if (q !== '.') voz(M.i, c[+q] + o, t0, p % 2 ? .026 : .036);
      const m = M.mel[comp % 4][p]; if (m && (comp >> 2) % 3 !== 2) voz(M.m, m, t0, .055); // a cada três voltas, a melodia descansa uma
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
    chuva() { r(.5, 5000, {v:.06}); }, latido() { n(330, .11, {v:.16, w:'sawtooth', f2:170}); n(350, .12, {t:.18, v:.16, w:'sawtooth', f2:170}); }
  };
})();

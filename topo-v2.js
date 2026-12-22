/* PASSE O PENTE: o visitante penteia o cliente (antes → depois, imagens reais do mesmo corte) e cada passada acende a letra do letreiro, que ilumina o cliente. */
(() => {
  const topo = document.querySelector('.topo'); if (!topo) return;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cvP = topo.querySelector('.parede'), cvC = topo.querySelector('.cliente'), pega = topo.querySelector('.pega'), regua = topo.querySelector('.regua input'), palco = topo.querySelector('.palco');
  const cp = cvP.getContext('2d'), cc = cvC.getContext('2d'), I = {};
  const carrega = (k, s) => new Promise(r => { const i = new Image(); i.onload = () => { I[k] = i; r(); }; i.onerror = r; i.src = s; });
  const fonte = k => topo.querySelector(`[data-img="${k}"]`).getAttribute('src');
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  let estreito = matchMedia('(max-width:820px)').matches, W = 0, H = 0, dpr = 1, S = 1, X = 0, Y = 0, dP = 1;
  const LW = 960, LH = 1160, CX = 470, CY = 632, G = Math.PI / 180, A0 = -47 * G, VOLTA = 195 * G;   // centro da cabeça = orelha; da linha do cabelo à nuca, por cima
  const letras = [100, 363, 638, 918, 1108, 1300, 1579, 1872];        // centro de cada letra no logótipo (mm)
  const luz = Array.from({ length: 9 }, () => ({ v: 0, alvo: 0, t: 0, de: 0 }));
  const limiar = i => i < 8 ? (7 - i + .55) / 8.9 : .955;             // o pente anda da direita para a esquerda: acende O, H, N, I, R, D, E, P e no fim a linha de baixo
  let p = 0, pAlvo = null; const [tmp, ct] = tela(1, 1), [masc, cm] = tela(160, 200), [T, tt] = tela(LW, LH), [M, mm] = tela(LW, LH), [K, kk] = tela(LW, LH), P = {};
  const lim = v => Math.max(0, Math.min(1, v)), suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  // cada camada tem duas luzes: a sala com o letreiro apagado (fria) e o cliente iluminado pelo letreiro (feita no Blender)
  function prepara(k) {
    const im = I[k]; if (!im) return; const [f, a] = tela(LW, LH); a.drawImage(im, 0, 0); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(34,38,50,.24)'; a.fillRect(0, 0, LW, LH);
    const g = a.createLinearGradient(0, 620, 0, LH); g.addColorStop(0, 'rgba(18,19,24,0)'); g.addColorStop(1, 'rgba(18,19,24,.42)'); a.fillStyle = g; a.fillRect(0, 0, LW, LH); P[k] = { f, q: I[k + 'Luz'] || f };
  }

  // onde está o letreiro: cabe sempre inteiro na largura; a parede lisa estica o que faltar
  function sinal(w, h) {
    const iw = I.acesa.naturalWidth, ih = I.acesa.naturalHeight, e = w / iw, dw = iw * e, dh = ih * e, margem = h * .0283;
    const dy = estreito ? h * .05 : Math.max(-.045 * dh, margem + 74 * dP - .12 * dh); return { iw, ih, dw, dh, dx: (w - dw) / 2, dy };
  }
  function mede() {
    if (!I.acesa) return;
    const r = (estreito ? palco : topo).getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); dP = Math.min(dpr, 1.5);
    cvC.width = W * dpr; cvC.height = H * dpr; cvP.width = tmp.width = W * (estreito ? 1 : 1.04) * dP; cvP.height = tmp.height = H * 1.06 * dP;
    if (estreito) { const h = Math.min(W * 1.22, H * .66); S = h / LH; X = W * .5 - 490 * S; Y = Math.max(H * .19, .023 * H + .369 * W - .125 * h + 8); }   // no tablet o letreiro é mais alto: a cabeça desce com ele
    else {   // a cabeça fica por baixo da tesoura: o letreiro lê-se inteiro
      const s = sinal(cvP.width, cvP.height), linha = (s.dy + .455 * s.dh) / dP - H * .03, h = Math.min(H * .84, W * .56, (H - linha) / .875); S = h / LH; Y = H - h + 1; X = W * .5 + (142 / 2520) * s.dw / dP - 478 * S;
    }
    Object.assign(pega.style, { left: X - 20 + 'px', top: Y - 30 + 'px', width: LW * S + 40 + 'px', height: LH * S * .8 + 'px' });
  }

  function mascara(larg, dw, y0, y1) {
    const w = masc.width, h = masc.height, im = cm.createImageData(w, h), on = luz.map(l => l.v), iw = estreito ? 2166 : 2520, media = on.slice(0, 8).reduce((a, b) => a + b, 0) / 8;
    for (let x = 0; x < w; x++) {
      const m = ((x / w - .5) * larg / dw) * iw + 1000; let s = 0, t = 0;
      for (let i = 0; i < 8; i++) { const g = Math.exp(-((m - letras[i]) ** 2) / 28800); s += g * on[i]; t += g; }
      const a = t > 1e-9 ? s / t : (m < 0 ? on[0] : on[7]);
      for (let y = 0; y < h; y++) { const k = suave(y0, y1, y / h); im.data[(y * w + x) * 4 + 3] = 255 * (a * (1 - k) + (on[8] * (.45 + .55 * media) + (1 - on[8]) * a * .3) * k); }
    }
    cm.putImageData(im, 0, 0);
  }
  function pintaParede() {
    if (!I.apagada || !I.acesa) return; const w = cvP.width, h = cvP.height, { iw, ih, dw, dh, dx, dy } = sinal(w, h);
    const desenha = (c, im) => { const a = .05, b = .55; c.drawImage(im, 0, 0, iw, ih * a, dx, 0, dw, dy + dh * a + 1); c.drawImage(im, 0, ih * a, iw, ih * (b - a), dx, dy + dh * a, dw, dh * (b - a) + 1); c.drawImage(im, 0, ih * b, iw, ih * (1 - b), dx, dy + dh * b, dw, Math.max(h - dy - dh * b, dh * (1 - b))); };
    desenha(cp, I.apagada); const linha = estreito ? .172 : .315; mascara(w, dw, (dy + (linha - (estreito ? .012 : .02)) * dh) / h, (dy + (linha + (estreito ? .02 : .055)) * dh) / h);
    ct.globalCompositeOperation = 'source-over'; ct.clearRect(0, 0, w, h); desenha(ct, I.acesa); ct.globalCompositeOperation = 'destination-in'; ct.drawImage(masc, 0, 0, w, h); cp.drawImage(tmp, 0, 0);
  }

  // a máscara do "depois": o leque que o pente já percorreu; a cara troca no início e a orelha quando o pente passa por cima dela
  function leque() {
    const ini = 1 - VOLTA / (2 * Math.PI), borda = 1 - p * (1 - ini), s = .016, cara = suave(0, .16, p), orelha = suave(.40, .52, p), c = v => `rgba(0,0,0,${v})`;
    kk.globalCompositeOperation = 'copy'; const g = kk.createConicGradient(A0, CX, CY); g.addColorStop(0, c(cara)); g.addColorStop(ini - .035, c(cara));
    if (p > .985) { g.addColorStop(ini, c(1)); g.addColorStop(1, c(1)); } else if (p < .004) { g.addColorStop(ini, c(0)); g.addColorStop(1, c(0)); }
    else { g.addColorStop(Math.min(ini + .004, borda), c(0)); g.addColorStop(Math.max(ini + .004, borda - s), c(0)); g.addColorStop(Math.min(1, borda + s), c(1)); g.addColorStop(1, c(1)); }
    kk.fillStyle = g; kk.fillRect(0, 0, LW, LH);
    const circ = f => { const r = kk.createRadialGradient(CX - 22, CY - 10, 70, CX - 22, CY - 10, 128); r.addColorStop(0, c(f)); r.addColorStop(1, c(0)); kk.fillStyle = r; kk.fillRect(0, 0, LW, LH); };
    if (p > .004 && p < .985) { kk.globalCompositeOperation = 'destination-out'; circ(1); kk.globalCompositeOperation = 'lighter'; circ(orelha); }
  }
  function camada(k, aceso) { tt.globalCompositeOperation = 'copy'; tt.globalAlpha = 1; tt.drawImage(P[k].f, 0, 0); if (aceso > .01) { tt.globalCompositeOperation = 'source-atop'; tt.globalAlpha = aceso; tt.drawImage(P[k].q, 0, 0); tt.globalAlpha = 1; } }
  function pintaCliente() {
    if (!P.antes || !P.depois || !P.capa) return; const aceso = luz.slice(0, 8).reduce((a, l) => a + l.v, 0) / 8;
    cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, cvC.width, cvC.height); cc.setTransform(S * dpr, 0, 0, S * dpr, X * dpr, Y * dpr);
    const sg = cc.createRadialGradient(CX - 40, 800, 140, CX - 40, 800, 640), f = 1 - .45 * aceso; sg.addColorStop(0, `rgba(12,13,17,${.66 * f})`); sg.addColorStop(.55, `rgba(12,13,17,${.28 * f})`); sg.addColorStop(1, 'rgba(12,13,17,0)'); cc.fillStyle = sg; cc.fillRect(-400, 120, LW + 800, LH);
    camada('capa', aceso); cc.drawImage(T, 0, 0); leque(); mm.globalCompositeOperation = 'source-over'; mm.clearRect(0, 0, LW, LH);
    if (p < .999) { camada('antes', aceso); tt.globalCompositeOperation = 'destination-out'; if (p > .004) tt.drawImage(K, 0, 0); mm.drawImage(T, 0, 0); }
    if (p > .001) { camada('depois', aceso); tt.globalCompositeOperation = 'destination-in'; tt.drawImage(K, 0, 0); mm.globalCompositeOperation = 'lighter'; mm.drawImage(T, 0, 0); }
    if (aceso > .01) {   // a luz do letreiro cai de cima sobre o cabelo e a testa, e uma névoa quente une os dois planos
      mm.save(); mm.globalCompositeOperation = 'source-atop'; const q = mm.createLinearGradient(0, 110, 0, 620); q.addColorStop(0, `rgba(255,158,84,${.34 * aceso})`); q.addColorStop(.45, `rgba(255,140,70,${.13 * aceso})`); q.addColorStop(1, 'rgba(255,140,70,0)'); mm.fillStyle = q; mm.fillRect(0, 0, LW, LH); mm.restore();
    }
    if (I.pente) {   // dentes à frente, no sentido em que se penteia
      const a = A0 - p * VOLTA, L = 575, nw = I.pente.naturalWidth, nh = I.pente.naturalHeight - 7, h = L * nh / nw, sai = Math.max(suave(.05, 0, p), suave(.94, 1, p)), r = 84 + sai * (p > .5 ? 330 : 210), some = p > .94 ? 1 - .999 * suave(.965, 1, p) : 1;   // acabado o corte, o pente sai de cena
      const poe = (c, dx, dy) => { c.translate(CX + Math.cos(a) * r + dx, CY + Math.sin(a) * r + dy); c.rotate(a + sai * .16); };
      if (sai < .98 && P.sombra) for (const [d, bl, al] of [[7, 6, .62], [26, 26, .5]]) {   // a sombra do pente cai só na cabeça: é o que o assenta no cabelo
        mm.save(); mm.globalCompositeOperation = 'source-atop'; mm.globalAlpha = al * (1 - sai) * some; poe(mm, d * .5, d); mm.shadowColor = 'rgba(8,6,6,1)'; mm.shadowBlur = bl; mm.drawImage(P.sombra, 0, -h * .78, L, h); mm.restore();
      }
      cc.drawImage(M, 0, 0); cc.save(); poe(cc, 0, 0); cc.globalAlpha = some; cc.drawImage(I.pente, 0, 0, nw, nh, 0, -h * .78, L, h); cc.restore();
    } else cc.drawImage(M, 0, 0);
    if (aceso > .01) { const n = cc.createRadialGradient(CX, 70, 20, CX, 70, 520); n.addColorStop(0, `rgba(255,150,78,${.20 * aceso})`); n.addColorStop(.5, `rgba(255,140,70,${.07 * aceso})`); n.addColorStop(1, 'rgba(255,140,70,0)'); cc.fillStyle = n; cc.fillRect(-120, -460, LW + 240, 1060); }
  }

  let sujo = true, intro = null, corre = false; const acorda = () => { if (!corre) { corre = true; requestAnimationFrame(passo); } };
  function poeP(v, quem) {
    p = lim(v); topo.style.setProperty('--p', p.toFixed(3)); if (quem !== 'regua') regua.value = Math.round(p * 100);
    const n = luz.slice(0, 8).filter((l, i) => p > limiar(i)).length; regua.setAttribute('aria-valuetext', p < .05 ? 'antes do corte' : p > .95 ? 'depois do corte, letreiro aceso' : `${n} de 8 letras acesas`);
    luz.forEach((l, i) => { const a = p > limiar(i) ? 1 : 0; if (a !== l.alvo) { l.alvo = a; l.t = performance.now(); l.de = l.v; } }); sujo = true; acorda();
  }
  const pisca = t => t < .08 ? t / .08 * .8 : t < .16 ? .15 : t < .26 ? .9 : t < .33 ? .35 : Math.min(1, .7 + (t - .33) * 1.2);   // arranque de néon
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  function passo(agora) {
    let vivo = false;
    if (intro) { const [de, para, dur] = intro.q[intro.i], t = lim((agora - intro.t0) / dur); poeP(de + (para - de) * ease(t)); vivo = true; if (t >= 1) { intro.i++; intro.t0 = agora; if (intro.i >= intro.q.length) { intro = null; topo.classList.add('mostrou'); } } }
    if (pAlvo !== null) { const d = pAlvo - p; if (Math.abs(d) > .002) { poeP(p + d * .2); vivo = true; } else { poeP(pAlvo); pAlvo = null; } }
    luz.forEach(l => { if (l.v !== l.alvo) { const t = (agora - l.t) / 1000; l.v = calmo ? l.alvo : l.alvo ? (t > .6 ? 1 : pisca(Math.max(0, t))) : Math.max(0, l.de - Math.max(0, t) * 7); if (l.v !== l.alvo) vivo = true; sujo = true; } });
    if (sujo) { pintaParede(); pintaCliente(); sujo = false; } corre = vivo; if (vivo) requestAnimationFrame(passo);
  }

  function angulo(e) { const r = cvC.getBoundingClientRect(), x = (e.clientX - r.left - X) / S - CX, y = (e.clientY - r.top - Y) / S - CY; let a = A0 - Math.atan2(y, x); while (a < -60 * G) a += 2 * Math.PI; while (a > 300 * G) a -= 2 * Math.PI; return lim(a / VOLTA); }
  let arrasta = false, volta = 0; const toca = () => { intro = null; clearTimeout(volta); topo.classList.add('tocado'); };
  pega.addEventListener('pointerdown', e => { arrasta = true; toca(); pega.setPointerCapture(e.pointerId); pAlvo = angulo(e); acorda(); });
  pega.addEventListener('pointermove', e => { const rato = e.pointerType === 'mouse'; if (!arrasta && (!rato || !topo.classList.contains('mostrou'))) return; const n = angulo(e); if (rato || Math.abs(n - (pAlvo ?? p)) < .5) { toca(); pAlvo = n; acorda(); } });
  ['pointerup', 'pointercancel'].forEach(n => pega.addEventListener(n, () => { arrasta = false; }));
  // com o rato basta passar por cima; ao sair, o barbeiro acaba o corte
  pega.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse' || arrasta || !topo.classList.contains('mostrou')) return; clearTimeout(volta); volta = setTimeout(() => { if (p < .999) { pAlvo = null; intro = { i: 0, t0: performance.now(), q: [[p, 1, calmo ? 1 : 500 + 1100 * (1 - p)]] }; acorda(); } }, 420); });
  regua.addEventListener('input', () => { toca(); pAlvo = null; poeP(regua.value / 100, 'regua'); });

  // profundidade: parede e cliente andam a velocidades diferentes com o cursor e com a rolagem
  let mx = 0, my = 0; const planos = () => { const y = estreito ? 0 : Math.min(scrollY, innerHeight * 1.2); cvP.style.transform = `translate3d(${-mx * 14}px,${-my * 8 + y * .34}px,0)`; cvC.style.transform = pega.style.transform = `translate3d(${mx * 12}px,${y * .12}px,0)`; };
  if (!calmo) { if (matchMedia('(hover:hover)').matches) topo.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; planos(); }); addEventListener('scroll', planos, { passive: true }); }

  const imagens = () => { const t = estreito ? '-tel' : ''; return Promise.all([carrega('apagada', fonte('apagada' + t)), carrega('acesa', fonte('acesa' + t)), ...['capa', 'antes', 'depois', 'pente', 'capaLuz', 'antesLuz', 'depoisLuz'].map(k => I[k] ? 0 : carrega(k, fonte(k)))]); };
  let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(async () => { const e = matchMedia('(max-width:820px)').matches; if (e !== estreito) { estreito = e; await imagens(); planos(); } const w = W, h = H; mede(); if (Math.abs(w - W) + Math.abs(h - H) > 1) { sujo = true; acorda(); } }, 140); });
  imagens().then(() => {
    ['capa', 'antes', 'depois'].forEach(prepara);
    if (I.pente) { const [s, x] = tela(I.pente.naturalWidth, I.pente.naturalHeight); x.drawImage(I.pente, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#080606'; x.fillRect(0, 0, s.width, s.height); P.sombra = s; }
    mede(); topo.classList.add('entrou', 'pronto'); poeP(0); if (calmo) { poeP(1); topo.classList.add('mostrou'); return; }
    // o barbeiro mostra o gesto: duas passadas; quem mexe manda
    setTimeout(() => { if (p === 0 && !arrasta) { intro = { i: 0, t0: performance.now(), q: [[0, .5, 950], [.5, .5, 130], [.5, 1, 1050]] }; acorda(); } else topo.classList.add('mostrou'); }, 380);
  });
  window.__pente = { p: () => p, poe: v => { intro = null; pAlvo = null; poeP(v); } };
})();

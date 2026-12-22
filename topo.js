/* PASSE O PENTE: o visitante penteia o cliente (antes → depois, fotografias reais do mesmo corte) e o letreiro da parede acende letra a letra. */
(() => {
  const topo = document.querySelector('.topo'); if (!topo) return;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cvP = topo.querySelector('.parede'), cvC = topo.querySelector('.cliente'), pega = topo.querySelector('.pega'), regua = topo.querySelector('.regua input');
  const cp = cvP.getContext('2d'), cc = cvC.getContext('2d'), palco = topo.querySelector('.palco');
  const I = {}; const carrega = (k, s) => new Promise(r => { const i = new Image(); i.onload = () => { I[k] = i; r(); }; i.onerror = r; i.src = s; });
  const fonte = k => topo.querySelector(`[data-img="${k}"]`).getAttribute('src');
  let estreito = matchMedia('(max-width:820px)').matches, W = 0, H = 0, dpr = 1, S = 1, X = 0, Y = 0;
  const LW = 960, LH = 1160, CX = 470, CY = 632;                     // camada do cliente e centro da cabeça (a orelha)
  const G = Math.PI / 180, A0 = -16 * G, VOLTA = 226 * G;            // da testa à nuca, por cima
  const letras = [100, 363, 638, 918, 1108, 1300, 1579, 1872];       // centro de cada letra no logótipo (mm)
  const luz = letras.map(() => ({ v: 0, alvo: 0, t: 0 })).concat([{ v: 0, alvo: 0, t: 0 }]);
  let p = 0, pAlvo = null, tmp = document.createElement('canvas'), ct = tmp.getContext('2d'), masc = document.createElement('canvas'), cm = masc.getContext('2d');
  const tmp2 = document.createElement('canvas'), ct2 = tmp2.getContext('2d'); masc.width = 160; masc.height = 90;
  const pasta = v => Math.max(0, Math.min(1, v)), suave = (a, b, x) => { x = pasta((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  function mede() {
    const r = (estreito ? palco : topo).getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cvC.width = W * dpr; cvC.height = H * dpr; const d2 = Math.min(dpr, 1.5); cvP.width = W * 1.04 * d2; cvP.height = H * 1.06 * d2;
    tmp.width = cvP.width; tmp.height = cvP.height; tmp2.width = LW; tmp2.height = LH;
    // tamanho do cliente: no computador ocupa ~84% da altura, à direita do título; no telemóvel fica debaixo do letreiro
    const h = estreito ? Math.min(H * .74, W * 1.42) : Math.min(H * .84, W * .6); S = h / LH;
    X = estreito ? W * .5 - LW * S * .5 : W * .545 - LW * S * .5; Y = estreito ? H * .92 - h : H - h + 1;
    Object.assign(pega.style, { left: X - 20 + 'px', top: Y - 30 + 'px', width: LW * S + 40 + 'px', height: LH * S * .86 + 'px' });
  }

  function mascaraLuz(larg, esc) {
    const w = masc.width, h = masc.height, im = cm.createImageData(w, h), on = luz.map(l => l.v), media = on.slice(0, 8).reduce((a, b) => a + b, 0) / 8;
    const iw = estreito ? 2166 : 2520, base = estreito ? .335 : .345;   // largura da parede no render (mm) e linha entre PEDRINHO e CABELO ARTE
    for (let x = 0; x < w; x++) {
      const mm = ((x / w - .5) * larg / esc) * iw + 1000; let s = 0, t = 0;
      for (let i = 0; i < 8; i++) { const g = Math.exp(-((mm - letras[i]) ** 2) / (2 * 120 * 120)); s += g * on[i]; t += g; }
      const a = t > 1e-9 ? s / t : (mm < 0 ? on[0] : on[7]);
      for (let y = 0; y < h; y++) { const yy = y / h, k = suave(mascaraLuz.y0, mascaraLuz.y1, yy); im.data[(y * w + x) * 4 + 3] = 255 * (a * (1 - k) + on[8] * k * (.35 + .65 * media)); }
    }
    cm.putImageData(im, 0, 0);
  }
  function pintaParede() {
    if (!I.apagada || !I.acesa) return; const w = cvP.width, h = cvP.height, iw = I.acesa.naturalWidth, ih = I.acesa.naturalHeight;
    // o letreiro cabe sempre inteiro na largura; se faltar altura, só a parede lisa (em cima e em baixo) estica
    const e = Math.min(Math.max(w / iw, h / ih), (estreito ? 1.0 : 1.13) * w / iw), dw = iw * e, dh = ih * e, dx = (w - dw) / 2, dy = estreito ? h * .022 : Math.max(0, h * .012);
    const desenha = (ctx, im) => { const a = .05, b = .5; ctx.drawImage(im, 0, 0, iw, ih * a, dx, 0, dw, dy + dh * a + 1); ctx.drawImage(im, 0, ih * a, iw, ih * (b - a), dx, dy + dh * a, dw, dh * (b - a) + 1); ctx.drawImage(im, 0, ih * b, iw, ih * (1 - b), dx, dy + dh * b, dw, Math.max(h - dy - dh * b, dh * (1 - b))); };
    cp.globalCompositeOperation = 'source-over'; desenha(cp, I.apagada);
    const linha = estreito ? .172 : .315; mascaraLuz.y0 = (dy + linha * dh - dh * .012) / h; mascaraLuz.y1 = (dy + linha * dh + dh * .018) / h; mascaraLuz(w, dw);
    ct.globalCompositeOperation = 'source-over'; ct.clearRect(0, 0, w, h); desenha(ct, I.acesa); ct.globalCompositeOperation = 'destination-in'; ct.imageSmoothingEnabled = true; ct.drawImage(masc, 0, 0, w, h);
    cp.drawImage(tmp, 0, 0);
  }

  // máscara em leque à volta da orelha: o que o pente já percorreu mostra o depois
  function leque(ctx, inverso) {
    const g = ctx.createConicGradient(A0, CX, CY), ini = 1 - VOLTA / (2 * Math.PI), borda = 1 - p * (1 - ini) , s = .012, cara = suave(.0, .2, p);
    const a = v => `rgba(0,0,0,${inverso ? 1 - v : v})`, fim = p > .985 ? 1 : 0;
    g.addColorStop(0, a(cara)); g.addColorStop(ini - .03, a(cara));
    if (fim) { g.addColorStop(ini, a(1)); g.addColorStop(1, a(1)); }
    else if (p < .004) { g.addColorStop(ini, a(0)); g.addColorStop(1, a(0)); }
    else { g.addColorStop(Math.min(ini + .004, borda), a(0)); g.addColorStop(Math.max(ini + .004, borda - s), a(0)); g.addColorStop(Math.min(1, borda + s), a(1)); g.addColorStop(1, a(1)); }
    ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH);
  }
  function pintaCliente() {
    if (!I.antes || !I.depois || !I.capa) return; const aceso = luz.slice(0, 8).reduce((a, l) => a + l.v, 0) / 8;
    cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, cvC.width, cvC.height);
    const poe = (img, inv) => {
      ct2.globalCompositeOperation = 'copy'; ct2.drawImage(img, 0, 0); if (inv !== null) leque(ct2, inv);
      ct2.globalCompositeOperation = 'source-atop'; let g = ct2.createLinearGradient(0, 40, 0, LH); g.addColorStop(0, `rgba(255,140,60,${.20 * aceso})`); g.addColorStop(.3, `rgba(255,140,60,${.05 * aceso})`); g.addColorStop(.6, 'rgba(24,26,34,.06)'); g.addColorStop(1, 'rgba(18,19,24,.34)');
      ct2.fillStyle = g; ct2.fillRect(0, 0, LW, LH); if (aceso < 1) { ct2.fillStyle = `rgba(34,38,50,${.26 * (1 - aceso)})`; ct2.fillRect(0, 0, LW, LH); }
      cc.drawImage(tmp2, 0, 0);
    };
    // sombra na parede, atrás da cabeça
    cc.setTransform(S * dpr, 0, 0, S * dpr, X * dpr, Y * dpr);
    const sg = cc.createRadialGradient(CX - 30, 560, 120, CX - 30, 640, 680); sg.addColorStop(0, 'rgba(12,13,17,.66)'); sg.addColorStop(.5, 'rgba(12,13,17,.30)'); sg.addColorStop(.8, 'rgba(12,13,17,.07)'); sg.addColorStop(1, 'rgba(12,13,17,0)'); cc.fillStyle = sg; cc.fillRect(-400, -200, LW + 800, LH + 200);
    poe(I.capa, null); if (p < .999) poe(I.antes, p > .004 ? true : null); if (p > .001) poe(I.depois, false);
    if (I.pente) {   // o pente: dentes à frente, no sentido em que se penteia
      const f = A0 - p * VOLTA, L = 575, h = L * I.pente.naturalHeight / I.pente.naturalWidth, sai = Math.max(suave(.05, 0, p), suave(.94, 1, p)), r = 78 + sai * 210;
      cc.save(); cc.translate(CX + Math.cos(f) * r, CY + Math.sin(f) * r); cc.rotate(f + sai * .16);
      cc.shadowColor = 'rgba(6,6,8,.55)'; cc.shadowBlur = (16 + sai * 22) * dpr * S * 1.4; cc.shadowOffsetY = (10 + sai * 16) * dpr * S; cc.globalAlpha = 1;
      cc.drawImage(I.pente, 0, -h * .78, L, h); cc.restore();
    }
  }

  let sujo = true, tempo = 0, intro = null;
  function poeP(v, quem) {
    p = pasta(v); topo.style.setProperty('--p', p.toFixed(3)); if (quem !== 'regua') regua.value = Math.round(p * 100);
    regua.setAttribute('aria-valuetext', p < .05 ? 'antes do corte' : p > .95 ? 'depois do corte, letreiro aceso' : Math.round(p * 100) + '% penteado');
    luz.forEach((l, i) => { const a = p > (i + .6) / 9.4 ? 1 : 0; if (a !== l.alvo) { l.alvo = a; l.t = performance.now(); l.de = l.v; } }); sujo = true; acorda();
  }
  // arranque de néon: pisca duas vezes e firma
  const pisca = t => t < .08 ? t / .08 * .8 : t < .16 ? .15 : t < .26 ? .9 : t < .33 ? .35 : Math.min(1, .7 + (t - .33) * 1.2);
  let corre = false; function acorda() { if (!corre) { corre = true; requestAnimationFrame(passo); } }
  function passo(agora) {
    let vivo = false;
    if (intro) { const t = pasta((agora - intro.t0) / intro.d), e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; poeP(intro.de + (intro.para - intro.de) * e); if (t < 1) vivo = true; else intro = null; }
    if (pAlvo !== null) { const d = pAlvo - p; if (Math.abs(d) > .002) { poeP(p + d * .28); vivo = true; } else { poeP(pAlvo); pAlvo = null; } }
    luz.forEach(l => { if (l.v !== l.alvo) { const t = (agora - l.t) / 1000; l.v = calmo ? l.alvo : l.alvo ? (t > .6 ? 1 : pisca(t)) : Math.max(0, l.de - t * 7); if (l.v !== l.alvo) vivo = true; sujo = true; } });
    if (sujo) { pintaParede(); pintaCliente(); sujo = false; }
    corre = vivo; if (vivo) requestAnimationFrame(passo);
  }

  function angulo(e) { const r = cvC.getBoundingClientRect(), x = (e.clientX - r.left - X) / S - CX, y = (e.clientY - r.top - Y) / S - CY; let a = A0 - Math.atan2(y, x); while (a < -60 * G) a += 2 * Math.PI; while (a > 300 * G) a -= 2 * Math.PI; return pasta(a / VOLTA); }
  let arrasta = false;
  pega.addEventListener('pointerdown', e => { arrasta = true; intro = null; pega.setPointerCapture(e.pointerId); pAlvo = angulo(e); acorda(); });
  pega.addEventListener('pointermove', e => { if (!arrasta) return; const n = angulo(e); if (Math.abs(n - (pAlvo ?? p)) < .5) { pAlvo = n; acorda(); } });
  ['pointerup', 'pointercancel'].forEach(n => pega.addEventListener(n, () => arrasta = false));
  regua.addEventListener('input', () => { intro = null; pAlvo = null; poeP(regua.value / 100, 'regua'); });

  // profundidade: a parede e o cliente andam a velocidades diferentes com o cursor e com a rolagem
  let mx = 0, my = 0; const planos = () => { const y = Math.min(scrollY, innerHeight * 1.2); cvP.style.transform = `translate3d(${-mx * 10}px,${-my * 6 + y * .34}px,0)`; cvC.style.transform = pega.style.transform = `translate3d(${mx * 9}px,${y * .12}px,0)`; };
  if (!calmo) { if (matchMedia('(hover:hover)').matches) topo.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; planos(); }); if (!estreito) addEventListener('scroll', planos, { passive: true }); }

  const imagens = () => { const t = estreito ? '-tel' : ''; return Promise.all([carrega('apagada', fonte('apagada' + t)), carrega('acesa', fonte('acesa' + t)), ...['capa', 'antes', 'depois', 'pente'].map(k => carrega(k, fonte(k)))]); };
  let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(async () => { const e = matchMedia('(max-width:820px)').matches; if (e !== estreito) { estreito = e; await imagens(); } mede(); sujo = true; acorda(); }, 120); });
  imagens().then(() => {
    mede(); topo.classList.add('entrou', 'pronto'); poeP(0);
    if (calmo) { poeP(1); return; }
    setTimeout(() => { if (p === 0 && !arrasta) { intro = { t0: performance.now(), d: 2900, de: 0, para: 1 }; acorda(); } }, 850);
  });
  window.__pente = { p: () => p, poe: poeP };
})();

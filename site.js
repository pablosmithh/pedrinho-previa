(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, lim = v => Math.max(0, Math.min(1, v));

  // imagem penteada: os dentes do pente abrem até a imagem ficar inteira
  const penteia = (el, d = 1100) => { if (calmo || !el.animate) return; el.classList.add('penteia'); const t0 = performance.now(); (function g(t) { const k = lim((t - t0) / d), e = 1 - (1 - k) ** 3; el.style.setProperty('--w', 4 + e * 98 + 'px'); if (k < 1) requestAnimationFrame(g); else { el.classList.remove('penteia'); el.style.removeProperty('--w'); } })(t0); };

  /* entradas */
  $$('.anos li,.duvidas details,.ficha>*').forEach(e => e.classList.add('chega'));
  $$('.diz,.tres,.anos,.duvidas,.ficha').forEach(g => $$('.chega', g).forEach((e, i) => e.style.setProperty('--i', i)));
  const ob = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('ve'); if (e.target.dataset.pente) penteia(e.target); ob.unobserve(e.target); }), { rootMargin: '0px 0px -12% 0px' });
  $$('.onda img,.academy .sala img').forEach(e => e.dataset.pente = 1); $$('.sobe,.chega,[data-pente]').forEach(e => ob.observe(e));

  /* estado verdadeiro da loja, à hora de Lisboa */
  const H = { 1: [[600, 720], [840, 1200]], 6: [[600, 780], [840, 1020]], 0: [] }; [2, 3, 4, 5].forEach(d => H[d] = H[1]); const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], hora = m => (m % 60 ? `${m / 60 | 0}h${m % 60}` : `${m / 60}h`);
  function estado() {
    const f = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(p => [p.type, p.value])), d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(f.weekday), m = +f.hour % 24 * 60 + +f.minute;
    const agora = H[d].find(([a, b]) => m >= a && m < b); if (agora) return { d, aberto: true, texto: `Letreiro aceso: abertos até às ${hora(agora[1])}`, frase: 'O letreiro está aceso.', sub: `Estamos abertos até às ${hora(agora[1])}. Marque a sua hora e venha.` };
    let q = H[d].find(([a]) => a > m), n = d, k = 0; while (!q) { n = (n + 1) % 7; k++; q = H[n][0]; } const quando = k === 0 ? '' : k === 1 ? 'amanhã ' : `${DIAS[n]} `;
    return { d, aberto: false, texto: `Letreiro apagado: abrimos ${quando}às ${hora(q[0])}`, frase: 'O letreiro está a descansar.', sub: `Abrimos ${quando}às ${hora(q[0])}. A agenda online não fecha.` };
  }
  const fecho = $('#fecho'); function mostra() { const e = estado(); $$('[data-estado]').forEach(x => { x.classList.toggle('aberto', e.aberto); const [a, b] = e.texto.split(': '), s = $('span', x), l = document.createElement('span'); l.className = 'lig'; l.textContent = a + ': '; s.replaceChildren(l, b); }); $$('#ficha dl div').forEach(x => x.classList.toggle('hoje', +x.dataset.d === (e.d > 0 && e.d < 6 ? 1 : e.d))); $('#frase-fecho').textContent = e.frase; $('#sub-fecho').textContent = e.sub; fecho.classList.toggle('aceso', e.aberto); }
  mostra(); setInterval(mostra, 30000); new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fecho.classList.add('liga'); o.disconnect(); } }), { threshold: .45 }).observe(fecho);

  /* rode a cadeira: 40 quadros reais; roda com a rolagem até o visitante pegar */
  const esp = $('.espelho'), cv = $('canvas', esp), cx = cv.getContext('2d'), rg = $('#cadeira'), N = 40, Q = []; let q = 16, alvo = 16, mao = false, anda = false, px = 0, a0 = 0;
  const pede = () => { if (Q.length) return; const ordem = [...Array(N).keys()].sort((a, b) => (a % 4) - (b % 4)); ordem.forEach(i => { const im = new Image(); im.onload = () => { im.ok = 1; pinta(); }; im.src = `giro/q${String(i + 1).padStart(3, '0')}.webp`; Q[i] = im; }); };
  function pinta() { let i = Math.round(q); for (let k = 0; k < N; k++) for (const s of [i - k, i + k]) if (Q[s]?.ok) { cx.drawImage(Q[s], 0, 0, 720, 1280); return; } }
  function roda() { q += (alvo - q) * .16; if (Math.abs(alvo - q) < .04) q = alvo; pinta(); if (q !== alvo) requestAnimationFrame(roda); else anda = false; } const vai = v => { alvo = Math.max(0, Math.min(N - 1, v)); rg.value = Math.round(alvo); if (!anda) { anda = true; requestAnimationFrame(roda); } };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { pede(); o.disconnect(); } }, { rootMargin: '90% 0px' }).observe(esp);
  rg.addEventListener('input', () => { mao = true; vai(+rg.value); }); esp.addEventListener('pointerdown', e => { mao = true; px = e.clientX; a0 = alvo; esp.setPointerCapture(e.pointerId); }); esp.addEventListener('pointermove', e => { if (e.buttons) vai(a0 + (e.clientX - px) / esp.clientWidth * N * .8); });

  /* vídeos: só toca o que está à vista */
  const toca = v => { if (calmo) return; v.play().catch(() => {}); }; const ov = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? toca(e.target) : e.target.pause()), { threshold: .2 }); $$('video[data-toca]').forEach(v => ov.observe(v));

  /* serviços: cinco espelhos como dentes de um pente; a secção fica presa e a rolagem abre um de cada vez */
  const serv = $('#servicos'), bs = $$('.espelhos button'), vs = bs.map(b => $('video', b)), dz = $$('.dizeres>div'); let s = -1, avista = false, preso = 0;
  function servico(n) { if (n === s) return; const de = vs[s]; if (de) setTimeout(() => { if (vs[s] !== de) de.pause(); }, 1100); s = n; if (avista) toca(vs[n]); bs.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); dz.forEach((d, i) => d.classList.toggle('agora', i === n)); }
  servico(0); new IntersectionObserver(e => { avista = e[0].isIntersecting; avista ? toca(vs[s]) : vs.forEach(v => v.pause()); }, { threshold: .1 }).observe($('.espelhos'));
  const curso = () => serv.offsetHeight - innerHeight, ativo = () => Math.min(4, Math.floor(lim(-serv.getBoundingClientRect().top / curso()) * 5));
  bs.forEach((b, i) => b.addEventListener('click', () => { preso = performance.now() + 1100; servico(i); scrollBy({ top: serv.getBoundingClientRect().top + (i + .5) / 5 * curso(), behavior: calmo ? 'auto' : 'smooth' }); }));

  /* cachos: a fila é uma madeixa em onda; o pente estica-a onde passa e ela volta ao caracol */
  const onda = $('.onda'), ulo = $('ul', onda), lo = $$('li', onda), cvo = $('canvas', onda), co = cvo.getContext('2d'), M = lo.map(() => ({ y: 0, v: 0 })); let penteX = -1e5, forca = 0, forcaAlvo = 0, ov1 = false, corre = false, desl = 0, deslAlvo = 0, med = null;
  const medeOnda = () => { const w = onda.clientWidth, h = onda.clientHeight, d = Math.min(devicePixelRatio || 1, 2); cvo.width = w * d; cvo.height = h * d; med = { w, h, d, tot: ulo.scrollWidth, amp: w < 821 ? 24 : Math.min(58, w * .036), topo: ulo.offsetTop + lo[0].offsetHeight / 2, xs: lo.map(l => l.offsetLeft + l.offsetWidth / 2), larg: lo[0].offsetWidth, alto: lo[0].offsetHeight }; };
  function ondeia() {
    if (!med) medeOnda(); const { w, h, d, amp, topo: cy, xs, larg, alto } = med; let vivo = Math.abs(forcaAlvo - forca) > .004 || Math.abs(deslAlvo - desl) > .3; forca += (forcaAlvo - forca) * .12; desl += (deslAlvo - desl) * (calmo ? 1 : .14); ulo.style.transform = `translate3d(${desl.toFixed(1)}px,0,0)`;
    const passoX = xs[1] - xs[0], arco = alto * .5 + amp * .45, liso = x => 1 - forca * Math.exp(-(((x - penteX) / (larg * 1.25)) ** 2)), fase = x => Math.PI * (x - desl - xs[0]) / passoX;   // a madeixa passa por cima de um retrato e por baixo do seguinte
    lo.forEach((l, i) => { const m = M[i], a = amp * (i % 2 ? -.5 : .5) * liso(xs[i] + desl); if (calmo) m.y = a; else { m.v = (m.v + (a - m.y) * .085) * .83; m.y += m.v; if (Math.abs(m.v) > .03 || Math.abs(a - m.y) > .1) vivo = true; } l.style.transform = `translate3d(0,${m.y.toFixed(2)}px,0)`; });
    co.setTransform(d, 0, 0, d, 0, 0); co.clearRect(0, 0, w, h); co.lineJoin = 'round';
    for (let k = 0; k < 26; k++) {   // cada fio tem o seu tom, a sua grossura e um pequeno desvio próprio
      const j = (k - 12.5) / 12.5, r = Math.sin(k * 12.9898) * .5 + .5, claro = k % 5 === 2; co.lineWidth = claro ? 1.9 : 1 + r * .7; co.strokeStyle = claro ? `rgba(255,214,176,${.85 - Math.abs(j) * .3})` : `rgba(${214 - r * 60 | 0},${140 - r * 50 | 0},${98 - r * 40 | 0},${.8 - Math.abs(j) * .35})`; co.beginPath();
      for (let x = -20; x <= w + 20; x += 8) { const l = liso(x), f = fase(x), y = cy - Math.cos(f + j * .16) * (arco + j * 9) * l + j * (15 + 9 * l * Math.abs(Math.sin(f))) + (r - .5) * 12 * l * Math.sin(f * 2.3 + k); x < 0 ? co.moveTo(x, y) : co.lineTo(x, y); } co.stroke();
    }
    corre = vivo && ov1; if (corre) requestAnimationFrame(ondeia);
  }
  const mexe = () => { if (ov1 && !corre) { corre = true; requestAnimationFrame(ondeia); } }; new IntersectionObserver(e => { ov1 = e[0].isIntersecting; mexe(); }, { rootMargin: '20% 0px' }).observe(onda); addEventListener('resize', () => { med = null; mexe(); }); addEventListener('load', () => { med = null; mexe(); });
  onda.addEventListener('pointermove', e => { penteX = e.clientX - onda.getBoundingClientRect().left; forcaAlvo = 1; mexe(); }); ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => onda.addEventListener(n, e => { if (n === 'pointerup' && e.pointerType === 'mouse') return; forcaAlvo = 0; mexe(); }));

  /* barbearias */
  const C = {
    arroios: { em: 'em Arroios', rua: 'Rua de Arroios 160C', cp: '1000-160 Lisboa', nota: '5,0 no Google, com 332 avaliações', mapa: 'https://share.google/ZLNlWIoaWBBFpuXTe' },
    oriente: { em: 'no Oriente', rua: 'Rua Nova dos Mercadores 9C', cp: '1990-175 Lisboa', nota: '5,0 no Google, com 156 avaliações', mapa: 'https://share.google/G962QCxoVP48BSajb' },
    estefania: { em: 'na Estefânia', rua: 'Rua de Dona Estefânia 53C', cp: '1150-131 Lisboa', nota: 'Na mesma morada da nossa Academy', mapa: 'https://share.google/Agaq40Emway5lkZuf' } };
  const figs = $$('.fotos figure');
  function casa(u) { const c = C[u]; if (!c) return; $$('.escolha button').forEach(b => b.setAttribute('aria-pressed', b.dataset.u === u)); ['rua', 'cp', 'nota'].forEach(k => $(`[data-c=${k}]`).textContent = c[k]); $('#marcar').textContent = `Marcar ${c.em}`; $('#mapa').href = c.mapa; const de = figs.find(f => f.classList.contains('agora')), para = figs.find(f => f.dataset.u === u); if (de === para) return; figs.forEach(f => f.classList.remove('antes', 'agora')); de.classList.add('antes'); para.classList.add('agora'); penteia(para); }
  $$('.escolha button').forEach(b => b.addEventListener('click', () => casa(b.dataset.u))); $$('[data-ir]').forEach(a => a.addEventListener('click', () => casa(a.dataset.ir)));

  /* rolagem: uma só leitura por quadro */
  const barra = $('#barra'), topo = $('#inicio'), anos = $('.anos'), cenas = $$('.volta,.servicos,.vozes,.duvidas,.fotos,.historia,.cena-c,.academy'); let marcado = false;
  function le() {
    marcado = false; const y = scrollY, h = innerHeight, tot = document.documentElement.scrollHeight - h; barra.classList.toggle('fixa', topo.getBoundingClientRect().bottom < h * .55); barra.style.setProperty('--lido', lim(y / tot).toFixed(4));
    const r = esp.getBoundingClientRect(); if (r.bottom > -h && r.top < h * 2) { const k = lim((h - r.top) / (h * .9)); esp.style.setProperty('--gira', calmo ? 1 : (1 - (1 - k) ** 2).toFixed(3)); if (!mao && Q.length && !calmo) vai(4 + lim((h - r.top) / (h + r.height)) * 27); }
    if (performance.now() > preso) servico(ativo());
    const o = onda.getBoundingClientRect(); if (o.bottom > -200 && o.top < h + 200) { if (!med) medeOnda(); deslAlvo = -lim((h - o.top) / (h + o.height)) * Math.max(0, med.tot - med.w); mexe(); }
    if (!calmo) { cenas.forEach(c => { const b = c.getBoundingClientRect(); if (b.bottom > -200 && b.top < h + 200) c.style.setProperty('--anda', lim((h - b.top) / (h + b.height)).toFixed(4)); }); const a = anos.getBoundingClientRect(); anos.style.setProperty('--tempo', lim((h * .92 - a.top) / (h * .5)).toFixed(3)); }
  }
  const pedeLe = () => { if (!marcado) { marcado = true; requestAnimationFrame(le); } }; addEventListener('scroll', pedeLe, { passive: true }); addEventListener('resize', pedeLe); le();
})();

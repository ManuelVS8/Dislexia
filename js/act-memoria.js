/* ==========================================================
   Bloque 8 · Memoria y orden
   Memoria secuencial visual y auditiva, orden alfabético.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D;
  const reg = a => M.registrar(Object.assign({ bloque: 'memoria' }, a));
  const ABC = 'abcdefghijklmnñopqrstuvwxyz'.split('');

  /* 1. Serie de letras */
  reg({
    id: 'serie-letras', nombre: 'Serie de letras', emoji: '🔡',
    desc: 'Memoria visual secuencial: ver una serie de letras unos segundos y reproducirla en el mismo orden.',
    consigna: 'Mira la serie, recuérdala y ponla en el mismo orden.',
    gen(n) {
      const largo = [0, 3, 4, 5, 6][n];
      const base = L.azar() < 0.5 ? ['b', 'd', 'p', 'q', 'm', 'n', 'u'] : 'abcdefgilmnoprstu'.split('');
      const serie = L.varios(base, largo);
      return { vista: 'secuencia', enunciado: 'Pulsa para ver la serie', serie, ms: 1200 + largo * 500, extra: n >= 3 ? L.varios(base.filter(x => !serie.includes(x)), 1) : [], clave: serie.join('') };
    }
  });

  /* 2. Serie de dibujos */
  reg({
    id: 'serie-dibujos', nombre: 'Serie de dibujos', emoji: '🖼️',
    desc: 'Memoria visual secuencial con dibujos (útil también en 1.º antes de dominar las letras).',
    consigna: 'Mira los dibujos, recuérdalos y ponlos en orden.',
    gen(n) {
      const largo = [0, 3, 4, 5, 6][n];
      const serie = L.varios(D.dibujos, largo).map(d => d.e);
      return { vista: 'secuencia', emoji: true, enunciado: 'Pulsa para ver la serie', serie, ms: 1500 + largo * 600, extra: n >= 3 ? [L.uno(D.dibujos).e] : [], clave: serie.join('') };
    }
  });

  /* 3. Memoria auditiva */
  reg({
    id: 'memoria-oido', nombre: '¿Qué has oído?', emoji: '👂',
    desc: 'Memoria auditiva secuencial: oír una serie de palabras o sílabas y reconocer la serie en el mismo orden.',
    consigna: 'Escucha la serie y elige la que es igual, en el mismo orden.',
    gen(n) {
      const largo = [0, 3, 3, 4, 5][n];
      const usarSil = n >= 3 && L.azar() < 0.5;
      let serie;
      if (usarSil) serie = L.varios(['pa', 'ma', 'lo', 'su', 'te', 'ni', 'bo', 'da', 'fe', 'ri', 'tu', 'ca'], largo);
      else serie = L.varios(D.buscar({ maxSil: 2, conDibujo: true }), largo);
      const swap = s => { const c = s.slice(); const i = L.ent(0, c.length - 2); [c[i], c[i + 1]] = [c[i + 1], c[i]]; return c; };
      const cambia = s => { const c = s.slice(); c[L.ent(0, c.length - 1)] = usarSil ? L.uno(['po', 'me', 'la', 'si', 'to', 'nu']) : L.uno(D.buscar({ maxSil: 2, conDibujo: true })); return c; };
      const fmt = s => usarSil ? s.join(' · ') : s.map(w => H.dib(w)).join(' ');
      const ops = [{ txt: fmt(serie), ok: true }, { txt: fmt(swap(serie)), ok: false }, { txt: fmt(cambia(serie)), ok: false }];
      if (L.unicos(ops.map(o => o.txt)).length < 3) return null;
      return {
        enunciado: 'Elige la serie que has oído', estimulo: { oir: serie.join(', ') }, voz: serie.join(', '),
        opciones: L.mezclar(ops).map(o => usarSil ? o : { html: `<span class="emo serie-emo">${o.txt}</span>`, ok: o.ok }), crudo: true, opcClase: 'una-col', clave: serie.join()
      };
    }
  });

  /* 4. ¿Qué letra falta? (abecedario) */
  reg({
    id: 'abecedario', nombre: 'El abecedario', emoji: '🔤',
    desc: 'Secuencia del abecedario: completar la letra que falta (base para el orden alfabético y el uso del diccionario).',
    consigna: '¿Qué letra falta en la serie del abecedario?',
    gen(n) {
      const largo = n <= 2 ? 4 : 5;
      const i = L.ent(0, ABC.length - largo);
      const serie = ABC.slice(i, i + largo);
      const hueco = n === 1 ? largo - 1 : L.ent(1, largo - 1);
      const ok = serie[hueco];
      const dis = L.mezclar(L.unicos([ABC[i + largo], ABC[i - 1], ABC[i + largo + 1], ABC[i - 2]].concat(L.varios(ABC, 6)))).filter(x => x && x !== ok && !serie.includes(x)).slice(0, 2);
      return {
        enunciado: '¿Qué letra falta?', estimulo: { texto: serie.map((x, k) => k === hueco ? '_' : x).join('  '), crudo: true, grande: true },
        opciones: H.opcTexto(ok, dis), crudo: true, clave: serie.join() + hueco
      };
    }
  });

  /* 5. Orden alfabético */
  reg({
    id: 'orden-alfabetico', nombre: 'Orden alfabético', emoji: '📇',
    desc: 'Ordenar palabras alfabéticamente. En el nivel 4 empiezan por la misma letra y hay que mirar la segunda.',
    consigna: 'Ordena las palabras como en el diccionario.',
    gen(n, ses) {
      const k = [0, 3, 3, 4, 4][n];
      let ws;
      if (n === 4) {
        const ini = L.uno('bcmpst'.split(''));
        const porSegunda = {};
        L.mezclar(D.lexico.filter(w => w[0] === ini && w.length <= 9)).forEach(w => { if (!porSegunda[w[1]]) porSegunda[w[1]] = w; });
        ws = L.varios(Object.values(porSegunda), k);
      } else {
        const porInicial = {};
        L.mezclar(D.buscar(Object.assign({}, D.filtroNivel(n)))).forEach(w => { const c = L.quitarTildes(w[0]); if (!porInicial[c]) porInicial[c] = w; });
        ws = L.varios(Object.values(porInicial), k);
      }
      ws = L.unicos(ws);
      if (ws.length < k || new Set(ws.map(w => n === 4 ? w.slice(0, 2) : w[0])).size < k) return null;
      const orden = ws.slice().sort((a, b) => a.localeCompare(b, 'es'));
      return { vista: 'ordenar', enunciado: 'Ordénalas como en el diccionario', piezas: L.mezclar(ws), solucion: orden, unir: ' ', clave: orden.join(), pista: n === 4 ? 'Todas empiezan igual: mira la segunda letra.' : 'Fíjate en la primera letra.' };
    }
  });

  /* 6. Parejas sílaba-dibujo */
  reg({
    id: 'parejas-silaba', nombre: 'Parejas de sílabas', emoji: '🧠',
    desc: 'Memoria y conciencia silábica: emparejar cada dibujo con la sílaba por la que empieza.',
    consigna: 'Empareja cada dibujo con su primera sílaba.',
    items: 3,
    gen(n, ses) {
      const nPares = [0, 4, 5, 6, 8][n];
      const ws = [];
      const vistas = new Set();
      for (const w of L.mezclar(D.buscar({ conDibujo: true }))) {
        const s = L.quitarTildes(L.silabas(w)[0]);
        if (vistas.has(s)) continue; vistas.add(s); ws.push(w);
        if (ws.length >= nPares) break;
      }
      return { vista: 'parejas', enunciado: 'Dibujo y primera sílaba', pares: ws.map(w => [{ e: H.dib(w), voz: w }, { t: L.silabas(w)[0], voz: L.silabas(w)[0] }]), clave: ws.join() };
    }
  });
})(window.DX);

/* ==========================================================
   Bloque 7 · Escribir bien (ortografía y escritura)
   Dictado, construcción de palabras, separar palabras,
   reglas ortográficas y caza de errores.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D;
  const reg = a => M.registrar(Object.assign({ bloque: 'orto' }, a));
  const ABC = 'abcdefghijlmnñopqrstuvxyz'.split('');
  const PARECIDA = { b: ['d', 'p', 'v'], d: ['b', 'p', 't'], p: ['q', 'b', 'd'], q: ['p', 'g'], m: ['n', 'ñ'], n: ['m', 'u', 'ñ'], u: ['n', 'v'], a: ['o', 'e'], o: ['a', 'u'], e: ['a', 'i'], i: ['l', 'e'], l: ['i', 'r'], f: ['t'], t: ['f', 'd'], r: ['l', 'n'], s: ['z', 'c'], z: ['s', 'c'], c: ['z', 'q', 'k'], g: ['j', 'q'], j: ['g'], v: ['b', 'u'], ñ: ['n', 'm'], h: ['n'], ll: ['y', 'l'], y: ['ll', 'i'], ch: ['c', 'h'], rr: ['r'], x: ['s'] };

  /* Letras sueltas de una palabra, respetando ch, ll, rr, qu */
  function grafemas(w) {
    return w.match(/ch|ll|rr|qu|[a-záéíóúüñ]/g) || [];
  }

  /* 1. Dictado con fichas */
  reg({
    id: 'dictado-fichas', nombre: 'Dictado con fichas', emoji: '🔠',
    desc: 'Escritura de palabras dictadas con fichas de letras. Incluye letras de más parecidas (b/d, m/n…) para trabajar la atención a cada letra.',
    consigna: 'Escucha la palabra y escríbela con las fichas.',
    gen(n, ses) {
      const w = H.palabras(ses, { conDibujo: n <= 2, maxLen: n <= 2 ? 6 : 9 }, 1)[0];
      if (!w) return null;
      const g = grafemas(w);
      const extra = L.unicos(g.flatMap(x => PARECIDA[L.quitarTildes(x)] || [])).filter(x => !g.includes(x));
      const fichas = L.mezclar(g.concat(L.varios(extra, n <= 1 ? 1 : n === 2 ? 2 : 3)));
      return { vista: 'construir', enunciado: 'Escribe lo que oyes', estimulo: { emoji: H.dib(w), oir: w }, voz: w, solucion: g, fichas, palabra: w, clave: w, trasAcierto: w };
    }
  });

  /* 2. Dictado con teclado */
  reg({
    id: 'dictado-teclado', nombre: 'Dictado', emoji: '⌨️',
    desc: 'Dictado de palabras con el teclado. Una tilde olvidada se acepta pero se avisa. Niveles 3 y 4 sin dibujo de apoyo.',
    consigna: 'Escucha la palabra y escríbela.',
    gen(n, ses) {
      const w = H.palabras(ses, { conDibujo: n <= 2 }, 1)[0];
      if (!w) return null;
      return { vista: 'teclado', enunciado: 'Escribe lo que oyes', estimulo: { emoji: n <= 2 ? H.dib(w) : null, oir: w }, voz: w, solucion: w, palabra: w, clave: w };
    }
  });

  /* 3. Separa las palabras */
  reg({
    id: 'separar-palabras', nombre: 'Separa las palabras', emoji: '✂️',
    desc: 'Segmentación léxica: separar una frase escrita sin espacios (unión y fragmentación de palabras, error frecuente).',
    consigna: 'Las palabras se han pegado. Toca entre las letras para separarlas.',
    gen(n) {
      const fr = L.uno(D.frases.filter(f => f.nivel === Math.min(n, 3) || (n === 4 && f.nivel >= 3)));
      if (!fr) return null;
      const palabras = fr.completa.replace(/[.,;:!?¡¿«»]/g, '').toLowerCase().split(' ');
      if (palabras.length > (n <= 2 ? 6 : 9)) return null;
      return { vista: 'separar', enunciado: 'Separa las palabras', palabras, clave: fr.completa, voz: n <= 2 ? fr.completa : null, estimulo: { oir: fr.completa } };
    }
  });

  /* 4. La letra que falta */
  reg({
    id: 'letra-falta', nombre: 'La letra que falta', emoji: '🕳️',
    desc: 'Completar la palabra con la letra que falta, entre letras parecidas visual o auditivamente.',
    consigna: '¿Qué letra falta?',
    gen(n, ses) {
      const w = H.palabras(ses, { conDibujo: n <= 2 }, 1)[0];
      if (!w) return null;
      const g = grafemas(w);
      const cand = g.map((x, i) => i).filter(i => PARECIDA[L.quitarTildes(g[i])] && g[i] !== 'qu');
      if (!cand.length) return null;
      const i = L.uno(cand);
      const ok = g[i];
      const dis = L.unicos((PARECIDA[L.quitarTildes(ok)] || []).concat(L.varios(ABC, 2))).filter(x => x !== ok && x !== L.quitarTildes(ok)).slice(0, H.nOpciones(n) - 1);
      const conHueco = g.map((x, k) => k === i ? '_' : x).join('');
      return { enunciado: '¿Qué letra falta?', estimulo: { emoji: H.dib(w), texto: conHueco, crudo: true, grande: true, oir: w }, voz: n <= 1 ? w : null, opciones: H.opcTexto(ok, dis), crudo: true, palabra: w, clave: w + i, trasAcierto: w };
    }
  });

  /* 5-12. Reglas ortográficas (fábrica) */
  function regla(o) {
    reg({
      id: o.id, nombre: o.nombre, emoji: o.emoji, desc: o.desc, consigna: o.consigna,
      gen(n, ses) {
        const pool = D.lexico.filter(w => o.re.test(w) && (!o.filtro || o.filtro(w)));
        const usables = pool.filter(w => !ses.usadas.has(w));
        const conDib = usables.filter(w => D.porPalabra[w]);
        let w = n <= 2 && conDib.length && L.azar() < 0.8 ? L.uno(conDib) : L.uno(usables.length ? usables : pool);
        if (!w) return null;
        ses.usadas.add(w);
        const re = new RegExp(o.re.source, 'g');
        const ms = [...w.matchAll(re)];
        const m = L.uno(ms);
        const ok = m[1] != null ? m[1] : m[0];
        const ini = m.index + (m[0].indexOf(ok) >= 0 ? m[0].indexOf(ok) : 0);
        const hueco = w.slice(0, ini) + '_' + w.slice(ini + ok.length);
        const opciones = o.opciones.map(x => ({ txt: x === '' ? '(nada)' : x, ok: x === ok, html: x === '' ? '<span class="nada">sin letra</span>' : null }));
        if (!opciones.some(x => x.ok)) return null;
        return {
          enunciado: o.pregunta || '¿Qué letra va en el hueco?', estimulo: { emoji: H.dib(w), texto: hueco, crudo: true, grande: true, oir: w }, voz: w,
          opciones: opciones.map(x => x.html ? { html: x.html, ok: x.ok } : { txt: x.txt, ok: x.ok }), crudo: true,
          palabra: w, clave: w + ini, trasAcierto: w, trasFallo: 'Se escribe ' + w
        };
      }
    });
  }
  regla({ id: 'orto-bv', nombre: 'b o v', emoji: '🐝', re: /[bv]/, opciones: ['b', 'v'], desc: 'Ortografía de b y v (suenan igual).', consigna: '¿Se escribe con b o con v?' });
  regla({ id: 'orto-gj', nombre: 'g o j', emoji: '🦒', re: /([gj])(?=[eiéí])/, opciones: ['g', 'j'], desc: 'Ortografía de ge/gi frente a je/ji.', consigna: '¿Se escribe con g o con j?' });
  regla({ id: 'orto-gu', nombre: 'g, gu o gü', emoji: '🐧', re: /(gü|gu|g)(?=[eiéí])/, opciones: ['g', 'gu', 'gü'], desc: 'Sonido suave de g ante e, i (gue, gui) y diéresis (güe, güi).', consigna: '¿Qué va en el hueco: g, gu o gü?' });
  regla({ id: 'orto-cqk', nombre: 'c, qu o k', emoji: '🥝', re: /(qu|k|c(?=[aouáóúlr]))/, opciones: ['c', 'qu', 'k'], desc: 'Sonido /k/: ca, co, cu; que, qui; y la k de algunas palabras.', consigna: '¿Qué va en el hueco: c, qu o k?' });
  regla({ id: 'orto-czs', nombre: 'c, z o s', emoji: '🦓', re: /(c(?=[eiéí])|z|s)/, opciones: ['c', 'z', 's'], desc: 'Ortografía de ce/ci, za/zo/zu y s. En zonas de seseo y ceceo suenan igual: es pura ortografía visual.', consigna: '¿Qué va en el hueco: c, z o s?' });
  regla({ id: 'orto-rrr', nombre: 'r o rr', emoji: '🐶', re: /(?:^|(?<=[aeiouáéíóú]))(rr|r)(?=[aeiouáéíóú])/, opciones: ['r', 'rr'], desc: 'Sonido suave y fuerte de la r. Al principio de palabra siempre se escribe una sola r.', consigna: '¿Una r o dos?' });
  regla({ id: 'orto-lly', nombre: 'll o y', emoji: '🔑', re: /(ll|y)(?=[aeiouáéíóú])/, opciones: ['ll', 'y'], desc: 'Ortografía de ll e y (suenan igual en Andalucía).', consigna: '¿Se escribe con ll o con y?' });
  regla({ id: 'orto-h', nombre: 'Con h o sin h', emoji: '🥚', re: /(^h|^(?=[aeiouáéíóú]))/, opciones: ['h', ''], desc: 'La h no suena: hay que recordar qué palabras la llevan al principio.', consigna: '¿Lleva h al principio?', pregunta: '¿Lleva h al principio?' });
  regla({ id: 'orto-mn', nombre: 'm o n', emoji: '🥁', re: /([mn])(?=[bpvtdcfgsjzlr])/, opciones: ['m', 'n'], desc: 'Antes de p y b se escribe m; antes del resto de consonantes, n.', consigna: '¿m o n? Recuerda: antes de p y b va m.' });

  /* 13. Caza el error en la frase */
  reg({
    id: 'caza-error', nombre: 'Caza el error', emoji: '🐞',
    desc: 'Autocorrección: encontrar la palabra mal escrita en una frase (errores típicos: inversiones, espejos, omisiones).',
    consigna: 'Hay una palabra mal escrita. ¡Encuéntrala!',
    gen(n) {
      const fr = L.uno(D.frases.filter(f => f.nivel === Math.min(n, 4) || (n === 4 && f.nivel >= 3)));
      if (!fr) return null;
      const pal = fr.completa.split(' ');
      const cand = pal.map((p, i) => i).filter(i => pal[i].replace(/[.,]/g, '').length >= 3);
      const i = L.uno(cand);
      const limpia = pal[i].replace(/[.,]/g, '');
      const mal = L.erroresTipicos(limpia.toLowerCase(), 4).filter(x => !L.existe(x))[0];
      if (!mal) return null;
      const malConMayus = /^[A-ZÁÉÍÓÚ]/.test(limpia) ? L.capital(mal) : mal;
      const ops = pal.map((p, k) => ({ txt: k === i ? p.replace(limpia, malConMayus) : p, ok: k === i }));
      return { enunciado: 'Toca la palabra mal escrita', opciones: ops, opcClase: 'frase-botones', clave: fr.completa + i, trasFallo: 'Se escribe ' + limpia, trasAcierto: 'Se escribe ' + limpia };
    }
  });
})(window.DX);

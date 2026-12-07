/* ==========================================================
   Bloque 3 · Taller de sílabas
   Sílabas directas, inversas y trabadas; completar y ordenar.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D;
  const reg = a => M.registrar(Object.assign({ bloque: 'silabas' }, a));
  const VOC = ['a', 'e', 'i', 'o', 'u'];
  const CONS = ['b', 'c', 'd', 'f', 'g', 'j', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'ch', 'll', 'ñ'];
  const ESP = ['ca', 'co', 'cu', 'que', 'qui', 'ga', 'go', 'gu', 'gue', 'gui', 'ce', 'ci', 'ge', 'gi', 'cha', 'che', 'chi', 'cho', 'chu', 'lla', 'lle', 'llo', 'ña', 'ño', 'rra', 'rro'];
  const TRAB = ['pl', 'pr', 'bl', 'br', 'fl', 'fr', 'gl', 'gr', 'cl', 'cr', 'dr', 'tr'];

  function directa(dificil) {
    if (dificil && L.azar() < 0.5) return L.uno(ESP);
    let c = L.uno(CONS.filter(x => x.length === 1 && !'cg'.includes(x)));
    return c + L.uno(VOC);
  }
  /* Distractores de sílaba parecida: cambiar consonante o vocal, invertir */
  function parecidas(s, n) {
    const out = new Set();
    const est = L.estructura(s);
    const v = (s.match(/[aeiou]/) || ['a'])[0];
    if (est === 'CV') {
      const c = s.match(/^(ch|ll|rr|qu|gu(?=[eiéí])|[^aeiouáéíóúü]*)/)[0];
      const nuc = s.slice(c.length);
      if (nuc.length > 1) { // diptongo (nie, cua): cambiar ataque o vocal fuerte
        const sim = { b: 'd', d: 'b', p: 'b', m: 'n', n: 'm', t: 'd', f: 't', l: 'r', r: 'l', s: 'z', j: 'g', g: 'j', c: 'g', v: 'f', ñ: 'n' };
        if (sim[c]) out.add(sim[c] + nuc);
        out.add(L.uno(['b', 'd', 'm', 'p', 't', 'l'].filter(x => x !== c)) + nuc);
        out.add(c + nuc.replace(/[aeo]/, x => L.uno(['a', 'e', 'o'].filter(y => y !== x))));
        out.delete(s);
        return L.mezclar([...out].filter(x => x && x !== s && !L.malsonante(x))).slice(0, n);
      }
      out.add(c + L.uno(VOC.filter(x => x !== v)));
      const sim = { b: 'd', d: 'b', p: 'b', m: 'n', n: 'm', t: 'd', f: 't', l: 'r', r: 'l', s: 'z', ch: 'll', ll: 'ch', j: 'g', g: 'j', c: 'qu', ñ: 'n', v: 'f' };
      if (sim[c]) out.add(sim[c] + v);
      out.add(v + c.slice(-1));
      out.add(L.uno(CONS.filter(x => x.length === 1 && x !== c && !'cgq'.includes(x))) + v);
    } else if (est === 'VC') { out.add(s[1] + s[0]); out.add(s[0] + L.uno(['n', 's', 'l', 'r'].filter(x => x !== s[1]))); out.add(L.uno(VOC.filter(x => x !== s[0])) + s[1]); }
    else if (/^CCV/.test(est)) { out.add(s[0] + s[2] + s[1] + s.slice(3)); out.add(s[0] + s.slice(2)); out.add(s[1] + s.slice(2)); out.add(s[0] + (s[1] === 'r' ? 'l' : 'r') + s.slice(2)); }
    else if (est === 'CVC') { out.add(s[0] + s[2] + s[1]); out.add(s.slice(0, 2)); out.add(s[1] + s[2]); out.add(s[0] + s[1] + L.uno(['n', 's', 'l', 'r'].filter(x => x !== s[2]))); }
    else { out.add(s.split('').reverse().join('')); out.add(s.slice(0, -1)); }
    out.delete(s);
    return L.mezclar([...out].filter(x => x && !L.malsonante(x) && !/^q[^u]|^qu[aou]|^guo|^z[ei]|[hñ]$|^rr|^[^aeiou]$/.test(x))).slice(0, n);
  }

  /* 1. Escucha la sílaba (directas) */
  reg({
    id: 'oir-silaba', nombre: 'Escucha la sílaba', emoji: '🎧',
    desc: 'Correspondencia sonido-grafía en sílabas directas: oír y elegir la sílaba escrita. Nivel 2 con ch, ll, ñ, que, gui…',
    consigna: 'Escucha la sílaba y tócala.',
    gen(n) {
      const coda = () => L.uno(['n', 's', 'l', 'r']);
      const s = n === 1 ? directa(false) : n === 2 ? directa(true) : n === 3 ? (L.azar() < 0.5 ? L.uno(VOC) + coda() : directa(false) + coda()) : (L.uno(TRAB) + L.uno(VOC));
      const dis = parecidas(s, H.nOpciones(n) - 1);
      if (dis.length < 2) return null;
      return { enunciado: 'Toca la sílaba que oyes', estimulo: { oir: s }, voz: s, opciones: H.opcTexto(s, dis), crudo: true, clave: s };
    }
  });

  /* 2. Sílabas inversas (al / la) */
  reg({
    id: 'inversas', nombre: 'Al y la', emoji: '↔️',
    desc: 'Sílabas inversas (vocal + consonante) frente a directas: al/la, es/se, on/no. Nivel 3-4 dentro de palabras.',
    consigna: 'Escucha con atención: ¿qué va primero, la vocal o la consonante?',
    gen(n, ses) {
      if (n <= 2) {
        const v = L.uno(VOC), c = L.uno(n === 1 ? ['l', 's', 'n'] : ['l', 's', 'n', 'r', 'm']);
        const inv = v + c, dir = c + v;
        const ok = L.azar() < 0.5 ? inv : dir;
        const ops = [inv, dir].concat(n === 2 ? [v + L.uno(['l', 's', 'n', 'r'].filter(x => x !== c))] : []);
        return { enunciado: 'Toca lo que oyes', estimulo: { oir: ok }, voz: ok, opciones: H.opcTexto(ok, L.unicos(ops).filter(x => x !== ok)), crudo: true, clave: ok + n };
      }
      const w = H.palabras(ses, { tipo: n === 3 ? 'inversa' : 'mixta' }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const dis = L.erroresTipicos(w, 6).filter(x => x.length === w.length);
      if (dis.length < 2) return null;
      return { enunciado: 'Toca la palabra que oyes', estimulo: { emoji: H.dib(w), oir: w }, voz: w, opciones: H.opcTexto(w, dis.slice(0, 3)), palabra: w, clave: w };
    }
  });

  /* 3. Sílabas trabadas (pla / pal) */
  reg({
    id: 'trabadas', nombre: 'Sílabas trabadas', emoji: '🔒',
    desc: 'Sílabas con dos consonantes seguidas (pl, br, tr…): distinguir pla/pal/pa. Nivel 3-4 dentro de palabras.',
    consigna: 'Escucha la sílaba trabada y tócala.',
    gen(n, ses) {
      if (n <= 2) {
        const g = L.uno(n === 1 ? ['pl', 'pr', 'bl', 'br', 'tr', 'fl', 'fr'] : TRAB);
        const s = g + L.uno(VOC);
        return { enunciado: 'Toca la sílaba que oyes', estimulo: { oir: s }, voz: s, opciones: H.opcTexto(s, parecidas(s, n === 1 ? 2 : 3)), crudo: true, clave: s };
      }
      const w = H.palabras(ses, { tipo: 'trabada', conDibujo: n === 3 }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const dis = L.erroresTipicos(w, 6);
      return { enunciado: 'Toca la palabra que oyes', estimulo: { emoji: H.dib(w), oir: w }, voz: w, opciones: H.opcTexto(w, dis.slice(0, 3)), palabra: w, clave: w };
    }
  });

  /* 4. Completa con la sílaba que falta */
  reg({
    id: 'completar-silaba', nombre: 'Falta una sílaba', emoji: '🧷',
    desc: 'Completar la palabra con la sílaba que falta, con apoyo de dibujo y voz.',
    consigna: 'Mira el dibujo. ¿Qué sílaba falta?',
    gen(n, ses) {
      const w = H.palabras(ses, { conDibujo: n <= 3, minSil: 2 }, 1)[0];
      if (!w) return null;
      const s = L.silabas(w);
      const pos = n === 1 ? 0 : L.ent(0, s.length - 1);
      const ok = s[pos];
      const dis = parecidas(L.quitarTildes(ok), H.nOpciones(n) - 1).map(x => /[áéíóú]/.test(ok) ? x.replace(/[aeiou]/, c => ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }[c])) : x);
      if (dis.length < 2) return null;
      return {
        enunciado: '¿Qué sílaba falta?', estimulo: { emoji: H.dib(w), cajas: s.map((x, i) => i === pos ? '' : x), oir: w }, voz: n <= 2 ? w : null,
        opciones: H.opcTexto(ok, dis), crudo: true, palabra: w, clave: w + pos, trasAcierto: w
      };
    }
  });

  /* 5. Ordena las sílabas */
  reg({
    id: 'ordenar-silabas', nombre: 'Ordena las sílabas', emoji: '🧱',
    desc: 'Formar la palabra ordenando sus sílabas desordenadas. Desde el nivel 3 hay una sílaba de más.',
    consigna: 'Ordena las sílabas para formar la palabra del dibujo.',
    gen(n, ses) {
      const rango = [null, [2], [2, 3], [3], [3, 4, 5]][n];
      const w = H.palabras(ses, { conDibujo: n <= 3, silabas: rango }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const s = L.silabas(w);
      let piezas = L.mezclar(s);
      if (piezas.join('') === s.join('')) piezas = piezas.slice().reverse();
      if (n >= 3) piezas = L.mezclar(piezas.concat(parecidas(L.quitarTildes(L.uno(s)), 1)));
      return {
        vista: 'ordenar', enunciado: 'Ordena las sílabas', estimulo: { emoji: H.dib(w), oir: n <= 2 ? w : null }, voz: n <= 1 ? w : null,
        piezas, solucion: s, unir: '', vozPieza: true, palabra: w, clave: w, trasAcierto: w,
        validar: r => r === s.join('')
      };
    }
  });

  /* 6. Lotería de sílabas */
  reg({
    id: 'loteria', nombre: 'Lotería de sílabas', emoji: '🎰',
    desc: 'Tablero de sílabas: oír una sílaba y encontrarla entre muchas (velocidad de reconocimiento).',
    consigna: 'Escucha la sílaba y búscala en el tablero.',
    gen(n) {
      const gen = () => n === 1 ? directa(false) : n === 2 ? directa(true) : n === 3 ? (L.azar() < 0.5 ? L.uno(VOC) + L.uno(['n', 's', 'l', 'r']) : directa(true)) : L.uno(TRAB) + L.uno(VOC);
      const ok = gen();
      const tab = new Set([ok]);
      parecidas(ok, 3).forEach(x => tab.add(x));
      let g = 0;
      while (tab.size < (n <= 2 ? 6 : 8) && g++ < 50) tab.add(gen());
      return { enunciado: 'Busca en el tablero', estimulo: { oir: ok }, voz: ok, opciones: H.opcTexto(ok, [...tab].filter(x => x !== ok)), opcClase: 'tablero', crudo: true, clave: ok };
    }
  });

  /* 7. La sílaba intrusa */
  reg({
    id: 'silaba-intrusa', nombre: 'Sílaba intrusa', emoji: '🙈',
    desc: 'Análisis silábico: descubrir qué sílaba no pertenece a la palabra.',
    consigna: 'Una de estas sílabas no es de la palabra. ¿Cuál sobra?',
    gen(n, ses) {
      const w = H.palabras(ses, { minSil: n <= 2 ? 2 : 3, conDibujo: n <= 2 }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const s = L.unicos(L.silabas(w));
      const intrusa = parecidas(L.quitarTildes(L.uno(s)), 3).find(x => !s.map(L.quitarTildes).includes(x));
      if (!intrusa) return null;
      const ops = L.mezclar(s.map(x => ({ txt: x, ok: false })).concat([{ txt: intrusa, ok: true }]));
      return { enunciado: `¿Qué sílaba no es de «${w}»?`, enunciadoVoz: `¿Qué sílaba no es de ${w}?`, estimulo: { emoji: H.dib(w), oir: w }, voz: w, opciones: ops, crudo: true, palabra: w, clave: w };
    }
  });
})(window.DX);

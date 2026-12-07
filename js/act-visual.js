/* ==========================================================
   Bloque 2 · Ojo de lince (discriminación visual de letras)
   Letras en espejo (b d p q), letras parecidas e inversiones.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D;
  const reg = a => M.registrar(Object.assign({ bloque: 'visual' }, a));

  /* Familias de letras confundibles. El plan del alumno puede priorizar una. */
  const FAMILIAS = [
    { id: 'bdpq', letras: ['b', 'd', 'p'], nombre: 'b d p q' },
    { id: 'mn', letras: ['m', 'n', 'ñ'], nombre: 'm n ñ' },
    { id: 'un', letras: ['u', 'n'], nombre: 'u n' },
    { id: 'ft', letras: ['f', 't', 'l'], nombre: 'f t l' },
    { id: 'ao', letras: ['a', 'o', 'e'], nombre: 'a o e' },
    { id: 'ce', letras: ['c', 'e', 'o'], nombre: 'c e o' },
    { id: 'hn', letras: ['h', 'n', 'b'], nombre: 'h n b' }
  ];
  function familia(ses) {
    const foco = ses.letras || [];
    const f = FAMILIAS.find(f => f.letras.some(l => foco.includes(l)));
    if (f && L.azar() < 0.75) return f;
    return L.azar() < 0.55 ? FAMILIAS[0] : L.uno(FAMILIAS);
  }
  const VOC = ['a', 'e', 'i', 'o', 'u'];

  /* 1. Oír y elegir la sílaba (b/d/p/q y otras parecidas) */
  reg({
    id: 'espejo-silaba', nombre: 'Letras espejo', emoji: '🪞',
    desc: 'Discriminar sílabas con letras en espejo o parecidas (ba/da/pa, ma/na…). Nivel 3 con sílabas trabadas y nivel 4 con palabras.',
    consigna: 'Escucha y toca lo que has oído.',
    gen(n, ses) {
      const f = familia(ses);
      // familias para escuchar: grupos de consonantes o de vocales
      const OIDO = [
        { id: 'bdpq', c: ['b', 'd', 'p'] }, { id: 'mn', c: ['m', 'n', 'ñ'] }, { id: 'ft', c: ['f', 't', 'l'] },
        { id: 'un', v: ['u', 'o'] }, { id: 'ao', v: ['a', 'o', 'e'] }, { id: 'ce', v: ['e', 'o', 'a'] }, { id: 'hn', c: ['b', 'd', 'n'] }
      ];
      const g = OIDO.find(x => x.id === f.id) || OIDO[0];
      if (n <= 2) {
        let ops;
        if (g.c) { const v = L.uno(VOC); ops = g.c.map(c => c + v); if (n === 2) ops.push(v + (g.c[0] === 'ñ' ? 'n' : g.c[0])); }
        else { const c = L.uno(['p', 'm', 's', 't', 'l', 'b', 'd']); ops = g.v.map(v => c + v); if (n === 2) ops.push(g.v[0] + c); }
        ops = L.unicos(ops);
        const ok = L.uno(ops);
        return { enunciado: 'Toca lo que oyes', estimulo: { oir: ok }, voz: ok, opciones: H.opcTexto(ok, ops.filter(x => x !== ok)), crudo: true, clave: ok + ops.join() };
      }
      if (n === 3) {
        const v = L.uno(VOC);
        const liq = L.uno(['r', 'l']);
        const base = liq === 'l' ? ['b', 'p', 'f'] : (g.id === 'ft' ? ['f', 't', 'p'] : ['b', 'd', 'p']);
        const ops = base.map(c => c + liq + v);
        const ok = L.uno(ops);
        return { enunciado: 'Toca lo que oyes', estimulo: { oir: ok }, voz: ok, opciones: H.opcTexto(ok, ops.filter(x => x !== ok).concat([ok[0] + v + liq])), crudo: true, clave: ok };
      }
      const w = H.palabras(ses, { letras: f.letras }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const dis = L.erroresTipicos(w, 6).filter(x => /[bdpqmnñuftlaeoch]/.test(x));
      return { enunciado: 'Toca la palabra que oyes', estimulo: { oir: w }, voz: w, opciones: H.opcTexto(w, dis.slice(0, 3)), palabra: w, clave: w };
    }
  });

  /* 2. Buscar todas las letras / sílabas / palabras iguales */
  reg({
    id: 'buscar-letra', nombre: 'Caza letras', emoji: '🎯',
    desc: 'Atención y discriminación visual: encontrar todas las apariciones del modelo entre elementos parecidos (matrices tipo cancelación).',
    consigna: 'Busca y toca todas las que sean iguales al modelo.',
    items: 5,
    gen(n, ses) {
      const f = familia(ses);
      let obj, parecidos, celdas = n === 1 ? 16 : n === 2 ? 24 : 24, cols = n === 1 ? 4 : 6;
      if (n <= 2) {
        obj = L.uno(f.letras);
        parecidos = f.letras.filter(x => x !== obj).concat(f.id === 'bdpq' ? ['q'] : []);
      } else if (n === 3) {
        const v = L.uno(VOC);
        const cons = f.letras.filter(l => !VOC.includes(l));
        const c = cons.length ? L.uno(cons) : 'p';
        obj = c + v;
        parecidos = L.unicos(f.letras.filter(l => !VOC.includes(l)).map(x => x + v).concat([v + c, c + L.uno(VOC.filter(x => x !== v))])).filter(x => x !== obj && !/^q/.test(x));
        cols = 6;
      } else {
        const w = H.palabras(ses, { maxSil: 2, minSil: 2 }, 1, { sinNivel: true })[0];
        obj = L.quitarTildes(w);
        parecidos = L.erroresTipicos(obj, 6);
        if (parecidos.length < 2) return null;
        celdas = 16; cols = 4;
      }
      const nObj = n === 1 ? 5 : n === 2 ? 7 : 6;
      const lista = [];
      for (let k = 0; k < nObj; k++) lista.push({ txt: obj, ok: true });
      while (lista.length < celdas) lista.push({ txt: L.uno(parecidos), ok: false });
      return { vista: 'buscar', enunciado: 'Toca todas las iguales a:', estimulo: { texto: obj, crudo: true, grande: true }, celdas: L.mezclar(lista), cols, clave: obj + L.azar() };
    }
  });

  /* 3. ¿Cuál está bien escrita? */
  reg({
    id: 'bien-escrita', nombre: '¿Cuál está bien?', emoji: '✅',
    desc: 'Reconocer la escritura correcta frente a errores típicos de la dislexia: inversiones, letras en espejo, omisiones.',
    consigna: 'Mira el dibujo y escucha. ¿Cuál está bien escrita?',
    gen(n, ses) {
      const w = H.palabras(ses, { conDibujo: n <= 3 }, 1)[0];
      if (!w) return null;
      const dis = L.erroresTipicos(w, 6);
      if (dis.length < 2) return null;
      return {
        enunciado: '¿Cuál está bien escrita?', estimulo: { emoji: H.dib(w), oir: w }, voz: w,
        opciones: H.opcTexto(w, dis.slice(0, H.nOpciones(n) - 1)), palabra: w, clave: w
      };
    }
  });

  /* 4. Igual que el modelo */
  reg({
    id: 'igual-modelo', nombre: 'Igual que el modelo', emoji: '👯‍♀️',
    desc: 'Comparación visual letra a letra: elegir la palabra idéntica al modelo entre otras muy parecidas (sin apoyo de significado).',
    consigna: 'Busca la que es exactamente igual al modelo.',
    gen(n, ses) {
      const pseudo = n >= 3 && L.azar() < 0.5;
      let w = pseudo ? L.crearPseudo(D.lexico, { silabas: n === 3 ? 2 : 3, nivel: n - 1 }) : H.palabras(ses, {}, 1)[0];
      if (!w) return null;
      w = L.quitarTildes(w);
      const dis = L.erroresTipicos(w, 8);
      if (dis.length < 3) return null;
      return {
        enunciado: 'Busca la igual a:', estimulo: { texto: w, crudo: true, grande: true },
        opciones: H.opcTexto(w, dis.slice(0, n <= 1 ? 2 : 3)), crudo: true, palabra: pseudo ? null : w, clave: w
      };
    }
  });

  /* 5. La diferente */
  reg({
    id: 'la-diferente', nombre: 'La diferente', emoji: '🔍',
    desc: 'Detectar el elemento distinto en una fila de elementos casi iguales.',
    consigna: 'Todas son iguales menos una. ¡Encuéntrala!',
    gen(n, ses) {
      const f = familia(ses);
      let a, b;
      if (n === 1) { a = L.uno(f.letras); b = L.uno(f.letras.filter(x => x !== a)); }
      else if (n === 2) { const v = L.uno(VOC); const c = f.letras.filter(l => !VOC.includes(l)); if (c.length < 2) { a = 'ba'; b = 'da'; } else { a = c[0] + v; b = c[1] + v; } }
      else if (n === 3) { const w = H.palabras(ses, { silabas: [2] }, 1, { sinNivel: true })[0]; a = L.quitarTildes(w); b = L.erroresTipicos(a, 3)[0]; }
      else { const w = H.palabras(ses, { minSil: 3 }, 1, { sinNivel: true })[0]; a = L.quitarTildes(w); b = L.erroresTipicos(a, 3)[0]; }
      if (!a || !b) return null;
      const total = n <= 2 ? 6 : 5;
      const pos = L.ent(0, total - 1);
      const ops = Array.from({ length: total }, (_, k) => ({ txt: k === pos ? b : a, ok: k === pos }));
      return { enunciado: '¿Cuál es diferente?', opciones: ops, opcClase: 'fila', crudo: true, clave: a + b + pos };
    }
  });

  /* 6. ¿Cuántas veces aparece? */
  reg({
    id: 'cuantas-veces', nombre: '¿Cuántas hay?', emoji: '🔢',
    desc: 'Rastreo visual de izquierda a derecha: contar cuántas veces aparece una letra o sílaba en una fila.',
    consigna: 'Cuenta cuántas veces aparece el modelo en la fila.',
    gen(n, ses) {
      const f = familia(ses);
      const obj = n <= 2 ? L.uno(f.letras) : (L.uno(f.letras.filter(l => !VOC.includes(l)).concat(['b'])) + L.uno(VOC));
      const otros = n <= 2 ? f.letras.filter(x => x !== obj).concat(f.id === 'bdpq' ? ['q'] : []) : L.unicos(['b', 'd', 'p'].map(c => c + obj[1]).concat([obj[1] + obj[0]])).filter(x => x !== obj);
      const largo = n === 1 ? 8 : n === 2 ? 12 : 10;
      const veces = L.ent(2, n === 1 ? 4 : 6);
      const fila = [];
      for (let k = 0; k < veces; k++) fila.push(obj);
      while (fila.length < largo) fila.push(L.uno(otros));
      const s = L.mezclar(fila).join(n <= 2 ? ' ' : '  ');
      const ops = L.unicos([veces, veces - 1, veces + 1, veces + 2].filter(x => x > 0)).slice(0, 4);
      return {
        enunciado: `¿Cuántas «${obj}» hay?`, estimulo: { texto: s, crudo: true, frase: true },
        opciones: L.mezclar(ops.map(x => ({ html: `<b class="num">${x}</b>`, ok: x === veces }))), opcClase: 'numeros', clave: s,
        pista: 'Ve de izquierda a derecha con el dedo.'
      };
    }
  });

  /* 7. Parejas de sílabas iguales (memoria visual) */
  reg({
    id: 'parejas-espejo', nombre: 'Parejas espejo', emoji: '🃏',
    desc: 'Juego de memoria con sílabas o palabras que solo se diferencian en letras en espejo o parecidas.',
    consigna: 'Encuentra las parejas iguales.',
    items: 3,
    gen(n, ses) {
      const f = familia(ses);
      const cons = f.letras.filter(l => !VOC.includes(l));
      let piezas;
      if (n <= 2) piezas = L.unicos((cons.length ? cons : ['b', 'd', 'p']).flatMap(c => L.varios(VOC, 2).map(v => c + v))).filter(x => !/^q/.test(x));
      else {
        const w = H.palabras(ses, { silabas: [2] }, 1, { sinNivel: true })[0];
        piezas = [L.quitarTildes(w)].concat(L.erroresTipicos(w, 6));
      }
      const nPares = n === 1 ? 4 : n === 2 ? 6 : n === 3 ? 6 : 8;
      piezas = L.varios(L.unicos(piezas), nPares);
      if (piezas.length < 3) return null;
      return { vista: 'parejas', enunciado: 'Encuentra las parejas iguales', pares: piezas.map(t => [{ t }, { t }]), clave: piezas.join() };
    }
  });
})(window.DX);

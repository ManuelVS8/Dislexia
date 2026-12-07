/* ==========================================================
   Bloque 1 · Sonidos y sílabas (conciencia fonológica)
   Todas las tareas son orales: se apoyan en la voz y en dibujos.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D, U = DX.ui;
  const reg = a => M.registrar(Object.assign({ bloque: 'fono' }, a));

  /* --- Índices precalculados (se crean al primer uso) --- */
  const idx = {};
  function grupos(clave, fn, filtro) {
    if (idx[clave]) return idx[clave];
    const g = {};
    for (const w of D.buscar(filtro || {})) { const k = fn(w); if (k == null) continue; (g[k] = g[k] || []).push(w); }
    idx[clave] = g; return g;
  }
  const primeraSil = w => L.quitarTildes(L.silabas(w)[0]);
  const ultimaSil = w => { const s = L.silabas(w); return L.quitarTildes(s[s.length - 1]); };

  /* Palabras escondidas: palabra larga que contiene otra en sílabas seguidas */
  function escondidas() {
    if (idx.esc) return idx.esc;
    const set = new Set(D.lexico.map(L.quitarTildes));
    const out = [];
    for (const w of D.lexico) {
      const s = L.silabas(w).map(L.quitarTildes);
      if (s.length < 2) continue;
      for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) {
        if (i === 0 && j === s.length) continue;
        const sub = s.slice(i, j).join('');
        if (sub.length >= 3 && set.has(sub) && !L.malsonante(sub)) out.push({ w, sub: D.lexico.find(x => L.quitarTildes(x) === sub) || sub });
      }
    }
    return (idx.esc = out);
  }
  /* Parejas de palabras que se diferencian en una sola sílaba */
  function cambios() {
    if (idx.cam) return idx.cam;
    const porPatron = {};
    for (const w of D.lexico) {
      const s = L.silabas(w).map(L.quitarTildes);
      if (s.length < 2 || s.length > 3) continue;
      s.forEach((_, i) => { const k = s.map((x, j) => j === i ? '_' : x).join('-'); (porPatron[k] = porPatron[k] || []).push({ w, i, sil: s[i] }); });
    }
    const out = [];
    for (const k in porPatron) {
      const g = porPatron[k];
      if (g.length < 2) continue;
      for (let a = 0; a < g.length; a++) for (let b = 0; b < g.length; b++) if (a !== b && g[a].sil !== g[b].sil) out.push({ de: g[a].w, a: g[b].w, pos: g[a].i, quita: g[a].sil, pone: g[b].sil });
    }
    return (idx.cam = out);
  }
  const NUMS = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis'];

  /* 1. Contar sílabas */
  reg({
    id: 'contar-silabas', nombre: 'Palmadas', emoji: '👏',
    desc: 'Segmentación silábica: contar las sílabas de una palabra oída, como si diéramos palmadas.',
    consigna: 'Escucha la palabra y cuenta sus sílabas dando palmadas.',
    gen(n, ses) {
      const rango = [null, [1, 2, 3], [2, 3], [2, 3, 4], [3, 4, 5]][n];
      const w = H.palabras(ses, { conDibujo: n <= 3, silabas: rango }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const s = L.silabas(w).length;
      const max = n <= 1 ? 3 : n === 2 ? 4 : 5;
      const ops = [];
      for (let k = 1; k <= max; k++) ops.push({ html: `<span class="palmas">${'👏'.repeat(k)}</span><b class="num">${k}</b>`, ok: k === s, label: k + ' sílabas' });
      return {
        enunciado: '¿Cuántas sílabas tiene?', estimulo: { emoji: H.dib(w), oir: w }, voz: w, opciones: ops, opcClase: 'numeros',
        palabra: w, clave: w, trasFallo: L.silabas(w).join(', '), trasAcierto: L.silabas(w).join('... ')
      };
    }
  });

  /* 2. Sílaba inicial */
  reg({
    id: 'silaba-inicial', nombre: '¿Cómo empieza?', emoji: '🚦',
    desc: 'Identificar la sílaba inicial de una palabra oída. Cada opción se puede escuchar.',
    consigna: 'Escucha la palabra. ¿Con qué sílaba empieza?',
    gen(n, ses) {
      const f = n === 1 ? { conDibujo: true, maxSil: 3 } : n === 2 ? { conDibujo: true } : n === 3 ? { tipo: 'trabada' } : { minSil: 3 };
      const w = H.palabras(ses, f, 1, { sinNivel: n <= 2 })[0];
      if (!w) return null;
      const ok = primeraSil(w);
      const pool = L.unicos(D.lexico.map(primeraSil)).filter(x => x !== ok && L.sonido(x, true) !== L.sonido(ok, true) && x.length >= 2);
      const parecidas = pool.filter(x => x[0] === ok[0] || x.slice(-1) === ok.slice(-1));
      const dis = L.varios(parecidas.length >= 3 ? parecidas : pool, H.nOpciones(n) - 1);
      return {
        enunciado: '¿Con qué sílaba empieza?', estimulo: { emoji: H.dib(w), oir: w }, voz: w,
        opciones: H.opcTexto(ok, dis).map(o => Object.assign(o, { voz: o.txt })), opcVoz: true, crudo: true,
        palabra: w, clave: w, trasFallo: 'Empieza por ' + ok
      };
    }
  });

  /* 3. Sílaba final */
  reg({
    id: 'silaba-final', nombre: '¿Cómo termina?', emoji: '🏁',
    desc: 'Identificar la sílaba final de una palabra oída.',
    consigna: 'Escucha la palabra. ¿Con qué sílaba termina?',
    gen(n, ses) {
      const f = n <= 2 ? { conDibujo: true, minSil: 2 } : { minSil: 2 };
      const w = H.palabras(ses, f, 1, { sinNivel: n <= 2 })[0];
      if (!w) return null;
      const ok = ultimaSil(w);
      const pool = L.unicos(D.lexico.map(ultimaSil)).filter(x => x !== ok && L.sonido(x) !== L.sonido(ok));
      const parecidas = pool.filter(x => x.slice(-1) === ok.slice(-1));
      const dis = L.varios(parecidas.length >= 3 ? parecidas : pool, H.nOpciones(n) - 1);
      return {
        enunciado: '¿Con qué sílaba termina?', estimulo: { emoji: H.dib(w), oir: w }, voz: w,
        opciones: H.opcTexto(ok, dis).map(o => Object.assign(o, { voz: o.txt })), opcVoz: true, crudo: true,
        palabra: w, clave: w, trasFallo: 'Termina en ' + ok
      };
    }
  });

  /* 4. Empieza igual (misma sílaba inicial) */
  reg({
    id: 'empieza-igual', nombre: 'Empiezan igual', emoji: '👯',
    desc: 'Comparar sílabas iniciales: elegir el dibujo que empieza con la misma sílaba que el modelo.',
    consigna: '¿Qué dibujo empieza igual que el modelo?',
    gen(n, ses) {
      const g = grupos('ini-dib', w => L.sonido(L.silabas(w)[0], true), { conDibujo: true });
      const claves = Object.keys(g).filter(k => g[k].length >= 2);
      const k = L.uno(claves);
      const [a, b] = L.varios(g[k], 2);
      const otros = Object.keys(g).filter(x => x !== k && x[0] !== k[0]);
      const dis = L.varios(otros, H.nOpciones(n) - 1).map(x => L.uno(g[x]));
      return {
        enunciado: '¿Cuál empieza igual que…?', estimulo: { emoji: H.dib(a), oir: a }, voz: a,
        opciones: H.opcEmoji(b, dis).map(o => Object.assign(o, { voz: o.etiqueta })), opcVoz: true, etiquetas: n >= 3,
        palabra: a, clave: a + b, trasFallo: a + ' y ' + b + ' empiezan por ' + L.silabas(a)[0]
      };
    }
  });

  /* 5. Rimas */
  reg({
    id: 'rimas', nombre: 'Rimas', emoji: '🎵',
    desc: 'Identificar palabras que riman (misma terminación desde la vocal tónica).',
    consigna: '¿Qué palabra rima con el modelo?',
    gen(n, ses) {
      const conDib = n <= 2;
      const g = grupos(conDib ? 'rima-dib' : 'rima', w => D.info[w].rima.length >= 2 ? D.info[w].rima : null, conDib ? { conDibujo: true } : {});
      const claves = Object.keys(g).filter(k => g[k].length >= 2);
      const k = L.uno(claves);
      const [a, b] = L.varios(g[k], 2);
      const otras = Object.keys(g).filter(x => x !== k && x.slice(-1) !== k.slice(-1) || (x !== k && L.azar() < 0.3 && x.slice(-2) !== k.slice(-2)));
      const dis = L.varios(otras, H.nOpciones(n) - 1).map(x => L.uno(g[x]));
      const base = { enunciado: '¿Qué palabra rima con…?', estimulo: { emoji: H.dib(a), oir: a, texto: n >= 3 ? a : null, crudo: true }, voz: a, palabra: a, clave: a + b, trasFallo: a + ' rima con ' + b };
      if (conDib) return Object.assign(base, { opciones: H.opcEmoji(b, dis).map(o => Object.assign(o, { voz: o.etiqueta })), opcVoz: true });
      return Object.assign(base, { opciones: H.opcTexto(b, dis).map(o => Object.assign(o, { voz: o.txt })), opcVoz: true });
    }
  });

  /* 6. Quitar una sílaba (omisión) */
  reg({
    id: 'quitar-silaba', nombre: 'Quita una sílaba', emoji: '✂️',
    desc: 'Omisión silábica: decir qué queda de una palabra al quitarle una sílaba.',
    consigna: 'Si a la palabra le quitamos una sílaba, ¿qué queda?',
    gen(n, ses) {
      const f = n === 1 ? { silabas: [2], conDibujo: true } : n === 2 ? { silabas: [2, 3] } : n === 3 ? { silabas: [3] } : { silabas: [3, 4] };
      const w = H.palabras(ses, f, 1, { sinNivel: true })[0];
      if (!w) return null;
      const s = L.silabas(w).map(L.quitarTildes);
      let pos = n === 1 ? 0 : n === 2 ? L.uno([0, s.length - 1]) : n === 3 ? 1 : L.ent(0, s.length - 1);
      const quita = s[pos];
      const ok = s.filter((_, i) => i !== pos).join('');
      if (L.malsonante(ok)) return null;
      const dis = L.unicos(s.map((_, i) => s.filter((__, j) => j !== i).join('')).filter(x => x !== ok)
        .concat([s.slice().reverse().filter((_, i) => i !== 0).join(''), quita + ok.slice(0, 2)])).filter(x => x && x !== ok && !L.malsonante(x));
      return {
        enunciado: `${L.capital(w)} sin «${quita}»`, enunciadoVoz: `Si a ${w} le quitamos ${quita}, ¿qué queda?`,
        estimulo: { emoji: H.dib(w), cajas: n <= 2 ? s : null, oir: `${w}, sin ${quita}` }, voz: `Si a ${w} le quitamos ${quita}, ¿qué queda?`,
        opciones: H.opcTexto(ok, L.varios(dis, Math.min(3, dis.length))).map(o => Object.assign(o, { voz: o.txt })), opcVoz: true, crudo: true,
        palabra: w, clave: w + pos, trasFallo: 'Queda ' + ok
      };
    }
  });

  /* 7. Unir sílabas (síntesis) */
  reg({
    id: 'unir-silabas', nombre: 'Une los trocitos', emoji: '🔗',
    desc: 'Síntesis silábica: oír una palabra dicha por sílabas y reconocerla.',
    consigna: 'Escucha los trocitos y descubre la palabra.',
    gen(n, ses) {
      const rango = [null, [2], [2, 3], [3, 4], [3, 4, 5]][n];
      const w = H.palabras(ses, { conDibujo: true, silabas: rango }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const s = L.silabas(w);
      const pool = D.buscar({ conDibujo: true }).filter(x => x !== w);
      const parecidas = pool.filter(x => L.silabas(x).length === s.length);
      let dis = H.distractores(w, parecidas.length >= 4 ? parecidas : pool, H.nOpciones(n) - 1, x => primeraSil(x) === primeraSil(w) || L.azar() < 0.5);
      if (dis.length < H.nOpciones(n) - 1) dis = L.unicos(dis.concat(H.distractores(w, pool, H.nOpciones(n) - 1))).slice(0, H.nOpciones(n) - 1);
      return {
        enunciado: '¿Qué palabra es?', estimulo: { oir: s.join(' '), silabear: s, cajas: s.map(() => '') }, silabear: s, voz: s.join(' '),
        opciones: H.opcEmoji(w, dis), palabra: w, clave: w, trasFallo: w
      };
    }
  });

  /* 8. Invertir sílabas */
  reg({
    id: 'invertir-silabas', nombre: 'Al revés', emoji: '🔄',
    desc: 'Inversión silábica: decir la palabra con las sílabas en orden contrario.',
    consigna: 'Di la palabra al revés, empezando por la última sílaba.',
    gen(n, ses) {
      const rango = n <= 2 ? [2] : [3];
      const w = H.palabras(ses, { silabas: rango, conDibujo: n === 1 }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const s = L.silabas(w).map(L.quitarTildes);
      const ok = s.slice().reverse().join('');
      if (ok === L.quitarTildes(w)) return null;
      const dis = [L.quitarTildes(w), L.quitarTildes(w).split('').reverse().join(''), s.length === 3 ? s[1] + s[0] + s[2] : s[1] + s[1]].filter(x => x !== ok && !L.malsonante(x));
      return {
        enunciado: `¿Cómo se dice «${w}» al revés?`, enunciadoVoz: `¿Cómo se dice ${w} al revés?`,
        estimulo: { emoji: H.dib(w), cajas: n <= 2 ? s : null, oir: w }, voz: `${w} al revés`,
        opciones: H.opcTexto(ok, L.unicos(dis).slice(0, 3)).map(o => Object.assign(o, { voz: o.txt })), opcVoz: true, crudo: true,
        palabra: w, clave: w, trasFallo: 'Al revés es ' + ok
      };
    }
  });

  /* 9. Palabra escondida */
  reg({
    id: 'palabra-escondida', nombre: 'Palabra escondida', emoji: '🕵️',
    desc: 'Segmentación: encontrar una palabra que se esconde dentro de otra (pelota → pelo).',
    consigna: '¿Qué palabra se esconde dentro?',
    niveles: [2, 3, 4],
    gen(n, ses) {
      let lista = escondidas();
      if (n === 2) lista = lista.filter(x => L.nSilabas(x.w) <= 3);
      const x = L.uno(lista);
      if (!x) return null;
      const dentro = new Set(lista.filter(y => y.w === x.w).map(y => L.quitarTildes(y.sub)));
      const dis = H.distractores(x.sub, D.buscar({ maxSil: 2 }), 2, w => !dentro.has(L.quitarTildes(w)) && !L.quitarTildes(x.w).includes(L.quitarTildes(w)));
      return {
        enunciado: `¿Qué palabra se esconde en «${x.w}»?`, enunciadoVoz: `¿Qué palabra se esconde en ${x.w}?`,
        estimulo: { emoji: H.dib(x.w), texto: x.w, oir: x.w }, voz: x.w,
        opciones: H.opcTexto(x.sub, dis).map(o => Object.assign(o, { voz: o.txt })), opcVoz: true,
        palabra: x.w, clave: x.w + x.sub, trasFallo: `En ${x.w} se esconde ${x.sub}`
      };
    }
  });

  /* 10. Mismo sonido inicial (fonema) */
  reg({
    id: 'sonido-inicial', nombre: 'Primer sonido', emoji: '🔤',
    desc: 'Conciencia fonémica: elegir el dibujo que empieza por el mismo sonido. Se evitan s, z y c suave (seseo/ceceo) y ll/y.',
    consigna: '¿Qué dibujo empieza por el mismo sonido?',
    gen(n, ses) {
      const g = grupos('fon-dib', w => D.info[w].ini, { conDibujo: true });
      const claves = Object.keys(g).filter(k => g[k].length >= 2);
      const k = L.uno(claves);
      let par = L.varios(g[k], 2);
      if (n >= 3) { // más difícil: que no compartan sílaba inicial
        const alt = g[k].filter(w => primeraSil(w) !== primeraSil(par[0]));
        if (alt.length) par[1] = L.uno(alt);
      }
      const [a, b] = par;
      const otras = Object.keys(g).filter(x => x !== k);
      const dis = L.varios(otras, H.nOpciones(n) - 1).map(x => L.uno(g[x]));
      return {
        enunciado: '¿Cuál empieza por el mismo sonido que…?', estimulo: { emoji: H.dib(a), oir: a }, voz: a,
        opciones: H.opcEmoji(b, dis).map(o => Object.assign(o, { voz: o.etiqueta })), opcVoz: true, etiquetas: n >= 4,
        palabra: a, clave: a + b, trasFallo: `${a} y ${b} empiezan por el mismo sonido`
      };
    }
  });

  /* 11. Contar palabras en una frase */
  reg({
    id: 'contar-palabras', nombre: '¿Cuántas palabras?', emoji: '🗣️',
    desc: 'Conciencia léxica: contar las palabras de una frase oída.',
    consigna: 'Escucha la frase y cuenta cuántas palabras tiene.',
    gen(n, ses) {
      const frases = D.frases.filter(f => f.nivel <= Math.min(n, 3));
      const fr = L.uno(frases.filter(f => { const c = L.contarPalabras(f.completa); return n <= 1 ? c <= 5 : n === 2 ? c <= 7 : true; }));
      if (!fr) return null;
      const c = L.contarPalabras(fr.completa);
      const ops = L.unicos([c, c - 1, c + 1, c + 2].filter(x => x > 1)).slice(0, 3);
      return {
        enunciado: '¿Cuántas palabras has oído?', estimulo: { oir: fr.completa }, voz: fr.completa,
        opciones: L.mezclar(ops.map(x => ({ html: `<b class="num">${x}</b>`, ok: x === c }))), opcClase: 'numeros',
        clave: fr.completa, trasFallo: 'Tiene ' + c + ' palabras'
      };
    }
  });

  /* 12. ¿Qué palabra es más larga? */
  reg({
    id: 'mas-larga', nombre: 'Palabra larga', emoji: '📏',
    desc: 'Conciencia de la longitud de la palabra (no del objeto): ¿qué palabra tiene más sílabas?',
    consigna: '¿Qué palabra es más larga? Fíjate en la palabra, no en el tamaño del dibujo.',
    gen(n, ses) {
      const dif = n <= 2 ? 2 : 1;
      const pool = D.buscar({ conDibujo: true });
      for (let k = 0; k < 30; k++) {
        const [a, b] = L.varios(pool, 2);
        const sa = L.nSilabas(a), sb = L.nSilabas(b);
        if (Math.abs(sa - sb) < dif) continue;
        const larga = sa > sb ? a : b, corta = sa > sb ? b : a;
        // dificultad extra: la palabra larga es un objeto pequeño
        if (n >= 3 && D.porPalabra[larga].tam > D.porPalabra[corta].tam) continue;
        return {
          enunciado: '¿Qué palabra es más larga?', voz: `${a}, ${b}`,
          opciones: H.opcEmoji(larga, [corta]).map(o => Object.assign(o, { voz: o.etiqueta })), opcVoz: true, etiquetas: n >= 4,
          palabra: larga, clave: a + b, trasFallo: `${larga} tiene ${L.nSilabas(larga)} sílabas: ${L.silabas(larga).join(', ')}`
        };
      }
      return null;
    }
  });

  /* 13. ¿Dónde suena la sílaba? */
  reg({
    id: 'donde-suena', nombre: '¿Dónde suena?', emoji: '📍',
    desc: 'Localizar una sílaba dentro de la palabra: al principio, en medio o al final.',
    consigna: '¿Dónde suena la sílaba: al principio, en medio o al final?',
    gen(n, ses) {
      const w = H.palabras(ses, { silabas: n <= 2 ? [3] : [3, 4], conDibujo: n <= 2 }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const s = L.silabas(w);
      const pos = L.ent(0, s.length - 1);
      const sil = s[pos];
      if (s.filter(x => x === sil).length > 1) return null;
      const lugar = pos === 0 ? 0 : pos === s.length - 1 ? 2 : 1;
      const nombres = ['Al principio', 'En medio', 'Al final'];
      return {
        enunciado: `¿Dónde suena «${sil}» en «${w}»?`, enunciadoVoz: `¿Dónde suena ${sil} en ${w}?`,
        estimulo: { emoji: H.dib(w), oir: w }, voz: `¿Dónde suena ${sil}, en ${w}?`,
        opciones: nombres.map((t, k) => ({ html: `<span class="pos-ico">${['⬅️', '⏺️', '➡️'][k]}</span><span>${t}</span>`, ok: k === lugar })),
        palabra: w, clave: w + sil, trasFallo: s.join(', ')
      };
    }
  });

  /* 14. Cambiar una sílaba (sustitución) */
  reg({
    id: 'cambiar-silaba', nombre: 'Cambia la sílaba', emoji: '🪄',
    desc: 'Sustitución silábica: cambiar una sílaba por otra y descubrir la nueva palabra (gato → pato).',
    consigna: 'Cambia una sílaba por otra. ¿Qué palabra sale?',
    niveles: [2, 3, 4],
    gen(n, ses) {
      let lista = cambios();
      if (n === 2) lista = lista.filter(x => x.pos === 0 && L.nSilabas(x.de) === 2);
      if (n === 3) lista = lista.filter(x => L.nSilabas(x.de) <= 3);
      const x = L.uno(lista);
      if (!x) return null;
      const dis = L.unicos([x.de, L.silabas(x.de).map(L.quitarTildes).map((s, i) => i === x.pos ? x.pone + s : s).join(''),
        L.silabas(x.de).map(L.quitarTildes).map((s, i) => i === (x.pos + 1) % L.nSilabas(x.de) ? x.pone : s).join('')])
        .filter(d => L.quitarTildes(d) !== L.quitarTildes(x.a) && !L.malsonante(d));
      return {
        enunciado: `En «${x.de}» cambia «${x.quita}» por «${x.pone}»`, enunciadoVoz: `En ${x.de}, cambia ${x.quita} por ${x.pone}`,
        estimulo: { emoji: H.dib(x.de), cajas: L.silabas(x.de), oir: x.de }, voz: `En ${x.de}, cambia ${x.quita} por ${x.pone}. ¿Qué palabra sale?`,
        opciones: H.opcTexto(x.a, dis.slice(0, 2)).map(o => Object.assign(o, { voz: o.txt })), opcVoz: true,
        palabra: x.de, clave: x.de + x.a, trasFallo: 'Sale ' + x.a
      };
    }
  });
})(window.DX);

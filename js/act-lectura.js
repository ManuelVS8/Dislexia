/* ==========================================================
   Bloque 4 · Leer palabras (decodificación y acceso al léxico)
   Aquí la voz NO lee la palabra objetivo: el niño la lee.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D, U = DX.ui;
  const reg = a => M.registrar(Object.assign({ bloque: 'lectura' }, a));

  const CATS = {
    animal: ['🐾', 'Animal'], fruta: ['🍎', 'Fruta'], verdura: ['🥕', 'Verdura'], comida: ['🍽️', 'Comida'], ropa: ['👕', 'Ropa'],
    transporte: ['🚗', 'Transporte'], instrumento: ['🎵', 'Instrumento'], cuerpo: ['🖐️', 'Cuerpo'], planta: ['🌱', 'Planta'], persona: ['🧑', 'Persona']
  };

  /* 1. Lee y elige el dibujo */
  reg({
    id: 'leer-dibujo', nombre: 'Lee y elige', emoji: '🖼️',
    desc: 'Lectura comprensiva de palabras: leer una palabra y elegir su dibujo. Los distractores empiezan igual o se parecen.',
    consigna: 'Lee la palabra y toca su dibujo.',
    gen(n, ses) {
      const w = H.palabras(ses, { conDibujo: true }, 1)[0];
      if (!w) return null;
      const pool = D.buscar({ conDibujo: true }).filter(x => x !== w);
      const ini = L.silabas(w)[0];
      const parecidas = pool.filter(x => L.silabas(x)[0] === ini || x[0] === w[0] || D.info[x].rima === D.info[w].rima);
      const dis = H.distractores(w, n >= 2 && parecidas.length >= 3 ? parecidas : pool, H.nOpciones(n) - 1);
      return { enunciado: 'Lee y toca el dibujo', estimulo: { texto: w, grande: true }, opciones: H.opcEmoji(w, dis), palabra: w, clave: w, trasAcierto: w };
    }
  });

  /* 2. Mira el dibujo y elige la palabra */
  reg({
    id: 'dibujo-palabra', nombre: '¿Cómo se escribe?', emoji: '🏷️',
    desc: 'Elegir la palabra escrita que corresponde al dibujo entre palabras reales parecidas y errores típicos.',
    consigna: 'Mira el dibujo y toca su nombre.',
    gen(n, ses) {
      const w = H.palabras(ses, { conDibujo: true }, 1)[0];
      if (!w) return null;
      const reales = D.lexico.filter(x => x !== w && x.length === w.length && [...x].filter((c, i) => c !== w[i]).length === 1 && x.slice(0, -1) !== w.slice(0, -1));
      const errores = L.erroresTipicos(w, 4);
      const dis = L.unicos(L.varios(reales, 2).concat(errores)).slice(0, H.nOpciones(n) - 1);
      if (dis.length < 2) return null;
      return { enunciado: '¿Cuál es su nombre?', estimulo: { emoji: H.dib(w) }, opciones: H.opcTexto(w, dis), palabra: w, clave: w };
    }
  });

  /* 3. ¿Existe o es inventada? (decisión léxica) */
  reg({
    id: 'real-inventada', nombre: '¿Existe o me la invento?', emoji: '🤔',
    desc: 'Decisión léxica: distinguir palabras reales de pseudopalabras muy parecidas (cocodrilo / cocodrelo).',
    consigna: '¿Esta palabra existe o es inventada?',
    gen(n, ses) {
      const w = H.palabras(ses, {}, 1)[0];
      if (!w) return null;
      const real = L.azar() < 0.5;
      let mostrar = real ? w : null;
      if (!real) {
        const q = L.quitarTildes(w);
        // palabras cortas: cambiar la vocal final por u (casi nunca existe); largas: cambiar una letra
        if (q.length <= 5 && /[aeo]$/.test(q) && L.azar() < 0.6) { const c = q.slice(0, -1) + 'u'; mostrar = L.existe(c) ? L.pseudoDesde(w) : c; }
        else mostrar = L.pseudoDesde(w);
      }
      if (!mostrar) return null;
      return {
        enunciado: '¿Existe o es inventada?', estimulo: { texto: mostrar, grande: true },
        opciones: [{ html: '<span class="si-no">✅</span><span>Existe</span>', ok: real }, { html: '<span class="si-no">🤪</span><span>Inventada</span>', ok: !real }],
        palabra: real ? w : null, clave: mostrar, trasFallo: real ? `«${w}» sí existe` : `«${mostrar}» no existe. La palabra real es «${w}»`
      };
    }
  });

  /* 4. Lectura en destello */
  reg({
    id: 'destello', nombre: 'Destello', emoji: '⚡',
    desc: 'Lectura rápida (ruta léxica): la palabra aparece un instante y hay que reconocerla. El tiempo baja con el nivel (1,5 s → 0,6 s).',
    consigna: 'La palabra aparecerá un momento. ¡Fíjate bien!',
    gen(n, ses) {
      const w = H.palabras(ses, {}, 1)[0];
      if (!w) return null;
      const dis = L.erroresTipicos(w, 6);
      if (dis.length < 2) return null;
      return { vista: 'flash', enunciado: 'Pulsa «Mostrar» y lee la palabra', mostrar: w, ms: [0, 1500, 1100, 850, 600][n], opciones: H.opcTexto(w, dis.slice(0, H.nOpciones(n) - 1)), palabra: w, clave: w };
    }
  });

  /* 5. Escucha la palabra inventada (ruta fonológica) */
  reg({
    id: 'oir-pseudo', nombre: 'Palabras de otro planeta', emoji: '👽',
    desc: 'Decodificación pura con pseudopalabras: oír una palabra inventada y encontrar cómo se escribe. Trabaja la ruta fonológica sin ayuda del significado.',
    consigna: 'Un marciano dice una palabra de su planeta. ¿Cuál es?',
    gen(n) {
      const sil = [0, 2, 2, 3, 3][n];
      const w = L.crearPseudo(D.lexico, { silabas: sil, nivel: n });
      if (!w) return null;
      const dis = L.erroresTipicos(w, 6).filter(x => L.sonidoPalabra(x) !== L.sonidoPalabra(w));
      if (dis.length < 2) return null;
      return { enunciado: '¿Qué ha dicho el marciano?', estimulo: { emoji: '👽', oir: w }, voz: w, opciones: H.opcTexto(w, dis.slice(0, H.nOpciones(n) - 1)), crudo: true, clave: w };
    }
  });

  /* 6. Lectura silábica guiada */
  reg({
    id: 'silaba-a-silaba', nombre: 'Sílaba a sílaba', emoji: '🪜',
    desc: 'Lectura guiada de palabras largas: la palabra se descubre sílaba a sílaba y después se lee entera y se busca su dibujo.',
    consigna: 'Lee cada trocito y después la palabra entera.',
    gen(n, ses) {
      const rango = [null, [2, 3], [3], [3, 4], [4, 5]][n];
      const w = H.palabras(ses, { conDibujo: true, silabas: rango }, 1, { sinNivel: true })[0];
      if (!w) return null;
      const dis = H.distractores(w, D.buscar({ conDibujo: true }), 2, x => L.silabas(x)[0] === L.silabas(w)[0] || L.nSilabas(x) === L.nSilabas(w));
      return { vista: 'silabico', silabas: L.silabas(w), palabra: w, opciones: H.opcEmoji(w, dis), clave: w, trasAcierto: w };
    }
  });
  M.vistas.silabico = function (zona, it, responder) {
    const a = DX.A.ajustesLectura();
    zona.appendChild(U.h(`<p class="enunciado">Pulsa para descubrir cada sílaba</p>`));
    const caja = U.h(`<div class="silabico lect"></div>`);
    U.aplicarAjustes(caja, a);
    let k = 0;
    const btn = U.h(`<button class="btn primario">Siguiente sílaba ▶</button>`);
    const pinta = () => {
      caja.innerHTML = it.silabas.map((s, i) => `<span class="sil-paso ${i < k ? 'vista' : ''} ${i === k - 1 ? 'actual' : ''}">${i < k ? U.esc(s) : '·'}</span>`).join('');
    };
    btn.onclick = () => {
      k++; pinta(); U.sonido('toque');
      if (k >= it.silabas.length) {
        btn.remove();
        setTimeout(() => {
          caja.innerHTML = `<span class="sil-entera">${U.formatear(it.palabra, a)}</span>`;
          const sub = U.h('<div></div>'); zona.appendChild(sub);
          M.vistas.eleccion(sub, { enunciado: 'Ahora lee la palabra entera. ¿Cuál es su dibujo?', opciones: it.opciones, trasAcierto: it.palabra }, responder);
        }, 700);
      }
    };
    zona.appendChild(caja); zona.appendChild(btn); pinta();
  };

  /* 7. ¿Qué es? (categoría semántica) */
  reg({
    id: 'que-es', nombre: '¿Qué es?', emoji: '🗂️',
    desc: 'Acceso al significado: leer una palabra (sin dibujo) y decir a qué grupo pertenece.',
    consigna: 'Lee la palabra. ¿Qué es?',
    gen(n, ses) {
      const cats = Object.keys(CATS);
      const w = H.palabras(ses, { cat: cats }, 1, { sinNivel: n >= 3 })[0];
      if (!w) return null;
      const c = D.porPalabra[w].cat;
      const otras = L.varios(cats.filter(x => x !== c && !(c === 'fruta' && x === 'verdura') && !(c === 'verdura' && x === 'fruta') && !(['fruta', 'verdura'].includes(c) && x === 'comida') && !(c === 'comida' && ['fruta', 'verdura'].includes(x))), H.nOpciones(n) - 1);
      const ops = L.mezclar([c].concat(otras)).map(x => ({ html: `<span class="emo">${CATS[x][0]}</span><span>${CATS[x][1]}</span>`, ok: x === c }));
      return { enunciado: '¿Qué es?', estimulo: { texto: w, grande: true }, opciones: ops, palabra: w, clave: w, trasAcierto: w };
    }
  });

  /* 8. Parejas palabra-dibujo */
  reg({
    id: 'parejas-palabra', nombre: 'Memoria de palabras', emoji: '🎴',
    desc: 'Juego de memoria: emparejar cada palabra escrita con su dibujo.',
    consigna: 'Encuentra cada palabra con su dibujo.',
    items: 3,
    gen(n, ses) {
      const nPares = [0, 4, 5, 6, 8][n];
      const ws = H.palabras(ses, { conDibujo: true }, nPares);
      if (ws.length < 3) return null;
      return { vista: 'parejas', enunciado: 'Une palabra y dibujo', pares: ws.map(w => [{ t: w }, { e: H.dib(w) }]), clave: ws.join() };
    }
  });
})(window.DX);

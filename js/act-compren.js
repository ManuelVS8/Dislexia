/* ==========================================================
   Bloque 6 · Entender lo que leo (comprensión)
   Frases con escenas, verdadero/absurdo, completar, ordenar,
   seguir instrucciones, adivinanzas y textos con preguntas.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D, U = DX.ui;
  const reg = a => M.registrar(Object.assign({ bloque: 'compren' }, a));
  const Art = w => L.capital(H.art(w));
  const del = w => H.art(w) === 'el' ? 'del ' + w : 'de la ' + w;
  const dib = c => D.dibujos.filter(d => c(d));
  const NUM = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco'];
  const plural = w => /[aeiouáéó]$/.test(w) ? w + 's' : /z$/.test(w) ? w.slice(0, -1) + 'ces' : L.quitarTildes(w.slice(-2, -1)) !== w.slice(-2, -1) && /[nsl]$/.test(w) ? L.quitarTildes(w) + 'es' : w + 'es';

  /* Escena con emojis */
  const escena = (partes, dir) => `<div class="escena ${dir || 'fila'}">${partes.map(e => U.emo(e)).join('')}</div>`;

  /* 1. Lee la frase y elige la escena */
  reg({
    id: 'frase-escena', nombre: 'Frase y dibujo', emoji: '🎬',
    desc: 'Comprensión de frases con relaciones espaciales, números y quién tiene qué. Los dibujos incorrectos solo cambian un detalle, así que hay que leer con precisión.',
    consigna: 'Lee la frase y toca el dibujo que la representa.',
    gen(n) {
      const tipos = n === 1 ? ['tiene', 'num'] : n === 2 ? ['tiene', 'num', 'encima'] : ['encima', 'debajo', 'num', 'tiene'];
      const t = L.uno(tipos);
      const objetos = dib(d => ['animal', 'fruta', 'juguete', 'objeto', 'comida'].includes(d.cat) && d.tam <= 3 && !d.e.includes('‍'));
      if (t === 'tiene') {
        const pers = L.uno(['niño', 'niña', 'abuelo', 'abuela', 'bebé', 'payaso', 'mago', 'princesa', 'príncipe']);
        const otra = L.uno(['niño', 'niña', 'abuelo', 'abuela', 'bebé', 'payaso', 'mago', 'princesa', 'príncipe'].filter(x => x !== pers));
        const [o1, o2] = L.varios(objetos, 2);
        const f = `${Art(pers)} ${pers} tiene ${H.un(o1.p)} ${o1.p}.`;
        const ops = [
          { html: escena([H.dib(pers), o1.e]), ok: true },
          { html: escena([H.dib(otra), o1.e]), ok: false },
          { html: escena([H.dib(pers), o2.e]), ok: false }
        ];
        return { enunciado: 'Lee y elige', estimulo: { texto: f, frase: true }, opciones: L.mezclar(ops), opcClase: 'escenas', clave: f };
      }
      if (t === 'num') {
        const contables = objetos.filter(d => d.p.length < 9 && !/s$/.test(d.p));
        const o = L.uno(contables), o2 = L.uno(contables.filter(d => d !== o));
        const k = L.ent(2, n <= 1 ? 3 : 5);
        const f = `Hay ${NUM[k]} ${plural(o.p)}.`;
        const ops = [{ html: escena(Array(k).fill(o.e)), ok: true }, { html: escena(Array(k === 2 ? 3 : k - 1).fill(o.e)), ok: false }, { html: escena(Array(k).fill(o2.e)), ok: false }];
        return { enunciado: 'Lee y elige', estimulo: { texto: f, frase: true }, opciones: L.mezclar(ops), opcClase: 'escenas', clave: f };
      }
      const [a, b] = L.varios(objetos, 2);
      const encima = t === 'encima';
      const f = `${Art(a.p)} ${a.p} está ${encima ? 'encima' : 'debajo'} ${del(b.p)}.`;
      const ok = encima ? [a.e, b.e] : [b.e, a.e];
      const ops = [
        { html: escena(ok, 'columna'), ok: true },
        { html: escena(ok.slice().reverse(), 'columna'), ok: false },
        { html: escena([a.e, b.e], 'fila'), ok: false }
      ];
      if (n >= 4) ops.push({ html: escena(encima ? [a.e, L.uno(objetos.filter(x => x !== a && x !== b)).e] : [L.uno(objetos.filter(x => x !== a && x !== b)).e, a.e], 'columna'), ok: false });
      return { enunciado: 'Lee y elige', estimulo: { texto: f, frase: true }, opciones: L.mezclar(ops), opcClase: 'escenas', clave: f };
    }
  });

  /* 2. ¿Verdad o absurdo? */
  const plantillas = {
    vuela: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.m.includes('v') && d.cat === 'animal')) : L.uno(dib(d => !d.m.includes('v') && ['animal', 'fruta', 'objeto', 'comida'].includes(d.cat) && !['gallina', 'pollito', 'pavo', 'gallo', 'pingüino', 'avestruz'].includes(d.p))); return [`${Art(w.p)} ${w.p} vuela.`, v]; },
    nada: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.m.includes('n') && d.cat === 'animal')) : L.uno(dib(d => ['objeto', 'fruta', 'comida', 'ropa'].includes(d.cat))); return [`${Art(w.p)} ${w.p} nada en el agua.`, v]; },
    come: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.m.includes('c'))) : L.uno(dib(d => ['objeto', 'ropa', 'transporte', 'instrumento'].includes(d.cat))); return [`Me como ${H.un(w.p)} ${w.p}.`, v]; },
    pone: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.m.includes('r'))) : L.uno(dib(d => ['fruta', 'animal', 'comida', 'transporte'].includes(d.cat))); return [`Me pongo ${H.art(w.p)} ${w.p}.`, v]; },
    musica: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.m.includes('i'))) : L.uno(dib(d => ['fruta', 'animal', 'ropa'].includes(d.cat))); return [`Toco música con ${H.art(w.p)} ${w.p}.`, v]; },
    ruedas: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.m.includes('t'))) : L.uno(dib(d => ['fruta', 'animal'].includes(d.cat))); return [`${Art(w.p)} ${w.p} tiene ruedas.`, v]; },
    animal: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.cat === 'animal')) : L.uno(dib(d => ['fruta', 'objeto', 'transporte', 'ropa'].includes(d.cat))); return [`${Art(w.p)} ${w.p} es un animal.`, v]; },
    fruta: () => { const v = L.azar() < 0.5; const w = v ? L.uno(dib(d => d.cat === 'fruta')) : L.uno(dib(d => ['animal', 'objeto', 'transporte', 'ropa'].includes(d.cat))); return [`${Art(w.p)} ${w.p} es una fruta.`, v]; },
    grande: () => {
      const comp = dib(d => !d.m.includes('x') && ['animal', 'objeto', 'transporte', 'fruta', 'juguete', 'lugar'].includes(d.cat));
      for (let k = 0; k < 30; k++) {
        const [a, b] = L.varios(comp, 2);
        if (Math.abs(a.tam - b.tam) < 2) continue;
        return [`${Art(a.p)} ${a.p} es más grande que ${H.art(b.p)} ${b.p}.`, a.tam > b.tam];
      }
      return ['El elefante es más grande que la hormiga.', true];
    }
  };
  reg({
    id: 'verdad-absurdo', nombre: '¿Verdad o absurdo?', emoji: '🤪',
    desc: 'Comprensión literal y razonamiento: decidir si una frase tiene sentido o es un disparate.',
    consigna: 'Lee la frase. ¿Es verdad o es un disparate?',
    gen(n) {
      const claves = n === 1 ? ['vuela', 'come', 'animal', 'fruta'] : n === 2 ? ['vuela', 'nada', 'come', 'pone', 'animal', 'fruta'] : Object.keys(plantillas);
      const [f, v] = plantillas[L.uno(claves)]();
      return {
        enunciado: '¿Verdad o disparate?', estimulo: { texto: f, frase: true },
        opciones: [{ html: '<span class="si-no">👍</span><span>Verdad</span>', ok: v }, { html: '<span class="si-no">🤪</span><span>Disparate</span>', ok: !v }],
        clave: f
      };
    }
  });

  /* 3. Completa la frase */
  reg({
    id: 'completar-frase', nombre: 'Completa la frase', emoji: '🧩',
    desc: 'Lectura atenta y comprensión: elegir la palabra que da sentido a la frase. Los distractores se escriben de forma parecida (jabón/jamón).',
    consigna: 'Lee la frase y elige la palabra que falta.',
    gen(n) {
      const fr = L.uno(D.frases.filter(f => f.nivel === n || (n === 4 && f.nivel >= 3)));
      if (!fr) return null;
      return { enunciado: '¿Qué palabra falta?', estimulo: { texto: fr.hueco, frase: true }, opciones: H.opcTexto(fr.ok, fr.dis), clave: fr.hueco, trasAcierto: fr.completa };
    }
  });

  /* 4. Ordena la frase */
  reg({
    id: 'ordenar-frase', nombre: 'Ordena la frase', emoji: '🪢',
    desc: 'Sintaxis y comprensión: ordenar palabras desordenadas para formar una frase con sentido.',
    consigna: 'Ordena las palabras para formar una frase.',
    gen(n) {
      const fr = L.uno(D.frases.filter(f => f.nivel === n || (n === 4 && f.nivel >= 3)));
      if (!fr) return null;
      const pal = fr.completa.replace(/[.,]/g, '').split(' ');
      if (pal.length > 10) return null;
      let piezas = L.mezclar(pal);
      if (piezas.join(' ') === pal.join(' ')) piezas = piezas.reverse();
      return { vista: 'ordenar', enunciado: 'Ordena la frase', piezas, solucion: pal, unir: ' ', clave: fr.completa, trasAcierto: fr.completa, pista: 'La primera palabra empieza por mayúscula.' };
    }
  });

  /* 5. Sigue las instrucciones */
  const FORMAS = {
    'círculo': (c, t) => `<circle cx="50" cy="50" r="${t}" fill="${c}"/>`,
    'cuadrado': (c, t) => `<rect x="${50 - t}" y="${50 - t}" width="${2 * t}" height="${2 * t}" rx="4" fill="${c}"/>`,
    'triángulo': (c, t) => `<polygon points="50,${50 - t} ${50 + t},${50 + t * 0.85} ${50 - t},${50 + t * 0.85}" fill="${c}"/>`,
    'estrella': (c, t) => { const p = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? t * 0.45 : t; const ang = -Math.PI / 2 + k * Math.PI / 5; p.push((50 + r * Math.cos(ang)).toFixed(1) + ',' + (50 + r * Math.sin(ang)).toFixed(1)); } return `<polygon points="${p.join(' ')}" fill="${c}"/>`; },
    'corazón': (c, t) => { const s = t / 40; return `<path transform="translate(50 50) scale(${s}) translate(-50 -48)" d="M50 85 C20 62 8 45 14 30 C20 15 42 14 50 30 C58 14 80 15 86 30 C92 45 80 62 50 85Z" fill="${c}"/>`; }
  };
  const COLORES = { rojo: '#D62828', azul: '#1D6FD8', verde: '#2A9D3F', amarillo: '#F2C230', morado: '#7B3FBF', naranja: '#F07B16' };
  const genero = { 'círculo': 'm', 'cuadrado': 'm', 'triángulo': 'm', 'estrella': 'f', 'corazón': 'm' };
  const colorAdj = (col, g) => g === 'f' && /o$/.test(col) ? col.slice(0, -1) + 'a' : col;
  const tamAdj = (t, g) => t === 'g' ? 'grande' : (g === 'f' ? 'pequeña' : 'pequeño');
  reg({
    id: 'instrucciones', nombre: 'Sigue las órdenes', emoji: '🧭',
    desc: 'Comprensión de instrucciones escritas: forma, color y tamaño; en niveles altos, dos o tres órdenes seguidas.',
    consigna: 'Lee la orden y toca la figura correcta.',
    gen(n) {
      const formas = Object.keys(FORMAS), cols = n <= 2 ? ['rojo', 'azul', 'verde', 'amarillo'] : Object.keys(COLORES);
      const total = n <= 1 ? 6 : 9;
      const figs = []; const vistos = new Set();
      let g = 0;
      while (figs.length < total && g++ < 200) {
        const f = { forma: L.uno(formas), color: L.uno(cols), tam: n === 1 ? 'g' : L.uno(['g', 'p']) };
        const k = f.forma + f.color + f.tam;
        if (vistos.has(k)) continue; vistos.add(k); figs.push(f);
      }
      const desc = f => {
        const gn = genero[f.forma];
        const art = gn === 'f' ? 'la' : 'el';
        return `${art} ${f.forma} ${colorAdj(f.color, gn)}` + (n >= 2 ? ' ' + tamAdj(f.tam, gn) : '');
      };
      // en nivel 1 la descripción (forma+color) debe ser única
      const unica = i => figs.filter(f => f.forma === figs[i].forma && f.color === figs[i].color && (n === 1 || f.tam === figs[i].tam)).length === 1;
      const candidatos = figs.map((_, i) => i).filter(unica);
      const nPasos = n <= 2 ? 1 : n === 3 ? 2 : 3;
      if (candidatos.length < nPasos) return null;
      const orden = L.varios(candidatos, nPasos);
      const conect = ['Toca ', 'y después ', 'y por último '];
      const txt = orden.map((i, k) => (k === 0 ? 'Toca ' : conect[k]) + desc(figs[i])).join(', ').replace(/, y/g, ' y') + '.';
      return {
        vista: 'instruccion', enunciado: nPasos > 1 ? 'Sigue las órdenes en orden' : 'Sigue la orden', estimulo: { texto: txt, frase: true },
        figuras: figs.map(f => ({ nombre: desc(f), svg: `<svg viewBox="0 0 100 100" aria-hidden="true">${FORMAS[f.forma](COLORES[f.color], f.tam === 'g' ? 38 : 22)}</svg>` })),
        orden, clave: txt
      };
    }
  });

  /* 6. Adivinanzas */
  const pistaCat = { animal: 'Es un animal.', fruta: 'Es una fruta.', verdura: 'Es una verdura.', comida: 'Es algo de comer.', ropa: 'Es algo que me pongo.', transporte: 'Es un medio de transporte.', instrumento: 'Es un instrumento musical.', cuerpo: 'Es una parte del cuerpo.', planta: 'Es una planta.', juguete: 'Es un juguete.' };
  reg({
    id: 'adivinanzas', nombre: 'Adivinanzas', emoji: '❓',
    desc: 'Comprensión e inferencia: leer varias pistas y descubrir de qué se trata.',
    consigna: 'Lee las pistas y adivina qué es.',
    gen(n) {
      const pool = dib(d => pistaCat[d.cat]);
      const w = L.uno(pool);
      const pistas = [pistaCat[w.cat]];
      if (w.m.includes('v')) pistas.push('Puede volar.');
      if (w.m.includes('n')) pistas.push('Sabe nadar.');
      if (w.m.includes('t')) pistas.push('Tiene ruedas.');
      if (w.m.includes('b')) pistas.push('Va por el agua.');
      const fem = w.g === 'f';
      pistas.push(['', fem ? 'Es muy pequeña.' : 'Es muy pequeño.', fem ? 'Es pequeña.' : 'Es pequeño.', 'No es ni muy grande ni muy ' + (fem ? 'pequeña.' : 'pequeño.'), 'Es grande.', 'Es enorme.'][w.tam]);
      if (n >= 2) pistas.push(`Su nombre tiene ${L.nSilabas(w.p)} sílaba${L.nSilabas(w.p) > 1 ? 's' : ''}.`);
      if (n >= 3) pistas.push(`Su nombre empieza por «${L.silabas(w.p)[0]}».`);
      const mismos = pool.filter(d => d.cat === w.cat && d !== w);
      const dis = L.varios(n >= 2 && mismos.length >= 3 ? mismos : pool.filter(d => d !== w), H.nOpciones(n) - 1).map(d => d.p);
      // garantizar que las pistas solo encajan con la respuesta
      const encaja = d => d.cat === w.cat && d.tam === w.tam && ['v', 'n', 't', 'b'].every(f => d.m.includes(f) === w.m.includes(f)) && (n < 2 || L.nSilabas(d.p) === L.nSilabas(w.p)) && (n < 3 || L.silabas(d.p)[0] === L.silabas(w.p)[0]);
      if (dis.some(p => encaja(D.porPalabra[p]))) return null;
      return { enunciado: '¿Qué es?', estimulo: { texto: pistas.join(' '), frase: true }, opciones: H.opcEmoji(w.p, dis), etiquetas: true, clave: w.p, palabra: w.p, trasAcierto: '¡Es ' + H.un(w.p) + ' ' + w.p + '!' };
    }
  });

  /* 7. Leer un texto y responder */
  reg({
    id: 'texto-preguntas', nombre: 'Leo y respondo', emoji: '📚',
    desc: 'Comprensión de textos originales (24 textos, 4 niveles, con temas cercanos: Doñana, las fresas de Huelva, las cigüeñas…). El texto sigue visible y se puede escuchar.',
    consigna: 'Lee el texto con calma y responde a las preguntas.',
    items: 3,
    gen(n, ses) {
      if (!ses.texto) {
        const disponibles = D.textos.filter(t => t.nivel === n);
        const p = DX.A.activo();
        const leidos = new Set(p ? p.resultados.filter(r => r.act === 'texto-preguntas').map(r => r.texto) : []);
        ses.texto = L.uno(disponibles.filter(t => !leidos.has(t.id)).length ? disponibles.filter(t => !leidos.has(t.id)) : disponibles);
        ses.qi = 0;
      }
      const t = ses.texto;
      const q = t.q[ses.qi++];
      if (!q) return null;
      return {
        vista: 'texto', texto: t, enunciado: q[0], opciones: L.mezclar([{ txt: q[1], ok: true }, { txt: q[2], ok: false }, { txt: q[3], ok: false }]),
        clave: t.id + ses.qi, crudo: true
      };
    }
  });
  M.vistas.texto = function (zona, it, responder) {
    const a = DX.A.ajustesLectura();
    const det = U.h(`<details class="texto-plegable" open><summary>📄 ${U.esc(it.texto.titulo)} <span class="mini-oir" role="button" aria-label="Escuchar el texto">🔊</span></summary><div class="texto-lectura lect">${U.formatear(it.texto.texto, a)}</div></details>`);
    U.aplicarAjustes(U.$('.texto-lectura', det), a);
    U.$('.mini-oir', det).onclick = e => { e.preventDefault(); e.stopPropagation(); DX.leerConResaltado(U.$('.texto-lectura', det), it.texto.texto); };
    zona.appendChild(det);
    const sub = U.h('<div></div>'); zona.appendChild(sub);
    M.vistas.eleccion(sub, Object.assign({}, it, { estimulo: null }), responder);
  };
})(window.DX);

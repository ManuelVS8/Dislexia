/* ==========================================================
   motor.js — Registro de actividades, ayudas para generadores
   y ejecución de sesiones con todas las vistas de juego
   ========================================================== */
(function (DX) {
  'use strict';
  const M = { acts: [], porId: {}, vistas: {} };
  const U = DX.ui, L = DX.L;

  M.BLOQUES = [
    { id: 'fono', icono: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', glifo: 'ca·sa', corto: 'Sonidos', nombre: 'Sonidos y sílabas', sub: 'Conciencia fonológica', emoji: '👂', color: '#E76F51' },
    { id: 'visual', icono: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', glifo: 'b d', corto: 'Visual', nombre: 'Ojo de lince', sub: 'Discriminación visual', emoji: '🔎', color: '#2A9D8F' },
    { id: 'silabas', icono: '<rect x="2.5" y="7" width="8.5" height="10" rx="2"/><rect x="13" y="7" width="8.5" height="10" rx="2"/>', glifo: 'pla', corto: 'Sílabas', nombre: 'Taller de sílabas', sub: 'Directas, inversas y trabadas', emoji: '🧩', color: '#8E6BBF' },
    { id: 'lectura', icono: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>', glifo: 'sol', corto: 'Palabras', nombre: 'Leer palabras', sub: 'Decodificación y léxico', emoji: '📖', color: '#3A86FF' },
    { id: 'fluidez', icono: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4M12 2v3"/>', glifo: '1:00', corto: 'Fluidez', nombre: 'Leer con soltura', sub: 'Fluidez lectora', emoji: '⏱️', color: '#E9A23B' },
    { id: 'compren', icono: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>', glifo: '¿qué?', corto: 'Comprensión', nombre: 'Entender lo que leo', sub: 'Comprensión', emoji: '💭', color: '#2E8B57' },
    { id: 'orto', icono: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', glifo: 'b/v', corto: 'Escritura', nombre: 'Escribir bien', sub: 'Ortografía y escritura', emoji: '✏️', color: '#D1495B' },
    { id: 'memoria', icono: '<rect x="4" y="3" width="11" height="15" rx="2"/><path d="M8 21h10a2 2 0 0 0 2-2V7"/>', glifo: 'abc', corto: 'Memoria', nombre: 'Memoria y orden', sub: 'Memoria secuencial', emoji: '🧠', color: '#5C6BC0' }
  ];
  M.bloque = id => M.BLOQUES.find(b => b.id === id);
  M.icono = b => `<svg class="ico-linea" viewBox="0 0 24 24" aria-hidden="true">${b.icono}</svg>`;

  /* Registro: {id, bloque, nombre, emoji, desc, consigna, niveles, items, gen(nivel, ses)} */
  M.registrar = function (a) {
    a.niveles = a.niveles || [1, 2, 3, 4];
    a.items = a.items || null;
    M.acts.push(a); M.porId[a.id] = a;
  };
  M.deBloque = id => M.acts.filter(a => a.bloque === id);

  /* ---------------- Ayudas para generadores ---------------- */
  const H = M.H = {};
  H.art = function (w) {
    const d = DX.D.porPalabra[w];
    if (d) return d.g === 'f' ? 'la' : 'el';
    return /a$/.test(w) ? 'la' : 'el';
  };
  H.un = w => H.art(w) === 'la' ? 'una' : 'un';
  H.dib = w => (DX.D.porPalabra[w] || {}).e || '';
  H.info = w => DX.D.info[w];

  /* Elige palabras respetando nivel, letras foco del plan y repaso de errores */
  H.palabras = function (ses, filtro, n, opc) {
    opc = opc || {};
    const D = DX.D;
    const base = Object.assign({}, opc.sinNivel ? {} : D.filtroNivel(ses.nivel), filtro || {});
    let pool = D.buscar(base);
    if (pool.length < n * 2 && !opc.sinNivel) { // relajar nivel si hace falta
      const rel = Object.assign({}, filtro || {}); delete rel.nivelMax;
      pool = D.buscar(Object.assign({ maxSil: (base.maxSil || 4) + 1 }, rel));
    }
    if (!pool.length) return [];
    const usadas = ses.usadas;
    const libres = pool.filter(w => !usadas.has(w));
    const fuente = libres.length >= n ? libres : pool;
    const out = [];
    const repaso = (DX.A.repaso() || []).filter(w => fuente.includes(w) && !out.includes(w));
    const letras = ses.letras || [];
    const conFoco = letras.length ? fuente.filter(w => letras.some(l => w.includes(l))) : [];
    let guard = 0;
    while (out.length < n && guard++ < 500) {
      let w;
      const r = L.azar();
      if (repaso.length && r < 0.3) w = repaso.splice(L.ent(0, repaso.length - 1), 1)[0];
      else if (conFoco.length && r < 0.65) w = L.uno(conFoco);
      else w = L.uno(fuente);
      if (w && !out.includes(w)) out.push(w);
      if (out.length >= fuente.length) break;
    }
    if (!opc.noMarcar) out.forEach(w => usadas.add(w));
    return out;
  };
  /* Distractores del mismo conjunto que cumplan una condición */
  H.distractores = function (correcta, pool, n, cond) {
    const c = pool.filter(w => w !== correcta && (!cond || cond(w)));
    return L.varios(L.unicos(c), n);
  };
  /* Opciones de palabra (texto) con la correcta */
  H.opcTexto = function (correcta, distractores, extra) {
    return L.mezclar([{ txt: correcta, ok: true }].concat(distractores.map(d => ({ txt: d, ok: false })))).map(o => Object.assign(o, extra || {}));
  };
  H.opcEmoji = function (correcta, distractores) {
    return L.mezclar([{ emoji: H.dib(correcta), etiqueta: correcta, ok: true }].concat(distractores.map(d => ({ emoji: H.dib(d), etiqueta: d, ok: false }))));
  };
  H.nOpciones = nivel => [3, 3, 4, 4, 4][nivel] || 3;

  /* ---------------- Sesión ---------------- */
  let ses = null;
  M.sesion = () => ses;

  M.iniciar = function (cont, actId, nivel, opc) {
    const act = M.porId[actId];
    opc = opc || {};
    const p = DX.A.activo();
    ses = {
      act, nivel, cont, i: 0, total: opc.items || act.items || DX.A.config().items || 8,
      aciertos: 0, fallos: 0, usadas: new Set(), claves: new Set(), inicio: Date.now(),
      letras: (p && p.plan && p.plan.letras) || [], detalle: [], terminado: false, intento: 0,
      cola: opc.cola || null // para sesiones encadenadas
    };
    U.salidaProtegida = salir => {
      if (!ses || ses.terminado || ses.i === 0) return salir();
      U.confirmar('¿Salir de la actividad?', 'Se perderá el progreso de esta actividad.', 'Salir', 'Seguir jugando').then(si => { if (si) { ses.terminado = true; salir(); } });
    };
    pintarMarco();
    ses.consignaPendiente = act.consigna || null;
    siguiente();
  };

  function pintarMarco() {
    const b = M.bloque(ses.act.bloque);
    ses.cont.innerHTML = `
      <div class="juego">
        <div class="juego-cab">
          <button class="btn-icono" data-acc="atras" aria-label="Volver">←</button>
          <div class="juego-tit">${U.emo(ses.act.emoji)} <span>${U.esc(ses.act.nombre)}</span> <small>Nivel ${ses.nivel}</small></div>
          <button class="btn-icono" data-acc="consigna" aria-label="Escuchar la consigna">🔊</button>
        </div>
        <div class="progreso" aria-hidden="true">${Array.from({ length: ses.total }, (_, k) => `<i data-k="${k}"></i>`).join('')}</div>
        <div class="juego-zona" aria-live="polite"></div>
      </div>`;
    U.$('[data-acc="atras"]', ses.cont).onclick = () => U.atras();
    U.$('[data-acc="consigna"]', ses.cont).onclick = () => {
      const it = ses.item;
      DX.voz.hablar([it && it.enunciadoVoz || (it && it.enunciado) || ses.act.consigna, it && it.voz].filter(Boolean).join('. '));
    };
  }

  function generar() {
    for (let k = 0; k < 40; k++) {
      let it = null;
      try { it = ses.act.gen(ses.nivel, ses); } catch (e) { console.error('Generador', ses.act.id, e); it = null; }
      if (!it) continue;
      const clave = it.clave || JSON.stringify([it.enunciado, it.estimulo, (it.opciones || []).map(o => o.txt || o.emoji)]);
      if (ses.claves.has(clave) && k < 30) continue;
      ses.claves.add(clave);
      return it;
    }
    return null;
  }

  function siguiente() {
    if (!ses || ses.terminado) return;
    if (!document.body.contains(ses.cont) || !U.$('.juego-zona', ses.cont)) { ses.terminado = true; return; } // se salió de la actividad
    if (ses.i >= ses.total) return terminar();
    const it = generar();
    if (!it) { if (ses.i === 0) { ses.cont.querySelector('.juego-zona').innerHTML = '<p class="vacio">No hay suficientes palabras para este nivel. Prueba otro nivel.</p>'; return; } return terminar(); }
    ses.item = it; ses.intento = 0; ses.tItem = Date.now();
    U.$$('.progreso i', ses.cont).forEach((x, k) => x.classList.toggle('actual', k === ses.i));
    const zona = U.$('.juego-zona', ses.cont);
    zona.innerHTML = '';
    zona.classList.remove('entra'); void zona.offsetWidth; zona.classList.add('entra');
    const vista = M.vistas[it.vista || 'eleccion'];
    vista(zona, it, responder);
    const decirItem = () => { if (ses && ses.item === it && it.voz && it.autoVoz !== false) (it.silabear ? DX.voz.silabear(it.silabear) : DX.voz.hablar(it.voz)); };
    if (ses.consignaPendiente) { const c = ses.consignaPendiente; ses.consignaPendiente = null; setTimeout(() => DX.voz.hablar(c).then(() => setTimeout(decirItem, 300)), 150); }
    else setTimeout(decirItem, 250);
  }

  /* correcto: true/false; opc.definitivo fuerza pasar al siguiente */
  function responder(correcto, opc) {
    opc = opc || {};
    const it = ses.item;
    if (!it || ses.terminado) return 'fin';
    if (correcto) {
      U.sonido('bien');
      const alPrimero = ses.intento === 0;
      M.picoDice(it.trasAcierto ? '¡Eso es! ' + it.trasAcierto.replace(/,/g, ' ·') : L.uno(BIEN), true);
      if (alPrimero) { ses.aciertos++; if (it.palabra) DX.A.anotarAcierto(it.palabra); }
      marcar(alPrimero ? 'ok' : 'medio');
      ses.detalle.push({ ok: alPrimero, t: Date.now() - ses.tItem, p: it.palabra || '' });
      const cfg = DX.A.config();
      if (cfg.felicitar && alPrimero && L.azar() < 0.35) DX.voz.hablar(L.uno(['¡Muy bien!', '¡Genial!', '¡Eso es!', '¡Bravo!', '¡Fenomenal!', '¡Lo has conseguido!']));
      ses.i++;
      setTimeout(siguiente, opc.espera || 900);
      return 'ok';
    }
    ses.intento++;
    U.sonido('mal');
    if (ses.intento === 1 && !opc.definitivo) { if (it.pista) U.aviso(it.pista); else M.picoDice(L.uno(MAL), false); return 'reintentar'; }
    // segundo fallo: se muestra la solución y se sigue
    ses.fallos++;
    M.picoDice(it.trasFallo ? 'Era: ' + it.trasFallo : 'No pasa nada, vamos a la siguiente.', false);
    if (it.palabra) DX.A.anotarError(it.palabra);
    marcar('mal');
    ses.detalle.push({ ok: false, t: Date.now() - ses.tItem, p: it.palabra || '' });
    ses.i++;
    setTimeout(siguiente, opc.espera || 2200);
    return 'solucion';
  }
  M.responder = responder;
  /* Picoleo comenta cada respuesta con un globo de texto */
  const BIEN = ['¡Eso es!', '¡Muy bien!', '¡Genial!', '¡Bravo!', '¡Lo has conseguido!', '¡Fenomenal!'];
  const MAL = ['¡Casi! Inténtalo otra vez.', 'Mira bien y prueba de nuevo.', 'Tú puedes, otra vez.'];
  M.picoDice = function (texto, ok) {
    let f = document.getElementById('pico-dice');
    if (!f) { f = U.h('<div id="pico-dice" class="pico-dice" aria-hidden="true"><img src="img/picoleo-s.png" alt=""><div class="burbuja"></div></div>'); document.body.appendChild(f); }
    f.lastChild.textContent = texto; f.classList.toggle('mal', ok === false);
    f.classList.remove('ve'); void f.offsetWidth; f.classList.add('ve');
    clearTimeout(M._tPico); M._tPico = setTimeout(() => f.classList.remove('ve'), 2300);
  };
  function marcar(c) { const x = U.$(`.progreso i[data-k="${ses.i}"]`, ses.cont); if (x) x.className = c; }

  function terminar() {
    ses.terminado = true;
    U.salidaProtegida = null;
    const hechos = ses.detalle.length || 1;
    const pct = Math.round(100 * ses.aciertos / hechos);
    const estrellas = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
    const seg = Math.round((Date.now() - ses.inicio) / 1000);
    DX.A.registrar({ act: ses.act.id, bloque: ses.act.bloque, niv: ses.nivel, ac: ses.aciertos, tot: hechos, seg, texto: ses.texto ? ses.texto.id : undefined });
    const nuevas = DX.A.sumarEstrellas(estrellas);
    U.sonido('fin');
    let consejo = '';
    if (pct >= 90 && ses.nivel < 4 && ses.act.niveles.includes(ses.nivel + 1)) consejo = 'subir';
    else if (pct < 50 && ses.nivel > 1) consejo = 'bajar';
    const zona = U.$('.juego-zona', ses.cont);
    zona.innerHTML = `
      <div class="final">
        <img class="final-pico" src="img/picoleo.png" alt="">
        <div class="final-estrellas">${[1, 2, 3].map(k => `<span class="estrella ${k <= estrellas ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${pct >= 90 ? '¡Extraordinario!' : pct >= 70 ? '¡Muy bien!' : '¡Buen trabajo!'}</h2>
        <p class="final-datos">${ses.aciertos} de ${hechos} a la primera, en ${Math.floor(seg / 60)} min ${seg % 60} s</p>
        ${nuevas.length ? `<div class="pegatina-nueva">Nueva pegatina ${nuevas.map(e => U.emo(e, 'grande')).join(' ')}</div>` : ''}
        ${consejo === 'subir' ? `<p class="consejo">Lo dominas. Puedes pasar al <b>nivel ${ses.nivel + 1}</b>.</p>` : ''}
        ${consejo === 'bajar' ? `<p class="consejo">Vamos a practicar un poco más en el <b>nivel ${ses.nivel - 1}</b>.</p>` : ''}
        <div class="final-botones">
          ${consejo === 'subir' ? `<button class="btn primario" data-f="subir">Subir al nivel ${ses.nivel + 1}</button>` : ''}
          ${consejo === 'bajar' ? `<button class="btn primario" data-f="bajar">Nivel ${ses.nivel - 1}</button>` : ''}
          <button class="btn ${consejo ? '' : 'primario'}" data-f="otra">Otra vez</button>
          ${ses.cola && ses.cola.length ? '<button class="btn primario" data-f="cola">Siguiente actividad</button>' : '<button class="btn" data-f="volver">Elegir otra</button>'}
        </div>
      </div>`;
    const act = ses.act, niv = ses.nivel, cola = ses.cola;
    if (consejo === 'subir') DX.A.fijarNivel(act.id, niv + 1);
    if (consejo === 'bajar') DX.A.fijarNivel(act.id, niv - 1);
    if (!consejo) DX.A.fijarNivel(act.id, niv);
    U.$$('[data-f]', zona).forEach(b => b.onclick = () => {
      const f = b.dataset.f;
      if (f === 'subir') M.iniciar(ses.cont, act.id, niv + 1);
      else if (f === 'bajar') M.iniciar(ses.cont, act.id, niv - 1);
      else if (f === 'otra') M.iniciar(ses.cont, act.id, consejo === 'subir' ? niv : niv);
      else if (f === 'cola') { const sig = cola.shift(); U.ir('jugar', { act: sig, cola }, true); }
      else U.atras();
    });
    if (DX.app && DX.app.alTerminar) DX.app.alTerminar(act, pct);
  }

  /* ================= VISTAS ================= */
  function cabecera(zona, it) {
    const a = DX.A.ajustesLectura();
    const div = U.h(`<div class="item-cab"></div>`);
    if (it.enunciado) div.appendChild(U.h(`<p class="enunciado">${U.esc(it.enunciado)}</p>`));
    if (it.estimulo) {
      const e = it.estimulo;
      const est = U.h(`<div class="estimulo"></div>`);
      if (e.emoji) est.appendChild(U.h(`<div class="est-emoji">${U.emo(e.emoji)}</div>`));
      if (e.html) est.appendChild(U.h(`<div class="est-html">${e.html}</div>`));
      if (e.texto != null) {
        const t = U.h(`<div class="est-texto lect ${e.grande ? 'muy-grande' : ''} ${e.frase ? 'frase' : ''}">${e.crudo ? U.esc(e.texto) : U.formatear(e.texto, a)}</div>`);
        U.aplicarAjustes(t, a); est.appendChild(t);
      }
      if (e.cajas) est.appendChild(U.h(`<div class="cajas">${e.cajas.map(c => `<span class="caja ${c ? '' : 'vacia'}">${c ? U.esc(c) : '?'}</span>`).join('')}</div>`));
      if (e.oir) {
        const b = U.h(`<button class="btn-oir" aria-label="Escuchar">🔊 Escuchar</button>`);
        b.onclick = () => e.silabear ? DX.voz.silabear(e.silabear) : DX.voz.hablar(e.oir);
        est.appendChild(b);
      }
      div.appendChild(est);
    }
    zona.appendChild(div);
    return div;
  }

  /* --- Elegir una opción --- */
  M.vistas.eleccion = function (zona, it, responder) {
    cabecera(zona, it);
    const a = DX.A.ajustesLectura();
    const n = it.opciones.length;
    const grid = U.h(`<div class="opciones ${it.opcClase || ''} n${n}"></div>`);
    it.opciones.forEach(o => {
      const b = U.h(`<button class="opcion ${o.emoji ? 'con-emoji' : ''}"></button>`);
      if (o.emoji) b.innerHTML = U.emo(o.emoji) + (o.etiqueta && it.etiquetas ? `<span class="etq">${U.esc(o.etiqueta)}</span>` : '');
      else if (o.html) b.innerHTML = o.html;
      else { b.innerHTML = `<span class="lect">${it.crudo ? U.esc(o.txt) : U.formatear(o.txt, a)}</span>`; U.aplicarAjustes(b.firstChild, a); b.classList.add('texto'); }
      if (o.label) b.setAttribute('aria-label', o.label);
      if (o.voz && it.opcVoz) {
        const s = U.h(`<span class="mini-oir" role="button" aria-label="Escuchar opción">🔊</span>`);
        s.onclick = ev => { ev.stopPropagation(); DX.voz.hablar(o.voz); };
        b.appendChild(s);
      }
      b.onclick = () => {
        if (b.disabled) return;
        const r = responder(!!o.ok);
        if (o.ok) { b.classList.add('bien'); U.$$('.opcion', grid).forEach(x => x.disabled = true); }
        else {
          b.classList.add('mal'); b.disabled = true;
          if (r === 'solucion') {
            U.$$('.opcion', grid).forEach((x, k) => { x.disabled = true; if (it.opciones[k].ok) x.classList.add('solucion'); });
            if (it.trasFallo) DX.voz.hablar(it.trasFallo);
          }
        }
        if (o.ok && it.trasAcierto) DX.voz.hablar(it.trasAcierto);
      };
      grid.appendChild(b);
    });
    zona.appendChild(grid);
  };

  /* --- Destello: se ve un momento y se oculta --- */
  M.vistas.flash = function (zona, it, responder) {
    const a = DX.A.ajustesLectura();
    zona.appendChild(U.h(`<p class="enunciado">${U.esc(it.enunciado)}</p>`));
    const caja = U.h(`<div class="flash-caja lect"><button class="btn primario">👀 Mostrar</button></div>`);
    U.aplicarAjustes(caja, a);
    zona.appendChild(caja);
    caja.firstChild.onclick = () => {
      caja.innerHTML = `<span class="flash-palabra">${U.formatear(it.mostrar, a)}</span>`;
      setTimeout(() => {
        caja.innerHTML = '<span class="flash-oculto">¿Cuál era?</span>';
        const sub = U.h('<div></div>'); zona.appendChild(sub);
        M.vistas.eleccion(sub, Object.assign({}, it, { enunciado: '', estimulo: null }), responder);
      }, it.ms || 1500);
    };
  };

  /* --- Ordenar piezas --- */
  M.vistas.ordenar = function (zona, it, responder) {
    cabecera(zona, it);
    const a = DX.A.ajustesLectura();
    const resp = U.h(`<div class="ordenar-resp lect" aria-label="Tu respuesta"></div>`);
    const banco = U.h(`<div class="ordenar-banco lect"></div>`);
    U.aplicarAjustes(resp, a); U.aplicarAjustes(banco, a);
    const piezas = it.piezas.map((t, k) => ({ t, k }));
    const elegido = [];
    const pinta = () => {
      resp.innerHTML = elegido.length ? '' : `<span class="hueco-txt">Toca las piezas en orden</span>`;
      elegido.forEach((p, k) => {
        const b = U.h(`<button class="pieza puesta">${U.esc(p.t)}</button>`);
        b.onclick = () => { elegido.splice(k, 1); pinta(); };
        resp.appendChild(b);
      });
      banco.innerHTML = '';
      piezas.forEach(p => {
        const usado = elegido.includes(p);
        const b = U.h(`<button class="pieza ${usado ? 'usada' : ''}" ${usado ? 'disabled' : ''}>${U.esc(p.t)}</button>`);
        b.onclick = () => { U.sonido('toque'); if (it.vozPieza) DX.voz.hablar(p.t); elegido.push(p); pinta(); if (elegido.length === it.solucion.length) comprobar(); };
        banco.appendChild(b);
      });
    };
    const comprobar = () => {
      const r = elegido.map(p => p.t).join(it.unir == null ? '' : it.unir);
      const sol = it.solucion.join(it.unir == null ? '' : it.unir);
      const ok = it.validar ? it.validar(r) : r === sol;
      const res = responder(ok);
      if (ok) { resp.classList.add('bien'); U.$$('button', zona).forEach(b => b.disabled = true); if (it.trasAcierto) DX.voz.hablar(it.trasAcierto); }
      else if (res === 'reintentar') { resp.classList.add('mal'); setTimeout(() => { resp.classList.remove('mal'); elegido.length = 0; pinta(); }, 700); }
      else { resp.classList.add('mal'); resp.innerHTML = `<span class="solucion-txt">${U.esc(sol)}</span>`; U.$$('button', zona).forEach(b => b.disabled = true); }
    };
    zona.appendChild(resp); zona.appendChild(banco);
    pinta();
  };

  /* --- Buscar todas las coincidencias en una cuadrícula --- */
  M.vistas.buscar = function (zona, it, responder) {
    cabecera(zona, it);
    const a = DX.A.ajustesLectura();
    const total = it.celdas.filter(c => c.ok).length;
    let hallados = 0, errores = 0;
    const cont = U.h(`<p class="contador">Encontradas: <b>0</b> de ${total}</p>`);
    const grid = U.h(`<div class="cuadricula lect" style="--cols:${it.cols || 6}"></div>`);
    U.aplicarAjustes(grid, a);
    it.celdas.forEach(c => {
      const b = U.h(`<button class="celda">${U.esc(c.txt)}</button>`);
      if (c.estilo) b.setAttribute('style', c.estilo);
      b.onclick = () => {
        if (b.classList.contains('hallada')) return;
        if (c.ok) { b.classList.add('hallada'); hallados++; U.sonido('toque'); U.$('b', cont).textContent = hallados; if (hallados === total) fin(); }
        else { errores++; b.classList.add('error'); U.sonido('mal'); setTimeout(() => b.classList.remove('error'), 500); }
      };
      grid.appendChild(b);
    });
    const fin = () => {
      U.$$('.celda', grid).forEach(b => b.disabled = true);
      const ok = errores <= (it.tolerancia == null ? 1 : it.tolerancia);
      if (!ok) U.aviso('Has tocado ' + errores + ' que no eran. ¡Fíjate bien la próxima vez!');
      responder(ok, { definitivo: true, espera: 1100 });
    };
    const btn = U.h(`<button class="btn">No encuentro más</button>`);
    btn.onclick = () => {
      U.$$('.celda', grid).forEach((b, k) => { b.disabled = true; if (it.celdas[k].ok && !b.classList.contains('hallada')) b.classList.add('solucion'); });
      responder(false, { definitivo: true, espera: 2000 });
    };
    zona.appendChild(cont); zona.appendChild(grid); zona.appendChild(btn);
  };

  /* --- Separar palabras unidas --- */
  M.vistas.separar = function (zona, it, responder) {
    cabecera(zona, it);
    const a = DX.A.ajustesLectura();
    const letras = it.palabras.join('').split('');
    const cortesOk = new Set(); let acum = 0;
    it.palabras.slice(0, -1).forEach(p => { acum += p.length; cortesOk.add(acum); });
    const cortes = new Set();
    const caja = U.h(`<div class="separar lect"></div>`);
    U.aplicarAjustes(caja, a);
    const pinta = () => {
      caja.innerHTML = '';
      letras.forEach((l, k) => {
        caja.appendChild(U.h(`<span class="sep-letra">${U.esc(l)}</span>`));
        if (k < letras.length - 1) {
          const g = U.h(`<button class="sep-hueco ${cortes.has(k + 1) ? 'on' : ''}" aria-label="Separar aquí"></button>`);
          g.onclick = () => { if (cortes.has(k + 1)) cortes.delete(k + 1); else cortes.add(k + 1); U.sonido('toque'); pinta(); };
          caja.appendChild(g);
        }
      });
    };
    pinta();
    const btn = U.h(`<button class="btn primario">Comprobar</button>`);
    btn.onclick = () => {
      const ok = cortes.size === cortesOk.size && [...cortes].every(c => cortesOk.has(c));
      const r = responder(ok);
      if (ok) { caja.classList.add('bien'); btn.disabled = true; }
      else if (r === 'solucion') { caja.innerHTML = `<span class="solucion-txt">${U.esc(it.palabras.join(' '))}</span>`; btn.disabled = true; }
      else { caja.classList.add('mal'); setTimeout(() => caja.classList.remove('mal'), 600); }
    };
    zona.appendChild(caja); zona.appendChild(btn);
  };

  /* --- Construir una palabra con fichas de letras o sílabas --- */
  M.vistas.construir = function (zona, it, responder) {
    cabecera(zona, it);
    const a = DX.A.ajustesLectura();
    const sol = it.solucion; // array de piezas
    const huecos = U.h(`<div class="huecos lect"></div>`);
    const banco = U.h(`<div class="ordenar-banco lect"></div>`);
    U.aplicarAjustes(huecos, a); U.aplicarAjustes(banco, a);
    const fichas = it.fichas.map((t, k) => ({ t, k }));
    const puestas = [];
    const pinta = () => {
      huecos.innerHTML = '';
      sol.forEach((_, k) => {
        const p = puestas[k];
        const b = U.h(`<button class="hueco ${p ? 'lleno' : ''}">${p ? U.esc(p.t) : ''}</button>`);
        b.onclick = () => { if (p) { puestas.splice(k, 1); pinta(); } };
        huecos.appendChild(b);
      });
      banco.innerHTML = '';
      fichas.forEach(f => {
        const usada = puestas.includes(f);
        const b = U.h(`<button class="pieza ${usada ? 'usada' : ''}" ${usada ? 'disabled' : ''}>${U.esc(f.t)}</button>`);
        b.onclick = () => { if (puestas.length >= sol.length) return; U.sonido('toque'); puestas.push(f); pinta(); if (puestas.length === sol.length) comprobar(); };
        banco.appendChild(b);
      });
    };
    const comprobar = () => {
      const r = puestas.map(p => p.t).join('');
      const ok = r === sol.join('');
      const res = responder(ok);
      if (ok) { huecos.classList.add('bien'); U.$$('button', zona).forEach(b => b.disabled = true); if (it.trasAcierto) DX.voz.hablar(it.trasAcierto); }
      else if (res === 'reintentar') { huecos.classList.add('mal'); setTimeout(() => { huecos.classList.remove('mal'); puestas.length = 0; pinta(); }, 700); }
      else { huecos.innerHTML = `<span class="solucion-txt">${U.esc(sol.join(''))}</span>`; U.$$('button', zona).forEach(b => b.disabled = true); }
    };
    zona.appendChild(huecos); zona.appendChild(banco);
    const borrar = U.h(`<button class="btn">⌫ Borrar</button>`);
    borrar.onclick = () => { puestas.pop(); pinta(); };
    zona.appendChild(borrar);
    pinta();
  };

  /* --- Escribir con el teclado (dictado) --- */
  M.vistas.teclado = function (zona, it, responder) {
    cabecera(zona, it);
    const a = DX.A.ajustesLectura();
    const f = U.h(`<form class="dictado"><input class="lect" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Escribe aquí"><button class="btn primario">Comprobar</button></form>`);
    U.aplicarAjustes(U.$('input', f), a);
    f.onsubmit = e => {
      e.preventDefault();
      const inp = U.$('input', f);
      const v = inp.value.trim().toLowerCase();
      if (!v) return;
      const sol = it.solucion.toLowerCase();
      let ok = v === sol;
      if (!ok && L.quitarTildes(v) === L.quitarTildes(sol) && !it.exigirTilde) { ok = true; U.aviso('¡Bien! Ojo con la tilde: ' + it.solucion); }
      const r = responder(ok);
      if (ok) { inp.classList.add('bien'); inp.disabled = true; }
      else if (r === 'solucion') { inp.value = it.solucion; inp.classList.add('mal'); inp.disabled = true; }
      else { inp.classList.add('mal'); setTimeout(() => { inp.classList.remove('mal'); inp.select(); }, 600); }
    };
    zona.appendChild(f);
    setTimeout(() => U.$('input', f).focus(), 300);
  };

  /* --- Memoria de parejas --- */
  M.vistas.parejas = function (zona, it, responder) {
    cabecera(zona, it);
    const cartas = L.mezclar(it.pares.flatMap((p, k) => [{ k, c: p[0] }, { k, c: p[1] }]));
    const grid = U.h(`<div class="parejas" style="--cols:${cartas.length > 12 ? 5 : 4}"></div>`);
    let abiertas = [], hechas = 0, intentos = 0;
    cartas.forEach(c => {
      const b = U.h(`<button class="carta" aria-label="Carta"><span class="dorso">?</span><span class="cara">${c.c.e ? U.emo(c.c.e) : `<span class="lect">${U.esc(c.c.t)}</span>`}</span></button>`);
      b.onclick = () => {
        if (b.classList.contains('abierta') || abiertas.length === 2) return;
        b.classList.add('abierta'); abiertas.push({ b, c });
        if (c.c.voz) DX.voz.hablar(c.c.voz);
        if (abiertas.length === 2) {
          intentos++;
          const [x, y] = abiertas;
          if (x.c.k === y.c.k) {
            U.sonido('bien'); x.b.classList.add('hecha'); y.b.classList.add('hecha'); abiertas = []; hechas++;
            if (hechas === it.pares.length) responder(intentos <= it.pares.length * 2, { definitivo: true, espera: 1200 });
          } else setTimeout(() => { x.b.classList.remove('abierta'); y.b.classList.remove('abierta'); abiertas = []; }, 1000);
        }
      };
      grid.appendChild(b);
    });
    U.aplicarAjustes(grid);
    zona.appendChild(grid);
  };

  /* --- Ver una secuencia y reproducirla --- */
  M.vistas.secuencia = function (zona, it, responder) {
    zona.appendChild(U.h(`<p class="enunciado">${U.esc(it.enunciado)}</p>`));
    const a = DX.A.ajustesLectura();
    const caja = U.h(`<div class="secuencia lect"><button class="btn primario">👀 Ver la serie</button></div>`);
    U.aplicarAjustes(caja, a);
    zona.appendChild(caja);
    caja.firstChild.onclick = () => {
      caja.innerHTML = it.serie.map(s => `<span class="sec-el">${it.emoji ? U.emo(s) : U.esc(s)}</span>`).join('');
      if (it.decir) DX.voz.hablar(it.serie.join(', '));
      setTimeout(() => {
        caja.innerHTML = '<span class="flash-oculto">Ahora tú: ponlos en el mismo orden</span>';
        const sub = U.h('<div></div>'); zona.appendChild(sub);
        if (it.emoji) {
          M.vistas.ordenarEmoji(sub, it, responder);
        } else M.vistas.ordenar(sub, { piezas: L.mezclar(it.serie.concat(it.extra || [])), solucion: it.serie, unir: ' ', validar: r => r === it.serie.join(' ') }, responder);
      }, it.ms || 3000);
    };
  };
  M.vistas.ordenarEmoji = function (zona, it, responder) {
    const elegido = [];
    const resp = U.h(`<div class="ordenar-resp emojis"></div>`);
    const banco = U.h(`<div class="ordenar-banco emojis"></div>`);
    const piezas = L.mezclar(it.serie.concat(it.extra || [])).map((e, k) => ({ e, k }));
    const pinta = () => {
      resp.innerHTML = elegido.map(p => `<span class="pieza puesta">${U.emo(p.e)}</span>`).join('') || '<span class="hueco-txt">Toca en orden</span>';
      banco.innerHTML = '';
      piezas.forEach(p => {
        const usado = elegido.includes(p);
        const b = U.h(`<button class="pieza ${usado ? 'usada' : ''}" ${usado ? 'disabled' : ''}>${U.emo(p.e)}</button>`);
        b.onclick = () => {
          elegido.push(p); pinta();
          if (elegido.length === it.serie.length) {
            const ok = elegido.every((x, k) => x.e === it.serie[k]);
            const r = responder(ok);
            if (r === 'reintentar') setTimeout(() => { elegido.length = 0; pinta(); }, 600);
            else { U.$$('button', zona).forEach(x => x.disabled = true); if (!ok) resp.innerHTML = it.serie.map(e => `<span class="pieza solucion">${U.emo(e)}</span>`).join(''); }
          }
        };
        banco.appendChild(b);
      });
    };
    zona.appendChild(resp); zona.appendChild(banco); pinta();
  };

  /* --- Seguir instrucciones escritas (figuras) --- */
  M.vistas.instruccion = function (zona, it, responder) {
    cabecera(zona, it);
    const grid = U.h(`<div class="figuras"></div>`);
    let paso = 0;
    it.figuras.forEach((f, k) => {
      const b = U.h(`<button class="figura" aria-label="${U.esc(f.nombre)}">${f.svg}</button>`);
      b.onclick = () => {
        const objetivo = it.orden[paso];
        if (k === objetivo) {
          b.classList.add('bien'); b.disabled = true; paso++;
          if (paso === it.orden.length) { U.$$('.figura', grid).forEach(x => x.disabled = true); responder(true); }
          else U.sonido('toque');
        } else {
          const r = responder(false);
          if (r === 'solucion') { U.$$('.figura', grid).forEach((x, j) => { x.disabled = true; if (it.orden.includes(j)) x.classList.add('solucion'); }); }
          else { b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 500); paso = 0; U.$$('.figura', grid).forEach(x => { x.classList.remove('bien'); x.disabled = false; }); }
        }
      };
      grid.appendChild(b);
    });
    zona.appendChild(grid);
  };

  DX.motor = M;
})(window.DX = window.DX || {});

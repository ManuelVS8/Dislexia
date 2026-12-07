/* ==========================================================
   app.js — Arranque, pantallas principales e instalación
   ========================================================== */
(function (DX) {
  'use strict';
  const U = DX.ui, A = DX.A, M = DX.motor, D = DX.D, L = DX.L;
  const app = DX.app = {};

  /* ---------- Inicio: panel del especialista ---------- */
  const DIA = 86400000;
  function iniciales(n) {
    const w = String(n || '?').trim().split(/\s+/).filter(Boolean);
    return ((w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)) || '?').toUpperCase();
  }
  function ultima(p) { const r = p.resultados; return r && r.length ? r[r.length - 1].fecha : 0; }
  function hace(f) {
    if (!f) return 'sin sesiones';
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const d = Math.floor((hoy - new Date(f).setHours(0, 0, 0, 0)) / DIA);
    if (d <= 0) return 'hoy'; if (d === 1) return 'ayer'; if (d < 14) return 'hace ' + d + ' días';
    const sem = Math.round(d / 7); return sem < 9 ? 'hace ' + sem + ' semanas' : 'hace meses';
  }
  const cursoTxt = p => p.curso ? p.curso + '.º' : '';
  const ordenados = () => A.datos().perfiles.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  function filaAlumno(x, activo) {
    const det = [cursoTxt(x), hace(ultima(x))].filter(Boolean).join(', ');
    return `<button class="pa-al ${activo ? 'on' : ''}" data-p="${x.id}"><span class="ini">${U.esc(iniciales(x.nombre))}</span><span><b>${U.esc(x.nombre)}</b><small>${U.esc(det)}</small></span></button>`;
  }
  function listaAlumnos(p) {
    const ps = ordenados();
    return `${ps.map(x => filaAlumno(x, p && x.id === p.id)).join('')}
      <button class="pa-mas" data-a="nuevo"><span class="ini">+</span>Añadir alumno</button>
      <button class="pa-libre ${p ? '' : 'on'}" data-a="libre">Práctica libre (no se guarda)</button>`;
  }
  function elegirAlumno(id) {
    if (id) A.activar(id); else A.salirPerfil();
    U.refrescarCabecera(); aplicarVoz(); U.ir('inicio', {}, true);
  }
  function nuevoAlumno() { puertaEspecialista(() => DX.crearPerfil().then(n => { if (n) elegirAlumno(n.id); })); }
  function enlazarAlumnos(raiz, alElegir) {
    U.$$('[data-p]', raiz).forEach(b => b.onclick = () => { if (alElegir) alElegir(); elegirAlumno(b.dataset.p); });
    U.$$('[data-a="nuevo"]', raiz).forEach(b => b.onclick = () => { if (alElegir) alElegir(); nuevoAlumno(); });
    U.$$('[data-a="libre"]', raiz).forEach(b => b.onclick = () => { if (alElegir) alElegir(); elegirAlumno(null); });
  }

  const sinMarcas = t => t.replace(/<[^>]+>/g, '');
  function estrellasArea(n, total) { const k = n === 0 ? 0 : n >= total ? 3 : n / total > .5 ? 2 : 1; return '★'.repeat(k) + '☆'.repeat(3 - k); }
  const HOLA = ['¿A qué jugamos hoy?', '¿Empezamos?', '¡Hoy vamos a leer genial!', 'Elige un juego y ¡a por él!'];

  U.pantalla('inicio', cont => {
    const p = A.activo();
    const hay = A.datos().perfiles.length > 0;
    const favs = p ? p.plan.favoritas.filter(id => M.porId[id]) : [];
    const pico = '<img class="pico" src="img/picoleo.png" alt="Picoleo">';
    let cabeza;
    if (p) {
      const mes = new Date(); mes.setDate(1); mes.setHours(0, 0, 0, 0);
      const nMes = p.resultados.filter(r => r.fecha >= +mes).length;
      const linea = [p.curso ? p.curso + '.º de Primaria' : '', nMes === 1 ? '1 actividad este mes' : nMes + ' actividades este mes'].filter(Boolean).join(', ');
      cabeza = `<div class="pa-top"><button class="pa-chip" data-a="cambiar"><span class="ini">${U.esc(iniciales(p.nombre))}</span>${U.esc(p.nombre)} ▾</button><button class="pa-estr" data-a="album"><b>★</b> ${p.estrellas}</button></div>
        <div class="pa-hola">${pico}<div class="burbuja">¡Hola, ${U.esc(p.nombre.split(' ')[0])}! ${L.uno(HOLA)}</div></div>
        ${favs.length
          ? `<div class="pa-sesion"><span><b>Sesión de hoy</b><small>${favs.length === 1 ? '1 juego preparado' : favs.length + ' juegos preparados'}</small></span><button class="btn mar" data-a="sesion">¡Vamos!</button></div>`
          : `<div class="pa-sesion"><span><b>Sin sesión preparada</b><small>El especialista elige sus juegos en la ficha</small></span><button class="btn mar" data-a="preparar">Preparar</button></div>`}
        <div class="pa-ficha"><span class="pa-datos">${U.esc(linea)}</span><button class="enlace" data-a="ficha">Ficha del alumno</button>${p.plan.letras && p.plan.letras.length ? `<span class="pa-foco">Insistir en ${p.plan.letras.map(l => `<span class="chip">${U.esc(l)}</span>`).join('')}</span>` : ''}</div>`;
    } else {
      cabeza = `<div class="pa-hola">${pico}<div class="burbuja">${hay ? '¡Hola! Elige quién va a jugar, o prueba un juego sin guardar nada.' : '¡Hola! Añade a tu primer alumno para guardar su progreso. También puedes probar sin guardar.'}</div></div>
        <div class="pa-sesion"><span><b>${hay ? 'Práctica libre' : 'Primer alumno'}</b><small>${hay ? 'No se guarda lo que se juegue' : 'Basta un nombre o un alias'}</small></span><button class="btn mar" data-a="${hay ? 'cambiar' : 'nuevo'}">${hay ? 'Elegir alumno' : 'Añadir alumno'}</button></div>`;
    }
    const areas = M.BLOQUES.map(b => {
      const acts = M.deBloque(b.id).filter(a => !a.oculta);
      let pie = `<small>${acts.length} juegos</small>`, est = '';
      if (p) {
        const hechas = new Set(p.resultados.filter(r => r.bloque === b.id).map(r => r.act));
        const n = acts.filter(a => hechas.has(a.id)).length;
        pie = `<small>${n} de ${acts.length} probados</small>`;
        est = `<span class="mun-est" aria-hidden="true">${estrellasArea(n, acts.length)}</span>`;
      }
      return `<button class="mundo" data-b="${b.id}" style="--bc:${b.color}">${est}<span class="mun-g" aria-hidden="true">${sinMarcas(b.glifo)}</span><b>${U.esc(b.nombre)}</b>${pie}</button>`;
    }).join('');
    cont.innerHTML = `<div class="panel-inicio">
      <aside class="pa-lat" aria-label="Alumnado"><h2>Alumnado</h2>${listaAlumnos(p)}
        <div class="pa-lat-pie"><button class="enlace" data-a="guia">Guía para el profesorado</button></div></aside>
      <div class="pa-main">${cabeza}<div class="pa-areas">${areas}</div>
        <div class="pa-pie-movil"><button class="enlace" data-a="guia">Guía para el profesorado</button></div></div></div>`;
    enlazarBloques(cont);
    enlazarAlumnos(U.$('.pa-lat', cont));
    const on = (sel, fn) => U.$$(sel, cont).forEach(b => b.onclick = fn);
    on('.pa-main [data-a="nuevo"]', nuevoAlumno);
    on('[data-a="sesion"]', () => iniciarSesion(favs));
    on('[data-a="preparar"]', () => puertaEspecialista(() => U.ir('perfil', { tab: 'plan' })));
    on('[data-a="ficha"]', () => puertaEspecialista(() => U.ir('perfil', { tab: 'plan' })));
    on('[data-a="album"]', () => U.ir('album'));
    on('[data-a="guia"]', () => U.ir('guia'));
    on('.pa-main [data-a="cambiar"]', () => U.modal({
      titulo: 'Elegir alumno', html: `<div class="pa-modal">${listaAlumnos(p)}</div>`, botones: [{ txt: 'Cerrar', valor: null }],
      alAbrir: (f, cerrar) => enlazarAlumnos(f, () => cerrar(null))
    }));
  });

  function enlazarBloques(cont) { U.$$('[data-b]', cont).forEach(b => b.onclick = () => U.ir('bloque', { id: b.dataset.b })); }

  /* ---------- Lista de actividades de un bloque ---------- */
  U.pantalla('bloque', (cont, prm) => {
    const b = M.bloque(prm.id);
    if (!b) return U.ir('inicio', {}, true);
    const p = A.activo();
    const verDesc = !!app.modoEsp;
    cont.innerHTML = `<div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><span style="flex:1"></span>
      <button class="btn ${verDesc ? 'primario' : ''}" data-a="info" aria-pressed="${verDesc}">${verDesc ? 'Ocultar explicaciones' : 'Ver explicaciones'}</button></div>
      <div class="cab-bloque" style="--bc:${b.color}"><span class="mun-g" aria-hidden="true">${sinMarcas(b.glifo)}</span><div><h1>${U.esc(b.nombre)}</h1><p>${U.esc(b.sub)}</p></div></div>
      <div class="actividades">${M.deBloque(b.id).filter(a => !a.oculta).map(a => `
        <button class="actividad ${a.especialista ? 'esp' : ''}" data-act="${a.id}">${U.emo(a.emoji)}<b>${U.esc(a.nombre)}</b>
        <span>${p && p.plan.favoritas.includes(a.id) ? '<span class="fav">En su sesión</span>' : ''}${a.pantalla ? '' : `<span class="nivel-ins">Nivel ${A.nivel(a.id)}</span>`}</span>
        ${verDesc ? `<span class="desc">${U.esc(a.desc)}</span>` : (a.especialista ? '<span class="desc">Con el especialista</span>' : '')}</button>`).join('')}</div>`;
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    U.$('[data-a="info"]', cont).onclick = () => { app.modoEsp = !app.modoEsp; U.ir('bloque', prm, true); };
    U.$$('[data-act]', cont).forEach(x => x.onclick = () => abrirActividad(x.dataset.act));
  });

  function abrirActividad(id) {
    const a = M.porId[id];
    if (a.pantalla) return U.ir(a.pantalla, {});
    U.ir('jugar', { act: id });
  }

  /* ---------- Jugar ---------- */
  U.pantalla('jugar', (cont, prm) => {
    const a = M.porId[prm.act];
    if (!a) return U.ir('inicio', {}, true);
    if (a.pantalla) return U.ir(a.pantalla, {}, true);
    let nivel = prm.nivel || A.nivel(a.id);
    if (!a.niveles.includes(nivel)) nivel = a.niveles[0];
    const b = M.bloque(a.bloque);
    if (prm.directo) return M.iniciar(cont, a.id, nivel, { cola: prm.cola });
    cont.innerHTML = `<div class="juego">
      <div class="juego-cab"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><div class="juego-tit">${U.emo(a.emoji)} <span>${U.esc(a.nombre)}</span></div></div>
      <div class="juego-zona" style="justify-content:center">
        <div class="est-emoji">${U.emo(a.emoji)}</div>
        <p class="enunciado">${U.esc(a.consigna || a.nombre)}</p>
        <div class="selector-fila" role="group" aria-label="Nivel">${[1, 2, 3, 4].map(n => `<button class="chip ${n === nivel ? 'on' : ''}" data-n="${n}" ${a.niveles.includes(n) ? '' : 'disabled'}>Nivel ${n}</button>`).join('')}</div>
        <button class="btn primario" data-a="go" style="font-size:1.3rem;min-width:220px;min-height:64px">Empezar</button>
        <details class="nota" style="max-width:640px"><summary>Para el especialista</summary><p>${U.esc(a.desc)}</p></details>
        ${prm.cola && prm.cola.length ? `<p class="nota">Después: ${prm.cola.map(id => U.esc(M.porId[id].nombre)).join(', ')}</p>` : ''}
      </div></div>`;
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    U.$$('[data-n]', cont).forEach(x => x.onclick = () => { nivel = +x.dataset.n; U.$$('[data-n]', cont).forEach(y => y.classList.toggle('on', y === x)); });
    U.$('[data-a="go"]', cont).onclick = () => { DX.voz.iniciar(); M.iniciar(cont, a.id, nivel, { cola: prm.cola ? prm.cola.slice() : null }); };
    DX.voz.hablar(a.consigna || a.nombre);
  });

  function iniciarSesion(ids) {
    const cola = ids.slice();
    const primero = cola.shift();
    const a = M.porId[primero];
    if (a.pantalla) return U.ir(a.pantalla, {});
    U.ir('jugar', { act: primero, cola });
  }

  /* ---------- PIN del especialista ---------- */
  function puertaEspecialista(fn) {
    const pin = A.config().pin;
    if (!pin) return fn();
    U.modal({
      titulo: 'Zona del especialista', html: U.campoClave('pin-entrada', 'Escribe el PIN'),
      botones: [{ txt: 'Cancelar', valor: null }, { txt: 'Entrar', clase: 'primario', valor: f => U.$('#pin-entrada', f).value }],
      alAbrir: (f, cerrar) => { U.$('#pin-entrada', f).onkeydown = e => { if (e.key === 'Enter') cerrar(U.$('#pin-entrada', f).value); }; }
    }).then(v => { if (v == null) return; if (v === pin) fn(); else U.aviso('PIN incorrecto'); });
  }
  app.puerta = puertaEspecialista;

  function aplicarVoz() {
    const cfg = A.config();
    DX.voz.configurar({ online: cfg.vozOnline, preferida: cfg.vozPreferida || '', velocidad: A.ajustesLectura().velocidad });
  }
  app.alTerminar = () => U.refrescarCabecera();

  /* ---------- Instalación (diálogo nativo de Chrome) ---------- */
  const verBotonesInstalar = v => ['#btn-instalar', '#splash-instalar'].forEach(s => { const b = U.$(s); if (b) b.hidden = !v; });
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); app.eventoInstalar = e; verBotonesInstalar(true); });
  window.addEventListener('appinstalled', () => { app.eventoInstalar = null; verBotonesInstalar(false); U.aviso('¡App instalada!'); });
  app.instalar = function () {
    if (app.eventoInstalar) { app.eventoInstalar.prompt(); app.eventoInstalar.userChoice.finally(() => { app.eventoInstalar = null; }); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (window.matchMedia('(display-mode: standalone)').matches) return U.aviso('La app ya está instalada.');
    if (ios) return U.modal({ titulo: 'Instalar en iPhone o iPad', html: '<p>En Safari, pulsa el botón <b>Compartir</b> y después <b>«Añadir a pantalla de inicio»</b>.</p>' });
    U.modal({ titulo: 'Instalar', html: '<p>Chrome todavía no ha ofrecido la instalación. Recarga la página dentro de unos segundos o usa el menú de Chrome (⋮) → <b>Instalar Picoleo</b>.</p>' });
  };

  /* ---------- Bienvenida ---------- */
  const FRASES = ['¡Empecemos a trabajar!', '¿Leemos un ratito?', 'Hoy vamos a leer genial.', 'Paso a paso, palabra a palabra.', 'Tu cerebro está listo para leer.'];
  function saludoHora() {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    return h >= 6 && h < 14 ? '¡Buenos días' : (h >= 14 && h < 20.5 ? '¡Buenas tardes' : '¡Buenas noches');
  }
  function bienvenida() {
    const sp = U.$('#splash');
    if (!sp) return;
    document.body.classList.add('con-splash');
    const p = A.activo();
    const texto = saludoHora() + (p ? ', ' + p.nombre : '') + '! ' + L.uno(FRASES);
    const caja = U.$('#splash-saludo');
    caja.innerHTML = texto.split(' ').map(w => `<span class="p">${U.esc(w)}</span>`).join(' ');
    const botones = U.$('.splash-botones', sp);
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pals = U.$$('.p', caja);
    // el subrayador recorre el saludo palabra a palabra, como en «Sigue la luz»
    let i = 0;
    const paso = () => {
      pals.forEach((x, k) => x.classList.toggle('leyendo', k === i));
      if (i >= pals.length) { botones.classList.add('listos'); return; }
      i++; app._tSplash = setTimeout(paso, i === 1 ? 650 : 300);
    };
    if (quieto) botones.classList.add('listos'); else app._tSplash = setTimeout(paso, 450);
    U.$('#splash-instalar').onclick = app.instalar;
    U.$('#splash-empezar').onclick = () => {
      clearTimeout(app._tSplash);
      DX.voz.iniciar(); DX.voz.desbloquear();
      sp.classList.add('fuera');
      document.body.classList.remove('con-splash');
      app.splashCerrado = true;
      setTimeout(() => { sp.remove(); const m = U.$('#principal'); if (m) m.focus({ preventScroll: true }); }, 400);
    };
  }

  /* ---------- Arranque ---------- */
  app.iniciar = function () {
    A.cargar();
    D.indexar();
    aplicarVoz();
    DX.voz.iniciar().then(() => aplicarVoz());
    U.refrescarCabecera();
    U.$('#marca').onclick = () => U.ir('inicio');
    U.$('#chip-perfil').onclick = () => U.ir('inicio');
    U.$('#btn-ajustes').onclick = () => puertaEspecialista(() => U.ir('especialista'));
    U.$('#btn-instalar').onclick = app.instalar;
    U.$('#btn-regla').onclick = () => DX.regla();
    const diag = new URLSearchParams(location.search).has('diag');
    history.replaceState({ p: 'inicio', params: {}, n: 0 }, '');
    if (diag) { U.ir('diag'); const sp = U.$('#splash'); if (sp) sp.remove(); }
    else { U.pintar({ p: 'inicio', params: {} }); bienvenida(); }
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      const habia = !!navigator.serviceWorker.controller;
      // si llega una versión nueva mientras se ve la bienvenida, se recarga para estrenarla
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !app.splashCerrado && !app._recargado) { app._recargado = true; location.reload(); } });
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* sin SW */ });
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && !window.matchMedia('(display-mode: standalone)').matches) verBotonesInstalar(true);
  };
  document.addEventListener('DOMContentLoaded', app.iniciar);
})(window.DX);

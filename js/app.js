/* ==========================================================
   app.js — Arranque, pantallas principales e instalación
   ========================================================== */
(function (DX) {
  'use strict';
  const U = DX.ui, A = DX.A, M = DX.motor, D = DX.D, L = DX.L;
  const app = DX.app = {};

  /* ---------- Inicio ---------- */
  U.pantalla('inicio', cont => {
    const p = A.activo();
    const ds = A.datos();
    if (!p) {
      cont.innerHTML = `<div class="portada">${U.emo('🦁', 'leo')}<h1>¡Hola! Soy <span class="subrayar">Leo</span></h1>
        <p>Vamos a jugar con las letras, los sonidos y las palabras. ${ds.perfiles.length ? '¿Quién va a jugar hoy?' : ''}</p></div>
        <div class="avatares">${ds.perfiles.map(x => `<button class="avatar-btn" data-p="${x.id}">${U.emo(x.avatar)}<b>${U.esc(x.nombre)}</b><small>${x.estrellas} ★</small></button>`).join('')}
        <button class="avatar-btn" data-a="nuevo">${U.emo('➕')}<b>Nuevo perfil</b><small>para un alumno</small></button>
        <button class="avatar-btn" data-a="invitado">${U.emo('🎈')}<b>Jugar sin perfil</b><small>no se guarda</small></button></div>
        <div class="zona-esp"><button class="btn" data-a="esp">🧑‍🏫 Zona del especialista</button><button class="btn" data-a="guia">📘 Guía para el profesorado</button></div>`;
      U.$$('[data-p]', cont).forEach(b => b.onclick = () => { A.activar(b.dataset.p); U.refrescarCabecera(); aplicarVoz(); U.ir('inicio', {}, true); });
      U.$('[data-a="nuevo"]', cont).onclick = () => puertaEspecialista(() => DX.crearPerfil().then(n => { if (n) { aplicarVoz(); U.ir('inicio', {}, true); } }));
      U.$('[data-a="invitado"]', cont).onclick = () => { app.invitado = true; U.ir('bloques'); };
      U.$('[data-a="esp"]', cont).onclick = () => puertaEspecialista(() => U.ir('especialista'));
      U.$('[data-a="guia"]', cont).onclick = () => U.ir('guia');
      return;
    }
    const favs = p.plan.favoritas.filter(id => M.porId[id]);
    cont.innerHTML = `
      <div class="saludo">${U.emo(p.avatar)}<div><h1>¡Hola, ${U.esc(p.nombre)}!</h1><p>${L.uno(['¿Jugamos con las palabras?', '¡Hoy vas a leer genial!', 'Tu cerebro está listo para aprender.', 'Cada día lees un poquito mejor.'])}</p></div>
        <button class="estrellas-total btn discreto" data-a="album"><b>★ ${p.estrellas}</b><span>Mi álbum</span></button></div>
      ${favs.length ? `<button class="mi-sesion" data-a="sesion">${U.emo('🎒')}<span><b>Mi sesión de hoy</b><span>${favs.length} actividades preparadas para ti</span></span><span class="empezar">Empezar</span></button>` : ''}
      <div class="bloques">${bloquesHTML()}</div>
      <div class="zona-esp"><button class="btn" data-a="cambiar">👥 Cambiar de alumno</button><button class="btn" data-a="esp">🧑‍🏫 Zona del especialista</button></div>`;
    enlazarBloques(cont);
    const s = U.$('[data-a="sesion"]', cont);
    if (s) s.onclick = () => iniciarSesion(favs);
    U.$('[data-a="album"]', cont).onclick = () => U.ir('album');
    U.$('[data-a="cambiar"]', cont).onclick = () => puertaEspecialista(() => { A.salirPerfil(); U.refrescarCabecera(); U.ir('inicio', {}, true); });
    U.$('[data-a="esp"]', cont).onclick = () => puertaEspecialista(() => U.ir('especialista'));
  });

  U.pantalla('bloques', cont => {
    cont.innerHTML = `<div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h1>¿A qué jugamos?</h1></div><div class="bloques">${bloquesHTML()}</div>`;
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    enlazarBloques(cont);
  });

  function bloquesHTML() {
    return M.BLOQUES.map(b => `<button class="bloque" data-b="${b.id}"><span class="glifo" aria-hidden="true">${b.glifo}</span><b>${U.esc(b.nombre)}</b><small>${U.esc(b.sub)}, ${M.deBloque(b.id).filter(a => !a.oculta).length} juegos</small></button>`).join('');
  }
  function enlazarBloques(cont) { U.$$('[data-b]', cont).forEach(b => b.onclick = () => U.ir('bloque', { id: b.dataset.b })); }

  /* ---------- Lista de actividades de un bloque ---------- */
  U.pantalla('bloque', (cont, prm) => {
    const b = M.bloque(prm.id);
    if (!b) return U.ir('inicio', {}, true);
    const p = A.activo();
    const verDesc = !!app.modoEsp;
    cont.innerHTML = `<div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><span style="flex:1"></span>
      <button class="btn ${verDesc ? 'primario' : ''}" data-a="info" aria-pressed="${verDesc}">${verDesc ? 'Ocultar explicaciones' : 'Ver explicaciones'}</button></div>
      <div class="cab-bloque"><span class="glifo" aria-hidden="true">${b.glifo}</span><div><h1>${U.esc(b.nombre)}</h1><p>${U.esc(b.sub)}</p></div></div>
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
    U.modal({ titulo: 'Instalar', html: '<p>Chrome todavía no ha ofrecido la instalación. Recarga la página dentro de unos segundos o usa el menú de Chrome (⋮) → <b>Instalar Leo Siurot</b>.</p>' });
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
    U.$('#chip-perfil').onclick = () => A.activo() ? U.ir('album') : U.ir('inicio');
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

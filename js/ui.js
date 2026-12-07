/* ==========================================================
   ui.js — Navegación (botón Atrás como migas de pan), ventanas,
   avisos, sonidos y formato de texto accesible
   ========================================================== */
(function (DX) {
  'use strict';
  const U = {};
  const $ = (s, r) => (r || document).querySelector(s);
  U.$ = $;
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.h = function (html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  /* ---------- Navegación con historial ---------- */
  const pantallas = {};
  U.pantalla = (nombre, fn) => { pantallas[nombre] = fn; };
  U.actual = null;
  U.salidaProtegida = null; // función que decide si se puede salir (actividad en curso)
  U.ir = function (nombre, params, reemplazar) {
    const st = { p: nombre, params: params || {}, n: (history.state && history.state.n || 0) + (reemplazar ? 0 : 1) };
    if (reemplazar) history.replaceState(st, ''); else history.pushState(st, '');
    U.pintar(st);
  };
  U.atras = () => history.back();
  U.pintar = function (st) {
    const pd = document.getElementById('pico-dice'); if (pd) pd.classList.remove('ve');
    const fn = pantallas[st.p] || pantallas.inicio;
    DX.voz && DX.voz.parar();
    U.salidaProtegida = null;
    U.actual = st;
    const main = $('#principal');
    main.innerHTML = '';
    main.scrollTop = 0; window.scrollTo(0, 0);
    document.body.dataset.pantalla = st.p;
    fn(main, st.params || {});
    const tit = $('#principal h1, #principal h2');
    if (tit) { tit.setAttribute('tabindex', '-1'); try { tit.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
  };
  window.addEventListener('popstate', ev => {
    const st = ev.state || { p: 'inicio', params: {}, n: 0 };
    if (U.salidaProtegida) {
      const proteger = U.salidaProtegida;
      // Volvemos a poner la pantalla actual y preguntamos
      history.pushState(U.actual, '');
      proteger(() => { U.salidaProtegida = null; history.back(); });
      return;
    }
    U.pintar(st);
  });

  /* ---------- Ventanas modales (nunca alert/confirm) ---------- */
  U.modal = function (o) {
    return new Promise(res => {
      const fondo = U.h(`<div class="modal-fondo" role="dialog" aria-modal="true" aria-label="${U.esc(o.titulo || 'Aviso')}">
        <div class="modal ${o.ancho ? 'modal-ancho' : ''}">
          ${o.titulo ? `<h2 class="modal-tit">${U.esc(o.titulo)}</h2>` : ''}
          <div class="modal-cuerpo"></div>
          <div class="modal-botones"></div>
        </div></div>`);
      const cuerpo = $('.modal-cuerpo', fondo);
      if (o.nodo) cuerpo.appendChild(o.nodo); else cuerpo.innerHTML = o.html || '';
      const cerrar = v => { fondo.classList.add('saliendo'); setTimeout(() => fondo.remove(), 160); document.removeEventListener('keydown', tecla); res(v); };
      const botones = o.botones || [{ txt: 'Aceptar', valor: true, clase: 'primario' }];
      botones.forEach(b => {
        const btn = U.h(`<button class="btn ${b.clase || ''}">${U.esc(b.txt)}</button>`);
        btn.onclick = () => {
          if (b.antes && b.antes(fondo) === false) return;
          cerrar(typeof b.valor === 'function' ? b.valor(fondo) : b.valor);
        };
        $('.modal-botones', fondo).appendChild(btn);
      });
      const tecla = e => { if (e.key === 'Escape' && o.cancelable !== false) cerrar(null); };
      document.addEventListener('keydown', tecla);
      if (o.cancelable !== false) fondo.addEventListener('click', e => { if (e.target === fondo) cerrar(null); });
      document.body.appendChild(fondo);
      const foco = $('input,textarea,select', fondo) || $('.modal-botones .btn:last-child', fondo);
      setTimeout(() => foco && foco.focus(), 50);
      if (o.alAbrir) o.alAbrir(fondo, cerrar);
    });
  };
  U.confirmar = (titulo, html, si, no) => U.modal({
    titulo, html, botones: [{ txt: no || 'Cancelar', valor: false }, { txt: si || 'Sí', valor: true, clase: 'primario' }]
  }).then(v => v === true);

  /* Campo de contraseña/PIN con botón de ojo */
  U.campoClave = function (id, etiqueta, valor) {
    return `<label class="campo"><span>${U.esc(etiqueta)}</span>
      <span class="clave-envoltura"><input id="${id}" type="password" inputmode="numeric" autocomplete="off" value="${U.esc(valor || '')}">
      <button type="button" class="ojo" aria-label="Mostrar u ocultar" data-ojo="${id}">👁️</button></span></label>`;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ojo]'); if (!b) return;
    const inp = document.getElementById(b.dataset.ojo); if (!inp) return;
    inp.type = inp.type === 'password' ? 'text' : 'password';
    b.textContent = inp.type === 'password' ? '👁️' : '🙈';
  });

  /* ---------- Avisos breves ---------- */
  U.aviso = function (msg, tipo) {
    let zona = $('#avisos');
    const t = U.h(`<div class="aviso ${tipo || ''}" role="status">${U.esc(msg)}</div>`);
    zona.appendChild(t);
    setTimeout(() => { t.classList.add('saliendo'); setTimeout(() => t.remove(), 300); }, 2600);
  };

  /* ---------- Sonidos suaves (WebAudio, sin archivos) ---------- */
  let ac = null;
  function tono(frec, dur, cuando, vol, tipo) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tipo || 'sine'; o.frequency.value = frec;
      g.gain.setValueAtTime(0.0001, ac.currentTime + cuando);
      g.gain.exponentialRampToValueAtTime(vol || 0.18, ac.currentTime + cuando + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + cuando + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(ac.currentTime + cuando); o.stop(ac.currentTime + cuando + dur + 0.05);
    } catch (e) { /* sin audio */ }
  }
  U.sonido = function (tipo) {
    if (!DX.A.config().sonidos) return;
    if (tipo === 'bien') { tono(660, 0.14, 0); tono(880, 0.2, 0.1); }
    else if (tipo === 'mal') { tono(240, 0.22, 0, 0.12, 'triangle'); }
    else if (tipo === 'fin') { tono(523, 0.15, 0); tono(659, 0.15, 0.12); tono(784, 0.15, 0.24); tono(1046, 0.3, 0.36); }
    else if (tipo === 'toque') { tono(500, 0.06, 0, 0.08); }
  };

  /* ---------- Formato de texto accesible ---------- */
  U.aplicarAjustes = function (el, a) {
    a = a || DX.A.ajustesLectura();
    const fuentes = {
      lexend: "'Lexend', 'Atkinson Hyperlegible', Verdana, sans-serif",
      atkinson: "'Atkinson Hyperlegible', Verdana, Arial, sans-serif",
      verdana: 'Verdana, Tahoma, Arial, sans-serif',
      arial: 'Arial, Helvetica, sans-serif',
      escolar: "'Playwrite ES', 'Comic Sans MS', cursive"
    };
    const temas = {
      crema: ['#FBF3DF', '#1D2430'], blanco: ['#FFFFFF', '#111111'], gris: ['#ECEFF3', '#1D2430'],
      azul: ['#E3F0FB', '#102A43'], amarillo: ['#FFF6BF', '#222222'], verde: ['#E6F4EA', '#14361F'], oscuro: ['#1E2430', '#F2EBDD']
    };
    const t = temas[a.tema] || temas.crema;
    el.style.setProperty('--lf', fuentes[a.fuente] || fuentes.lexend);
    el.style.setProperty('--lt', a.tam);
    el.style.setProperty('--ll', a.letra + 'em');
    el.style.setProperty('--lp', a.palabra + 'em');
    el.style.setProperty('--lh', a.linea);
    el.style.setProperty('--lfondo', t[0]);
    el.style.setProperty('--ltinta', t[1]);
    el.style.setProperty('--ls1', a.tema === 'oscuro' ? '#FFB38A' : '#B4441E');
    el.classList.toggle('lect-mayus', !!a.mayus);
    return el;
  };

  /* Convierte texto en HTML con sílabas coloreadas y/o letras b d p q marcadas */
  U.formatear = function (texto, a, opc) {
    a = a || DX.A.ajustesLectura();
    opc = opc || {};
    const L = DX.L;
    let idx = 0;
    return String(texto).split(/(\s+)/).map(tok => {
      if (/^\s+$/.test(tok)) return tok.includes('\n') ? '<br>' : ' ';
      const m = tok.match(/^([^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]*)([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+(?:[-'][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*)?(.*)$/);
      if (!m || !m[2]) return U.esc(tok);
      const [, pre, pal, post] = m;
      let cuerpo;
      if (a.silabas && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(pal)) {
        const sils = L.silabas(pal.toLowerCase());
        let pos = 0;
        cuerpo = sils.map((s, k) => {
          const orig = pal.slice(pos, pos + s.length); pos += s.length;
          return `<span class="sil s${k % 2}">${letras(orig, a)}</span>`;
        }).join('');
      } else cuerpo = letras(pal, a);
      const i = idx++;
      return `${U.esc(pre)}<span class="pal" data-i="${i}">${cuerpo}</span>${U.esc(post)}`;
    }).join('');
  };
  function letras(s, a) {
    if (!a.espejo) return U.esc(s);
    return U.esc(s).replace(/[bdpq]/g, c => `<b class="le le-${c}">${c}</b>`);
  }

  /* Emoji con su fuente de color */
  U.emo = (e, extra) => `<span class="emo ${extra || ''}" aria-hidden="true">${e}</span>`;

  /* Barra superior: perfil activo */
  U.refrescarCabecera = function () {
    const p = DX.A.activo();
    const chip = $('#chip-perfil');
    if (!chip) return;
    if (p) { const w = p.nombre.trim().split(/\s+/); const ini = (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); chip.innerHTML = `<span class="ini">${U.esc(ini)}</span><span>${U.esc(p.nombre)}</span>`; chip.hidden = false; }
    else chip.hidden = true;
  };

  DX.ui = U;
})(window.DX = window.DX || {});

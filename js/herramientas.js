/* ==========================================================
   herramientas.js — Zona del especialista
   Perfiles y plan, evolución e informe, lector accesible,
   fichas imprimibles, indicios, análisis de errores, guía,
   textos propios y ajustes.
   ========================================================== */
(function (DX) {
  'use strict';
  const U = DX.ui, A = DX.A, L = DX.L, D = DX.D, M = DX.motor;
  const LOGO = 'img/logo.png';
  const AVATARES = ['🦁', '🐯', '🐼', '🦊', '🐨', '🐸', '🐵', '🦄', '🐙', '🦋', '🐢', '🦉', '🐬', '🦖', '🐝', '🐧', '🐰', '🐱', '🐶', '🦒', '🚀', '⚽', '🎸', '🌈'];
  const LETRAS_FOCO = ['b', 'd', 'p', 'q', 'm', 'n', 'u', 'f', 't', 'l', 'r', 'rr', 's', 'z', 'c', 'g', 'j', 'll', 'y', 'ch', 'ñ', 'h', 'v'];
  const fecha = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: '2-digit' });
  const barraTit = (t, extra) => `<div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h1>${U.esc(t)}</h1>${extra || ''}</div>`;
  const conAtras = c => { const b = U.$('[data-a="atras"]', c); if (b) b.onclick = () => U.atras(); };

  /* =================== Zona del especialista =================== */
  U.pantalla('especialista', cont => {
    const p = A.activo();
    const herr = [
      ['perfiles', '👥', 'Alumnado', 'Crear, editar, exportar e importar perfiles.'],
      ['perfil', '🗂️', p ? 'Plan y evolución de ' + p.nombre : 'Plan y evolución', 'Actividades favoritas, letras foco, ajustes de lectura, gráficas e informe.'],
      ['lector', '📖', 'Lector accesible', 'Adapta cualquier texto o examen: tamaño, espaciado, sílabas en color, voz y regla.'],
      ['fichas', '🖨️', 'Fichas imprimibles', '10 tipos de fichas generadas al momento para imprimir.'],
      ['indicios', '🧭', 'Indicios (orientativo)', 'Cuestionario de señales de alerta y prueba rápida de lectura. No diagnostica.'],
      ['analisis', '📝', 'Análisis de errores', 'Registro rápido de los tipos de error mientras el niño lee.'],
      ['textos', '📚', 'Mis textos', 'Añade textos propios para la lectura cronometrada, en eco y guiada.'],
      ['guia', '🧑‍🏫', 'Guía para el profesorado', 'Qué es la dislexia, medidas de aula, exámenes y protocolo en Andalucía.'],
      ['config', '⚙️', 'Ajustes de la app', 'PIN, voz, sonidos, copia de seguridad, instalación.'],
      ['acerca', 'ℹ️', 'Acerca de', 'Fundamentos, fuentes y autoría.']
    ];
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Zona del especialista')}
      <p class="nota">Las herramientas guardan los datos solo en este dispositivo. Haz copias de seguridad desde <b>Alumnado</b> o <b>Ajustes</b>.</p>
      <div class="herramientas">${herr.map(h => `<button class="herr" data-ir="${h[0]}">${U.emo(h[1])}<span><b>${U.esc(h[2])}</b><small>${U.esc(h[3])}</small></span></button>`).join('')}</div></div>`;
    conAtras(cont);
    U.$$('[data-ir]', cont).forEach(b => b.onclick = () => {
      if (b.dataset.ir === 'perfil' && !A.activo()) { U.aviso('Primero elige o crea un perfil de alumno.'); return U.ir('perfiles'); }
      U.ir(b.dataset.ir);
    });
  });

  /* =================== Perfiles =================== */
  function formPerfil(p) {
    const n = U.h(`<div>
      <label class="campo"><span>Nombre o alias</span><input id="f-nombre" maxlength="30" value="${U.esc(p ? p.nombre : '')}" placeholder="Por ejemplo: Lucía G. o «Leoncito»"></label>
      <label class="campo"><span>Curso</span><select id="f-curso"><option value="">—</option>${[1, 2, 3, 4, 5, 6].map(c => `<option value="${c}" ${p && +p.curso === c ? 'selected' : ''}>${c}.º de Primaria</option>`).join('')}</select></label>
      <div class="campo"><span>Avatar</span><div class="avatar-elegir">${AVATARES.map(a => `<button type="button" data-av="${a}" class="${(p ? p.avatar : '🦁') === a ? 'on' : ''}">${a}</button>`).join('')}</div></div>
      <p class="nota">Recomendación de privacidad: usa un alias o el nombre y una inicial. No escribas datos de salud ni diagnósticos.</p></div>`);
    U.$$('[data-av]', n).forEach(b => b.onclick = () => { U.$$('[data-av]', n).forEach(x => x.classList.remove('on')); b.classList.add('on'); });
    return n;
  }
  const leerForm = f => ({ nombre: U.$('#f-nombre', f).value.trim(), curso: U.$('#f-curso', f).value, avatar: (U.$('[data-av].on', f) || {}).dataset ? U.$('[data-av].on', f).dataset.av : '🦁' });
  DX.crearPerfil = function () {
    return U.modal({
      titulo: 'Nuevo perfil', nodo: formPerfil(null),
      botones: [{ txt: 'Cancelar', valor: null }, {
        txt: 'Crear', clase: 'primario', antes: f => { if (!U.$('#f-nombre', f).value.trim()) { U.aviso('Escribe un nombre o alias'); return false; } },
        valor: f => leerForm(f)
      }]
    }).then(d => { if (!d) return null; const p = A.nuevoPerfil(d); U.refrescarCabecera(); U.aviso('Perfil creado'); return p; });
  };
  U.pantalla('perfiles', cont => {
    const ds = A.datos();
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Alumnado')}
      <div class="fila-botones"><button class="btn primario" data-a="nuevo">➕ Nuevo perfil</button><button class="btn" data-a="exp">⬇️ Exportar todo</button><label class="btn">⬆️ Importar<input type="file" accept="application/json,.json" hidden></label></div>
      <div class="avatares">${ds.perfiles.map(p => `<div class="avatar-btn ${p.id === ds.activo ? 'activo' : ''}">
        ${U.emo(p.avatar)}<b>${U.esc(p.nombre)}</b><small>${p.curso ? p.curso + '.º, ' : ''}${p.estrellas} ★</small>
        <div class="fila-botones" style="justify-content:center;margin:6px 0 0">
          <button class="btn" data-act="${p.id}">${p.id === ds.activo ? '✔ Activo' : 'Elegir'}</button>
          <button class="btn-icono" data-ed="${p.id}" aria-label="Editar">✏️</button>
          <button class="btn-icono" data-ex="${p.id}" aria-label="Exportar perfil">⬇️</button>
          <button class="btn-icono" data-bo="${p.id}" aria-label="Borrar">🗑️</button></div></div>`).join('') || '<p class="nota">Todavía no hay perfiles.</p>'}</div></div>`;
    conAtras(cont);
    U.$('[data-a="nuevo"]', cont).onclick = () => DX.crearPerfil().then(p => p && U.ir('perfiles', {}, true));
    U.$('[data-a="exp"]', cont).onclick = () => A.exportar();
    U.$('input[type=file]', cont).onchange = ev => importarArchivo(ev.target.files[0], () => U.ir('perfiles', {}, true));
    U.$$('[data-act]', cont).forEach(b => b.onclick = () => { A.activar(b.dataset.act); U.refrescarCabecera(); U.ir('perfiles', {}, true); });
    U.$$('[data-ex]', cont).forEach(b => b.onclick = () => A.exportar(b.dataset.ex));
    U.$$('[data-ed]', cont).forEach(b => b.onclick = () => {
      const p = A.perfil(b.dataset.ed);
      U.modal({ titulo: 'Editar perfil', nodo: formPerfil(p), botones: [{ txt: 'Cancelar', valor: null }, { txt: 'Guardar', clase: 'primario', valor: f => leerForm(f) }] })
        .then(d => { if (d && d.nombre) { A.actualizarPerfil(p.id, d); U.refrescarCabecera(); U.ir('perfiles', {}, true); } });
    });
    U.$$('[data-bo]', cont).forEach(b => b.onclick = () => {
      const p = A.perfil(b.dataset.bo);
      U.confirmar('Borrar perfil', `Se borrarán todos los datos de <b>${U.esc(p.nombre)}</b> en este dispositivo. No se puede deshacer. Si lo necesitas, exporta antes una copia.`, 'Borrar', 'Cancelar')
        .then(si => { if (si) { A.borrarPerfil(p.id); U.refrescarCabecera(); U.ir('perfiles', {}, true); } });
    });
  });
  function importarArchivo(file, fin) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      U.modal({ titulo: 'Importar copia', html: '<p>¿Quieres <b>añadir</b> los perfiles del archivo a los que ya hay, o <b>reemplazar</b> todos los datos de este dispositivo?</p>', botones: [{ txt: 'Cancelar', valor: null }, { txt: 'Reemplazar todo', valor: 'reemplazar' }, { txt: 'Añadir', valor: 'añadir', clase: 'primario' }] })
        .then(modo => {
          if (!modo) return;
          try { U.aviso(A.importar(r.result, modo)); U.refrescarCabecera(); fin && fin(); }
          catch (e) { U.modal({ titulo: 'No se pudo importar', html: `<p>${U.esc(e.message || 'Archivo no válido')}</p>` }); }
        });
    };
    r.readAsText(file);
  }

  /* =================== Plan, lectura y evolución de un perfil =================== */
  U.pantalla('perfil', (cont, prm) => {
    const p = A.activo();
    if (!p) return U.ir('perfiles', {}, true);
    const tab = prm.tab || 'plan';
    cont.innerHTML = `<div class="pantalla-std">${barraTit(p.avatar + ' ' + p.nombre)}
      <div class="pestanas">${[['plan', 'Plan'], ['lectura', 'Ajustes de lectura'], ['evolucion', 'Evolución'], ['informe', 'Informe']].map(([k, t]) => `<button class="pestana ${k === tab ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>
      <div class="contenido-tab"></div></div>`;
    conAtras(cont);
    U.$$('[data-tab]', cont).forEach(b => b.onclick = () => U.ir('perfil', { tab: b.dataset.tab }, true));
    const c = U.$('.contenido-tab', cont);
    ({ plan: tabPlan, lectura: tabLectura, evolucion: tabEvolucion, informe: tabInforme })[tab](c, p);
  });

  function tabPlan(c, p) {
    c.innerHTML = `<div class="panel"><h2>Actividades favoritas para su sesión</h2>
      <p class="nota">Marca las actividades que mejor le funcionan. Aparecerán en su botón «Mi sesión» en el orden en que estén aquí. Consejo: 3-5 actividades, 15-20 minutos, combinando sonidos, lectura y fluidez.</p>
      ${M.BLOQUES.map(b => `<h3>${U.emo(b.emoji)} ${U.esc(b.nombre)}</h3><div class="lista-acts-plan">${M.deBloque(b.id).filter(a => !a.oculta).map(a => `<label class="check"><input type="checkbox" data-fav="${a.id}" ${p.plan.favoritas.includes(a.id) ? 'checked' : ''}> ${U.emo(a.emoji)} ${U.esc(a.nombre)} <small class="nota">(niv. ${A.nivel(a.id)})</small></label>`).join('')}</div>`).join('')}
    </div>
    <div class="panel"><h2>Letras y sonidos en los que insistir</h2>
      <p class="nota">Las actividades elegirán con más frecuencia palabras con estas letras (por ejemplo, b y d si las confunde).</p>
      <div class="letras-foco">${LETRAS_FOCO.map(l => `<button class="chip ${p.plan.letras.includes(l) ? 'on' : ''}" data-l="${l}">${l}</button>`).join('')}</div></div>
    <div class="panel"><h2>Notas del especialista</h2>
      <label class="campo"><textarea id="notas" placeholder="Observaciones, acuerdos con la familia, objetivos del trimestre…">${U.esc(p.plan.notas)}</textarea></label>
      <p class="nota">Las palabras que ha fallado se repasan automáticamente en las actividades hasta que las acierta tres veces seguidas.${Object.keys(p.errores).length ? ' Ahora mismo hay <b>' + Object.keys(p.errores).length + '</b> en repaso.' : ''}</p></div>`;
    U.$$('[data-fav]', c).forEach(ch => ch.onchange = () => {
      const f = p.plan.favoritas.filter(x => x !== ch.dataset.fav);
      if (ch.checked) f.push(ch.dataset.fav);
      p.plan.favoritas = f; A.guardar(); U.aviso(ch.checked ? 'Añadida a su sesión' : 'Quitada de su sesión');
    });
    U.$$('[data-l]', c).forEach(b => b.onclick = () => {
      const l = b.dataset.l;
      p.plan.letras = p.plan.letras.includes(l) ? p.plan.letras.filter(x => x !== l) : p.plan.letras.concat([l]);
      b.classList.toggle('on'); A.guardar();
    });
    U.$('#notas', c).oninput = ev => { p.plan.notas = ev.target.value; A.guardar(); };
  }

  function tabLectura(c, p) {
    const a = p.ajustes;
    const muestra = 'El pájaro dorado dobla el papel. Una brújula, un plátano y la bandera.';
    c.innerHTML = `<div class="panel">
      <p class="nota">Estos ajustes se aplican a todos los textos que lee ${U.esc(p.nombre)} en la app. Se basan en estudios con lectores con dislexia (Rello y Baeza-Yates, 2017): letra grande y algo más de espacio entre letras ayudan; las fuentes «especiales» aportan poco si el tamaño y el espaciado ya son buenos. Lexend se diseñó para facilitar la fluidez lectora; Atkinson Hyperlegible distingue muy bien las letras parecidas. Lo mejor es probar con el niño y preguntarle.</p>
      <label class="campo"><span>Tipo de letra</span><select data-k="fuente">
        <option value="lexend">Lexend (recomendada)</option><option value="atkinson">Atkinson Hyperlegible</option><option value="verdana">Verdana</option><option value="arial">Arial</option><option value="escolar">Escolar ligada</option></select></label>
      <label class="rango">Tamaño <input type="range" data-k="tam" min="0.8" max="1.8" step="0.05"></label>
      <label class="rango">Espacio entre letras <input type="range" data-k="letra" min="0" max="0.25" step="0.01"></label>
      <label class="rango">Espacio entre palabras <input type="range" data-k="palabra" min="0" max="0.8" step="0.02"></label>
      <label class="rango">Interlineado <input type="range" data-k="linea" min="1.3" max="2.5" step="0.05"></label>
      <div class="campo"><span>Color de fondo</span><div class="selector-fila">${['crema', 'blanco', 'gris', 'azul', 'amarillo', 'verde', 'oscuro'].map(t => `<button class="chip" data-tema="${t}">${t}</button>`).join('')}</div></div>
      <label class="check"><input type="checkbox" data-k="silabas"> Colorear sílabas alternas</label>
      <label class="check"><input type="checkbox" data-k="espejo"> Colores distintos para b, d, p y q</label>
      <label class="check"><input type="checkbox" data-k="mayus"> Todo en MAYÚSCULAS (solo para quien aún no domina la minúscula)</label>
      <label class="rango">Velocidad de la voz <input type="range" data-k="velocidad" min="0.6" max="1.2" step="0.05"></label>
      <div class="vista-previa lect"></div>
      <div class="fila-botones"><button class="btn" data-a="oir">🔊 Probar voz</button><button class="btn" data-a="def">Valores recomendados</button></div></div>`;
    const prev = U.$('.vista-previa', c);
    const pinta = () => {
      U.$$('[data-k]', c).forEach(i => { if (i.type === 'checkbox') i.checked = !!a[i.dataset.k]; else i.value = a[i.dataset.k]; });
      U.$$('[data-tema]', c).forEach(b => b.classList.toggle('on', b.dataset.tema === a.tema));
      U.aplicarAjustes(prev, a); prev.innerHTML = U.formatear(muestra, a);
      DX.voz.configurar({ velocidad: a.velocidad });
    };
    U.$$('[data-k]', c).forEach(i => i.oninput = () => { a[i.dataset.k] = i.type === 'checkbox' ? i.checked : (i.tagName === 'SELECT' ? i.value : +i.value); A.guardar(); pinta(); });
    U.$$('[data-tema]', c).forEach(b => b.onclick = () => { a.tema = b.dataset.tema; A.guardar(); pinta(); });
    U.$('[data-a="oir"]', c).onclick = () => DX.voz.hablar(muestra, { velocidad: a.velocidad });
    U.$('[data-a="def"]', c).onclick = () => { Object.assign(a, A.AJUSTES_LECTURA); A.guardar(); pinta(); };
    pinta();
  }

  /* Gráfica de línea sencilla en SVG */
  function linea(puntos, etiquetas, alto, ref) {
    if (!puntos.length) return '<p class="nota">Aún no hay datos.</p>';
    const W = 640, H = alto || 200, pad = 34;
    const max = Math.max(...puntos, ref || 0, 10) * 1.1;
    const x = i => pad + (puntos.length === 1 ? (W - 2 * pad) / 2 : i * (W - 2 * pad) / (puntos.length - 1));
    const y = v => H - pad + 6 - v / max * (H - pad - 10);
    const pts = puntos.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica de evolución" style="width:100%;height:auto">
      <line x1="${pad}" y1="${H - pad + 6}" x2="${W - 10}" y2="${H - pad + 6}" stroke="#ccc"/>
      ${ref ? `<line x1="${pad}" y1="${y(ref)}" x2="${W - 10}" y2="${y(ref)}" stroke="#E9A23B" stroke-dasharray="6 5"/><text x="${W - 12}" y="${y(ref) - 6}" text-anchor="end" font-size="12" fill="#B87300">referencia ${ref}</text>` : ''}
      <polyline points="${pts}" fill="none" stroke="#0E7C7B" stroke-width="3" stroke-linejoin="round"/>
      ${puntos.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#0E7C7B"/><text x="${x(i)}" y="${y(v) - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="#1D2430">${v}</text>`).join('')}
      ${etiquetas.map((t, i) => (puntos.length <= 12 || i % Math.ceil(puntos.length / 12) === 0) ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#5B6472">${U.esc(t)}</text>` : '').join('')}
    </svg>`;
  }

  function resumenBloques(p) {
    return M.BLOQUES.map(b => {
      const rs = p.resultados.filter(r => r.bloque === b.id);
      const ult = rs.slice(-10);
      const pct = ult.length ? Math.round(100 * ult.reduce((s, r) => s + r.ac, 0) / ult.reduce((s, r) => s + r.tot, 0)) : null;
      return { b, n: rs.length, pct, min: Math.round(rs.reduce((s, r) => s + (r.seg || 0), 0) / 60) };
    });
  }
  const NOMBRES_ERROR = {
    sust: 'Sustitución de letras', omi: 'Omisión', adi: 'Adición', inv: 'Inversión (pla/pal)', rot: 'Rotación (b/d, p/q)',
    uni: 'Unión de palabras', fra: 'Fragmentación', sil: 'Lectura silabeante', rep: 'Repetición / vacilación', rec: 'Rectificación', ace: 'Acentuación / entonación', adiv: 'Adivinación (lee otra palabra)'
  };

  function tabEvolucion(c, p) {
    const res = resumenBloques(p);
    const flu = p.fluidez.filter(f => f.tipo === 'texto');
    const lis = p.fluidez.filter(f => f.tipo === 'lista');
    const ref = DX.REF_PPM[p.curso];
    const totalMin = Math.round(p.resultados.reduce((s, r) => s + (r.seg || 0), 0) / 60);
    const ult = p.resultados.slice(-15).reverse();
    const repaso = Object.entries(p.errores).sort((a, b) => b[1].n - a[1].n).slice(0, 30);
    const an = p.analisis.slice(-1)[0];
    c.innerHTML = `
      <div class="panel"><div class="tarjeta-res">
        <div class="cifra"><b>${p.resultados.length}</b><span>actividades hechas</span></div>
        <div class="cifra"><b>${totalMin}</b><span>minutos de práctica</span></div>
        <div class="cifra"><b>${p.fluidez.length}</b><span>lecturas cronometradas</span></div>
        <div class="cifra"><b>${p.estrellas}</b><span>estrellas</span></div></div></div>
      <div class="panel"><h2>Aciertos a la primera por bloque <small class="nota">(últimas 10 actividades de cada bloque)</small></h2>
        ${DX.barras(res.map(r => r.pct || 0), res.map(r => r.b.corto + (r.n ? '' : ' (–)')))}</div>
      <div class="panel"><h2>Fluidez en textos (palabras correctas por minuto)</h2>
        ${linea(flu.map(f => f.pcpm), flu.map(f => fecha(f.fecha)), 220, ref)}
        ${ref ? `<p class="nota">Línea naranja: referencia orientativa de ${p.curso}.º (Ripoll, Tapia y Aguado, 2020). Lo importante es la tendencia del propio alumno.</p>` : '<p class="nota">Indica su curso en el perfil para ver la referencia orientativa.</p>'}</div>
      ${lis.length ? `<div class="panel"><h2>Listas de un minuto</h2>${linea(lis.map(f => f.pcpm), lis.map(f => (f.sub === 'pseudo' ? 'ps ' : '') + fecha(f.fecha)), 200)}<p class="nota">«ps» = pseudopalabras.</p></div>` : ''}
      <div class="panel"><h2>Últimas actividades</h2><div class="tabla-env"><table class="tabla"><thead><tr><th>Fecha</th><th>Actividad</th><th>Nivel</th><th>Aciertos</th></tr></thead><tbody>
        ${ult.map(r => `<tr><td>${fecha(r.fecha)}</td><td>${U.esc((M.porId[r.act] || {}).nombre || r.act)}</td><td>${r.niv}</td><td>${r.ac}/${r.tot}</td></tr>`).join('') || '<tr><td colspan="4">Sin actividades todavía.</td></tr>'}</tbody></table></div></div>
      <div class="panel"><h2>Palabras en repaso</h2>${repaso.length ? `<p>${repaso.map(([w, e]) => `<span class="chip">${U.esc(w)} ×${e.n}</span>`).join(' ')}</p>` : '<p class="nota">Ninguna: ¡todo superado!</p>'}</div>
      ${an ? `<div class="panel"><h2>Último análisis de errores (${fecha(an.fecha)})</h2>${DX.barras(Object.keys(NOMBRES_ERROR).map(k => an.c[k] || 0), Object.keys(NOMBRES_ERROR).map(k => NOMBRES_ERROR[k].split(' ')[0]))}</div>` : ''}`;
  }

  function tabInforme(c, p) {
    const res = resumenBloques(p);
    const flu = p.fluidez.slice(-12);
    const ind = p.indicios.slice(-1)[0];
    const an = p.analisis.slice(-1)[0];
    const desde = p.resultados.length ? fecha(p.resultados[0].fecha) : fecha(p.creado);
    c.innerHTML = `<div class="fila-botones no-imprimir"><button class="btn primario" data-a="imp">🖨️ Imprimir o guardar en PDF</button></div>
      <div class="hoja"><div class="hoja-cab"><img src="${LOGO}" alt=""><h2>Informe de seguimiento</h2><div class="datos">${new Date().toLocaleDateString('es-ES')}</div></div>
        <p><b>Alumno/a:</b> ${U.esc(p.nombre)} ${p.curso ? '. <b>Curso:</b> ' + p.curso + '.º de Primaria' : ''}. <b>Periodo:</b> desde ${desde}</p>
        <h3>Práctica realizada</h3>
        <table class="tabla"><thead><tr><th>Bloque</th><th>Actividades</th><th>Minutos</th><th>Aciertos (últ. 10)</th></tr></thead><tbody>
        ${res.map(r => `<tr><td>${U.esc(r.b.nombre)}</td><td>${r.n}</td><td>${r.min}</td><td>${r.pct == null ? '—' : r.pct + ' %'}</td></tr>`).join('')}</tbody></table>
        <h3>Fluidez lectora</h3>
        ${flu.length ? `<table class="tabla"><thead><tr><th>Fecha</th><th>Lectura</th><th>PCPM</th><th>Precisión</th></tr></thead><tbody>${flu.map(f => `<tr><td>${fecha(f.fecha)}</td><td>${U.esc(f.titulo)}</td><td>${f.pcpm}</td><td>${f.prec != null ? f.prec + ' %' : '—'}</td></tr>`).join('')}</tbody></table>` : '<p>Sin lecturas cronometradas.</p>'}
        ${DX.REF_PPM[p.curso] ? `<p class="fuente">Referencia orientativa de lectura oral para ${p.curso}.º: unas ${DX.REF_PPM[p.curso]} palabras por minuto de media (Ripoll, Tapia y Aguado, 2020). No es un baremo diagnóstico.</p>` : ''}
        ${an ? `<h3>Errores de lectura observados (${fecha(an.fecha)})</h3><p>${Object.keys(NOMBRES_ERROR).filter(k => an.c[k]).map(k => `${NOMBRES_ERROR[k]}: ${an.c[k]}`).join(' · ') || 'Sin errores registrados.'}</p>` : ''}
        ${ind ? `<h3>Cuestionario de señales de alerta (${fecha(ind.fecha)})</h3><p>${ind.punt} puntos de ${ind.max}. ${U.esc(ind.texto)}</p>` : ''}
        <h3>Letras y aspectos que se están trabajando</h3><p>${p.plan.letras.length ? p.plan.letras.join(', ') : '—'}</p>
        <h3>Observaciones</h3><p style="white-space:pre-wrap">${U.esc(p.plan.notas || '—')}</p>
        <p class="fuente">Este informe recoge la práctica realizada con la aplicación. No constituye una evaluación psicopedagógica ni un diagnóstico.</p></div>`;
    U.$('[data-a="imp"]', c).onclick = () => window.print();
  }

  /* =================== Lector accesible y adaptador de exámenes =================== */
  U.pantalla('lector', cont => {
    const p = A.activo();
    const a = Object.assign({}, A.ajustesLectura());
    let texto = sessionStorage.getItem('lector-texto') || 'Pega aquí un texto del libro, unas instrucciones o un examen.\n\n1. ¿Qué animales viven en Doñana?\n2. Explica con tus palabras qué es un volcán.';
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Lector accesible')}
      <div class="panel no-imprimir">
        <label class="campo"><span>Texto</span><textarea id="lector-txt">${U.esc(texto)}</textarea></label>
        <div class="selector-fila">
          <button class="chip" data-t="menos">A−</button><button class="chip" data-t="mas">A+</button>
          <button class="chip ${a.silabas ? 'on' : ''}" data-t="silabas">Sílabas en color</button>
          <button class="chip ${a.espejo ? 'on' : ''}" data-t="espejo">b d p q en color</button>
          <button class="chip" data-t="espacio">Más espacio</button>
          <select data-t="fuente"><option value="lexend">Lexend</option><option value="atkinson">Atkinson</option><option value="verdana">Verdana</option><option value="arial">Arial</option><option value="escolar">Escolar ligada</option></select>
        </div>
        <div class="fila-botones">
          <button class="btn primario" data-a="leer">🔊 Leer en voz alta</button>
          <button class="btn" data-a="regla">📏 Regla de lectura</button>
          <button class="btn" data-a="examen">📝 Ver como examen adaptado</button>
          <button class="btn" data-a="imprimir">🖨️ Imprimir</button>
        </div>
        <p class="nota">Modo examen: cada línea que empieza por un número (1. 2. …) se convierte en una pregunta en recuadro con espacio para responder, con letra grande y espaciado. ${p ? 'Usa los ajustes de lectura de ' + U.esc(p.nombre) + '.' : ''}</p>
      </div>
      <div class="resultado-lector"></div></div>`;
    conAtras(cont);
    const out = U.$('.resultado-lector', cont);
    let modo = 'texto', parar = null;
    const pinta = () => {
      texto = U.$('#lector-txt', cont).value;
      try { sessionStorage.setItem('lector-texto', texto); } catch (e) { /* nada */ }
      if (modo === 'texto') {
        out.innerHTML = '<div class="hoja"><div class="texto-lectura lect adaptado"></div></div>';
        const t = U.$('.texto-lectura', out); U.aplicarAjustes(t, a); t.innerHTML = U.formatear(texto, a);
      } else {
        const lineas = texto.split('\n');
        let html = `<div class="hoja"><div class="hoja-cab"><img src="${LOGO}" alt=""><h2>Examen</h2><div class="datos">Nombre: ____________ Fecha: ______</div></div><div class="adaptado lect">`;
        let enPreg = false;
        lineas.forEach(l => {
          const tl = l.trim(); if (!tl) return;
          if (/^\d+[.)-]/.test(tl)) {
            if (enPreg) html += '<div class="resp"></div><div class="resp"></div></div>';
            html += `<div class="preg"><p><b>${U.formatear(tl, a)}</b></p>`; enPreg = true;
          } else html += `<p>${U.formatear(tl, a)}</p>`;
        });
        if (enPreg) html += '<div class="resp"></div><div class="resp"></div></div>';
        html += '</div></div>';
        out.innerHTML = html; U.aplicarAjustes(U.$('.adaptado', out), a);
        U.$('.adaptado', out).style.background = '#fff';
      }
    };
    U.$('#lector-txt', cont).oninput = pinta;
    U.$$('[data-t]', cont).forEach(b => {
      const t = b.dataset.t;
      if (t === 'fuente') { b.value = a.fuente; b.onchange = () => { a.fuente = b.value; pinta(); }; return; }
      b.onclick = () => {
        if (t === 'mas') a.tam = Math.min(2.2, a.tam + 0.1);
        if (t === 'menos') a.tam = Math.max(0.7, a.tam - 0.1);
        if (t === 'silabas' || t === 'espejo') { a[t] = !a[t]; b.classList.toggle('on'); }
        if (t === 'espacio') { a.letra = a.letra >= 0.12 ? 0.04 : a.letra + 0.04; a.palabra = a.palabra >= 0.4 ? 0.16 : a.palabra + 0.12; a.linea = a.linea >= 2.2 ? 1.7 : a.linea + 0.25; }
        pinta();
      };
    });
    U.$('[data-a="leer"]', cont).onclick = ev => {
      if (parar) { parar(); parar = null; ev.target.textContent = '🔊 Leer en voz alta'; return; }
      modo = 'texto'; pinta();
      ev.target.textContent = '⏹ Parar';
      parar = DX.leerConResaltado(U.$('.texto-lectura', out), texto, () => { parar = null; ev.target.textContent = '🔊 Leer en voz alta'; });
    };
    U.$('[data-a="examen"]', cont).onclick = ev => { modo = modo === 'texto' ? 'examen' : 'texto'; ev.target.textContent = modo === 'texto' ? '📝 Ver como examen adaptado' : '📄 Ver como texto'; pinta(); };
    U.$('[data-a="imprimir"]', cont).onclick = () => window.print();
    U.$('[data-a="regla"]', cont).onclick = () => DX.regla();
    pinta();
  });

  /* Regla de lectura: banda que sigue al dedo o al ratón y oscurece el resto */
  DX.regla = function () {
    if (U.$('.regla')) { U.$$('.regla, .regla-oscura').forEach(x => x.remove()); document.onpointermove = null; return; }
    const r = U.h('<div class="regla"></div>'), arr = U.h('<div class="regla-oscura" style="top:0"></div>'), abj = U.h('<div class="regla-oscura" style="bottom:0"></div>');
    document.body.append(arr, r, abj);
    const mover = y => { const h = r.offsetHeight; const top = Math.max(0, y - h / 2); r.style.top = top + 'px'; arr.style.height = top + 'px'; abj.style.top = (top + h) + 'px'; };
    mover(window.innerHeight / 2);
    document.onpointermove = e => mover(e.clientY);
    U.aviso('Regla activada. Pulsa de nuevo el botón para quitarla.');
  };

  /* =================== Fichas imprimibles =================== */
  const FICHAS = {
    caza: { t: 'Caza letras', i: 'Rodea todas las letras iguales al modelo.' },
    silabas: { t: 'Cuenta las sílabas', i: 'Di el nombre del dibujo dando palmadas y pinta un cuadrito por cada sílaba.' },
    completa: { t: 'Completa la palabra', i: 'Escribe la sílaba que falta.' },
    ordena: { t: 'Ordena las sílabas', i: 'Ordena las sílabas y escribe la palabra.' },
    une: { t: 'Une palabra y dibujo', i: 'Lee cada palabra y únela con su dibujo.' },
    igual: { t: 'Igual que el modelo', i: 'Rodea la palabra que es igual que la primera.' },
    separa: { t: 'Separa las palabras', i: 'Separa las palabras con una raya y copia la frase.' },
    lista: { t: 'Lista de lectura', i: 'Lee la lista en voz alta. El adulto marca las palabras con error.' },
    error: { t: 'Caza el error', i: 'Rodea la palabra mal escrita de cada frase y escríbela bien.' },
    texto: { t: 'Leo y respondo', i: 'Lee el texto y contesta.' }
  };
  U.pantalla('fichas', (cont, prm) => {
    const tipo = prm.tipo || 'caza', nivel = prm.nivel || 2;
    const p = A.activo();
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Fichas imprimibles')}
      <div class="panel no-imprimir">
        <div class="selector-fila">${Object.entries(FICHAS).map(([k, f]) => `<button class="chip ${k === tipo ? 'on' : ''}" data-tipo="${k}">${f.t}</button>`).join('')}</div>
        <div class="selector-fila" style="margin-top:8px">${[1, 2, 3, 4].map(n => `<button class="chip ${n === nivel ? 'on' : ''}" data-n="${n}">Nivel ${n}</button>`).join('')}</div>
        <div class="fila-botones"><button class="btn" data-a="otra">🎲 Generar otra</button><button class="btn primario" data-a="imp">🖨️ Imprimir</button></div>
        <p class="nota">Cada vez que pulses «Generar otra» saldrá una ficha distinta. ${p ? 'Se usan las letras foco y los ajustes de lectura de ' + U.esc(p.nombre) + '.' : ''}</p></div>
      <div class="zona-fichas"></div></div>`;
    conAtras(cont);
    U.$$('[data-tipo]', cont).forEach(b => b.onclick = () => U.ir('fichas', { tipo: b.dataset.tipo, nivel }, true));
    U.$$('[data-n]', cont).forEach(b => b.onclick = () => U.ir('fichas', { tipo, nivel: +b.dataset.n }, true));
    U.$('[data-a="imp"]', cont).onclick = () => window.print();
    const zona = U.$('.zona-fichas', cont);
    const generar = () => { zona.innerHTML = ''; zona.appendChild(crearFicha(tipo, nivel)); };
    U.$('[data-a="otra"]', cont).onclick = generar;
    generar();
  });
  function crearFicha(tipo, nivel) {
    const a = A.ajustesLectura();
    const p = A.activo();
    const ses = { nivel, usadas: new Set(), letras: (p && p.plan.letras) || [] };
    const H = M.H;
    const f = FICHAS[tipo];
    const hoja = U.h(`<div class="hoja"><div class="hoja-cab"><img src="${LOGO}" alt=""><h2>${U.esc(f.t)}</h2><div class="datos">Nombre: _____________<br>Fecha: _______</div></div><p class="instr">${U.esc(f.i)}</p><div class="cuerpo"></div></div>`);
    U.aplicarAjustes(hoja, a);
    hoja.style.setProperty('--lfondo', '#fff'); hoja.style.setProperty('--ltinta', '#111');
    const c = U.$('.cuerpo', hoja);
    const fam = ses.letras.filter(l => 'bdpq'.includes(l)).length >= 2 ? ses.letras.filter(l => 'bdpq'.includes(l)) : ['b', 'd', 'p', 'q'];
    if (tipo === 'caza') {
      for (let k = 0; k < 3; k++) {
        const obj = nivel <= 2 ? fam[k % fam.length] : fam[k % fam.length] + L.uno(['a', 'e', 'i', 'o', 'u']).replace(/^/, '');
        const otros = nivel <= 2 ? fam.filter(x => x !== obj).concat(['b', 'd', 'p', 'q'].filter(x => x !== obj)) : ['b', 'd', 'p'].map(x => x + obj.slice(1)).filter(x => x !== obj);
        const celdas = []; const nObj = 8 + nivel;
        for (let j = 0; j < 40; j++) celdas.push(j < nObj ? obj : L.uno(otros));
        c.appendChild(U.h(`<div class="ej"><p>Modelo: <b style="font-size:1.6em">${obj}</b> &nbsp; ¿Cuántas has encontrado? <span class="ficha-caja"></span></p><div class="ficha-matriz" style="--c:10">${L.mezclar(celdas).map(x => `<span>${x}</span>`).join('')}</div></div>`));
      }
    } else if (tipo === 'silabas') {
      const ws = H.palabras(ses, { conDibujo: true, silabas: nivel <= 2 ? [1, 2, 3] : [2, 3, 4, 5] }, 10, { sinNivel: true });
      c.appendChild(U.h(`<div class="ficha-dos-col">${ws.map(w => `<div>${U.emo(H.dib(w))} ${'<span class="ficha-caja"></span>'.repeat(5)}</div>`).join('')}</div>`));
    } else if (tipo === 'completa') {
      const ws = H.palabras(ses, { conDibujo: true, minSil: 2 }, 10);
      c.appendChild(U.h(`<div class="ficha-dos-col">${ws.map(w => { const s = L.silabas(w); const i = L.ent(0, s.length - 1); return `<div>${U.emo(H.dib(w))} <span>${s.map((x, k) => k === i ? '<span class="ficha-linea" style="min-width:60px"></span>' : U.esc(x)).join('')}</span></div>`; }).join('')}</div>`));
    } else if (tipo === 'ordena') {
      const ws = H.palabras(ses, { conDibujo: true, silabas: nivel <= 2 ? [2, 3] : [3, 4] }, 8, { sinNivel: true });
      c.appendChild(U.h(`<div>${ws.map(w => `<div class="ej ficha-fila">${U.emo(H.dib(w))} ${L.mezclar(L.silabas(w)).map(s => `<span style="border:2px solid #333;border-radius:8px;padding:2px 10px">${U.esc(s)}</span>`).join(' ')} → <span class="ficha-linea"></span></div>`).join('')}</div>`));
    } else if (tipo === 'une') {
      const ws = H.palabras(ses, { conDibujo: true }, 7);
      const dib = L.mezclar(ws);
      c.appendChild(U.h(`<div class="ficha-dos-col">${ws.map((w, i) => `<div><span>${U.esc(w)}</span> <span class="punto" style="margin-left:auto"></span></div><div><span class="punto"></span> ${U.emo(H.dib(dib[i]))}</div>`).join('')}</div>`));
    } else if (tipo === 'igual') {
      const ws = H.palabras(ses, {}, 10);
      c.appendChild(U.h(`<div>${ws.map(w => { const m = L.quitarTildes(w); const ops = L.mezclar([m].concat(L.erroresTipicos(m, 4)).slice(0, 5)); return `<div class="ej ficha-fila"><b style="min-width:120px">${U.esc(m)}</b> | ${ops.map(o => `<span>${U.esc(o)}</span>`).join(' &nbsp; ')}</div>`; }).join('')}</div>`));
    } else if (tipo === 'separa') {
      const fr = L.varios(D.frases.filter(f => f.nivel === Math.min(3, nivel)), 6);
      c.appendChild(U.h(`<div>${fr.map(f => `<div class="ej"><p class="ficha-fila"><b>${U.esc(f.completa.replace(/[.,]/g, '').toLowerCase().replace(/\s+/g, ''))}</b></p><div class="ficha-linea" style="width:100%"></div></div>`).join('')}</div>`));
    } else if (tipo === 'lista') {
      const ws = [];
      for (let k = 0; k < 45; k++) { const w = k % 3 === 2 && nivel >= 2 ? L.crearPseudo(D.lexico, { silabas: L.ent(2, 3), nivel }) : H.palabras(ses, {}, 1)[0]; if (w) ws.push(w); }
      c.appendChild(U.h(`<div><div class="ficha-lista">${ws.map(w => `<span>${U.esc(w)}</span>`).join('')}</div><p>Tiempo: ________ Palabras leídas: ______ Errores: ______ (Cada tercera palabra es inventada.)</p></div>`));
    } else if (tipo === 'error') {
      const fr = L.varios(D.frases.filter(f => f.nivel <= Math.max(2, nivel)), 8);
      c.appendChild(U.h(`<div>${fr.map(f => {
        const pal = f.completa.split(' '); const cand = pal.map((x, i) => i).filter(i => pal[i].replace(/[.,]/g, '').length >= 3);
        const i = L.uno(cand); const limpia = pal[i].replace(/[.,]/g, ''); const mal = L.erroresTipicos(limpia.toLowerCase(), 3)[0] || limpia;
        pal[i] = pal[i].replace(limpia, /^[A-ZÁÉÍÓÚ]/.test(limpia) ? L.capital(mal) : mal);
        return `<div class="ej"><p class="ficha-fila">${U.esc(pal.join(' '))}</p><p>Se escribe: <span class="ficha-linea"></span></p></div>`;
      }).join('')}</div>`));
    } else if (tipo === 'texto') {
      const t = L.uno(D.textos.filter(x => x.nivel === nivel));
      c.appendChild(U.h(`<div><h3>${U.esc(t.titulo)}</h3><div class="ficha-texto">${U.formatear(t.texto, Object.assign({}, a, { tema: 'blanco' }))}</div>
        ${t.q.map((q, k) => `<div class="ej"><p><b>${k + 1}. ${U.esc(q[0])}</b></p>${L.mezclar(q.slice(1)).map(o => `<p><span class="ficha-caja" style="width:22px;height:22px"></span> ${U.esc(o)}</p>`).join('')}</div>`).join('')}</div>`));
    }
    return hoja;
  }

  /* =================== Indicios (orientativo) =================== */
  const SENALES = {
    '1': ['Le cuesta aprender y recordar el nombre o el sonido de las letras.', 'Confunde letras de forma parecida (b/d, p/q) o de sonido parecido (t/d, f/z).', 'Lee sílaba a sílaba, muy despacio, o adivina las palabras por la primera letra.', 'Omite, añade o cambia el orden de letras o sílabas al leer o escribir (pla/pal, los/sol).', 'Le cuesta rimar, contar sílabas con palmadas o decir por qué sonido empieza una palabra.', 'Une o separa palabras al escribir («elperro», «a migo»).', 'Le cuesta aprender secuencias: días de la semana, meses, abecedario.', 'Rinde mucho mejor en tareas orales que escritas.', 'En la familia hay antecedentes de dificultades de lenguaje oral o de lectura.', 'Evita leer o muestra ansiedad o rechazo cuando tiene que hacerlo.'],
    '2': ['Lee despacio y con mucho esfuerzo para su edad, aunque entiende bien cuando se le lee.', 'Se equivoca al leer palabras largas o poco frecuentes y se pierde en la línea.', 'Su ortografía es muy inestable: escribe la misma palabra de varias formas.', 'Copia de la pizarra con mucha lentitud o con muchos errores.', 'Comprende peor cuando lee él mismo que cuando escucha el texto.', 'Le resulta especialmente difícil leer y escribir en inglés.', 'Le cuesta memorizar tablas, fechas o datos en secuencia.', 'Organiza mal el espacio de la hoja y su letra es irregular.', 'Sus exámenes escritos no reflejan lo que sabe oralmente.', 'Muestra baja autoestima académica («soy tonto», «no sirvo para leer»).']
  };
  U.pantalla('indicios', cont => {
    const p = A.activo();
    const etapa = p && +p.curso >= 3 ? '2' : '1';
    const resp = {};
    const ultimos = p ? ['lista-palabras', 'lista-pseudo', 'texto'].map(k => p.fluidez.filter(f => (k === 'texto' ? f.tipo === 'texto' : f.tipo === 'lista' && f.sub === k.split('-')[1])).slice(-1)[0]) : [];
    const pf = p ? p.resultados.filter(r => r.act === 'prueba-fono').slice(-1)[0] : null;
    const ref = p && DX.REF_PPM[p.curso];
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Indicios (orientativo)')}
      <div class="panel aviso-nota"><b>Importante:</b> estas herramientas ayudan a observar y documentar. No diagnostican. El diagnóstico de dislexia corresponde a la evaluación psicopedagógica del equipo de orientación. En Andalucía, cuando se detectan indicios, el tutor o tutora reúne al equipo docente con orientación, se aplican medidas generales y, si tras un periodo no inferior a tres meses no hay mejora, se solicita la evaluación psicopedagógica (Instrucciones de 8 de marzo de 2017).</div>
      <div class="panel"><h2>1. Cuestionario de señales de alerta</h2>
        <div class="selector-fila"><button class="chip ${etapa === '1' ? 'on' : ''}" data-e="1">1.º y 2.º</button><button class="chip ${etapa === '2' ? 'on' : ''}" data-e="2">3.º a 6.º</button></div>
        <div class="cuestionario"></div>
        <div class="fila-botones"><button class="btn primario" data-a="valorar">Ver resultado</button></div><div class="res-cuest"></div></div>
      <div class="panel"><h2>2. Prueba rápida de lectura</h2>
        <p class="nota">Tres medidas de un minuto y una tarea fonológica. Se guardan en el perfil ${p ? 'de <b>' + U.esc(p.nombre) + '</b>' : '(elige antes un perfil)'}.</p>
        <div class="herramientas">
          <button class="herr" data-ir="fluidez-lista" data-t="palabras">${U.emo('📋')}<span><b>Palabras en 1 minuto</b><small>${ultimos[0] ? ultimos[0].pcpm + ' PCPM (' + fecha(ultimos[0].fecha) + ')' : 'Sin hacer'}</small></span></button>
          <button class="herr" data-ir="fluidez-lista" data-t="pseudo">${U.emo('👽')}<span><b>Pseudopalabras en 1 minuto</b><small>${ultimos[1] ? ultimos[1].pcpm + ' por minuto (' + fecha(ultimos[1].fecha) + ')' : 'Sin hacer'}</small></span></button>
          <button class="herr" data-ir="fluidez-texto">${U.emo('⏱️')}<span><b>Lectura de un texto</b><small>${ultimos[2] ? ultimos[2].pcpm + ' PCPM, ' + ultimos[2].prec + ' % precisión' : 'Sin hacer'}</small></span></button>
          <button class="herr" data-jugar="prueba-fono">${U.emo('👂')}<span><b>Conciencia fonológica (12 ítems)</b><small>${pf ? pf.ac + ' de ' + pf.tot + ' (' + fecha(pf.fecha) + ')' : 'Sin hacer'}</small></span></button>
        </div>
        ${ref && ultimos[2] ? `<p class="nota">Texto: ${ultimos[2].pcpm} palabras correctas por minuto. Referencia orientativa de ${p.curso}.º: ${ref}. ${ultimos[2].pcpm < ref * 0.7 ? '<b>Está claramente por debajo de la media de su curso; conviene seguir observando y comunicarlo.</b>' : 'No está claramente por debajo de la media.'}</p>` : ''}
        <p class="nota">Pista para interpretar: en español, la dificultad más característica de la dislexia es leer despacio y con esfuerzo; leer las pseudopalabras mucho peor que las palabras sugiere dificultad en la ruta fonológica.</p></div>
      <div class="panel"><h2>3. Análisis de errores</h2><p class="nota">Escucha leer al alumno y registra qué tipo de errores comete.</p><button class="btn" data-ir="analisis">📝 Abrir el registro de errores</button></div></div>`;
    conAtras(cont);
    let et = etapa;
    const pintaCuest = () => {
      U.$$('[data-e]', cont).forEach(b => b.classList.toggle('on', b.dataset.e === et));
      U.$('.cuestionario', cont).innerHTML = SENALES[et].map((s, i) => `<label><span>${U.esc(s)}</span><span class="frecuencia" data-i="${i}">${['Nunca', 'A veces', 'A menudo'].map((t, v) => `<button type="button" data-v="${v}" class="${resp[et + i] === v ? 'on' : ''}">${t}</button>`).join('')}</span></label>`).join('');
      U.$$('.frecuencia', cont).forEach(fr => U.$$('button', fr).forEach(b => b.onclick = () => { resp[et + fr.dataset.i] = +b.dataset.v; U.$$('button', fr).forEach(x => x.classList.toggle('on', x === b)); }));
    };
    U.$$('[data-e]', cont).forEach(b => b.onclick = () => { et = b.dataset.e; pintaCuest(); });
    pintaCuest();
    U.$('[data-a="valorar"]', cont).onclick = () => {
      const vals = SENALES[et].map((_, i) => resp[et + i]);
      if (vals.some(v => v == null)) { U.aviso('Responde todas las preguntas'); return; }
      const punt = vals.reduce((s, v) => s + v, 0), aMenudo = vals.filter(v => v === 2).length, max = vals.length * 2;
      let texto;
      if (punt >= 10 || aMenudo >= 4) texto = 'Hay bastantes señales. Conviene comunicarlo al tutor o tutora y al equipo de orientación y aplicar medidas generales, registrando su evolución.';
      else if (punt >= 5) texto = 'Hay algunas señales. Conviene observar de forma sistemática y aplicar medidas generales en el aula.';
      else texto = 'Con este cuestionario no aparecen señales relevantes.';
      U.$('.res-cuest', cont).innerHTML = `<div class="tarjeta-res"><div class="cifra"><b>${punt}/${max}</b><span>puntos</span></div><div class="cifra"><b>${aMenudo}</b><span>«a menudo»</span></div></div><p>${texto}</p><p class="nota">Cuestionario orientativo elaborado a partir de los indicadores habituales de las guías de orientación; no está baremado.</p>${p ? '<button class="btn" data-a="g">💾 Guardar en el perfil</button>' : ''}`;
      const g = U.$('[data-a="g"]', cont);
      if (g) g.onclick = () => { p.indicios.push({ fecha: Date.now(), etapa: et, punt, max, aMenudo, texto }); A.guardar(); g.disabled = true; g.textContent = '✔ Guardado'; };
    };
    U.$$('[data-ir]', cont).forEach(b => b.onclick = () => { if (!p && b.dataset.ir !== 'analisis') { U.aviso('Elige primero un perfil de alumno.'); return; } U.ir(b.dataset.ir, b.dataset.t ? { tipo: b.dataset.t, nivel: Math.min(4, Math.max(1, Math.ceil((+(p && p.curso) || 2) / 1.5))) } : {}); });
    U.$$('[data-jugar]', cont).forEach(b => b.onclick = () => { if (!p) { U.aviso('Elige primero un perfil de alumno.'); return; } U.ir('jugar', { act: b.dataset.jugar, nivel: 2, directo: true }); });
  });

  /* Prueba fonológica: mezcla fija de tareas, siempre en nivel 2 */
  M.registrar({
    id: 'prueba-fono', bloque: 'fono', oculta: true, nombre: 'Prueba fonológica', emoji: '👂', items: 12, niveles: [2],
    desc: 'Prueba orientativa de conciencia fonológica (12 ítems variados).', consigna: 'Vamos a jugar con los sonidos de las palabras. Escucha con atención.',
    gen(n, ses) {
      const orden = ['contar-silabas', 'silaba-inicial', 'rimas', 'unir-silabas', 'quitar-silaba', 'sonido-inicial'];
      const act = M.porId[orden[ses.i % orden.length]];
      return act.gen(2, ses);
    }
  });

  /* =================== Análisis de errores =================== */
  U.pantalla('analisis', cont => {
    const p = A.activo();
    const c = {};
    const DESC = {
      sust: 'casa → cama', omi: 'plato → pato', adi: 'pato → plato', inv: 'pla → pal, los → sol', rot: 'boda → doda', uni: 'el perro → elperro',
      fra: 'amigo → a migo', sil: 'ca-sa-mi-en-to', rep: 'repite o duda', rec: 'se corrige solo', ace: 'tilde, pausas', adiv: 'inventa por el contexto'
    };
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Análisis de errores')}
      <p class="nota">Toca un tipo de error cada vez que aparezca mientras ${p ? U.esc(p.nombre) : 'el alumno'} lee (puedes usar la lectura cronometrada o cualquier texto en papel). Mantén pulsado o haz clic derecho para restar.</p>
      <div class="contadores-error">${Object.keys(NOMBRES_ERROR).map(k => `<button class="cont-error" data-k="${k}"><b>0</b>${U.esc(NOMBRES_ERROR[k])}<br><small>${U.esc(DESC[k])}</small></button>`).join('')}</div>
      <div class="fila-botones"><button class="btn primario" data-a="g">💾 Guardar en el perfil</button><button class="btn" data-a="r">Poner a cero</button></div></div>`;
    conAtras(cont);
    const pinta = () => U.$$('[data-k]', cont).forEach(b => U.$('b', b).textContent = c[b.dataset.k] || 0);
    U.$$('[data-k]', cont).forEach(b => {
      const k = b.dataset.k; let tm = null, largo = false;
      b.onpointerdown = () => { largo = false; tm = setTimeout(() => { largo = true; c[k] = Math.max(0, (c[k] || 0) - 1); pinta(); }, 600); };
      b.onpointerup = () => clearTimeout(tm);
      b.onclick = () => { if (largo) return; c[k] = (c[k] || 0) + 1; U.sonido('toque'); pinta(); };
      b.oncontextmenu = e => { e.preventDefault(); c[k] = Math.max(0, (c[k] || 0) - 1); pinta(); };
    });
    U.$('[data-a="r"]', cont).onclick = () => { Object.keys(c).forEach(k => delete c[k]); pinta(); };
    U.$('[data-a="g"]', cont).onclick = ev => {
      if (!p) { U.aviso('Elige primero un perfil.'); return; }
      p.analisis.push({ fecha: Date.now(), c: Object.assign({}, c) }); A.guardar();
      ev.target.disabled = true; ev.target.textContent = '✔ Guardado'; U.aviso('Análisis guardado en el perfil');
    };
  });

  /* =================== Mis textos =================== */
  U.pantalla('textos', cont => {
    const lista = A.misTextos();
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Mis textos')}
      <p class="nota">Añade textos del libro de clase, de un tema o escritos por ti. Aparecerán en la lectura cronometrada, en eco y guiada. Se guardan solo en este dispositivo.</p>
      <div class="fila-botones"><button class="btn primario" data-a="nuevo">➕ Añadir texto</button></div>
      <div class="tarjetas-texto">${lista.map(t => `<div class="tarjeta-texto"><b>${U.esc(t.titulo)}</b><small>${L.contarPalabras(t.texto)} palabras</small>
        <div class="fila-botones"><button class="btn" data-ed="${t.id}">✏️ Editar</button><button class="btn" data-bo="${t.id}">🗑️</button></div></div>`).join('') || '<p class="nota">Aún no has añadido textos.</p>'}</div></div>`;
    conAtras(cont);
    const editar = t => U.modal({
      titulo: t ? 'Editar texto' : 'Nuevo texto', ancho: true,
      html: `<label class="campo"><span>Título</span><input id="tt" maxlength="60" value="${U.esc(t ? t.titulo : '')}"></label><label class="campo"><span>Texto</span><textarea id="tx">${U.esc(t ? t.texto : '')}</textarea></label>`,
      botones: [{ txt: 'Cancelar', valor: null }, { txt: 'Guardar', clase: 'primario', antes: f => { if (!U.$('#tt', f).value.trim() || L.contarPalabras(U.$('#tx', f).value) < 3) { U.aviso('Escribe un título y un texto'); return false; } }, valor: f => ({ id: t && t.id, titulo: U.$('#tt', f).value.trim(), texto: U.$('#tx', f).value.trim(), nivel: 0 }) }]
    }).then(d => { if (d) { A.guardarTexto(d); U.ir('textos', {}, true); } });
    U.$('[data-a="nuevo"]', cont).onclick = () => editar(null);
    U.$$('[data-ed]', cont).forEach(b => b.onclick = () => editar(lista.find(t => t.id === b.dataset.ed)));
    U.$$('[data-bo]', cont).forEach(b => b.onclick = () => U.confirmar('Borrar texto', '¿Seguro que quieres borrarlo?', 'Borrar').then(si => { if (si) { A.borrarTexto(b.dataset.bo); U.ir('textos', {}, true); } }));
  });

  /* =================== Guía para el profesorado =================== */
  U.pantalla('guia', cont => {
    cont.innerHTML = `<div class="pantalla-std guia">${barraTit('Guía para el profesorado')}
      <div class="panel">
      <h2>¿Qué es la dislexia?</h2>
      <p>Es una dificultad específica de aprendizaje, de origen neurobiológico, que afecta a la precisión y sobre todo a la <b>fluidez</b> para leer y a la ortografía. No tiene que ver con la inteligencia ni con la falta de esfuerzo. En español, como la escritura es muy regular, muchas veces no se ven tantos errores como lentitud y esfuerzo al leer: por eso puede pasar desapercibida.</p>
      <h2>Qué funciona según la investigación</h2>
      <ul><li><b>Conciencia fonológica y relación letra-sonido</b>, de forma explícita y sistemática (bloques «Sonidos y sílabas», «Taller de sílabas» y «Leer palabras»). En metaanálisis con alumnado hispanohablante, las intervenciones que incluyen conciencia fonológica obtienen efectos mayores.</li>
      <li><b>Lectura repetida con modelo e información del progreso</b> para la fluidez (bloque «Leer con soltura»: escuchar el modelo, leer, cronometrar y ver la mejora).</li>
      <li><b>Intervenir pronto</b>: los efectos son mayores en los primeros cursos. No hace falta esperar al diagnóstico para dar apoyo.</li>
      <li><b>Práctica breve, frecuente y acumulativa</b>: mejor 15-20 minutos casi a diario que una sesión larga semanal. La app repasa sola las palabras falladas.</li>
      <li>Las apps son un <b>refuerzo motivador</b>; la intervención directa del especialista sigue siendo imprescindible.</li></ul>
      <p class="fuente">Fuentes: Ripoll y Zevallos (2024) y metaanálisis sobre comprensión lectora en alumnado hispanohablante (2025), ambos en la Revista de Investigación en Logopedia; Sánchez-Doménech y Martín (2024), Revista de Educación, 405.</p>
      <h2>Medidas generales en el aula</h2>
      <ul><li>Sentarlo cerca del docente y de la pizarra; comprobar que ha entendido las instrucciones escritas.</li>
      <li>No obligarle a leer en voz alta delante de la clase sin haber preparado antes el texto.</li>
      <li>Dar <b>más tiempo</b> y reducir la cantidad de copia: mejor fotocopia o esquema que copiar de la pizarra.</li>
      <li>Apoyar la información escrita con imágenes, esquemas y explicación oral; usar audiolibros y la lectura en voz alta de la app.</li>
      <li>Textos con letra grande, sin cursiva, con interlineado amplio, frases cortas y la información importante en negrita.</li>
      <li>Fragmentar las tareas largas y dar las instrucciones de una en una.</li>
      <li>Valorar el contenido por encima de la ortografía en las áreas que no son de Lengua.</li>
      <li>Usar una agenda supervisada y avisar con tiempo de exámenes y trabajos.</li>
      <li>Reforzar sus puntos fuertes y cuidar su autoestima: nunca comparar en público ni corregir todo en rojo.</li></ul>
      <h2>Exámenes adaptados</h2>
      <ul><li>Una pregunta por recuadro, con espacio para responder (el <b>Lector accesible</b> lo hace solo: «Ver como examen adaptado»).</li>
      <li>Leerle las preguntas en voz alta o permitir que las escuche con la app.</li>
      <li>Más tiempo o menos preguntas; exámenes orales o tipo test cuando sea posible.</li>
      <li>Enunciados cortos y directos, con la palabra clave en negrita; evitar dobles negaciones.</li>
      <li>No penalizar la ortografía fuera de los objetivos de ortografía.</li></ul>
      <h2>Protocolo en Andalucía</h2>
      <ol><li>Ante indicios, el tutor o tutora reúne al equipo docente con un representante de orientación; se analizan los indicios y se acuerdan medidas generales y un cronograma de seguimiento.</li>
      <li>Se informa a la familia de las medidas y de cómo puede colaborar.</li>
      <li>Si tras un periodo no inferior a tres meses las medidas no son suficientes, se solicita la evaluación psicopedagógica (antes, si la situación se agrava o hay informes externos).</li></ol>
      <p class="fuente">Instrucciones de 8 de marzo de 2017 de la Dirección General de Participación y Equidad (protocolo de detección, identificación del alumnado NEAE y organización de la respuesta educativa).</p>
      <h2>Cómo usar Leo Siurot</h2>
      <ol><li>Crea un perfil (con alias) y ajusta con el niño cómo lee mejor: tamaño, espaciado, fondo.</li>
      <li>Haz la prueba rápida de <b>Indicios</b> para tener una línea base (palabras por minuto).</li>
      <li>Elige 3-5 actividades favoritas en su <b>Plan</b> y las letras que confunde.</li>
      <li>Sesión tipo de 15-20 minutos: un juego de sonidos, uno de sílabas o lectura y una lectura repetida.</li>
      <li>Cada 2-3 semanas, repite la lectura cronometrada y mira la <b>Evolución</b>. Imprime el <b>Informe</b> para el equipo docente o la familia.</li></ol>
      <h2>Para las familias</h2>
      <ul><li>Leer juntos cada día un rato corto, por placer: también vale escuchar audiolibros.</li>
      <li>Alabar el esfuerzo, no solo el resultado. Explicarle que la dislexia es otra forma de procesar las letras, no falta de inteligencia.</li>
      <li>Jugar con las palabras: rimas, «veo, veo», palabras al revés, adivinanzas.</li></ul>
      <h2>Bibliografía</h2>
      <ul class="fuente"><li>Rello, L. y Baeza-Yates, R. (2017). How to present more readable text for people with dyslexia. <i>Universal Access in the Information Society</i>, 16(1), 29-49.</li>
      <li>Ripoll, J. C. y Zevallos, D. S. (2024). Intervenciones para la mejora de la velocidad y fluidez lectora en hispanohablantes de Educación Infantil y Primaria: un metaanálisis. <i>Revista de Investigación en Logopedia</i>, 14(1).</li>
      <li>Ripoll, J. C., Tapia, M. M. y Aguado, G. (2020). Reading rate in Spanish-speaking students: a meta-analysis. <i>Revista de Psicodidáctica</i>, 25.</li>
      <li>Sánchez-Doménech, I. y Martín del Campo, B. (2024). Juegos y videojuegos para rehabilitación de la dislexia. <i>Revista de Educación</i>, 405, 159-184.</li>
      <li>Junta de Andalucía. Instrucciones de 8 de marzo de 2017 (protocolo NEAE) y Manual de atención al alumnado con NEAE derivadas de dificultades específicas de aprendizaje: dislexia.</li></ul>
      </div></div>`;
    conAtras(cont);
  });

  /* =================== Ajustes de la app =================== */
  U.pantalla('config', cont => {
    const cfg = A.config();
    const V = DX.voz;
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Ajustes de la app')}
      <div class="panel"><h2>PIN de la zona del especialista</h2>
        <p class="nota">Si pones un PIN, el alumnado no podrá entrar en la zona del especialista ni cambiar ajustes.</p>
        ${U.campoClave('pin', 'PIN (déjalo vacío para no usarlo)', cfg.pin)}
        <button class="btn" data-a="pin">Guardar PIN</button></div>
      <div class="panel"><h2>Voz</h2>
        <p class="estado-voz"><b>${U.esc(V.descripcion())}</b></p>
        ${V.disponibles && V.disponibles.length ? `<label class="campo"><span>Voz en español del dispositivo</span><select id="voz-sel">${V.disponibles.map(v => `<option value="${U.esc(v.name)}" ${V.voz && V.voz.name === v.name ? 'selected' : ''}>${U.esc(v.name)} (${U.esc(v.lang)})</option>`).join('')}</select></label>` : `<p class="nota aviso-nota">Este dispositivo no tiene voz en español. En los Chromebook se puede añadir desde la configuración de accesibilidad (texto a voz). Mientras tanto, la app usa una voz en línea de respaldo si hay internet.</p>`}
        <label class="check"><input type="checkbox" id="voz-online" ${cfg.vozOnline ? 'checked' : ''}> Usar voz en línea de respaldo si el dispositivo no tiene voz española</label>
        <div class="fila-botones"><button class="btn" data-a="probar">🔊 Probar</button></div></div>
      <div class="panel"><h2>Juego</h2>
        <label class="check"><input type="checkbox" id="sonidos" ${cfg.sonidos ? 'checked' : ''}> Sonidos de acierto y error</label>
        <label class="check"><input type="checkbox" id="felicitar" ${cfg.felicitar ? 'checked' : ''}> Felicitar con la voz de vez en cuando</label>
        <label class="campo"><span>Ejercicios por actividad</span><select id="items">${[5, 6, 8, 10, 12].map(n => `<option ${cfg.items === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <div class="panel"><h2>Datos</h2>
        <p class="nota">Todo se guarda en este navegador. Si se borran los datos del navegador o se cambia de dispositivo, se pierde: exporta copias con frecuencia.</p>
        <div class="fila-botones"><button class="btn" data-a="exp">⬇️ Exportar copia</button><label class="btn">⬆️ Importar copia<input type="file" accept="application/json,.json" hidden></label><button class="btn peligro" data-a="borrar">Borrar todos los datos</button></div></div>
      <div class="panel"><h2>Instalación y diagnóstico</h2>
        <div class="fila-botones"><button class="btn" data-a="instalar">📲 Instalar la app</button><button class="btn" data-a="diag">🩺 Diagnóstico</button></div></div></div>`;
    conAtras(cont);
    U.$('[data-a="pin"]', cont).onclick = () => { cfg.pin = U.$('#pin', cont).value.trim(); A.guardar(); U.aviso(cfg.pin ? 'PIN guardado' : 'PIN desactivado'); };
    const sel = U.$('#voz-sel', cont);
    if (sel) sel.onchange = () => { cfg.vozPreferida = sel.value; A.guardar(); V.configurar({ preferida: sel.value }); };
    U.$('#voz-online', cont).onchange = ev => { cfg.vozOnline = ev.target.checked; A.guardar(); V.configurar({ online: cfg.vozOnline }); U.$('.estado-voz', cont).innerHTML = '<b>' + U.esc(V.descripcion()) + '</b>'; };
    U.$('[data-a="probar"]', cont).onclick = () => V.hablar('Hola, soy la voz de Leo Siurot. ¡Vamos a leer!');
    U.$('#sonidos', cont).onchange = ev => { cfg.sonidos = ev.target.checked; A.guardar(); };
    U.$('#felicitar', cont).onchange = ev => { cfg.felicitar = ev.target.checked; A.guardar(); };
    U.$('#items', cont).onchange = ev => { cfg.items = +ev.target.value; A.guardar(); };
    U.$('[data-a="exp"]', cont).onclick = () => A.exportar();
    U.$('input[type=file]', cont).onchange = ev => importarArchivo(ev.target.files[0], () => U.ir('config', {}, true));
    U.$('[data-a="borrar"]', cont).onclick = () => U.modal({
      titulo: 'Borrar todos los datos', html: '<p>Se borrarán <b>todos los perfiles, resultados y textos</b> de este dispositivo. Escribe <b>BORRAR</b> para confirmar.</p><label class="campo"><input id="conf-borrar" autocomplete="off"></label>',
      botones: [{ txt: 'Cancelar', valor: false }, { txt: 'Borrar todo', clase: 'peligro', valor: f => U.$('#conf-borrar', f).value.trim().toUpperCase() === 'BORRAR' }]
    }).then(ok => { if (ok) { try { localStorage.removeItem('leo-siurot-datos'); } catch (e) { /* nada */ } A.cargar(); U.refrescarCabecera(); U.ir('inicio', {}, true); U.aviso('Datos borrados'); } });
    U.$('[data-a="instalar"]', cont).onclick = () => DX.app.instalar();
    U.$('[data-a="diag"]', cont).onclick = () => U.ir('diag');
  });

  /* =================== Acerca de =================== */
  U.pantalla('acerca', cont => {
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Acerca de Leo Siurot')}
      <div class="panel" style="text-align:center"><img src="${LOGO}" alt="Logo del CEIP Manuel Siurot" style="width:110px"><h2>Leo Siurot</h2>
      <p>App para trabajar la lectura y la escritura con alumnado con dislexia y dificultades lectoras.</p>
      <p><b>CEIP Manuel Siurot</b>, La Palma del Condado (Huelva)</p>
      <p>Creado por <b>Manuel J. Ventura Sánchez</b>.</p></div>
      <div class="panel"><h2>Qué incluye</h2><p>${M.acts.filter(a => !a.oculta).length} tipos de actividad en 8 bloques que generan ejercicios nuevos cada vez a partir de un banco de ${D.lexico.length} palabras (${D.dibujos.length} con dibujo), ${D.frases.length} frases y ${D.textos.length} textos originales, más herramientas para el especialista.</p>
      <h2>Privacidad</h2><p>No hay cuentas ni servidores: los datos del alumnado se guardan solo en el dispositivo y se pueden exportar o borrar en cualquier momento. La voz del dispositivo funciona sin conexión; la voz de respaldo en línea solo envía el texto que se va a leer.</p>
      <h2>Aviso</h2><p>Leo Siurot es un recurso educativo de apoyo. No diagnostica ni sustituye la evaluación psicopedagógica ni la intervención de los especialistas.</p></div></div>`;
    conAtras(cont);
  });

  /* =================== Álbum de pegatinas =================== */
  U.pantalla('album', cont => {
    const p = A.activo();
    const tiene = p ? p.pegatinas : [];
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Mi álbum')}
      <p>Tienes <b>${p ? p.estrellas : 0} estrellas</b>. Cada 10 estrellas consigues una pegatina nueva.</p>
      <div class="album">${A.PEGATINAS.map((e, i) => `<div class="hueco-peg ${i < tiene.length ? '' : 'vacio'}">${i < tiene.length ? e : '?'}</div>`).join('')}</div></div>`;
    conAtras(cont);
  });

  /* =================== Diagnóstico técnico (?diag) =================== */
  U.pantalla('diag', async cont => {
    cont.innerHTML = `<div class="pantalla-std">${barraTit('Diagnóstico')}<div class="panel"><table class="tabla diag"><tbody></tbody></table></div><p class="nota">Si algo sale en rojo, revisa que ese archivo esté subido al repositorio.</p></div>`;
    conAtras(cont);
    const tb = U.$('tbody', cont);
    const fila = (k, ok, det) => tb.appendChild(U.h(`<tr><td>${U.esc(k)}</td><td class="${ok ? 'ok' : 'ko'}">${ok ? 'Correcto' : 'Fallo'}</td><td>${U.esc(det || '')}</td></tr>`));
    for (const f of ['manifest.json', 'sw.js', 'iconos/icon-192.png', 'iconos/icon-512.png', 'iconos/icon-maskable-512.png', 'img/logo.png', 'css/estilos.css']) {
      try { const r = await fetch(f, { cache: 'no-store' }); fila(f, r.ok, 'HTTP ' + r.status); } catch (e) { fila(f, false, e.message); }
    }
    fila('Service worker', 'serviceWorker' in navigator && !!(await navigator.serviceWorker.getRegistration()), navigator.serviceWorker && navigator.serviceWorker.controller ? 'controla la página' : 'registrado al recargar');
    fila('Contexto seguro (https)', window.isSecureContext, location.protocol);
    fila('Almacenamiento local', !A.sinAlmacen, A.sinAlmacen ? 'no disponible' : 'disponible');
    await DX.voz.iniciar();
    fila('Voz en español', DX.voz.modo !== 'ninguna', DX.voz.descripcion());
    const inst = window.matchMedia('(display-mode: standalone)').matches;
    fila('Instalable', inst || !!DX.app.eventoInstalar || !!(await navigator.serviceWorker.getRegistration()), inst ? 'ya instalada' : (DX.app.eventoInstalar ? 'Chrome ofrece instalar: usa el botón 📲' : 'manifest y service worker listos; Chrome ofrecerá instalar tras unos segundos de uso'));
    fila('Actividades cargadas', M.acts.length > 50, M.acts.length + ' actividades');
    fila('Banco de palabras', D.lexico.length > 500, D.lexico.length + ' palabras');
    const V = DX.voz;
    const pv = U.h(`<div class="panel"><h2>Prueba de voces</h2>
      <p class="nota">Pulsa cada botón: si oyes la frase, esa voz funciona en este dispositivo. Si una funciona y la que usa la app no, elígela en Ajustes de la app.</p>
      <div class="fila-botones">${(V.disponibles || []).map((v, i) => `<button class="btn" data-v="${i}">🔊 ${U.esc(v.name)} (${U.esc(v.lang)})</button>`).join('') || '<span class="nota">Este dispositivo no tiene ninguna voz en español.</span>'}
      <button class="btn" data-v="online">🌐 Voz en línea de respaldo</button></div>
      <p class="nota">Voces totales del dispositivo: ${(V.voces || []).length}. Modo actual: ${U.esc(V.descripcion())}.</p></div>`);
    U.$$('[data-v]', pv).forEach(b => b.onclick = async () => {
      const antes = { voz: V.voz, modo: V.modo };
      if (b.dataset.v === 'online') V.modo = 'online'; else { V.voz = V.disponibles[+b.dataset.v]; V.modo = 'sistema'; V.sistemaOk = false; }
      const ok = await V.hablar('Hola, esta es la voz de Leo Siurot.');
      b.textContent = (ok ? '✔ ' : '✖ ') + b.textContent.replace(/^[✔✖] /, '');
      V.voz = antes.voz; V.modo = antes.modo;
    });
    cont.querySelector('.pantalla-std').appendChild(pv);
  });
})(window.DX);

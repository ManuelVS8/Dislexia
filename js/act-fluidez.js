/* ==========================================================
   Bloque 5 · Leer con soltura (fluidez lectora)
   Lectura repetida con modelo, cronometraje (palabras correctas
   por minuto), lectura en eco, lectura guiada y frases que crecen.
   ========================================================== */
(function (DX) {
  'use strict';
  const M = DX.motor, H = M.H, L = DX.L, D = DX.D, U = DX.ui, A = DX.A;
  const reg = a => M.registrar(Object.assign({ bloque: 'fluidez' }, a));

  /* Referencia orientativa: velocidad media de lectura oral en voz alta
     (palabras por minuto) por curso. Ripoll, Tapia y Aguado (2020),
     Revista de Psicodidáctica 25(2), metaanálisis con alumnado hispanohablante. */
  const REF = { 1: 49, 2: 73, 3: 85, 4: 104, 5: 114, 6: 124 };
  DX.REF_PPM = REF;

  /* --- Selector de textos (biblioteca + textos propios) --- */
  DX.elegirTexto = function (cont, titulo, alElegir) {
    const p = A.activo();
    const propios = A.misTextos();
    const niveles = { 1: 'Nivel 1 · frases cortas', 2: 'Nivel 2', 3: 'Nivel 3', 4: 'Nivel 4 · textos largos' };
    const nivelSug = p && p.curso ? Math.min(4, Math.max(1, Math.ceil(+p.curso / 1.5))) : null;
    cont.innerHTML = `<div class="pantalla-std">
      <div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h1>${U.esc(titulo)}</h1></div>
      ${nivelSug ? `<p class="nota">Sugerencia para su curso: textos de nivel ${nivelSug}. Mejor empezar por uno que lea con al menos 90 % de aciertos.</p>` : ''}
      <div class="lista-textos"></div></div>`;
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    const lista = U.$('.lista-textos', cont);
    const grupo = (tit, arr) => {
      if (!arr.length) return;
      lista.appendChild(U.h(`<h3 class="grupo-tit">${U.esc(tit)}</h3>`));
      const g = U.h('<div class="tarjetas-texto"></div>');
      arr.forEach(t => {
        const intentos = p ? p.fluidez.filter(f => f.id === t.id).length : 0;
        const b = U.h(`<button class="tarjeta-texto"><b>${U.esc(t.titulo)}</b><small>${L.contarPalabras(t.texto)} palabras${intentos ? ' · leído ' + intentos + (intentos === 1 ? ' vez' : ' veces') : ''}</small></button>`);
        b.onclick = () => alElegir(t);
        g.appendChild(b);
      });
      lista.appendChild(g);
    };
    [1, 2, 3, 4].forEach(n => grupo(niveles[n], D.textos.filter(t => t.nivel === n)));
    grupo('Mis textos', propios);
    if (!propios.length) lista.appendChild(U.h(`<p class="nota">Puedes añadir tus propios textos (del libro, de un tema…) en <b>Herramientas → Mis textos</b>.</p>`));
  };

  /* Texto con palabras clicables */
  function textoClicable(t, a) {
    const div = U.h(`<div class="texto-lectura lect"></div>`);
    U.aplicarAjustes(div, a);
    div.innerHTML = U.formatear(t, a);
    return div;
  }

  /* --- Resaltado sincronizado con la voz --- */
  DX.leerConResaltado = function (contenedor, texto, alTerminar) {
    const pals = U.$$('.pal', contenedor);
    const posiciones = []; let pos = 0;
    const re = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+(?:[-'][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*/g; let m;
    while ((m = re.exec(texto))) { posiciones.push([m.index, m.index + m[0].length]); pos++; }
    let hubo = false, timer = null, actual = -1;
    const marcar = i => { if (i === actual) return; actual = i; pals.forEach((p, k) => p.classList.toggle('leyendo', k === i)); const el = pals[i]; if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const v = DX.voz;
    const ppm = 130 * (v.velocidad || 0.9);
    const estimar = () => { // si la voz no informa de por dónde va
      let i = Math.max(0, actual);
      const paso = () => { if (hubo) return; marcar(i); i++; if (i < pals.length) timer = setTimeout(paso, 60000 / ppm * (0.6 + (pals[i - 1] ? pals[i - 1].textContent.length / 7 : 0.5))); };
      paso();
    };
    const t0 = setTimeout(() => { if (!hubo) estimar(); }, 700);
    const p = v.hablar(texto, { alLimite: ci => { hubo = true; clearTimeout(timer); const i = posiciones.findIndex(([a, b]) => ci >= a && ci < b + 1); if (i >= 0) marcar(i); } });
    p.then(() => { clearTimeout(t0); clearTimeout(timer); pals.forEach(x => x.classList.remove('leyendo')); if (alTerminar) alTerminar(); });
    return () => { clearTimeout(t0); clearTimeout(timer); v.parar(); pals.forEach(x => x.classList.remove('leyendo')); };
  };

  /* =========== 1. Lectura repetida cronometrada =========== */
  reg({
    id: 'lectura-cronometrada', nombre: 'Lectura cronometrada', emoji: '⏱️', pantalla: 'fluidez-texto', especialista: true,
    desc: 'Lectura repetida con modelo y registro de palabras correctas por minuto (PCPM). El especialista marca los errores tocando las palabras. Guarda cada intento y muestra la mejora.'
  });
  U.pantalla('fluidez-texto', (cont, prm) => {
    if (!prm.texto) return DX.elegirTexto(cont, 'Lectura cronometrada', t => U.ir('fluidez-texto', { texto: t.id }, false));
    const t = D.textos.concat(A.misTextos()).find(x => x.id === prm.texto);
    if (!t) return U.ir('inicio', {}, true);
    const a = A.ajustesLectura();
    const p = A.activo();
    cont.innerHTML = `<div class="pantalla-std lectura-crono">
      <div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h1>${U.esc(t.titulo)}</h1></div>
      <div class="crono-barra">
        <span class="crono" aria-live="off">0:00</span>
        <button class="btn" data-a="modelo">🔊 Escuchar modelo</button>
        <button class="btn primario" data-a="empezar">▶ Empezar a leer</button>
      </div>
      <p class="nota ayuda-crono">El especialista toca las palabras mal leídas (se marcan en rojo). Una palabra corregida por el propio niño no cuenta como error.</p>
      <div class="zona-texto"></div>
      <div class="resultado-crono"></div></div>`;
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    const zona = U.$('.zona-texto', cont);
    const txt = textoClicable(t.texto, a);
    zona.appendChild(txt);
    const pals = U.$$('.pal', txt);
    let estado = 'listo', t0 = 0, iv = null, seg = 0, ultima = pals.length - 1, parar = null;
    const reloj = U.$('.crono', cont);
    const btnE = U.$('[data-a="empezar"]', cont), btnM = U.$('[data-a="modelo"]', cont);
    btnM.onclick = () => {
      if (parar) { parar(); parar = null; btnM.textContent = '🔊 Escuchar modelo'; return; }
      btnM.textContent = '⏹ Parar modelo';
      parar = DX.leerConResaltado(txt, t.texto, () => { parar = null; btnM.textContent = '🔊 Escuchar modelo'; });
    };
    pals.forEach((el, i) => el.onclick = () => {
      if (estado === 'leyendo') { el.classList.toggle('error'); U.sonido('toque'); }
      else if (estado === 'final') { ultima = i; pals.forEach((x, k) => x.classList.toggle('no-leida', k > i)); calcular(); }
    });
    btnE.onclick = () => {
      if (estado === 'listo') {
        if (parar) { parar(); parar = null; }
        estado = 'leyendo'; t0 = Date.now(); btnE.textContent = '⏹ Terminar'; btnE.classList.add('peligro'); btnM.disabled = true;
        iv = setInterval(() => { seg = (Date.now() - t0) / 1000; reloj.textContent = Math.floor(seg / 60) + ':' + String(Math.floor(seg % 60)).padStart(2, '0'); }, 250);
        U.salidaProtegida = salir => U.confirmar('¿Salir?', 'Se perderá esta lectura.', 'Salir', 'Seguir').then(si => si && salir());
      } else if (estado === 'leyendo') {
        clearInterval(iv); seg = (Date.now() - t0) / 1000; estado = 'final'; btnE.remove();
        U.$('.ayuda-crono', cont).innerHTML = '<b>Si no ha terminado el texto, toca la última palabra que leyó.</b> Puedes seguir marcando o quitando errores en este paso.';
        pals.forEach(el => el.addEventListener('contextmenu', e => { e.preventDefault(); el.classList.toggle('error'); calcular(); }));
        calcular();
      }
    };
    function calcular() {
      const leidas = ultima + 1;
      const errores = pals.slice(0, leidas).filter(x => x.classList.contains('error')).length;
      const correctas = Math.max(0, leidas - errores);
      const pcpm = seg > 0 ? Math.round(correctas / (seg / 60)) : 0;
      const prec = leidas ? Math.round(100 * correctas / leidas) : 0;
      const previos = p ? p.fluidez.filter(f => f.id === t.id) : [];
      const ref = p && REF[p.curso];
      const res = U.$('.resultado-crono', cont);
      res.innerHTML = `<div class="tarjeta-res">
        <div class="cifra"><b>${pcpm}</b><span>palabras correctas por minuto</span></div>
        <div class="cifra"><b>${prec} %</b><span>precisión</span></div>
        <div class="cifra"><b>${errores}</b><span>errores</span></div>
        <div class="cifra"><b>${Math.round(seg)} s</b><span>${leidas} de ${pals.length} palabras</span></div>
      </div>
      ${ref ? `<p class="nota">Referencia orientativa de ${p.curso}.º de Primaria: unas ${ref} palabras por minuto de media (Ripoll, Tapia y Aguado, 2020). Lo importante es comparar al alumno consigo mismo.</p>` : ''}
      ${prec < 90 ? '<p class="nota aviso-nota">Con menos de un 90 % de precisión, el texto puede ser difícil para practicar fluidez: conviene uno más sencillo o leer antes el modelo.</p>' : ''}
      ${previos.length ? `<div class="historial-mini"><h3>Intentos anteriores con este texto</h3>${barras(previos.map(f => f.pcpm).concat([pcpm]), previos.map(f => new Date(f.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })).concat(['Ahora']))}</div>` : ''}
      <div class="fila-botones"><button class="btn primario" data-a="guardar">💾 Guardar en el perfil</button><button class="btn" data-a="otra">↻ Repetir lectura</button></div>`;
      U.$('[data-a="guardar"]', res).onclick = ev => {
        if (!p) { U.aviso('Elige primero un perfil de alumno para guardar.'); return; }
        A.registrarFluidez({ tipo: 'texto', id: t.id, titulo: t.titulo, palabras: leidas, total: pals.length, seg: Math.round(seg), errores, pcpm, prec });
        U.salidaProtegida = null; U.aviso('Lectura guardada'); ev.target.disabled = true; ev.target.textContent = '✔ Guardada';
        A.sumarEstrellas(prec >= 95 ? 3 : 2);
      };
      U.$('[data-a="otra"]', res).onclick = () => { U.salidaProtegida = null; U.ir('fluidez-texto', { texto: t.id }, true); };
    }
  });
  function barras(vals, etiquetas) {
    const max = Math.max(...vals, 10);
    return `<div class="barras">${vals.map((v, i) => `<div class="barra-col ${i === vals.length - 1 ? 'ultima' : ''}"><span class="barra-val">${v}</span><span class="barra" style="height:${Math.max(4, Math.round(100 * v / max))}%"></span><span class="barra-etq">${U.esc(etiquetas[i] || '')}</span></div>`).join('')}</div>`;
  }
  DX.barras = barras;

  /* =========== 2. Lista de palabras en un minuto =========== */
  reg({
    id: 'lista-minuto', nombre: 'Un minuto de palabras', emoji: '📋', pantalla: 'fluidez-lista', especialista: true,
    desc: 'Lectura de una lista de palabras o pseudopalabras durante un minuto. Mide la automatización de la decodificación (palabras correctas por minuto).'
  });
  U.pantalla('fluidez-lista', (cont, prm) => {
    const p = A.activo();
    const tipo = prm.tipo || 'palabras';
    const nivel = prm.nivel || (p && A.nivel('lista-minuto')) || 2;
    const ses = { nivel, usadas: new Set(), letras: [] };
    const lista = [];
    for (let k = 0; k < 60; k++) {
      let w;
      if (tipo === 'pseudo' || (tipo === 'mezcla' && k % 2)) w = L.crearPseudo(D.lexico, { silabas: nivel <= 1 ? 2 : nivel === 4 ? 3 : L.ent(2, 3), nivel });
      else w = H.palabras(ses, {}, 1)[0];
      if (w && !lista.includes(w)) lista.push(w);
    }
    const a = A.ajustesLectura();
    cont.innerHTML = `<div class="pantalla-std">
      <div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h1>Un minuto de palabras</h1></div>
      <div class="selector-fila">
        ${[['palabras', 'Palabras'], ['pseudo', 'Inventadas'], ['mezcla', 'Mezcla']].map(([k, t]) => `<button class="chip ${k === tipo ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}
        <span class="sep"></span>
        ${[1, 2, 3, 4].map(n => `<button class="chip ${n === nivel ? 'on' : ''}" data-n="${n}">Nivel ${n}</button>`).join('')}
      </div>
      <div class="crono-barra"><span class="crono">1:00</span><button class="btn primario" data-a="empezar">▶ Empezar</button></div>
      <p class="nota ayuda-crono">Toca las palabras mal leídas. Al terminar el minuto, toca la última palabra leída.</p>
      <div class="lista-palabras lect">${lista.map((w, i) => `<span class="pal" data-i="${i}">${U.esc(w)}</span>`).join('')}</div>
      <div class="resultado-crono"></div></div>`;
    U.aplicarAjustes(U.$('.lista-palabras', cont), a);
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    U.$$('[data-t]', cont).forEach(b => b.onclick = () => U.ir('fluidez-lista', { tipo: b.dataset.t, nivel }, true));
    U.$$('[data-n]', cont).forEach(b => b.onclick = () => { A.fijarNivel('lista-minuto', +b.dataset.n); U.ir('fluidez-lista', { tipo, nivel: +b.dataset.n }, true); });
    const pals = U.$$('.lista-palabras .pal', cont);
    let estado = 'listo', t0 = 0, iv = null, ultima = pals.length - 1, seg = 60;
    const reloj = U.$('.crono', cont), btn = U.$('[data-a="empezar"]', cont);
    pals.forEach((el, i) => el.onclick = () => {
      if (estado === 'leyendo') { el.classList.toggle('error'); U.sonido('toque'); }
      else if (estado === 'final') { ultima = i; pals.forEach((x, k) => x.classList.toggle('no-leida', k > i)); resultado(); }
    });
    const fin = () => {
      clearInterval(iv); estado = 'final'; seg = Math.min(60, (Date.now() - t0) / 1000); btn.remove(); U.sonido('fin');
      U.$('.ayuda-crono', cont).innerHTML = '<b>Toca la última palabra que leyó.</b>';
      ultima = 0;
      pals.forEach((x, k) => x.classList.toggle('no-leida', k > 0));
      resultado();
    };
    btn.onclick = () => {
      if (estado === 'listo') {
        estado = 'leyendo'; t0 = Date.now(); btn.textContent = '⏹ Parar antes'; btn.classList.add('peligro');
        U.salidaProtegida = salir => U.confirmar('¿Salir?', 'Se perderá esta lectura.', 'Salir', 'Seguir').then(si => si && salir());
        iv = setInterval(() => { const r = Math.max(0, 60 - (Date.now() - t0) / 1000); reloj.textContent = '0:' + String(Math.ceil(r)).padStart(2, '0'); if (r <= 0) fin(); }, 200);
      } else if (estado === 'leyendo') fin();
    };
    function resultado() {
      const leidas = ultima + 1;
      const errores = pals.slice(0, leidas).filter(x => x.classList.contains('error')).length;
      const pcpm = Math.round((leidas - errores) / (seg / 60));
      const res = U.$('.resultado-crono', cont);
      res.innerHTML = `<div class="tarjeta-res"><div class="cifra"><b>${pcpm}</b><span>${tipo === 'pseudo' ? 'pseudopalabras' : 'palabras'} correctas por minuto</span></div>
        <div class="cifra"><b>${errores}</b><span>errores</span></div><div class="cifra"><b>${leidas}</b><span>leídas</span></div></div>
        <div class="fila-botones"><button class="btn primario" data-a="g">💾 Guardar</button><button class="btn" data-a="r">↻ Otra lista</button></div>`;
      U.$('[data-a="g"]', res).onclick = ev => {
        if (!p) { U.aviso('Elige primero un perfil de alumno.'); return; }
        A.registrarFluidez({ tipo: 'lista', sub: tipo, id: 'lista-' + tipo + '-' + nivel, titulo: 'Lista de ' + (tipo === 'pseudo' ? 'pseudopalabras' : tipo) + ' · nivel ' + nivel, palabras: leidas, seg: Math.round(seg), errores, pcpm, prec: Math.round(100 * (leidas - errores) / Math.max(1, leidas)) });
        U.salidaProtegida = null; ev.target.disabled = true; ev.target.textContent = '✔ Guardada'; U.aviso('Guardado');
      };
      U.$('[data-a="r"]', res).onclick = () => { U.salidaProtegida = null; U.ir('fluidez-lista', { tipo, nivel }, true); };
    }
  });

  /* =========== 3. Lectura en eco =========== */
  reg({
    id: 'lectura-eco', nombre: 'Lectura en eco', emoji: '🗣️', pantalla: 'fluidez-eco',
    desc: 'La voz lee una frase marcando cada palabra y el niño la repite leyendo. Modelo de lectura correcta, entonación y pausas.'
  });
  U.pantalla('fluidez-eco', (cont, prm) => {
    if (!prm.texto) return DX.elegirTexto(cont, 'Lectura en eco', t => U.ir('fluidez-eco', { texto: t.id }));
    const t = D.textos.concat(A.misTextos()).find(x => x.id === prm.texto);
    if (!t) return U.ir('inicio', {}, true);
    const frases = t.texto.match(/[^.!?]+[.!?»]*/g).map(s => s.trim()).filter(Boolean);
    let i = 0, parar = null;
    const a = A.ajustesLectura();
    cont.innerHTML = `<div class="pantalla-std">
      <div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h1>${U.esc(t.titulo)}</h1></div>
      <p class="nota">1) Escucha la frase mientras sigues las palabras. 2) Léela tú en voz alta.</p>
      <div class="eco-frase"></div><p class="eco-paso"></p>
      <div class="fila-botones"><button class="btn" data-a="ant">◀ Anterior</button><button class="btn primario" data-a="oir">🔊 Escuchar</button><button class="btn" data-a="sig">Siguiente ▶</button></div></div>`;
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    const caja = U.$('.eco-frase', cont);
    const pinta = () => {
      if (parar) { parar(); parar = null; }
      caja.innerHTML = ''; const d = textoClicable(frases[i], a); caja.appendChild(d);
      U.$('.eco-paso', cont).textContent = `Frase ${i + 1} de ${frases.length}`;
      setTimeout(oir, 300);
    };
    const oir = () => { if (parar) parar(); parar = DX.leerConResaltado(caja.firstChild, frases[i], () => { parar = null; U.$('.eco-paso', cont).textContent = `Frase ${i + 1} de ${frases.length} · ¡Ahora léela tú!`; }); };
    U.$('[data-a="oir"]', cont).onclick = oir;
    U.$('[data-a="sig"]', cont).onclick = () => { if (i < frases.length - 1) { i++; pinta(); } else { U.sonido('fin'); A.sumarEstrellas(2); U.aviso('¡Texto terminado!'); } };
    U.$('[data-a="ant"]', cont).onclick = () => { if (i > 0) { i--; pinta(); } };
    pinta();
  });

  /* =========== 4. Lectura guiada (ventana que avanza) =========== */
  reg({
    id: 'lectura-guiada', nombre: 'Sigue la luz', emoji: '🔦', pantalla: 'fluidez-guiada',
    desc: 'Una luz avanza por el texto a la velocidad elegida (palabras por minuto) y el niño lee siguiéndola. Ayuda a no perderse en la línea y a ganar ritmo.'
  });
  U.pantalla('fluidez-guiada', (cont, prm) => {
    if (!prm.texto) return DX.elegirTexto(cont, 'Sigue la luz', t => U.ir('fluidez-guiada', { texto: t.id }));
    const t = D.textos.concat(A.misTextos()).find(x => x.id === prm.texto);
    if (!t) return U.ir('inicio', {}, true);
    const p = A.activo();
    let ppm = prm.ppm || (p && p.curso ? Math.round((REF[p.curso] || 60) * 0.7) : 50);
    const a = A.ajustesLectura();
    cont.innerHTML = `<div class="pantalla-std">
      <div class="barra-tit"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h1>${U.esc(t.titulo)}</h1></div>
      <div class="selector-fila"><label class="rango">Velocidad: <b class="ppm">${ppm}</b> palabras/min <input type="range" min="20" max="160" step="5" value="${ppm}"></label>
      <label class="check"><input type="checkbox" class="ocultar"> Ocultar lo ya leído</label></div>
      <div class="zona-texto"></div>
      <div class="fila-botones"><button class="btn primario" data-a="go">▶ Empezar</button></div></div>`;
    U.$('[data-a="atras"]', cont).onclick = () => U.atras();
    const txt = textoClicable(t.texto, a); U.$('.zona-texto', cont).appendChild(txt);
    const pals = U.$$('.pal', txt);
    const rango = U.$('input[type=range]', cont);
    rango.oninput = () => { ppm = +rango.value; U.$('.ppm', cont).textContent = ppm; };
    let i = -1, tm = null;
    const btn = U.$('[data-a="go"]', cont);
    const paso = () => {
      i++;
      pals.forEach((x, k) => { x.classList.toggle('leyendo', k === i); x.classList.toggle('oculta', U.$('.ocultar', cont).checked && k < i); });
      if (pals[i]) pals[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (i >= pals.length) { btn.textContent = '↻ Otra vez'; i = -1; tm = null; U.sonido('fin'); return; }
      const largo = pals[i].textContent.length;
      tm = setTimeout(paso, (60000 / ppm) * (0.55 + largo / 9));
    };
    btn.onclick = () => {
      if (tm) { clearTimeout(tm); tm = null; btn.textContent = '▶ Seguir'; return; }
      btn.textContent = '⏸ Pausa'; paso();
    };
  });

  /* =========== 5. Frases que crecen =========== */
  reg({
    id: 'frases-crecen', nombre: 'Frases que crecen', emoji: '🌱',
    desc: 'Lectura acumulativa: la frase crece palabra a palabra y se relee entera cada vez. Mejora la fluidez y la memoria de trabajo.',
    consigna: 'Lee cada línea en voz alta. La frase va creciendo.',
    items: 5,
    gen(n) {
      const fr = L.uno(D.frases.filter(f => f.nivel === Math.min(n, 4)));
      if (!fr) return null;
      const pal = fr.completa.split(' ');
      const lineas = pal.map((_, k) => pal.slice(0, k + 1).join(' '));
      return { vista: 'crecer', lineas, clave: fr.completa };
    }
  });
  M.vistas.crecer = function (zona, it, responder) {
    const a = A.ajustesLectura();
    zona.appendChild(U.h('<p class="enunciado">Lee en voz alta y pulsa para que crezca</p>'));
    const caja = U.h('<div class="crecer lect"></div>'); U.aplicarAjustes(caja, a);
    let k = 0;
    const btn = U.h('<button class="btn primario">➕ Crecer</button>');
    const pinta = () => { caja.innerHTML = it.lineas.slice(0, k + 1).map((l, j) => `<div class="linea ${j === k ? 'actual' : ''}">${U.formatear(l, a)}</div>`).join(''); };
    btn.onclick = () => {
      U.sonido('toque');
      if (k < it.lineas.length - 1) { k++; pinta(); }
      else {
        btn.remove();
        const fila = U.h('<div class="valorar"><p>¿Cómo ha leído la frase completa?</p><button class="btn exito">😀 Bien</button><button class="btn">🤝 Con ayuda</button></div>');
        fila.children[1].onclick = () => { fila.remove(); responder(true); };
        fila.children[2].onclick = () => { fila.remove(); responder(false, { definitivo: true, espera: 600 }); };
        zona.appendChild(fila);
      }
    };
    zona.appendChild(caja); zona.appendChild(btn); pinta();
  };

  /* =========== 6. Palabras rápidas (valoradas por el especialista) =========== */
  reg({
    id: 'palabras-rapidas', nombre: 'Palabras rápidas', emoji: '🏃',
    desc: 'El niño lee en voz alta cada palabra y el especialista pulsa «Bien» o «Error». Registra precisión y tiempo por palabra; las falladas pasan al repaso.',
    consigna: 'Lee cada palabra en voz alta.',
    items: 15,
    gen(n, ses) {
      const pseudo = n >= 3 && L.azar() < 0.3;
      const w = pseudo ? L.crearPseudo(D.lexico, { silabas: L.ent(2, 3), nivel: n - 1 }) : H.palabras(ses, {}, 1)[0];
      if (!w) return null;
      return { vista: 'leer-voz', mostrar: w, palabra: pseudo ? null : w, clave: w };
    }
  });
  M.vistas['leer-voz'] = function (zona, it, responder) {
    const a = A.ajustesLectura();
    const caja = U.h(`<div class="flash-caja lect"><span class="flash-palabra">${U.formatear(it.mostrar, a)}</span></div>`);
    U.aplicarAjustes(caja, a);
    const fila = U.h('<div class="valorar"><button class="btn exito">✔ Bien</button><button class="btn peligro">✖ Error</button></div>');
    fila.children[0].onclick = () => { fila.remove(); responder(true, { espera: 250 }); };
    fila.children[1].onclick = () => { fila.remove(); responder(false, { definitivo: true, espera: 400 }); };
    zona.appendChild(caja); zona.appendChild(U.h('<p class="nota">Valora el especialista</p>')); zona.appendChild(fila);
  };
})(window.DX);

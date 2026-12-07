/* ==========================================================
   almacen.js — Datos guardados SOLO en este dispositivo
   (perfiles del alumnado, planes, resultados, textos propios)
   Exportación e importación en archivo para copias o cambio
   de dispositivo. No se envía nada a ningún servidor.
   ========================================================== */
(function (DX) {
  'use strict';
  const CLAVE = 'leo-siurot-datos';
  const A = {};

  const AJUSTES_LECTURA = {
    fuente: 'atkinson', tam: 1, letra: 0.04, palabra: 0.16, linea: 1.7, tema: 'crema',
    silabas: false, espejo: false, mayus: false, velocidad: 0.9
  };
  A.AJUSTES_LECTURA = AJUSTES_LECTURA;

  function base() {
    return {
      perfiles: [], activo: null, misTextos: [],
      config: { pin: '', vozOnline: true, sonidos: true, felicitar: true, items: 8, vozPreferida: '' }
    };
  }

  let datos = base();
  A.cargar = function () {
    try {
      const t = localStorage.getItem(CLAVE);
      if (t) datos = Object.assign(base(), JSON.parse(t));
      datos.config = Object.assign(base().config, datos.config || {});
    } catch (e) { datos = base(); A.sinAlmacen = true; }
    return datos;
  };
  A.guardar = function () {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); return true; }
    catch (e) { A.sinAlmacen = true; return false; }
  };
  A.datos = () => datos;
  A.config = () => datos.config;

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  A.nuevoPerfil = function (o) {
    const p = {
      id: uid(), nombre: (o.nombre || 'Alumno').slice(0, 30), avatar: o.avatar || '🦁', curso: o.curso || '',
      creado: Date.now(), ajustes: Object.assign({}, AJUSTES_LECTURA, o.ajustes || {}),
      plan: { favoritas: [], letras: [], notas: '' }, niveles: {}, resultados: [], fluidez: [],
      errores: {}, analisis: [], indicios: [], estrellas: 0, pegatinas: []
    };
    datos.perfiles.push(p);
    datos.activo = p.id;
    A.guardar();
    return p;
  };
  A.perfil = id => datos.perfiles.find(p => p.id === (id || datos.activo)) || null;
  A.activo = () => A.perfil(datos.activo);
  A.activar = id => { datos.activo = id; A.guardar(); };
  A.salirPerfil = () => { datos.activo = null; A.guardar(); };
  A.borrarPerfil = id => {
    datos.perfiles = datos.perfiles.filter(p => p.id !== id);
    if (datos.activo === id) datos.activo = null;
    A.guardar();
  };
  A.actualizarPerfil = function (id, cambios) {
    const p = A.perfil(id); if (!p) return null;
    Object.assign(p, cambios); A.guardar(); return p;
  };
  A.ajustesLectura = function () {
    const p = A.activo();
    return Object.assign({}, AJUSTES_LECTURA, p ? p.ajustes : {});
  };

  /* Resultados de actividades */
  A.registrar = function (r) {
    const p = A.activo(); if (!p) return;
    p.resultados.push(Object.assign({ fecha: Date.now() }, r));
    if (p.resultados.length > 3000) p.resultados.splice(0, p.resultados.length - 3000);
    A.guardar();
  };
  A.nivel = function (act) { const p = A.activo(); return (p && p.niveles[act]) || 1; };
  A.fijarNivel = function (act, n) { const p = A.activo(); if (!p) return; p.niveles[act] = n; A.guardar(); };

  /* Palabras falladas para el repaso espaciado */
  A.anotarError = function (palabra) {
    const p = A.activo(); if (!p || !palabra) return;
    const e = p.errores[palabra] || { n: 0, ok: 0, ult: 0 };
    e.n++; e.ult = Date.now(); e.ok = 0;
    p.errores[palabra] = e; A.guardar();
  };
  A.anotarAcierto = function (palabra) {
    const p = A.activo(); if (!p || !palabra || !p.errores[palabra]) return;
    const e = p.errores[palabra]; e.ok++;
    if (e.ok >= 3) delete p.errores[palabra]; // superada tras 3 aciertos seguidos
    A.guardar();
  };
  A.repaso = function () {
    const p = A.activo(); if (!p) return [];
    return Object.keys(p.errores).sort((a, b) => p.errores[b].n - p.errores[a].n);
  };

  A.sumarEstrellas = function (n) {
    const p = A.activo(); if (!p) return [];
    const antes = Math.floor(p.estrellas / 10);
    p.estrellas += n;
    const despues = Math.floor(p.estrellas / 10);
    const nuevas = [];
    for (let k = antes; k < despues; k++) {
      const pg = A.PEGATINAS[k % A.PEGATINAS.length];
      p.pegatinas.push(pg); nuevas.push(pg);
    }
    A.guardar();
    return nuevas;
  };
  A.PEGATINAS = ['🦁', '🐬', '🦄', '🐢', '🦋', '🐙', '🦉', '🐼', '🦊', '🐳', '🦒', '🐞', '🐧', '🦜', '🐨', '🦖', '🐝', '🦩', '🐸', '🦔',
    '🚀', '🌈', '⭐', '🏰', '🎨', '🎸', '⚽', '🏆', '🎈', '🌻', '🍉', '🍓', '🧩', '🎁', '🪐', '🌋', '🛸', '🐉', '🎡', '🧸'];

  /* Fluidez (palabras correctas por minuto) */
  A.registrarFluidez = function (r) {
    const p = A.activo(); if (!p) return;
    p.fluidez.push(Object.assign({ fecha: Date.now() }, r)); A.guardar();
  };

  /* Textos propios del especialista */
  A.misTextos = () => datos.misTextos;
  A.guardarTexto = function (t) {
    if (t.id) { const i = datos.misTextos.findIndex(x => x.id === t.id); if (i >= 0) datos.misTextos[i] = t; else datos.misTextos.push(t); }
    else { t.id = 'm' + uid(); datos.misTextos.push(t); }
    A.guardar(); return t;
  };
  A.borrarTexto = id => { datos.misTextos = datos.misTextos.filter(t => t.id !== id); A.guardar(); };

  /* Copia de seguridad */
  A.exportar = function (soloPerfil) {
    const contenido = soloPerfil ? { tipo: 'perfil', perfil: A.perfil(soloPerfil) } : Object.assign({ tipo: 'completo' }, datos);
    contenido.app = 'Leo Siurot'; contenido.exportado = new Date().toISOString();
    const blob = new Blob([JSON.stringify(contenido, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    const nombre = soloPerfil ? ('leo-siurot-' + (A.perfil(soloPerfil).nombre || 'perfil').replace(/[^A-Za-z0-9ÁÉÍÓÚáéíóúÑñ]+/g, '_')) : 'leo-siurot-copia';
    a.href = URL.createObjectURL(blob);
    a.download = nombre + '-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  A.importar = function (texto, modo) {
    const d = JSON.parse(texto);
    if (d.tipo === 'perfil' && d.perfil) {
      const existe = datos.perfiles.findIndex(p => p.id === d.perfil.id);
      if (existe >= 0) datos.perfiles[existe] = d.perfil; else datos.perfiles.push(d.perfil);
      A.guardar(); return 'Perfil «' + d.perfil.nombre + '» importado.';
    }
    if (!Array.isArray(d.perfiles)) throw new Error('El archivo no es una copia de Leo Siurot.');
    if (modo === 'reemplazar') {
      datos = Object.assign(base(), d); delete datos.tipo; delete datos.app; delete datos.exportado;
    } else {
      for (const p of d.perfiles) {
        const i = datos.perfiles.findIndex(x => x.id === p.id);
        if (i >= 0) datos.perfiles[i] = p; else datos.perfiles.push(p);
      }
      for (const t of (d.misTextos || [])) if (!datos.misTextos.some(x => x.id === t.id)) datos.misTextos.push(t);
    }
    A.guardar();
    return d.perfiles.length + ' perfil(es) importado(s).';
  };

  DX.A = A;
})(window.DX = window.DX || {});

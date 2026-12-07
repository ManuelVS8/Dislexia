/* ==========================================================
   voz.js — Lectura en voz alta
   1) Voz del sistema en español (la más natural disponible)
   2) Si el dispositivo no tiene voz española: voz en línea de respaldo
   3) Si no hay ninguna: la app sigue funcionando y lo indica
   ========================================================== */
(function (DX) {
  'use strict';
  const V = {
    voz: null, voces: [], modo: 'ninguna', velocidad: 0.9, online: true,
    preferida: '', _audio: null, _cola: 0, _listo: null
  };
  const ss = ('speechSynthesis' in window) ? window.speechSynthesis : null;

  function puntuar(v) {
    let p = 0;
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    if (!lang.startsWith('es')) return -1;
    if (lang === 'es-es') p += 6; else if (lang === 'es-us' || lang === 'es-mx') p += 3; else p += 2;
    const n = v.name.toLowerCase();
    if (/natural|online|neural|enhanced|premium/.test(n)) p += 4;
    if (/google/.test(n)) p += 3;
    if (/elvira|helena|laura|lucía|lucia|mónica|monica|paulina|sabina|marisol|elena|ximena|dalia|abril|irene/.test(n)) p += 1;
    if (v.localService) p += 1;
    return p;
  }

  function cargarVoces() {
    if (!ss) return [];
    V.voces = ss.getVoices() || [];
    return V.voces;
  }

  V.elegir = function () {
    const es = V.voces.filter(v => puntuar(v) >= 0).sort((a, b) => puntuar(b) - puntuar(a));
    V.disponibles = es;
    let voz = null;
    if (V.preferida) voz = es.find(v => v.name === V.preferida) || null;
    const buenas = es.filter(v => !(V.descartadas && V.descartadas.has(v.name)));
    V.voz = voz || buenas[0] || null;
    if (V.voz) V.modo = 'sistema';
    else if (V.online && navigator.onLine !== false) V.modo = 'online';
    else V.modo = 'ninguna';
    return V.modo;
  };

  V.iniciar = function () {
    if (V._listo) return V._listo;
    V._listo = new Promise(res => {
      if (!ss) { V.elegir(); return res(V.modo); }
      let hecho = false;
      const fin = () => { if (hecho) return; hecho = true; cargarVoces(); V.elegir(); res(V.modo); };
      if (cargarVoces().length) return fin();
      ss.onvoiceschanged = () => { cargarVoces(); if (V.voces.length) fin(); else V.elegir(); };
      setTimeout(fin, 1800);
    });
    if (ss) ss.addEventListener && ss.addEventListener('voiceschanged', () => { cargarVoces(); V.elegir(); });
    return V._listo;
  };

  V.configurar = function (o) {
    if (!o) return;
    if (o.velocidad) V.velocidad = o.velocidad;
    if (typeof o.online === 'boolean') V.online = o.online;
    if (typeof o.preferida === 'string') V.preferida = o.preferida;
    V.elegir();
  };

  V.parar = function () {
    V._cola++;
    try { if (ss && (ss.speaking || ss.pending)) ss.cancel(); } catch (e) { /* nada */ }
    if (V._audio) { try { V._audio.pause(); } catch (e) { /* nada */ } V._audio = null; }
    document.dispatchEvent(new CustomEvent('dx-voz', { detail: { hablando: false } }));
  };

  /* Trocea textos largos en frases (Chrome corta enunciados muy largos) */
  function trozos(texto, max) {
    const frases = texto.replace(/\s+/g, ' ').match(/[^.!?¡¿;:]+[.!?;:]*|[¡¿][^.!?]+[.!?]*/g) || [texto];
    const out = [];
    for (let f of frases) {
      f = f.trim(); if (!f) continue;
      while (f.length > max) {
        let corte = f.lastIndexOf(' ', max); if (corte < 20) corte = max;
        out.push(f.slice(0, corte)); f = f.slice(corte).trim();
      }
      if (f) out.push(f);
    }
    return out;
  }

  /* Chrome descarta a veces lo que se manda hablar justo después de cancel():
     solo se cancela si hay algo sonando y se espera un poco; además se guarda
     la referencia del enunciado (si el navegador lo libera, deja de sonar)
     y, si la voz no llega a empezar, se devuelve 'fallo' para probar otra. */
  function hablarSistema(texto, o, id) {
    return new Promise(res => {
      const partes = trozos(texto, 160);
      let i = 0, desplaz = 0;
      const sig = () => {
        if (id !== V._cola) return res(false);
        if (i >= partes.length) return res(true);
        const parte = partes[i];
        const u = new SpeechSynthesisUtterance(parte);
        V._enunciado = u;
        u.lang = (V.voz && V.voz.lang) || 'es-ES';
        if (V.voz) u.voice = V.voz;
        u.rate = o.velocidad || V.velocidad;
        u.pitch = 1;
        let empezo = false;
        u.onstart = () => { empezo = true; V.sistemaOk = true; };
        const base = desplaz;
        if (o.alLimite) u.onboundary = ev => { if (ev.name === 'word' || ev.charIndex != null) o.alLimite(base + ev.charIndex, parte); };
        u.onend = () => { empezo = true; desplaz += parte.length + 1; i++; sig(); };
        u.onerror = ev => {
          if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return res(false);
          if (!empezo && !V.sistemaOk) return res('fallo');
          i++; sig();
        };
        try { ss.resume(); } catch (e) { /* nada */ }
        try { ss.speak(u); } catch (e) { return res('fallo'); }
        // si nunca ha llegado a sonar ninguna voz del sistema, no esperamos eternamente
        if (!V.sistemaOk) setTimeout(() => { if (!empezo && id === V._cola) { try { ss.cancel(); } catch (e) { /* nada */ } res('fallo'); } }, 3000);
      };
      let ocupado = false;
      try { ocupado = ss.speaking || ss.pending; } catch (e) { /* nada */ }
      if (ocupado) { try { ss.cancel(); } catch (e) { /* nada */ } setTimeout(sig, 180); }
      else setTimeout(sig, 0);
    });
  }

  function hablarOnline(texto, o, id) {
    return new Promise(res => {
      const partes = trozos(texto, 180);
      let i = 0;
      const sig = () => {
        if (id !== V._cola) return res(false);
        if (i >= partes.length) return res(true);
        const url = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=es&client=tw-ob&q=' + encodeURIComponent(partes[i]);
        const a = new Audio(url);
        V._audio = a;
        a.playbackRate = Math.max(0.6, Math.min(1.4, o.velocidad || V.velocidad));
        a.onended = () => { i++; sig(); };
        a.onerror = () => { V.fallosOnline = (V.fallosOnline || 0) + 1; res(false); };
        const limite = setTimeout(() => { if (a.paused) { try { a.pause(); } catch (e) { /* nada */ } res(false); } }, 4000);
        a.onplaying = () => clearTimeout(limite);
        const p = a.play();
        if (p && p.catch) p.catch(() => { clearTimeout(limite); res(false); });
      };
      sig();
    });
  }

  /* Habla un texto. Devuelve una promesa que se resuelve al terminar. */
  V.hablar = async function (texto, o) {
    o = o || {};
    if (!texto) return false;
    await V.iniciar();
    V.parar();
    const id = ++V._cola;
    document.dispatchEvent(new CustomEvent('dx-voz', { detail: { hablando: true } }));
    let ok = false;
    if (V.modo === 'sistema' && ss) {
      ok = await hablarSistema(String(texto), o, id);
      // la voz elegida no suena: se prueba con otra voz española y, si no, con la voz en línea
      let intentos = 0;
      while (ok === 'fallo' && id === V._cola && intentos++ < 3) {
        V.descartadas = V.descartadas || new Set();
        if (V.voz) V.descartadas.add(V.voz.name);
        const otra = (V.disponibles || []).find(v => !V.descartadas.has(v.name));
        if (otra) { V.voz = otra; ok = await hablarSistema(String(texto), o, id); }
        else if (V.online && navigator.onLine !== false) { V.modo = 'online'; ok = await hablarOnline(String(texto), o, id); }
        else { V.modo = 'ninguna'; ok = false; }
      }
      if (ok === 'fallo') ok = false;
    }
    else if (V.modo === 'online') ok = await hablarOnline(String(texto), o, id);
    if (id === V._cola) document.dispatchEvent(new CustomEvent('dx-voz', { detail: { hablando: false } }));
    return ok;
  };

  /* Dice sílabas separadas por pausas: "pe... lo... ta" */
  V.silabear = async function (silabas, pausaMs) {
    const id0 = V._cola + 1;
    for (let k = 0; k < silabas.length; k++) {
      const ok = await V.hablar(silabas[k], { velocidad: Math.min(V.velocidad, 0.85) });
      if (!ok && V._cola !== id0 + k) return;
      await new Promise(r => setTimeout(r, pausaMs || 450));
    }
  };

  /* En móviles la voz solo arranca tras un toque: se lanza un enunciado mudo */
  V.desbloquear = function () {
    if (!ss || V._desbloqueada) return;
    V._desbloqueada = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'es-ES'; ss.speak(u); } catch (e) { /* nada */ }
  };

  V.descripcion = function () {
    if (V.modo === 'sistema' && V.voz) return 'Voz del dispositivo: ' + V.voz.name;
    if (V.modo === 'online') return 'Voz en línea de respaldo (necesita internet)';
    return 'Sin voz disponible';
  };

  DX.voz = V;
})(window.DX = window.DX || {});

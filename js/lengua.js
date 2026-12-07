/* ==========================================================
   lengua.js — Motor lingüístico del español
   Silabeo, sílaba tónica, rima, estructura silábica,
   claves fonológicas, pseudopalabras y utilidades.
   ========================================================== */
(function (DX) {
  'use strict';
  const L = {};

  const VOCALES = 'aeiouáéíóúü';
  const FUERTES = 'aeoáéíóú';          // í y ú acentuadas rompen diptongo (hiato)
  const DEBILES = 'iuü';
  const CLUSTERS = ['pl', 'pr', 'bl', 'br', 'fl', 'fr', 'gl', 'gr', 'cl', 'cr', 'dr', 'tr', 'kl', 'kr'];
  const SIN_TILDE = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u' };

  L.quitarTildes = s => s.replace(/[áéíóúü]/g, c => SIN_TILDE[c]);
  L.esVocal = c => VOCALES.includes(c);

  /* Divide la palabra en unidades: dígrafos y grupos consonánticos como una sola unidad */
  function unidades(w) {
    const u = [];
    let i = 0;
    while (i < w.length) {
      const c = w[i], n = w[i + 1], n2 = w[i + 2];
      if (c === 'c' && n === 'h') { u.push({ t: 'ch', v: false }); i += 2; continue; }
      if (c === 'l' && n === 'l') { u.push({ t: 'll', v: false }); i += 2; continue; }
      if (c === 'r' && n === 'r') { u.push({ t: 'rr', v: false }); i += 2; continue; }
      if (c === 'q' && n === 'u') { u.push({ t: 'qu', v: false }); i += 2; continue; }
      if (c === 'g' && n === 'u' && (n2 === 'e' || n2 === 'i' || n2 === 'é' || n2 === 'í')) {
        u.push({ t: 'gu', v: false }); i += 2; continue;
      }
      if (c === 'y') {
        // y es vocal si no va seguida de vocal (rey, muy, hoy, y)
        const sigVocal = n && L.esVocal(n);
        u.push({ t: 'y', v: !sigVocal, debil: true }); i += 1; continue;
      }
      if (L.esVocal(c)) {
        u.push({ t: c, v: true, debil: DEBILES.includes(c) }); i += 1; continue;
      }
      u.push({ t: c, v: false }); i += 1;
    }
    return u;
  }

  const cache = new Map();
  /* Silabeo ortográfico (reglas de la RAE para uso escolar) */
  L.silabas = function (palabra) {
    const w = String(palabra).toLowerCase().trim();
    if (!w) return [];
    if (cache.has(w)) return cache.get(w).slice();
    if (/\s/.test(w)) { const r = w.split(/\s+/).flatMap(p => L.silabas(p)); cache.set(w, r); return r.slice(); }
    const u = unidades(w);
    // Agrupar núcleos vocálicos (diptongos / hiatos)
    const grupos = []; // {tipo:'V'|'C', items:[unidades]}
    for (let k = 0; k < u.length; k++) {
      const x = u[k];
      if (x.v) {
        const last = grupos[grupos.length - 1];
        if (last && last.tipo === 'V') {
          const prev = last.items[last.items.length - 1];
          const prevFuerte = !prev.debil;
          const xFuerte = !x.debil;
          if (prevFuerte && xFuerte) { grupos.push({ tipo: 'V', items: [x] }); } // hiato
          else if (prev.t === x.t) { grupos.push({ tipo: 'V', items: [x] }); }   // dos vocales iguales: leer, chiita
          else { last.items.push(x); }                                        // diptongo/triptongo
        } else grupos.push({ tipo: 'V', items: [x] });
      } else {
        const last = grupos[grupos.length - 1];
        if (last && last.tipo === 'C') last.items.push(x);
        else grupos.push({ tipo: 'C', items: [x] });
      }
    }
    // Construir sílabas: cada núcleo V es una sílaba; repartir consonantes
    const sil = [];
    let pendiente = ''; // consonantes iniciales para la siguiente sílaba
    for (let g = 0; g < grupos.length; g++) {
      const gr = grupos[g];
      if (gr.tipo === 'V') {
        sil.push(pendiente + gr.items.map(z => z.t).join(''));
        pendiente = '';
      } else {
        const cons = gr.items.map(z => z.t);
        if (sil.length === 0) { pendiente = cons.join(''); continue; }          // consonantes iniciales
        const hayVocalDespues = grupos.slice(g + 1).some(z => z.tipo === 'V');
        if (!hayVocalDespues) { sil[sil.length - 1] += cons.join(''); continue; } // consonantes finales
        let corte; // cuántas consonantes se quedan en la sílaba anterior
        const n = cons.length;
        const par = (a, b) => CLUSTERS.includes(a + b);
        if (n === 1) corte = 0;
        else if (n === 2) corte = par(cons[0], cons[1]) ? 0 : 1;
        else if (n === 3) corte = par(cons[1], cons[2]) ? 1 : 2;
        else corte = par(cons[n - 2], cons[n - 1]) ? n - 2 : n - 1;
        sil[sil.length - 1] += cons.slice(0, corte).join('');
        pendiente = cons.slice(corte).join('');
      }
    }
    if (pendiente) { if (sil.length) sil[sil.length - 1] += pendiente; else sil.push(pendiente); }
    cache.set(w, sil);
    return sil.slice();
  };

  L.nSilabas = w => L.silabas(w).length;

  /* Índice de la sílaba tónica */
  L.tonica = function (palabra) {
    const s = L.silabas(palabra);
    if (s.length <= 1) return 0;
    for (let i = 0; i < s.length; i++) if (/[áéíóú]/.test(s[i])) return i;
    const w = palabra.toLowerCase();
    const ult = w[w.length - 1];
    if ('aeiouns'.includes(ult)) return s.length - 2;
    return s.length - 1;
  };

  /* Rima consonante: desde la vocal tónica hasta el final, sin tildes */
  L.rima = function (palabra) {
    const s = L.silabas(palabra);
    const t = L.tonica(palabra);
    const silT = s[t];
    // localizar la vocal tónica en la sílaba
    let pos = -1;
    for (let i = 0; i < silT.length; i++) if (/[áéíóú]/.test(silT[i])) { pos = i; break; }
    if (pos < 0) for (let i = 0; i < silT.length; i++) if ('aeo'.includes(silT[i])) { pos = i; break; }
    if (pos < 0) { // solo débiles (ui, iu): la segunda
      const idx = []; for (let i = 0; i < silT.length; i++) if ('iuy'.includes(silT[i])) idx.push(i);
      // excluir la u muda de qu/gu
      const reales = idx.filter(i => !(silT[i] === 'u' && i > 0 && (silT[i - 1] === 'q' || (silT[i - 1] === 'g' && 'ei'.includes(silT[i + 1] || '')))));
      pos = reales.length ? reales[reales.length - 1] : 0;
    }
    return L.quitarTildes(silT.slice(pos) + s.slice(t + 1).join(''));
  };

  /* Estructura de una sílaba: CV, CVC, CCV, V, VC... */
  L.estructura = function (sil) {
    const u = unidades(sil.toLowerCase());
    let out = '';
    for (const x of u) {
      const k = x.v ? 'V' : 'C';
      if (k === 'V' && out.endsWith('V')) continue; // diptongo cuenta como V
      out += k;
    }
    return out;
  };
  /* Tipo pedagógico de sílaba */
  L.tipoSilaba = function (sil) {
    const e = L.estructura(sil);
    if (e === 'V') return 'vocal';
    if (e === 'CV') return 'directa';
    if (e === 'VC' || e === 'VCC') return 'inversa';
    if (e.startsWith('CC')) return 'trabada';
    return 'mixta'; // CVC, CVCC
  };

  /* Clave fonológica de una sílaba (para comparar sonidos y no grafías) */
  L.sonido = function (sil, inicioPalabra) {
    let s = sil.toLowerCase();
    s = L.quitarTildes(s.replace(/ü/g, '·'));
    s = s.replace(/ch/g, 'C').replace(/ll/g, 'y').replace(/rr/g, 'R')
      .replace(/qu/g, 'k').replace(/c([ei])/g, 'θ$1').replace(/c/g, 'k').replace(/z/g, 'θ')
      .replace(/gu([ei])/g, 'Ğ$1').replace(/g([ei])/g, 'x$1').replace(/Ğ/g, 'g').replace(/j/g, 'x')
      .replace(/·/g, 'u').replace(/h/g, '').replace(/v/g, 'b').replace(/w/g, 'b');
    if (inicioPalabra) s = s.replace(/^r/, 'R');
    return s;
  };
  /* Primer sonido de la palabra o null si es ambiguo en Andalucía occidental
     (seseo/ceceo: s, z, c+e/i; yeísmo: ll/y; h muda; x) */
  L.sonidoInicial = function (palabra) {
    const w = palabra.toLowerCase();
    if (/^(s|z|c[eiéí]|ll|y|h|x)/.test(w)) return null;
    const so = L.sonido(L.silabas(w)[0], true);
    if (!so) return null;
    return so[0];
  };
  /* ¿La palabra contiene sonidos ambiguos en zonas de seseo/ceceo? */
  L.tieneSeseo = w => /(s|z|c[eiéí])/.test(w.toLowerCase());

  /* Utilidades aleatorias con semilla opcional */
  let semilla = null;
  L.semilla = n => { semilla = (n == null) ? null : (n >>> 0) || 1; };
  L.azar = function () {
    if (semilla == null) return Math.random();
    semilla ^= semilla << 13; semilla >>>= 0; semilla ^= semilla >> 17; semilla ^= semilla << 5; semilla >>>= 0;
    return semilla / 4294967296;
  };
  L.ent = (a, b) => a + Math.floor(L.azar() * (b - a + 1));
  L.uno = arr => arr[Math.floor(L.azar() * arr.length)];
  L.mezclar = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(L.azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  L.varios = (arr, n) => L.mezclar(arr).slice(0, n);
  L.unicos = arr => [...new Set(arr)];

  /* Palabras malsonantes: nunca se generan como pseudopalabras ni distractores */
  const PROHIBIDAS = ['puta', 'puto', 'polla', 'coño', 'cono', 'culo', 'caca', 'pedo', 'teta', 'mierda', 'joder', 'jode',
    'cabron', 'pene', 'maric', 'folla', 'follar', 'chocho', 'cipote', 'zorra', 'gilip', 'mamon', 'verga', 'pinga',
    'picha', 'cojon', 'caga', 'mear', 'meon', 'pis', 'nazi', 'porro', 'droga', 'puti', 'vaga', 'tonto', 'tonta',
    'idiota', 'feo', 'fea', 'gorda', 'gordo', 'muerte', 'sexo', 'xxx', 'pito', 'chupa', 'pajer', 'paja',
    'cerda', 'perra', 'burra', 'bobo', 'boba', 'nabo', 'kaka', 'kulo'];
  L.malsonante = function (w) {
    const s = L.quitarTildes(String(w).toLowerCase());
    return PROHIBIDAS.some(p => s.includes(p));
  };

  /* Ortotáctica: ¿es una secuencia escribible en español? */
  L.escribible = function (w) {
    const s = w.toLowerCase();
    if (/(.)\1\1/.test(s)) return false;
    if (/^rr|rr$/.test(s)) return false;
    if (/q(?!u[eiéí])/.test(s)) return false;
    if (/z[eiéí]/.test(s)) return false;       // ze/zi casi no existen
    if (/c[eiéí]/.test(s) && false) return false;
    if (/[^aeiouáéíóúü][^aeiouáéíóúühlr]$/.test(s)) return false; // dos consonantes finales raras
    if (/[bcdfgjkpqtvwx]$/.test(s)) return false; // finales poco españolas
    if (/[áéíóú].*[áéíóú]/.test(s)) return false;
    if (/[mnñ][bp]/.test(s) && /n[bp]/.test(s)) return false; // nb/np no se escriben
    if (/(gü|güe)/.test(s) && !/gü[ei]/.test(s)) return false;
    return true;
  };

  /* ¿Existe ya (o suena igual que) una palabra conocida? */
  L.existe = function (w) {
    const set = L._lexicoSet || new Set();
    const q = L.quitarTildes(w.toLowerCase());
    if (set.has(q)) return true;
    if (!L._sonidoSet) {
      L._sonidoSet = new Set();
      for (const x of set) L._sonidoSet.add(L.sonidoPalabra(x));
    }
    return L._sonidoSet.has(L.sonidoPalabra(q)); // evita pseudohomófonos (suabe = suave)
  };
  L.sonidoPalabra = w => L.silabas(w).map((s, i) => L.sonido(s, i === 0)).join('').replace(/θ/g, 's');

  /* Secuencias consonánticas pronunciables en español */
  L.pronunciable = function (w) {
    const s = w.toLowerCase().replace(/ch/g, 'Ç').replace(/ll/g, 'Ł').replace(/rr/g, 'Ř').replace(/qu/g, 'Q').replace(/gu(?=[ei])/g, 'G');
    const runs = s.match(/[^aeiouáéíóúü]+/g) || [];
    for (let k = 0; k < runs.length; k++) {
      const r = runs[k];
      const alPrincipio = s.startsWith(r), alFinal = s.endsWith(r);
      if (alPrincipio) { if (r.length === 1 || (r.length === 2 && CLUSTERS.includes(r))) continue; return false; }
      if (alFinal) { if (r.length === 1 && 'nslrdz'.includes(r)) continue; return false; }
      if (r.length === 1) continue;
      if (r.length === 2) {
        if (CLUSTERS.includes(r)) continue;
        if ('nslr'.includes(r[0]) && !/^n[bp]/.test(r)) continue;
        if (r[0] === 'm' && 'pb'.includes(r[1])) continue;
        return false;
      }
      if (r.length === 3) {
        if ('nslrm'.includes(r[0]) && CLUSTERS.includes(r.slice(1)) && !/^n[bp]/.test(r) && !(r[0] === 'm' && !'pb'.includes(r[1]))) continue;
        return false;
      }
      return false;
    }
    return true;
  };

  /* Pseudopalabras con estructura controlada por nivel (1-4) */
  const ATAQUES_SIMPLES = ['b', 'd', 'f', 'l', 'm', 'n', 'p', 's', 't', 'r', 'ch', 'j', 'ñ', 'v', 'c', 'g'];
  const ATAQUES_FACILES = ['b', 'd', 'f', 'l', 'm', 'n', 'p', 's', 't', 'r', 'v'];
  const TRABADOS = ['pl', 'pr', 'bl', 'br', 'fl', 'fr', 'gl', 'gr', 'cl', 'cr', 'dr', 'tr'];
  const VOC = ['a', 'e', 'i', 'o', 'u'];
  function silabaAzar(tipo, primera, facil) {
    let at = '';
    let v = L.uno(VOC);
    const ataques = facil ? ATAQUES_FACILES : ATAQUES_SIMPLES;
    if (tipo === 'directa' || tipo === 'mixta') {
      at = L.uno(ataques);
      if ((at === 'c' || at === 'g') && 'ei'.includes(v)) v = L.uno(['a', 'o', 'u']); // ca co cu ga go gu
      if (primera && at === 'ñ') at = 'n';
      if (!primera && at === 'r' && L.azar() < 0.4) at = 'rr';
    } else if (tipo === 'trabada') {
      at = L.uno(TRABADOS);
    }
    let coda = '';
    if (tipo === 'mixta' || tipo === 'inversa') coda = L.uno(['n', 's', 'l', 'r']);
    return at + v + coda;
  }
  L.crearPseudo = function (lexico, opciones) {
    const o = Object.assign({ silabas: 2, nivel: 2, intentos: 300 }, opciones || {});
    if (!L._lexicoSet) L._lexicoSet = new Set((lexico || []).map(L.quitarTildes));
    for (let k = 0; k < o.intentos; k++) {
      const partes = [];
      let trabadaPuesta = false;
      for (let i = 0; i < o.silabas; i++) {
        let tipo = 'directa';
        const r = L.azar();
        if (o.nivel === 2 && r < 0.25) tipo = (i === 0 && L.azar() < 0.4) ? 'inversa' : 'mixta';
        if (o.nivel === 3) {
          if (!trabadaPuesta && (r < 0.45 || i === o.silabas - 1)) { tipo = 'trabada'; trabadaPuesta = true; }
          else if (r < 0.6) tipo = 'mixta';
        }
        if (o.nivel >= 4) tipo = L.uno(['directa', 'directa', 'mixta', 'trabada', i === 0 ? 'inversa' : 'directa']);
        partes.push(silabaAzar(tipo, i === 0, o.nivel <= 1));
      }
      const w = partes.join('');
      if (L.nSilabas(w) !== o.silabas) continue;
      if (!L.pronunciable(w) || !L.escribible(w) || L.malsonante(w)) continue;
      if (/rr/.test(w) && /[nls]rr/.test(w)) continue;
      if (/([bcdfgjkmnpstvzñ])\1/.test(w)) continue;
      if (L.existe(w)) continue;
      return w;
    }
    return null;
  };
  /* Pseudopalabra a partir de una palabra real cambiando una consonante o vocal */
  L.pseudoDesde = function (palabra, intentos) {
    const cons = 'bdfglmnprtv'.split('');
    const voc = 'aeiou'.split('');
    const w = L.quitarTildes(palabra.toLowerCase());
    for (let k = 0; k < (intentos || 80); k++) {
      const chars = w.split('');
      const i = L.ent(0, chars.length - 1);
      const c = chars[i];
      const prev = chars[i - 1] || '', next = chars[i + 1] || '';
      if (voc.includes(c)) {
        if (prev === 'q' || (prev === 'g' && c === 'u') || (c === 'u' && prev === 'g')) continue;
        if (voc.includes(prev) || voc.includes(next)) continue; // no tocar diptongos
        chars[i] = L.uno(voc.filter(v => v !== c));
      } else if (cons.includes(c)) {
        if ((c === 'l' && (prev === 'l' || next === 'l')) || (c === 'r' && (prev === 'r' || next === 'r'))) continue;
        chars[i] = L.uno(cons.filter(v => v !== c));
      } else continue;
      const r = chars.join('');
      if (r === w || !L.escribible(r) || !L.pronunciable(r) || L.malsonante(r)) continue;
      if (/c[eiéí]|z[eiéí]|g[eiéí]/.test(r) && !/c[eiéí]|z[eiéí]|g[eiéí]/.test(w)) continue;
      if (L.nSilabas(r) !== L.nSilabas(w)) continue;
      if (L.existe(r)) continue;
      return r;
    }
    return null;
  };
  L._inv = null;
  L._invPos = function (lexico) {
    if (L._inv) return L._inv;
    const inv = { ini: [], med: [], fin: [], mono: [] };
    for (const w of lexico) {
      const s = L.silabas(w);
      if (s.length === 1) { inv.mono.push(L.quitarTildes(s[0])); continue; }
      s.forEach((x, i) => {
        const k = i === 0 ? 'ini' : (i === s.length - 1 ? 'fin' : 'med');
        inv[k].push(L.quitarTildes(x));
      });
    }
    for (const k in inv) inv[k] = L.unicos(inv[k]).filter(x => !/[üw]/.test(x));
    L._inv = inv;
    return inv;
  };

  /* Letras en espejo y parecidas */
  L.ESPEJO = { b: 'd', d: 'b', p: 'q', q: 'p' };
  L.PARECIDAS = [['b', 'd'], ['p', 'q'], ['b', 'p'], ['d', 'q'], ['m', 'n'], ['n', 'u'], ['a', 'o'], ['e', 'a'], ['i', 'l'], ['f', 't'], ['h', 'n'], ['c', 'e'], ['r', 'n'], ['v', 'u'], ['g', 'q'], ['ll', 'l'], ['rr', 'r'], ['ch', 'c']];
  /* Errores típicos de lectura y escritura (para distractores) */
  L.erroresTipicos = function (palabra, max) {
    const w = palabra.toLowerCase();
    const out = new Set();
    const s = L.silabas(w);
    // 1) inversión dentro de sílaba trabada o inversa (pla→pal, al→la)
    s.forEach((x, i) => {
      const est = L.estructura(x);
      let alt = null;
      if (/^CCV/.test(est) && x.length >= 3) alt = x[0] + x[2] + x[1] + x.slice(3);   // pla → pal
      else if (est === 'VC') alt = x[1] + x[0];                                         // al → la
      else if (est === 'CVC' && x.length === 3) alt = x[0] + x[2] + x[1];               // sal → sla
      if (alt) { const c = s.slice(); c[i] = alt; out.add(c.join('')); }
    });
    // 2) letras en espejo
    for (let i = 0; i < w.length; i++) {
      if (L.ESPEJO[w[i]]) out.add(w.slice(0, i) + L.ESPEJO[w[i]] + w.slice(i + 1));
    }
    // 3) inversión de sílabas (sopa → paso)
    if (s.length === 2) out.add(s[1] + s[0]);
    if (s.length >= 3) { const c = s.slice(); [c[0], c[1]] = [c[1], c[0]]; out.add(c.join('')); }
    // 4) omisión de letra en trabada (plato → pato) o final (sol → so)
    s.forEach((x, i) => {
      if (/^CC/.test(L.estructura(x))) { const c = s.slice(); c[i] = x[0] + x.slice(2); out.add(c.join('')); }
    });
    // 5) letras parecidas
    for (let i = 0; i < w.length; i++) {
      for (const [a, b] of L.PARECIDAS) {
        if (a.length === 1 && w[i] === a) out.add(w.slice(0, i) + b + w.slice(i + 1));
      }
    }
    // 6) adición / omisión de vocal
    const iv = w.search(/[aeiou]/);
    if (iv > 0 && w.length > 3) out.add(w.slice(0, iv) + w.slice(iv + 1));
    out.delete(w);
    const res = [...out].filter(x => x.length > 1 && !/^rr/.test(x) && !L.malsonante(x));
    return L.mezclar(res).slice(0, max || 6);
  };

  /* Separar una frase en palabras y signos */
  L.tokens = txt => (txt.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+|[0-9]+|[^\sA-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/g) || []);
  L.contarPalabras = txt => (txt.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+/g) || []).length;
  L.capital = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  DX.L = L;
})(window.DX = window.DX || {});

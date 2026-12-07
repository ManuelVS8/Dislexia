# Leo Siurot · Lectura y dislexia

Aplicación web instalable (PWA) del **CEIP Manuel Siurot** (La Palma del Condado, Huelva) para trabajar la lectura y la escritura con alumnado con dislexia y dificultades lectoras, de 1.º a 6.º de Primaria.

Idea, diseño pedagógico y coordinación: **Manuel J. Ventura Sánchez**. Desarrollada con la ayuda de la inteligencia artificial **Claude** (Anthropic).

## Qué incluye

**8 bloques y más de 60 tipos de actividad** que generan ejercicios nuevos cada vez a partir de un banco de unas 1 000 palabras (casi 300 con dibujo), más de 140 frases y 24 textos originales. Cada actividad tiene 4 niveles de dificultad.

| Bloque | Qué trabaja |
|---|---|
| 👂 Sonidos y sílabas | Conciencia fonológica: contar sílabas, sílaba inicial y final, rimas, omisión, síntesis, inversión, palabra escondida, primer sonido, sustitución… |
| 🔎 Ojo de lince | Discriminación visual: b d p q, letras parecidas, cancelación, «¿cuál está bien escrita?», la diferente, parejas espejo |
| 🧩 Taller de sílabas | Sílabas directas, inversas (al/la) y trabadas (pla/pal), completar, ordenar, lotería, sílaba intrusa |
| 📖 Leer palabras | Palabra-dibujo, decisión léxica (palabras reales e inventadas), destello, pseudopalabras, lectura sílaba a sílaba, categorías |
| ⏱️ Leer con soltura | Lectura repetida cronometrada (palabras correctas por minuto), un minuto de palabras, lectura en eco, «sigue la luz», frases que crecen, palabras rápidas |
| 💭 Entender lo que leo | Frase y escena, verdad o disparate, completar y ordenar frases, seguir instrucciones, adivinanzas, textos con preguntas |
| ✏️ Escribir bien | Dictado con fichas y con teclado, separar palabras, letra que falta, b/v, g/j, gu/gü, c/qu/k, c/z/s, r/rr, ll/y, h, m/n, caza el error |
| 🧠 Memoria y orden | Series de letras y dibujos, memoria auditiva, abecedario, orden alfabético, parejas sílaba-dibujo |

**Zona del especialista** (con PIN opcional): perfiles con alias, plan por alumno (actividades favoritas que forman «Mi sesión», letras en las que insistir, notas), ajustes de lectura por alumno (tipo y tamaño de letra, espaciado, fondo, sílabas en color, b/d/p/q en color), evolución con gráficas, informe imprimible, **lector accesible y adaptador de exámenes**, **10 tipos de fichas imprimibles**, **indicios orientativos** (cuestionario de señales de alerta y prueba rápida de lectura), registro de **análisis de errores**, textos propios y **guía para el profesorado** con el protocolo andaluz.

Las palabras que falla cada alumno se repasan automáticamente hasta que las acierta tres veces seguidas.

## Fundamentos

- Conciencia fonológica y correspondencia letra-sonido explícitas y sistemáticas; lectura repetida con modelo e información del progreso (metaanálisis con alumnado hispanohablante: Ripoll y Zevallos, 2024).
- Presentación del texto: letra grande y más espacio entre letras (Rello y Baeza-Yates, 2017).
- Referencia orientativa de velocidad lectora por curso: Ripoll, Tapia y Aguado (2020).
- Actividades orales que evitan los contrastes s/z/c y ll/y, ambiguos en zonas de seseo, ceceo y yeísmo.
- Protocolo de detección del alumnado NEAE en Andalucía (Instrucciones de 8 de marzo de 2017).

La app **no diagnostica** ni sustituye la evaluación psicopedagógica ni la intervención de los especialistas.

## Privacidad

Sin cuentas ni servidores: todos los datos se guardan solo en el navegador del dispositivo y se pueden exportar, importar o borrar. La voz del dispositivo funciona sin conexión; si el dispositivo no tiene voz en español, se puede usar una voz en línea de respaldo (necesita internet y solo envía el texto que se lee).

## Instalación

Publicar la carpeta con GitHub Pages y abrir la página en Chrome: el botón 📲 abre el diálogo de instalación. Para comprobar que todo está bien subido: añadir `?diag` al final de la dirección.

## Estructura

```
index.html          Página principal
manifest.json, sw.js  App instalable y funcionamiento sin conexión
css/estilos.css
img/logo.png        Logo del colegio
iconos/             Iconos de la app (192, 512 y maskable)
js/lengua.js        Silabeo, sílaba tónica, rimas, pseudopalabras
js/datos-*.js       Banco de palabras, frases y textos
js/voz.js           Voz del sistema y respaldo en línea
js/almacen.js       Datos locales, copias de seguridad
js/ui.js, motor.js  Interfaz y motor de actividades
js/act-*.js         Las actividades de cada bloque
js/herramientas.js  Zona del especialista
js/app.js           Arranque y pantallas principales
```

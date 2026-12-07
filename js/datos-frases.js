/* ==========================================================
   datos-frases.js — Frases para completar/ordenar y textos
   de lectura originales con preguntas de comprensión.
   Formato de frase: texto con *palabra objetivo*|distractor|distractor|nivel
   ========================================================== */
(function (DX) {
  'use strict';
  const D = DX.D = DX.D || {};

  D.FRASES_TXT = `
Mi gato bebe *leche*.|noche|coche|1
El sol sale de *día*.|tía|dedo|1
Me lavo con *jabón*.|jamón|botón|1
El pez vive en el *agua*.|aula|uva|1
La luna sale de *noche*.|leche|coche|1
Me pongo el *zapato*.|pato|plato|1
Mamá corta el *pan*.|pez|sol|1
El perro mueve la *cola*.|cama|bola|1
Pinto con el *lápiz*.|lazo|pez|1
La rana *salta*.|sala|lata|1
El pato *nada*.|nata|dado|1
Me como una *pera*.|piedra|perla|1
La abeja hace *miel*.|mil|mal|1
Tengo dos *manos*.|monos|mesas|1
El ratón come *queso*.|beso|peso|1
La gallina pone un *huevo*.|hueso|nuevo|1
Me siento en la *silla*.|sílaba|semilla|1
El bebé toma el *biberón*.|botón|balón|1
Duermo en la *cama*.|cara|capa|1
Bebo *agua* fría.|aguja|ola|1
La fresa es *roja*.|hoja|ropa|1
El mono come un *plátano*.|plato|pájaro|1
Mi mamá me da un *beso*.|peso|queso|1
La vaca da *leche*.|coche|noche|1
Veo la tele en el *sofá*.|sopa|sapo|1
El cartero trae una *carta* a casa.|carpa|tarta|2
En invierno hace mucho *frío*.|fresa|río|2
Los peces nadan en el *río*.|frío|tío|2
El pájaro hace su *nido* en el árbol.|nudo|niño|2
Por la mañana desayuno *leche* con galletas.|noche|lechuga|2
La maestra escribe en la *pizarra*.|pinza|guitarra|2
El bombero apaga el *fuego*.|juego|huevo|2
Mi abuela riega las *flores* del jardín.|flechas|sillas|2
El jugador mete un *gol*.|sol|col|2
Con la escoba barro el *suelo*.|cielo|abuelo|2
El avión vuela por el *cielo*.|suelo|cine|2
En verano vamos a la *playa*.|pluma|planta|2
Los niños juegan en el *patio*.|pato|plato|2
Me lavo los *dientes* después de comer.|duendes|puentes|2
La araña teje su *tela*.|vela|teja|2
El panadero hace el *pan*.|pez|pie|2
Guardo los libros en la *mochila*.|molino|mosquito|2
El cocinero prepara la *comida*.|cometa|corona|2
Corto el papel con las *tijeras*.|tortugas|teteras|2
El caracol lleva su casa en la *espalda*.|espada|escoba|2
Mi hermano monta en *bicicleta*.|biblioteca|bocadillo|2
Las vacas comen *hierba* en el campo.|hierro|hiena|2
El agricultor siembra *semillas*.|sillas|semanas|2
Encendemos las *velas* de la tarta.|vacas|telas|2
El payaso nos hace *reír*.|rey|río|2
Me pongo el *abrigo* porque hace frío.|amigo|ombligo|2
Riego las plantas con la *regadera*.|bañera|madera|2
La tortuga camina muy *despacio*.|despacho|espacio|2
El niño se lava las manos con *jabón*.|jamón|cajón|2
Cuando llueve mucho, se forman *charcos* en la calle.|chorizos|barcos|3
El astronauta viaja al espacio dentro de un *cohete*.|cofre|corchete|3
Antes de cruzar la calle, miro el *semáforo*.|sombrero|serpiente|3
La biblioteca del colegio tiene muchos *libros* de aventuras.|libres|labios|3
Mi abuelo planta tomates y pimientos en su *huerto*.|puerta|huevo|3
Los pingüinos viven en lugares muy *fríos*.|ríos|fritos|3
El científico mira las bacterias con el *microscopio*.|micrófono|telescopio|3
Para hacer un pastel necesito harina, huevos y *azúcar*.|azul|azulejo|3
En otoño se caen las *hojas* de los árboles.|ojos|ollas|3
El faro ilumina el mar para guiar a los *barcos*.|brazos|bancos|3
Las abejas vuelan de flor en flor buscando *néctar*.|nieve|nata|3
Mi hermana toca la *guitarra* en la banda del pueblo.|guirnalda|pizarra|3
El tren llegó tarde porque había nieve en las *vías*.|tías|velas|3
Después de jugar al fútbol, me puse ropa *limpia*.|limón|lluvia|3
El volcán expulsó lava y humo durante toda la *noche*.|nuca|leche|3
La jirafa alcanza las hojas más altas con su largo *cuello*.|cuento|cubo|3
Los murciélagos duermen boca abajo durante el *día*.|dado|tía|3
Para no perderse en el bosque, la exploradora usó una *brújula*.|brocha|burbuja|3
En la granja, el gallo canta cuando sale el *sol*.|sal|sofá|3
La bibliotecaria nos recomendó un libro de *misterio*.|ministerio|monasterio|4
Las tortugas marinas ponen sus huevos en la *arena* de la playa.|antena|avena|4
El veterinario curó la pata herida de nuestro *perro*.|pelo|puerro|4
Durante la tormenta, los truenos sonaban como *tambores*.|tomates|temblores|4
Con el telescopio pudimos observar los cráteres de la *luna*.|lana|lupa|4
El equipo celebró la victoria levantando el *trofeo*.|trineo|trapo|4
Los girasoles giran siguiendo la luz del *sol*.|sal|suelo|4
Para proteger la piel en verano usamos crema *solar*.|salar|sonar|4
Los dinosaurios se extinguieron hace millones de *años*.|uñas|ojos|4
El viento empujaba las velas del *barco* hacia el puerto.|brazo|banco|4
La niña sopla el *globo*.|gallo|lobo|1
El sapo *salta*.|sopa|lata|1
Mi papá *bebe* agua.|beso|bota|1
El gato toma *leche*.|noche|nube|1
El sol da *luz*.|luna|lazo|1
Me lavo las *manos*.|monos|mesas|1
La sopa está *caliente*.|valiente|calcetín|1
El tomate es *rojo*.|ojo|reloj|1
Pepa vive en una *casa*.|caza|capa|1
El pez *nada* en el mar.|nata|nido|1
La foca come *peces*.|pecas|pesas|1
El oso *duerme* en la cueva.|duende|dulce|1
Tito toca el *tambor*.|tomate|temblor|1
La bota es de *goma*.|gota|gorra|1
El bebé *llora*.|llave|llueve|1
La mesa tiene cuatro *patas*.|patos|platos|1
Me pongo el *gorro*.|perro|gallo|1
Mamá hace una *tarta*.|tortuga|tarde|1
El coche tiene *ruedas*.|rosas|redes|1
El tren va por la *vía* muy rápido.|tía|vela|2
La maestra lee un *cuento* a la clase.|cuello|puente|2
En el zoo vimos una *jirafa* muy alta.|jarra|garrafa|2
Los pájaros cantan en el *árbol*.|armario|álbum|2
Mi abuelo lleva *gafas* para leer.|gatas|garras|2
La gallina cuida a sus *pollitos*.|palitos|pasillos|2
Me pongo el pijama para *dormir*.|dorado|domingo|2
El agua del mar es *salada*.|salida|soldado|2
El cartero reparte las *cartas*.|carpas|cortinas|2
El perro mueve la cola cuando está *contento*.|cuento|cemento|2
Llevo el bocadillo en la *mochila*.|muñeca|molino|2
El niño sube por la *escalera*.|escoba|escuela|2
El caballo come *hierba* fresca.|hierro|huevo|2
La bombilla da *luz* a la habitación.|lazo|lluvia|2
Riego las *plantas* del balcón.|platos|plumas|2
En invierno los días son más *cortos*.|cortes|cartas|2
El reloj marca la *hora*.|hoja|olla|2
Mi hermana se peina el *pelo*.|palo|perro|2
Usamos el paraguas cuando *llueve*.|llave|llena|2
Las ballenas son mamíferos aunque vivan en el *mar*.|mal|mes|3
El jardinero poda los árboles con unas *tijeras*.|tejas|teteras|3
Para cruzar el río pasamos por un *puente* de madera.|puerto|diente|3
La abuela guarda los botones en una *caja* de lata.|ceja|cara|3
Después de la tormenta apareció un precioso *arcoíris*.|archivo|armario|3
El pastor cuida de sus ovejas con la ayuda de su *perro*.|pelo|pera|3
Los bomberos llegaron rápido con su *camión* rojo.|camino|canción|3
En el museo vimos el esqueleto de un *dinosaurio*.|diccionario|dormitorio|3
La luna gira alrededor de la *Tierra* sin parar.|tienda|torre|3
El pirata escondió el tesoro en una *isla* desierta.|silla|ola|3
Los girasoles miran siempre hacia el *sol*.|sal|suelo|3
El panadero se levanta temprano para hornear el *pan*.|pez|pino|3
Cuando tengo fiebre, mamá me pone el *termómetro*.|teléfono|trompeta|3
El tiburón tiene muchos dientes muy *afilados*.|afinados|alados|3
En la biblioteca hay que hablar en voz *baja*.|bata|caja|3
Para hacer zumo de naranja uso un *exprimidor*.|explorador|extintor|3
El cocodrilo descansa en la orilla del *río*.|tío|frío|3
Las hormigas guardan comida para el *invierno*.|invitado|interior|3
Los pingüinos no pueden volar, pero son excelentes *nadadores*.|nubes|nidos|4
La orquesta afinó sus instrumentos antes del *concierto*.|cocinero|consejo|4
El explorador usó un mapa para encontrar el *camino*.|camión|camello|4
Gracias a las placas solares, la escuela produce su propia *electricidad*.|elasticidad|elegancia|4
`;

  D.frases = D.FRASES_TXT.trim().split('\n').map(l => {
    const [f, d1, d2, n] = l.split('|');
    const m = f.match(/\*([^*]+)\*/);
    return { completa: f.replace(/\*/g, ''), hueco: f.replace(/\*[^*]+\*/, '_____'), ok: m[1], dis: [d1, d2].filter(x => x && x !== m[1]), nivel: +n };
  });

  /* Textos originales para lectura, fluidez y comprensión */
  D.textos = [
    { id: 't1', nivel: 1, titulo: 'Mi gato Lolo', texto: 'Tengo un gato. Se llama Lolo. Lolo es gris y pequeño. Le gusta dormir en mi cama. Por la mañana bebe leche. Por la tarde juega con una pelota. ¡Me gusta mucho mi gato!',
      q: [['¿Cómo se llama el gato?', 'Lolo', 'Lola', 'Lalo'], ['¿Dónde le gusta dormir?', 'En la cama', 'En la mesa', 'En el sofá'], ['¿Con qué juega por la tarde?', 'Con una pelota', 'Con un globo', 'Con un ratón']] },
    { id: 't2', nivel: 1, titulo: 'La playa', texto: 'Hoy vamos a la playa. Papá lleva la sombrilla. Mamá lleva la toalla. Yo llevo mi cubo y mi pala. Hago un castillo de arena. Una ola moja mi castillo. ¡Lo hago otra vez!',
      q: [['¿Qué lleva papá?', 'La sombrilla', 'La toalla', 'La pala'], ['¿Qué hace el niño con la arena?', 'Un castillo', 'Un dibujo', 'Una tarta'], ['¿Qué moja el castillo?', 'Una ola', 'La lluvia', 'Un perro']] },
    { id: 't3', nivel: 1, titulo: 'La tarta de Ana', texto: 'Hoy es el cumpleaños de Ana. Tiene siete años. Su abuela hace una tarta de fresa. Ana sopla las velas. Todos cantan y aplauden. Ana está muy contenta.',
      q: [['¿Cuántos años cumple Ana?', 'Siete', 'Seis', 'Ocho'], ['¿De qué es la tarta?', 'De fresa', 'De chocolate', 'De limón'], ['¿Quién hace la tarta?', 'La abuela', 'La mamá', 'Ana']] },
    { id: 't4', nivel: 1, titulo: 'El pato Paco', texto: 'Paco es un pato. Vive en un lago. Paco nada todo el día. Le gusta comer pan. Un día ve un pez rojo. Paco y el pez se hacen amigos.',
      q: [['¿Dónde vive Paco?', 'En un lago', 'En el mar', 'En una casa'], ['¿Qué le gusta comer?', 'Pan', 'Queso', 'Fruta'], ['¿De qué color es el pez?', 'Rojo', 'Azul', 'Verde']] },
    { id: 't5', nivel: 1, titulo: 'Día de lluvia', texto: 'Hoy llueve mucho. No podemos salir al patio. En clase jugamos con plastilina. Yo hago una seta y un caracol. Mi amiga Lucía hace una luna. Cuando sale el sol, vemos un arcoíris.',
      q: [['¿Por qué no salen al patio?', 'Porque llueve', 'Porque hace sol', 'Porque es de noche'], ['¿Qué hace Lucía con la plastilina?', 'Una luna', 'Una seta', 'Un caracol'], ['¿Qué ven al final?', 'Un arcoíris', 'Una nube', 'Un avión']] },
    { id: 't6', nivel: 1, titulo: 'Mi bici', texto: 'Tengo una bici nueva. Es azul y tiene un timbre. Los domingos voy al parque con mi padre. Llevo casco para no hacerme daño. Me gusta ir rápido, ¡pero con cuidado!',
      q: [['¿De qué color es la bici?', 'Azul', 'Roja', 'Verde'], ['¿Cuándo va al parque?', 'Los domingos', 'Los lunes', 'Todos los días'], ['¿Para qué lleva casco?', 'Para no hacerse daño', 'Para ir más rápido', 'Para no mojarse']] },
    { id: 't7', nivel: 2, titulo: 'El huerto del cole', texto: 'En nuestro colegio tenemos un huerto. Cada clase cuida un trozo de tierra. Nosotros plantamos lechugas, tomates y fresas. Todos los martes regamos las plantas con una regadera. Un día descubrimos un caracol comiéndose una lechuga. Lo llevamos con cuidado al jardín. En primavera recogimos las primeras fresas. ¡Estaban riquísimas!',
      q: [['¿Qué día riegan las plantas?', 'Los martes', 'Los viernes', 'Los domingos'], ['¿Qué animal se comía una lechuga?', 'Un caracol', 'Un conejo', 'Un pájaro'], ['¿Qué recogieron en primavera?', 'Fresas', 'Tomates', 'Lechugas']] },
    { id: 't8', nivel: 2, titulo: 'El lince de Doñana', texto: 'El lince ibérico es un gato salvaje. Tiene las orejas terminadas en pinceles negros y una barba de pelo. Vive en lugares como Doñana, muy cerca de nuestro pueblo. Caza conejos al amanecer y al anochecer. Hace años quedaban muy pocos linces, pero muchas personas trabajan para protegerlos. Hoy hay más linces que antes.',
      q: [['¿Qué caza el lince?', 'Conejos', 'Peces', 'Frutas'], ['¿Cómo son sus orejas?', 'Terminan en pinceles negros', 'Son largas y blancas', 'Son redondas y pequeñas'], ['¿Hay ahora más o menos linces que antes?', 'Más', 'Menos', 'Los mismos']] },
    { id: 't9', nivel: 2, titulo: 'La excursión', texto: 'El viernes fuimos de excursión al campo. Llevábamos mochilas con bocadillos y agua. El monitor nos enseñó a reconocer las huellas de los animales. Encontramos huellas de jabalí junto a un charco. A mediodía comimos debajo de un pino enorme. Por la tarde, cansados pero felices, volvimos al colegio en autobús.',
      q: [['¿Qué día fue la excursión?', 'El viernes', 'El lunes', 'El sábado'], ['¿De qué animal eran las huellas?', 'De jabalí', 'De caballo', 'De perro'], ['¿Cómo volvieron al colegio?', 'En autobús', 'Andando', 'En tren']] },
    { id: 't10', nivel: 2, titulo: 'Una carta para el abuelo', texto: 'Querido abuelo: te escribo desde el colegio. Ya sé leer libros más largos y me encantan los de piratas. Mi maestra dice que leo cada día mejor. Este fin de semana quiero ir a tu casa para que me enseñes a plantar girasoles. Te echo de menos. Un abrazo muy fuerte, Marta.',
      q: [['¿Quién escribe la carta?', 'Marta', 'El abuelo', 'La maestra'], ['¿Qué libros le encantan?', 'Los de piratas', 'Los de animales', 'Los de cocina'], ['¿Qué quiere aprender?', 'A plantar girasoles', 'A nadar', 'A pintar']] },
    { id: 't11', nivel: 2, titulo: 'El robot Tito', texto: 'Pablo construyó un robot con cajas de cartón. Lo llamó Tito. Le puso dos tapones como ojos y una antena hecha con un lápiz. Tito no se movía, pero Pablo le hablaba todos los días. Una mañana, su hermana pequeña dejó una nota al lado del robot: «Hola, Pablo, soy Tito. Gracias por ser mi amigo». Pablo sonrió: sabía quién la había escrito.',
      q: [['¿Con qué construyó Pablo el robot?', 'Con cajas de cartón', 'Con piezas de metal', 'Con plastilina'], ['¿Con qué hizo la antena?', 'Con un lápiz', 'Con un tapón', 'Con una cuchara'], ['¿Quién escribió la nota?', 'La hermana de Pablo', 'El robot', 'La maestra']] },
    { id: 't12', nivel: 2, titulo: 'El sol y el viento', texto: 'El viento y el sol discutían sobre quién era más fuerte. Vieron a un hombre con abrigo y decidieron que ganaría quien se lo quitara. El viento sopló con mucha fuerza, pero el hombre se agarró el abrigo. Después, el sol brilló con calma y calentó el camino. El hombre tuvo tanto calor que se quitó el abrigo. La amabilidad consiguió más que la fuerza.',
      q: [['¿Qué querían quitarle al hombre?', 'El abrigo', 'El sombrero', 'La mochila'], ['¿Quién ganó?', 'El sol', 'El viento', 'Nadie'], ['¿Qué enseña la historia?', 'Que la amabilidad consigue más que la fuerza', 'Que el viento es el más fuerte', 'Que en invierno hace frío']] },
    { id: 't13', nivel: 3, titulo: 'Las fresas de Huelva', texto: 'Huelva es famosa por sus fresas. Se cultivan en el campo, dentro de unos túneles de plástico que las protegen del frío y del viento. Las plantas necesitan sol, agua y mucho cuidado. Las fresas se recogen a mano, una a una, porque son delicadas y se estropean con facilidad. Después se colocan en cajas y viajan en camiones a otros países de Europa. ¿Sabías que las semillas de la fresa están por fuera? Esos puntitos amarillos que ves en su piel son sus semillas.',
      q: [['¿Para qué sirven los túneles de plástico?', 'Para proteger las plantas del frío y del viento', 'Para que no entren los pájaros', 'Para guardar las cajas'], ['¿Por qué se recogen a mano?', 'Porque son delicadas', 'Porque son muy grandes', 'Porque son muy duras'], ['¿Dónde están las semillas de la fresa?', 'Por fuera, en la piel', 'En el centro', 'En las hojas']] },
    { id: 't14', nivel: 3, titulo: 'El misterio de la biblioteca', texto: 'Cada mañana, la bibliotecaria del colegio encontraba un libro fuera de su sitio. Siempre aparecía abierto sobre la misma mesa, junto a la ventana. Un día, Hugo y Sara decidieron descubrir quién lo hacía. Se escondieron detrás de una estantería durante el recreo. Al rato, vieron entrar a Leo, un niño de primero que casi nunca hablaba. Leo cogió un libro de dinosaurios, se sentó y empezó a mirar las imágenes muy concentrado. Hugo y Sara se acercaron y le preguntaron si quería leer con ellos. Desde ese día, los tres compartieron el recreo en la biblioteca.',
      q: [['¿Dónde aparecía el libro?', 'Sobre una mesa junto a la ventana', 'En el suelo del pasillo', 'En el patio'], ['¿Qué libro cogió Leo?', 'Uno de dinosaurios', 'Uno de piratas', 'Uno de cocina'], ['¿Cómo termina la historia?', 'Los tres leen juntos en el recreo', 'Leo se vuelve a esconder', 'La bibliotecaria cierra la biblioteca']] },
    { id: 't15', nivel: 3, titulo: 'Las cigüeñas', texto: 'En muchos pueblos de Andalucía es fácil ver cigüeñas en lo alto de los campanarios. Construyen nidos enormes con ramas, que usan año tras año y que van haciendo cada vez más grandes. Antes, casi todas las cigüeñas viajaban a África en invierno y volvían en primavera. Hoy muchas se quedan aquí todo el año porque encuentran comida. Las cigüeñas no cantan: para comunicarse, hacen ruido golpeando su pico, como si fuera una castañuela.',
      q: [['¿Con qué hacen sus nidos?', 'Con ramas', 'Con barro', 'Con piedras'], ['¿Por qué muchas se quedan todo el año?', 'Porque encuentran comida', 'Porque no saben volar', 'Porque en África hace frío'], ['¿Cómo se comunican?', 'Golpeando su pico', 'Cantando', 'Moviendo las alas']] },
    { id: 't16', nivel: 3, titulo: 'El partido', texto: 'El equipo de la clase iba perdiendo por un gol cuando faltaban cinco minutos. Nerea, la portera, estaba nerviosa porque se le había escapado un balón fácil. En el descanso, su compañero Iván le dijo: «Todos nos equivocamos; lo importante es seguir intentándolo». En la segunda parte, Nerea paró un penalti y, en el último minuto, Iván marcó de cabeza. El partido terminó en empate y todos celebraron juntos, también el otro equipo, que había jugado con mucha deportividad.',
      q: [['¿Quién era la portera?', 'Nerea', 'Iván', 'Sara'], ['¿Qué paró Nerea?', 'Un penalti', 'Un córner', 'Un pase'], ['¿Cómo terminó el partido?', 'En empate', 'Ganó la clase', 'Perdió la clase']] },
    { id: 't17', nivel: 3, titulo: 'Cómo se hace el pan', texto: 'Para hacer pan solo hacen falta cuatro ingredientes: harina, agua, sal y levadura. Primero se mezclan y se amasa la masa durante un buen rato, hasta que queda suave y elástica. Después hay que dejarla reposar en un sitio templado. La levadura produce un gas que hace que la masa crezca y se llene de burbujas. Cuando ha doblado su tamaño, se le da forma y se mete en el horno bien caliente. A los cuarenta minutos, más o menos, la casa se llena de un olor delicioso.',
      q: [['¿Qué hace la levadura?', 'Hace que la masa crezca', 'Le da color al pan', 'Lo hace más salado'], ['¿Cuántos ingredientes hacen falta?', 'Cuatro', 'Dos', 'Diez'], ['¿Qué se hace después de amasar?', 'Dejar reposar la masa', 'Meterla en la nevera', 'Cortarla en rebanadas']] },
    { id: 't18', nivel: 3, titulo: 'Mi abuela y las letras', texto: 'Mi abuela Carmen no pudo ir mucho al colegio cuando era pequeña porque tenía que ayudar en el campo. Por eso, de mayor, se apuntó a clases para adultos y aprendió a leer con sesenta años. Dice que al principio las letras le bailaban y se le mezclaban, pero que practicó cada tarde sin rendirse. Ahora lee el periódico, escribe la lista de la compra y, por las noches, me lee cuentos antes de dormir. Para mí, es la lectora más valiente del mundo.',
      q: [['¿Por qué no fue mucho al colegio?', 'Porque ayudaba en el campo', 'Porque vivía muy lejos', 'Porque no le gustaba'], ['¿A qué edad aprendió a leer?', 'Con sesenta años', 'Con seis años', 'Con veinte años'], ['¿Qué hace ahora por las noches?', 'Lee cuentos a su nieto', 'Ve la televisión', 'Escribe cartas']] },
    { id: 't19', nivel: 4, titulo: 'Los volcanes', texto: 'Un volcán es una abertura en la corteza de la Tierra por la que sale roca fundida, llamada magma, desde el interior del planeta. Cuando el magma llega a la superficie se llama lava. La lava puede alcanzar más de mil grados de temperatura y destruye todo lo que encuentra a su paso, aunque avanza despacio. Además de lava, los volcanes expulsan gases, cenizas y trozos de roca. En España hay volcanes en las islas Canarias; en 2021 entró en erupción un volcán en la isla de La Palma, que estuvo activo casi tres meses. Curiosamente, la tierra volcánica, cuando se enfría con los años, se vuelve muy fértil y buena para los cultivos.',
      q: [['¿Cómo se llama el magma cuando llega a la superficie?', 'Lava', 'Ceniza', 'Roca'], ['¿En qué isla hubo una erupción en 2021?', 'En La Palma', 'En Mallorca', 'En Ibiza'], ['¿Qué ocurre con la tierra volcánica con los años?', 'Se vuelve muy fértil', 'Se convierte en lava', 'Desaparece']] },
    { id: 't20', nivel: 4, titulo: 'El inventor de los puntos', texto: 'Louis Braille nació en Francia en 1809. Con tres años sufrió un accidente en el taller de su padre y perdió la vista. Le encantaba aprender, así que estudió en una escuela para niños ciegos de París. Allí los libros tenían letras grandes en relieve, pero eran pesadísimos y muy difíciles de leer con los dedos. Louis conoció un sistema de puntos que usaban los soldados para leer mensajes de noche, sin luz. Lo mejoró y, con solo quince años, inventó un alfabeto con seis puntos. Hoy, gracias a él, millones de personas ciegas de todo el mundo pueden leer y escribir. Su historia demuestra que una dificultad puede convertirse en una idea genial.',
      q: [['¿Cuántos años tenía Louis cuando inventó su alfabeto?', 'Quince', 'Tres', 'Cuarenta'], ['¿Por qué eran difíciles los libros de su escuela?', 'Eran pesados y difíciles de leer con los dedos', 'Estaban en otro idioma', 'No tenían dibujos'], ['¿En qué se inspiró Louis?', 'En un sistema de puntos de los soldados', 'En las notas musicales', 'En los números romanos']] },
    { id: 't21', nivel: 4, titulo: 'Otra forma de leer', texto: 'Durante años, Daniel pensó que era menos listo que sus compañeros. Leía despacio, confundía la b con la d y, aunque estudiaba mucho, en los exámenes escritos las palabras se le enredaban. En cuarto, su maestra y la orientadora del colegio descubrieron que Daniel tenía dislexia. Le explicaron que su cerebro procesa las letras de otra manera y que eso no tiene nada que ver con la inteligencia. Empezó a trabajar con la especialista dos veces por semana, a usar audiolibros y a hacer algunos exámenes de forma oral. Poco a poco, leer dejó de darle miedo. Hoy Daniel sigue leyendo más despacio que otros, pero ha descubierto algo importante: es muy bueno inventando historias, y su sueño es escribir una novela.',
      q: [['¿Qué letras confundía Daniel?', 'La b y la d', 'La m y la s', 'La a y la o'], ['¿Qué le ayudó?', 'La especialista, los audiolibros y los exámenes orales', 'Cambiar de colegio', 'Dejar de leer'], ['¿En qué es muy bueno Daniel?', 'Inventando historias', 'Jugando al fútbol', 'Haciendo cálculos']] },
    { id: 't22', nivel: 4, titulo: 'Doñana, un tesoro natural', texto: 'Doñana es uno de los espacios naturales más importantes de Europa. Está entre las provincias de Huelva, Sevilla y Cádiz, y en 1969 se convirtió en parque nacional. En Doñana hay marismas, dunas de arena que se mueven con el viento, lagunas y bosques de pinos. Cada año, miles de aves que viajan entre Europa y África se detienen allí para descansar y alimentarse, como los flamencos, los patos o las garzas. También viven animales muy amenazados, como el lince ibérico y el águila imperial. Sin embargo, Doñana tiene un problema serio: cada vez le llega menos agua. Cuidarla es tarea de todos, porque cuando un ecosistema desaparece, no se puede recuperar fácilmente.',
      q: [['¿En qué año se convirtió en parque nacional?', 'En 1969', 'En 2021', 'En 1809'], ['¿Por qué se detienen allí las aves?', 'Para descansar y alimentarse', 'Porque hace mucho frío', 'Porque no pueden volar más'], ['¿Cuál es el problema de Doñana?', 'Cada vez le llega menos agua', 'Tiene demasiados árboles', 'Hay demasiada nieve']] },
    { id: 't23', nivel: 4, titulo: 'El experimento de la vela', texto: 'Con ayuda de un adulto, puedes hacer este experimento. Pon un plato con un poco de agua coloreada y, en el centro, una vela pequeña encendida. Después, cubre la vela con un vaso de cristal boca abajo. Al principio no ocurre nada, pero enseguida la llama se apaga y el agua empieza a subir dentro del vaso. ¿Por qué? La llama calienta el aire de dentro del vaso; cuando se apaga, ese aire se enfría y ocupa menos espacio. Entonces el aire de fuera empuja el agua hacia dentro del vaso. Antes se pensaba que el agua subía solo porque la vela gastaba el oxígeno, pero la explicación principal es el cambio de temperatura del aire.',
      q: [['¿Qué necesitas para hacerlo con seguridad?', 'La ayuda de un adulto', 'Un microscopio', 'Un imán'], ['¿Qué pasa al cubrir la vela?', 'La llama se apaga y el agua sube', 'La vela crece', 'El agua se congela'], ['¿Cuál es la explicación principal?', 'El aire se enfría y ocupa menos espacio', 'El agua tiene mucha sed', 'El vaso es mágico']] },
    { id: 't24', nivel: 4, titulo: 'La carta de Lucía', texto: 'Señor alcalde: me llamo Lucía y estudio quinto en el colegio de mi pueblo. Le escribo porque todas las mañanas cruzo una calle muy peligrosa para llegar al colegio. Los coches pasan rápido y no hay paso de peatones ni semáforo. La semana pasada, un niño de segundo casi tuvo un accidente. En clase hemos hecho una encuesta y veintidós familias piensan que hace falta un paso de peatones. También proponemos que haya un policía a la hora de entrada. Sabemos que tiene mucho trabajo, pero creemos que la seguridad de los niños es importante. Muchas gracias por leer mi carta. Atentamente, Lucía.',
      q: [['¿Qué pide Lucía?', 'Un paso de peatones en una calle peligrosa', 'Un parque nuevo', 'Más deberes'], ['¿Cuántas familias opinan lo mismo?', 'Veintidós', 'Cinco', 'Cien'], ['¿Qué otra propuesta hace?', 'Que haya un policía a la hora de entrada', 'Que cierren el colegio', 'Que los coches vayan más rápido']] }
  ];
})(window.DX = window.DX || {});

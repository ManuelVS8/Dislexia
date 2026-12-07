/* ==========================================================
   datos-palabras.js — Banco de palabras
   DIBUJOS: palabra|emoji|género|categoría|tamaño(1-5)|marcas
   marcas: v=vuela n=nada c=se come r=se pone (ropa)
           t=vehículo con ruedas b=navega i=instrumento
           p=parte del cuerpo x=no comparar tamaño
   ========================================================== */
(function (DX) {
  'use strict';
  const D = DX.D = DX.D || {};

  D.DIBUJOS_TXT = `
gato|🐱|m|animal|2|
perro|🐶|m|animal|3|n
ratón|🐭|m|animal|1|
conejo|🐰|m|animal|2|
zorro|🦊|m|animal|3|
oso|🐻|m|animal|4|
panda|🐼|m|animal|4|
tigre|🐯|m|animal|4|
león|🦁|m|animal|4|
vaca|🐮|f|animal|4|
cerdo|🐷|m|animal|3|
rana|🐸|f|animal|1|n
mono|🐵|m|animal|3|
gallina|🐔|f|animal|2|
pollito|🐤|m|animal|1|
pato|🦆|m|animal|2|vn
búho|🦉|m|animal|2|v
pingüino|🐧|m|animal|3|n
caballo|🐴|m|animal|4|
unicornio|🦄|m|fantasía|4|
abeja|🐝|f|animal|1|v
mariposa|🦋|f|animal|1|v
caracol|🐌|m|animal|1|
mariquita|🐞|f|animal|1|v
hormiga|🐜|f|animal|1|
araña|🕷️|f|animal|1|
tortuga|🐢|f|animal|2|n
serpiente|🐍|f|animal|3|
lagarto|🦎|m|animal|2|
pulpo|🐙|m|animal|3|n
cangrejo|🦀|m|animal|2|n
pez|🐟|m|animal|2|n
ballena|🐳|f|animal|5|n
delfín|🐬|m|animal|4|n
tiburón|🦈|m|animal|4|n
foca|🦭|f|animal|4|n
cocodrilo|🐊|m|animal|4|n
jirafa|🦒|f|animal|5|
cebra|🦓|f|animal|4|
elefante|🐘|m|animal|5|
camello|🐫|m|animal|5|
canguro|🦘|m|animal|4|
oveja|🐑|f|animal|3|
cabra|🐐|f|animal|3|
gallo|🐓|m|animal|2|
pavo|🦃|m|animal|3|
loro|🦜|m|animal|2|v
cisne|🦢|m|animal|3|vn
murciélago|🦇|m|animal|1|v
lobo|🐺|m|animal|3|
jabalí|🐗|m|animal|3|
koala|🐨|m|animal|2|
erizo|🦔|m|animal|1|
ardilla|🐿️|f|animal|1|
mapache|🦝|m|animal|2|
nutria|🦦|f|animal|2|n
dinosaurio|🦕|m|animal|5|
gusano|🪱|m|animal|1|
mosca|🪰|f|animal|1|v
mosquito|🦟|m|animal|1|v
paloma|🕊️|f|animal|2|v
pájaro|🐦|m|animal|1|v
dragón|🐉|m|fantasía|5|v
hipopótamo|🦛|m|animal|5|n
rinoceronte|🦏|m|animal|5|
gorila|🦍|m|animal|4|
ciervo|🦌|m|animal|4|
toro|🐂|m|animal|4|
hámster|🐹|m|animal|1|
perezoso|🦥|m|animal|3|
mofeta|🦨|f|animal|2|
calamar|🦑|m|animal|3|n
grillo|🦗|m|animal|1|
escarabajo|🪲|m|animal|1|
manzana|🍎|f|fruta|2|c
pera|🍐|f|fruta|2|c
naranja|🍊|f|fruta|2|c
limón|🍋|m|fruta|1|c
plátano|🍌|m|fruta|2|c
sandía|🍉|f|fruta|3|c
uva|🍇|f|fruta|1|c
fresa|🍓|f|fruta|1|c
cereza|🍒|f|fruta|1|c
melocotón|🍑|m|fruta|2|c
piña|🍍|f|fruta|2|c
coco|🥥|m|fruta|2|c
kiwi|🥝|m|fruta|1|c
mango|🥭|m|fruta|2|c
tomate|🍅|m|verdura|2|c
berenjena|🍆|f|verdura|2|c
aguacate|🥑|m|verdura|2|c
brócoli|🥦|m|verdura|2|c
zanahoria|🥕|f|verdura|2|c
maíz|🌽|m|verdura|2|c
pimiento|🫑|m|verdura|2|c
pepino|🥒|m|verdura|2|c
lechuga|🥬|f|verdura|2|c
ajo|🧄|m|verdura|1|c
cebolla|🧅|f|verdura|2|c
patata|🥔|f|verdura|2|c
seta|🍄|f|planta|1|
cacahuete|🥜|m|comida|1|c
castaña|🌰|f|comida|1|c
pan|🍞|m|comida|2|c
cruasán|🥐|m|comida|1|c
queso|🧀|m|comida|2|c
huevo|🥚|m|comida|1|c
bocadillo|🥪|m|comida|2|c
hamburguesa|🍔|f|comida|2|c
tarta|🎂|f|comida|3|c
pastel|🍰|m|comida|2|c
galleta|🍪|f|comida|1|c
chocolate|🍫|m|comida|1|c
caramelo|🍬|m|comida|1|c
piruleta|🍭|f|comida|1|c
helado|🍦|m|comida|1|c
miel|🍯|f|comida|1|c
leche|🥛|f|comida|2|c
café|☕|m|comida|1|c
arroz|🍚|m|comida|2|c
tortita|🥞|f|comida|2|c
pollo|🍗|m|comida|2|c
mantequilla|🧈|f|comida|1|c
sal|🧂|f|comida|1|c
zumo|🧃|m|comida|1|c
casa|🏠|f|lugar|5|
castillo|🏰|m|lugar|5|
iglesia|⛪|f|lugar|5|
colegio|🏫|m|lugar|5|
puente|🌉|m|lugar|5|
fuente|⛲|f|lugar|4|
coche|🚗|m|transporte|4|t
autobús|🚌|m|transporte|5|t
tren|🚆|m|transporte|5|t
moto|🏍️|f|transporte|3|t
bicicleta|🚲|f|transporte|3|t
barco|⛵|m|transporte|5|b
avión|✈️|m|transporte|5|v
cohete|🚀|m|transporte|5|
helicóptero|🚁|m|transporte|5|v
camión|🚚|m|transporte|5|t
tractor|🚜|m|transporte|4|t
taxi|🚕|m|transporte|4|t
ambulancia|🚑|f|transporte|5|t
globo|🎈|m|juguete|2|
pelota|⚽|f|juguete|2|
regalo|🎁|m|objeto|2|
libro|📕|m|objeto|2|
lápiz|✏️|m|objeto|1|
tijera|✂️|f|objeto|1|
reloj|⌚|m|objeto|1|
llave|🔑|f|objeto|1|
candado|🔒|m|objeto|1|
martillo|🔨|m|objeto|2|
paraguas|☂️|m|objeto|3|
gorra|🧢|f|ropa|2|r
sombrero|🎩|m|ropa|2|r
zapato|👞|m|ropa|2|r
bota|👢|f|ropa|2|r
calcetín|🧦|m|ropa|1|r
camiseta|👕|f|ropa|2|r
vestido|👗|m|ropa|3|r
pantalón|👖|m|ropa|3|r
guante|🧤|m|ropa|1|r
bufanda|🧣|f|ropa|2|r
abrigo|🧥|m|ropa|3|r
corona|👑|f|ropa|2|r
anillo|💍|m|ropa|1|r
corbata|👔|f|ropa|2|r
sandalia|👡|f|ropa|2|r
zapatilla|👟|f|ropa|2|r
bata|🥼|f|ropa|3|r
bolso|👜|m|objeto|2|
mochila|🎒|f|objeto|2|
teléfono|📞|m|objeto|2|
móvil|📱|m|objeto|1|
ordenador|💻|m|objeto|2|
cámara|📷|f|objeto|2|
bombilla|💡|f|objeto|1|
vela|🕯️|f|objeto|1|
cama|🛏️|f|objeto|4|
silla|🪑|f|objeto|3|
puerta|🚪|f|objeto|4|
ventana|🪟|f|objeto|4|
bañera|🛁|f|objeto|4|
ducha|🚿|f|objeto|3|
jabón|🧼|m|objeto|1|
cepillo|🪥|m|objeto|1|
escoba|🧹|f|objeto|3|
cesta|🧺|f|objeto|2|
caja|📦|f|objeto|2|
bandera|🚩|f|objeto|2|
campana|🔔|f|objeto|2|
tambor|🥁|m|instrumento|2|i
guitarra|🎸|f|instrumento|3|i
trompeta|🎺|f|instrumento|2|i
violín|🎻|m|instrumento|2|i
piano|🎹|m|instrumento|4|i
micrófono|🎤|m|objeto|1|
dado|🎲|m|juguete|1|
cometa|🪁|f|juguete|2|
robot|🤖|m|juguete|3|
peluche|🧸|m|juguete|2|
puzle|🧩|m|juguete|2|
patín|🛼|m|juguete|2|
monopatín|🛹|m|juguete|3|
trineo|🛷|m|juguete|3|
imán|🧲|m|objeto|1|
lupa|🔍|f|objeto|1|
brújula|🧭|f|objeto|1|
mapa|🗺️|m|objeto|2|
plato|🍽️|m|objeto|2|
cuchara|🥄|f|objeto|1|
tenedor|🍴|m|objeto|1|
cuchillo|🔪|m|objeto|1|
tetera|🫖|f|objeto|2|
semáforo|🚦|m|objeto|4|
fantasma|👻|m|fantasía|3|v
payaso|🤡|m|persona|3|
mago|🧙|m|persona|3|
sirena|🧜|f|fantasía|3|n
vampiro|🧛|m|fantasía|3|
marciano|👽|m|fantasía|3|
calavera|💀|f|objeto|2|
bebé|👶|m|persona|2|
niño|👦|m|persona|3|
niña|👧|f|persona|3|
abuelo|👴|m|persona|3|
abuela|👵|f|persona|3|
príncipe|🤴|m|persona|3|
princesa|👸|f|persona|3|
policía|👮|m|persona|3|
sol|☀️|m|cielo|5|x
luna|🌙|f|cielo|5|x
estrella|⭐|f|cielo|5|x
nube|☁️|f|cielo|5|x
lluvia|🌧️|f|cielo|5|x
rayo|⚡|m|cielo|5|x
nieve|❄️|f|cielo|5|x
arcoíris|🌈|m|cielo|5|x
fuego|🔥|m|naturaleza|3|x
gota|💧|f|naturaleza|1|
ola|🌊|f|naturaleza|4|
volcán|🌋|m|lugar|5|
montaña|⛰️|f|lugar|5|
isla|🏝️|f|lugar|5|
árbol|🌳|m|planta|4|
pino|🌲|m|planta|4|
palmera|🌴|f|planta|4|
cactus|🌵|m|planta|3|
flor|🌸|f|planta|1|
rosa|🌹|f|planta|1|
girasol|🌻|m|planta|2|
tulipán|🌷|m|planta|1|
hoja|🍁|f|planta|1|
trébol|☘️|m|planta|1|
planeta|🪐|m|cielo|5|x
mundo|🌍|m|cielo|5|x
piedra|🪨|f|naturaleza|2|
ojo|👁️|m|cuerpo|1|p
oreja|👂|f|cuerpo|1|p
nariz|👃|f|cuerpo|1|p
boca|👄|f|cuerpo|1|p
diente|🦷|m|cuerpo|1|p
lengua|👅|f|cuerpo|1|p
mano|✋|f|cuerpo|2|p
pie|🦶|m|cuerpo|2|p
pierna|🦵|f|cuerpo|3|p
brazo|💪|m|cuerpo|3|p
cerebro|🧠|m|cuerpo|2|p
corazón|❤️|m|cuerpo|1|p
hueso|🦴|m|cuerpo|2|p
despertador|⏰|m|objeto|2|
billete|💶|m|objeto|1|
moneda|🪙|f|objeto|1|
pincel|🖌️|m|objeto|1|
paracaídas|🪂|m|objeto|3|
medalla|🏅|f|objeto|1|
trofeo|🏆|m|objeto|2|
diana|🎯|f|objeto|2|
lazo|🎀|m|objeto|1|
periódico|📰|m|objeto|2|
calendario|📅|m|objeto|2|
carpeta|📁|f|objeto|2|
chincheta|📌|f|objeto|1|
regla|📏|f|objeto|2|
bolígrafo|🖊️|m|objeto|1|
cuaderno|📓|m|objeto|2|
pila|🔋|f|objeto|1|
enchufe|🔌|m|objeto|1|
tirita|🩹|f|objeto|1|
termómetro|🌡️|m|objeto|1|
escalera|🪜|f|objeto|4|
cubo|🪣|m|objeto|2|
espejo|🪞|m|objeto|3|
biberón|🍼|m|objeto|1|
satélite|🛰️|m|objeto|5|x
`;

  /* Léxico general (sin dibujo). Vocabulario infantil frecuente,
     con todas las estructuras silábicas y ortografías del español. */
  D.LEXICO_TXT = `
mesa casa pala pelo palo mapa sopa ropa foto luna cama dedo codo lobo nube cuna rata mono mano pico sapo saco seda sola tapa taza toma lata lima mamá papá nene nena dama goma bata bola bote boca beso cubo duda fila foca gafa gana gato hilo hoja hora humo jefe lado lago lana lava leña lino lodo loma loro mina moda moño muro nata nido niño nota nudo pino pata pato pavo peca pera pesa pila pipa piso polo puma queso rama rana remo rico risa roca rojo rosa ruta sala seta sofá suma teja tela tema tipo toro tubo vaca vaso vela vena vida yate yema copa cosa cara capa caso coma dato boda bota cuna mapa sapo nudo menú bebé café pomo dama
camisa pelota paloma patata tomate maleta cometa muñeca zapato sábana médico música número pájaro pepino comida bonito canica cabeza cocina galleta botella banana gusano caballo conejo camino regalo tijera lechuga cereza dibujo camello ballena minuto moneda nevera madera juguete mochila pegatina mariposa bocadillo mariquita caramelo chocolate cocodrilo elefante zanahoria cuchara tenedor pijama vecino vecina pasillo cabello abuelo abuela helado pescado mercado soldado sábado domingo cohete payaso tortuga paraguas cigarra hormiga lagarto gallina pollito sirena bonita tejado cajón ratón jamón jabón balón botón limón melón camión avión canción corazón cajita casita perrito gatito osito
plato plaza playa pluma plano planta plátano blanco blusa bloque brazo bruja broma brillo cabra libro flor flan flecha fresa fruta frío freno globo regla iglesia grande grano grillo tigre negro clase clavo clima bicicleta cromo crema cruz crudo cristal madre padre piedra dragón ladrillo cuadro tren trigo tres trapo trono trozo trucha otro cuatro letra potro trompeta triángulo tractor estrella escritorio programa cofre sobre hambre nombre hombre sombrero cumpleaños pradera profesor problema premio primo prima primero precio pregunta preparar prisa pronto fresco frase fregona frente frutero flauta flotador fleco planeta pluma plancha blando bloque brocha brújula bravo cebra cabrito libreta cobre sobrino sobrina cruce crecer gracias grifo grupo gruta gris granja agrio tabla mueble pueblo cable doble ogro sable
árbol alto algo isla ancho antes enano ella entre escoba espejo insecto invierno oscuro urna ombligo orden sol sal mar pan pez luz voz red col mil sur fin gol tos gas mes dos sed miel carta perla dormir cuerpo fiesta puerta martillo pantalón cinturón ventana montaña campo mundo manta tienda jardín lápiz azúcar nariz feliz reloj ciudad pared verdad salud carne lunes martes jueves viernes armario alfombra estuche escalera esquina espada espalda estación estrella examen ardilla artista asma? ancla
enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre primavera verano otoño semana mañana tarde noche día hoy ayer año hora minuto segundo
rojo azul verde amarillo naranja rosa blanco negro gris marrón morado
uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece veinte cien
padre madre hermano hermana abuelo abuela tío tía primo prima hijo hija familia amigo amiga vecino maestro maestra profesora alumno alumna compañero compañera director directora
colegio clase pizarra recreo mochila estuche cuaderno goma regla libro cuento letra palabra frase número suma resta examen deberes patio mesa silla tiza rotulador pegamento papel cartulina carpeta ordenador biblioteca gimnasio comedor
cocina salón baño dormitorio cama sofá techo suelo armario nevera horno espejo lámpara cortina almohada sábana toalla peine cepillo vaso taza olla sartén botella cubo basura escalón
comer beber dormir jugar saltar correr andar nadar volar leer escribir pintar dibujar cantar bailar mirar tocar coger tomar abrir cerrar subir bajar entrar salir llegar llevar traer poner quitar lavar limpiar cocinar comprar pagar buscar encontrar pensar saber querer poder hablar decir contar sumar restar reír llorar gritar soñar vivir ganar perder empezar terminar ayudar esperar sentar levantar caminar patinar montar pasear viajar aprender enseñar estudiar trabajar descansar regar plantar recoger ordenar lanzar empujar romper arreglar peinar vestir despertar duchar
come bebe duerme juega salta corre nada vuela lee escribe pinta canta baila mira toca abre cierra sube baja sale lleva pone lava busca tiene quiere puede dice hace viene está son hay soy eres somos tengo voy
grande pequeño alto bajo largo corto delgado nuevo viejo bonito limpio sucio rápido lento fuerte débil duro blando caliente frío dulce salado alegre triste contento cansado nervioso tranquilo valiente listo simpático amable mojado seco lleno vacío abierto cerrado claro oscuro suave bueno malo mayor menor último feliz enorme diminuto
campo playa mar río lago montaña bosque selva desierto isla cielo tierra arena piedra roca hierba flor rama raíz semilla fruto nube viento lluvia nieve hielo calor tormenta trueno rayo arcoíris pueblo ciudad calle plaza parque tienda mercado hospital farmacia panadería castillo puente camino carretera estación puerto granja huerto jardín zoológico
miedo alegría beso abrazo sorpresa amor sueño hambre sed risa
cosa juego juguete muñeca peonza cometa patinete canción fiesta regalo tarta globo disfraz circo teatro cine película princesa pirata tesoro barco nave cohete planeta robot bruja mago monstruo gigante fantasma
gente gigante girasol gimnasio jirafa jinete jugar joya ajo ojo caja oreja abeja conejo espejo viejo dibujo naranja página mágico ángel general gesto imagen coger recoger elegir tejer mujer garaje viaje paisaje personaje cajero jarra juego junio jueves lejos mejor ojos pájaro jamón jabón jardín
hoja hilo humo hora hielo huevo hueso hormiga hospital helado hermano hermana hijo hija hola hombre hambre horno harina historia huella huerto búho ahora almohada zanahoria prohibido
vaca vaso vela verde vestido ventana verano viento viaje viejo volar vuela vivir vida uva nueve nuevo llave lluvia avión ave clavo huevo cueva nieve nevera invierno oveja caballo bota boca beso bebé burro barco balón ballena bombero bosque botella brazo blanco libro lobo árbol cabeza cubo globo abeja rubio sábado también bonito bueno buscar cabra
llave lluvia llorar llegar llevar lleno calle gallina gallo caballo camello castillo cuchillo martillo pollito pollo ardilla estrella galleta botella tortilla silla bolsillo rodilla cebolla ballena amarillo anillo cepillo toalla ya yo yate yema ayer mayo playa rayo payaso joya rey hoy muy ley desayuno ayuda ayudar yogur
perro gorro carro burro torre tierra sierra zorro barro arroz carrera correr pizarra cigarra guitarra cotorra perrito rana ratón rosa rueda río rey reloj regla roca rama remo pera cara loro toro oro aro mariposa
casa cama cosa queso quitar pequeño mosquito máquina paquete raqueta kiwi kilo koala cereza cielo cine cinco cien cena cebra cerdo cocina dulce once doce trece lápiz nariz cruz pez luz voz feliz zapato zorro zumo azul azúcar taza pozo lazo brazo calabaza cabeza corazón zapatilla
campo campana comprar ambulancia hombro tambor siempre tiempo lámpara limpio trompeta columpio sombrero temprano bombero bombilla embudo empujar empezar ejemplo importante simpático campeón rampa trampa
guerra guiso guinda guisante águila hoguera manguera juguete guepardo pingüino cigüeña paragüero antigüedad
kilo kiwi koala
`;

  /* Palabras que existen (solo para que una pseudopalabra nunca sea real) */
  D.EXISTEN_TXT = `
el la lo los las un una unos unas de del al a en y o u e ni que se me te le nos les su sus mi mis tu tus yo tú él ella ellos ellas usted nosotros vosotros este esta esto estos estas ese esa eso esos esas aquel aquella aquí allí ahí acá allá pero para por con sin sobre bajo tras entre hacia hasta desde contra según como cuando donde quien cual cuál qué cómo cuándo dónde quién muy más menos mucho mucha muchos poco poca todo toda todos nada algo bien mal sí no ya aún luego después antes siempre nunca también tampoco entonces pues así casi solo sólo cada otro otra mismo misma tanto tan
ser estar haber tener hacer ir ver dar saber decir poder querer llegar pasar deber poner parecer quedar creer hablar llevar dejar seguir encontrar llamar venir pensar salir volver tomar conocer vivir sentir tratar mirar contar empezar esperar buscar existir entrar trabajar escribir perder producir ocurrir entender pedir recibir recordar terminar permitir aparecer conseguir comenzar servir sacar necesitar mantener resultar leer caer cambiar presentar crear abrir considerar oír acabar convertir ganar formar traer partir morir aceptar realizar suponer comprender lograr explicar
es son era eran fue fueron será soy eres somos sois estoy estás está estamos están estaba he has ha hemos han había hay tengo tienes tiene tenemos tienen tenía hago haces hace hacemos hacen hizo voy vas va vamos van iba fui veo ves ve vemos ven vi vio doy das da damos dan dio sé sabes sabe sabemos saben digo dices dice decimos dicen dijo puedo puedes puede podemos pueden pudo quiero quieres quiere queremos quieren
mata mate mato mete meto mira miro mido mide pido pide pone pongo pon sale salgo toma tomo toca toco come como coma bebe bebo bebí corre corro salta salto sube subo baja bajo pinta pinto canta canto bota boto pega pego paga pago lava lavo pasa paso pesa peso tapa tapo tira tiro sopla soplo nada nado vale valgo dura duro cura curo cose coso rema remo sopa sapo seda sede peda pena pene pino pina pana pala palo pelo pila polo pulo pela mano mona mono mina mula mulo moro mora muro mira lima limo lomo loma lama lame lana leña lona luna lupa lata leta lote lote nata neto nido nudo nota nube nene nena nana tela tele tema teme toma tomo toro tora tuna tubo tuba taco toca tiza tina tino tipo tipa dedo dado dama duda dudo dime dame dote duna boda bode bola bolo bota boto bula vaca vago vale vela velo vena veno vida vino vira visa voto vota foca foco fila filo fina fino fuma fumo gota gato goma gana gano gafa gala galo gola gula hola hora humo higo hilo hielo jota jefe jefa joya juego lado lago malo mala mapa mesa misa moda modo moño nabo nave nevó ola oso ojo oro ala ama amo ano aro asa así ave eje ese esa ira isla ojo ola uña uno usa uso ate
ama ame ami amo aña año ase aso ata ato era ere oca oda oye una une uno
cielo cien cine cena cero cima cita ceja cebo cuna cubo cura caro cara cola cole copa cosa cuba cuca casa caza cazo coro dona duna fama fumo gama gema guía guapo jaula jugo lona lupa mago malo maní mapa mono nuca peca pico poca poco pomo puño rama raro rata rato remo risa robo roca rodo rojo ropa rosa rubí rumbo saca saco sala salo seca seco sela sena seta sima soga sola solo suba suda sudo sumo sur tapa taza teja tejo tila tira tiro tono tope topo tosa tose vaso vaya veo vía vivo voy yema yeso zona zumo
patata tomate camino canica pelota paloma cometa camisa maleta minuto moneda madera momento mañana manera manera paleta pañuelo papeles papel parada pasado patino patio pecado pelado pepino pesado picado pijama pinito pino pirata pomada poleo potaje rapado rapido regalo remate retiro rodilla romano rumano salida saludo semana sonido tamaño tapado tejado tenedor tirano todavía tocado venado verano vecino violeta zapato
cecina cocina cocino debe debo deben debí ore oré oro ora oras sen son sin san sal sol sed sud tos tez tul mil mal mol mes mis mas mar mor pan pen pin pon pun bar ver vez voz vas ves vos red rey ron ruin luz las les los cal col cul con can cun fin fan fon gol gas gen bien bueno buena bola bolo bota bote boto beso besa cosa coso caso casi cara caro cura cuna cuba cubo dama dame dote duda duro dura fila filo fina fino foca foco fuma gala galo gana gano gato gota hilo hija hijo hola hora jefe jota lado lago lata lava lavo leer lema lima lime limo lino liso loba lobo loca loco lodo loma lomo lona lote luna lupa malo mala mapa masa mata mate mato mero mesa meta meto miga mina mira misa mito moda modo mojo mole mono mora moro moto mozo muda mudo mula mulo muro nada nado nata nave nene nido niña niño nota nube nudo nuca pala palo papa pase pasa paso pata pato pava pavo peca pega pelo pena peña pera perro pesa peso pica pico pila pino pipa pisa piso pito poco poda polo poma pomo puma puro rama rana rata rato raya rayo rema remo risa roca roja rojo roma romo ropa rosa ruta saca saco sala salo seda sede sega seta sigo sola solo sopa suba sube subo suda sudo suma sumo tapa tapo taza tela teja tema teme tila tina tipo tira tiro toca toco toma tomo tono topa tope tora toro tuba tubo tuna vaca vago vale valla vela velo vena vida vino visa vive vivo yema yeso zona
camino camisa canela cadena cabeza caloría colina comida corona cubierta dedada delicia fecha fecho galope gorila hacienda helado jirafa limonada maleta maneta manita melena moneda motivo nevada novela palito paleta paloma pelusa pepita pepino pesado picado pijama pileta pinito pirata poleo rodaje sábado salado sidra soldado tamaño tapado tejado temor tenor tesoro tomate tubería vecino velero venado verano vereda
pelar pesar pasar pisar posar tomar tocar tapar tirar pegar regar rodar sacar secar sumar mirar morir mojar nadar notar oler orar dorar curar durar jurar lavar llamar llenar llevar llover nevar pagar parar pecar picar pintar pitar podar sonar soñar sudar tenar dudar mudar mover meter coser comer correr beber barrer vender poner tener volver
lapa ría ria lija lisa losa bate beta boli cope fofa gafe gama gafo leme maja majo mimo moja mola mote mota neta pana para pita pose popa pupa rabo rapa roba roce roe sota tara toga topo tupé veda vota yoga mosca peta pito coco caco cota cata cala cava cepa cera ceja cine cima cita copa cola come cosa dime duna dura fama faro fase feo fea fila foca fumo gafa gala gasa gira giro goce gula hada haba hace higo hoja hola humo iba ida ido isla jaca jala jefa joya juez lado lame lana leja lela lema lena lene lia lira loca luce mafia mago maña miel mina mola moña mope moza muña nabo nació nana nene ñoño ocio oda ola osa oso pala pasa paje pela pone puse rapa rasa reja ripa riña roda roja rusa ruso sabe sabia sala seca seno sepa sima sino soda sola sona suda tela teta tisú tribu menú champú tuyo vale vago vía yate zapa zeta
señor señora don doña niño niña chico chica hombre mujer gente persona cosa vez veces vida mundo país casa parte tiempo año día momento forma caso lugar mano grupo agua tierra fuego aire luz voz paz ley fin pie mes hora noche tarde mañana semana guerra historia idea manera hecho trabajo problema punto parte nombre palabra
`;

  D.dibujos = [];
  D.porPalabra = {};
  D.DIBUJOS_TXT.trim().split('\n').forEach(l => {
    const [p, e, g, cat, tam, m] = l.split('|');
    if (!p) return;
    const o = { p, e, g, cat, tam: +tam, m: m || '' };
    D.dibujos.push(o);
    D.porPalabra[p] = o;
  });

  const lex = D.LEXICO_TXT.replace(/\?/g, '').split(/\s+/).filter(Boolean);
  D.lexico = [...new Set(lex.concat(D.dibujos.map(d => d.p)))]
    .filter(w => /^[a-záéíóúüñ]+$/.test(w));

  /* Fichas lingüísticas calculadas para cada palabra */
  D.info = {};
  D.indexar = function () {
    const L = DX.L;
    const extra = D.EXISTEN_TXT.split(/\s+/).filter(Boolean);
    L._lexicoSet = new Set(D.lexico.concat(extra).map(w => L.quitarTildes(w.toLowerCase())));
    L._sonidoSet = null;
    for (const w of D.lexico) {
      const s = L.silabas(w);
      const tipos = s.map(L.tipoSilaba);
      let nivel;
      const soloDirectas = tipos.every(t => t === 'directa' || t === 'vocal');
      const hayTrabada = tipos.includes('trabada');
      if (s.length <= 2 && soloDirectas) nivel = 1;
      else if (s.length <= 3 && soloDirectas) nivel = 2;
      else if (!hayTrabada && s.length <= 3) nivel = 2;
      else if (s.length <= 3) nivel = 3;
      else nivel = 4;
      if (/[gq]u[eiéí]|gü|ll|rr|ch|ñ|y|h|x|k|w/.test(w) && nivel < 3) nivel = Math.max(nivel, 2);
      D.info[w] = {
        p: w, s, n: s.length, tipos, nivel, len: w.length,
        dib: D.porPalabra[w] || null,
        rima: L.rima(w),
        tonica: L.tonica(w),
        ini: L.sonidoInicial(w),
        seseo: L.tieneSeseo(w)
      };
    }
  };

  /* Selección de palabras según filtros */
  D.buscar = function (f) {
    f = f || {};
    return D.lexico.filter(w => {
      const i = D.info[w];
      if (!i) return false;
      if (f.conDibujo && !i.dib) return false;
      if (f.nivelMax && i.nivel > f.nivelMax) return false;
      if (f.nivelMin && i.nivel < f.nivelMin) return false;
      if (f.silabas && !f.silabas.includes(i.n)) return false;
      if (f.minSil && i.n < f.minSil) return false;
      if (f.maxSil && i.n > f.maxSil) return false;
      if (f.maxLen && i.len > f.maxLen) return false;
      if (f.sinSeseo && i.seseo) return false;
      if (f.tipo && !i.tipos.includes(f.tipo)) return false;
      if (f.contiene && !f.contiene.test(w)) return false;
      if (f.cat && (!i.dib || !f.cat.includes(i.dib.cat))) return false;
      if (f.letras && f.letras.length && !f.letras.some(l => w.includes(l))) return false;
      return true;
    });
  };

  /* Nivel 1-4 de la app → filtros de palabras */
  D.filtroNivel = function (nivel) {
    return [
      null,
      { maxSil: 2, nivelMax: 1 },
      { maxSil: 3, nivelMax: 2 },
      { maxSil: 3, nivelMax: 3 },
      { minSil: 2, nivelMax: 4 }
    ][nivel] || {};
  };
})(window.DX = window.DX || {});

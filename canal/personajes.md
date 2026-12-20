# Personajes del canal (sistema reutilizable)

Todos los personajes de Un Cuento Chimbo salen de un solo componente, `UCC.persona()`, que está en
`canal/lib/ucc.js` (copia maestra). Cada video copia ese archivo a `proyecto/assets/js/ucc.js` y lo carga en
cada escena con `<script src="assets/js/ucc.js"></script>`. Si se mejora la librería en un video, se copia de
vuelta a `canal/lib/` para que el siguiente la herede.

Hechos desde cero para el canal: no vienen de otros proyectos.

## Cómo se ven
- Figura humana estilizada y plana, de unas 7 cabezas de alto, con articulaciones a la vista (hombro, codo,
  cadera y rodilla) y sombra lateral suave. Se arma con divs y CSS, así que GSAP la anima de forma
  determinista (sin azar ni reloj).
- La caja base mide 120 × 300 px y se escala con `alto`. Los pies quedan en el punto `(x, y)`.

## Crear un personaje
```js
const p = UCC.persona(contenedor, {
  x: 700, y: 1290, alto: 620, z: 5,          // pies en el escenario, altura en px
  vista: 'perfil', mira: 'I',                  // frente | tresq (tres cuartos) | perfil ; mira: 'D' (derecha) | 'I' (izquierda)
  piel: 'trigueña',                            // clara | media | trigueña | morena | oscura | '#hex'
  pelo: { tipo: 'corto', color: 'negro' },     // corto | largo | permanente | cola | calvo ; negro | castaño | canoso | rubio | '#hex'
  bigote: true,
  ropa: { tipo: 'guayabera', color: '#f1ede0', color2: '...', manga: 'corta' },
        // tipo: liso | guayabera | cuadros | estampada | rayas | chaqueta ; manga: corta | larga
  pantalon: '#6d6a5c',
  falda: { color: '#d8574a', largo: 92 },      // o null; con falda, las piernas van en color piel
  calzado: 'zapato',                           // zapato | bota | alpargata
  sombrero: 'paja',                            // paja | vueltiao | casco | gorra | capucha | null ; sombreroColor
  chaleco: 'cruzroja',                         // cruzroja | defensacivil | (nada)
  nino: true,                                  // cabeza más grande (niños)
  // Para personas sin rostro identificable:
  espalda: true,                               // de espaldas; con capucha o gorra la cabeza queda tapada
  gafas: true, tapabocas: '#8a8f7a',           // casco + gafas + tapabocas = rostro irreconocible
  rostro: false,                               // cara lisa, sin rasgos
});
```
Devuelve referencias a las partes: `pos` (posición, no se anima), `mov` (desplazamiento al caminar), `pj`
(cuerpo, rebote), `cabeza`, `rasgos`, `ojos`, `boca`, `torso`, `brazos.I/D`, `antes.I/D` (antebrazos),
`piernas.I/D`, `shins.I/D`, `cejas.I/D`, `bocaTrazo` y `bocaAb`. Con eso se puede animar cualquier cosa a mano.

De frente, `I` y `D` son la izquierda y la derecha **del espectador**. De perfil y tres cuartos el
personaje se dibuja mirando a la derecha (`mira:'I'` lo voltea con un contenedor espejo, `esp`) y `I` es la
pierna/brazo **de atrás** (más oscura, detrás del torso) y `D` la **de adelante**. En perfil hay un solo ojo,
la nariz sobresale y el pelo cubre la nuca; en tres cuartos los rasgos se corren hacia el lado al que mira.

## Animaciones listas (`UCC.anim`)
Todas reciben la línea de tiempo de la escena y los tiempos en segundos.
| función | qué hace |
|---|---|
| `pose(tl, p, {hI, cI, hD, cD, mirar:[dx,dy], cabeza, gesto})` | pose inicial en t=0 (en perfil, +hombro = brazo hacia adelante) |
| `expresion(tl, p, t, gesto, dur)` | `neutral`, `tranquilo`, `preocupacion` (cejas que suben por dentro, boca hacia abajo), `sorpresa` (cejas arriba, ojos grandes, boca abierta) |
| `brazo(tl, p, 'I'/'D', t, hombro°, codo°, dur)` | lleva un brazo a una pose (+hombro abre, +codo dobla hacia el pecho) |
| `respirar(tl, p, t0, dur)` | vida en reposo (el torso sube y baja) |
| `parpadear(tl, p, [t1, t2…])` | parpadeos |
| `hablar(tl, p, t0, dur, semilla)` | boca y cabeceo irregulares |
| `mirar(tl, p, t, dx, dy, dur, inclinación)` | gira la cara y mueve los rasgos (en perfil, inclinación negativa = mirar al cielo) |
| `caminar(tl, p, t0, dur, dx, {paso, sinBrazos, amp})` | en perfil y tres cuartos: zancada con rodilla, brazos opuestos a las piernas, rebote leve en cada paso y torso un poco adelante. De frente: paso corto con balanceo lateral. `paso` = segundos por paso (adulto 0.45–0.5, niño 0.34–0.38); `sinBrazos` cuando las manos están ocupadas (llevar a un niño de la mano) |

Reglas de actuación: no mover las dos manos ni dos personajes al unísono (desfasa los tiempos), una acción a
la vez y reacción sostenida. Nada de `repeat: -1`.

## Resto de la librería
- `UCC.dur(el, x)`: duración de la escena leída del `data-duration` de su host en `index.html`. Las
  animaciones se escriben en función de `D`, así que cambiar la duración en `index.html` basta.
- `UCC.camara(tl, D, cam, de, a, capas)`: cámara y parallax por capas.
- `UCC.particulas(tl, contenedor, {tipo:'ceniza'|'lluvia', n, semilla, d})`: clima con semilla.
- `UCC.acabado(tl, root, D, viñeta)`: viñeta y grano que hierve a 12 fps (el acabado del canal).
- `UCC.rotulo(tl, sel, entra, sale)`: entrada del rótulo con desenfoque. Después queda quieto.
- Escenografía en SVG: `casa`, `iglesia` (San Lorenzo de Armero), `ceiba`, `arbol`, `palma`, `poste`,
  `frailejon`, y `poner(contenedor, svg, x, yBase, escala, z)` para ubicarlas.
- Clases de texto: `.ucc-tit` (Oswald 700, mayúsculas, crema con sombra) y `.ucc-sub` (EB Garamond itálica).
  Van en la franja de arriba (y ≈ 340–620). La franja de subtítulos (y ≈ 1020–1260) se deja sin texto.

## Elenco usado en 01-armero
- Vecino con sombrero de paja, guayabera y bigote, y vecina con permanente y vestido de bolas, conversando
  de tres cuartos; niño de uniforme y señor de vueltiao que pasan caminando de perfil (escena 3).
- Madre con vestido azul y niño, de perfil, caminando de la mano hasta su casa; vecino con camisa de
  cuadros, de perfil, que se sacude la ceniza y mira al cielo preocupado (escena 5).
- Técnicos: uno de espaldas con capucha; otro con casco, gafas y tapabocas, sin rostro identificable (escena 4).
- Rescatistas pequeños, a lo lejos: Cruz Roja, Defensa Civil y militar (escena 10).
- Omayra **no** es un personaje: solo flor blanca y mariposas.

## Añadido en 02-arepa
**Prendas nuevas de `persona()`:** `ruana:{color,color2,largo}` (ruana o poncho de lana, tapa el brazo hasta el codo),
`delantal:'#hex'`, `carriel:true` (bolso de cuero con correa cruzada), `cordon:true|'#hex'` (cordón de fraile con tres
nudos), `banda:'#hex'` (manta anudada al hombro), `collar:'#hex'` (cuentas de semillas o concha), `prendedor:'#hex'` (tupo),
`sombrero:'aguadeño'` (paja blanca de ala ancha y cinta negra) y `calzado:'descalzo'|'sandalia'`.
El pelo `largo`/`cola` ahora cae por los lados de la cara (de frente) o por la nuca (de lado): ya no asoma bajo la barbilla.

**`A.arrodillar(tl, p, inclinar°)`** (perfil): canillas hacia atrás en el piso, cuerpo abajo y sombra bajo las rodillas.
Para moler o cocinar en el suelo, pon la piedra o el budare con z mayor que el personaje.

**Objetos en la mano:** pega un div a `p.antes.D` (o `.I`) y contrarrótalo para que quede derecho:
en perfil/tres cuartos `rotation = hombro + codo`; de frente, lado D `hombro − codo`, lado I `codo − hombro`.

**Escenografía y animales (SVG en texto, se ponen con `poner`):** `caballo({color, oscuro, mula, silla, carga, manta})`
con clases `cb-cab` (gira en `svgOrigin '530 92'`), `cb-pupila`, `cb-ceja`, `cb-boca` (attr ry), `cb-oreja`, `cb-cola`,
`cb-pataD`; `jinete()` (silueta con morrión, s. XVI), `curi`, `garza` (`gz-cuello`), `babilla`, `cardon`, `tuna`,
`bohio` (muisca), `choza` (palma y caña, tierra caliente), `budare({w, fuego})` (`bd-llama`, `bd-disco`), `metate` +
`manoMoler`, `maiz({mazorcas:['blanco','amarillo','rojo','morado','pintado']})`, `mazorca(color)`, `humo()`,
`bandera('col'|'ven')` (`bn-tela` ondea).

**Comida:** `arepa(tipo, ancho, {seed, mantequilla, abierta, mordida})` con tipos `paisa`, `boyacense` (`abierta`:
cuajada), `santandereana` (chicharrón), `huevo` (`mordida`: yema, clase `ar-yema`), `oro`, `casabe`.

**`marcador(parent, {x, y, a:{sigla,bandera,pts}, b:{…}})`:** marcador de partido para los "versus" con humor;
devuelve `{el, a, b, ladoA, ladoB}`. El puntaje cambia con `tl.set(m.a, {textContent:'½'}, t)`.

**Texto:** `.ucc-tit` y `.ucc-sub` llevan un trazo oscuro (`-webkit-text-stroke`) para leerse sobre cielos claros.

## Elenco usado en 02-arepa
- Caballo criollo bayo del bando del Rey, sano, con arepitas pegadas (escena 1); jinetes lejanos con morrión.
- Fray Pedro Simón: hábito pardo, cordón de tres nudos, sandalias, pluma (escenas 2 y 9).
- Mujer y hombre muiscas (manta con tupo; túnica y manta al hombro), arrodillados moliendo y en el budare (4 y 7).
- Habitante antigua del Sinú, sin oro, collar de semillas (5 y 7); hombre cumanagoto con paño de algodón (6 y 7).
- Arriero paisa con mula cargada; campesina boyacense con ruana; cocinera santandereana con delantal; matrona de
  Luruaco con vestido de colores y delantal (8 y 9).

## Añadido en 03-hombre-caiman
**`caiman({color, banda, panza, abierta, ojosBrillan})`**: caimán aguja (*Crocodylus acutus*) de perfil mirando a la derecha,
viewBox 900×260, patas en y=250. Hocico largo y fino, joroba delante de los ojos, 4.º diente de abajo por fuera, bandas
oscuras en lomo y cola, panza blanco-amarillenta, iris verde plateado y cola con cresta doble. `abierta: 18` = boca
abierta tomando sol (pose fija); `ojosBrillan` = ojos que reflejan la luz de noche. Clases: `cm-cola` (svgOrigin `392 170`),
`cm-cab` (`650 160`), `cm-mand`, `cm-ojo` (párpado con scaleY), `cm-cuerpo`, `cm-pata1..4`. Para que mire a la izquierda:
`scaleX:-1` con `transformOrigin:'0 0'` y `x` = borde derecho.

**`hombreCaiman({boca, piel, pelo, sombrero, panuelo})`**: el Hombre Caimán del canal (diseño propio, sin copiar estatuas):
cabeza de Saúl de frente (sombrero de paja, pañuelo rojo al cuello) sobre el cuerpo de `caiman()`. viewBox 900×420
(y de −160 a 260): se alinea con un `caiman()` del mismo `x` y escala poniéndolo `160·escala` px más arriba (así se
cruzan en la transformación). Clases: `hc-cab` (svgOrigin `716 60`), `hc-ojos` (parpadeo), `hc-pupila` (x/y = mirar),
`hc-cejaI/D` (`696 -20` / `736 -20`), `hc-boca` (attr d con `UCC.BOCA_HC.apenado|sonrisa|neutral|o`), `hc-sombrero`
(`716 -40`), `hc-pataD` (`676 196`; −105…−140 = saludar por encima del agua), `hc-sonrojo`, `cm-cola`.

**Escenografía nueva:** `juncos({w,h,seed,n,color,oscuro,flor})` (orilla de agua dulce; nunca manglar en el Bajo
Magdalena), `matorral`, `canoa({w})` (de un solo tronco), `trupillo` (Guajira), `frasco({color})` (vidrio con tapón de tusa,
clase `fr-brillo`), `buchon` (lirio flotante).
**`persona({panuelo:"#hex", ojosVivos:true})`**: pañuelo anudado al cuello; `ojosVivos` = ojo blanco con pupila (úsalo en planos cerrados: el punto negro de siempre, grande, se ve vacío o inquietante).

**Lecciones técnicas de 03:**
- Cada `.capa` lleva `isolation: isolate`: si no, el `z-index` de los personajes (5) se pinta encima de las capas de adelante.
- Cada escena declara en su `<style>` `.ucc-tit{font-family:Oswald}` y `.ucc-sub{font-family:'EB Garamond'}`: el compilador
  solo incrusta las fuentes que ve en el CSS de la composición (el CSS que inyecta ucc.js no cuenta) y sin eso los snapshots
  salen con otra letra.
- En elementos SVG usa `svgOrigin`, no `transformOrigin` en px (que se mide desde la caja del elemento).
- `fromTo` en un tiempo > 0 aplica su "from" desde t=0 (immediateRender): para reaparecer algo, `set` + `to`.

## Elenco usado en 03-hombre-caiman
- Saúl Montenegro: pescador de los 40, camisa clara de manga larga, pantalón de algodón, descalzo, sombrero de paja y
  pañuelo rojo; de chismoso curioso (ojos abiertos, cuello estirado, mano ahuecada en la oreja) (escenas 2 y 3).
- Lavanderas lejanas, vestidas y con pañoleta (`sombrero:'capucha'`), lavando en bateas (2).
- Brujo de la Alta Guajira: solo silueta a contraluz con manta al viento, sin rasgos ni traje (3).
- Amigo asustadizo con camisa clara y sombrero de paja (4); madre mayor arrodillada, pañoleta crema, con totuma (5).
- Peñaranda solo en silueta con acordeón (7); bailarines con disfraz propio de Hombre Caimán (capucha verde con hocico y
  cola) y pescador con vueltiao lanzando la atarraya desde la canoa (7).

## Añadido en 04-cien-anos
**Manos que agarran.** `A.mano(tl, p, 'I'|'D', t, X, Y, d, {codo, ease, nivel})` lleva la mano a un punto del escenario
(px del contenedor del personaje) doblando hombro y codo; `d = 0` deja la pose puesta de una. `codo: 1|-1` fuerza para qué
lado dobla y `nivel` es un elemento que debe quedar derecho. Si el punto está más lejos que el brazo, la mano se queda corta:
mira dónde cayó antes de dibujar lo que sostiene. `UCC.enMano(p, lado, svg, w, ax, ay, {dedos})` pega un SVG a la mano con
los dedos por encima; (ax, ay) es el punto del dibujo que queda en la palma.

**Otras animaciones:** `A.trotar` (patas, cabeza y cola de `caballo()`), `A.ondear` (sábana), `A.rodar` (ruedas `[data-eje]`),
`A.brotar` (se levanta desde la base, como desplegable de papel).

**Personajes:** `gabo(parent, o)` y `mercedes(parent, o)`: caricaturas sencillas y cálidas, con la misma cara de los demás
(piel natural, `ojosVivos`, cejas): García Márquez con rizos, cejas y bigote poblados; Mercedes Barcha con pelo largo partido
al medio. Nunca rasgos realistas. Las siluetas moradas sin ojos se descartaron: parecían zombis. `joseArcadio` y `ursula` (`p.llaves`; pelo oscuro a la vista y pañuelo
azul de pepitas con nudo): los fundadores, siempre con la misma ropa. `fantasma`, `gallina`.

**Escenarios:** `pueblo(parent, 'amanecer'|'dia'|'noche'|'lluvia')` = Macondo por capas `{cielo, lejos, suelo, rio, casas, arbol,
brillo, nubes}`; `casaBarro`, `macondo` (el árbol *Cavanillesia*), `banano`, `begonias`.

**Objetos:** `libro(parent, {x, y, k, abierto, tapa, hoja})` con `.pop` (desplegable) y `abrir/pasar/cerrar(tl, t, d)`;
`paquete({mitad:'1'|'2'|null, k})`, `balanza`, `antebrazo` (brazo suelto que entra a cuadro), `maquina` (clases `mq-carro`,
`mq-papel`, `mq-tecla`), `locomotora`, `vagon` (ventanas huecas: pon los pasajeros detrás), `iman`, `maleta`, `olla`,
`taburete`, `pescadito`, `sabana`, `hojaParaguas`.

**`etiqueta(parent, texto, 'novela'|'real', y = 340)`**: rótulo fijo que separa ficción (verde, redondeado) de realidad (papel, recto).

**Cambios a piezas viejas:** en `A.expresion` las cejas giraban al revés y 'preocupacion' se veía brava: ahora sube la punta
interior. Con `ojosVivos` de lado, la nariz va entre los dos ojos y no encima de uno. La sombra de los pies (`.pj-sombra`) subió 13 px para que toque los zapatos. Los proyectos 01 a 03
tienen su propia copia de `ucc.js` y no cambian.

## Elenco usado en 04-cien-anos
- García Márquez y Mercedes (caricatura): correo, tren, casa de México, pantalla partida (1, 7, 8 y 9).
- José Arcadio y Úrsula, el fantasma de Prudencio, Melquíades (chaleco, sombrero negro, imán), los Aurelianos, el coronel
  (chaqueta verde, bigote; hace pescaditos de oro) y Remedios (vestido blanco con cinta, ojos cerrados) (3 a 6 y 10).

## Añadido en 05-origen-guerrillas

Todo en `canal/lib/ucc.js` (sección "05-origen-guerrillas"); `UCC.poner(parent, svg, x, yBase, escala, z)` para colocar los SVG.

- `persona({ sombrero: 'fieltro' })`: sombrero de fieltro urbano (años 40-60), ala + copa con pellizco + cinta.
- `gaitan(parent, o)`: preset de persona para Jorge Eliécer Gaitán (piel morena, pelo engominado hacia atrás, bigote fino, vestido oscuro de tres piezas, pañuelo). Sin rostro realista; mirada a media altura (ojos scaleY .72: si se anima parpadeo, volver a .72, no a 1).
- `politico()`: 220×560, político del Frente Nacional de perfil, sin rostro (cabeza en sombra), fieltro y vestido gris. Clases `po-brazo` (svgOrigin '104 160'), `po-ante` ('104 248'), `po-cab` ('108 128'). Espejo: `svg.style.transform='scaleX(-1)'`.
- Objetos: `radio()` (rd-dial, rd-halo, rd-aguja), `vela()`, `velita()` (20×44), `lampara()` (asa en 20,3; usar con `enMano`), `sombreroColgado()`, `paraguas()`, `urna()`, `televisor()` (tv-pantalla, tv-lineas), `calendario(parent,{x,y,w,z}).poner(tl,t,d,m,a)`, `mesaFirma({texto})` (mf-firma), `sillaPresidencial()`, `balanzaAntigua()` (bz2-brazo/platoI/platoD), `ficha('radio'|'cerca'|'isla')`.
- Paisaje: `palmaCera({h,sil,seed,tronco,hoja})`, `moriche()`, `rancho({w,pared,barro,paja,puerta,luz,seed})`, `cercaGuadua()`, `cercaAlambre()` (alambre de púas), `fachada({w,pisos,color,piedra,balcon,luz})` (republicana de ladrillo), `tranvia()` (Bogotá 1948), `jineteLlanero()` (silueta, sin armas), `mirla()`.
- Mapas: `GEO` (lat/lon aproximados a mano: Colombia, ríos, cordilleras, Antillas, tierra firme; `GEO.lugares`), `proy({lon0,lat0,x0,y0,k})`, `geoD`, `geoCurva`, `enPoligono`, `mapaColombia({P,...})`, `mapaCaribe({P,...})`. Contornos aproximados: sirven para ubicar, no para cartografía exacta.
- `velo(root,{desde,hasta,fuerza,color})`: degradado oscuro arriba para leer rótulos sobre fondos claros.

Elenco 05: Gaitán (balcón, s02), políticos del Frente Nacional (s04, sin rostro), campesinos de espaldas con ruana y aguadeño (s03, s04, s09), llaneros a caballo en silueta (s03), multitud bogotana de 1948 de espaldas (s02).

## Añadido en 06-izquierda-derecha

Todo en `canal/lib/ucc.js` (sección "06-izquierda-derecha").

- `LADOS`: ocre (izquierda) y verde petróleo (derecha) con la misma luminosidad y croma; `izqPlaca`/`derPlaca` para fondos de texto crema. Rojo y azul solo para liberal y conservador.
- `silla({w, cuero, madera})`: silla frailera de madera y cuero (200×320, patas en y=316), hilo visual del video. `sillaArriba(color, w)`: la misma, chiquita, para contar de a cien.
- `decimononico(parent, o)`: persona de 1828-1849 con casaca o levita (`casaca`, `faldon`), cuello alto, solapas y corbatín (`p.lazo`). `persona({sombrero:'copa'})`: sombrero de copa.
- `diputado({tipo:'noble'|'clero'|'tercero', espejo})`: busto sentado de 1789, `dp-cab` gira en '55 70'.
- `loro()`: Amazona en percha; `lo-cab` gira en '66 46' (voltear con `tl.set` de scaleX).
- `patio(parent)` y `mesaDomingo(parent, tl, {dur, vapor})`: patio con mesa, olla, tía, tío y dos loros, en espejo alrededor de x=540.

**Lecciones:** `poner()` escala desde '0 0': para girar o escalar con otro `transformOrigin`, anima `firstElementChild`, no el contenedor. En `A.mano`, `codo: -1` baja el codo si la mano va a la derecha del hombro y `1` si va a la izquierda.

Elenco 06: Rojas y Ospina (misma ropa, 1828), Caro (1849), diputados y presidente de la Asamblea (de espaldas), pasajeros y asistentes de los años 20 y 30, tía, tío y abuela genéricos, loros y garzas.

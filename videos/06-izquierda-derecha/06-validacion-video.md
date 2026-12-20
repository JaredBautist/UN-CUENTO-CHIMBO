# 06 — Validación del video (puerta B): izquierda y derecha en Colombia

**Vuelta 1.** Validado el 19 dic. 2026 sobre `proyecto/renders/proyecto_2026-12-19_17-47-40.mp4`. Lo comparé con `02-guion.md`, el PDF de Invamer, `tiempos.json`, `audio/subtitulos.json`, `audio/efectos.csv` y `audio/CREDITOS.md`. Miré el video entero a 2 cuadros por segundo, las transiciones a 30 y los movimientos entre 5 y 30. **No puedo oír el audio**: lo medí y lo transcribí.

VEREDICTO: APROBADO

**Obligatorios: ninguno.** Los textos, las cifras y la voz coinciden con el guion aprobado, y los dos lados reciben el mismo trato. **Opcionales: 6**, cinco de acabado y uno de licencias.

| # | problema | dónde (escena/segundo) | quién lo arregla | cómo |
|---|---|---|---|---|
| 1 | Opcional. **Dos sillas encimadas.** La silla que gira, de la escena 2, sigue dibujada delante de la silla nueva hasta que coinciden. | Paso de la 2 a la 3, 9,13–9,47 s | creador-visual | Mostrar una sola silla: ocultar la nueva hasta que la otra llegue a su puesto, o hacer que giren en el mismo punto. |
| 2 | Opcional. **El diputado que llega no es el que se sienta.** El que camina es de piel clara, con casaca gris; se borra en el pasillo y en la banca sale otro, de piel más oscura y túnica negra. Al subir, se le ve un trozo del cuerpo por debajo de la baranda durante unos 2 cuadros. | Escena 5, 22,87–23,10 s | creador-visual | Vestir al que camina igual que al sentado y recortar la figura por la baranda. Si se cambia el sentado, cambiar también su pareja de la izquierda para conservar el espejo. |
| 3 | Opcional. **La abuela tapa al tío.** Le cubre la cara unas décimas al pasar y después le tapa un brazo; a la tía no la tapa nunca. Es un cruce breve, pero es el único momento en que un lado se ve menos. | Escena 9, cara 50,4–50,7 s; brazo hasta unos 53 s | creador-visual | Que pase más abajo, con la cabeza por debajo de la cara del tío, o que se detenga en el centro. |
| 4 | Opcional. Los letreros IZQUIERDA y DERECHA pasan por detrás de «LIBERAL / CONSERVADOR» al caer y las letras se mezclan un instante. | Escena 4, unos 16,73 s (1 o 2 cuadros) | creador-visual | Que entren desde más abajo o que el título aparezca después. |
| 5 | Opcional. La luz verde petróleo enfría las caras de la derecha; la ocre deja naturales las de la izquierda. El brillo medido es igual, cambia el tono. | Escena 5, 23,8–28,8 s | creador-visual | Poner las dos luces detrás de los diputados, o bajar las dos por igual. |
| 6 | Opcional. **Licencias sin confirmar a mano.** `audio/bajar.py` consulta Freesound con un programa, y el coordinador indica que el sitio no lo permite. | Todo el audio | editor, con el usuario | No volver a usar el script. Abrir en el navegador las páginas de `CREDITOS.md` y confirmar que dicen CC0. |

## 1. Textos en pantalla (letra por letra contra el guion)

| escena | en pantalla | resultado |
|---|---|---|
| 1 | FUTUROS RIVALES EN LA MISMA CONSPIRACIÓN CONTRA BOLÍVAR · *Bogotá, 25 de septiembre de 1828* | Correcto. Se lee desde el cuadro 0 y sirve de miniatura. |
| 2 | EZEQUIEL ROJAS · MARIANO OSPINA · *mismo club: la Sociedad Filológica* · *cada uno tuvo un papel distinto esa noche* | Correcto. |
| 3 | PROGRAMA LIBERAL · 1848 · PROGRAMA CONSERVADOR · 1849 · *Ospina y José Eusebio Caro* · *donde no cedían: la religión (según Germán Colmenares)* | Correcto. |
| 4 | LIBERAL / CONSERVADOR ≠ IZQUIERDA / DERECHA · *siglo XIX: partidos, no estas etiquetas* | Correcto. |
| 5 | ASAMBLEA FRANCESA · 1789 · DERECHA: *a favor del veto absoluto* · IZQUIERDA: *en contra del veto absoluto* · *veto absoluto: tumbar una ley para siempre* | Correcto. |
| 6 | COLOMBIA · AÑOS 20 Y 30 (siglo XX) · IZQUIERDA Y DERECHA DENTRO DEL PARTIDO LIBERAL | Correcto. |
| 7 | IZQUIERDA: *igualdad · redistribución* · DERECHA: *orden · libertad económica* · *no todos piensan igual* | Correcto. |
| 8 | AFINIDAD POLÍTICA · MAYO DE 2026, cuatro cifras y ficha de cuatro líneas | Correcto. Ver la sección 3. |
| 9 | ¿Y EN SU CASA? · *cuéntenos con respeto* · SÍGANOS · Un Cuento Chimbo | Correcto. |

**Subtítulos:** el texto completo es igual a la narración. Solo cambia «1789» en cifras, que la voz dice en cinco palabras. Las tildes y los signos están bien. Desde la escena 4 todos van en crema, sin color para ningún lado.

## 2. Movimiento

- **Diputado (21–23 s):** camina más que corre, pero el paso es natural y no salta. Lo único raro es el final (punto 2).
- **Tía y tío (33,5–40 s):** los gestos son parejos y naturales. Son los mismos seis movimientos en espejo, con igual duración, postura y sonrisa. Cada cuchara roza apenas al loro de su lado y los loros miran a quien habla.
- **Abuela (50–53 s):** empuja la silla, la suelta y pasa de perfil a frente en un solo cuadro, hacia 51,3 s. Se entiende como un giro y no se ve roto.

## 3. Escena 8: encuesta

| grupo | cifra en pantalla | PDF de Invamer (p. 25) | sillas contadas |
|---|---|---|---|
| Izquierda | 28,2 % | 28,2 % | 28 |
| Centro | 18,5 % | 18,5 % | 19 |
| Derecha | 37,1 % | 37,1 % | 37 |
| Sin afinidad | 16,3 % | 16,3 % | 16 |

- Son 100 sillas. Centro más sin afinidad da 34,8 %, «casi treinta y cinco de cada cien».
- La ficha coincide con el PDF: 13 al 20 de mayo de 2026, 3.800 encuestas presenciales, 152 municipios, margen de diseño 3 %, confianza 95 %, Noticias Caracol y Blu Radio.
- Reduje el cuadro a 390 px de ancho, como un celular, y las cuatro líneas se leen. Están desde el primer cuadro de la escena.
- La imagen queda quieta de 46,97 a 49,67 s. Es la pausa de lectura que pide el guion, no un error.

## 4. Equilibrio

| qué | izquierda | derecha |
|---|---|---|
| Diputados en la escena 5 | 12 | 12 |
| Brillo de cada mitad al final de la escena 5 (de 0 a 255) | 112,3 | 111,5 |
| Fondo sonoro al nombrar cada lado en la escena 5 | -34,8 dB | -35,2 dB |
| Brillo en la escena 7, con cada uno hablando | 156 | 158 |
| Fondo sonoro en la escena 7 | -35,3 dB | -35,2 dB |

- Los letreros de los dos lados tienen el mismo tamaño y entran juntos en las escenas 4, 5 y 7. En la 8, los cuatro grupos entran a la vez con un solo golpe.
- **¿Pesa que la derecha se ilumine antes en la escena 5 (23,78 contra 27,23 s)? No.** La luz sigue a la voz, los dos letreros ya están en pantalla, la izquierda nunca se apaga y las dos terminan con el mismo brillo. En la escena 7 el orden se invierte.

## 5. Escenas 1 y 2

Nada sugiere que Rojas u Ospina intentaran matar a Bolívar. No hay puñales, palacio, ataque ni figura de Bolívar. Las sombras con capa pasan por fuera de la puerta, mientras los dos se quedan adentro, sorprendidos y con el mismo tamaño y ropa. Además, se lee «cada uno tuvo un papel distinto esa noche».

## 6. Personas vivas, logos, colores y políticas

- No vi personas vivas reconocibles, logos ni símbolos de partidos actuales.
- Rojo y azul solo marcan los partidos Liberal y Conservador. Izquierda va en ocre y derecha en verde petróleo.
- No hay violencia, llamados al voto ni ataques a un grupo. Como contenido político educativo, no veo conflicto con las normas de YouTube ni de TikTok revisadas en la puerta A. En TikTok no se debe pagar para promocionarlo.

## 7. Técnica y audio

- 1080×1920, 30 fps, 55,30 s, H.264 y AAC estéreo a 48 kHz. Volumen -14,0 LUFS y pico -1,5 dBTP. Coincide con la medición del coordinador.
- Los saltos salen solo en 5,27 · 8,87 · 14,80 · 19,23 · 28,80 · 31,17 · 33,33 · 40,50 · 49,67 s. No hay cuadros negros.
- **Voz:** la transcripción del mp4 tiene las 130 palabras del guion, en orden.
- **Voz contra fondo:** según la mezcla, la voz supera al fondo en todas las palabras, con una mediana de 14 dB. La más justa es «derecha.» (18,5 s), con 5 dB, y la transcripción la reconoció.
- **Créditos:** los 21 efectos de `efectos.csv` y los 29 sonidos de instrumentos que carga `musica.py` están en `CREDITOS.md`. No falta ni sobra ninguno.

## 8. Lo que no pude comprobar

- Cómo suena: naturalidad de la voz, gusto de la música y pronunciación de «Invamer». Conviene oírlo una vez con audífonos y otra en el celular.
- Las licencias en las páginas de Freesound. No las abrí.
- La lectura en un teléfono real con los botones de cada aplicación encima.
- Si el día de publicar ya hay una encuesta más nueva. El video dice «mayo de 2026», así que el dato sigue siendo cierto, pero puede verse viejo.
- Si la Ley 2494 de encuestas obliga también a un canal personal. La ficha está en pantalla por precaución.

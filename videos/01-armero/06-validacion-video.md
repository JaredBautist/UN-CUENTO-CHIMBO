# 06 — Validación del video (puerta B): Armero

Fecha: 2026-12-10 · Validador · Segunda pasada (vuelta 2 de 3)
Render revisado: `proyecto/renders/proyecto_2026-12-10_22-19-56.mp4`. Se compara con el render anterior `proyecto_2026-12-10_22-13-04.mp4`.

VEREDICTO: APROBADO

## Segunda pasada

| # | problema de la 1.ª pasada | estado | comprobación (cuadros del mp4 nuevo) |
|---|---|---|---|
| 1 | Luna llena en la escena 8 | ✅ resuelto | Revisé los cuadros de 31,0, 32,5, 34,0 y 35,0 s. Ya no hay luna. El cielo está cerrado y plomizo, con lluvia y un relámpago, y los faroles se apagan. La ola de lodo sigue abstracta, sin personas ni objetos. |
| 2 | Mapa con Mariquita y Ambalema invertidas | ✅ resuelto | Revisé los cuadros de 15,5 y 16,5 s. Mariquita queda arriba a la derecha (norte) y Ambalema debajo de Armero (sur). La mancha de "zona de lodo" sobre ARMERO y el rótulo 7 DE OCTUBRE DE 1985 siguen bien. |
| 3 | Rótulo del glaciar difícil de leer | ✅ resuelto | Revisé los cuadros de 25,5 y 26,5 s. Detrás de "~10 % DEL GLACIAR / se derritió" hay un velo oscuro y los hilos de agua ya no cruzan las letras. Se lee bien. |
| 4 | "13" y "16" sin confirmar al oído | ⏳ pendiente del usuario, no bloquea | Según el coordinador, "el trece de noviembre" dura unos 1,0 s y "el dieciséis de noviembre" unos 1,36 s, lo que es consistente con habla normal. El usuario lo confirma al escuchar. |

### Técnica (repetida en el mp4 nuevo)
- **Formato:** ✅ 1080×1920, H.264, 30 fps, 58,0 s. Audio AAC 48 kHz estéreo de 58,0 s.
- **Cuadros negros y congelados:** ✅ `blackdetect` (≥ 0,2 s) y `freezedetect` (≥ 1 s) no encontraron nada.
- **Loudness:** ✅ −14,0 LUFS integrado, true peak −1,4 dBTP, LRA 2,4 LU.

### Escenas que no se tocaron (render anterior vs. nuevo)
- **Video:** comparé con PSNR el render viejo y el nuevo, por tramos.
  - Escenas 1–3 (0–11,6 s): 50,4 dB en promedio.
  - Inicio de la escena 4 (11,6–14 s): 50,2 dB.
  - Escena 5: 49,5 dB.
  - Inicio de la escena 6: 53,9 dB.
  - Escenas 9–12 (35,5–58 s): 49,9 dB.

  Por encima de unos 45 dB solo hay ruido de codificación, así que esas escenas son visualmente idénticas.
- **Escena 7:** sus cuadros son idénticos (PSNR infinito), salvo el último cuadro (~30,7 s), que es el empalme con la escena 8 corregida. Es esperado.
- **Audio:** ✅ la pista decodificada es **idéntica bit a bit** a la del render anterior. La voz, la música, los SFX y la mezcla no cambiaron.
- **Subtítulos:** quedan igual. El resto de la primera pasada sigue vigente: primer cuadro y miniatura, época, sensibilidad (Omayra simbólica, lodo abstracto), subtítulos y zona segura.

### Riesgos que siguen abiertos (no bloquean; son para el publicador y el usuario)
- ⚠️ **Crédito CC BY obligatorio** en YOUTUBE.md y TIKTOK.md: `"Cicada" by Exomène (freesound.org), CC BY 3.0`.
- ⚠️ **Catálogo de audio de HeyGen:** la música bgm_002 y varios SFX vienen de ahí, y no está confirmado que el plan Free permita uso monetizado en YouTube y TikTok. Esto lo decide el usuario.
- **Título de publicación:** usar "la alerta que no llegó **a tiempo**", como se indicó en la puerta A.

---

# Primera pasada (histórico) — render `proyecto_2026-12-10_22-13-04.mp4`

VEREDICTO de la 1.ª pasada: CAMBIOS (4 problemas; los puntos 1–3 se resolvieron arriba y el 4 queda pendiente del usuario)

## Problemas

| # | problema | dónde (escena/segundo) | quién lo arregla | cómo |
|---|---|---|---|---|
| 1 | **Luna llena en la noche del 13 de noviembre.** Esa noche la luna tenía ~1,2 días: era casi luna nueva (se calculó desde la luna nueva de referencia del 6-ene-2000 con el mes sinódico de 29,53 días). Un creciente tan fino se pone poco después del atardecer, así que a las 11:30 p. m. no había luna. Además, el guion y la investigación hablan de tormenta, lluvia y ceniza, y el cuadro muestra un cielo con luna brillante y nubes sueltas mientras llueve. | Escena 8 (≈30,7–35,5 s); se ve a los 30, 32 y 34 s | creador-visual | Quitar la luna. Poner un cielo cerrado, plomizo y casi negro, con lluvia, y quizás un relámpago lejano como única luz. La luz debe venir de los faroles que se apagan. |
| 2 | **Mapa geográficamente invertido.** Con el volcán al noroeste (arriba a la izquierda), Mariquita sale *debajo* de Armero y Ambalema *arriba a la derecha*. En la realidad, Mariquita está al **norte** de Armero (~5,20° N) y Ambalema al **sur/sureste** (~4,78° N). Armero está en ~4,96° N. | Escena 4 (≈14–16,9 s) | creador-visual | Intercambiar Mariquita y Ambalema, o poner solo ARMERO y el volcán. El rótulo "zona de lodo", la mancha sobre ARMERO y el 7 DE OCTUBRE DE 1985 están bien. |
| 3 | **El título "~10 % DEL GLACIAR / se derritió" se lee mal.** Las líneas de agua que bajan del glaciar cruzan las letras, y el "se derritió" en cursiva pequeña casi se pierde. | Escena 6 (≈25–27 s) | creador-visual | Mantener los hilos de agua fuera de la caja del título, o ponerle al texto una sombra o banda oscura como la de los otros rótulos. |
| 4 | **Sin verificar al oído: los números "13" y "16".** La alineación de la voz les da 0,11 s y 0,14 s. Es muy poco para "trece" (~0,3 s) y casi imposible para "dieciséis" (~0,5 s). Puede que la alineación esté mal medida, pero también puede que el TTS los haya leído raro o comido. No hay transcriptor instalado para confirmarlo. | Escena 5 (17,05–17,6 s) y escena 10 (42,9–43,5 s) | editor | Escuchar esos dos tramos. Si no se oye claro "trece" o "dieciséis", regenerar solo esas frases con el número escrito en letras en el texto del TTS ("El trece de noviembre…", "Murió el dieciséis de noviembre"). Los subtítulos pueden seguir con número. |

## Checklist

### Técnica (ffprobe / ffmpeg)
- **Video:** ✅ 1080×1920, H.264, 30 fps.
- **Duración:** ✅ 58,0 s, dentro del máximo de 60 s.
- **Audio:** ✅ AAC 48 kHz estéreo, 58,0 s. Está alineado con el video.
- **Cuadros negros:** ✅ `blackdetect` (d ≥ 0,2 s) no encontró ninguno. Los fundidos de las escenas 8 y 9 son breves y van a velas o lodo, no a negro sostenido.
- **Cuadros congelados:** ✅ `freezedetect` (≥ 1 s) no encontró ninguno. Todas las escenas tienen movimiento.
- **Loudness:** ✅ −14,0 LUFS integrado, true peak −1,4 dBTP y LRA 2,4 LU, dentro del objetivo (−14 LUFS, ≤ −1 dBTP).
- **Final:** la voz termina en 53,6 s y hay silencio desde 56,9 s, que es la cola del piano. Es intencional.

### Visual (cuadros cada 2 s, de 0 a 56 s, más cuadros clave a los 15, 15,9, 28,8, 29,6, 30,4, 37, 39,5, 43,5, 43,9 y 44,3 s)
- **Primer cuadro y miniatura:** ✅ "CONSTRUIDO SOBRE OTRA TRAGEDIA" se lee grande, con el corte de tierra y la capa de 1845. Funciona como miniatura y no tiene subtítulo encima.
- **Época:**
  - ✅ Casas de teja de barro en colores pastel, rejas, iglesia blanca y ceiba.
  - ✅ Sombreros de paja, camisas de cuadros y de manga corta, vestido de bolitas.
  - ✅ Niño con camisa blanca y pantalón azul, radio de transistores, camión de estacas con algodón.
  - ✅ Reloj de péndulo, radioteléfono naranja de la Defensa Civil, y rescatistas de la Cruz Roja, la Defensa Civil y militares en verde oliva.
  - No encontré objetos modernos.
- **Paisaje:**
  - ✅ Algodonales y valle cálido; frailejones en el plano de los vulcanólogos, que es páramo y está bien.
  - ✅ Nevado con casquete y sin ríos de lava.
  - ✅ Armero hoy: ruinas con árboles adentro, cruces blancas y azules, la gran cruz y el nevado al fondo.
  - ❌ La luna (punto 1) y el mapa (punto 2).
- **Helicóptero:** la silueta es la de un helicóptero ligero; el guion pedía un UH-1 "Huey". A ese tamaño no se nota y no bloquea.
- **Texto en pantalla:** ✅ Los rótulos (1845, Lagunilla, CIUDAD BLANCA, 7 DE OCTUBRE DE 1985, QUÉDENSE EN CASA, NO FUE LAVA, AL MENOS 2 HORAS, 11:30 P. M., MÁS DE 23.000, OMAYRA SÁNCHEZ · 13 años, CAMPOSANTO, 1988, ¿CONOCÍAS ESTA HISTORIA?) coinciden con el guion aprobado y se leen bien, salvo el punto 3. A los 4 s, la etiqueta "Nevado del Ruiz" queda cruzada por el río; es menor y no bloquea.
- **Sin elementos rotos ni cortados:** ✅ Los subtítulos animan palabra por palabra: la siguiente palabra se ve tenue antes de su momento. Es intencional y no es un error.
- **Sensibilidad:** ✅
  - **Lodo (escena 8):** es una masa marrón abstracta que cubre los techos. No hay personas, cuerpos ni objetos domésticos.
  - **Cifra (escena 9):** velas sobre negro, sin personas.
  - **Omayra (escena 10):** solo hay una flor blanca sobre pasto seco, con rescatistas a lo lejos entre neblina y el helicóptero en silueta. No hay niña, agua, escombros ni manos, y nada recuerda el encuadre de Fournier.
  - **Técnicos (escena 4):** sin rostros identificables.
  - **Escena 7:** ya no hay oficina vacía ni teléfono sin contestar. Hay un poste con cable y una radio con estática.

### Audio
- **La voz y el guion:** ✅ Las 141 palabras de la alineación de la voz (`canal/voces/completa-ignacio-narrador.words.json`) coinciden una a una con la narración aprobada en `02-guion.md`. La duración de "1845" (1,64 s) es coherente con decirlo completo. Quedan pendientes el "13" y el "16" (punto 4).
- **Música bajo la voz:** ✅ Según `audio/plan-audio.md`, la voz queda entre +11 y +25 dB sobre la cama, unos 20 LU sobre la música. La música se baja a −34 dB en las velas.
- **SFX:** ✅ Están alineados a la alineación de la voz y a `tiempos.json`, y coinciden con lo que se ve:
  - escena 7: tictac, estática y chispazo;
  - escena 8: zumbido que se apaga y rugido;
  - escena 10: hélices;
  - escena 11: chicharras.
  No pude escucharlo: lo verifiqué por tiempos, no de oído.

### Subtítulos (`audio/subtitulos.json` vs. `02-guion.md`)
- **Ortografía:** ✅ El texto es idéntico al guion, tildes incluidas: construido, había, río, creció, algodón, volcán, cayó, erupción, derritió, llegó, Sánchez, resistió, Murió, prevención. La única diferencia es "veintitrés mil", que en el subtítulo aparece como "23.000"; está bien y coincide con el rótulo.
- **Bloques:** ✅ 47 bloques sin solapes, de 28 caracteres como máximo, entre 0,30 y 53,37 s.
- **Sincronía:** ✅ Los tiempos salen de la misma alineación que la voz.
- **Zona segura:** ✅ Los subtítulos van en y = 1020–1260 px, centrados, lejos de la barra inferior y de los botones laterales de TikTok y Shorts. Los títulos van hacia y ≈ 380 px.

### Derechos (son riesgos, no bloqueos)
- ⚠️ **CC BY 3.0 obligatorio:** las chicharras (sfx_042, "Cicada" by Exomène, Freesound #317472) suenan en la escena 11. El **publicador** tiene que poner en YOUTUBE.md y TIKTOK.md: `"Cicada" by Exomène (freesound.org), CC BY 3.0`.
- ⚠️ **Catálogo de audio de HeyGen sin licencia confirmada:** la música bgm_002 y varios SFX vienen de ahí. No se ha confirmado que el plan Free permita uso monetizado en YouTube y TikTok. Si el usuario no lo confirma, el editor puede cambiar esas pistas por equivalentes CC0. Esta decisión le toca al usuario.
- ✅ Los SFX CC0 (Freesound/Openverse) no requieren crédito.
- ✅ No hay imágenes, video ni fragmentos de terceros: todo está construido en HyperFrames. No se recrea la foto de Fournier.

## Para la siguiente vuelta
Solo hay que corregir las escenas 4, 6 y 8 (creador-visual) y revisar los dos números al oído (editor). Hay que volver a renderizar y pasar otra vez por la puerta B. No hace falta regenerar toda la voz ni rehacer la mezcla, salvo que el punto 4 lo pida.

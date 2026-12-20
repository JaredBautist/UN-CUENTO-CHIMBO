# 06 — Validación del video (puerta B): el origen de la arepa

Fecha: 2026-12-12 · Validador · Segunda pasada sobre `proyecto/renders/proyecto_2026-12-12_13-44-44.mp4` (render con 1 worker, sin GPU, captura por screenshot).

VEREDICTO: APROBADO

## Segunda pasada (vuelta 2 de 3)

| # | problema de la 1.ª pasada | estado | comprobación |
|---|---|---|---|
| 1 | Cuadros rotos de render | ✅ resuelto | Repetí el detector `scene` con un umbral más fino que antes (0,04 en vez de 0,06). Los picos fuertes son solo los 8 cortes de escena (6,23 · 10,47 · 13,80 · 19,57 · 29,43 · 36,60 · 43,53 · 54,00). Los picos débiles (0,04–0,08) caen en 47,5–47,7, 49,6–49,8 y 51,9–52,0, que son los barridos con desenfoque entre las viñetas de la esc. 8. Miré **cuadro a cuadro** todos los tiempos donde antes había destellos (1,55–1,65 · 4,45–4,55 · 4,90–4,97 · 13,79–14,00 · 15,30–15,36 · 18,57–18,65 · 45,24–45,30 · 47,40–47,70 · 49,60–50,45 · 51,38–52,05 · 58,37–58,43), más una hoja cada 2 s de todo el video. No hay ningún parche, duplicado ni figura despedazada. |
| 2 | Palabras encimadas en los subtítulos | ✅ resuelto | La palabra clave ahora salta en vertical. "la santandereana," (49,7–50,4) y "la costeña," (52,0–52,2) quedan con su espacio en todos los cuadros. |
| 3 | Nota "decenas de variedades" sin contraste | ✅ resuelto | Ahora va sobre una placa oscura translúcida, encima de la viga, en dos líneas parejas ("decenas de variedades, / según quién cuente"). Se lee bien a tamaño de celular. |
| menor | Las arepas tapaban la cara del fraile | ✅ resuelto | En la esc. 9 el fraile queda arriba y al centro, con la cara visible detrás del grupo. |

**Lo que repetí:**
- **ffprobe:** 1080×1920, h264, 30 fps, **59,7 s**, con audio AAC 48 kHz estéreo.
- **blackdetect / freezedetect:** sin tramos negros ni congelados.
- **Loudness:** −14,1 LUFS integrado, −1,3 dBTP de pico, LRA 3,2 LU.

**No se rompió nada:**
- Primer cuadro como miniatura: igual.
- Marcador: COL ½ – VEN 0 → ½–½.
- Personajes: los indígenas siguen opacos y sin oro, la matrona sin traje de palenquera, el caballo sano y nadie con pelo que parezca barba.
- Textos: nunca más de dos a la vez.
- Subtítulos: dentro de la zona segura y sin tapar caras.
- Audio: igual que en la primera pasada (misma mezcla y misma medición).

---

# Primera pasada (histórico) — render `proyecto_2026-12-12_13-36-27.mp4`

VEREDICTO de la 1.ª pasada: CAMBIOS (3 problemas, todos resueltos arriba)

## Problemas

| # | problema | dónde (segundo) | quién lo arregla | cómo |
|---|---|---|---|---|
| 1 | **Cuadros rotos de render (bloquea).** Son cuadros de 1 a 3 frames con parches rectangulares de otra parte de la escena encima: copias desplazadas, la escena repetida en franjas, el subtítulo duplicado, figuras despedazadas. No es una transición de diseño: aparece a mitad de escena y se ve como un parpadeo o un error de codificación. Los encontré con el filtro `scene` de ffmpeg y los revisé cuadro a cuadro. | **1,60** (caballo, gancho) · **4,50** y **4,93** (caballo) · **13,80–13,97** (dos cuadros con la escena muisca duplicada y "Mucho" repetido) · **15,33** y **18,60** (muiscas, título duplicado) · **45,27** (arriero, "lo suyo" duplicado) · **47,43–47,67** (paisa→boyacense, varios) · **49,97–50,43** (santandereana repetida 2–3 veces en vertical, 6 cuadros) · **51,40–51,83** (santandereana) · **53,13** (DE HUEVO) · **58,40** (cierre: personajes despedazados en el plano del nombre del canal) | editor (render) · creador-visual si persiste | Volver a renderizar. Primero con la misma composición y menos paralelismo o un solo worker (`hf render` con workers/concurrency en 1, si la opción existe). Esto apunta a cuadros capturados antes de que la escena terminara de pintar, o a capas con transform o `will-change` grandes. Si sigue pasando, el creador-visual revisa esas escenas: capas que entran con transform o clip, o elementos clonados en las viñetas de la esc. 8. Para comprobar: `ffmpeg -i <mp4> -vf "scale=270:480,select='gt(scene,0.06)',metadata=print" -an -f null -` no debe dar picos fuera de los cortes de escena (6,23 · 10,47 · 13,80 · 19,57 · 29,43 · 36,60 · 43,53, más los barridos de la esc. 8), y los picos que salgan hay que mirarlos. |
| 2 | **Palabras de subtítulo encimadas.** En la animación de entrada de la palabra clave, "la" queda montado sobre la palabra siguiente: se lee "lasantandereana," y "lacosteña," durante ~0,2–0,3 s. | 49,8–50,1 · 52,0–52,2 (también un poco "la boyacense" en 47,5) | editor | Que la palabra clave crezca desde su propio centro sin invadir el espacio de la anterior: `transform-origin: center` y espacio fijo (margen o `gap`), o un `scale` de entrada menor. |
| 3 | **Nota "decenas de variedades, según quién cuente" con poco contraste.** EB Garamond itálica crema sobre cielo amarillo pálido y sol, cruzada por la viga del techo. Además, la palabra "cuente" queda huérfana en otra línea. Se lee a tamaño real, pero en un celular apenas se distingue. | 51,5–54,0 (esc. 8d) | creador-visual | Darle sombra más fuerte o una placa oscura suave detrás, subirla por encima de la viga y hacerla un poco más ancha (o con letra más pequeña) para que quepa en una línea o en dos líneas parejas. |

## Checklist

**Técnica**
- ✅ 1080×1920, h264, 30 fps, **59,7 s** (≤ 60), con audio AAC 48 kHz estéreo.
- ✅ `blackdetect` (d=0,1, pix_th=0,10): ningún tramo negro. `freezedetect` (n=0,003, d=1,5 y n=0,001, d=0,8): ningún congelado.
- ❌ Saltos: cuadros rotos sueltos (problema 1).
- ✅ Loudness (ebur128 sobre el mp4): **−14,1 LUFS integrado, true peak −1,3 dBTP**, LRA 3,2 LU.

**Visual** (cuadros cada 2 s, cuadro a cuadro en las transiciones y en cada pico de `scene`)
- ✅ **Primer cuadro como miniatura:** caballo con arepitas, LAS BALAS SE VOLVIERON AREPAS y la nota de 1561/1627 legible, sin subtítulo encima. Funciona.
- ✅ **Caballo sano:** sin heridas ni sangre, con montura (bando del Rey), siluetas de jinetes a lo lejos y cardones semiáridos.
- ✅ **Pelo y barba:** revisé de cerca a los muiscas, la habitante del Sinú, el cumanagoto, la boyacense (trenzas) y la matrona. Ninguno tiene pelo que parezca barba. El único con vello facial es el arriero, con bigote a propósito.
- ✅ **Indígenas:** opacos y con color sólido en la esc. 7. El único momento translúcido es el fundido corto hacia la arepa en "EMPATE" (≈ 42 s), y es una transición, no un estado. Sin oro: la habitante del Sinú no lleva nariguera, y el tupo de la muisca es un prendedor pequeño y claro. El cumanagoto lleva paño de algodón, sin plumas ni pintura. No se mezclan los pueblos de costa con los del altiplano.
- ✅ **Matrona de Luruaco:** blusa de bolitas, falda rosada y delantal, sin pañolón ni ponchera. No es traje de palenquera. Caldero, vía y enramada correctos.
- ✅ **Marcador:** COL 0 → COL ½ – VEN 0 (esc. 5) → COL ½ – VEN ½ (esc. 6–7). El mapita de Venezuela no suma. Las dos banderas se distinguen por las estrellas de la venezolana y por los rótulos COL/VEN.
- ✅ **Nunca más de dos textos a la vez** (sin contar subtítulos). Esc. 2: COMPARÓ LAS BALAS CON AREPAS + *Noticias historiales, 1627*; el texto de Acosta no aparece, y está bien quitarlo. Esc. 5: nombre o flecha + marcador. Esc. 6: EREPA = MAÍZ + nota o marcador. Esc. 8d: DE HUEVO + nota.
- ✅ **Anacronismos:** el fraile lleva hábito pardo con cordón y libro con ſ larga. Los muiscas tienen bohío cónico, piedra sin patas, budare en tres piedras y curí. El Sinú tiene garzas, babilla y casas de palma. El arriero lleva aguadeño, carriel y mula cargada, en montaña cafetera. La boyacense tiene ruana, sombrero de paja, niebla y casa de tapia. Santander tiene fogón de leña y bahareque encalado. No hay ningún objeto fuera de época en las escenas precolombinas ni coloniales.
- ✅ **Subtítulos sin tapar caras:** van entre y ≈ 730 y 1100, según la escena, dentro de la zona segura de Shorts y TikTok. El más cercano a una cara es "usó arepas." (esc. 2), que queda al lado de la cabeza del fraile sin tocarla.
- Nota menor (no bloquea): en el brindis final (≈ 56 s) las arepas levantadas tapan casi toda la cara del fraile, que asoma detrás.

**Audio**
- ✅ La voz dice exactamente el `02-guion.md` vigente: `voz-diego.words.json` coincide palabra por palabra con la tabla de escenas, incluida la versión recortada ("para explicarlo usó arepas", "el maíz, después", "en Venezuela, igualito", "Cuéntame en los comentarios"). La velocidad 1.05 es una decisión ya tomada.
- ✅ Según `plan-audio.md`, la música queda ~18 LU bajo la voz y la voz gana a la cama por +11,5 dB en el peor caso (el gancho). Los SFX están alineados con las palabras: el plop en 5,10 con "hechas arepas", los dings de medio punto después de "Medio:" y en 34,91, el silbato en "Empate". No escuché el audio; lo comprobé con las mediciones y los tiempos.

**Subtítulos** (`audio/subtitulos.json`, 48 bloques)
- ✅ La ortografía coincide con el guion: tildes en Según, llamó, Córdoba, llegó, cumanagoto, Ningún, país, inventó, región, chicharrón, costeña, Cuéntame; puntos suspensivos en "Empate…"; signos de apertura en ¿Punto…? y ¿Y el nombre?. Sin errores.
- ✅ Sincronía: los bloques siguen los tiempos de `voz-diego.words.json`.
- ❌ Palabras encimadas en la animación (problema 2).

**Derechos**
- ✅ Según `plan-audio.md` y `.media/manifest.jsonl`, toda la música y los SFX son Freesound **CC0** (verificado en la API de Openverse), con autor e id de cada archivo. La voz es HeyGen TTS de la cuenta del usuario. Las imágenes están hechas en HyperFrames, sin stock. La cita de Simón (1627) es de dominio público.

## Para la siguiente vuelta

Volver a renderizar (problema 1) y corregir los problemas 2 y 3. En la nueva validación repito `scene`, `blackdetect`, `freezedetect` y loudness, y miro cuadro a cuadro los momentos de arriba.

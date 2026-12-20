# 03 — Validación del guion (puerta A): Armero

Fecha: 2026-12-10 · Validador · Segunda pasada sobre `02-guion.md` revisado.

VEREDICTO: APROBADO

## Segunda pasada (vuelta 2 de 3)

| # | problema de la 1.ª pasada | estado | comprobación |
|---|---|---|---|
| 1 | No cabía en 60 s | ✅ resuelto | Son 141 palabras escritas y 145 leídas ("1845" se dice con 5 palabras). Da ~52–56 s de voz a 2,6–2,8 palabras/s y ~56–60 s con pausas. |
| 2 | La nota decía "acelerar la voz" | ✅ resuelto | Ahora dice: "No se acelera la voz: si no cabe, se recorta el texto." |
| 3 | 11:30 pegado al apagón | ✅ resuelto | "Hacia las once y media, a oscuras, el lodo sepultó la mayor parte del pueblo." |
| 4 | "La alerta no llegó" | ✅ resuelto | "La alerta no llegó a tiempo." |
| 5 | Teléfono en una oficina vacía | ✅ resuelto | Ahora es un cable caído por la tormenta y una radio con estática. Se dejó explícito: "Sin oficinas vacías ni personas que no contestan". |
| 6 | Llamado a seguir el canal atado a la memoria | ✅ resuelto | La voz cierra con la lección. "¿CONOCÍAS ESTA HISTORIA?" y el nombre del canal van solo en pantalla. |

No se rompió nada:
- **Datos:** cada frase nueva sigue respaldada por `01-investigacion.md` y por la verificación web de abajo. El 7 de octubre, el año 1985 y el año 1988 pasaron a la pantalla y siguen siendo correctos.
- **Tono:** se mantiene sin morbo y sin culpables. Las guardas visuales de Omayra, el lodo y los técnicos quedaron escritas dentro de las escenas 4, 8 y 10.
- **Gancho:** sigue en el segundo 0.
- **Ritmo:** hay giros cada 3–7 s.

Notas que no bloquean:
- **Editor:** los tiempos por escena son aproximados. La escena 2 tiene 15 palabras leídas en 4 s y no cabe así. El total sí cabe, porque la escena 12 tiene holgura. Los cortes de escena tienen que seguir la voz real, no la tabla. Si el TTS final pasa de 60 s, vuelve al guionista para recortar texto.
- **Publicador:** el título de trabajo "la alerta que no llegó" sigue siendo absoluto, el mismo problema del punto 4. Para publicar, usar "la alerta que no llegó a tiempo".
- **Guionista (documento, no afecta el video):** la sección 4 todavía dice "pasadas las nueve de la noche" y "llevaba un año dando señales". La narración real dice "pasadas las nueve" y "hacía un año que el volcán avisaba".

---

# Primera pasada (histórico)

VEREDICTO de la 1.ª pasada: CAMBIOS (6 problemas, todos resueltos arriba)

## Problemas

| # | problema | dónde (escena/segundo) | quién lo arregla | cómo |
|---|---|---|---|---|
| 1 | **No cabe en 60 s.** Son 160 palabras escritas, pero leídas son **168**, porque "1845" y "1985" se dicen con 5 palabras cada una. A 2,6–2,8 palabras/s eso da 60,0–64,6 s solo de voz. Hay que sumar unos 3,5–4,5 s de pausas entre las 12 escenas y el silencio de la escena 9. Total estimado: **~64–69 s**. | Todo el guion | guionista | Bajar a **≤ 145 palabras leídas**. La propuesta concreta está abajo: tiene 145 palabras leídas, da ~52–56 s de voz y ~56–60 s con pausas. |
| 2 | La nota de tiempos dice "acelerar ligeramente" si pasa de 60 s. Eso contradice `canal/estilo.md`, que pide una voz grave y pausada. Acortar solo las pausas no alcanza para recuperar 5–9 s. | Nota bajo la tabla y sección 5 | guionista | Quitar la opción de acelerar. Se arregla recortando el texto (punto 1), no la voz. |
| 3 | **La hora de las 11:30 está pegada al hecho equivocado.** El guion dice "Hacia las once y media se fue la luz". Según la investigación, la luz se fue *poco antes* de las 11:30 y lo que llegó *hacia las once y media* fue el lodo. La investigación pide decirlo así: "hacia las once y media, el lodo llegó a Armero". | Escena 8 (34–41 s) | guionista | "Hacia las once y media, a oscuras, el lodo sepultó la mayor parte del pueblo." El rótulo "11:30 P. M. (aprox.)" se puede quedar. |
| 4 | "La alerta no llegó" es absoluto. El SGC habla de que la información no llegó *a tiempo*, y hubo intentos parciales: el comité de emergencia y la orden de la Cruz Roja (⚠️). Así dicho, se puede leer como que nadie avisó nada. | Escena 7 (30–34 s) | guionista | "La alerta no llegó a tiempo." |
| 5 | **Insinúa culpables.** El teléfono "suena sin que nadie conteste en una oficina vacía" sugiere funcionarios ausentes o negligentes. Es el mismo eco de la historia del billar que la investigación descarta, y la llamada de las 9:45 es de una sola fuente (⚠️). El brief pide no culpar sin una fuente sólida. | Escena 7, visual | guionista + creador-visual | Mostrar una **falla de comunicación**, que sí está documentada: un poste o cable caído por la tormenta, un radioteléfono con estática o una línea que se corta. Sin oficina vacía y sin personas que "no contestan". |
| 6 | El cierre "Para no olvidar, sigue el canal" ata la memoria de las víctimas a pedir seguidores. Con el pedido de "cuidado con tocar fibras", suena a usar la tragedia para el llamado a seguir el canal. | Escena 12 (55–60 s) | guionista | La voz cierra con "Una alerta solo salva si llega a tiempo." La pregunta o el gancho va en pantalla: "¿CONOCÍAS ESTA HISTORIA?" + nombre del canal. Esto también ahorra palabras. |

## Narración propuesta (145 palabras leídas)

| # | texto | cambio |
|---|---|---|
| 1 | Armero estaba construido sobre el lodo de otra tragedia. | igual |
| 2 | En 1845, el Ruiz ya había mandado lodo por ese mismo río. | más corto; nombra el volcán |
| 3 | Encima creció la Ciudad Blanca del algodón. | "1985" solo en pantalla |
| 4 | Hacía un año que el volcán avisaba. Un mapa ya marcaba a Armero como zona de lodo. | "7 DE OCTUBRE DE 1985" solo en pantalla |
| 5 | El 13 de noviembre cayó ceniza, y les pidieron quedarse en casa. | más corto |
| 6 | Pasadas las nueve, el Ruiz hizo erupción. No fue lava: derritió parte del glaciar. | sin "de la noche" (el visual ya es de noche) |
| 7 | Hubo al menos dos horas para salir. La alerta no llegó a tiempo. | punto 4 |
| 8 | Hacia las once y media, a oscuras, el lodo sepultó la mayor parte del pueblo. | punto 3 |
| 9 | Murieron más de veintitrés mil personas. | igual |
| 10 | Omayra Sánchez, de trece años, resistió unas sesenta horas. Murió el 16 de noviembre. | sin "atrapada" |
| 11 | Hoy Armero es considerado camposanto, y Colombia creó su sistema de prevención de desastres. | más corto; "1988" en pantalla |
| 12 | Una alerta solo salva si llega a tiempo. | el llamado a seguir el canal pasa a pantalla (punto 6) |

El guionista puede reordenar las palabras, pero no debe pasar de unas 145 palabras leídas. El editor confirma con la duración real del TTS.

## Verificación de datos (búsqueda web propia)

| Dato del guion | Resultado | Fuente externa |
|---|---|---|
| Lahar de 1845 por el Lagunilla; Armero construido encima de esos depósitos | ✅ Confirmado. Mató a más de 1.000 personas. La fecha exacta varía: 18 o 19 de febrero (NRC vs. Geología Colombiana). El guion solo dice "1845", así que está bien. | [Scientific American](https://www.scientificamerican.com/blog/history-of-geology/november-13-1985-the-nevado-del-ruiz-lahars/), [NOAA/NGDC](https://www.ngdc.noaa.gov/hazard/stratoguide/nevadofeat.html), [SDSU How Volcanoes Work](https://volcanoes.sdsu.edu/Nevado.html) |
| Mapa de amenaza del 7 de octubre de 1985 que pone a Armero en zona de lodo | ✅ El SGC dice textualmente que el primer mapa "se socializó el 7 de octubre de 1985". Otras fuentes lo describen como un mapa que circuló "un mes antes". Era preliminar. | [SGC, Cinco lecciones](https://www2.sgc.gov.co/Noticias/Paginas/Cinco-lecciones-que-la-tragedia-de-Armero-nos-dejo.aspx), [FIU EEI](https://eei.fiu.edu/?p=2171) |
| Erupción "pasadas las nueve" | ✅ El USGS da las 9:08 p. m. | [USGS archivo](https://webarchive.library.unt.edu/web/20120915090115/http:/volcanoes.usgs.gov/hazards/lahar/ruiz.php), [Earth Magazine](https://www.earthmagazine.org/article/benchmarks-november-13-1985-nevado-del-ruiz-eruption-triggers-deadly-lahars) |
| Lodo "hacia las once y media" | ✅ El primer lahar llegó hacia las 11:30 y el pulso mayor a las 11:35 (USGS). La frase está bien, pero hay que aplicarla al lodo, no al apagón (punto 3). | ídem |
| "Al menos dos horas para salir" | ✅ El SGC dice textualmente: "habrían tenido al menos dos horas". | SGC |
| "Más de 23.000" muertos | ✅ Es una cifra segura. Las fuentes dan entre 23.000 y 25.000: el SGC y Britannica dicen ~25.000, y otras >23.000. Guinness registra 21.525, pero solo para el lahar de Armero. "Más de 23.000" se queda corto sin ser falso. | [SGC](https://www2.sgc.gov.co/Noticias/Paginas/Cinco-lecciones-que-la-tragedia-de-Armero-nos-dejo.aspx), [Britannica](https://www.britannica.com/place/Mount-Ruiz), [Guinness](https://www.guinnessworldrecords.com/world-records/106680-deadliest-lahar) |
| Omayra: 13 años, unas 60 horas, murió el 16 de noviembre | ✅ Confirmado: murió hacia las 10:05 a. m. del 16. Una nota aislada dice 72 h; "unas sesenta" es la versión mayoritaria. | [Wikipedia](https://en.wikipedia.org/wiki/Omayra_S%C3%A1nchez), [Semana](https://www.semana.com/nacion/articulo/omayra-sanchez-la-nina-que-murio-en-armero-ante-los-ojos-del-mundo/202154/), [El Heraldo](https://www.elheraldo.co/nacional/2015/11/13/omayra-el-doloroso-simbolo-de-la-tragedia-228182/) |

Los demás datos (Ciudad Blanca, sismos desde 1984, ceniza en la tarde, "quedarse en casa", ~10 % del glaciar, camposanto como "considerado", SNPAD 1988) coinciden con `01-investigacion.md` y tienen fuente ✅ allí. No encontré datos inventados.

## Checklist

- Datos vs. investigación: ✅, salvo el punto 3.
- Leyendas y datos disputados: no hay leyendas. Los datos disputados se manejan bien: "pasadas las nueve", "hacia las once y media", "más de 23.000" y "considerado camposanto". No se usan los 30.000, el billar, la beatificación ni los niños perdidos.
- Gancho en el segundo 0: ✅ "CONSTRUIDO SOBRE OTRA TRAGEDIA" es fuerte y verdadero, y funciona como miniatura.
- Giros cada 8–10 s: ✅ Las escenas duran 3–7 s y cada una trae un dato nuevo.
- 120–160 palabras: ✅ en papel (160), ❌ en duración real (punto 1).
- Cierre con pregunta o gancho: ⚠️ Ver el punto 6.
- Riesgos:
  - Difamación: no se nombra a ningún culpable, pero el visual del teléfono insinúa uno (punto 5).
  - Morbo: ✅ El lodo es abstracto, no hay cuerpos y Omayra es solo simbólica (flor y mariposas blancas, sin figura). Se respeta la foto de Fournier.
  - Políticas de plataformas: ✅ Nada restringible si se mantiene lo que ya pide el guion.

## Notas para el creador visual (no son problemas, son guardas)

- Escena 10: la flor blanca debe ir sobre **suelo seco o pasto**. Nada de agua estancada, escombros alrededor, manos ni un primer plano a ras de agua: cualquiera de esas cosas evoca la foto de Fournier. Tampoco una silueta de niña en esa escena.
- Escena 8: la ola de lodo debe ser abstracta, sin objetos domésticos reconocibles como muñecas, zapatos o camas.
- Escena 4: los técnicos no deben tener rostros identificables. La investigación nombra a Martinelli, pero no se debe sugerir quién es quién.

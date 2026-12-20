# 06 — Validación del video (puerta B): Cien años de soledad, contado rápido

**Vuelta 2.** Validado el 16 dic. 2026 sobre `proyecto/renders/proyecto_2026-12-16_15-43-18.mp4`, comparado cuadro a cuadro con el de la vuelta 1 (`proyecto_2026-12-16_15-33-31.mp4`). No puedo oír el audio.

VEREDICTO: APROBADO

El cambio obligatorio de la vuelta 1 está corregido y no hay regresiones. No quedan problemas que bloqueen.

| # | problema | dónde (escena/segundo) | quién lo arregla | cómo |
|---|---|---|---|---|
| — | Ninguno pendiente. | — | — | — |

## Verificación de la vuelta 2

| punto de la vuelta 1 | resultado |
|---|---|
| **Obligatorio.** La tilde de «DÍAS» tapaba el «1» de «11 MESES» (esc. 6) | **Corregido.** Hay aire entre las dos líneas de 29,1 a 31,17 s, también mientras aparece el título. |
| Opcional a. «¿» pegado a la «E» de «EL FINAL?» (esc. 10) | **Corregido.** El nombre del canal bajó y sigue completo y legible, sin tocar el sombrero del Aureliano. |
| Opcional e. Mancha en el piso del patio (esc. 6) | **Corregido.** Remedios y Úrsula conservan su sombra. |
| Opcional b. Dos Aurelianos rebotan detrás del título (19,8–19,9 s) | Sin tocar, por decisión de la sesión principal. No bloquea. |
| Opcional c. Subtítulo «y» unos 2 cuadros antes del cambio de plano (16,2 s) | Sin tocar. No bloquea. |
| Opcional d. «No te lo cuento.» sigue tras el cambio de plano (50,63–51,03 s) | Sin tocar. No bloquea. |
| Opcional f. Puntas nevadas detrás del título (17,5–19,1 s) | Sin tocar. No bloquea. |

**Caras de García Márquez y Mercedes:** la sesión principal confirma que pidió pasarlas de silueta a caricatura, que informó al usuario y que él aprobó el preview con ellas. Punto cerrado.

**Resto del video:** desde el render anterior solo se modificaron `s06.html` y `s10.html`. Fuera de esas escenas, la comparación encontró 12 diferencias de 1 a 5 cuadros cada una, en zonas pequeñas. Miré las dos mayores (2,33–2,47 s y 44,23–44,30 s): son pupilas corridas unos píxeles mientras giran los ojos. Parece variación normal entre renders y no se nota.

**Técnica del render nuevo:** 1080×1920, 30 fps, 1684 cuadros, 56,13 s, h264 y AAC 48 kHz. El audio es idéntico al anterior (misma huella): −14,1 LUFS y pico real −1,2 dBTP. No hay silencios ni cuadros negros, y los saltos caen en los mismos segundos que antes.

---

# Detalle de la vuelta 1

Lo que sigue se revisó sobre el render anterior, con más de 300 cuadros, y sigue valiendo para el nuevo. El veredicto de esa vuelta fue CAMBIOS, por la tilde de «DÍAS».

## 1. Los 4 cambios de la puerta A

| # | cambio | resultado |
|---|---|---|
| 1 | «Después llueve», y Remedios sin causar la lluvia | **Está.** La voz y el subtítulo dicen «Después». Ella se pierde en cielo despejado y la lluvia entra por corte en 28,23 s. |
| 2 | DOS VERSIONES fijo, sin LO REAL, sin idiomas ni alfabetos | **Está.** Los dos textos duran toda la escena 9 (45,33–48,86 s), que termina con él encogiéndose de hombros. |
| 3 | Se pasa la página con Macondo entero | **Está** (31,2–32,1 s). Nada se disuelve en tinta ni en letras. |
| 4 | Gancho con signos de pregunta, nota desde el cuadro 0 y «según él» en las cifras | **Está** en los tres puntos. |

## 2. Final de la novela

No se cuenta ni se insinúa. No hay pergaminos, remolino, ruinas, hormigas, bebé ni cola de cerdo. El libro se cierra en 49,7 s y sus páginas solo tienen renglones. Los garabatos de los papelitos (esc. 4) pertenecen a la peste del olvido, no a un texto en clave.

## 3. Textos y subtítulos

- Ortografía y tildes correctas en todos los rótulos y en los subtítulos. El texto y los tiempos de los subtítulos salen de las 135 palabras de la voz.
- Una transcripción automática del audio del mp4 coincide con el guion de principio a fin. Solo cambia grafías que suenan igual («Marques», «vananera») y «hitanos» por «gitanos», que parece fallo del transcriptor.
- Ningún subtítulo tapa caras ni pasa de una escena a otra en los 9 cortes de escena. Dentro de la escena 4, «de insomnio» sigue en un cambio de plano (17,53 s) porque la voz lo está diciendo: es normal.
- Los tiempos de lectura alcanzan. Los más cortos son «contado rápido» (unos 0,6 s) y el letrero MACONDO (unos 0,6 s completo), y los dos son una lectura secundaria.

## 4. Dibujo

No encontré cuerpos deformes, manos sueltas ni parches. Revisé el sello, el paquete partido, el imán y las ollas, el coronel que se sienta, la subida de Remedios, el giro de página, el tren con el portal, el plato y la casa que endereza Mercedes, y el cierre del libro. El mapa ubica bien la desembocadura del Magdalena, la Ciénaga Grande, Aracataca y la Sierra Nevada. No vi anacronismos.

## 5. Derechos y trato

- Nada recuerda las portadas (galeón, retícula azul, «E» invertida), las mariposas o el tren amarillos, ni las láminas de Luisa Rivera. Tampoco reconozco encuadres, vestuario ni actores de la serie. Es un juicio contra la lista del dossier: no comparé cuadro a cuadro con esas obras.
- García Márquez y Mercedes salen con respeto. Ella resuelve las cuentas y sostiene la casa.
- `CREDITOS.md` declara música original y sonidos CC0. No volví a abrir las páginas de Freesound.

## 6. Técnica (medida en el mp4)

| punto | resultado |
|---|---|
| Formato | 1080×1920, 30 fps, h264, AAC 48 kHz estéreo, 56,13 s |
| Volumen | −14,1 LUFS integrados, rango 2,9 LU |
| Pico real | **−1,2 dBTP, confirmado** con medición de pico real |
| Silencios y negros | Ninguno detectado. En 8,53 s hay un solo cuadro azul oscuro vacío, parte del fundido a la noche. |
| Saltos | Todos coinciden con cortes, cambios de plano o efectos intencionales. No hay franjas desplazadas. |
| Voz sobre la cama | Mediana de 17,5 dB por palabra. Las más justas son «años.» (7,0 dB, 30,3 s) y «memoria.» (7,2 dB, 18,4 s). Lo recalculé con las pistas del proyecto, antes del limitador; el audio del mp4 corresponde a esa mezcla. |
| Portada | El cuadro 0 sirve: título grande, nota, las mitades 1 y 2 y las dos caras, sin subtítulo encima. |

## 7. Políticas de YouTube y TikTok

No hay violencia, armas, desnudos, menores en riesgo ni acusaciones. La masacre de las bananeras no aparece, como decidió el usuario. No veo motivo de restricción por edad.

## Qué no pude comprobar

- Cómo **suena**: naturalidad de la voz, pronunciación fina, gusto de la música y si algún efecto molesta. Solo tengo medidas y la transcripción.
- El parecido con la serie y las láminas por comparación directa.
- Cómo se ve con los botones reales de cada aplicación encima.

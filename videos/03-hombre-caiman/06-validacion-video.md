# 06 — Validación del video (puerta B): la leyenda del Hombre Caimán

**Vuelta 2.** Validado el 14 dic. 2026 sobre `proyecto/renders/proyecto_2026-12-14_20-19-37.mp4`, contra `02-guion.md`, `03-validacion-guion.md`, `audio/plan-audio.md`, `audio/.media/manifest.jsonl` y `CLAUDE.md`. Revisé 49 cuadros (uno cada 1,5 s, cuadros justo después de cada corte y ráfagas en las zonas corregidas) y recortes ampliados. No puedo oír el audio: la parte de sonido se basa en el preview que aprobó el usuario y en los datos.

VEREDICTO: APROBADO

Los 7 puntos de la vuelta 1 están corregidos en el mp4 y no encontré regresiones. No quedan problemas que bloqueen.

| # | problema | dónde (escena/segundo) | quién lo arregla | cómo |
|---|---|---|---|---|
| — | Ninguno pendiente. | — | — | — |

## Verificación de los 7 puntos de la vuelta 1

| # | punto | resultado en el mp4 nuevo |
|---|---|---|
| 1 | Brazo del amigo que atravesaba la cabeza (esc. 4) | **Corregido.** En las ráfagas de 18,6 a 20,2 s los brazos salen de los hombros. Uno se cruza delante del pecho hacia arriba, el otro suelta el frasco a un lado, y ninguno pasa por la cara ni sale por encima del sombrero. Luego el amigo sale corriendo. |
| 2 | Sombrero flotando en el cierre (esc. 9) | **Corregido.** El sombrero queda puesto y una pata delantera saluda con los dedos (46,8–48 s). Ya no hay nada suelto en el aire. |
| 3 | Subtítulos que pasaban a la escena siguiente | **Corregido.** No queda texto en los cuadros justo después de los cortes de 4,73, 11,83, 17,93, 22,43, 28,2, 34,87, 42,23 y 45,6 s. En 11,84 s solo entra «Un», que es la primera palabra de la escena nueva. |
| 4 | La tilde de «CAIMÁN» tocaba la «R» (esc. 1) | **Corregido.** Entre las dos líneas del título hay aire de sobra en el primer cuadro. |
| 5 | Boca de beso de Saúl (esc. 2) | **Corregido.** Entre 9,6 y 10,6 s la boca es una línea o una «o» oscura de sorpresa, sin labios rojos. Saúl tiene cara de chismoso, con la mano en la oreja. |
| 6 | Atarraya en el suelo (esc. 7b) | **Corregido.** La red vuela por encima de la gente y cae sobre el agua frente a la canoa, con una onda (41,9–42,2 s). El borde derecho apenas roza la orilla; no se lee como error. |
| 7 | Res. 573/1969 en la investigación | **Corregido.** En `01-investigacion.md` la línea 30 ya dice «veda de la caza y captura» (24 jul. 1969, INDERENA), sin ⚠️, y aclara que no es una declaratoria de peligro. Está agregada la fuente [32] FAOLEX (l. 215) y la excepción de Cispatá. |

## Sin regresiones

- **Técnica:** 1080×1920, h264, 30 fps, 49,7 s, AAC 48 kHz. `blackdetect` y `freezedetect` no dan nada. Según la medición del jefe: −14,0 LUFS, pico −1,3 dBFS, y el detector de saltos solo encuentra los 8 cortes de escena.
- **Voz y subtítulos:** la narración no cambió. Los subtítulos se ven completos y en orden, en y ≈ 1100, dentro de la franja 1020–1260, sin tapar caras y sin faltas de ortografía. El globo «¿Y AHORA?» sigue fuera de la franja.
- **Rótulos:** siguen legibles en todas las escenas («caza vedada desde 1969», «prensa de Barranquilla · años 40», «Plato, Magdalena», «Un Cuento Chimbo»). Hay un fuego artificial nuevo en la esc. 7b (41,5 s) que no tapa texto.
- **Resto de escenas sin cambios visibles:** el paisaje es correcto para cada región. El brujo sigue en silueta. A la madre se la ve cuidándolo y su muerte se cuenta con la totuma sola, sin morbo. Bocas de Ceniza tiene los tajamares, la redacción no muestra la cara del cronista y el festival se ve como hoy. El caimán real aparece tranquilo.
- **Derechos:** igual que en la vuelta 1. La música y los 25 SFX son CC0 según el manifiesto. De «Se va el caimán» solo aparecen el título y el autor, sin letra ni melodía. El Hombre Caimán es un diseño propio que no imita las estatuas de Plato.
- **Políticas YouTube/TikTok:** no hay desnudos, violencia ni personas vivas, y la tragedia queda fuera de cuadro. No hay nada que restrinja la edad o el alcance.

## Notas (no bloquean)

- En la esc. 3 (≈15 s), el frasco rojo sigue junto a la oreja de Saúl y no en la boca. Es un detalle que ya estaba en la vuelta 1, y el «puf» posterior deja claro que se lo tomó.
- En los títulos se usan comillas tipográficas y en los subtítulos comillas rectas. Es solo estilo.

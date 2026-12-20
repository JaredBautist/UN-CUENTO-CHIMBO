# 03-hombre-caiman — plan de audio

Total 49.7 s · 48 kHz · rutas relativas a `videos/03-hombre-caiman/audio/`. Escenas según `../tiempos.json`; golpes alineados con `voz-diego.words.json`.
Fuente única de tiempos y volúmenes: `mezcla.py` (`PISTAS`, `MUSICA_ENV`). Si cambia algo, se cambia allá y se corre `python3 mezcla.py`. Subtítulos: `python3 subtitulos.py` → `subtitulos.json` + `subs.html` (no se ha copiado a `../proyecto/`; las alturas `TOP_ESCENA` son provisionales hasta que el creador-visual fije las escenas).

## Voz
- `voz-diego.wav`: Curious Diego - Friendly (HeyGen `72cbcf091d9d48998ce10d7b5c2d569e`), velocidad 1.0, 47,96 s, 0 dB.
- `escena6-alt.wav`: toma alternativa de la escena 6 con «Di Filípo» (acento fonético) para que el usuario compare con `escena6-original.wav` (el mismo tramo de la principal, 28,18–34,85 s). La principal no se cambió. Si gana la alternativa, se empalma en ese tramo y se revisan los tiempos de la escena 6 (la toma dura 5,88 s).

## Música
`.media/audio/bgm/bgm_001.mp3`: «crazy accordions loop» de LagMusics (https://freesound.org/people/LagMusics/sounds/654167), CC0. Acordeón alegre tipo polka en bucle, sin melodía de canción conocida (escucharla para confirmar que no recuerda a «Se va el caimán»). Envolvente en dB: [(0, -13), (0.3, -18), (42.0, -18), (42.4, -34), (45.4, -34), (45.8, -18), (47.6, -18), (48.0, -12), (49.0, -12), (49.7, -60)]. Va a unos 20 dB bajo la voz, baja a −34 en la escena 8 («silencio de la música un instante») y sube en el cierre.
Alternativas descargadas sin usar: bgm_002 (acordeón callejero, lepolainyann), bgm_003 (Happy FROG, Mativve), bgm_004 (Cute Happy Background Music, Seth_Makes_Sounds), bgm_005 (Accordion Tunes, craigsmith). Todas son CC0.

## Pistas

| archivo | inicio (s) | duración (s) | dB | escena | qué es | fuente |
|---|---|---|---|---|---|---|
| `.media/audio/sfx/sfx_002.mp3` | 0.00 | 0.50 | -10 | 1 | chapoteo (asoma del agua) | Freesound CC0 — None (https://freesound.org/people/Joao_Janz/sounds/478705) |
| `.media/audio/sfx/sfx_015.mp3` | 0.00 | 11.82 | -22 | 1–2 | río tranquilo (en bucle) | Freesound CC0 — None (https://freesound.org/people/daniel.gonzalez./sounds/587124) |
| `.media/audio/sfx/sfx_032.mp3` | 0.00 | 4.72 | -26 | 1 | chicharras (en bucle) | Freesound CC0 — dethrok (https://freesound.org/people/dethrok/sounds/272168) |
| `.media/audio/sfx/sfx_016.mp3` | 3.40 | 0.80 | -14 | 1 | papel de periódico que cae | Freesound CC0 — None (https://freesound.org/people/razrox/sounds/197179) |
| `.media/audio/sfx/sfx_042.mp3` | 7.40 | 1.50 | -18 | 2 | juncos que se mueven | Freesound CC0 — j1987 (https://freesound.org/people/j1987/sounds/106114) |
| `.media/audio/sfx/sfx_029.mp3` | 9.20 | 2.60 | -26 | 2 | risas lejanas de las lavanderas (lejano) | Freesound CC0 — None (https://freesound.org/people/snakebarney/sounds/138112) |
| `.media/audio/voces/ahi-esta.wav` | 10.90 | 1.54 | -22 | 2 | «¡Ahí está! ¡Ey!» lejano (lejano) | HeyGen TTS (voz Leanne, cuenta del usuario) |
| `.media/audio/sfx/sfx_027.mp3` | 11.30 | 1.40 | -18 | 2 | pasos que corren | Freesound CC0 — None (https://freesound.org/people/KikeVilaplana/sounds/436525) |
| `.media/audio/sfx/sfx_004.mp3` | 11.82 | 6.09 | -18 | 3 | viento de la Alta Guajira | Freesound CC0 — None (https://freesound.org/people/FableVision_Studios/sounds/182868) |
| `.media/audio/sfx/sfx_005.mp3` | 13.65 | 1.00 | -14 | 3 | tintineo de frascos | Freesound CC0 — None (https://freesound.org/people/twohoursago/sounds/135039) |
| `.media/audio/sfx/sfx_006.mp3` | 14.60 | 2.60 | -20 | 3 | burbujeo de pócima | Freesound CC0 — None (https://freesound.org/people/ristooooo1/sounds/539820) |
| `.media/audio/sfx/sfx_013.mp3` | 17.05 | 0.40 | -14 | 3 | whoosh (se toma la roja) | Freesound CC0 — None (https://freesound.org/people/snowflakes/sounds/72191) |
| `.media/audio/sfx/sfx_036.mp3` | 17.25 | 1.20 | -14 | 3 | puf mágico: queda caimán | Freesound CC0 — spookymodem (https://freesound.org/people/spookymodem/sounds/249817) |
| `.media/audio/sfx/sfx_038.mp3` | 17.91 | 4.52 | -24 | 4 | grillos de noche (en bucle) | Freesound CC0 — kyles (https://freesound.org/people/kyles/sounds/453862) |
| `.media/audio/sfx/sfx_014.mp3` | 17.95 | 1.20 | -18 | 4 | el caimán sale del agua | Freesound CC0 — None (https://freesound.org/people/Bird_man/sounds/316744) |
| `.media/audio/sfx/sfx_007.mp3` | 18.95 | 1.10 | -20 | 4 | grito cómico del amigo | Freesound CC0 — None (https://freesound.org/people/tonsil5/sounds/416840) |
| `.media/audio/sfx/sfx_030.mp3` | 19.60 | 1.00 | -14 | 4 | frasco que se rompe | Freesound CC0 — mccormick_iain (https://freesound.org/people/mccormick_iain/sounds/371094) |
| `.media/audio/sfx/sfx_009.mp3` | 20.50 | 1.40 | -24 | 4 | campanita mágica (gotas) | Freesound CC0 — None (https://freesound.org/people/newagesoup/sounds/351408) |
| `.media/audio/sfx/sfx_021.mp3` | 22.30 | 0.30 | -12 | 4 | golpe cómico: cabeza de Saúl | Freesound CC0 — None (https://freesound.org/people/box2228/sounds/640938) |
| `.media/audio/sfx/sfx_027.mp3` | 21.95 | 0.60 | -24 | 4 | el amigo sale corriendo | Freesound CC0 — None (https://freesound.org/people/KikeVilaplana/sounds/436525) |
| `.media/audio/sfx/sfx_015.mp3` | 22.43 | 4.60 | -24 | 5 | corriente suave río abajo (en bucle) | Freesound CC0 — None (https://freesound.org/people/daniel.gonzalez./sounds/587124) |
| `.media/audio/sfx/sfx_033.mp3` | 26.30 | 1.88 | -20 | 5 | olas en Bocas de Ceniza | Freesound CC0 — szegvari (https://freesound.org/people/szegvari/sounds/530699) |
| `.media/audio/sfx/sfx_013.mp3` | 28.10 | 0.40 | -16 | 6 | whoosh a lo real | Freesound CC0 — None (https://freesound.org/people/snowflakes/sounds/72191) |
| `.media/audio/sfx/sfx_011.mp3` | 30.20 | 3.60 | -20 | 6 | máquina de escribir (en bucle) | Freesound CC0 — None (https://freesound.org/people/yottasounds/sounds/380137) |
| `.media/audio/sfx/sfx_022.mp3` | 34.10 | 0.75 | -14 | 6 | ding de carro | Freesound CC0 — None (https://freesound.org/people/knufds/sounds/345955) |
| `.media/audio/sfx/sfx_039.mp3` | 34.90 | 1.98 | -16 | 7 | acorde corto de acordeón (no es la canción) | Freesound CC0 — PhonosUPF (https://freesound.org/people/PhonosUPF/sounds/485579) |
| `.media/audio/sfx/sfx_013.mp3` | 39.55 | 0.40 | -16 | 7 | barrido a Plato en fiesta | Freesound CC0 — None (https://freesound.org/people/snowflakes/sounds/72191) |
| `.media/audio/sfx/sfx_034.mp3` | 39.60 | 2.60 | -24 | 7 | festival lejano (lejano) | Freesound CC0 — SoundsExciting (https://freesound.org/people/SoundsExciting/sounds/365132) |
| `.media/audio/sfx/sfx_031.mp3` | 41.40 | 1.60 | -24 | 7 | aplausos | Freesound CC0 — Sandermotions (https://freesound.org/people/Sandermotions/sounds/277021) |
| `.media/audio/sfx/sfx_037.mp3` | 41.20 | 1.00 | -18 | 7 | atarraya que cae al agua | Freesound CC0 — deleted_user_2104797 (https://freesound.org/people/deleted_user_2104797/sounds/164596) |
| `.media/audio/sfx/sfx_032.mp3` | 42.23 | 3.36 | -22 | 8 | chicharras de la ciénaga (en bucle) | Freesound CC0 — dethrok (https://freesound.org/people/dethrok/sounds/272168) |
| `.media/audio/sfx/sfx_002.mp3` | 45.70 | 0.50 | -18 | 9 | el caimán real asoma | Freesound CC0 — None (https://freesound.org/people/Joao_Janz/sounds/478705) |
| `.media/audio/sfx/sfx_014.mp3` | 47.90 | 1.70 | -12 | 9 | chapoteo final | Freesound CC0 — None (https://freesound.org/people/Bird_man/sounds/316744) |

## Master
Ganancia lineal a −14 LUFS y `alimiter` (sin compresión de la voz). Resultado medido: ver la salida de `python3 mezcla.py` (última corrida: −14,0 LUFS, −1,2 dBTP, LRA 3,5 LU; voz vs. cama en el peor caso +12,4 dB, en «Un amigo nuevo se asustó»).

## Licencias
- Todos los SFX y la música son Freesound CC0 1.0 (vía Openverse, con la licencia verificada en la API): dominio público y sin crédito obligatorio. La procedencia exacta está en `.media/manifest.jsonl`.
- `.media/audio/voces/ahi-esta.wav` («¡Ahí está! ¡Ey!») es HeyGen TTS con la voz Leanne de la cuenta del usuario. Es una voz en inglés que dice texto en español: escucharla, porque puede tener acento.
- Descargados que no se usan porque son CC BY o no sirven: sfx_001, 003, 008, 012, 017, 018, 019, 020, 023, 024, 025, 026, 028, 035. Se pueden borrar.

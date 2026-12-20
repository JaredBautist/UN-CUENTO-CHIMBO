# 02-arepa — plan de audio

Total 59.7 s · 48 kHz · rutas relativas a esta carpeta (`videos/02-arepa/audio/`). Escenas según `../tiempos.json`; golpes alineados con `voz-diego.words.json`.
Fuente única de tiempos y volúmenes: `mezcla.py` (lista `PISTAS` y `MUSICA_ENV`). Si se cambia algo aquí, cambiarlo allá y volver a correr `python3 mezcla.py`. Subtítulos: `python3 subtitulos.py` → `subtitulos.json` + `subs.html` (todavía no copiado a `../proyecto/compositions/`).

**Volumen (dB)** = ganancia aplicada al archivo original. Voz a 0 dB (−19,7 LUFS de origen, con pausas). Música: −12,0 LUFS de origen → con −26 dB queda ≈ −38 LUFS, unos 18 LU bajo la voz.

| archivo | tipo | inicio (s) | duración (s) | volumen (dB) | escena | qué es | fuente/licencia |
|---|---|---|---|---|---|---|---|
| `voz-diego.wav` | voz | 0.00 | 57.99 | 0 | 1–9 | narración Curious Diego - Friendly (HeyGen `72cbcf091d9d48998ce10d7b5c2d569e`, 1.05×) | HeyGen TTS (cuenta del usuario) |
| `.media/audio/bgm/bgm_001.mp3` | bgm | 0.00 | 59.7 (desde 5.0 s del original) | envolvente abajo | 1–9 | guitarra acústica alegre, ~99 bpm, sin percusión fuerte ("Happy Acoustic Guitar") | Freesound CC0 (vía Openverse) — guitarman213 #713738 |
| `.media/audio/sfx/sfx_001.mp3` | sfx | 0.00 | 2.00 | -16 | 1 | disparo de arcabuz lejano (lowpass=f=2500, fade out 1.2 s) | Freesound CC0 (vía Openverse) — craigsmith #675618 |
| `.media/audio/sfx/sfx_004.mp3` | sfx | 3.65 | 1.60 | -16 | 1 | relincho corto (fade out 0.6 s) | Freesound CC0 (vía Openverse) — poodaddy69 #521246 |
| `.media/audio/sfx/sfx_002.mp3` | sfx | 5.10 | 0.45 | -8 | 1 | plop de masa (balas-arepa) (fade out 0.1 s) | Freesound CC0 (vía Openverse) — Whiprealgood #87535 |
| `.media/audio/sfx/sfx_003.mp3` | sfx | 5.95 | 0.77 | -10 | 1 | boing cómico (fade out 0.2 s) | Freesound CC0 (vía Openverse) — pan14 #334031 |
| `.media/audio/sfx/sfx_005.mp3` | sfx | 6.30 | 3.20 | -12 | 2 | pluma raspando papel (recorte desde 2.0 s, fade in 0.2 s, fade out 0.6 s) | Freesound CC0 (vía Openverse) — marcoman89 #194905 |
| `.media/audio/sfx/sfx_006.mp3` | sfx | 9.55 | 1.80 | -10 | 2 | pasar de página (fade out 0.4 s) | Freesound CC0 (vía Openverse) — davidbain #136778 |
| `.media/audio/sfx/sfx_007.mp3` | sfx | 10.40 | 0.49 | -10 | 3 | whoosh (libro a mapa) (fade out 0.1 s) | Freesound CC0 (vía Openverse) — qubodup #60026 |
| `.media/audio/sfx/sfx_008.mp3` | sfx | 13.70 | 0.16 | -6 | 3 | tun de la arepa al caer (fade out 0.05 s) | Freesound CC0 (vía Openverse) — Faulkin #336495 |
| `.media/audio/sfx/sfx_011.mp3` | sfx | 13.78 | 5.80 | -16 | 4 | viento frío de páramo (fade in 0.5 s, fade out 1.0 s) | Freesound CC0 (vía Openverse) — magnuswaker #555062 |
| `.media/audio/sfx/sfx_009.mp3` | sfx | 15.90 | 3.40 | -16 | 4 | piedra de moler (fade in 0.3 s, fade out 0.8 s) | Freesound CC0 (vía Openverse) — crowjax #405122 |
| `.media/audio/sfx/sfx_010.mp3` | sfx | 17.50 | 2.10 | -14 | 4 | leña del budare (fade in 0.4 s, fade out 0.6 s) | Freesound CC0 (vía Openverse) — Nox_Sound #558967 |
| `.media/audio/sfx/sfx_012.mp3` | sfx | 19.56 | 9.85 | -20 | 5 | chicharras del Sinú (fade in 0.6 s, fade out 1.0 s) | Freesound CC0 (vía Openverse) — dethrok #272168 |
| `.media/audio/sfx/sfx_013.mp3` | sfx | 19.56 | 9.85 | -16 | 5 | agua de ciénaga (fade in 0.6 s, fade out 1.0 s) | Freesound CC0 (vía Openverse) — TRP #577323 |
| `.media/audio/sfx/sfx_015.mp3` | sfx | 27.32 | 1.40 | -8 | 5 | ding marcador (medio punto Colombia) (fade out 0.4 s) | Freesound CC0 (vía Openverse) — Daphne_in_Wonderland #127149 |
| `.media/audio/sfx/sfx_014.mp3` | sfx | 29.41 | 7.19 | -14 | 6 | olas suaves (Cumaná) (fade in 0.6 s, fade out 1.0 s) | Freesound CC0 (vía Openverse) — Alex_hears_things #352356 |
| `.media/audio/sfx/sfx_015.mp3` | sfx | 34.91 | 1.40 | -8 | 6 | ding marcador (medio punto Venezuela) (fade out 0.4 s) | Freesound CC0 (vía Openverse) — Daphne_in_Wonderland #127149 |
| `.media/audio/sfx/sfx_016.mp3` | sfx | 41.25 | 0.54 | -14 | 7 | silbato final (fade out 0.1 s) | Freesound CC0 (vía Openverse) — Rosa-Orenes256 #538422 |
| `.media/audio/sfx/sfx_017.mp3` | sfx | 41.55 | 1.80 | -24 | 7 | aplauso corto (fade out 0.8 s) | Freesound CC0 (vía Openverse) — soundmary #117592 |
| `.media/audio/sfx/sfx_018.mp3` | sfx | 42.50 | 1.00 | -18 | 7 | mantequilla chisporroteando (fade in 0.1 s, fade out 0.3 s) | Freesound CC0 (vía Openverse) — hmoosher #382709 |
| `.media/audio/sfx/sfx_019.mp3` | sfx | 45.35 | 2.00 | -14 | 8a | parrilla (arepa paisa) (fade in 0.1 s, fade out 0.6 s) | Freesound CC0 (vía Openverse) — Urkki69 #587177 |
| `.media/audio/sfx/sfx_020.mp3` | sfx | 45.95 | 0.59 | -12 | 8a | mula resoplando (resoplido de caballo) (fade out 0.1 s) | Freesound CC0 (vía Openverse) — o_ciz #475480 |
| `.media/audio/sfx/sfx_010.mp3` | sfx | 47.45 | 2.20 | -16 | 8b | fogón (arepa boyacense) (recorte desde 3.0 s, fade in 0.2 s, fade out 0.6 s) | Freesound CC0 (vía Openverse) — Nox_Sound #558967 |
| `.media/audio/sfx/sfx_021.mp3` | sfx | 49.70 | 2.20 | -14 | 8c | chicharrón friéndose (fade in 0.1 s, fade out 0.6 s) | Freesound CC0 (vía Openverse) — Hannebu #194806 |
| `.media/audio/sfx/sfx_022.mp3` | sfx | 51.95 | 2.00 | -14 | 8d | aceite del caldero (arepa de huevo) (fade in 0.1 s, fade out 0.6 s) | Freesound CC0 (vía Openverse) — ursenfuns #440587 |
| `.media/audio/sfx/sfx_023.mp3` | sfx | 57.75 | 1.72 | -8 | 9 | tada final alegre (fade out 0.4 s) | Freesound CC0 (vía Openverse) — plasterbrain #397355 |

## Envolvente de la música (bgm_001)

| tramo | dB | por qué |
|---|---|---|
| 0–0,3 s | −21 | arranque con el disparo, antes de la voz (primer segundo sin silencio) |
| 0,3–57,6 s (esc. 1–9) | −26 | bajo la voz, ~18 LU |
| 58,0–59,0 s | −17 | sube en el cierre sin voz, con el tada |
| 59,0–59,7 s | fade a −60 | se apaga con el plano final (el original termina solo hacia 65 s; se arranca en 5 s para acercar ese final) |

## Master

Ganancia lineal a −14 LUFS + `alimiter` a −1,4 dBFS (sin compresión de la voz). Medido en `mezcla.wav` (ebur128): **−14,1 LUFS integrado, true peak −1,3 dBTP, LRA 3,2 LU**. Voz vs. cama (música+SFX) por frase: peor caso **+11,5 dB** (gancho: disparo + relincho + plop), el resto +12,6 a +20,8 dB. Ajustes hechos para pasar de 10 dB: el ding de "Medio:" va en el silencio después de la palabra (27,32 s) y el aplauso/silbato/mantequilla del empate se bajaron.

## Licencias

- **Todo es Freesound CC0 1.0** (vía Openverse, `license: cc0` verificado en la API para cada archivo): dominio público, **sin crédito obligatorio**. No hay ningún archivo CC BY ni del catálogo de HeyGen en esta mezcla.
- Procedencia exacta de cada archivo (id de Openverse, autor, URL de Freesound): `.media/manifest.jsonl`.
- Nota: no hubo CC0 de mula; el "resoplido de mula" es un resoplido de caballo (o_ciz #475480).

## Descargados y no usados

bgm_002, bgm_003, bgm_004, bgm_005 (músicas alternativas: bgm_002 "Beach guitar bahia" de mchv, más brillante y caribeña; bgm_003–005 demasiado cortas). Se pueden borrar antes de copiar al proyecto.

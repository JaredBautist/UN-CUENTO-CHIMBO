# 01-armero — plan de audio

Total 58,0 s · 48 kHz · rutas relativas a esta carpeta (`videos/01-armero/audio/`). Escenas según `../tiempos.json`; golpes alineados con `canal/voces/completa-ignacio-narrador.words.json`.
Fuente única de tiempos y volúmenes: `mezcla.py` (lista `PISTAS` y `MUSICA_ENV`). Si se cambia algo aquí, cambiarlo allá y volver a correr `python3 mezcla.py`.

**Volumen (dB)** = ganancia aplicada al archivo original. Voz a 0 dB (−12,6 LUFS de origen). Música: −14,7 LUFS de origen → con −18 dB queda ≈ −32,7 LUFS, unos 20 LU bajo la voz.

| archivo | tipo | inicio (s) | duración (s) | volumen (dB) | escena | qué es | fuente/licencia |
|---|---|---|---|---|---|---|---|
| `../../../canal/voces/completa-ignacio-narrador.wav` | voz | 0.00 | 53.60 | 0 | 1–12 | narración Ignacio (HeyGen `LW2FI2I4C2gkNttuxSBS`, 1.0×) | HeyGen TTS (cuenta del usuario) |
| `.media/audio/bgm/bgm_002.wav` | bgm | 0.00 | 58.00 (51,13 s × atempo 0.889) | envolvente: −18 con voz · −15 esc. 6–8 · −34 esc. 9 · −12 cierre 54,5–56,4 · fade a −60 en 58 | 1–12 | piano solo + chelo, lento, sin percusión | HeyGen audio catalog (sesión HyperFrames) · track d83bc64478d04d2d81b1f54e43042643 |
| `.media/audio/sfx/sfx_001.mp3` | sfx | 0.00 | 3.60 | -11 | 1 | golpe grave sordo (fade out 2.6 s) | HeyGen audio catalog (sesión HyperFrames) · track 6b74643ad8f504d5 |
| `.media/audio/sfx/sfx_002.mp3` | sfx | 0.00 | 4.20 | -20 | 1 | drone bajo (fade out 1.0 s) | HeyGen audio catalog (sesión HyperFrames) · track f36cf186798d8d4c |
| `.media/audio/sfx/sfx_037.mp3` | sfx | 3.64 | 5.40 | +4 | 2 | viento de alta montaña (fade out 1.0 s) | Openverse/Freesound CC0 — crashoverride6 #146932 |
| `.media/audio/sfx/sfx_033.mp3` | sfx | 4.50 | 4.70 | +10 | 2 | agua de río (fade out 0.8 s) | Openverse/Freesound CC0 — steaq #548767 |
| `.media/audio/sfx/sfx_005.mp3` | sfx | 9.00 | 2.80 | -12 | 3 | pájaros, ambiente de pueblo (fade out 0.4 s) | HeyGen audio catalog (sesión HyperFrames) · track 1504abbcf042b8ef |
| `.media/audio/sfx/sfx_006.mp3` | sfx | 9.40 | 2.20 | -18 | 3 | motor lejano (camión) (lowpass=f=1200, fade out 0.6 s) | HeyGen audio catalog (sesión HyperFrames) · track 38f75c7b586201cc |
| `.media/audio/sfx/sfx_007.mp3` | sfx | 11.68 | 0.60 | -4 | 4 | clic de sismógrafo 1 (fade out 0.05 s) | HeyGen audio catalog (sesión HyperFrames) · track cb87077cb49ffe34 |
| `.media/audio/sfx/sfx_007.mp3` | sfx | 12.66 | 0.60 | -7 | 4 | clic de sismógrafo 2 (fade out 0.05 s) | HeyGen audio catalog (sesión HyperFrames) · track cb87077cb49ffe34 |
| `.media/audio/sfx/sfx_008.mp3` | sfx | 14.00 | 1.00 | -4 | 4 | papel (mapa) desplegándose (fade out 0.1 s) | HeyGen audio catalog (sesión HyperFrames) · track 9b77ef762e4f45f2 |
| `.media/audio/sfx/sfx_041.mp3` | sfx | 16.90 | 2.20 | -13 | 5 | radio con estática (highpass=f=400,lowpass=f=4000, fade out 0.6 s) | Openverse/Freesound CC0 — caculo #347039 |
| `.media/audio/sfx/sfx_034.mp3` | sfx | 19.60 | 15.93 | -7 | 5–8 | lluvia (loop hasta el fin de la 8) (loop, fade out 1.2 s) | Openverse/Freesound CC0 — macdaddyno1 #396483 |
| `.media/audio/sfx/sfx_038.mp3` | sfx | 20.41 | 1.60 | -8 | 5 | puerta de madera cerrándose (recorte desde 2.4 s, fade out 0.4 s) | Openverse/Freesound CC0 — steinhyrningur #466864 |
| `.media/audio/sfx/sfx_012.mp3` | sfx | 21.08 | 6.00 | -10 | 6 | retumbo profundo (erupción) (fade out 1.5 s) | HeyGen audio catalog (sesión HyperFrames) · track 4e2771fb1edde669 |
| `.media/audio/sfx/sfx_013.mp3` | sfx | 25.25 | 1.00 | -7 | 6 | hielo crujiendo (fade out 0.2 s) | HeyGen audio catalog (sesión HyperFrames) · track 951278a99e7720f2 |
| `.media/audio/sfx/sfx_014.mp3` | sfx | 27.11 | 3.60 | -11 | 7 | tictac de reloj (fade out 0.3 s) | HeyGen audio catalog (sesión HyperFrames) · track 44eb39f844d99de8 |
| `.media/audio/sfx/sfx_009.mp3` | sfx | 29.20 | 1.00 | -12 | 7 | estática de radioteléfono (fade out 0.2 s) | HeyGen audio catalog (sesión HyperFrames) · track 7924d4b05d2c6fd8 |
| `.media/audio/sfx/sfx_015.mp3` | sfx | 30.62 | 1.20 | -8 | 7 | chispazo de cable (fade out 0.3 s) | HeyGen audio catalog (sesión HyperFrames) · track efa8930a198201f4 |
| `.media/audio/sfx/sfx_039.mp3` | sfx | 32.10 | 3.00 | -14 | 8 | zumbido eléctrico que se apaga (fade out 0.8 s) | Openverse/Freesound CC0 — peepholecircus #169994 |
| `.media/audio/sfx/sfx_017.mp3` | sfx | 33.07 | 2.46 | -10 | 8 | rugido sordo que se aleja (fade out 1.6 s) | HeyGen audio catalog (sesión HyperFrames) · track 5a245b7f81501e0c |
| `.media/audio/sfx/sfx_036.mp3` | sfx | 35.60 | 3.70 | -4 | 9 | nota sostenida de piano (lowpass=f=3000, fade out 1.5 s) | Openverse/Freesound CC0 — tusic99 #648902 |
| `.media/audio/sfx/sfx_035.mp3` | sfx | 38.20 | 6.20 | -24 | 10 | hélices lejanas (Huey) (lowpass=f=900, fade out 2.0 s) | Openverse/Freesound CC0 — alegemaate #413655 |
| `.media/audio/sfx/sfx_037.mp3` | sfx | 40.00 | 4.40 | +0 | 10 | viento suave (fade out 1.5 s) | Openverse/Freesound CC0 — crashoverride6 #146932 |
| `.media/audio/sfx/sfx_042.mp3` | sfx | 44.40 | 6.00 | -10 | 11 | chicharras (loop, fade out 1.2 s) | Openverse/Freesound CC BY 3.0 — "Cicada" by Exomène #317472 (CRÉDITO OBLIGATORIO) |
| `.media/audio/sfx/sfx_037.mp3` | sfx | 46.50 | 3.90 | -2 | 11 | viento entre hojas (fade out 1.5 s) | Openverse/Freesound CC0 — crashoverride6 #146932 |
| `.media/audio/sfx/sfx_036.mp3` | sfx | 53.50 | 3.70 | -8 | 12 | piano final que se apaga (lowpass=f=3000, fade out 2.0 s) | Openverse/Freesound CC0 — tusic99 #648902 |

## Envolvente de la música (bgm_002)

| tramo | dB | por qué |
|---|---|---|
| 0–0,3 s | −16 | golpe del gancho, antes de la voz |
| 0,3–21,0 s (esc. 1–5) | −18 | bajo la voz, ~−20 LU |
| 22,0–35,4 s (esc. 6–8) | −15 | sube la tensión (más el retumbo, la lluvia y el rugido) |
| 36,0–38,0 s (esc. 9, velas) | −34 | casi silencio: solo la nota de piano |
| 39,0–53,4 s (esc. 10–12) | −18 | bajo la voz |
| 54,5–56,4 s | −12 | sube en el cierre sin voz |
| 56,4–58,0 s | fade a −60 | se apaga con el plano final |

## Master

Ganancia lineal a −14 LUFS + `alimiter` a −1,4 dBFS (sin compresión de la voz). Medido en `mezcla-prueba.wav` (ebur128): **−13,9 LUFS integrado, true peak −1,4 dBTP, LRA 2,4 LU**. Voz vs. cama (música+SFX) por frase: peor caso +11,1 dB (gancho, por el golpe grave), el resto +12 a +25 dB.

## Licencias

- **Música y SFX "HeyGen audio catalog"**: descargados con la sesión HyperFrames/HeyGen del usuario (catálogo de sonidos de HeyGen, `heygen.audio.sounds`). La herramienta no entrega texto de licencia por pista; se asume uso libre de regalías dentro de los términos de HeyGen. **Pendiente confirmar** que el plan Free permite uso comercial/monetizado en YouTube y TikTok.
- **Openverse/Freesound CC0**: dominio público, sin atribución obligatoria (se deja anotado igual).
- **CC BY 3.0 — sfx_042 "Cicada" by Exomène** (https://freesound.org/people/Exom%C3%A8ne/sounds/317472): **hay que poner el crédito en la descripción** de YouTube y TikTok. Texto: `"Cicada" by Exomène (freesound.org), CC BY 3.0`. Ver `.media/audio/sfx/CREDITS.md`.
- Procedencia exacta de cada archivo: `.media/manifest.jsonl`.

## Descargados y no usados (mala coincidencia)

sfx_003, 004, 010, 011, 016, 018–032, 040 y bgm_001 (29 s, demasiado corta). Se pueden borrar antes de copiar al proyecto.

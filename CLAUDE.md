# Un Cuento Chimbo — canal de Shorts (YouTube + TikTok)

Shorts verticales que cuentan historias de Colombia: mitos, leyendas, historias de gobierno, García Márquez, personajes históricos, catástrofes, lugares, fauna y flora. Cada video se hace **100 % con HyperFrames** (HTML/CSS/SVG/JS animado → render), sin footage de stock: personas, lugares, paisajes y animales se construyen dentro de la composición.

## Orquestación (la sesión principal es la jefa)

La sesión principal no hace el trabajo de cada etapa: lanza al agente que toca con la herramienta Agent, le pasa la carpeta del video y revisa lo que devuelve. El plugin **oficina** muestra a cada agente trabajando; cada agente declara su plan con `mcp__oficina__avance`.

| # | Agente | Entrada | Salida |
|---|--------|---------|--------|
| 1 | `investigador` | tema | `videos/<NN-slug>/01-investigacion.md` |
| 2 | `guionista` | investigación + `canal/aprendizajes.md` | `02-guion.md` |
| 3 | `validador` (puerta A: guion) | guion + investigación | `03-validacion-guion.md` → APROBADO / CAMBIOS |
| 4 | `creador-visual` | guion aprobado | `proyecto/` HyperFrames con todas las escenas |
| 5 | `editor` | proyecto | voz, subtítulos, música, SFX, ritmo → `proyecto/renders/*.mp4` |
| 6 | `validador` (puerta B: video) | render + guion | `06-validacion-video.md` → APROBADO / CAMBIOS |
| 7 | `publicador` | video aprobado | `listos-para-subir/<NN-slug>/` (mp4 + YOUTUBE.md + TIKTOK.md) |
| 8 | `analista` | métricas tras publicar | `canal/metricas.md` + `canal/aprendizajes.md` |

Reglas del flujo:
- Si una puerta del validador dice CAMBIOS, vuelve al agente responsable con la lista y se valida otra vez. Máximo 3 vueltas; después se le pregunta al usuario.
- **El usuario aprueba** el guion (después de la puerta A) y el preview del video (antes del render final). No se renderiza el final sin su visto bueno.
- Las etapas 1 y 8 pueden ir en paralelo con otros videos; las demás van en orden.

## Estructura

```
videos/<NN-slug>/            # NN = número de video, slug = tema-corto
  01-investigacion.md
  02-guion.md
  03-validacion-guion.md
  proyecto/                  # proyecto HyperFrames (hf init)
  06-validacion-video.md
listos-para-subir/<NN-slug>/ # lo único que el usuario necesita para subir
  <NN-slug>.mp4
  YOUTUBE.md
  TIKTOK.md
canal/
  ideas.md                   # banco de temas
  metricas.md                # vistas, retención, etc. por video
  aprendizajes.md            # qué funciona / qué no (lo escribe el analista, lo lee el guionista)
```

## Formato por defecto (se ajusta cuando el usuario pase la idea)

- 1080×1920, 30 fps, 40–60 s.
- Gancho en el segundo 0: el primer cuadro ya es la miniatura (imagen fuerte + texto).
- Narración en español, tono de "echar el cuento" (colombiano, cercano, con humor cuando el tema lo permite; respetuoso en tragedias).
- Subtítulos palabra a palabra, siempre con voz, música y SFX.
- Cierre con pregunta o gancho a seguir el canal.

## Herramientas

- HyperFrames v0.10.25. En zsh: `SK=/home/balckyshadown/.claude/plugins/cache/hyperframes/hyperframes/0.10.25/skills; hf(){ node $SK/hyperframes/scripts/plugin-cli.mjs "$@"; }`
  - Guías: `$SK/hyperframes/SKILL.md`, `$SK/hyperframes-cli/SKILL.md`, `$SK/hyperframes-registry/SKILL.md`, `$SK/media-use/SKILL.md`. Leerlas antes de construir.
  - `hf init`, `hf check --json`, `hf snapshot --at 1,2`, `hf preview --background` (Studio en http://127.0.0.1:3002).
  - **Render final siempre con** `hf render --workers 1 --no-browser-gpu --experimental-fast-capture=false`: con la captura por GPU en paralelo salieron cuadros rotos (franjas desplazadas) en el video 02. Después del render, buscar saltos con `ffmpeg -vf "scale=270:-1,select='gt(scene,0.08)',showinfo"`: solo deben salir cortes de escena y efectos intencionales.
- Voz: HeyGen TTS (sesión iniciada, plan Free) vía `$SK/media-use/audio/scripts/heygen-tts.mjs`. Música/SFX: `hf media-use resolve --type bgm|sfx`.

## Reglas fijas

- **Proyecto aislado**: todo se crea desde cero aquí. No copiar personajes, assets, música ni código de `~/dropshipping`, `~/hotmart` ni otros proyectos.
- **Precisión**: cada fecha, nombre, cifra y lugar del guion sale del `01-investigacion.md` con fuente. Si un dato es disputado, el guion lo dice ("según la leyenda", "las cifras varían").
- **Mito ≠ hecho**: las leyendas se cuentan como leyendas.
- Personas vivas o recientes: solo hechos documentados, nada que se pueda leer como acusación sin sustento.
- Tragedias: sin morbo ni violencia gráfica (políticas de YouTube/TikTok); respeto por las víctimas.
- Derechos: nada de música, imágenes o fragmentos de obras con copyright. Citas de García Márquez u otros autores: máximo una frase corta, atribuida.
- No subir nada a las plataformas: el usuario sube a mano desde `listos-para-subir/`.

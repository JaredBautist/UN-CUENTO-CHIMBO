# Un Cuento Chimbo

Shorts verticales (YouTube y TikTok) que echan el cuento de Colombia: historia, mitos, personajes. Cada video se hace 100 % con [HyperFrames](https://github.com/heygen-com/hyperframes) (HTML, CSS, SVG y GSAP), sin footage de stock, con un equipo de agentes de Claude Code.

## Videos

| # | Tema | Carpeta |
|---|------|---------|
| 01 | Armero | `videos/01-armero` |
| 02 | La arepa | `videos/02-arepa` |
| 03 | El hombre caimán | `videos/03-hombre-caiman` |
| 04 | Cien años de soledad | `videos/04-cien-anos` |
| 05 | El origen de las guerrillas | `videos/05-origen-guerrillas` |
| 06 | Izquierda y derecha | `videos/06-izquierda-derecha` |

## Cómo se hace un video

investigador → guionista → validador (guion) → **apruebas** → creador visual + editor → validador (video) → **apruebas** → publicador → analista

La sesión principal de Claude Code orquesta; las reglas están en [`CLAUDE.md`](CLAUDE.md) y cada agente en `.claude/agents/`.

## Estructura

```
videos/<NN-slug>/   investigación, guion, validaciones y proyecto HyperFrames
listos-para-subir/  título, descripción y hashtags de cada video
canal/              estilo, personajes, ideas, aprendizajes y librería común (lib/)
.claude/agents/     los agentes
PROMPT.md           con qué arrancar un video nuevo
```

## Quién hace qué

El canal lo llevan dos personas:

- **Nicho e ideas:** busca el tema y lo anota en `canal/ideas.md` (por qué interesa, a quién, referencias).
- **Contenido:** toma la idea, corre el prompt maestro, aprueba guion y preview, y sube el video.

Antes de empezar, `git pull`; al terminar, `git add -A && git commit -m "video NN" && git push`.

## Instalación

1. Node 22 o superior, Python 3, FFmpeg y Git.
2. [Claude Code](https://claude.com/claude-code).
3. El proyecto:
   ```sh
   git clone https://github.com/JaredBautist/UN-CUENTO-CHIMBO.git
   cd UN-CUENTO-CHIMBO
   python -m venv .venv && source .venv/bin/activate
   pip install numpy faster-whisper
   claude
   ```
4. Dentro de Claude Code, el plugin HyperFrames:
   ```
   /plugin marketplace add heygen-com/hyperframes
   /plugin install hyperframes@hyperframes
   ```
5. Iniciar sesión en HeyGen (voz; el plan Free sirve, con cupo mensual), también dentro de Claude Code:
   ```
   ! npx hyperframes auth login
   ```

El proyecto se hizo con HyperFrames **0.10.25**. Si se instala otra versión, pídele a Claude que ajuste la ruta en `CLAUDE.md`, los agentes y los `audio/voz.py`.

`mcp__oficina__avance`, que mencionan los agentes, es un plugin local que no viene en el repo. Es solo visual y no hace falta.

## Prompt para buscar ideas de nicho

Para quien busca los temas:

```
Ayúdame a buscar ideas para Un Cuento Chimbo, Shorts sobre Colombia (historia, mitos, leyendas, gobierno, personajes, catástrofes, lugares, fauna y flora).

Lee CLAUDE.md, canal/ideas.md, canal/metricas.md, canal/aprendizajes.md y la lista de videos/ para no repetir temas.
Nicho o interés de hoy: <opcional>

Propón 5 temas. De cada uno: gancho de máximo 6 palabras, por qué puede pegar ahora, a quién le interesa, 2 fuentes para verificarlo y sus riesgos (datos disputados, política, víctimas, derechos de autor). Sepáralos entre lo que muestran nuestras métricas y lo que es corazonada tuya; no inventes cifras.
Cuando yo elija, anótalo en canal/ideas.md con la fecha. No empieces a producir.
```

## Prompt maestro

Para producir. Abre `claude` en la carpeta del proyecto, pega todo y llena lo que está entre `< >`:

```
Vamos con un video nuevo de Un Cuento Chimbo. Háblame en español, cercano y breve.

== EL VIDEO ==
Tema: <tema; si está vacío, propón 3 desde canal/ideas.md y espera a que elija>
Enfoque: <qué interesa contar>
Público: <a quién le hablamos>
Tono: <alegre | misterio | trágico | serio; si está vacío, decídelo y dímelo>
Referencias o ideas visuales: <opcional>

== TU PAPEL ==
Eres el jefe: no haces el trabajo de cada etapa, lanzas al agente que toca, le pasas la carpeta del video y revisas lo que devuelve antes de seguir.
Lee primero: CLAUDE.md, canal/estilo.md, canal/personajes.md, canal/ideas.md, canal/aprendizajes.md, canal/metricas.md y el último video terminado en videos/.
Carpeta nueva: videos/<NN-slug>/ con el siguiente número libre.

== FLUJO ==
1. investigador -> 01-investigacion.md: cada fecha, nombre, cifra y lugar con fuente; marca hechos, datos disputados y leyendas; referencias visuales de la época (ropa, paisaje, fauna, flora, objetos).
2. guionista -> 02-guion.md: solo datos de la investigación, 120 a 160 palabras, gancho en el segundo 0, un giro cada 8 a 10 s, cierre con pregunta. Tabla de escenas con narración, lo que se ve, texto en pantalla y efectos.
3. validador (puerta A) -> 03-validacion-guion.md. Si dice CAMBIOS, vuelve al responsable (máximo 3 vueltas y luego me preguntas).
   PARADA: muéstrame gancho, narración completa y dudas. No sigas sin mi aprobación.
4. creador-visual -> proyecto/ en HyperFrames, todo dibujado y animado, reutilizando canal/lib/ucc.js y copiando allí las mejoras.
5. editor -> voz HeyGen, subtítulos palabra a palabra, música, efectos, ritmo. Voz: Ignacio (LW2FI2I4C2gkNttuxSBS) para lo serio o trágico; Curious Diego (72cbcf091d9d48998ce10d7b5c2d569e) para lo alegre. Revisa canal/estilo.md por si cambió.
   PARADA: abre el preview (hf preview --background) y espera mi aprobación. Sin ella no hay render final.
6. Render: hf render --workers 1 --no-browser-gpu --experimental-fast-capture=false
7. validador (puerta B) -> 06-validacion-video.md.
8. publicador -> listos-para-subir/<NN-slug>/: mp4, YOUTUBE.md, TIKTOK.md y HASHTAGS.md (3 títulos, descripción con fuentes, hashtags, portada, hora sugerida, comentario para fijar y lista de subida).
9. 24 a 72 h después, cuando te pase capturas o enlaces: analista -> canal/metricas.md y canal/aprendizajes.md.

== CALIDAD VISUAL ==
- 1080x1920, 30 fps, 40 a 60 s. El primer cuadro ya es la miniatura: imagen fuerte y texto corto.
- Personajes que actúan, escenarios por capas con parallax, cámara siempre en movimiento, luz según hora y clima.
- Sin anacronismos. Paisaje, fauna y flora correctos para la región.
- Caras y objetos clave fuera de la franja de subtítulos (y 1020 a 1260); textos arriba (y 340 a 620). Revisa también el primer y último cuadro de cada movimiento de cámara.
- Subtítulos legibles en celular, lejos del borde derecho y del 15 % inferior.

== CONTROL ANTES DE ENTREGAR ==
- hf check --json sin errores.
- Snapshots de cada escena, mirados por ti: nada encimado, cortado o tapando caras.
- Audio cerca de -14 LUFS, pico <= -1 dBTP, voz al menos 10 dB sobre la música.
- ffmpeg -i video.mp4 -vf "scale=270:-1,select='gt(scene,0.08)',showinfo" -f null - : solo cortes de escena y efectos a propósito.
- Ustedes no pueden oír el audio: pídeme que lo escuche.

== REGLAS QUE NO SE ROMPEN ==
- Verdad ante todo. Lo disputado se dice como disputado; las leyendas como leyendas.
- Política: equilibrio entre lados, sin favoritismo, sin logos ni propaganda. Personas vivas: solo hechos documentados.
- Tragedias: sin morbo ni violencia gráfica, con respeto por las víctimas.
- Derechos: nada de música, imágenes ni fragmentos con copyright; cita máximo una frase corta y atribuida. Anota licencias y créditos en audio/CREDITOS.md.
- No descargues de sitios que prohíben programas en su robots.txt.
- No subas, publiques ni pagues nada: eso lo hacemos nosotros a mano.

Al final de cada etapa dime en pocas líneas qué quedó, qué no se pudo comprobar y qué necesitas de mí.
```

## Lo que no está en el repo

Los videos y renders (`.mp4`) y los temporales. Están las voces, la música y los efectos, así que cada video se puede volver a renderizar:

```sh
npx hyperframes render --workers 1 --no-browser-gpu --experimental-fast-capture=false
```

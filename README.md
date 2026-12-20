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

## Prompt maestro

Abre `claude` en la carpeta del proyecto, pega esto y cambia lo que está entre `< >`:

```
Vamos con un video nuevo de Un Cuento Chimbo. Tú eres el jefe: orquestas y lanzas un agente por etapa, con el flujo y las reglas de CLAUDE.md. Háblame en español, cercano y breve.

Tema: <el tema; si está vacío, propón 3 a partir de canal/ideas.md y canal/aprendizajes.md y espera a que elija>
Enfoque: <qué interesa contar y a quién>

Antes de empezar lee CLAUDE.md, canal/estilo.md, canal/personajes.md y canal/aprendizajes.md. Usa el siguiente número libre en videos/<NN-slug>/.

1. investigador: 01-investigacion.md, con fuentes para cada dato.
2. guionista: 02-guion.md. Gancho en el segundo 0, 40 a 60 s, cierre con pregunta.
3. validador, puerta del guion. Si pide CAMBIOS, corrige (máximo 3 vueltas). Muéstrame el guion y ESPERA mi aprobación.
4. creador-visual y editor: escenas en HyperFrames desde cero, voz, subtítulos palabra a palabra, música y efectos. Muéstrame el preview y ESPERA mi aprobación.
5. Render final con: hf render --workers 1 --no-browser-gpu --experimental-fast-capture=false
6. validador, puerta del video.
7. publicador: listos-para-subir/<NN-slug>/ con mp4, YOUTUBE.md, TIKTOK.md y HASHTAGS.md.

Verdad ante todo: lo disputado se dice como disputado y las leyendas como leyendas. 9:16. Sin música ni imágenes con copyright. No subas nada a las plataformas: eso lo hago yo.
```

## Lo que no está en el repo

Los videos y renders (`.mp4`) y los temporales. Están las voces, la música y los efectos, así que cada video se puede volver a renderizar:

```sh
npx hyperframes render --workers 1 --no-browser-gpu --experimental-fast-capture=false
```

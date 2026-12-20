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

## Requisitos

- Claude Code
- Plugin HyperFrames v0.10.25, Node y FFmpeg
- Cuenta de HeyGen para la voz (TTS)

## Empezar

```sh
git clone https://github.com/JaredBautist/UN-CUENTO-CHIMBO.git
cd UN-CUENTO-CHIMBO
claude
```

Luego pega el texto de [`PROMPT.md`](PROMPT.md).

## Lo que no está en el repo

Videos, renders y audios (pesan demasiado) y las métricas del canal. Por eso un proyecto clonado no se renderiza tal cual: hay que volver a generar voz, música y efectos con los scripts de `audio/`. Las rutas a HyperFrames en `CLAUDE.md`, los agentes y los scripts son las del equipo original; cámbialas por las tuyas.

Render final:

```sh
hf render --workers 1 --no-browser-gpu --experimental-fast-capture=false
```

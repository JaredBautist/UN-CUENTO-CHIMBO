# Estilo del canal

## Visual (decisión del usuario, 2026-12-10)
- **Todo animado en HyperFrames**: personajes, lugares, paisajes, fauna, flora, clima, objetos. Nada de imágenes ni video de stock; todo se mueve.
- **Con personajes**: cada historia la cuentan personajes animados (gente del lugar y la época, figuras históricas) que actúan las escenas, no solo paisajes ni texto.
- Personajes propios del canal, hechos desde cero (no reusar Andrés, Camilo, Laura ni Jorge de otros proyectos). Proporciones humanas estilizadas, con expresiones, ropa de la época y animación corporal (caminar, gesticular, mirar, correr).
- Escenarios por capas con parallax, luz según la hora del día y el clima, cámara siempre en movimiento.
- El tono visual se adapta a la historia: en tragedias, paleta sobria, sin sangre ni sufrimiento explícito, con representación simbólica de los momentos duros.

## Implementación visual (desde 01-armero)
- Ilustración plana con sombras suaves, degradados de cielo y viñeta con grano que hierve a 12 fps (`UCC.acabado`).
- Personajes y escenografía con la librería del canal: `canal/lib/ucc.js` (doc en `canal/personajes.md`).
- Texto en pantalla: Oswald 700 en mayúsculas, color crema (#fbf7ee) con sombra, en la franja de arriba (y ≈ 340–620). Fechas y notas en EB Garamond itálica. Un solo acento cálido (#f0b46a) cuando hace falta.
- Franja de subtítulos libre: y ≈ 1020–1260 (la pone el editor).
- **Caras y elementos clave fuera de la franja de subtítulos** (desde 02-arepa): ni las caras de los personajes ni lo que cuenta la escena (la arepa en la mano, el objeto del gag, los ojos de un animal) van en y ≈ 1020–1260. El personaje va más arriba o más abajo, o se encuadra para que la cara quede fuera de esa franja. Cuenta también el zoom de la cámara: revisa el primer y el último cuadro de cada movimiento.
- La duración de cada escena se cambia solo en `index.html`; las escenas se estiran solas.

## Voz
- Narrador **masculino, grave, documental**. Voz elegida: HeyGen **Ignacio - Deep Spanish Narrator** `LW2FI2I4C2gkNttuxSBS`, velocidad 1.0, sin acelerar (2026-12-10, provisional hasta que el usuario la escuche en el preview).

### Voz según el tono (decisión del usuario, 2026-12-12)
- **Historias trágicas** (catástrofes, violencia, duelo): Ignacio, grave y documental.
- **Historias alegres** (comida, cultura, curiosidades, leyendas con humor): HeyGen **Curious Diego - Friendly** `72cbcf091d9d48998ce10d7b5c2d569e`, velocidad 1.0 (elegida por el usuario 2026-12-12).

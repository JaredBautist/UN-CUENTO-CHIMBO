#!/usr/bin/env python3
"""Genera subtitulos.json (bloques de 2–4 palabras, palabra clave marcada) desde words.json de la voz."""
import json, unicodedata
from pathlib import Path

A = Path(__file__).resolve().parent
TOTAL_SUBS = json.load(open(A.parent / "tiempos.json"))["total"]
ROOT = A.parents[2]
words = json.load(open(A / "voz-diego.words.json"))

w = [{"text": x["text"], "start": x["start"], "end": x["end"]} for x in words]

# Frases de palabras clave (en orden del guion); se marca la primera que aparezca en cada bloque
CLAVES = ["medio libro", "mitad equivocada", "cien años de soledad", "fantasma", "macondo", "gitanos", "insomnio", "memoria",
          "veinte aurelianos", "coronel", "guerras", "remedios", "sube al cielo", "cinco años", "real", "aracataca",
          "finca bananera", "méxico", "mercedes", "paquete", "completo", "final", "aurelianos"]
UNA_LINEA = 21  # letras que caben en una línea de 660 px
SUELTAS = {"la", "el", "de", "un", "una", "en", "y", "que", "se", "le", "te", "casi", "entre"}  # mejor no cerrar un bloque con estas
norm = lambda s: unicodedata.normalize("NFC", s.lower().strip(".,:;…¿?¡!\"'"))

# 1) frases cortadas en la puntuación; una frase de una palabra se une a la siguiente
frases, cur = [], []
for x in w:
    cur.append(x)
    if x["text"].rstrip('"')[-1] in ".,:;?!…":
        frases.append(cur); cur = []
if cur: frases.append(cur)
i = 0
while i < len(frases) - 1:
    if len(frases[i]) == 1:
        # cierre de oración suelto ("después.", "igualito.") va con la frase anterior; si no, con la siguiente
        if i > 0 and frases[i][0]["text"].rstrip('"')[-1] in ".?!" and len(frases[i - 1]) < 4:
            frases[i - 1:i + 1] = [frases[i - 1] + frases[i]]; continue
        frases[i:i + 2] = [frases[i] + frases[i + 1]]
    i += 1

# 2) cada frase en bloques de 2–4 palabras, lo más parejos posible, sin partir una palabra clave de varias palabras
def no_cortar(toks):
    prohibidos = set()
    for c in CLAVES:
        cw = c.split()
        for j in range(len(toks) - len(cw) + 1):
            if toks[j:j + len(cw)] == cw:
                prohibidos.update(range(j + 1, j + len(cw)))
    return prohibidos

bloques = []
for f in frases:
    toks, L = [norm(x["text"]) for x in f], len(f)
    malos = no_cortar(toks)
    # mejor[i] = (costo, cortes) para partir f[:i]; costo = suma de (tamaño-3)^2, menos bloques primero
    mejor = {0: (0, [])}
    for i in range(1, L + 1):
        if i < L and i in malos: continue
        for t in (2, 3, 4) if L > 1 else (1,):
            if i - t in mejor:
                c = (mejor[i - t][0] + (t - 3) ** 2 + 1 + (i < L and toks[i - 1] in SUELTAS) + 2.5 * (len(' '.join(toks[i - t:i])) > UNA_LINEA), mejor[i - t][1] + [i])
                if i not in mejor or c[0] < mejor[i][0]: mejor[i] = c
    cortes = [0] + mejor[L][1]
    bloques += [f[a:b] for a, b in zip(cortes, cortes[1:])]

out = []
for b in bloques:
    toks = [norm(x["text"]) for x in b]
    marca = set()
    for c in CLAVES:
        cw = c.split()
        for j in range(len(toks) - len(cw) + 1):
            if toks[j:j + len(cw)] == cw:
                marca = set(range(j, j + len(cw))); break
        if marca: break
    out.append({"inicio": round(b[0]["start"], 3), "fin": round(b[-1]["end"], 3),
                "texto": " ".join(x["text"] for x in b),
                "palabras": [{"texto": x["text"], "inicio": round(x["start"], 3), "fin": round(x["end"], 3),
                              "clave": j in marca} for j, x in enumerate(b)]})

assert all(1 <= len(b["palabras"]) <= 4 for b in out)
assert sum(len(b["palabras"]) for b in out) == len(words)
json.dump({"fuente": "videos/04-cien-anos/audio/voz-diego.words.json", "texto_revisado_contra": "02-guion.md",
           "estilo": {"color": "#fbf7ee", "borde": "#000", "clave": "#f0b46a", "zona_y": [1020, 1260]},
           "bloques": out}, open(A / "subtitulos.json", "w"), ensure_ascii=False, indent=1)
for b in out:
    print(f'{b["inicio"]:6.2f}-{b["fin"]:6.2f}  ' + " ".join(f'[{p["texto"]}]' if p["clave"] else p["texto"] for p in b["palabras"]))

# 3) capa de subtítulos para HyperFrames: subs.html aquí (el editor la copia a ../proyecto/compositions/ cuando se le avise) (markup estático + timeline)
import html
# Altura (top, px) por escena, según dónde queden caras y objetos clave de cada escena
# (fuera de y 1020–1260 salvo que la escena deje libre esa franja). El borde inferior del bloque (2 líneas ≈ 190 px)
# no debe pasar de y 1248 (zona segura 9:16): top ≤ 1060. Cambiar aquí y volver a correr `python3 subtitulos.py`.
TOP_ESCENA = {1: 1060, 2: 1060, 3: 1120, 4: 1120, 5: 1120, 6: 1060, 7: 1060, 8: 1060, 9: 1060, 10: 1060}  # revisado con capturas 2026-12-16
ESCENAS = json.load(open(A.parent / "tiempos.json"))["escenas"]
def escena(t): return max(e["escena"] for e in ESCENAS if e["inicio"] <= t + 1e-6)
assert all(escena(b["inicio"]) == escena(b["fin"]) for b in out), "un bloque cruza escenas"
for b in out:  # una línea puede bajar hasta 1150; dos líneas, hasta 1060
    assert TOP_ESCENA[escena(b["inicio"])] <= (1150 if len(b["texto"]) <= UNA_LINEA + 1 else 1060), f"fuera de la zona segura: {b['texto']}"
grupos, js = [], []
for i, b in enumerate(out):
    nxt = out[i + 1]["inicio"] if i + 1 < len(out) else TOTAL_SUBS
    corte = min([e["inicio"] for e in ESCENAS if e["inicio"] > b["inicio"] + 1e-6] + [TOTAL_SUBS])
    # un solo grupo visible a la vez, y nunca encima de la escena siguiente (se apaga 1 cuadro antes del corte)
    fin = round(min(nxt - 0.03, b["fin"] + 0.3, corte - 1 / 30), 3)
    assert escena(b["inicio"]) == escena(fin - 1e-3) and fin < corte, f"el grupo {i} pasa a la escena siguiente"
    spans = []
    for j, p in enumerate(b["palabras"]):
        wid = f"sb{i}-{j}"
        entra = round(max(b["inicio"], min(p["inicio"], fin - 0.26)), 3)  # ninguna palabra se ve menos de 0,2 s
        spans.append(f'<span id="{wid}" class="w{" k" if p["clave"] else ""}">{html.escape(p["texto"])}</span>')
        # la clave entra con un salto vertical, no con escala: escalar ensancha la palabra y la monta sobre la vecina
        if p["clave"]:
            js.append(f"tl.fromTo('#{wid}', {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.18, ease: 'back.out(2.5)' }}, {entra});")
        else:
            js.append(f"tl.fromTo('#{wid}', {{ opacity: 0, y: 10 }}, {{ opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' }}, {entra});")
    grupos.append(f'    <div id="sb{i}" class="g" style="top:{TOP_ESCENA[escena(b['inicio'])]}px">{" ".join(spans)}</div>')
    # fromTo explícitos: así el subtítulo también aparece al devolverse en el Studio
    js.append(f"tl.fromTo('#sb{i}', {{ autoAlpha: 0 }}, {{ autoAlpha: 1, duration: 0.001, immediateRender: false }}, {b['inicio']});")
    js.append(f"tl.fromTo('#sb{i}', {{ autoAlpha: 1 }}, {{ autoAlpha: 0, duration: 0.06, ease: 'power2.in', immediateRender: false }}, {fin - 0.06:.3f});")

SUBS_HTML = f"""<template>
  <!-- GENERADO por videos/04-cien-anos/audio/subtitulos.py desde subtitulos.json: no editar a mano -->
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 120px; top: 1036px; width: 660px; text-align: center; visibility: hidden; opacity: 0;
          font-family: Oswald, sans-serif; font-weight: 700; font-size: 74px; line-height: 1.08; color: #fbf7ee; overflow: visible;
          -webkit-text-stroke: 10px #000; paint-order: stroke fill; text-shadow: 0 4px 14px rgba(0,0,0,.55); }}
    .w {{ display: inline-block; opacity: 0; }}
    .k {{ color: #f0b46a; }}
  </style>
  <div id="root" data-composition-id="subs" data-width="1080" data-height="1920">
{chr(10).join(grupos)}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
      {chr(10) + '      '.join(js)}
      window.__timelines['subs'] = tl;
    }})();
  </script>
</template>
"""
(A / "subs.html").write_text(SUBS_HTML)
print(f"subs.html: {len(out)} grupos")

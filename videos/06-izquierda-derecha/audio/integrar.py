#!/usr/bin/env python3
"""python3 integrar.py [carpeta del proyecto]: copia subs.html y mezcla.wav y los conecta en index.html. Se puede repetir.
(copiado de videos/05-origen-guerrillas/audio/integrar.py; correr solo cuando la sesión principal avise)"""
import json, shutil, sys
from pathlib import Path

A = Path(__file__).resolve().parent
P = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else A.parent / "proyecto"
TOTAL = json.load(open(A.parent / "tiempos.json"))["total"]
idx = P / "index.html"; s = idx.read_text()
assert f'data-duration="{TOTAL}"' in s, "la duración del proyecto no coincide con tiempos.json"
(P / "assets/audio").mkdir(parents=True, exist_ok=True)
shutil.copy2(A / "mezcla.wav", P / "assets/audio/mezcla.wav"); shutil.copy2(A / "subs.html", P / "compositions/subs.html")
if 'id="subs"' not in s:
    fin = '</div>\n<script>window.__timelines["main"]'
    assert s.count(fin) == 1, "index.html cambió: agregar las dos líneas a mano"
    s = s.replace(fin, f'''  <!-- Subtitulos (GENERADOS por ../audio/subtitulos.py) -->
  <div id="subs" data-composition-id="subs" data-composition-src="compositions/subs.html" data-start="0" data-duration="{TOTAL}" data-track-index="1" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:1000"></div>
  <!-- Voz + musica + efectos (../audio/mezcla.py) -->
  <audio id="mezcla" src="assets/audio/mezcla.wav" data-start="0" data-duration="{TOTAL}" data-track-index="2"></audio>
''' + fin)
    idx.write_text(s)
print("integrado en", P)

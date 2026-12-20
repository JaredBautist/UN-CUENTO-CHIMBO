#!/usr/bin/env python3
"""Voz y tiempos del video 06. Lee la narración de ../02-guion.md (adaptado de videos/05-origen-guerrillas/audio/voz.py).

python3 voz.py --generar   gasta una toma de HeyGen y la guarda en una carpeta toma-N nueva
python3 editar.py toma-N   recorta pausas y corrige palabras -> voz-diego.wav y voz-diego.words.json
python3 voz.py             recalcula ../tiempos.json y las medidas
"""
import json, re, subprocess, sys
from pathlib import Path

A = Path(__file__).resolve().parent
SK = __import__("os").path.expanduser("~/.claude/plugins/cache/hyperframes/hyperframes/0.10.25/skills")
VOZ = "72cbcf091d9d48998ce10d7b5c2d569e"  # Curious Diego - Friendly, la del video 04
WAV, WORDS, TXT = A / "voz-diego.wav", A / "voz-diego.words.json", A / "narracion.txt"
COLA = 2.0  # s tras la voz para el cierre con el nombre del canal
ENTRA = 0.15  # la escena 9 entra este tiempo antes de su voz; la pausa de lectura queda entera en la 8

# recortes de reserva, en el orden de la sección 6 del guion; RECORTES = cuántos se aplican
RESERVA = [(6, ", hasta dentro del Partido Liberal", ""), (5, ", en mil setecientos ochenta y nueve", "")]
RECORTES = 0

filas = [l.split("|") for l in (A.parent / "02-guion.md").read_text().splitlines() if re.match(r"\|\s*\d+\s*\|", l)]
escenas = [[int(f[1]), f[3].strip()] for f in filas]
assert [e for e, _ in escenas] == list(range(1, 10))
for n, viejo, nuevo in RESERVA[:RECORTES]:
    assert viejo in escenas[n - 1][1], f"recorte no encontrado en escena {n}: {viejo}"
    escenas[n - 1][1] = escenas[n - 1][1].replace(viejo, nuevo)
habladas = escenas
assert not re.search(r"\d", "".join(t for _, t in escenas)), "número en cifras para el TTS"
texto = " ".join(t for _, t in habladas)

if "--generar" in sys.argv:
    toma = A / f"toma-{1 + max([int(d.name[5:]) for d in A.glob('toma-*')], default=0)}"
    toma.mkdir()  # si falla (disco lleno, carpeta existente) se detiene antes de gastar la toma
    subprocess.run(["node", f"{SK}/media-use/audio/scripts/heygen-tts.mjs", "--voice", VOZ, "--lang", "es", "--speed", "1.0",
                    "-o", str(toma / WAV.name), "--words", str(toma / WORDS.name), "--", texto], check=True)
    (toma / "narracion.txt").write_text(texto + "\n")
    TXT.write_text(texto + "\n")
    sys.exit(f"lista {toma.name}; falta transcribirla con Whisper (whisper.json) y correr editar.py {toma.name}")

assert TXT.read_text().strip() == texto, "el guion o RECORTES cambió desde esta toma: correr con --generar"
w = json.load(open(WORDS))
norm = lambda s: re.sub(r"[^\wáéíóúüñ]", "", s.lower())
dicho, guion = [norm(x["text"]) for x in w], [norm(p) for p in texto.split()]
assert dicho == guion, f"words.json no coincide con el guion: {[(a, b) for a, b in zip(dicho, guion) if a != b][:5]}"

dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(WAV)]))
total = round(dur + COLA, 2)
cortes, i = [0], 0
rangos = []
for _, t in habladas:
    n = len(t.split()); rangos.append((i, i + n)); i += n
cortes += [round((w[a - 1]["end"] + w[a]["start"]) / 2, 2) for a, _ in rangos[1:]] + [total]
cortes[8] = round(w[rangos[8][0]]["start"] - ENTRA, 2)
assert cortes[8] - w[rangos[8][0] - 1]["end"] >= 2.95, "faltan los 3 s para leer la ficha de la escena 8"
out = [{"escena": e, "inicio": a, "fin": b, "duracion": round(b - a, 2), "texto": t,
        "palabras": [{"texto": x["text"], "inicio": x["start"], "fin": x["end"]} for x in w[p:q]]}
       for (e, t), a, b, (p, q) in zip(escenas, cortes, cortes[1:], rangos)]
assert all(x["duracion"] > 0 for x in out)
json.dump({"voz": f"videos/{A.parent.name}/audio/{WAV.name}", "total": total, "recortes": RECORTES, "escenas": out},
          open(A.parent / "tiempos.json", "w"), ensure_ascii=False, indent=1)

print(f"voz {dur:.2f} s + cola {COLA} = {total} s · {len(w)} palabras · {len(w) / dur:.2f} pal/s · recortes {RECORTES}")
for x, (a, b) in zip(out, rangos):
    habla = w[b - 1]["end"] - w[a]["start"]
    print(f"{x['escena']:2}  {x['inicio']:6.2f}–{x['inicio'] + x['duracion']:6.2f}  {x['duracion']:5.2f} s  {b - a:2} pal  {(b - a) / habla:.2f} pal/s")
print("pausas >= 0,25 s:")
for p, q in zip(w, w[1:]):
    if q["start"] - p["end"] >= 0.25: print(f"  {p['end']:6.2f}  {q['start'] - p['end']:.2f} s  {p['text']} | {q['text']}")

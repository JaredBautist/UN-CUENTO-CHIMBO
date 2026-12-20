#!/usr/bin/env python3
"""Voz y tiempos del video 05. Lee la narración de ../02-guion.md (adaptado de videos/04-cien-anos/audio/voz.py).

python3 voz.py --generar   gasta una toma de HeyGen y la guarda en una carpeta toma-N nueva
python3 editar.py toma-N   recorta pausas y corrige palabras -> voz-ignacio.wav y voz-ignacio.words.json
python3 voz.py             recalcula ../tiempos.json y las medidas
"""
import json, re, subprocess, sys
from pathlib import Path

A = Path(__file__).resolve().parent
SK = __import__("os").path.expanduser("~/.claude/plugins/cache/hyperframes/hyperframes/0.10.25/skills")
VOZ = "LW2FI2I4C2gkNttuxSBS"  # Ignacio - Deep Spanish Narrator (canal/estilo.md, historias trágicas)
WAV, WORDS, TXT = A / "voz-ignacio.wav", A / "voz-ignacio.words.json", A / "narracion.txt"
COLA = 1.5  # s tras la voz para el cierre con el nombre del canal

# recortes de reserva, en el orden de la sección 5 del guion; RECORTES = cuántos se aplican
RESERVA = [(2, "Era La Violencia. ", ""), (10, "Cuéntanos con respeto, y síguenos.", "Cuéntanos con respeto."),
           (4, " La tierra, sin resolver.", "")]
RECORTES = 3  # recorte 3 aprobado por la sesión principal tras la toma-2 (60,14 s); toma-1: 61,57 s en bruto, unos 61 s editada con cola; con el recorte 1 solo seguía pasando de 58
# solo para el TTS: las siglas como se pronuncian (los subtítulos usan la grafía del guion)
SIGLAS = [("M-19", "eme diecinueve"), ("FARC", "Farc"), ("ELN", "e, ele, ene"), ("EPL", "e, pe, ele")]  # con comas desde la toma-3: sin ellas se comía la "pe"

filas = [l.split("|") for l in (A.parent / "02-guion.md").read_text().splitlines() if re.match(r"\|\s*\d+\s*\|", l)]
escenas = [[int(f[1]), f[3].strip()] for f in filas]
assert [e for e, _ in escenas] == list(range(1, 11))
for n, viejo, nuevo in RESERVA[:RECORTES]:
    assert viejo in escenas[n - 1][1], f"recorte no encontrado en escena {n}: {viejo}"
    escenas[n - 1][1] = escenas[n - 1][1].replace(viejo, nuevo)
def tts(t):
    for a, b in SIGLAS: t = re.sub(rf"\b{re.escape(a)}\b", b, t)
    assert not re.search(r"\d", t), f"número en cifras para el TTS: {t}"
    return t
habladas = [(e, tts(t)) for e, t in escenas]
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
out = [{"escena": e, "inicio": a, "duracion": round(b - a, 2), "texto": t}
       for (e, t), a, b in zip(escenas, cortes, cortes[1:])]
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

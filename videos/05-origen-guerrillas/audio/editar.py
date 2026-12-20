#!/usr/bin/env python3
"""python3 editar.py toma-N -> voz-ignacio.wav + voz-ignacio.words.json. No modifica la toma.
(adaptado de videos/04-cien-anos/audio/editar.py)

whisper.json: inicio y fin de cada palabra según Whisper (mismo orden que words.json). HeyGen adelanta
unos 0,2 s las palabras que siguen a una pausa; se usan los tiempos de Whisper ajustados a la envolvente.
ajustes.json: correcciones a mano de esa toma (índice de palabra -> segundo), revisadas contra la envolvente.
"""
import array, json, math, re, subprocess, sys, wave
from pathlib import Path

A = Path(__file__).resolve().parent
T = A / sys.argv[1]
MAX, AIRE, ENTRADA = 0.38, 0.70, 0.05  # MAX 0,38 deja ~0,33 s entre palabras: el piso que pidió la sesión principal
AIRE_MIN = 0.55  # las pausas serias se alargan con silencio hasta este hueco si la toma las trae más cortas
# tema serio: más aire después del gancho, después de "Entender no es justificar" y antes del cierre
CON_AIRE = ["muertos.", "justificar.", "dieciséis."]  # palabra que va antes de la pausa

with wave.open(str(T / "voz-ignacio.wav")) as f:
    par, sr = f.getparams(), f.getframerate()
    assert (par.nchannels, par.sampwidth) == (1, 2)
    pcm = array.array("h", f.readframes(f.getnframes()))
w = json.load(open(T / "voz-ignacio.words.json"))
wh = json.load(open(T / "whisper.json"))
assert len(w) == len(wh)
aj = json.load(open(T / "ajustes.json")) if (T / "ajustes.json").exists() else {}

log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(T / "voz-ignacio.wav"), "-af", "silencedetect=noise=-38dB:d=0.15",
                      "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
sil = list(zip(map(float, re.findall(r"silence_start: (-?[\d.]+)", log)), map(float, re.findall(r"silence_end: ([\d.]+)", log))))
fin = len(pcm) / sr

# 1) a qué palabra da paso cada silencio: la de inicio más cercano, con preferencia tras puntuación
ini = [x["start"] for x in wh]; ter = [x["end"] for x in wh]
antes = {}
for s, e in sil:
    if e > fin - 0.02: ter[-1] = s + 0.05; continue
    i = min(range(len(w)), key=lambda i: min(abs(wh[i]["start"] - e), abs(w[i]["start"] - e))
            - (0.3 if i == 0 or w[i - 1]["text"][-1] in ".,:;?!" else 0))
    i = aj.get("silencio_da_paso_a", {}).get(f"{e:.2f}", i)
    if i in antes: s = min(s, antes[i][0])  # dos silencios seguidos con un chasquido en medio
    antes[i] = (s, e)
for i, (s, e) in antes.items():
    ini[i] = e
    if i: ter[i - 1] = s + 0.05
for i, t in aj.get("inicios", {}).items(): ini[int(i)] = t
for i, t in aj.get("finales", {}).items(): ter[int(i)] = t
for i in range(len(w)):  # sin huecos negativos tras el ajuste
    ter[i] = max(ter[i], ini[i] + 0.04)
    if i + 1 < len(w) and i + 1 not in antes: ini[i + 1] = max(ini[i + 1], ter[i])

# 2) qué quitar: el tramo más callado dentro del silencio, lejos de la cola y del ataque
def db(t, d=0.01):
    x = pcm[int(t * sr):int((t + d) * sr)]
    return 20 * math.log10(max(1, math.sqrt(sum(v * v for v in x) / len(x))) / 32768)
quitar = [(0.0, antes[0][1] - ENTRADA)]
for i, (s, e) in sorted(antes.items()):
    if not i: continue
    tope = AIRE if w[i - 1]["text"] in CON_AIRE else MAX
    tope = aj.get("topes", {}).get(str(i), tope)  # pausa a mano para esta toma (índice de la palabra que sigue)
    n = e - s - tope
    if n < 0.01: continue
    a, b = s + 0.12, e - 0.08 - n
    cand = [a + k * 0.005 for k in range(int((b - a) / 0.005) + 1)]
    # lo que importa es que los dos bordes del empalme sean silencio y que no se parta un ruido
    t = min(cand, key=lambda t: max(db(t - 0.01), db(t), db(t + n - 0.01), db(t + n)))
    peor = max(db(t - 0.01), db(t), db(t + n - 0.01), db(t + n))
    assert peor < -55, f"empalme ruidoso ({peor:.0f} dB) antes de {w[i]['text']}"
    quitar.append((t, t + n))
    print(f"{t:6.2f}  -{n:.2f} s  queda {tope:.2f}  empalme {peor:.0f} dB  {w[i-1]['text']} | {w[i]['text']}")

# 3) audio con fundido cruzado de 5 ms en cada empalme
F = int(0.005 * sr)
out = array.array("h", pcm[round(quitar[0][1] * sr):round(quitar[1][0] * sr)])
for k, (_, b) in enumerate(quitar[1:], 1):
    j = round(b * sr); sig = round(quitar[k + 1][0] * sr) if k + 1 < len(quitar) else len(pcm)
    for q in range(F):
        z = q / F; out[q - F] = round(out[q - F] * (1 - z) + pcm[j - F + q] * z)
    out.extend(pcm[j:sig])

db_out = lambda t, d=0.01: 20 * math.log10(max(1, math.sqrt(sum(v * v for v in out[int(t * sr):int((t + d) * sr)]) / max(1, int(d * sr)))) / 32768)
mapa = lambda t: t - sum(max(0, min(t, b) - a) for a, b in quitar)
res = [{**x, "start": round(mapa(a), 3), "end": round(mapa(b), 3)} for x, a, b in zip(w, ini, ter)]
assert all(x["start"] < x["end"] for x in res) and all(p["end"] <= q["start"] + 1e-6 for p, q in zip(res, res[1:]))
assert abs(len(out) / sr - mapa(fin)) < 0.002

# 4) pausas serias más cortas que AIRE_MIN: se inserta silencio en medio del hueco (de atrás hacia adelante)
for i in reversed(range(1, len(res))):
    hueco = res[i]["start"] - res[i - 1]["end"]
    if w[i - 1]["text"] not in CON_AIRE or hueco >= AIRE_MIN: continue
    t, d = (res[i - 1]["end"] + res[i]["start"]) / 2, AIRE_MIN - hueco
    assert db_out(t) < -55, f"el punto de inserción no es silencio antes de {w[i]['text']}"
    k = round(t * sr); out[k:k] = array.array("h", bytes(2 * round(d * sr)))
    for x in res[i:]: x["start"] = round(x["start"] + d, 3); x["end"] = round(x["end"] + d, 3)
    print(f"{t:6.2f}  +{d:.2f} s  queda {AIRE_MIN:.2f}  {w[i-1]['text']} | {w[i]['text']}")
with wave.open(str(A / "voz-ignacio.wav"), "wb") as f:
    f.setparams(par); f.writeframes(out.tobytes())
json.dump(res, open(A / "voz-ignacio.words.json", "w"), ensure_ascii=False, indent=2)
print(f"{fin:.2f} s -> {len(out) / sr:.2f} s; asignación:", ", ".join(f"{e:.2f}={w[i]['text']}" for i, (_, e) in sorted(antes.items())))

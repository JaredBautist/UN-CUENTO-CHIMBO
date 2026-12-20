#!/usr/bin/env python3
"""python3 mezcla.py -> mezcla.wav (adaptado de videos/05-origen-guerrillas/audio/mezcla.py): voz + musica.wav + efectos.csv, a -14 LUFS, y mide.

efectos.csv (para mover un efecto se cambia «inicio», en segundos del video):
  desde/dura  trozo del archivo que suena      nivel  dBFS del instante más fuerte (RMS de 50 ms), antes de ceder ante la voz y del master
  repite/hasta  cada cuántos segundos se repite y hasta cuándo      filtro  filtro de ffmpeg opcional"""
import csv, json, subprocess, tempfile
from pathlib import Path
import numpy as np

A = Path(__file__).resolve().parent
SR = 48000
T = json.load(open(A.parent / "tiempos.json"))
TOTAL, N = T["total"], int(T["total"] * SR)

def cargar(p, filtro=""):
    af = ["-af", filtro] if filtro else []
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), *af, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                                        capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
def guardar(x, p):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(p)],
                   input=x.astype(np.float32).tobytes(), check=True)
def ajustar(x): return np.pad(x[:N], ((0, max(0, N - len(x))), (0, 0)))
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def fuerte(x):
    h = min(2400, len(x)); return max(db(x[i:i + h]) for i in range(0, len(x) - h + 1, 480))

def efectos():
    out = np.zeros((N, 2), np.float32)
    cortes = {str(e["escena"]): (e["inicio"], e["inicio"] + e["duracion"]) for e in T["escenas"]}
    for r in csv.DictReader(open(A / "efectos.csv")):
        t, desde, dura, nivel, fi, fo = (float(r[k]) for k in ("inicio", "desde", "dura", "nivel", "entrada", "salida"))
        a, b = cortes[r["escena"]]
        assert a - 0.1 <= t < b, f"{r['sonido']} en {t} no cae en la escena {r['escena']} ({a}-{b})"
        todo = cargar(A / f"sonidos/sfx/{r['sonido']}.mp3", r["filtro"])
        x = todo[int(desde * SR):int((desde + dura) * SR)].copy()
        assert len(x) > 0.9 * dura * SR, f"{r['sonido']}: el archivo no alcanza para {desde}+{dura} s"
        assert fuerte(x) > min(fuerte(todo) - 15, -35), f"{r['sonido']} en {t}: el trozo elegido es casi silencio"
        x *= 10 ** ((nivel - fuerte(x)) / 20)
        n = int(max(fi, 0.002) * SR); x[:n] *= np.linspace(0, 1, n)[:, None]
        n = int(max(fo, 0.005) * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]
        veces = np.arange(t, float(r["hasta"]), float(r["repite"])) if r["repite"] else [t]
        for u in veces:
            i = round(u * SR); y = x[:N - i]; out[i:i + len(y)] += y
    return out

def medir(p):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    r = r[r.rfind("Summary:"):]; return [float(r.split(k + ":")[1].split()[0]) for k in ("I", "Peak", "LRA")]

def main():
    voz, sfx = ajustar(cargar(A / "voz-diego.wav", LIMPIA)), efectos()
    mus = ajustar(cargar(A / "musica.wav")) * 10 ** (GAN_MUSICA / 20)
    # bajo la voz, la cama cede: efectos -6 dB, música -4 dB (baja en 40 ms, vuelve en 400 ms)
    h = SR // 100; e = np.array([db(voz[i:i + h]) > -50 for i in range(0, N, h)], float)
    for i in range(1, len(e)): e[i] = max(e[i], e[i - 1] - 0.025)
    e = np.convolve(np.pad(e, 2, "edge"), np.ones(5) / 5, "valid"); e = np.interp(np.arange(N) / h, np.arange(len(e)), e)[:, None]
    sfx, mus = sfx * 10 ** (-6 * e / 20), mus * 10 ** (-4 * e / 20)
    cama = mus + sfx; tmp = Path(tempfile.mkdtemp())
    guardar(voz + cama, tmp / "pre.wav")
    g, out = -14 - medir(tmp / "pre.wav")[0], A / "mezcla.wav"
    for _ in range(3):  # el limitador baja un poco el nivel: se corrige y se repite
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp / "pre.wav"), "-af",
                        f"volume={g:.2f}dB,aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample={SR}", "-c:a", "pcm_s24le", str(out)], check=True)
        I, P, LRA = medir(out)
        if abs(I + 14) < 0.1: break
        g += -14 - I
    print(f"MEZCLA {len(cargar(out)) / SR:.2f} s  {I} LUFS  pico real {P} dBTP  LRA {LRA}  (ganancia {g:+.1f} dB)")
    w = json.load(open(A / "voz-diego.words.json")); frases, cur = [], []
    for x in w:
        cur.append(x)
        if x["text"][-1] in ".:?!": frases.append(cur); cur = []
    assert not cur
    peor = 99
    print("frase                                       voz   cama  música efectos  voz-cama  peor palabra")
    for f in frases:
        c = slice(int(f[0]["start"] * SR), int(f[-1]["end"] * SR)); d = db(voz[c]) - db(cama[c]); peor = min(peor, d)
        p = min(((db(voz[s]) - db(cama[s]), x["text"]) for x in f for s in [slice(int(x["start"] * SR), int(x["end"] * SR))]), key=lambda z: z[0])
        print(f"{' '.join(x['text'] for x in f)[:40]:40s} {db(voz[c]):6.1f} {db(cama[c]):6.1f} {db(mus[c]):6.1f} {db(sfx[c]):6.1f} {d:8.1f}   {p[0]:5.1f} {p[1]}")
    flojas = sorted((db(voz[s]) - db(cama[s]), x["text"], x["start"]) for x in w for s in [slice(int(x["start"] * SR), int(x["end"] * SR))])[:8]
    print("palabras más tapadas:", "; ".join(f"{t} ({i:.1f} s) {d:.1f} dB" for d, t, i in flojas))
    x, y, d = cargar(out), ajustar(cargar(A / "musica.wav")), []
    print("escena   mezcla    voz  música  efectos  voz-cama")
    for e in T["escenas"]:
        c = slice(int(e["inicio"] * SR), int(e["fin"] * SR)); hv = np.concatenate([np.arange(int(q["inicio"] * SR), int(q["fin"] * SR)) for q in e["palabras"]])
        print(f"{e['escena']:4}   {db(x[c]):7.1f} {db(voz[hv]):6.1f} {db(mus[hv]):7.1f} {db(sfx[hv]):8.1f} {db(voz[hv]) - db(cama[hv]):9.1f}")
    # equilibrio de la escena 7: misma cama bajo las dos definiciones
    p7 = T["escenas"][6]["palabras"]; k = next(i for i, q in enumerate(p7) if q["texto"] == "La")
    n7 = int(3.1 * SR); lados = [cama[int((q["inicio"] - 0.16) * SR):][:n7] for q in (p7[0], p7[k])]
    print(f"escena 7, cama: izquierda {db(lados[0]):.1f} dB, derecha {db(lados[1]):.1f} dB")
    assert abs(db(lados[0]) - db(lados[1])) < 0.7, "la cama no es igual para los dos lados"
    print(f"PEOR frase: {peor:.1f} dB")
    assert abs(I + 14) < 0.3 and P <= -1, "volumen fuera de objetivo"
    assert peor >= 10, "la cama tapa la voz"

# la toma trae picos de -0,2 dBTP: se bajan a -6 aquí para que el máster no tenga que aplastar la mezcla entera
LIMPIA = "aresample=192000,alimiter=limit=0.5:level=false:attack=3:release=60:latency=1,aresample=48000"
GAN_MUSICA = -11.5  # la música sale de musica.py a -20 dBFS
if __name__ == "__main__": main()

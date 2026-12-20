#!/usr/bin/env python3
"""python3 musica.py -> musica.wav. Pieza original para este video, aire de cumbia, tocada con notas sueltas CC0
(sonidos/instrumentos) más bajo, guitarra y arpa sintetizados aquí. Los compases se ajustan solos a ../tiempos.json.

Novela: Sol mayor, marimba, acordeón, percusión completa. Lo real: Mi menor, guitarra y maraca. Cierre: vuelve a Sol, con remate."""
import json, subprocess
from pathlib import Path
import numpy as np

A = Path(__file__).resolve().parent
SR = 48000
T = json.load(open(A.parent / "tiempos.json"))
INI = {e["escena"]: e["inicio"] for e in T["escenas"]}
TOTAL = T["total"]
FRENO = 5.50      # la música calla cuando el dibujo se congela, justo antes de «equivocada»
PORTAZO = 49.72   # el libro se cierra: golpe y silencio
ARPEGIO = 26.00   # Remedios sube al cielo
COMPAS = 1.185    # segundos por compás de 2/4 (≈ 101 pulsos por minuto)
azar = np.random.default_rng(4)
pista = {k: np.zeros((int((TOTAL + 3) * SR), 2), np.float32) for k in ("perc", "acordeon", "guitarra", "melodia", "bajo")}

def cargar(n):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(A / f"sonidos/instrumentos/{n}.mp3"), "-ac", "1", "-ar", str(SR),
                                      "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    o = max(0, int(np.argmax(abs(x) > abs(x).max() * 0.1)) - 48)
    return x[o:] / abs(x).max()
M = {p.stem: cargar(p.stem) for p in (A / "sonidos/instrumentos").glob("*.mp3")}

def poner(p, x, t, g, pan=0.0, dura=None, tono=0.0):
    """g en dB, pan de -1 a 1, tono en semitonos."""
    if tono: x = np.interp(np.arange(0, len(x) - 1, 2 ** (tono / 12)), np.arange(len(x)), x)
    if dura: x = x[:int(dura * SR)]
    x = x.copy(); f = min(len(x) // 3, int(0.04 * SR)); x[-f:] *= np.linspace(1, 0, f)
    i = int(max(0, t + azar.normal(0, 0.003)) * SR); y = pista[p]; x = x[:len(y) - i]
    g = 10 ** ((g + azar.normal(0, 0.6)) / 20)
    y[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2); y[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def muestra(p, tabla, m, t, g, pan, dura=None):
    n, base = min(tabla, key=lambda k: abs(k[1] - m)); poner(p, M[n], t, g, pan, dura, m - base)
MARIMBA = [("marimba_a", 48), ("marimba_b", 65), ("marimba_c", 72), ("marimba_d", 79), ("marimba_e", 89)]
TROMPETA = [("trompeta_a", 65), ("trompeta_b", 82), ("trompeta_c", 74), ("trompeta_d", 77), ("trompeta_e", 84)]
marimba = lambda m, t, g=-8, pan=0.2: muestra("melodia", MARIMBA, m, t, g, pan, 1.2)
trompeta = lambda m, t, g=-17, d=0.35: muestra("melodia", TROMPETA, m, t, g, -0.3, d)

def cuerda(m, dura, brillo=0.5):
    """Karplus-Strong: cuerda pulsada."""
    n = SR / hz(m); N = int(n); r = azar.uniform(-1, 1, N)
    for _ in range(3): r = brillo * r + (1 - brillo) * np.roll(r, 1)
    out = np.empty(int(dura * SR)); k = 0
    while k < len(out):
        c = out[k:k + N]; c[:] = r[:len(c)]; r = 0.996 * (0.5 * r + 0.5 * np.roll(r, 1)); k += N
    out = np.interp(np.arange(len(out)) * (N + 0.5) / n, np.arange(len(out)), out)  # afinación exacta
    return out / abs(out).max()
def bajo(m, t, d, g=-9):
    x = np.arange(int(d * SR)) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * (2.2 + k)) for k, a in ((1, 1), (2, .5), (3, .22), (4, .08)))
    poner("bajo", s * np.minimum(1, x / 0.006), t, g, 0)

RAIZ = dict(G=43, C=36, D=38, Em=40, Am=45, B=35)
NOTAS = dict(G=(55, 59, 62, 67), C=(55, 60, 64, 67), D=(54, 57, 62, 66), Em=(52, 59, 64, 67), Am=(57, 60, 64, 69), B=(54, 59, 63, 66))
MEL = {  # acorde, [(semicorchea, nota)]
    "A": [("G", [(0, 74), (2, 71), (3, 74), (5, 79)]), ("C", [(0, 76), (2, 72), (4, 76), (6, 74)]),
          ("D", [(0, 72), (2, 69), (3, 72), (5, 78), (7, 76)]), ("G", [(0, 74), (3, 71), (4, 67)])],
    "B": [("Em", [(1, 76), (2, 79), (4, 83), (6, 81)]), ("C", [(0, 79), (3, 76), (5, 72)]),
          ("D", [(0, 74), (2, 78), (4, 81), (6, 78), (7, 76)]), ("G", [(0, 79), (4, 74), (6, 79)])]}

def percusion(t, s, nivel=0.0, guiro=True, tambor=True):
    for b in (0, 4):
        if guiro:
            poner("perc", M["guiro"], t + b * s, -15 + nivel, 0.45, 0.16)
            for k in (2, 3): poner("perc", M["guiro_corto"], t + (b + k) * s, -23 + nivel - (k == 3) * 2, 0.45, 0.09)
        poner("perc", M["maraca"], t + (b + 2) * s, -19 + nivel, -0.5)
    if tambor:
        poner("perc", M["conga_grave"], t, -13 + nivel, -0.1, 0.4)
        for k, n, g in ((2, "conga_tono", -15), (3, "conga_tono", -19), (4, "conga_slap2", -17), (6, "conga_tono2", -14), (7, "conga_tono", -17)):
            poner("perc", M[n], t + k * s, g + nivel, -0.25, 0.4, -1 if n == "conga_tono2" else 0)  # de do a si: no choca con el acorde
        poner("perc", M["campana"], t + 4 * s, -27 + nivel, 0.3, 0.25)

def fiesta(c, notas, t, s, lleno=True, mel=True):
    percusion(t, s, 0 if lleno else -3, tambor=lleno)
    r = RAIZ[c]
    for k, m in ((0, r), (4, r + 7), (6, r + 12 if r < 41 else r)): bajo(m, t + k * s, 2.2 * s * (1.6 if k == 0 else 1))
    if lleno:
        for k in (2, 6): poner("acordeon", M["acordeon_" + c], t + k * s, -15, -0.35, 0.2)
    if mel:
        for k, m in notas: marimba(m, t + k * s)

def compases(a, b):
    n = round((b - a) / COMPAS); return [(a + i * (b - a) / n, (b - a) / n / 8) for i in range(n)]

# 1 · gancho: marimba y guacharaca, sin tambor, hasta el freno de disco
for i, (t, s) in enumerate(compases(0, INI[2])):
    if t < FRENO - 0.3: fiesta(*MEL["A"][i % 4], t, s, lleno=False)
corte = int(FRENO * SR)
for y in pista.values(): y[corte:int(INI[2] * SR) - 400] = 0; y[corte - 480:corte] *= np.linspace(1, 0, 480)[:, None]
# 2 · entra la música completa
for i, (t, s) in enumerate(compases(INI[2], INI[3])):
    fiesta("D" if i else "G", [(0, 67), (2, 71), (4, 74), (6, 79)] if not i else [(0, 78), (2, 81), (4, 78), (6, 74)], t, s)
# 3 a 6 · la novela
bb = compases(INI[3], INI[7])
for i, (t, s) in enumerate(bb):
    c, notas = (MEL["A"] + MEL["A"] + MEL["B"])[i % 12]
    suave = ARPEGIO - 0.6 < t < ARPEGIO + 1.6
    fiesta(c, notas, t, s, lleno=not suave, mel=not suave)
    if i % 4 == 3 and not suave:
        for k, m in ((5, 71), (6, 74), (7, 79)): trompeta(m, t + k * s)
for k, m in enumerate((55, 59, 62, 67, 71, 74, 79, 83, 86, 91)):
    poner("melodia", cuerda(m, 1.8, 0.8), ARPEGIO + k * 0.09, -11, -0.4 + k * 0.08)
# 7 a 9 · lo real: otro color
REAL = ["Em", "C", "Am", "B", "Em", "Am", "C", "B"]
bb = compases(INI[7], INI[10])
for i, (t, s) in enumerate(bb):
    c = REAL[i % 8] if i < len(bb) - 3 else ("C", "D", "D")[i - len(bb) + 3]
    n = NOTAS[c]
    for k, j in enumerate((0, 1, 2, 3, 2, 1, 2, 1)): poner("guitarra", cuerda(n[j], 0.9, 0.55), t + k * s, -8 - (k % 2) * 3, -0.25)
    bajo(RAIZ[c], t, 6 * s, -10)
    percusion(t, s, -4, guiro=False, tambor=False)
    if i % 2 == 0: marimba(n[3] + 12 if i % 4 else n[2] + 12, t + 4 * s, -14, 0.35)
# 10 · vuelve la novela y remata
bb = compases(INI[10], TOTAL)
for k in range(4): marimba((62, 66, 69, 74)[k], INI[10] + 0.05 + k * 0.2, -12)  # las hojas corren, tensión en re
bajo(38, INI[10], 0.8, -12)
bajo(43, PORTAZO, 0.3, -5); poner("acordeon", M["acordeon_G"], PORTAZO, -9, -0.3); poner("perc", M["conga_grave"], PORTAZO, -8, 0, 0.25); marimba(67, PORTAZO, -12)
for i, (t, s) in enumerate([x for x in bb[:-1] if x[0] > PORTAZO + 0.6]):  # vuelve la cumbia con los Aurelianos
    fiesta(*(("G", MEL["A"][0][1]), ("C", MEL["A"][1][1]), ("D", [(0, 74), (2, 78)]))[min(i, 2)], t, s)
t, s = bb[-1]
for k, m in ((-4, 74), (-3, 74), (-2, 78)):
    trompeta(m, t + k * s, -9, 0.16); poner("acordeon", M["acordeon_D"], t + k * s, -12, -0.3, 0.12); poner("perc", M["timbal"], t + k * s, -14, 0.2, 0.2)
for m in (79, 74, 71): trompeta(m, t, -9, 0.6)
for m in (55, 67, 79, 91): marimba(m, t, -6)
for m in NOTAS["G"]: poner("guitarra", cuerda(m, 1.3, 0.8), t, -9, -0.2)
poner("acordeon", M["acordeon_G"], t, -7, -0.3); poner("perc", M["conga_grave"], t, -6); poner("perc", M["campana"], t, -15, 0.2); bajo(43, t, 1.2, -5)

# sala corta, suma y nivel
for k, g in dict(perc=9, acordeon=8, guitarra=0, melodia=-2, bajo=-3).items(): pista[k] *= 10 ** (g / 20)
n = int(0.7 * SR); ir = azar.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / (0.13 * SR))[:, None]; ir[:400] = 0; ir /= np.sqrt((ir ** 2).sum(0))
seco = sum(pista.values()); env = pista["melodia"] + pista["acordeon"] + pista["guitarra"] + 0.5 * pista["perc"]
L = len(seco) + n
hum = np.fft.irfft(np.fft.rfft(env, L, 0) * np.fft.rfft(ir, L, 0), L, 0)[:len(seco)]
a, b = corte + 2400, int(INI[2] * SR) - 400; hum[corte:a] *= np.linspace(1, 0, 2400)[:, None]; hum[a:b] = 0  # el freno calla también la sala
x = (seco + 0.16 * hum)[:int(TOTAL * SR)]
x[-int(0.15 * SR):] *= np.linspace(1, 0, int(0.15 * SR))[:, None]
x *= 10 ** (-20 / 20) / np.sqrt(np.mean(x[int(INI[3] * SR):int(INI[7] * SR)] ** 2))  # la novela queda a -20 dBFS
r0, r1 = int(INI[7] * SR), int(INI[10] * SR)
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
if __name__ == "__main__":
    for k, y in pista.items(): print(k, *(f"{db(y[int(INI[e]*SR):int(INI[f]*SR)]):.1f}" for e, f in ((1, 2), (3, 7), (7, 10))))
    print("pico", round(float(abs(x).max()), 2), "novela", round(db(x[int(INI[3]*SR):r0]), 1), "real", round(db(x[r0:r1]), 1), "cierre", round(db(x[r1:]), 1))
    print("remate en", round(bb[-1][0], 2), "s")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(A / "musica.wav")],
                   input=(x * min(1, 0.95 / abs(x).max())).astype(np.float32).tobytes(), check=True)

#!/usr/bin/env python3
"""python3 musica.py -> musica.wav. Pieza original para este video (método de videos/05-origen-guerrillas/audio/musica.py):
cuerdas pulsadas, clavecín, bajo y escobilla sintetizados aquí; piano, chelo, marimba, trompeta y maraca con notas sueltas CC0.
Se ajusta sola a ../tiempos.json.

1 y 2: intriga en la menor, pizzicato y chelo. 3: la misma figura pasa a do mayor y camina. 4: silencio y pasitos de marimba.
5: danza de salón en 3/4 con clavecín. 6: piano a dos manos y trompeta, aire de los años 20. 7 y 8: un solo motivo de guitarra;
en la 7 suena dos veces, idéntico, uno para cada lado. 9: tiple en 3/4, casero, con remate en el cierre sin voz."""
import json, subprocess
from pathlib import Path
import numpy as np

A = Path(__file__).resolve().parent
SR = 48000
T = json.load(open(A.parent / "tiempos.json"))
INI = {e["escena"]: e["inicio"] for e in T["escenas"]}
PAL = {e["escena"]: e["palabras"] for e in T["escenas"]}
TOTAL = T["total"]
N = int((TOTAL + 3) * SR)
FRENO = INI[4]       # la música calla con el freno
VUELVE = PAL[4][1]["fin"] + 0.12   # y vuelve después de «Pero ojo»
LADO_D = next(p["inicio"] for p in PAL[7] if p["texto"] == "La") - 0.16   # empieza la frase de la derecha
REMATE = PAL[9][-1]["fin"] + 0.10
TRAMOS = {"intriga": (0, INI[3]), "curiosa": (INI[3], FRENO), "quiebre": (VUELVE, INI[5]), "salon": (INI[5], INI[6]),
          "veinte": (INI[6], INI[7]), "neutral": (INI[7], INI[9]), "casa": (INI[9], TOTAL)}
NIVEL = dict(intriga=-20, curiosa=-20, quiebre=-21, salon=-20, veinte=-20, neutral=-21, casa=-19.5)  # dBFS de cada tramo
pista = {k: np.zeros((N, 2), np.float64) for k in TRAMOS}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def cargar(n):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(A / f"sonidos/instrumentos/{n}.mp3"), "-ac", "1", "-ar", str(SR),
                                      "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    o = max(0, int(np.argmax(abs(x) > abs(x).max() * 0.1)) - 48)
    return x[o:] / abs(x).max()

def afinacion(x):
    """nota MIDI (con decimales) de una muestra, por producto armónico: los títulos de Freesound no son fiables."""
    y = x[int(0.05 * SR):int(0.8 * SR)]; y = y * np.hanning(len(y))
    s = np.abs(np.fft.rfft(y, 8 * int(0.75 * SR))); f = np.fft.rfftfreq(8 * int(0.75 * SR), 1 / SR)
    h = s.copy()
    for k in (2, 3, 4): h[:len(s) // k] *= s[::k][:len(s) // k]
    ok = (f > 70) & (f < 1500)
    return 69 + 12 * np.log2(f[ok][np.argmax(h[ok])] / 440)

M = {p.stem: cargar(p.stem) for p in sorted((A / "sonidos/instrumentos").glob("*.mp3"))}
PIANO = [(k, afinacion(v)) for k, v in M.items() if k.startswith("piano")]
CHELO = [(k, 36.0 if k == "chelo_1" else afinacion(v)) for k, v in M.items() if k.startswith("chelo")]  # do grave (65 Hz): por debajo del detector
orden = [m for _, m in sorted(PIANO, key=lambda k: int(k[0].split("_")[1]))]
assert all(b > a for a, b in zip(orden, orden[1:])), f"afinación de piano dudosa: {PIANO}"
MARIMBA = [("marimba_a", 48), ("marimba_b", 65), ("marimba_c", 72), ("marimba_d", 79), ("marimba_e", 89)]  # las del video 04
TROMPETA = [("trompeta_a", 65), ("trompeta_b", 82), ("trompeta_c", 74), ("trompeta_d", 77), ("trompeta_e", 84)]

def poner(p, x, t, g, pan=0.0, dura=None, tono=0.0, ataque=0.0):
    if tono: x = np.interp(np.arange(0, len(x) - 1, 2 ** (tono / 12)), np.arange(len(x)), x)
    if dura: x = x[:int(dura * SR)]
    x = x.copy(); f = min(len(x) // 3, int(0.12 * SR)); x[-f:] *= np.linspace(1, 0, f)
    if ataque: n = min(len(x) // 2, int(ataque * SR)); x[:n] *= np.linspace(0, 1, n)
    i = round(t * SR); y = pista[p]; x = x[:len(y) - i]; g = 10 ** (g / 20)
    y[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2); y[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)
def muestra(p, tabla, m, t, g, pan, dura=None, ataque=0.0):
    n, base = min(tabla, key=lambda k: abs(k[1] - m)); poner(p, M[n], t, g, pan, dura, m - base, ataque)
piano = lambda p, m, t, g=-14, d=1.5, pan=0.1: muestra(p, PIANO, m, t, g, pan, d)
chelo = lambda p, m, t, d, g=-16, pan=-0.1: muestra(p, CHELO, m, t, g, pan, d, 0.25)
marimba = lambda p, m, t, g=-10, d=0.8, pan=0.15: muestra(p, MARIMBA, m, t, g, pan, d)
trompeta = lambda p, m, t, g=-20, d=0.3: muestra(p, TROMPETA, m, t, g, -0.15, d)
maraca = lambda p, t, g=-24: poner(p, M["maraca"], t, g, -0.25)

def cuerda(m, dura, brillo=0.5, cae=0.996):
    """Karplus-Strong: cuerda pulsada. El ruido sale de la nota, así la misma nota suena siempre igual."""
    n = SR / hz(m); k = int(n); r = np.random.default_rng(m).uniform(-1, 1, k)
    for _ in range(3): r = brillo * r + (1 - brillo) * np.roll(r, 1)
    out = np.empty(int(dura * SR)); i = 0
    while i < len(out):
        c = out[i:i + k]; c[:] = r[:len(c)]; r = cae * (0.5 * r + 0.5 * np.roll(r, 1)); i += k
    out = np.interp(np.arange(len(out)) * (k + 0.5) / n, np.arange(len(out)), out)
    return out / abs(out).max()
def guitarra(p, m, t, g=-12, d=1.2, pan=0.0): poner(p, cuerda(m, d, 0.5), t, g, pan)
def pizz(p, m, t, g=-12, pan=0.0): poner(p, cuerda(m, 0.45, 0.4, 0.975), t, g, pan)
def tiple(p, m, t, g=-14, d=1.6, pan=0.0):  # cuerdas dobladas: una al unísono apenas desafinada y otra a la octava
    c = cuerda(m, d, 0.85); poner(p, c, t, g, pan); poner(p, c, t + 0.012, g - 4, pan, tono=0.06); poner(p, cuerda(m + 12, d, 0.8), t + 0.006, g - 9, pan)
def clavecin(p, m, t, g=-16, d=0.9, pan=0.0):
    poner(p, cuerda(m, d, 1.0, 0.998), t, g, pan); poner(p, cuerda(m + 12, d, 1.0, 0.997), t, g - 7, pan)
def bajo(p, m, t, d, g=-10):
    x = np.arange(int(d * SR)) / SR; f = hz(m)
    poner(p, sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * (2.2 + k)) for k, a in ((1, 1), (2, .5), (3, .22))) * np.minimum(1, x / 0.006), t, g)
def escobilla(p, t, g=-26, d=0.12):
    x = np.random.default_rng(1).normal(0, 0.3, int(d * SR)); x = np.diff(x, prepend=0) * np.exp(-np.arange(len(x)) / (0.03 * SR)); poner(p, x, t, g, 0.1)

def compases(a, b, largo):
    n = max(1, round((b - a) / largo)); return [(a + i * (b - a) / n, (b - a) / n) for i in range(n)]

# 1 y 2 · intriga: figura de pizzicato en la menor con la sensible (sol#), chelo grave largo
p = "intriga"
for i, (t, c) in enumerate(compases(0, INI[3], 2.2)):
    base = [(45, 52, 57, 60), (45, 52, 56, 59), (41, 53, 57, 60), (40, 52, 56, 62)][i % 4]
    for k, j in enumerate((0, 2, 3, 2, 1, 2, 3, 2)): pizz(p, base[j], t + k * c / 8, -12 - 4 * (k % 2), 0.2 - 0.1 * (k % 4))
    chelo(p, base[0], t, c + 0.15, -15)
for dt, m in ((0.05, 45), (0.05, 33 + 24)): piano(p, m, dt, -10, 3.0)  # golpe grave desde el cuadro 0
piano(p, 76, INI[2] + 0.1, -16, 2.0); piano(p, 72, INI[2] + 1.9, -17, 2.0)

# 3 · la misma figura, ahora en do mayor y con marimba: baja la tensión y camina
p = "curiosa"
for i, (t, c) in enumerate(compases(INI[3], INI[4], 1.48)):
    base = [(48, 55, 60, 64), (45, 52, 60, 64), (41, 53, 57, 60), (43, 55, 59, 62)][i % 4]
    for k, j in enumerate((0, 2, 3, 1, 2, 3)): guitarra(p, base[j], t + k * c / 6, -12 - 3 * (k % 3 > 0), 0.7, 0.15)
    bajo(p, base[0] - 12 if base[0] > 43 else base[0], t, 0.6 * c, -13)
    for k, m in ([(0, 72), (3, 76), (4, 74)], [(0, 72), (3, 69)], [(0, 69), (2, 72), (3, 77)], [(0, 74), (3, 71)])[i % 4]: marimba(p, m, t + k * c / 6, -17)

# 4 · quiebre: pasitos de puntillas, marimba y pizzicato que se responden
p = "quiebre"
c = (INI[5] - VUELVE) / 12
for k, m in enumerate((55, None, 58, None, 59, None, 62, 61, 60, None, 55, None)):
    if m: pizz(p, m, VUELVE + k * c, -10, -0.15); marimba(p, m + 12, VUELVE + k * c, -18, 0.3)

# 5 · salón francés: danza de tres tiempos con clavecín, en sol mayor. El mismo acorde acompaña a los dos lados
p = "salon"
MEL5 = [[(0, 74), (1, 79), (1.5, 78), (2, 79)], [(0, 76), (1, 72), (2, 76)], [(0, 74), (0.5, 72), (1, 71), (2, 69)],
        [(0, 71), (1, 74), (2, 71)], [(0, 72), (0.5, 74), (1, 76), (2, 72)], [(0, 74), (1, 69), (2, 66)], [(0, 67), (1, 71), (2, 74)]]
ARM5 = [(43, 59, 62), (48, 60, 64), (50, 57, 66), (43, 59, 62), (48, 60, 64), (50, 57, 66), (43, 59, 62)]
for i, (t, c) in enumerate(compases(INI[5], INI[6], 1.366)):
    b, *ac = ARM5[i % 7]; clavecin(p, b, t, -14, c)
    for k in (1, 2):
        for m in ac: clavecin(p, m, t + k * c / 3, -22, 0.35, -0.1)
    for k, m in MEL5[i % 7]: clavecin(p, m, t + k * c / 3, -15, 0.8, 0.15)
    chelo(p, b, t, c, -24)

# 6 · años 20: piano a dos manos (bajo y acorde), escobilla y trompeta corta, en fa mayor
p = "veinte"
ARM6 = [(41, (57, 60, 65)), (38, (57, 60, 66)), (43, (58, 62, 65)), (36, (58, 60, 64))]
MEL6 = [[(0, 77), (1.5, 81), (2, 79), (3, 77)], [(0, 78), (1.5, 81), (3, 74)], [(0, 79), (1.5, 82), (2, 81), (3, 79)], [(0, 76), (1, 79), (2, 84), (3, 82)]]
for i, (t, c) in enumerate(compases(INI[6], INI[7], 1.13)):
    b, ac = ARM6[i % 4]; s = c / 4
    for k in (0, 2): piano(p, b + (7 if k else 0), t + k * s, -12, s, -0.1); bajo(p, b + (7 if k else 0), t + k * s, s, -14)
    for k in (1, 3):
        for m in ac: piano(p, m, t + k * s, -18, 0.16)
        escobilla(p, t + k * s)
    for k, m in MEL6[i % 4]: trompeta(p, m, t + k * s + (0.05 if k % 1 else 0), -21, 0.22); piano(p, m, t + k * s, -18, 0.3, 0.2)

# 7 y 8 · neutral: quintas y novenas abiertas (ni mayor ni menor), sin melodía que opine. Todo al centro
p = "neutral"
def motivo(t, c, g=0.0):
    for k, m in enumerate((43, 55, 62, 57, 62, 55, 62, 57)): guitarra(p, m, t + k * c / 8, -11 - 3 * (k > 0) + g, 0.9)
    marimba(p, 69, t + c / 2, -20 + g, 0.8, 0)
largo = LADO_D - INI[7]; c7 = largo / 2
for lado in (INI[7], LADO_D):
    for k in range(2): motivo(lado + k * c7, c7)
for t, c in compases(INI[8], INI[9], c7): motivo(t, c, -1.5)

# 9 · casa: tiple en tres tiempos, sol mayor, y remate cuando la voz termina
p = "casa"
for i, (t, c) in enumerate(compases(INI[9], REMATE, 1.2)):
    b, ac, mel = [(43, (59, 62, 67), (74, 71)), (48, (60, 64, 67), (76, 72)), (50, (57, 62, 66), (74, 69))][i % 3]
    bajo(p, b, t, 0.5 * c, -13); bajo(p, b + 7, t + 2 * c / 3, 0.3 * c, -16)
    for k in (1 / 6, 1 / 3, 1 / 2, 5 / 6):
        for q, m in enumerate(ac): tiple(p, m, t + k * c + q * 0.012, -20, 0.5)
    guitarra(p, mel[0], t, -15, 0.9, 0.15); guitarra(p, mel[1], t + c / 2, -16, 0.9, 0.15); maraca(p, t + c / 3); maraca(p, t + 2 * c / 3)
for k, m in enumerate((62, 66, 67, 69, 71, 74)): tiple(p, m, REMATE + k * 0.12, -12 + k * 0.4, 0.6)  # subida en re
FIN = REMATE + 0.80
for q, m in enumerate((43, 50, 55, 59, 62, 67, 79)): tiple(p, m, FIN + q * 0.03, -15, 1.6); guitarra(p, m, FIN + q * 0.03, -17, 1.6)
bajo(p, 43, FIN, 1.4, -13); marimba(p, 79, FIN, -17, 1.2); maraca(p, FIN, -16)

# sala corta por tramo, corte limpio entre tramos y nivel de cada uno
n = int(0.8 * SR); rng = np.random.default_rng(6)
ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / (0.16 * SR))[:, None]; ir[:400] = 0; ir /= np.sqrt((ir ** 2).sum(0))
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
x = np.zeros((N, 2))
for k, (a, b) in TRAMOS.items():
    y = pista[k]; L = N + n
    y = y + 0.15 * np.fft.irfft(np.fft.rfft(y, L, 0) * np.fft.rfft(ir, L, 0), L, 0)[:N]
    i, j = int(a * SR), int(b * SR); y[j:] = 0  # ningún tramo suena encima del siguiente
    f = int((0.01 if k == "curiosa" else 0.06) * SR); y[j - f:j] *= np.linspace(1, 0, f)[:, None]
    x += y * 10 ** ((NIVEL[k] - db(y[i:j])) / 20)
x = x[:int(TOTAL * SR)]; x[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))[:, None]

if __name__ == "__main__":
    print("afinación:", ", ".join(f"{k}={m:.1f}" for k, m in PIANO + CHELO))
    for k, (a, b) in TRAMOS.items(): print(f"{k:8} {a:6.2f}-{b:6.2f}  {db(x[int(a * SR):int(b * SR)]):6.1f} dBFS  pico {abs(x[int(a * SR):int(b * SR)]).max():.2f}")
    a, b, n7 = int(INI[7] * SR), int(LADO_D * SR), int(largo * SR) - SR // 8
    izq, der = x[a:a + n7], x[b:b + n7]
    print(f"escena 7: izquierda {db(izq):.2f} dBFS, derecha {db(der):.2f} dBFS; remate en {FIN:.2f} s; pico {abs(x).max():.2f}")
    assert abs(db(izq) - db(der)) < 0.3, "la música no es igual para los dos lados"
    assert abs(x).max() < 1
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(A / "musica.wav")],
                   input=x.astype(np.float32).tobytes(), check=True)

#!/usr/bin/env python3
"""python3 musica.py -> musica.wav. Pieza original para este video, sobria: drone grave y aire sintetizados aquí, más
piano y chelo tocados con notas sueltas CC0 (sonidos/instrumentos). Sin percusión, sin marcha, sin melodía conocida.
Se ajusta sola a ../tiempos.json (método de videos/04-cien-anos/audio/musica.py).

Re menor. 1 gancho: drone y aire. 2 La Violencia: el drone se tensa (segunda menor encima) y sube el chelo.
3 a 5: piano lento, acordes quietos. 6: la música baja casi a nada. 7 nacimiento de los grupos: pulso contenido de
piano sobre chelo. 8 víctimas: casi silencio, tres notas de piano. 9 paz: luz cálida en Fa mayor, el piano abre.
10: queda una última nota."""
import json, subprocess
from pathlib import Path
import numpy as np

A = Path(__file__).resolve().parent
SR = 48000
T = json.load(open(A.parent / "tiempos.json"))
INI = {e["escena"]: e["inicio"] for e in T["escenas"]}
TOTAL = T["total"]
azar = np.random.default_rng(5)
N = int((TOTAL + 3) * SR)
pista = {k: np.zeros((N, 2), np.float32) for k in ("drone", "piano", "chelo")}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def cargar(n):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(A / f"sonidos/instrumentos/{n}.mp3"), "-ac", "1", "-ar", str(SR),
                                      "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    o = max(0, int(np.argmax(abs(x) > abs(x).max() * 0.1)) - 48)
    return x[o:] / abs(x).max()

def afinacion(x):
    """nota MIDI (con decimales) de una muestra, por producto armónico del espectro: los títulos de Freesound no son fiables."""
    y = x[int(0.05 * SR):int(0.8 * SR)] * np.hanning(int(0.75 * SR))
    s = np.abs(np.fft.rfft(y, 8 * len(y))); f = np.fft.rfftfreq(8 * len(y), 1 / SR)
    h = s.copy()
    for k in (2, 3, 4): h[:len(s) // k] *= s[::k][:len(s) // k]
    ok = (f > 70) & (f < 1500); f0 = f[ok][np.argmax(h[ok])]  # sobre 70 Hz: algunas notas altas traen un golpe grave
    return 69 + 12 * np.log2(f0 / 440)

M = {p.stem: cargar(p.stem) for p in sorted((A / "sonidos/instrumentos").glob("*.mp3"))}
PIANO = [(k, afinacion(v)) for k, v in M.items() if k.startswith("piano")]
CHELO = [(k, afinacion(v)) for k, v in M.items() if k.startswith("chelo")]
orden = [m for _, m in sorted(PIANO, key=lambda k: int(k[0].split("_")[1]))]
assert all(b > a for a, b in zip(orden, orden[1:])), f"afinación de piano dudosa: {PIANO}"  # el pack va en terceras mayores

def poner(p, x, t, g, pan=0.0, dura=None, tono=0.0, ataque=0.0):
    """g en dB, pan de -1 a 1, tono en semitonos, ataque en s (para que el chelo entre sin golpe)."""
    if tono: x = np.interp(np.arange(0, len(x) - 1, 2 ** (tono / 12)), np.arange(len(x)), x)
    if dura: x = x[:int(dura * SR)]
    x = x.copy(); f = min(len(x) // 3, int(0.3 * SR)); x[-f:] *= np.linspace(1, 0, f)
    if ataque: n = min(len(x) // 2, int(ataque * SR)); x[:n] *= np.linspace(0, 1, n)
    i = int(max(0, t + azar.normal(0, 0.004)) * SR); y = pista[p]; x = x[:len(y) - i]
    g = 10 ** ((g + azar.normal(0, 0.5)) / 20)
    y[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2); y[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)

def muestra(p, tabla, m, t, g, pan, dura=None, ataque=0.0):
    n, base = min(tabla, key=lambda k: abs(k[1] - m)); poner(p, M[n], t, g, pan, dura, m - base, ataque)
piano = lambda m, t, g=-14, pan=0.15, d=4.0: muestra("piano", PIANO, m, t, g, pan, d)
chelo = lambda m, t, d, g=-16, pan=-0.2: muestra("chelo", CHELO, m, t, g, pan, d, ataque=0.6)

# drone: re grave con parciales que laten despacio, más un aire de ruido filtrado; ENV_DRONE da su nivel por escena
t = np.arange(N) / SR
def tono(f, a, lfo):
    return a * np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * lfo * t))
re1 = tono(hz(38), 1.0, 0.07) + tono(hz(38) * 1.003, 0.7, 0.05) + tono(hz(50), 0.35, 0.09) + tono(hz(57), 0.18, 0.11)
tension = tono(hz(51), 0.22, 0.13) + tono(hz(51) * 1.004, 0.15, 0.1)  # mi bemol encima del re: segunda menor
ruido = azar.normal(0, 1, N)
for _ in range(3): ruido = np.convolve(ruido, np.ones(64) / 64, "same")  # aire: ruido muy filtrado
ruido *= 0.6 / np.std(ruido)
def env(puntos): return np.interp(t, *zip(*puntos))
E = INI
ENV_DRONE = [(0, 0.55), (E[2], 0.6), (E[3] - 0.5, 0.75), (E[4], 0.5), (E[6], 0.4), (E[6] + 0.8, 0.12), (E[7], 0.15),
             (E[7] + 1.5, 0.35), (E[8] - 0.6, 0.35), (E[8] + 1.2, 0.0), (E[9], 0.0), (E[9] + 1.0, 0.18), (TOTAL - 1.0, 0.18), (TOTAL, 0)]
ENV_TENSION = [(0, 0), (E[2], 0), (E[2] + 0.8, 1), (E[3] - 0.3, 1), (E[3] + 1.0, 0.2), (E[4], 0), (TOTAL, 0)]
ENV_AIRE = [(0, 0.25), (E[2], 0.35), (E[3], 0.2), (E[6], 0.1), (E[8], 0.0), (E[9], 0.05), (TOTAL, 0.05)]
d = re1 * env(ENV_DRONE) + tension * env(ENV_TENSION) + ruido * env(ENV_AIRE) * 0.25
d[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))  # entra desde el cuadro 0, sin clic
pista["drone"][:, 0] = d * 0.9; pista["drone"][:, 1] = np.roll(d, 240) * 0.9

# 1 · gancho: una nota de piano grave con el «muertos»
piano(38, 0.15, -12, 0); piano(50, 0.15, -16, 0.1)
piano(45, E[2] - 0.9, -17)
# 2 · La Violencia: el chelo sube re -> mi bemol, tenso
chelo(50, E[2] + 0.1, 2.6, -15); chelo(51, E[2] + 2.6, 2.4, -14)
# 3 a 5 · acordes quietos de piano: re menor, si bemol, sol menor, la
ACORDES = [(E[3] + 0.1, (50, 57, 62)), (E[4] + 0.1, (46, 53, 62)), (E[4] + 2.9, (43, 55, 58, 62)), (E[5] + 0.05, (45, 52, 61))]
for t0, notas in ACORDES:
    for k, m in enumerate(notas): piano(m, t0 + k * 0.05, -17 - k)
chelo(38, E[3] + 0.2, E[5] - E[3], -18)
piano(38, 19.22, -12, 0)  # nota grave con el brillo de Cuba (animación: 19,22)
# 6 · respiro: solo el drone, muy bajo, y una nota alta que queda
piano(69, E[6] + 0.4, -22, 0.3, 4.5)
# 7 · nacen los grupos: pulso contenido de piano en la, cuatro apoyos (uno por grupo), chelo en re
pulso = np.linspace(E[7] + 0.3, INI[8] - 1.0, 12)
for k, t0 in enumerate(pulso): piano(57 if k % 3 else 62, t0, -19 if k % 3 else -16, 0.2, 2.0)
chelo(50, E[7] + 0.2, (E[8] - E[7]) * 0.5, -18); chelo(46, E[7] + (E[8] - E[7]) * 0.5, (E[8] - E[7]) * 0.5 - 0.3, -18)
# 8 · víctimas: casi silencio, tres notas sueltas
for k, (m, dt) in enumerate(((62, 0.6), (60, 3.2), (57, 5.8))): piano(m, E[8] + dt, -21 - k, 0.1, 3.5)
# 9 · paz: luz cálida en fa mayor, el piano abre en arpegio y el chelo sostiene
for k, m in enumerate((41, 53, 57, 60, 65, 69)): piano(m, E[9] + 0.15 + k * 0.16, -8 - (k > 2) * 2, -0.1 + k * 0.06, 5.0)
for k, m in enumerate((46, 58, 62, 65)): piano(m, E[9] + 2.6 + k * 0.16, -9, 0.1, 4.0)
chelo(53, E[9] + 0.3, E[10] - E[9] + 0.5, -9, -0.1)  # la paz sube apenas por encima del resto
# 10 · última nota: re mayor abierto que se apaga con la radio
for k, m in enumerate((38, 50, 57, 66)): piano(m, E[10] + 0.4 + k * 0.08, -14 - k, 0, 4.5)
piano(62, 56.29, -15, 0.2, 2.1)  # última nota con el nombre del canal (animación: 56,29)

# sala, suma y nivel
for k, g in dict(drone=-4, piano=0, chelo=0).items(): pista[k] *= 10 ** (g / 20)
n = int(1.6 * SR); ir = azar.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / (0.45 * SR))[:, None]; ir[:600] = 0; ir /= np.sqrt((ir ** 2).sum(0))
seco = sum(pista.values()); hum_in = pista["piano"] + pista["chelo"]
L = len(seco) + n
hum = np.fft.irfft(np.fft.rfft(hum_in, L, 0) * np.fft.rfft(ir, L, 0), L, 0)[:len(seco)]
x = (seco + 0.3 * hum)[:int(TOTAL * SR)]
x[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))[:, None]
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
x *= 10 ** (-20 / 20) / np.sqrt(np.mean(x[:int(E[8] * SR)] ** 2))  # escenas 1 a 7 a -20 dBFS
if __name__ == "__main__":
    print("afinación piano:", ", ".join(f"{k}={m:.1f}" for k, m in PIANO))
    print("afinación chelo:", ", ".join(f"{k}={m:.1f}" for k, m in CHELO))
    for e in range(1, 11):
        a, b = int(INI[e] * SR), int((INI[e + 1] if e < 10 else TOTAL) * SR)
        print(f"escena {e:2}  {db(x[a:b]):6.1f} dBFS")
    print("pico", round(float(abs(x).max()), 2))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(A / "musica.wav")],
                   input=(x * min(1, 0.95 / abs(x).max())).astype(np.float32).tobytes(), check=True)

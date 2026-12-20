#!/usr/bin/env python3
"""Mezcla de 03-hombre-caiman: voz (Diego) + música + SFX -> mezcla.wav, y mide loudness/inteligibilidad.
Uso: python3 mezcla.py   (desde cualquier carpeta). Fuente única de tiempos/volúmenes: PISTAS y MUSICA_ENV."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

A = Path(__file__).resolve().parent
VOZ = A / "voz-diego.wav"
WORDS = A / "voz-diego.words.json"
TOTAL = json.load(open(A.parent / "tiempos.json"))["total"]  # 49.7
SR = 48000
S = ".media/audio/sfx/"
def fs(nombre, n): return f"Freesound CC0 (vía Openverse) — «{nombre}» #{n}"  # autor y URL exactos: .media/manifest.jsonl

V = ".media/audio/voces/"
LIM = "lowpass=f=2200,aecho=0.8:0.6:60:0.3"  # sonido lejano

# archivo, inicio(s), recorte inicial, duración, ganancia dB, fade in, fade out, filtro extra, loop, escena, qué es, fuente
PISTAS = [
    # 1 · orilla al atardecer (0–4.72)
    (S+"sfx_002.mp3", 0.00, 0, 0.5, -10, 0, 0.1, "", False, 1, "chapoteo (asoma del agua)", fs("Small Water Splash 1_1", 478705)),
    (S+"sfx_015.mp3", 0.00, 0, 11.82, -22, 0, 1.0, "", True, "1–2", "río tranquilo", fs("Small River edited", 587124)),
    (S+"sfx_032.mp3", 0.00, 0, 4.72, -26, 0, 0.8, "", True, 1, "chicharras", fs("Cicadas", 272168)),
    (S+"sfx_016.mp3", 3.40, 0, 0.8, -14, 0, 0.3, "", False, 1, "papel de periódico que cae", fs("Paper Crumpled 001", 197179)),
    # 2 · el chismoso entre los juncos (4.72–11.82)
    (S+"sfx_042.mp3", 7.40, 0, 1.5, -18, 0.1, 0.5, "", False, 2, "juncos que se mueven", fs("bushmovement.wav", 106114)),
    (S+"sfx_029.mp3", 9.20, 0, 2.6, -26, 0.2, 0.8, LIM, False, 2, "risas lejanas de las lavanderas", fs("Small Crowd Laughing", 138112)),
    (V+"ahi-esta.wav", 10.90, 0, 1.54, -22, 0, 0.2, LIM, False, 2, "«¡Ahí está! ¡Ey!» lejano", "HeyGen TTS (voz Leanne, cuenta del usuario)"),
    (S+"sfx_027.mp3", 11.30, 0, 1.4, -18, 0, 0.4, "", False, 2, "pasos que corren", fs("Footsteps Gravel Running-Stop", 436525)),
    # 3 · el brujo y las pócimas (11.82–17.91)
    (S+"sfx_004.mp3", 11.82, 0, 6.09, -18, 0.4, 0.8, "", False, 3, "viento de la Alta Guajira", fs("Sandy Breeze (foley)", 182868)),
    (S+"sfx_005.mp3", 13.65, 0, 1.0, -14, 0, 0.3, "", False, 3, "tintineo de frascos", fs("Glass Bottle Clink", 135039)),
    (S+"sfx_006.mp3", 14.60, 0, 2.6, -20, 0.2, 0.6, "", False, 3, "burbujeo de pócima", fs("Bubbles 003.wav", 539820)),
    (S+"sfx_013.mp3", 17.05, 0, 0.4, -14, 0, 0.1, "", False, 3, "whoosh (se toma la roja)", fs("whip03.wav", 72191)),
    (S+"sfx_036.mp3", 17.25, 0, 1.2, -14, 0, 0.4, "", False, 3, "puf mágico: queda caimán", fs("Magic Missiles.wav", 249817)),
    # 4 · el amigo riega la blanca (17.91–22.43)
    (S+"sfx_038.mp3", 17.91, 0, 4.52, -24, 0.3, 0.6, "", True, 4, "grillos de noche", fs("crickets night forest", 453862)),
    (S+"sfx_014.mp3", 17.95, 0, 1.2, -18, 0, 0.4, "", False, 4, "el caimán sale del agua", fs("Big Splash.wav", 316744)),
    (S+"sfx_007.mp3", 18.95, 0, 1.1, -20, 0, 0.3, "", False, 4, "grito cómico del amigo", fs("Cartoon Scream 1.wav", 416840)),
    (S+"sfx_030.mp3", 19.60, 0, 1.0, -14, 0, 0.3, "", False, 4, "frasco que se rompe", fs("Glass Break 1.wav", 371094)),
    (S+"sfx_009.mp3", 20.50, 0, 1.4, -24, 0.05, 0.5, "", False, 4, "campanita mágica (gotas)", fs("GLEAM-GLOW-SFX-CHIME.wav", 351408)),
    (S+"sfx_021.mp3", 22.30, 0, 0.3, -12, 0, 0.1, "", False, 4, "golpe cómico: cabeza de Saúl", fs("me-bonking-your-head.mp3", 640938)),
    (S+"sfx_027.mp3", 21.95, 0, 0.6, -24, 0, 0.3, "", False, 4, "el amigo sale corriendo", fs("Footsteps Gravel Running-Stop", 436525)),
    # 5 · la madre y el viaje al mar (22.43–28.18)
    (S+"sfx_015.mp3", 22.43, 0, 4.6, -24, 0.5, 1.0, "", True, 5, "corriente suave río abajo", fs("Small River edited", 587124)),
    (S+"sfx_033.mp3", 26.30, 0, 1.88, -20, 0.8, 0.6, "", False, 5, "olas en Bocas de Ceniza", fs("Water wave Beach Field-recording", 530699)),
    # 6 · lo real: el periódico (28.18–34.85)
    (S+"sfx_013.mp3", 28.10, 0, 0.4, -16, 0, 0.1, "", False, 6, "whoosh a lo real", fs("whip03.wav", 72191)),
    (S+"sfx_011.mp3", 30.20, 0, 3.6, -20, 0, 0.3, "", True, 6, "máquina de escribir", fs("Typewriter - single key - type 2.wav", 380137)),
    (S+"sfx_022.mp3", 34.10, 0, 0.75, -14, 0, 0.2, "", False, 6, "ding de carro", fs("Typewriter bell & carriage reset", 345955)),
    # 7 · la cumbia y el festival (34.85–42.23)
    (S+"sfx_039.mp3", 34.90, 0, 1.98, -16, 0, 0.6, "", False, 7, "acorde corto de acordeón (no es la canción)", fs("accordion attack 10", 485579)),
    (S+"sfx_013.mp3", 39.55, 0, 0.4, -16, 0, 0.1, "", False, 7, "barrido a Plato en fiesta", fs("whip03.wav", 72191)),
    (S+"sfx_034.mp3", 39.60, 0, 2.6, -24, 0.3, 0.8, LIM, False, 7, "festival lejano", fs("Crowd Cheering", 365132)),
    (S+"sfx_031.mp3", 41.40, 0, 1.6, -24, 0, 0.8, "", False, 7, "aplausos", fs("Applause 2.WAV", 277021)),
    (S+"sfx_037.mp3", 41.20, 0, 1.0, -18, 0, 0.3, "", False, 7, "atarraya que cae al agua", fs("Water splash 5.wav", 164596)),
    # 8 · el caimán real en peligro (42.23–45.59)
    (S+"sfx_032.mp3", 42.23, 0, 3.36, -22, 0.2, 0.6, "", True, 8, "chicharras de la ciénaga", fs("Cicadas", 272168)),
    # 9 · pregunta y cierre (45.59–49.7)
    (S+"sfx_002.mp3", 45.70, 0, 0.5, -18, 0, 0.1, "", False, 9, "el caimán real asoma", fs("Small Water Splash 1_1", 478705)),
    (S+"sfx_014.mp3", 47.90, 0, 1.7, -12, 0, 0.5, "", False, 9, "chapoteo final", fs("Big Splash.wav", 316744)),
]

# Música: bgm_001 "crazy accordions loop" (LagMusics, 100,7 s), acordeón tipo polka, desde el inicio
MUSICA = ".media/audio/bgm/bgm_001.mp3"
MUSICA_SS = 0.0
MUSICA_FUENTE = fs("crazy accordions loop", 654167)
MUSICA_ENV = [(0, -13), (0.3, -18), (42.0, -18), (42.4, -34), (45.4, -34), (45.8, -18), (47.6, -18), (48.0, -12), (49.0, -12), (49.7, -60)]

def env_expr(pts):
    """Expresión ffmpeg de volumen lineal por tramos (dB interpolado)."""
    e = f"{pts[-1][1]}"
    for (t0, d0), (t1, d1) in reversed(list(zip(pts, pts[1:]))):
        e = f"if(lt(t,{t1}),{d0}+({d1}-({d0}))*(t-{t0})/{t1 - t0},{e})"
    return f"pow(10,({e})/20)"


def build(out, voz=True, bed=True):
    ins, fl, labels = [], [], []
    if voz:
        ins += ["-i", str(VOZ)]
        fl.append(f"[{len(ins)//2-1}:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={TOTAL}[v]")
        labels.append("[v]")
    if bed:
        ins += ["-i", str(A / MUSICA)]
        n = len(ins) // 2 - 1
        fl.append(f"[{n}:a]atrim={MUSICA_SS}:{MUSICA_SS + TOTAL},asetpts=PTS-STARTPTS,aresample={SR},aformat=channel_layouts=stereo,"
                  f"volume='{env_expr(MUSICA_ENV)}':eval=frame,apad=whole_dur={TOTAL}[m]")
        labels.append("[m]")
        for i, (f, t, ss, d, g, fi, fo, x, loop, *_ ) in enumerate(PISTAS):
            ins += (["-stream_loop", "-1"] if loop else []) + ["-i", str(A / f)]
            n = sum(1 for a in ins if a == "-i") - 1
            ch = f"[{n}:a]atrim={ss}:{ss + d},asetpts=PTS-STARTPTS,aresample={SR},aformat=channel_layouts=stereo,"
            ch += (x + "," if x else "") + f"volume={g}dB,"
            ch += (f"afade=t=in:d={fi}," if fi else "") + f"afade=t=out:st={max(d - fo, 0)}:d={fo},"
            ch += f"adelay={int(t * 1000)}:all=1[s{i}]"
            fl.append(ch)
            labels.append(f"[s{i}]")
    fl.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{TOTAL}[o]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", ";".join(fl), "-map", "[o]",
                    "-c:a", "pcm_s24le", "-ar", str(SR), str(out)], check=True)


def ebur(path):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    tail = r[r.rfind("Summary:"):]
    get = lambda k: float(tail.split(k + ":")[1].split()[0])
    return get("I"), get("Peak"), get("LRA")


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def main():
    tmp = A / ".tmp"; tmp.mkdir(exist_ok=True)
    pre = tmp / "pre.wav"
    build(pre)
    # master: medir, ganancia lineal a -14 LUFS y limitador a -1.4 dBFS (true peak <= -1 dBTP)
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(pre), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(r[r.rfind("{"):r.rfind("}") + 1])
    out = A / "mezcla.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(pre), "-af", f"volume={-14 - float(m['input_i']):.2f}dB,alimiter=limit=0.85:level=false,aresample={SR}",
                    "-c:a", "pcm_s24le", str(out)], check=True)
    gain = -14 - float(m["input_i"])  # dB aplicados al master
    I, P, LRA = ebur(out)
    print(f"MEZCLA  I={I} LUFS  TruePeak={P} dBTP  LRA={LRA} LU  (ganancia master {gain:+.1f} dB + limitador)")

    # inteligibilidad: voz sola vs cama (música+SFX) en cada frase, con la misma ganancia de master
    build(tmp / "voz.wav", bed=False); build(tmp / "cama.wav", voz=False)
    v, c = pcm(tmp / "voz.wav"), pcm(tmp / "cama.wav")
    words = json.load(open(WORDS))
    frases, cur = [], [words[0]]
    for w in words[1:]:
        if cur[-1]["text"][-1] in ".:?" : frases.append(cur); cur = []
        cur.append(w)
    frases.append(cur)
    db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    peor = 99
    print("frase (inicio-fin)                          voz dB   cama dB   diferencia")
    for f in frases:
        a, b = int(f[0]["start"] * SR), int(f[-1]["end"] * SR)
        dv, dc = db(v[a:b]), db(c[a:b]); peor = min(peor, dv - dc)
        txt = " ".join(w["text"] for w in f)[:40]
        print(f"{txt:42s} {f[0]['start']:5.1f}-{f[-1]['end']:5.1f}  {dv:6.1f}  {dc:7.1f}  {dv - dc:6.1f}")
    print(f"PEOR diferencia voz-cama: {peor:.1f} dB")
    assert I > -15 and I < -13 and P <= -1.0, "loudness fuera de objetivo"
    assert peor >= 10, "la cama tapa la voz en alguna frase"


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Mezcla de prueba de 01-armero: voz + música + SFX -> mezcla-prueba.wav, y mide loudness/inteligibilidad.
Uso: python3 mezcla.py   (desde cualquier carpeta). Fuente única de tiempos/volúmenes: PISTAS y MUSICA_ENV."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

A = Path(__file__).resolve().parent
ROOT = A.parents[2]
VOZ = ROOT / "canal/voces/completa-ignacio-narrador.wav"
WORDS = ROOT / "canal/voces/completa-ignacio-narrador.words.json"
TOTAL = 58.0
SR = 48000
S = ".media/audio/sfx/"
HG = "HeyGen audio catalog (sesión HyperFrames)"
def ov(user, n): return f"Openverse/Freesound CC0 — {user} #{n}"

# archivo, inicio(s), recorte inicial, duración, ganancia dB, fade in, fade out, filtro extra, loop, escena, qué es, fuente
PISTAS = [
    (S+"sfx_001.mp3", 0.00, 0, 3.6, -11, 0, 2.6, "", False, 1, "golpe grave sordo", HG + " · track 6b74643ad8f504d5"),
    (S+"sfx_002.mp3", 0.00, 0, 4.2, -20, 0, 1.0, "", False, 1, "drone bajo", HG + " · track f36cf186798d8d4c"),
    (S+"sfx_037.mp3", 3.64, 0, 5.4, 4, 0.3, 1.0, "", False, 2, "viento de alta montaña", ov("crashoverride6", 146932)),
    (S+"sfx_033.mp3", 4.50, 0, 4.7, 10, 0.8, 0.8, "", False, 2, "agua de río", ov("steaq", 548767)),
    (S+"sfx_005.mp3", 9.00, 0, 2.8, -12, 0.2, 0.4, "", False, 3, "pájaros, ambiente de pueblo", HG + " · track 1504abbcf042b8ef"),
    (S+"sfx_006.mp3", 9.40, 0, 2.2, -18, 0.3, 0.6, "lowpass=f=1200", False, 3, "motor lejano (camión)", HG + " · track 38f75c7b586201cc"),
    (S+"sfx_007.mp3", 11.68, 0, 0.6, -4, 0, 0.05, "", False, 4, "clic de sismógrafo 1", HG + " · track cb87077cb49ffe34"),
    (S+"sfx_007.mp3", 12.66, 0, 0.6, -7, 0, 0.05, "", False, 4, "clic de sismógrafo 2", HG + " · track cb87077cb49ffe34"),
    (S+"sfx_008.mp3", 14.00, 0, 1.0, -4, 0, 0.1, "", False, 4, "papel (mapa) desplegándose", HG + " · track 9b77ef762e4f45f2"),
    (S+"sfx_041.mp3", 16.90, 0, 2.2, -13, 0.1, 0.6, "highpass=f=400,lowpass=f=4000", False, 5, "radio con estática", ov("caculo", 347039)),
    (S+"sfx_034.mp3", 19.60, 0, 15.93, -7, 1.5, 1.2, "", True, "5–8", "lluvia (loop hasta el fin de la 8)", ov("macdaddyno1", 396483)),
    (S+"sfx_038.mp3", 20.41, 2.4, 1.6, -8, 0, 0.4, "", False, 5, "puerta de madera cerrándose", ov("steinhyrningur", 466864)),
    (S+"sfx_012.mp3", 21.08, 0, 6.0, -10, 0, 1.5, "", False, 6, "retumbo profundo (erupción)", HG + " · track 4e2771fb1edde669"),
    (S+"sfx_013.mp3", 25.25, 0, 1.0, -7, 0, 0.2, "", False, 6, "hielo crujiendo", HG + " · track 951278a99e7720f2"),
    (S+"sfx_014.mp3", 27.11, 0, 3.6, -11, 0, 0.3, "", False, 7, "tictac de reloj", HG + " · track 44eb39f844d99de8"),
    (S+"sfx_009.mp3", 29.20, 0, 1.0, -12, 0, 0.2, "", False, 7, "estática de radioteléfono", HG + " · track 7924d4b05d2c6fd8"),
    (S+"sfx_015.mp3", 30.62, 0, 1.2, -8, 0, 0.3, "", False, 7, "chispazo de cable", HG + " · track efa8930a198201f4"),
    (S+"sfx_039.mp3", 32.10, 0, 3.0, -14, 0, 0.8, "", False, 8, "zumbido eléctrico que se apaga", ov("peepholecircus", 169994)),
    (S+"sfx_017.mp3", 33.07, 0, 2.46, -10, 0.3, 1.6, "", False, 8, "rugido sordo que se aleja", HG + " · track 5a245b7f81501e0c"),
    (S+"sfx_036.mp3", 35.60, 0, 3.7, -4, 0, 1.5, "lowpass=f=3000", False, 9, "nota sostenida de piano", ov("tusic99", 648902)),
    (S+"sfx_035.mp3", 38.20, 0, 6.2, -24, 1.5, 2.0, "lowpass=f=900", False, 10, "hélices lejanas (Huey)", ov("alegemaate", 413655)),
    (S+"sfx_037.mp3", 40.00, 0, 4.4, 0, 1.0, 1.5, "", False, 10, "viento suave", ov("crashoverride6", 146932)),
    (S+"sfx_042.mp3", 44.40, 0, 6.0, -10, 0.8, 1.2, "", True, 11, "chicharras", "Openverse/Freesound CC BY 3.0 — \"Cicada\" by Exomène #317472 (CRÉDITO OBLIGATORIO)"),
    (S+"sfx_037.mp3", 46.50, 0, 3.9, -2, 1.0, 1.5, "", False, 11, "viento entre hojas", ov("crashoverride6", 146932)),
    (S+"sfx_036.mp3", 53.50, 0, 3.7, -8, 0, 2.0, "lowpass=f=3000", False, 12, "piano final que se apaga", ov("tusic99", 648902)),
]

# Música: bgm_002 (51,1 s útiles) estirada a 57,5 s con atempo 0.889 (pitch intacto); envolvente (t, dB)
MUSICA = ".media/audio/bgm/bgm_002.wav"
MUSICA_FUENTE = HG + " · track d83bc64478d04d2d81b1f54e43042643"
MUSICA_ENV = [(0, -16), (0.3, -18), (21.0, -18), (22.0, -15), (35.4, -15), (36.0, -34),
              (38.0, -34), (39.0, -18), (53.4, -18), (54.5, -12), (56.4, -12), (58.0, -60)]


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
        fl.append(f"[{n}:a]atrim=0:51.13,atempo=0.889,aresample={SR},aformat=channel_layouts=stereo,"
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
    out = A / "mezcla-prueba.wav"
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
        if cur[-1]["text"][-1] in ".:" : frases.append(cur); cur = []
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

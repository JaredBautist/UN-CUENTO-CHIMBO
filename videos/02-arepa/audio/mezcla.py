#!/usr/bin/env python3
"""Mezcla de 02-arepa: voz (Diego) + música + SFX -> mezcla.wav, y mide loudness/inteligibilidad.
Uso: python3 mezcla.py   (desde cualquier carpeta). Fuente única de tiempos/volúmenes: PISTAS y MUSICA_ENV."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

A = Path(__file__).resolve().parent
VOZ = A / "voz-diego.wav"
WORDS = A / "voz-diego.words.json"
TOTAL = json.load(open(A.parent / "tiempos.json"))["total"]  # 59.7
SR = 48000
S = ".media/audio/sfx/"
def fs(user, n): return f"Freesound CC0 (vía Openverse) — {user} #{n}"

# archivo, inicio(s), recorte inicial, duración, ganancia dB, fade in, fade out, filtro extra, loop, escena, qué es, fuente
PISTAS = [
    (S+"sfx_001.mp3", 0.00, 0, 2.0, -16, 0, 1.2, "lowpass=f=2500", False, 1, "disparo de arcabuz lejano", fs("craigsmith", 675618)),
    (S+"sfx_004.mp3", 3.65, 0, 1.6, -16, 0, 0.6, "", False, 1, "relincho corto", fs("poodaddy69", 521246)),
    (S+"sfx_002.mp3", 5.10, 0, 0.45, -8, 0, 0.1, "", False, 1, "plop de masa (balas-arepa)", fs("Whiprealgood", 87535)),
    (S+"sfx_003.mp3", 5.95, 0, 0.77, -10, 0, 0.2, "", False, 1, "boing cómico", fs("pan14", 334031)),
    (S+"sfx_005.mp3", 6.30, 2.0, 3.2, -12, 0.2, 0.6, "", False, 2, "pluma raspando papel", fs("marcoman89", 194905)),
    (S+"sfx_006.mp3", 9.55, 0, 1.8, -10, 0, 0.4, "", False, 2, "pasar de página", fs("davidbain", 136778)),
    (S+"sfx_007.mp3", 10.40, 0, 0.49, -10, 0, 0.1, "", False, 3, "whoosh (libro a mapa)", fs("qubodup", 60026)),
    (S+"sfx_008.mp3", 13.70, 0, 0.16, -6, 0, 0.05, "", False, 3, "tun de la arepa al caer", fs("Faulkin", 336495)),
    (S+"sfx_011.mp3", 13.78, 0, 5.8, -16, 0.5, 1.0, "", False, 4, "viento frío de páramo", fs("magnuswaker", 555062)),
    (S+"sfx_009.mp3", 15.90, 0, 3.4, -16, 0.3, 0.8, "", False, 4, "piedra de moler", fs("crowjax", 405122)),
    (S+"sfx_010.mp3", 17.50, 0, 2.1, -14, 0.4, 0.6, "", False, 4, "leña del budare", fs("Nox_Sound", 558967)),
    (S+"sfx_012.mp3", 19.56, 0, 9.85, -20, 0.6, 1.0, "", False, 5, "chicharras del Sinú", fs("dethrok", 272168)),
    (S+"sfx_013.mp3", 19.56, 0, 9.85, -16, 0.6, 1.0, "", False, 5, "agua de ciénaga", fs("TRP", 577323)),
    (S+"sfx_015.mp3", 27.32, 0, 1.4, -8, 0, 0.4, "", False, 5, "ding marcador (medio punto Colombia)", fs("Daphne_in_Wonderland", 127149)),
    (S+"sfx_014.mp3", 29.41, 0, 7.19, -14, 0.6, 1.0, "", False, 6, "olas suaves (Cumaná)", fs("Alex_hears_things", 352356)),
    (S+"sfx_015.mp3", 34.91, 0, 1.4, -8, 0, 0.4, "", False, 6, "ding marcador (medio punto Venezuela)", fs("Daphne_in_Wonderland", 127149)),
    (S+"sfx_016.mp3", 41.25, 0, 0.54, -14, 0, 0.1, "", False, 7, "silbato final", fs("Rosa-Orenes256", 538422)),
    (S+"sfx_017.mp3", 41.55, 0, 1.8, -24, 0, 0.8, "", False, 7, "aplauso corto", fs("soundmary", 117592)),
    (S+"sfx_018.mp3", 42.50, 0, 1.0, -18, 0.1, 0.3, "", False, 7, "mantequilla chisporroteando", fs("hmoosher", 382709)),
    (S+"sfx_019.mp3", 45.35, 0, 2.0, -14, 0.1, 0.6, "", False, "8a", "parrilla (arepa paisa)", fs("Urkki69", 587177)),
    (S+"sfx_020.mp3", 45.95, 0, 0.59, -12, 0, 0.1, "", False, "8a", "mula resoplando (resoplido de caballo)", fs("o_ciz", 475480)),
    (S+"sfx_010.mp3", 47.45, 3.0, 2.2, -16, 0.2, 0.6, "", False, "8b", "fogón (arepa boyacense)", fs("Nox_Sound", 558967)),
    (S+"sfx_021.mp3", 49.70, 0, 2.2, -14, 0.1, 0.6, "", False, "8c", "chicharrón friéndose", fs("Hannebu", 194806)),
    (S+"sfx_022.mp3", 51.95, 0, 2.0, -14, 0.1, 0.6, "", False, "8d", "aceite del caldero (arepa de huevo)", fs("ursenfuns", 440587)),
    (S+"sfx_023.mp3", 57.75, 0, 1.72, -8, 0, 0.4, "", False, 9, "tada final alegre", fs("plasterbrain", 397355)),
]

# Música: bgm_001 "Happy Acoustic Guitar" (70 s) desde 5,0 s para que su final natural (~65 s) coincida con el cierre
MUSICA = ".media/audio/bgm/bgm_001.mp3"
MUSICA_SS = 5.0
MUSICA_FUENTE = fs("guitarman213", 713738)
MUSICA_ENV = [(0, -21), (0.3, -26), (57.6, -26), (58.0, -17), (59.0, -17), (59.7, -60)]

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

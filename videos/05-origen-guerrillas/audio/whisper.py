#!/usr/bin/env python3
"""uv run --no-project --with faster-whisper python whisper.py toma-N

Transcribe la toma con Whisper (sin pista del guion) y deja en la toma:
  whisper-crudo.json  lo que Whisper oyó, palabra por palabra
  whisper.json        inicio y fin por palabra de voz-ignacio.words.json (mismo orden), para editar.py
e imprime, frase por frase, dónde lo oído no coincide con el texto.
"""
import difflib, json, re, subprocess, sys
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel

T = Path(__file__).resolve().parent / sys.argv[1]
w = json.load(open(T / "voz-ignacio.words.json"))
norm = lambda s: re.sub(r"[^\wáéíóúüñ]", "", s.lower())

# el audio se decodifica con ffmpeg: el PyAV que instala uv no acepta el argumento que usa faster-whisper
pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(T / "voz-ignacio.wav"), "-ac", "1", "-ar", "16000",
                                    "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
segs, _ = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8").transcribe(
    pcm, language="es", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
crudo = [{"text": x.word.strip(), "start": round(x.start, 3), "end": round(x.end, 3)} for s in segs for x in s.words]
json.dump(crudo, open(T / "whisper-crudo.json", "w"), ensure_ascii=False, indent=1)

a, b = [norm(x["text"]) for x in w], [norm(x["text"]) for x in crudo]
res = [None] * len(w)
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        for k in range(i2 - i1): res[i1 + k] = {"start": crudo[j1 + k]["start"], "end": crudo[j1 + k]["end"]}
    elif j2 > j1:  # tramo distinto: reparte el tiempo oído entre las palabras del texto
        t0, t1, n = crudo[j1]["start"], crudo[j2 - 1]["end"], i2 - i1
        for k in range(n): res[i1 + k] = {"start": round(t0 + (t1 - t0) * k / n, 3), "end": round(t0 + (t1 - t0) * (k + 1) / n, 3)}
        print(f"DISTINTO  texto: {' '.join(x['text'] for x in w[i1:i2]) or '-'}  |  oído: {' '.join(x['text'] for x in crudo[j1:j2])}  ({t0:.2f}-{t1:.2f} s)")
    if op == "delete":
        print(f"NO OÍDO   texto: {' '.join(x['text'] for x in w[i1:i2])}  (cerca de {w[i1]['start']:.2f} s en HeyGen)")
for i in range(len(w)):  # palabras que Whisper no oyó: se quedan con los tiempos de HeyGen
    if res[i] is None: res[i] = {"start": w[i]["start"], "end": w[i]["end"]}
json.dump(res, open(T / "whisper.json", "w"))
print(f"{len(crudo)} palabras oídas, {len(w)} en el texto, coincidencia {sm.ratio():.3f}")

#!/usr/bin/env python3
"""python3 bajar.py (adaptado de videos/05-origen-guerrillas/audio/bajar.py): descarga de Freesound los sonidos de la lista y comprueba la licencia en la página de cada uno.
Escribe sonidos/fuentes.json. Se detiene si una licencia no es CC0. Lo ya descargado no se vuelve a bajar."""
import html, json, re, time, urllib.request
from pathlib import Path

A = Path(__file__).resolve().parent
SFX = dict(viento=165526, murmullo=438369, sala=438368, hojas=573068, puerta=583241, prensa=675545, pluma=540567, silla=188204,
           campana=530914, freno=71853, papel=46631, madera=405549, campanilla=370001, tren=619241, pito=345905, radio=151903,
           cubiertos=450783, sancocho=464649, loro=504988, pajaros=518605, pasos=334457)
# notas sueltas de sgossner (VSCO 2 CE); la afinación de piano y chelo la mide musica.py
INSTR = dict(piano_1=374327, piano_2=374328, piano_3=374329, piano_4=374330, piano_5=374331, piano_6=374332,
             piano_7=374333, piano_8=374334, piano_9=374335, piano_10=374336,
             chelo_1=372831, chelo_2=372835, chelo_3=372839, chelo_4=372829, chelo_5=372833, chelo_6=372837, chelo_7=372832, chelo_8=372836,
             marimba_a=373579, marimba_b=373583, marimba_c=373580, marimba_d=373586, marimba_e=373584,
             trompeta_a=374124, trompeta_b=374116, trompeta_c=374089, trompeta_d=374125, trompeta_e=374120, maraca=375706)

def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "audio-finder/1.0"}), timeout=60).read()
        except Exception as e: err = e; time.sleep(5 * (k + 1))
    raise err

reg = A / "sonidos/fuentes.json"
F = json.loads(reg.read_text()) if reg.exists() else {}
malas = []
for carpeta, lista in (("sfx", SFX), ("instrumentos", INSTR)):
    for k, n in lista.items():
        out = A / f"sonidos/{carpeta}/{k}.mp3"
        if F.get(k, {}).get("id") == n and out.exists(): continue
        p = get(f"https://freesound.org/s/{n}/").decode()
        lic = re.search(r'title="Go to the full license text" href="([^"]+)"', p).group(1)
        if "publicdomain/zero" not in lic: malas.append(f"{k} #{n}: {lic}"); continue
        tit, autor = re.search(r"<title>Freesound - (.+) by (\S+)</title>", p).groups()
        mp3 = re.search(r"https://cdn\.freesound\.org/previews/[^\"]+-hq\.mp3", p).group(0)
        out.write_bytes(get(mp3))
        F[k] = {"id": n, "archivo": str(out.relative_to(A)), "titulo": html.unescape(tit), "autor": autor,
                "pagina": f"https://freesound.org/people/{autor}/sounds/{n}/", "licencia": lic, "comprobada": time.strftime("%Y-%m-%d")}
        reg.write_text(json.dumps(F, ensure_ascii=False, indent=1))
        print(k, n, tit, "|", autor, "| CC0 |", out.stat().st_size)
        time.sleep(1)
assert not malas, f"licencia que no es CC0, cambiar: {malas}"
for k in set(F) - set(SFX) - set(INSTR): (A / F.pop(k)["archivo"]).unlink(missing_ok=True)  # ya no están en la lista
reg.write_text(json.dumps(F, ensure_ascii=False, indent=1))

def tabla(lista): return "\n".join(f"| {k} | {F[k]['titulo']} | {F[k]['autor']} | {F[k]['pagina']} | CC0 1.0 | {F[k]['comprobada']} |" for k in lista)
CAB = "| sonido | título | autor | página | licencia | comprobada |\n|---|---|---|---|---|---|\n"
(A / "CREDITOS.md").write_text(f"""# Créditos de sonido — 06-izquierda-derecha

Generado por `bajar.py`. La licencia se leyó en la página de Freesound de cada sonido, no en un buscador. CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) permite uso comercial y no obliga a dar crédito.

## Voz
HeyGen TTS, voz «Curious Diego - Friendly», cuenta del usuario.

## Música
Pieza original compuesta para este video en `musica.py`. No usa grabaciones de canciones ni bucles. Tiple, guitarra, clavecín, bajo y escobilla son síntesis propia; lo demás se toca con estas notas sueltas:

{CAB}{tabla(INSTR)}

## Efectos
{CAB}{tabla(SFX)}
""")
print(len(F), "sonidos, todos CC0 en su página")

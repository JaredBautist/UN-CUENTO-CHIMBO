#!/usr/bin/env python3
"""python3 bajar.py: descarga de Freesound los sonidos de la lista y comprueba la licencia en la página de cada uno.
Escribe sonidos/fuentes.json. Se detiene si una licencia no es CC0. Lo ya descargado no se vuelve a bajar."""
import html, json, re, time, urllib.request
from pathlib import Path

A = Path(__file__).resolve().parent
SFX = dict(rasgar=804974, monedas=492017, sello=683031, freno=71853, hojas=573068, pagina=136778, pop=221091, pop2=401542,
           grillos=453862, fantasma=403002, gallo=435507, ollas=209002, tictac=459998, papelito=474580, cacareo=155145,
           marcador=721513, trompeta=362206, sabana=389417, trueno=243782, lluvia=188655,
           tren=619241, pito=345905, maquina=455044, timbre=345955, plato=138345, abrir=197179, redoble=197763, cerrar=707336, barrido=60026)
INSTR = dict(marimba_a=373579, marimba_b=373583, marimba_c=373580, marimba_d=373586, marimba_e=373584,
             trompeta_a=374124, trompeta_b=374116, trompeta_c=374089, trompeta_d=374125, trompeta_e=374120,
             acordeon_G=560845, acordeon_C=560822, acordeon_D=560853, acordeon_Em=560850, acordeon_Am=560821, acordeon_B=560833,
             conga_tono=512069, conga_tono2=512071, conga_slap=512068, conga_slap2=512070, conga_grave=512073,
             campana=533091, timbal=533095, guiro=375654, guiro_corto=653547, maraca=375706, maraca2=375705)

def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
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
(A / "CREDITOS.md").write_text(f"""# Créditos de sonido — 04-cien-anos

Generado por `bajar.py`. La licencia se leyó en la página de Freesound de cada sonido, no en un buscador. CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) permite uso comercial y no obliga a dar crédito.

## Voz
HeyGen TTS, voz «Curious Diego - Friendly», cuenta del usuario.

## Música
Pieza original compuesta para este video en `musica.py`. No usa grabaciones de canciones ni bucles. Bajo, guitarra y arpa son síntesis propia; lo demás se toca con estas notas sueltas:

{CAB}{tabla(INSTR)}

## Efectos
{CAB}{tabla(SFX)}
""")
print(len(F), "sonidos, todos CC0 en su página")

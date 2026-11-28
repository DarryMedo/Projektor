#!/usr/bin/env python3
"""Generate the self-contained sensor and PC curator pages.

The site stays build-free: the generated HTML files are committed. Edit the sources in this
folder (template.html, common.css, common.js, sensor.js, pc.js) and re-run:

    python3 tools/kurator/build.py
"""
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent

NAV = ('<a href="index.html">Kurator projektorjev &rarr;</a>'
       '<a href="kurator-senzorji.html">Kurator senzorjev &rarr;</a>'
       '<a href="kurator-racunalniki.html">Kurator računalnikov &rarr;</a>')

PAGES = [
    {
        "out": "kurator-senzorji.html",
        "js": "sensor.js",
        "TITLE": "Kurator globinskih senzorjev — od zahtev do raziskovalnega poziva",
        "EYEBROW": "Kurator senzorjev &middot; rev. 1 &middot; november 2026",
        "H1": "Od območja interakcije<br>do petih pravih senzorjev",
        "LEDE": ("Opišite, kje stojijo obiskovalci, kaj je treba zaznati in kam gredo podatki. Vodnik izračuna potreben vidni kot, doseg, "
                 "ločljivost globine in povezavo ter sestavi <strong>poziv za AI agenta za poglobljeno raziskavo</strong>, ki poišče "
                 "<strong>5 najprimernejših senzorjev s programsko opremo za sledenje</strong>, ki bodo na voljo ob nakupu."),
        "FOOTNOTE": ("Izračuni so inženirske ocene (vidni kot = 2 &times; atan(širina &divide; 2 &divide; razdalja), ločljivost iz velikosti "
                     "podrobnosti na najdaljši razdalji). Pred nakupom preverite podatke v dokumentaciji proizvajalca in licenco programske opreme."),
        "FOOTLINKS": ('Referenca: <a href="senzorji.html">globinski senzorji (julij 2026)</a> &middot; '
                      '<a href="kurator-racunalniki.html">kurator računalnikov</a> &middot; <a href="index.html">kurator projektorjev</a>'),
    },
    {
        "out": "kurator-racunalniki.html",
        "js": "pc.js",
        "TITLE": "Kurator računalnikov za instalacije — od zahtev do raziskovalnega poziva",
        "EYEBROW": "Kurator računalnikov &middot; rev. 1 &middot; november 2026",
        "H1": "Od vsebine in izhodov<br>do petih pravih računalnikov",
        "LEDE": ("Opišite program, vsebino, izhode, senzorje in način delovanja. Vodnik izračuna razred grafike, pomnilnik, procesor, shrambo "
                 "in priključke ter sestavi <strong>poziv za AI agenta za poglobljeno raziskavo</strong>, ki poišče <strong>5 najprimernejših "
                 "računalnikov za nenadzorovano instalacijo</strong>, ki bodo na voljo ob nakupu."),
        "FOOTNOTE": ("Izračuni so inženirske ocene (razred grafike iz zahtevnosti vsebine in števila slikovnih točk na sekundo, shramba = "
                     "(vsebina &times; 1,5 + 64 GB) &times; 1,2). Pred nakupom preverite BIOS možnosti in sistemske zahteve programa."),
        "FOOTLINKS": ('Referenca: <a href="racunalniki.html">računalniki postaje (julij 2026)</a> &middot; '
                      '<a href="kurator-senzorji.html">kurator senzorjev</a> &middot; <a href="index.html">kurator projektorjev</a>'),
    },
]


def main():
    template = (HERE / "template.html").read_text()
    css = (HERE / "common.css").read_text().rstrip("\n")
    common = (HERE / "common.js").read_text().rstrip("\n")
    for p in PAGES:
        html = template
        repl = dict(p, CSS=css, COMMON_JS=common, PAGE_JS=(HERE / p["js"]).read_text().rstrip("\n"), NAV=NAV, ARCHIVE="")
        for key, val in repl.items():
            if key in ("out", "js"):
                continue
            html = html.replace("{{%s}}" % key, val)
        assert not re.search(r"\{\{[A-Z_]+\}\}", html), "unreplaced placeholder in " + p["out"]
        (ROOT / p["out"]).write_text(html)
        print("wrote", p["out"], len(html), "bytes")


if __name__ == "__main__":
    main()

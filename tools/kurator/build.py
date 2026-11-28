#!/usr/bin/env python3
"""Generate the self-contained sensor and PC curator pages and refresh the site menu on every page.

The site stays build-free: the generated HTML files are committed. Edit the sources in this
folder (template.html, common.css, common.js, sensor.js, pc.js) and re-run:

    python3 tools/kurator/build.py
"""
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent

# Site-wide menu, injected into every page (generated pages via {{SITENAV}}, static pages between markers).
MENU = [
    ("Kuratorji", [("index.html", "Projektorji"), ("kurator-senzorji.html", "Senzorji"), ("kurator-racunalniki.html", "Računalniki")]),
    ("Reference", [("projektorji-capex.html", "Projektorji CAPEX"), ("senzorji.html", "Senzorji"), ("racunalniki.html", "Računalniki"), ("postaja.html", "Arhiv postaje")]),
]
STATIC_PAGES = ["index.html", "projektorji-capex.html", "senzorji.html", "racunalniki.html", "postaja.html"]
START, END = "<!-- sitenav:start -->", "<!-- sitenav:end -->"
SITENAV_CSS = """<style>
  .sitenav{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:0 0 28px;padding:8px 10px;background:#F5F3ED;
    border:1px solid #CFC9BB;border-radius:12px;box-shadow:0 1px 2px rgba(32,30,26,.06);font-family:"IBM Plex Mono",monospace;font-size:12px;line-height:1.3}
  .sitenav .sn-brand{font-family:"Fraunces",Georgia,serif;font-size:16px;font-weight:500;color:#201E1A;text-decoration:none;padding:2px 4px}
  .sitenav .sn-group{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
  .sitenav .sn-lab{color:#857E71;text-transform:uppercase;letter-spacing:.06em;font-size:10.5px;margin-right:4px}
  .sitenav a.sn-link{color:#201E1A;text-decoration:none;padding:5px 10px;border-radius:7px;border:1px solid transparent;white-space:nowrap}
  .sitenav a.sn-link:hover{background:#dce6e3;border-color:#1C4A45}
  .sitenav a.sn-link[aria-current=page]{background:#1C4A45;border-color:#1C4A45;color:#fff}
  .sitenav a:focus-visible{outline:2px solid #1C4A45;outline-offset:2px}
  @media(max-width:640px){.sitenav{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}.sitenav .sn-group{flex-wrap:nowrap}}
</style>"""


def sitenav(current):
    groups = "".join(
        '<div class="sn-group"><span class="sn-lab">%s</span>%s</div>' % (
            lab, "".join('<a class="sn-link" href="%s"%s>%s</a>' % (href, ' aria-current="page"' if href == current else "", text)
                         for href, text in links))
        for lab, links in MENU)
    return '%s\n%s\n<nav class="sitenav" aria-label="Strani"><a class="sn-brand" href="index.html">Projektor</a>%s</nav>\n%s' % (
        START, SITENAV_CSS, groups, END)


def inject_static():
    for name in STATIC_PAGES:
        path = ROOT / name
        html = path.read_text()
        block = sitenav(name)
        if START in html:
            html = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda m: block, html, count=1, flags=re.S)
        else:
            html = html.replace('<div class="wrap">', '<div class="wrap">\n' + block, 1)
        path.write_text(html)
        print("menu ->", name)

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
        repl = dict(p, CSS=css, COMMON_JS=common, PAGE_JS=(HERE / p["js"]).read_text().rstrip("\n"), SITENAV=sitenav(p["out"]), ARCHIVE="")
        for key, val in repl.items():
            if key in ("out", "js"):
                continue
            html = html.replace("{{%s}}" % key, val)
        assert not re.search(r"\{\{[A-Z_]+\}\}", html), "unreplaced placeholder in " + p["out"]
        (ROOT / p["out"]).write_text(html)
        print("wrote", p["out"], len(html), "bytes")
    inject_static()


if __name__ == "__main__":
    main()

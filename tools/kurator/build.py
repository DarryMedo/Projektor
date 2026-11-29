#!/usr/bin/env python3
"""Generate the three self-contained curator pages and refresh the site menu on every page.

The site stays build-free: generated HTML is committed. Edit the sources in this folder and re-run:

    python3 tools/kurator/build.py           # write index.html, kurator-senzorji.html, kurator-racunalniki.html + menus
    python3 tools/kurator/build.py --check   # exit 1 if any committed page is out of date

Sources: template.html, common.css, core/*.js (shared engine, concatenated in CORE order),
projector.js / sensor.js / pc.js (one page module each). Tests: node tools/kurator/test.mjs
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent

# Shared engine, in load order (data → helpers → state → form → prompt → import → station → selftest → boot).
CORE = ["data", "format", "state", "form", "prompt", "import", "station", "selftest", "boot"]

# Site-wide menu, injected into every page (generated pages via {{SITENAV}}, static pages between markers).
MENU = [
    ("Kuratorji", [("index.html", "Projektorji"), ("kurator-senzorji.html", "Senzorji"), ("kurator-racunalniki.html", "Računalniki")]),
    ("Reference", [("projektorji-capex.html", "Projektorji CAPEX"), ("senzorji.html", "Senzorji"), ("racunalniki.html", "Računalniki"), ("postaja.html", "Arhiv postaje")]),
]
STATIC_PAGES = ["projektorji-capex.html", "senzorji.html", "racunalniki.html", "postaja.html"]
START, END = "<!-- sitenav:start -->", "<!-- sitenav:end -->"
SITENAV_CSS = """<style>
  .sitenav{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:0 0 28px;padding:8px 10px;background:#F5F3ED;
    border:1px solid #CFC9BB;border-radius:12px;box-shadow:0 1px 2px rgba(32,30,26,.06);font-family:"IBM Plex Mono",monospace;font-size:12px;line-height:1.3}
  .sitenav .sn-brand{font-family:"Fraunces",Georgia,serif;font-size:16px;font-weight:500;color:#201E1A;text-decoration:none;padding:2px 4px}
  .sitenav .sn-group{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
  .sitenav .sn-lab{color:#857E71;text-transform:uppercase;letter-spacing:.06em;font-size:10.5px;margin-right:4px}
  .sitenav a.sn-link{color:#201E1A;text-decoration:none;padding:5px 10px;border-radius:7px;border:1px solid transparent;white-space:nowrap}
  .sitenav a.sn-link:hover{background:#dce6e3;border-color:#1C4A45}
  .sitenav a.sn-link[aria-current=page]{background:#1C4A45;border-color:#1C4A45;color:#fff}
  .sitenav a:focus-visible{outline:2px solid #1C4A45;outline-offset:2px}
  @media(max-width:640px){
    .sitenav{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}.sitenav .sn-group{flex-wrap:nowrap}
    .sitenav.has-more{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent)}
  }
</style>"""
# On narrow screens: scroll the current item into view and fade the edge while more links are hidden.
SITENAV_JS = ("<script>(function(){var n=document.currentScript.previousElementSibling;if(!n)return;"
              "var c=n.querySelector('[aria-current]');if(c&&n.scrollWidth>n.clientWidth)n.scrollLeft=Math.max(0,c.offsetLeft-24);"
              "function f(){n.classList.toggle('has-more',n.scrollLeft+n.clientWidth<n.scrollWidth-4);}"
              "n.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);f();})();</script>")


def sitenav(current):
    groups = "".join(
        '<div class="sn-group"><span class="sn-lab">%s</span>%s</div>' % (
            lab, "".join('<a class="sn-link" href="%s"%s>%s</a>' % (href, ' aria-current="page"' if href == current else "", text)
                         for href, text in links))
        for lab, links in MENU)
    return '%s\n%s\n<nav class="sitenav" aria-label="Strani"><a class="sn-brand" href="index.html">Projektor</a>%s</nav>%s\n%s' % (
        START, SITENAV_CSS, groups, SITENAV_JS, END)


PROJECTOR_ARCHIVE = """<details class="panel archive" style="margin-top:14px">
      <summary style="cursor:pointer;font-family:var(--mono);font-size:12px;color:var(--accent)">Primeri iz arhiva (avgust 2026) — kateri stari modeli bi prestali trde filtre</summary>
      <p style="color:var(--warn);font-size:12.5px;margin:10px 0 6px">Podatki in cene so iz avgusta 2026 in niso aktualni. Služijo le kot kontrola izračuna, ne kot priporočilo.</p>
      <ul id="archList" style="padding-left:18px;margin:0"></ul>
    </details>"""

PAGES = [
    {
        "out": "index.html",
        "js": "projector.js",
        "TITLE": "Kurator projektorjev — od zahtev do raziskovalnega poziva",
        "EYEBROW": "Kurator projektorjev &middot; rev. 6 &middot; november 2026",
        "H1": "Od vaših zahtev<br>do petih pravih projektorjev",
        "LEDE": ("Opišite prostor, sliko, svetlobo in uporabo. Vodnik iz tega izračuna tehnične zahteve (projekcijsko razmerje, svetlobni tok, "
                 "ločljivost &hellip;) in sestavi <strong>popoln poziv za AI agenta za poglobljeno raziskavo</strong>, ki na spletnih bazah projektorjev "
                 "in pri trgovcih poišče <strong>5 najprimernejših modelov, ki bodo na voljo ob vašem nakupu</strong>. Vodnik sam ne izbira s starega seznama."),
        "FOOTNOTE": ("Izračuni so inženirske ocene (svetlost po formuli nit &times; površina &times; &pi; &divide; gain, ločljivost po meji ostrine vida 1′). "
                     "Pred nakupom vedno preverite razmerje s kalkulatorjem proizvajalca."),
        "FOOTLINKS": ('Arhiv: <a href="postaja.html">izbira celotne postaje</a> &middot; <a href="racunalniki.html">računalniki</a> &middot; '
                      '<a href="senzorji.html">senzorji</a> &middot; <a href="projektorji-capex.html">projektorji CAPEX</a>'),
        "ARCHIVE": PROJECTOR_ARCHIVE,
    },
    {
        "out": "kurator-senzorji.html",
        "js": "sensor.js",
        "TITLE": "Kurator globinskih senzorjev — od zahtev do raziskovalnega poziva",
        "EYEBROW": "Kurator senzorjev &middot; rev. 2 &middot; november 2026",
        "H1": "Od območja interakcije<br>do petih pravih senzorjev",
        "LEDE": ("Opišite, kje stojijo obiskovalci, kaj je treba zaznati in kam gredo podatki. Vodnik izračuna potreben vidni kot, doseg, "
                 "ločljivost globine in povezavo ter sestavi <strong>poziv za AI agenta za poglobljeno raziskavo</strong>, ki poišče "
                 "<strong>5 najprimernejših senzorjev s programsko opremo za sledenje</strong>, ki bodo na voljo ob nakupu."),
        "FOOTNOTE": ("Izračuni so inženirske ocene (vidni kot = 2 &times; atan(širina &divide; 2 &divide; razdalja), ločljivost iz velikosti "
                     "podrobnosti na najdaljši razdalji). Pred nakupom preverite podatke v dokumentaciji proizvajalca in licenco programske opreme."),
        "FOOTLINKS": ('Referenca: <a href="senzorji.html">globinski senzorji (julij 2026)</a> &middot; '
                      '<a href="kurator-racunalniki.html">kurator računalnikov</a> &middot; <a href="index.html">kurator projektorjev</a>'),
        "ARCHIVE": "",
    },
    {
        "out": "kurator-racunalniki.html",
        "js": "pc.js",
        "TITLE": "Kurator računalnikov za instalacije — od zahtev do raziskovalnega poziva",
        "EYEBROW": "Kurator računalnikov &middot; rev. 2 &middot; november 2026",
        "H1": "Od vsebine in izhodov<br>do petih pravih računalnikov",
        "LEDE": ("Opišite program, vsebino, izhode, senzorje in način delovanja. Vodnik izračuna razred grafike, pomnilnik, procesor, shrambo "
                 "in priključke ter sestavi <strong>poziv za AI agenta za poglobljeno raziskavo</strong>, ki poišče <strong>5 najprimernejših "
                 "računalnikov za nenadzorovano instalacijo</strong>, ki bodo na voljo ob nakupu."),
        "FOOTNOTE": ("Izračuni so inženirske ocene (razred grafike iz zahtevnosti vsebine in števila slikovnih točk na sekundo, shramba = "
                     "(vsebina &times; 1,5 + 64 GB) &times; 1,2). Pred nakupom preverite BIOS možnosti in sistemske zahteve programa."),
        "FOOTLINKS": ('Referenca: <a href="racunalniki.html">računalniki postaje (julij 2026)</a> &middot; '
                      '<a href="kurator-senzorji.html">kurator senzorjev</a> &middot; <a href="index.html">kurator projektorjev</a>'),
        "ARCHIVE": "",
    },
]


def core_js():
    return "\n".join((HERE / "core" / ("%s.js" % name)).read_text().rstrip("\n") for name in CORE)


def render_pages():
    """Return {filename: html} for the generated curators."""
    template = (HERE / "template.html").read_text()
    css = (HERE / "common.css").read_text().rstrip("\n")
    core = core_js()
    out = {}
    for p in PAGES:
        repl = {k: v for k, v in p.items() if k not in ("out", "js")}
        repl.update(CSS=css, CORE_JS=core, PAGE_JS=(HERE / p["js"]).read_text().rstrip("\n"), SITENAV=sitenav(p["out"]))
        html = template
        for key, val in repl.items():
            html = html.replace("{{%s}}" % key, val)
        assert not re.search(r"\{\{[A-Z_]+\}\}", html), "unreplaced placeholder in " + p["out"]
        out[p["out"]] = html
    return out


def render_static():
    """Return {filename: html} for static pages with a refreshed menu."""
    out = {}
    for name in STATIC_PAGES:
        html = (ROOT / name).read_text()
        block = sitenav(name)
        if START in html:
            html = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda m: block, html, count=1, flags=re.S)
        else:
            html = html.replace('<div class="wrap">', '<div class="wrap">\n' + block, 1)
        out[name] = html
    return out


def main():
    files = {**render_pages(), **render_static()}
    if "--check" in sys.argv:
        stale = [n for n, html in files.items() if not (ROOT / n).exists() or (ROOT / n).read_text() != html]
        if stale:
            print("out of date (run python3 tools/kurator/build.py):", ", ".join(stale))
            sys.exit(1)
        print("all %d pages up to date" % len(files))
        return
    for name, html in files.items():
        path = ROOT / name
        if not path.exists() or path.read_text() != html:
            path.write_text(html)
            print("wrote", name, len(html), "bytes")


if __name__ == "__main__":
    main()

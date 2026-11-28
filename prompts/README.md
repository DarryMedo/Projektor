# Raziskovalni poziv — kako ga uporabiti

`index.html` (kurator projektorjev) iz vaših vnosov izračuna tehnične zahteve in sestavi poziv za AI agenta za poglobljeno raziskavo.

1. Izpolnite korake 01–06 (ali kliknite profil **Galerija**). Desni povzetek pokaže, kaj še manjka.
2. V koraku 07 preverite izračunane zahteve: **trdo** = izločitveni filter, **mehko** = preferenca.
3. V koraku 08 kliknite **Kopiraj poziv** (ali prenesite `.md` / `.json`).
4. Prilepite poziv v agenta z vklopljeno poglobljeno raziskavo — Claude (Research), ChatGPT (Deep Research), Gemini (Deep Research) ali Perplexity. Raziskava traja običajno 5–20 minut.
5. Agent vrne poročilo in blok JSON. Celoten odgovor prilepite v korak 09: vodnik vsak model ponovno preveri glede na trde zahteve (razmerje, svetlobni tok, cena, ločljivost, vir svetlobe) in ga prikaže v primerjalni tabeli.

## Opombe

- Poziv je v angleščini, ker so viri in agenti v angleščini najzanesljivejši. V koraku 08 lahko izberete, da agent poročilo napiše v slovenščini.
- Datum nakupa je lahko v prihodnosti: agent bo upošteval napovedane modele in pričakovana gibanja cen ter jih ustrezno označil.
- Povezava v naslovni vrstici vsebuje le tehnične vnose (brez opomb in seznama trgovcev). Ti ostanejo le v brskalniku.
- `index.html?selftest` zažene samotest vseh formul.
- [`example-gallery-prompt.md`](example-gallery-prompt.md) je primer poziva za profil Galerija (november 2026).
- [`projector-curator-master-prompt.md`](projector-curator-master-prompt.md) je glavni poziv, po katerem je bil vodnik zgrajen.

## Senzorji in računalniki

Enak postopek velja za [`kurator-senzorji.html`](../kurator-senzorji.html) (globinski senzor + programska oprema za sledenje) in [`kurator-racunalniki.html`](../kurator-racunalniki.html) (računalnik za nenadzorovano instalacijo). Primera pozivov: [`example-sensor-prompt.md`](example-sensor-prompt.md), [`example-pc-prompt.md`](example-pc-prompt.md).

Obe strani se ustvarita iz skupnega jedra v [`tools/kurator/`](../tools/kurator/) — po urejanju virov poženite `python3 tools/kurator/build.py`.
- [`curators-refactor-master-prompt.md`](curators-refactor-master-prompt.md) je glavni poziv za refaktorizacijo vseh treh kuratorjev na skupno jedro.

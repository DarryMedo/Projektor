# Projektor

A static Slovenian buying guide for one gallery interactive-art station: a projector, a mini PC and a depth sensor (image 5.33 × 3.0 m, one unit).

## Layout (main)

There's no build step and no dependencies. Each page is a self-contained HTML file with inline CSS and JS. To preview, open a page directly in a browser or serve the folder statically.

- `index.html`: the decision guide. Pick one of each (projector → PC → sensor), check compatibility (`flowSelectionsCompatible`), then see the station total. The logic is in the `flow*` functions, and `flowInit` is the entry point.
- `projektorji-capex.html`: the projector reference page (pool of 20 models, 3 budget tiers, 5/10-year CAPEX/TCO).
- `racunalniki.html`, `senzorji.html`: reference pages for every PC and sensor model (comparison table plus cards; the sensor page includes a 5-year TCO with middleware licences).
- Every page links to the other three in its nav. Keep those links in sync when you add or rename a page.

## Conventions

- UI text is in Slovenian (`lang="sl"`). Code identifiers are in English.
- Style is shared by copy, not by import: Fraunces for headings, Inter for body text, IBM Plex Mono for labels and numbers, and the `:root` tokens (`--plaster`, `--surface`, `--ink`, `--accent` …). Pages are light-only. A visual change has to be repeated on all four pages.
- Prices are **net EUR** from EU retailers (DE/BE/PL): `net = retail_price / (1 + retailer_VAT)`. SI VAT of 22 % is added in totals (`netVat`). Used items under §25a show the final price with no VAT. Prices are dated (currently July 2026). Update the date in the comment and in the eyebrow `rev. N · month year` together.
- Model data is duplicated between `index.html` and the reference pages (for example `projPool`). When a model or price changes, update both.

## Pending work

PR #1 (branch `claude/projector-curator-master-prompt-28740a`, already pushed) replaces this layout. `index.html` becomes a projector curator that generates a deep-research prompt, `kurator-senzorji.html` and `kurator-racunalniki.html` are added, and the old builder moves to `postaja.html`. All of these pages are generated from `tools/kurator/` (`python3 tools/kurator/build.py`, tests in `node tools/kurator/test.mjs`, golden prompts in `tools/kurator/golden/`), and `prompts/` documents them. If that PR merges, rewrite this file to match.

## Local only

`output/` (exported retailer quote PDFs) and `tmp/` (renders) are scratch and are not committed.

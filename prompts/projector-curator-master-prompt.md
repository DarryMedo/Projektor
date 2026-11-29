# Master prompt — Redesign Projektor into a projector-only curator & research-prompt generator

> Paste everything below the line into Claude Opus 5.5 (Claude Code, opened in this repository).

---

## Role

You are a senior product engineer and AV integration specialist. You are redesigning an existing static web app in this repository. You know projector physics (throw, brightness, contrast, ambient light, screen gain, lens shift, resolution vs. viewing distance) as well as a professional installer does, and you write clean, dependency-free front-end code.

## Context: what exists today

- The repo is a **static, no-build site** (Slovenian UI) for a gallery interactive-art station: projector + mini PC + depth sensor.
  - `index.html` — station builder (geometry → projector feature selector → computer → sensor → total price). It holds a hard-coded 20-model `projPool` (`{id, tier, name, src, res, tech, thr, lm, vat}`).
  - `projektorji-capex.html` — projector reference: 20 models, 3 budget tiers, 5/10-year CAPEX, laser-vs-lamp savings.
  - `racunalniki.html`, `senzorji.html` — computer and sensor reference pages.
- Design system to keep: light-only; fonts Fraunces (headings), Inter (body), IBM Plex Mono (numbers/specs); CSS variables `--ink #201E1A`, `--muted #6B6459`, `--faint #938C7E`, `--surface #F5F3ED`, `--plaster #E7E4DB`, `--hair #CFC9BB`, `--hair-strong #B9B2A1`, `--accent #1C4A45`, `--accent-soft #dce6e3`, `--good #2f6d4e`, `--warn #8a5a1f` (+ `-soft` variants). Reuse existing components (`.selpanel`, `.featgrid`, `.featbox`) where they fit.

Read all four HTML files fully before you change anything.

## The goal

Turn the app into a **projector-only curator / selection tool**. Its job is **not** to pick a projector from a stale built-in list. Its job is to:

1. Collect the user's situation and requirements through a guided, Projector-Central-style flow (room → image → light → use → priorities → budget → timing).
2. **Compute derived technical requirements** from those inputs (throw-ratio window, required ANSI lumens, minimum resolution, lens-shift need, noise ceiling, etc.), showing the math transparently.
3. **Generate one complete, self-contained prompt for an AI deep-research agent** (e.g. Claude Research, ChatGPT Deep Research, Gemini Deep Research, Perplexity). That prompt instructs the agent to search live projector databases and retailers **as of the user's purchase date** and return the **5 most suitable models available at that time**, with verified specs, prices, and sources.

The built-in model list becomes optional "calibration examples" only — never the answer.

### Reference: Projector Central

Use projectorcentral.com as the **functional reference** for which parameters matter and how they're filtered (its projector database search filters and its throw-distance calculator). Model your input taxonomy and calculator logic on what a knowledgeable buyer would set there. **Do not copy its branding, layout, text, logo or name it in the UI as if affiliated** — the app keeps its own Projektor identity and design system. In the generated research prompt, Projector Central is named as one of the primary *sources* the agent should consult.

## Scope decisions (already made — don't re-ask)

- Projectors only. Remove the computer, sensor and station-total flows from the main path. Keep `racunalniki.html` / `senzorji.html` files in the repo untouched but unlinked from the new main flow (or link them in a small footer "Arhiv" section).
- Stay static: plain HTML/CSS/JS, no framework, no build step, no backend, no API keys, no live calls to AI or retailer APIs. Everything runs offline from `index.html`.
- UI language: Slovenian (match existing tone). **The generated research prompt is in English** (deep-research agents perform best in English and the sources are English), with an option to switch the prompt's *output-language instruction* to Slovenian.
- Currency default EUR, region default Slovenia/EU (VAT included). Both editable.
- Preset the existing gallery scenario as the default/demo profile (wall 6.0 × 3.0 m, max mount distance 3.5 m, short-throw ~0.49:1, interactive art, long daily runtime) so the current use case keeps working with one click. A "Prazen obrazec" (blank) option resets everything.

## Information architecture

Single page, stepped flow (each step a section with a number like the current `01 Geometrijska omejitev`), with a sticky summary rail on desktop that updates live and collapses to a bottom bar on mobile.

**Step 01 — Prostor in montaža (room & mounting)**
- Screen/wall usable width & height (m), desired aspect (16:9, 16:10, 21:9, 4:3, custom) or "fill the wall".
- Mount type: ceiling, table/shelf, floor, rear projection, wall-arm (ultra-short-throw).
- Throw-distance constraint: min and max lens-to-screen distance (m).
- Vertical & horizontal offset of lens vs. image centre (cm) → determines lens-shift / keystone need.
- Ceiling height, obstacles (optional note).

**Step 02 — Slika (image)**
- Target image size (auto from step 01 or manual diagonal).
- Surface: painted wall / matte white screen / grey ALR / UST ALR / custom gain value.
- Viewing distance (nearest and typical viewer, m).
- Content: video/film, presentation/text, art/stills, interactive/touch/body-tracking, gaming, mixed.

**Step 03 — Svetloba (ambient light)**
- Ambient light level: fully controlled dark / dim / moderate (lights on, curtains) / bright (daylight) — with plain-language examples. Optional lux value if known.
- Target image brightness: auto from ambient level, overridable in nits and foot-lamberts.

**Step 04 — Uporaba (operation)**
- Hours per day, days per year, expected service life (years).
- Who operates it: staff power-on/off vs. unattended/scheduled (→ RS-232/LAN control, auto-power-on, scheduling).
- Noise sensitivity (max dB), dust/heat environment, 24/7 capability, portrait/tilt orientation, 360° mounting.
- Inputs/control needed: HDMI count, HDBaseT, LAN/RS-232, USB power, low input lag (ms), 3D.

**Step 05 — Prioritete (feature importance)**
Reuse the existing tri-state pattern for each feature: *ni pomembno / zaželeno / obvezno*. Mandatory filters exclude; desirable ones rank. Include at least: laser/LED light source, resolution class (WXGA / 1080p / WUXGA / 4K-enhanced / native 4K), imaging tech preference (3LCD / DLP / LCoS — with rainbow-effect note), optical zoom, motorized lens/memory, lens shift (V/H), HDR, colour accuracy (Rec.709/DCI-P3 coverage), contrast (native), brand service network in the region, warranty length, sealed optics.

**Step 06 — Proračun in čas nakupa (budget & timing)**
- Budget range (min/max, incl. VAT) and whether accessories (mount, screen, cables) are included.
- Optional TCO view: lamp/filter replacement and electricity price (€/kWh) — reuse the CAPEX logic from `projektorji-capex.html`.
- **Purchase date** (month/year, default today; may be in the future) and region/country of purchase + preferred retailers (optional free-text).
- Willingness to accept refurbished / previous-generation / B2B-only (distributor) models.

**Step 07 — Izračunane zahteve (derived requirements)**
A clear table of what the inputs imply, each row with value, formula, and "why it matters". Mark every derived value as *trdo* (hard filter) or *mehko* (ranking preference).

**Step 08 — Raziskovalni poziv (the research prompt)**
- Read-only preview of the generated prompt (monospace, sectioned).
- Buttons: **Kopiraj poziv**, **Prenesi .md**, **Prenesi .json** (the structured brief), and "Odpri v …" links that only open the chosen agent's homepage (no prefilled personal data in URLs).
- A short "Kako uporabiti" note: paste into a deep-research agent; expect 5–20 min; then paste the agent's result back into **Step 09**.

**Step 09 — Uvoz rezultata (optional, nice-to-have)**
A textarea where the user pastes the agent's JSON result (schema defined below). The app validates it, re-checks each model against the hard requirements from Step 07 (throw window, lumens, budget, mandatory features), flags any violations, and renders the 5 models as comparison cards + a comparison table in the existing style. Pure client-side parsing; reject/flag malformed JSON gracefully.

State persists in `localStorage` and in a shareable URL **hash** containing only the technical inputs (never names, emails or free-text notes).

## Calculation engine (must be correct, unit-tested in-page)

Implement as a pure JS module section with small functions, and add a hidden `?selftest` mode that runs assertions and prints results to the console.

- **Image size:** from aspect and wall limits, max image that fits; width ↔ diagonal conversions.
- **Throw ratio window:** `TR = throw distance / image width`. Required window = `[minDist / width, maxDist / width]`. Classify: UST (< 0.4), short throw (0.4–1.0), standard (1.0–2.0), long (> 2.0). Note that a zoom lens qualifies if *any part* of its TR range overlaps the window **at the needed image width**.
- **Brightness:** `required ANSI lm = target nits × image area (m²) × π / screen gain`. Show also in foot-lamberts (`1 fL = 3.426 nits`). Default targets: dark 50 nits (~14–16 fL), dim 80–100, moderate 150–200, bright 250–400+; interactive/text content +20%. Apply derating: eco mode −30%, colour-accurate mode −20…40%, light-source ageing to ~70–80% at mid-life → present **minimum spec lumens** = required ÷ (combined derating). Show the derating chain explicitly.
- **Resolution:** from nearest viewing distance and image width, estimate pixel visibility (1 arc-minute acuity: max useful pixel pitch = distance × tan(1/60°)). Recommend the minimum resolution class whose pixel pitch at that width is below that threshold; downgrade to "zaželeno" for video content, keep "obvezno" for text/interactive close-up.
- **Lens shift / offset:** from offset inputs, compute required vertical/horizontal shift as % of image height/width; if keystone-only would be needed, warn about resolution loss.
- **Noise:** if viewers are within ~2 m of the unit or gallery is quiet, cap fan noise (e.g. ≤ 30 dB eco) as a hard or soft requirement.
- **Runtime/TCO:** total hours over service life → laser/LED strongly preferred if > ~10,000 h; reuse the CAPEX lamp-replacement logic.

All formulas visible in a collapsible "Kako je izračunano" block per row.

## The generated research prompt — required structure

The generator must assemble a prompt with these sections, filled from state, omitting empty optional fields rather than printing "n/a":

1. **Role & task** — "You are a projector market analyst. Find the 5 projector models most suitable for the requirements below that are **purchasable in {region} on or around {purchase month/year}**."
2. **Temporal instruction** — today's date at generation time and the purchase date. Instruct: prefer models released or still sold at that date; check for announced successors and discontinuations; if the purchase date is in the future, weigh announced/pre-order models and expected price drops, and clearly label anything not yet shipping. Never rely on training-data memory for prices or availability — verify online.
3. **Use case summary** — 3–5 plain sentences generated from the inputs.
4. **Hard requirements** (exclusion filters, from Step 07 *trdo* rows) — throw-ratio window at the stated image width, minimum spec ANSI lumens, min resolution, mandatory features, max budget incl. VAT, region availability.
5. **Soft preferences** with weights (from *zaželeno*), and a scoring rubric the agent must apply (e.g. weighted 0–100: fit-to-geometry, brightness headroom, image quality, reliability/runtime, noise, TCO, value, regional support). Weights derived from the user's priorities.
6. **Room & image data** — raw numbers (dimensions, distances, offsets, surface/gain, ambient level, viewing distances, content).
7. **Sources & method** — consult, cross-check and cite:
   - Spec databases: Projector Central (database + throw calculator), manufacturer spec sheets/PDF manuals (Epson, BenQ, Optoma, ViewSonic, Sony, Panasonic, NEC/Sharp, Acer, Hitachi/Maxell, Christie, Barco, LG, XGIMI, Hisense, Vivitek), and the manufacturer's own throw calculators.
   - Reviews/measurements: Projector Central reviews, ProjectorReviews, AVForums, Rtings-style measured tests where available.
   - Prices/availability in region: local and EU retailers and price comparators (configurable list; default for Slovenia: ceneje.si, Big Bang, Mimovrste, Amazon.de, idealo.de, geizhals.eu, plus B2B AV distributors).
   - Method: build a long-list (≥ 20 candidates) → apply hard filters → verify each survivor's throw ratio with the manufacturer calculator at the exact image width → score → pick top 5 spanning sensible price points where possible.
   - Spec rules: use manufacturer ANSI/ISO 21118 lumens, not "LED lumens" or marketing lumens; distinguish native vs. pixel-shift 4K; note when a spec is unverified.
8. **Output format** — require **both**:
   - a short human-readable report (ranking, 2–3 sentences per model, trade-offs, "why not" list for ≥ 5 notable rejected models, risks/assumptions), and
   - a fenced JSON block matching this schema exactly (so Step 09 can import it):

```json
{
  "generated_at": "YYYY-MM-DD",
  "purchase_target": "YYYY-MM",
  "region": "SI",
  "currency": "EUR",
  "models": [
    {
      "rank": 1,
      "brand": "",
      "model": "",
      "model_code": "",
      "release_date": "YYYY-MM",
      "status": "shipping | preorder | announced | discontinued",
      "light_source": "laser | led | lamp | hybrid",
      "imaging": "3LCD | DLP | LCoS",
      "native_resolution": "1280x800",
      "pixel_shift_4k": false,
      "ansi_lumens": 0,
      "contrast_native": "",
      "throw_ratio_min": 0.0,
      "throw_ratio_max": 0.0,
      "throw_distance_at_target_width_m": 0.0,
      "lens_shift_v_pct": "",
      "lens_shift_h_pct": "",
      "optical_zoom": 1.0,
      "noise_db_eco": 0,
      "light_source_life_h": 0,
      "inputs_control": [],
      "warranty": "",
      "price_incl_vat": 0,
      "price_source_url": "",
      "price_checked_on": "YYYY-MM-DD",
      "spec_source_url": "",
      "score": 0,
      "score_breakdown": {},
      "meets_all_hard_requirements": true,
      "notes": ""
    }
  ],
  "rejected": [{ "model": "", "reason": "" }],
  "assumptions": [],
  "open_questions": []
}
```

9. **Quality bar** — every number cited with a URL; no invented models or specs; if fewer than 5 models meet all hard requirements, say so, return the ones that do, and propose which single requirement to relax (and what that unlocks). Ask no clarifying questions — state assumptions instead.
10. **Output language** — English by default; Slovenian if toggled.

Also export the same content as a **structured JSON brief** (`.json` download) for agents/tools that accept structured input.

## Visual & UX requirements

- Keep the current visual language (fonts, palette, hairline borders, numbered sections, mono numerals). Light only.
- Responsive down to 360 px; keyboard accessible; visible focus; WCAG 2.1 AA contrast; labels on all inputs; units always shown.
- Live validation with plain-language warnings (e.g. "Pri 3,5 m razdalje in 5,3 m širine potrebujete razmerje ≤ 0,66 — standardni projektorji odpadejo.").
- Small inline diagram (SVG) of side view: projector, distance, image height, offset — updates live. Keep it simple and legible.
- The prompt preview must update live and be copyable at any step (incomplete fields simply omitted, with a "manjka" indicator in the rail).

## Handling the existing data

- Move `projPool` into a clearly named `CALIBRATION_EXAMPLES` constant, used only for: (a) an optional "Primeri iz arhiva (avg. 2026)" panel showing which archived models would pass the current hard filters, explicitly labelled as dated; (b) self-test fixtures.
- Update `projektorji-capex.html` only to fix links/navigation; don't rewrite its content.

## Deliverables

1. New `index.html` (projector curator) — self-contained, inline CSS/JS.
2. Footer link to `projektorji-capex.html` and an "Arhiv" link to the old station pages.
3. `?selftest` assertions for every formula (at least: gallery preset → width 5.33 m, TR window ≤ 0.66, distance ≈ 2.6 m at 0.49:1; lumens formula against a hand-computed case; fL↔nits; resolution threshold; JSON import validator accepts the sample and rejects a malformed one).
4. A short `prompts/README.md` explaining how to use the generated prompt with deep-research agents.

## Working method

1. Read all existing files. Summarise in ≤ 10 bullets what you'll keep, move and remove.
2. Write the calculation engine + self-tests first; run them in the browser preview.
3. Build the stepped UI and summary rail.
4. Build the prompt generator; paste a generated prompt for the gallery preset into your final message so it can be reviewed.
5. Build the JSON import/verification step.
6. Verify in the browser preview at desktop and 375 px widths; fix layout issues; check console is clean.
7. Commit on the current branch with a descriptive message. Don't push.

Don't ask clarifying questions for anything decided above; for anything genuinely ambiguous, choose the option a professional AV installer would choose and list it under "Assumptions" in your final message.

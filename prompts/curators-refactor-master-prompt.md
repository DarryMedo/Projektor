# Master prompt — Refactor the three curators onto one engine

> Paste everything below the line into Claude Opus 5.5 (Claude Code, opened in this repository).

---

## Role

You are a senior front-end engineer refactoring a small static site that you will keep maintaining. You care about behaviour parity, testability and keeping the site build-free for its users. You also understand the domain (projectors, depth sensors, installation PCs) well enough to spot inconsistent assumptions between pages.

## Context: what exists today

The repo is a static, Slovenian-language site with no runtime dependencies. Read everything below before changing anything.

**The three curators.** Each one turns user inputs into derived requirements, a deep-research prompt, and a JSON import that re-checks the agent's results.

| Page | How it is built | Self-tests |
|---|---|---|
| `index.html` (projectors) | Hand-written, about 1,100 lines of inline CSS/JS | `?selftest` runs 23 checks |
| `kurator-senzorji.html` (depth sensors) | Generated | 19 checks |
| `kurator-racunalniki.html` (installation PCs) | Generated | 18 checks |

**Generator** in `tools/kurator/`:
- `build.py` concatenates `template.html`, `common.css`, `common.js` and one page module (`sensor.js`, `pc.js`) into self-contained HTML.
- It also injects the shared site menu: through `{{SITENAV}}` in generated pages, and between `<!-- sitenav:start -->` / `<!-- sitenav:end -->` markers in static pages.
- Generated HTML is committed.

**Reference and archive pages.** Leave these untouched except for the site menu: `projektorji-capex.html`, `senzorji.html`, `racunalniki.html`, `postaja.html` (archive of the old station builder).

**Prompts.** `prompts/` holds the original master prompt, a README and three example generated prompts (gallery preset).

**Design system.** Light-only. Fonts: Fraunces (headings), Inter (body), IBM Plex Mono (numbers). Palette variables live in `common.css`. Reuse the existing components (`.panel`, `.opts`, `.featbox`, `.criterion`/`.tri`, `.cmp`, `.rail`, `.mbar`).

**Known debt** (verify each item, fix it, and add a test where possible):
1. The projector curator duplicates almost everything in `common.js`: state, URL hash, prompt helpers, import, self-test, and rail.
2. Page modules read the global `S` inside `rail()` and some messages instead of the state passed in.
3. Import validation checks only a few required numbers. It does not validate types and enums against `resultSchema`.
4. Self-tests run only in the browser. There is no headless test run and no golden test for generated prompts.
5. The sensor and PC curators don't know about each other or about the projector curator. The user re-enters the same facts: image width, hours, OS, tracking mode, host type.
6. Retailer lists and the country list are scattered across page modules.
7. Some English prompt strings are inconsistent between pages (wording of the timing section, availability lines, "Feature:" prefixes).
8. Radio groups are `div[role=radiogroup]`, not `fieldset`/`legend`. Field hints are not tied to their inputs with `aria-describedby`. On mobile the menu scrolls sideways with no visual cue.
9. `localStorage` keys are not versioned in a migratable way: `projektor-curator-v1`, `projektor-kurator-senzorji-v1`, `projektor-kurator-racunalniki-v1`.

## Goal

Refactor all three curators onto **one shared engine** with consistent behaviour, data, prompts and tests. Then add **shared station context**, so facts entered in one curator can be offered to the others. User-visible behaviour must stay the same unless this prompt asks for a change.

## Non-negotiable constraints

- **No runtime build.** Every page stays self-contained static HTML that opens from disk. Generation is an authoring step only (`python3 tools/kurator/build.py`), and its output is committed.
- **No dependencies** at runtime. The only exception is the existing Google Fonts link. For dev tooling, use only Python 3 and Node ≥ 18 standard libraries: no npm packages.
- **Language.** The UI stays Slovenian. Generated research prompts stay in English, with the existing report-language toggle.
- **Privacy.** The URL hash carries only technical inputs and never `notes` or `retailers`. Nothing is sent anywhere.
- **Don't change:** the design system, the site menu contents, or the reference/archive pages (except the menu).
- **Keep every existing self-test passing.** Port them; don't delete them.

## Scope

### 1. Port the projector curator to the engine

- Create `tools/kurator/projector.js` as a page module with the same interface as `sensor.js` and `pc.js`: `steps`, `prio`, `blank()`, `presets`, `derive()`, `rail()`, `mbar()`, `buildPrompt()`, `resultSchema()`, `check()`, `tests()`, etc.
- `index.html` becomes generated output.
- Add engine hooks for projector-only UI instead of special-casing:
  - `renderExtra(D)`: the side-view SVG diagram, the geometry result box, and the "archive examples (Aug 2026)" calibration panel.
  - `customFields`: the resolution-class and technology selects, if they don't fit the schema.
- **Parity gate:** for the gallery preset and the blank form, the new `index.html` must produce a generated prompt identical to the current one, except for the generated date line. It must also produce the same derived-requirements rows. Capture golden copies **before** you change anything.

### 2. Split and harden the engine

- Split `common.js` into ordered source parts that `build.py` concatenates: `core/format.js`, `core/state.js`, `core/form.js`, `core/prompt.js`, `core/import.js`, `core/selftest.js`, `core/boot.js`. Keep the output a single inline `<script>`.
- **Pure core.** Page modules receive state as an argument everywhere. No reads of the global `S` outside the engine's update loop.
- **Schema-driven import validation.** Derive the validator from `resultSchema()`:
  - field types: number, string, boolean, array;
  - enum fields: the `a | b | c` strings become allowed values;
  - required fields, declared per page.
  - Report the first 3 problems per model in Slovenian. Keep accepting extra fields.
- **One JSON envelope** for all three result schemas: `schema_version`, `category` (`projector` | `sensor` | `pc`), `generated_at`, `purchase_target`, `region`, `currency`, `models`, `rejected`, `assumptions`, `open_questions`. The import must reject a result for the wrong category with a clear message.
- **Prompt consistency.** All three prompts use the same 10-section skeleton from shared helpers. Make sections 2 (Timing), 8 (Output format), 9 (Quality bar) and 10 (Output language) identical across pages. Normalise the "Feature:" / "Operation:" prefixes and the availability line.
- **Central data.** Move country names, currencies and per-category retailer lists into `core/data.js`, one table keyed by country and category.

### 3. Shared station context (new feature)

- On every derive, each curator writes a small, versioned, technical-only summary to `localStorage` under `projektor-station-v1`:
  - **projector:** image width/height, content type, ambient light, hours/day, days/year, life, unattended, minimum resolution class.
  - **sensor:** zone width, tracking modes, host OS, host type, number of USB/PoE sensors.
  - **PC:** OS, GPU class, chosen tracking location.
- Each curator shows a compact panel at the top: **"Podatki iz drugih kuratorjev"**. It lists the values it could adopt, with an **"Prevzemi"** button per group and a **"Prevzemi vse"** button.
  - Never overwrite the user's inputs silently.
  - Show when each value was last updated, and which page it came from.
- Mappings (document them in code comments):
  - projector image width → sensor zone width (default; user can edit)
  - projector content `interactive` → sensor tracks presence and skeleton
  - projector minimum resolution and refresh rate → PC output resolution and Hz
  - projector hours, days, life and unattended → PC operation fields
  - sensor host OS → PC OS
  - sensor tracking location (onboard / host CPU / CUDA) → PC tracking field
  - sensor USB/PoE count → PC USB/PoE sensors
  - PC OS and GPU class → sensor host OS and host type
- Add self-tests for each mapping. Include one checking that adopting values never touches `notes` or `retailers`.

### 4. Storage migration

- Introduce keys `projektor-<category>-v2`.
- On first load, read the v1 key, run it through `merge()` (which already sanitises types and enums), save it as v2, and keep the v1 key untouched. Test this.

### 5. Accessibility and mobile polish

- Radio groups become `fieldset` + `legend`, styled to look exactly as they do now.
- Tie hints to their inputs with `aria-describedby`.
- Give the derived table and the warning lists proper live-region semantics.
- Site menu on narrow screens: add a subtle edge fade, and scroll the current item into view on load.
- Visible focus everywhere. Target zero serious or critical issues in an axe-style manual check.

### 6. Headless tests

- Add `tools/kurator/test.mjs` (Node, no packages). It loads each generated page's script with a minimal DOM stub, or better, loads the core and page modules directly. It then runs:
  - every page's `tests()`;
  - the engine self-tests;
  - golden-prompt comparisons for each preset, against `tools/kurator/golden/*.md`. The date line is normalised before comparing.
  - `node tools/kurator/test.mjs` exits non-zero on failure.
- `build.py --check` regenerates the pages in memory and fails if the committed HTML is out of date.
- Optional: a GitHub Actions workflow that runs both commands on pull requests. Add it only if it needs no secrets.

## Out of scope

- No new curator categories, no live data fetching, and no AI calls from the page.
- No combined "whole station" prompt. Note it as a follow-up idea in your final message.
- No changes to the content of reference or archive pages.

## Working method

1. **Read first.** Read `index.html`, everything in `tools/kurator/`, and `prompts/README.md`. Summarise in ≤ 12 bullets what moves where.
2. **Capture baselines.** Save the golden prompts and derived rows for each curator × preset (gallery and blank) before touching code. Record the current self-test counts (23 / 19 / 18).
3. **Split the engine** (scope 2). Rebuild, run the headless tests, and confirm the sensor and PC goldens are unchanged.
4. **Port the projector curator** (scope 1). The parity gate must pass before you continue.
5. **Shared JSON envelope and schema validation** (scope 2). Update the goldens deliberately and explain the diff.
6. **Station context** (scope 3), then **storage migration** (scope 4), then **accessibility and mobile** (scope 5).
7. **Verify in the browser preview** (`.claude/launch.json`, server `projektor-static`) for all three curators:
   - desktop and 375 px wide;
   - `?selftest` shows all checks passing;
   - the console is clean;
   - copy and download work;
   - importing a sample result works;
   - the "Prevzemi" flow works across pages.
8. **Commit in logical steps** on the current branch, with clear messages. Don't push until told to.

## Acceptance criteria

- `python3 tools/kurator/build.py` regenerates all three curators and refreshes the menu on every page. `python3 tools/kurator/build.py --check` passes.
- `node tools/kurator/test.mjs` passes. Self-test counts are ≥ 23 / 19 / 18, plus the new tests.
- The gallery and blank prompts for all three curators match their goldens. Every intentional difference is listed in your final message.
- `index.html` is generated and has no duplicated engine code.
- Station context works in both directions as specified, and never overwrites data silently.
- Old `localStorage` state still loads.
- No visual regressions at desktop width or 375 px. The reference and archive pages are unchanged apart from the menu.

## Final message

Give:
- what changed, by file;
- the golden diffs you accepted and why;
- the test counts before and after;
- any assumptions you made;
- follow-ups, such as the combined station prompt.

Ask no clarifying questions for anything decided above. For anything genuinely ambiguous, pick the option that keeps behaviour unchanged and list it under "Assumptions".

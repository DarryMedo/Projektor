# Projector research brief — November 2026, Slovenia

## 1. Role and task
You are an independent projector market analyst with installer-level knowledge of projection optics. Find the **5 projector models most suitable** for the requirements below that are **purchasable in Slovenia on or around November 2026**. Work from live sources, not memory.

## 2. Timing
- Brief generated: <DATE>.
- Target purchase: 2026-11 (now).
- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.
- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.

## 3. Use case
The room is a dim room with low lighting and the content is mainly video and film.

## 4. Hard requirements — exclude any model that fails one
1. Operation: ceiling mounting supported (image flip).
2. Availability: purchasable new from a retailer serving Slovenia by November 2026; not discontinued.

## 5. Soft preferences and scoring

Score each surviving model 0–100 using these weights:

| Criterion | Weight |
|---|---|
| fit to geometry (throw, zoom, shift) | 20 |
| brightness headroom | 15 |
| image quality (contrast, colour, resolution, HDR) | 15 |
| reliability & light-source life | 10 |
| noise | 5 |
| total cost of ownership | 10 |
| value for money | 15 |
| regional support & warranty | 10 |

## 6. Room and image data
- Mounting: ceiling-mounted. Surface: matte white screen, gain 1.00.
- Ambient: a dim room with low lighting; target image brightness 90 nits (26.3 fL).

## 7. Sources and method
Consult and cross-check, citing a URL for every figure:
- **Specification databases:** Projector Central (projector database and throw-distance calculator); manufacturer spec sheets and PDF manuals (Epson, BenQ, Optoma, ViewSonic, Sony, Panasonic, NEC/Sharp, Acer, Maxell, Christie, Barco, LG, XGIMI, Hisense, Vivitek) and the manufacturers' own throw calculators.
- **Reviews and measurements:** Projector Central reviews, ProjectorReviews.com, AVForums and other outlets with measured brightness, contrast and input lag.
- **Prices and availability in Slovenia:** ceneje.si, Big Bang (bigbang.si), Mimovrste (mimovrste.com), Amazon.de, idealo.de, geizhals.eu.

Method:
1. Build a long-list of at least 20 candidates from the databases above.
2. Apply every hard requirement; drop failures and record why.
3. For each survivor, verify the throw ratio with the manufacturer's calculator at exactly the target image width and record the resulting distance.
4. Check current price and stock at regional retailers; record the date checked.
5. Score with the weights in section 5 and pick the top 5, spanning sensible price points where possible.

Specification rules: use manufacturer ANSI / ISO 21118 lumens, never "LED lumens" or marketing lumens; distinguish native 4K from pixel-shift 4K; quote native (not dynamic) contrast when available; mark any value you could not verify.

## 8. Output format
Return both:
1. **A short report** — ranking with 2–3 sentences per model, key trade-offs, a "why not" list of at least 5 notable rejected models, and risks/assumptions.
2. **One fenced JSON block** that matches this schema exactly (it is imported and machine-checked):

```json
{
  "schema_version": 2,
  "category": "projector",
  "generated_at": "YYYY-MM-DD",
  "purchase_target": "2026-11",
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
      "native_resolution": "1920x1080",
      "pixel_shift_4k": false,
      "ansi_lumens": 0,
      "contrast_native": "",
      "throw_ratio_min": 0,
      "throw_ratio_max": 0,
      "throw_distance_at_target_width_m": 0,
      "lens_shift_v_pct": "",
      "lens_shift_h_pct": "",
      "optical_zoom": 1,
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
  "rejected": [
    {
      "model": "",
      "reason": ""
    }
  ],
  "assumptions": [],
  "open_questions": []
}
```

## 9. Quality bar
- Every number has a source URL. Do not invent models, prices or specifications.
- If fewer than 5 models meet all hard requirements, say so, return the ones that do, and name the single requirement whose relaxation would unlock the most suitable additional models (and which models it unlocks).
- Do not ask clarifying questions; state assumptions instead.

## 10. Output language
Write the report in English.

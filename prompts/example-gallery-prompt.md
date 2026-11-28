<!-- Ustvarjeno z index.html, profil »Galerija«, 2026-11-28 (enako kot tools/kurator/golden/projector-gallery.md). -->

# Projector research brief — November 2026, Slovenia

## 1. Role and task
You are an independent projector market analyst with installer-level knowledge of projection optics. Find the **5 projector models most suitable** for the requirements below that are **purchasable in Slovenia on or around November 2026**. Work from live sources, not memory.

## 2. Timing
- Brief generated: 2026-11-28.
- Target purchase: 2026-11 (now).
- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.
- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.

## 3. Use case
A ceiling-mounted projector must produce a 5.33 × 3.00 m (241″, 16:9) image on a painted white wall. The room is a fully controlled, dark room and the content is mainly interactive content (touch / body tracking). Viewers typically watch from 5.0 m, the nearest at 2.0 m. It will run 10.0 h/day, 360 days/year for 7 years (≈ 25,200 h in total), largely unattended on a schedule. Budget: 1,000–3,000 EUR including VAT for the projector alone.

## 4. Hard requirements — exclude any model that fails one
1. Throw ratio: at an image width of 5.33 m the lens must be able to reach a throw ratio of 0.66:1 or less (lens-to-screen distance ≤ 3.50 m). For zoom lenses, any part of the throw range overlapping this window qualifies. Verify with the manufacturer's throw calculator at exactly this width.
2. Brightness: manufacturer-rated ≥ 3,400 ANSI / ISO 21118 lumens (image 16.00 m², target 60 nits ≈ 17.5 fL, surface gain 0.90).
3. Resolution: at least 1080p (1920×1080).
4. Price: ≤ 3,000 EUR including VAT for the projector, at a reputable retailer in Slovenia.
5. Operation: unattended / scheduled operation: network or RS-232 control plus direct power-on or auto power-on on signal.
6. Operation: LAN and/or RS-232 control (PJLink or similar).
7. Operation: at least 1 HDMI input.
8. Operation: ceiling mounting supported (image flip).
9. Feature: laser or LED light source (no lamp).
10. Availability: purchasable new from a retailer serving Slovenia by November 2026; not discontinued.

## 5. Soft preferences and scoring
Preferences, most important first:
- Brightness headroom: prefer ≥ 4,200 ANSI lumens rated, so the target is still met after derating (light-source ageing −20 %).
- Resolution: ideally 4K-enhanced / pixel-shift (3840×2160 perceived) (1-arcminute acuity at 5.0 m needs ≈ 3,667 horizontal pixels).
- Feature: optical zoom (≥ 1.1×).
- Feature: optical lens shift (vertical and/or horizontal).
- Feature: high colour accuracy (near-full Rec.709, ideally wide DCI-P3) with a calibrated preset.
- Feature: high native (not dynamic) contrast.
- Feature: low fan noise (≤ 30 dB in eco mode).
- Feature: sealed optical engine / dust-resistant design.
- Feature: authorized service network in Slovenia.
- Feature: warranty ≥ 3 years (or extendable), covering the light source.
- Budget range 1,000–3,000 EUR: where possible, spread the 5 picks across this range rather than clustering at the top.

Score each surviving model 0–100 using these weights:

| Criterion | Weight |
|---|---|
| fit to geometry (throw, zoom, shift) | 17 |
| brightness headroom | 10 |
| image quality (contrast, colour, resolution, HDR) | 17 |
| reliability & light-source life | 14 |
| noise | 10 |
| total cost of ownership | 10 |
| value for money | 10 |
| regional support & warranty | 12 |

## 6. Room and image data
- Usable wall/screen area: 6.00 × 3.00 m.
- Target image: 5.33 × 3.00 m, area 16.00 m², diagonal 6.12 m (241″), aspect 16:9.
- Lens-to-screen distance allowed: up to 3.50 m → throw-ratio window ≤ 0.656:1.
- Example: at 0.49:1 the lens would sit 2.61 m from the screen.
- Ceiling height: 3.60 m.
- Mounting: ceiling-mounted. Surface: painted white wall, gain 0.90.
- Ambient: a fully controlled, dark room; target image brightness 60 nits (17.5 fL).
- Viewing distance: typical 5.0 m, nearest 2.0 m.
- Operating hours: 25,200 h over 7 years; electricity 0.20 EUR/kWh.

## 7. Sources and method
Consult and cross-check, citing a URL for every figure:
- **Specification databases:** Projector Central (projector database and throw-distance calculator); manufacturer spec sheets and PDF manuals (Epson, BenQ, Optoma, ViewSonic, Sony, Panasonic, NEC/Sharp, Acer, Maxell, Christie, Barco, LG, XGIMI, Hisense, Vivitek) and the manufacturers' own throw calculators.
- **Reviews and measurements:** Projector Central reviews, ProjectorReviews.com, AVForums and other outlets with measured brightness, contrast and input lag.
- **Prices and availability in Slovenia:** ceneje.si, Big Bang (bigbang.si), Mimovrste (mimovrste.com), Amazon.de, idealo.de, geizhals.eu.

Method:
1. Build a long-list of at least 20 candidates from the databases above.
2. Apply every hard requirement; drop failures and record why.
3. For each survivor, verify the throw ratio with the manufacturer's calculator at exactly 5.33 m image width and record the resulting distance.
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

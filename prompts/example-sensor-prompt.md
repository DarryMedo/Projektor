<!-- Ustvarjeno z kurator-senzorji.html, profil »Galerija«, 2026-11-28 (enako kot tools/kurator/golden/sensor-gallery.md). -->

# Depth sensor research brief — November 2026, Slovenia

## 1. Role and task
You are an independent analyst for depth cameras and people-tracking systems used in interactive installations. Find the **5 most suitable depth sensors — each paired with the tracking software it needs —** for the requirements below that are **purchasable in Slovenia on or around November 2026**. Work from live sources, not memory.

## 2. Timing
- Brief generated: 2026-11-28.
- Target purchase: 2026-11 (now).
- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.
- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.

## 3. Use case
Visitors interact in a zone 4.30 m wide, typically 3.00 m from the sensor (from 1.50 to 4.50 m). The sensor is mounted above the projection, tilted down toward visitors at 3.00 m height. It must detect hand gestures, full-body skeleton, presence / position for up to 3 people at a time. Lighting is dark / controlled lighting (projection space). Data goes to TouchDesigner on an x86 mini PC without a dedicated GPU running Linux (x86-64), 2.0 m of cable away. Budget: 300–800 EUR per sensor incl. VAT, plus at most 200 EUR/year for tracking software.

## 4. Hard requirements — exclude any model that fails one
1. Field of view: horizontal depth FOV ≥ 72° per sensor (zone 4.30 m wide at 3.00 m). Use the depth FOV, not the RGB FOV.
2. Field of view: vertical depth FOV ≥ 36° (a 1.9 m tall person must fit at 3.00 m).
3. Range: usable tracking minimum ≤ 1.50 m and maximum ≥ 4.50 m for the tracking type below (not the raw depth maximum).
4. Depth resolution: ≥ 470 horizontal depth pixels, so detail for hand gestures is resolvable at 4.50 m (≤ 1.2 cm per pixel).
5. Tracking: hand gestures, full-body skeleton, presence / position, delivered by an available SDK or middleware (name it).
6. People: track at least 3 people simultaneously.
7. Technology: not structured light (degrades beyond ~1.5 m, in ambient light and with several IR units).
8. Frame rate: ≥ 30 fps for the depth stream and the tracking output.
9. Latency: end-to-end tracking latency ≤ 100 ms (sensor + tracking).
10. Host OS: the SDK and the tracking middleware must support Linux (x86-64).
11. Host compute: body tracking must run without an NVIDIA/CUDA GPU (host is an x86 mini PC without a dedicated GPU); SDKs that require CUDA (e.g. Azure Kinect / Orbbec Body Tracking) do not qualify unless tracking runs on the sensor.
12. Integration: data reachable from TouchDesigner (native plugin/operator, or a documented bridge such as OSC/WebSocket/NDI).
13. Price: ≤ 800 EUR per sensor including VAT.
14. Software cost: ≤ 200 EUR per sensor per year.
15. Feature: long-term availability (not end-of-life; supply commitment ≥ 3–5 years).
16. Availability: purchasable new from a retailer serving Slovenia by November 2026; not discontinued.

## 5. Soft preferences and scoring
Preferences, most important first:
- Depth accuracy at 4.50 m: ≤ 1 % of distance (stereo error grows with the square of distance — check measured values, not only datasheet claims).
- TCO: rank by 5-year total cost per sensor (hardware + tracking software + PoE/extension accessories); state each model's TCO.
- Feature: on-device compute for pose/body tracking (no host-side tracking middleware needed).
- Field of view margin: prefer ≥ 79° so visitors at the zone edge are fully inside the frame; avoid much wider lenses than needed, as they reduce angular resolution.
- Range headroom: prefer a usable tracking maximum ≥ 5.4 m so accuracy at the far edge is still good.
- Feature: mature, actively maintained SDK with examples and an active community.
- Feature: native or well-supported integration with TouchDesigner.
- Feature: EU stock and distributor support.
- Licensing: subscription middleware (e.g. Nuitrack) is acceptable but must be included in TCO.

Score each surviving model 0–100 using these weights:

| Criterion | Weight |
|---|---|
| coverage of the zone (FOV, range) | 16 |
| tracking quality (accuracy, people, latency) | 20 |
| robustness to light and IR interference | 8 |
| integration (SDK, OS, target software) | 16 |
| total cost of ownership (hardware + software) | 12 |
| availability & longevity | 16 |
| value for money | 4 |
| regional support & warranty | 8 |

## 6. Installation data
- Zone width: 4.30 m.
- Visitor distance from sensor: 1.50–4.50 m, typical 3.00 m.
- Required depth FOV: ≥ 71.3° horizontal, ≥ 35.1° vertical; at 1.50 m that FOV covers 2.15 m.
- Depth resolution target: ≥ 470 px horizontal (hand gestures, ≤ 1.2 cm/pixel at 4.50 m).
- Mounting: mounted above the projection, tilted down toward visitors, 3.00 m high. Lighting: dark / controlled lighting (projection space).
- Host: an x86 mini PC without a dedicated GPU; OS Linux (x86-64); software TouchDesigner; cable run 2.0 m.
- Timing: ≥ 30 fps, ≤ 100 ms latency.
- TCO ceiling over 5 years: 1,800 EUR for 1 sensor.

## 7. Sources and method
Consult and cross-check, citing a URL for every figure:
- **Manufacturer datasheets and docs:** Orbbec, Luxonis (OAK / DepthAI), Intel RealSense, Stereolabs (ZED), Vzense, Analog Devices ToF, LIPS, Lucid/Basler industrial ToF; legacy Microsoft Azure Kinect only as a reference.
- **Tracking middleware:** Nuitrack (3DiVi), DepthAI pose models, Orbbec Body Tracking SDK, ZED SDK body tracking, Google MediaPipe — check licence model, price, OS/ARM/GPU requirements and number of tracked people.
- **Integration:** TouchDesigner documentation, plugins and forums; GitHub repositories and issue trackers for SDK health, OS support and end-of-life notices.
- **Prices and availability in Slovenia:** ceneje.si, Luxonis shop, Orbbec store, MyBotShop.de, Reichelt, Botland, RobotShop EU, Mouser, DigiKey.

Method:
1. Build a long-list of at least 15 sensor + tracking-software combinations.
2. Apply every hard requirement; drop failures and record why.
3. For each survivor compute horizontal coverage at 3.00 m from the datasheet depth FOV, and confirm usable tracking range and accuracy at 4.50 m.
4. Confirm the SDK/middleware runs on the stated host and OS (and ARM, if relevant), and find its licence cost.
5. Check price and stock at regional retailers; compute 5-year TCO (hardware + software + accessories).
6. Score with the weights in section 5 and pick the top 5.

Specification rules: quote the depth FOV (not RGB); quote usable tracking range for the stated tracking type, not the raw depth maximum; state the licence model and yearly cost; flag EOL or last-time-buy notices; mark any value you could not verify.

## 8. Output format
Return both:
1. **A short report** — ranking with 2–3 sentences per model, key trade-offs, a "why not" list of at least 5 notable rejected models, and risks/assumptions.
2. **One fenced JSON block** that matches this schema exactly (it is imported and machine-checked):

```json
{
  "schema_version": 2,
  "category": "sensor",
  "generated_at": "YYYY-MM-DD",
  "purchase_target": "2026-11",
  "region": "SI",
  "currency": "EUR",
  "models": [
    {
      "rank": 1,
      "brand": "",
      "model": "",
      "sku": "",
      "status": "shipping | preorder | announced | eol",
      "technology": "tof | active_stereo | passive_stereo | structured_light | lidar",
      "depth_resolution": "1280x800",
      "hfov_deg": 0,
      "vfov_deg": 0,
      "range_min_m": 0,
      "range_max_m": 0,
      "tracking_range_max_m": 0,
      "depth_accuracy": "",
      "fps": 0,
      "interface": "usb | poe | ethernet",
      "ip_rating": "",
      "onboard_compute": false,
      "tracking_software": "",
      "max_people": 0,
      "sdk_license": "free | subscription | perpetual",
      "sdk_cost_per_year": 0,
      "os_supported": [
        "windows",
        "linux",
        "macos",
        "linux_arm64"
      ],
      "target_software_integration": "",
      "rgb": false,
      "multi_device_sync": false,
      "price_incl_vat": 0,
      "tco_total": 0,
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

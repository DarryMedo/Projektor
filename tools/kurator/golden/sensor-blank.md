# Depth sensor research brief — November 2026, Slovenia

## 1. Role and task
You are an independent analyst for depth cameras and people-tracking systems used in interactive installations. Find the **5 most suitable depth sensors — each paired with the tracking software it needs —** for the requirements below that are **purchasable in Slovenia on or around November 2026**. Work from live sources, not memory.

## 2. Timing
- Brief generated: <DATE>.
- Target purchase: 2026-11 (now).
- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.
- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.

## 3. Use case
It must detect presence / position for up to 1 person at a time. Lighting is mixed artificial lighting. Data goes to TouchDesigner on a host PC not yet chosen.

## 4. Hard requirements — exclude any model that fails one
1. Tracking: presence / position.
2. Technology: not structured light (degrades beyond ~1.5 m, in ambient light and with several IR units).
3. Frame rate: ≥ 30 fps for the depth stream and the tracking output.
4. Integration: data reachable from TouchDesigner (native plugin/operator, or a documented bridge such as OSC/WebSocket/NDI).
5. Availability: purchasable new from a retailer serving Slovenia by November 2026; not discontinued.

## 5. Soft preferences and scoring

Score each surviving model 0–100 using these weights:

| Criterion | Weight |
|---|---|
| coverage of the zone (FOV, range) | 20 |
| tracking quality (accuracy, people, latency) | 20 |
| robustness to light and IR interference | 10 |
| integration (SDK, OS, target software) | 15 |
| total cost of ownership (hardware + software) | 15 |
| availability & longevity | 10 |
| value for money | 5 |
| regional support & warranty | 5 |

## 6. Installation data
- Mounting: mounted above the projection, tilted down toward visitors. Lighting: mixed artificial lighting.
- Host: a host PC not yet chosen; OS any OS; software TouchDesigner.
- Timing: ≥ 30 fps.

## 7. Sources and method
Consult and cross-check, citing a URL for every figure:
- **Manufacturer datasheets and docs:** Orbbec, Luxonis (OAK / DepthAI), Intel RealSense, Stereolabs (ZED), Vzense, Analog Devices ToF, LIPS, Lucid/Basler industrial ToF; legacy Microsoft Azure Kinect only as a reference.
- **Tracking middleware:** Nuitrack (3DiVi), DepthAI pose models, Orbbec Body Tracking SDK, ZED SDK body tracking, Google MediaPipe — check licence model, price, OS/ARM/GPU requirements and number of tracked people.
- **Integration:** TouchDesigner documentation, plugins and forums; GitHub repositories and issue trackers for SDK health, OS support and end-of-life notices.
- **Prices and availability in Slovenia:** ceneje.si, Luxonis shop, Orbbec store, MyBotShop.de, Reichelt, Botland, RobotShop EU, Mouser, DigiKey.

Method:
1. Build a long-list of at least 15 sensor + tracking-software combinations.
2. Apply every hard requirement; drop failures and record why.
3. For each survivor compute horizontal coverage at the typical distance from the datasheet depth FOV, and confirm usable tracking range and accuracy at the far edge.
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

<!-- Ustvarjeno z kurator-racunalniki.html, profil »Galerija«, 2026-11-28 (enako kot tools/kurator/golden/pc-gallery.md). -->

# Installation PC research brief — November 2026, Slovenia

## 1. Role and task
You are an independent analyst for small-form-factor, mini and industrial PCs that run interactive installations unattended. Find the **5 most suitable computers** for the requirements below that are **purchasable in Slovenia on or around November 2026**. Work from live sources, not memory.

## 2. Timing
- Brief generated: 2026-11-28.
- Target purchase: 2026-11 (now).
- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.
- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.

## 3. Use case
The PC runs TouchDesigner with light real-time 3D, driving 1 output at 1920×1080 @ 60 Hz. Body tracking: skeleton tracking on the PC CPU (e.g. Nuitrack), 1 USB 3 depth sensor. It runs 10.0 h/day, 360 days/year for 5 years (≈ 18,000 h), unattended on a schedule. Budget: 600–1,000 EUR including VAT.

## 4. Hard requirements — exclude any model that fails one
1. Memory: ≥ 16 GB RAM (integrated graphics shares it; dual-channel required).
2. CPU: ≥ 8 threads, current generation (2023 or newer); with headroom for CPU skeleton tracking alongside rendering.
3. Storage: ≥ 256 GB NVMe SSD.
4. Outputs: ≥ 1 simultaneous display output at 1920×1080 @ 60 Hz via HDMI.
5. USB: ≥ 2 USB 3 (5 Gbps or faster) Type-A/C ports; depth sensors need full USB 3 bandwidth, ideally a rear port.
6. OS: officially supports Linux (all devices working with mainline drivers).
7. Tracking: skeleton tracking on the PC CPU (e.g. Nuitrack) — the middleware must officially support the chosen OS.
8. Unattended: firmware option to power on automatically after AC power loss (macOS: “Start up automatically after a power failure”).
9. Unattended: scheduled power-on (RTC wake / macOS pmset schedule).
10. Noise: ≤ 35 dB(A) under the stated workload.
11. Mounting: VESA mount or bracket available.
12. Price: ≤ 1,000 EUR including VAT, as a ready-to-run configuration with RAM and SSD included.
13. Feature: business/commercial product line (long availability, stable firmware).
14. Feature: proven long-term reliability (no pattern of failures in user reports).
15. Feature: good Linux driver support (GPU, Wi-Fi, Ethernet).
16. Availability: purchasable new from a retailer serving Slovenia by November 2026; not discontinued.

## 5. Soft preferences and scoring
Preferences, most important first:
- Graphics: modern integrated graphics (Intel Arc / AMD Radeon 780M class or better); a dedicated GPU is not needed and should not be paid for.
- Feature: socketed (upgradeable) RAM and SSD.
- Feature: quiet under load (≤ 30 dB).
- Feature: low power draw.
- Feature: authorised service in the purchase country.
- Feature: warranty ≥ 3 years (or extendable).
- TouchDesigner: NVIDIA GPUs get the broadest feature support (e.g. CUDA TOPs, NVIDIA Flow); weigh this if a dGPU is in budget.

Score each surviving model 0–100 using these weights:

| Criterion | Weight |
|---|---|
| performance fit (GPU, CPU, RAM) | 16 |
| reliability & 24/7 suitability | 16 |
| I/O fit (outputs, USB, LAN) | 8 |
| unattended operation (auto power-on, schedule, remote) | 16 |
| noise & thermals | 12 |
| total cost of ownership (incl. power) | 8 |
| value for money | 12 |
| regional support & warranty | 12 |

## 6. Installation data
- Graphics class: modern integrated graphics (Intel Arc / AMD Radeon 780M class or better) (pixel rate 124 Mpx/s; 4K60 ≈ 498).
- Minimums: 16 GB RAM, 8 CPU threads, 256 GB NVMe.
- Content size: 50 GB, video in H.264.
- OS: Linux. Ports: 2 USB 3.
- Operating hours: 18,000 h; electricity 0.20 EUR/kWh — include energy in TCO.

## 7. Sources and method
Consult and cross-check, citing a URL for every figure:
- **Manufacturer specifications:** ASUS NUC, Lenovo ThinkCentre Tiny, HP Elite/Pro Mini, Dell OptiPlex Micro / Pro Micro, Minisforum, Beelink, Geekom, Zotac ZBOX/Magnus, Apple Mac mini, and industrial fanless makers (OnLogic, Advantech, Cincoze) — check BIOS power options, port lists and OS support.
- **Benchmarks and reviews:** Notebookcheck, ServeTheHome, Tom's Hardware, PassMark / 3DMark results, and long-term reliability reports (forums, Reddit; treat Trustpilot-style reviews with care).
- **Software requirements:** TouchDesigner system requirements and community hardware reports; tracking middleware (e.g. Nuitrack) OS and CPU requirements.
- **Prices and availability in Slovenia:** ceneje.si, Big Bang, Mimovrste, Amazon.de, geizhals.eu, idealo.de.

Method:
1. Build a long-list of at least 20 candidate configurations.
2. Apply every hard requirement; drop failures and record why.
3. Verify BIOS/firmware auto power-on and scheduled wake from manuals, not marketing pages.
4. Check price and stock at regional retailers for the exact configuration (RAM/SSD included).
5. Compute 5-year TCO including electricity, then score with the weights in section 5 and pick the top 5.

Specification rules: give the exact SKU/configuration; distinguish integrated from dedicated GPU and give VRAM; state whether RAM/SSD are included and upgradeable; quote typical (not peak) power; mark any value you could not verify.

## 8. Output format
Return both:
1. **A short report** — ranking with 2–3 sentences per model, key trade-offs, a "why not" list of at least 5 notable rejected models, and risks/assumptions.
2. **One fenced JSON block** that matches this schema exactly (it is imported and machine-checked):

```json
{
  "schema_version": 2,
  "category": "pc",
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
      "status": "shipping | preorder | announced | discontinued",
      "form_factor": "mini_pc | sff | industrial_fanless | mac",
      "cpu": "",
      "cpu_threads": 0,
      "gpu": "",
      "gpu_dedicated": false,
      "gpu_vram_gb": 0,
      "ram_gb": 0,
      "ram_upgradable_max_gb": 0,
      "storage_gb": 0,
      "storage_slots": 0,
      "display_outputs": [],
      "max_displays": 0,
      "usb3_ports": 0,
      "ethernet_ports": 0,
      "ethernet_speed_gbps": 0,
      "wifi": "",
      "os_supported": [
        "windows",
        "linux",
        "macos"
      ],
      "auto_power_on": true,
      "rtc_wake": true,
      "remote_management": "",
      "fanless": false,
      "noise_db_load": 0,
      "power_w_typical": 0,
      "vesa_mount": false,
      "warranty_years": 0,
      "configured": true,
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

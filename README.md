# Q400 STATION

Offline pilot web app (PWA) for the **Dash 8-Q400 type-rating ground course** of Domestic Airlines.

- **24 chapters**: aircraft general, every system (ATA 21 to 80), mass and balance, performance and limitations.
- Each chapter: a lead, study sections, **Key to keep** points and a **chapter check** (pass mark 75%).
- **Final exam**: 40 questions drawn at random from all chapters, with a list of chapters to review.
- **Search** across all chapters.
- **Progress** saved on the device; **offline** once loaded (service worker).

## QRH (like 737 STATION)
- **Non-Normal**: ⚡ quick-action grid (engine fire/failure, evacuation, rapid depressurization, smoke, propeller overspeed, control jams, emergency/forced landing, airstart, loss of generated power, alternate gear extension), then every QRH section 4–14 with search. Each checklist has tickable steps with a progress bar, Reset and Mark all done, conditions, Yes/No branches, notes/cautions/warnings and links to the checklists it refers to.
- Checklists read from **scanned QRH pages** are marked “scan” and link to the **original page image** — always check them against it.
- **Normal**: cockpit preparation and the normal checklist, tick line by line.
- **Perf · Diagrams**: QRH performance charts and tables, icing pages, system schematics and annunciator pages as images (zoom, rotate).
- Updating: devices that unlocked an older pack are asked for the crew password once more.

## OPT PREMIUM (💎)
The crew "OPT PREMIUM Q400" page, shown unchanged and full screen with a ⌂ Q400 STATION button.
It contains AFM chart pages, so it is stored only encrypted (`premium.enc`, AES-256-GCM, crew password).
It downloads once per device (16 MB) and then works offline.

## OPT — Q400 performance (🛫 OPT)
Full-screen dark tool laid out like the company iPad OPT, with a **⌂ Q400 STATION** button to go home.
- **TKO Dispatch** — ARPT / RWY / INTX / COND / WIND / OAT / QNH, NTOP bleed OFF/ON, ATM, flaps OPT/5/10/15, A/C config (MEL/CDL), A/I. ASDA/TODA corrected for line-up (AOM 1.9.2), intersection, NOTAM, wind and slope (AOM 4.1.2.1), MEL factors; mass limits (AOM 4.1.2.2); assumed temperature and torque (AOM 4.10 Tables 1/1a, 90 % floor); V-speeds (AOM 4.5). Max TOW is sent to the loadsheet as RTOW.
- **LDG Dispatch / LDG Enroute** — unfactored distance (AOM 4.4.3) corrected for wind and slope; dispatch × 1.43 (× 1.15 wet), actual × 1.15; MEL corrections (AOM 4.12); max landing weight for the runway (sent as RLW); VREF / VGA.
- **WGT & Balance** — SETUP / PAX / CARGO / OTHER / FUEL / LOADSHEET; entries go to the Q400 STATION loadsheet and run at once.
- **ARPT Info, Add Airport (runway + obstacles), NOTAM, MEL, CDL, Send Output** (copy / share / print).
- Airport base: company OPT database (2019) + OM C aerodromes; user airports and NOTAM are stored on the device. All data is inside the encrypted pack.

## OFP — operational flight plan (🗺 OFP)
- Fuel planning from **AOM chapter 5** tables: climb (types I–III, 900/850 RPM, bleed NORM/MIN), cruise (LRC, ISC, HSC, MCR), descent (types I–V), holding (final reserve and 5-min contingency) and alternate planning, all interpolated in ISA deviation, mass and flight level, with the AOM allowances.
- City pairs, distances, take-off / en-route / destination alternates and aerodrome elevations from **OM C** (Q400 sector).
- Route by waypoints, airways, distances and wind components; standard OFP page 1 (fuel block, weights with margins, route, alternates, profile) and nav log with ETO/ATO/EFOB/AFOB columns; A4 print.
- ZFW taken from the loadsheet; TOF / TRIP / TAXI can be sent back to the loadsheet.
- Checked against the AOM pre-planning trip tables (HSC and LRC, 100–1500 NM): within about 1 % on long sectors, 2–7 % higher (conservative) on very short sectors.

## Loadsheet trainer (⚖ Load)
- OFP page 1 style: BASIC WEIGHT (DOW), EPLD, EZFW, TOF, ETOW, TRIP FUEL, ELAW with index, % MAC, limits and margins, allowed traffic load, limiting weight and underload.
- Passengers by cabin zone (1A, 1–7), baggage zones 5/6/7, wardrobe, observer; CG envelope chart.
- **Check mode**: the trainee types EPLD, EZFW, ETOW and ELAW, then presses CHECK.
- **Index tables**: all weight and index tables of the weight and balance chapter (encrypted pack).
- Aircraft data and index correction (ticked by default): basic weight, aircraft index + flight kit index (and weight) = corrected index; untick for the standard loadsheet. The values are saved per aircraft on the device and come back at the next session until changed.
- Quick entry at the top: TOF, TRIP, TAXI, PAX, BAG, transit and WCHR, then one tap to distribute.
- OPS load message: PAX adult/child/infant (e.g. 45/10/02, child 35 kg, infant 0 kg) and BAGGAGE kg/pieces (e.g. 600/40), with one-tap distribution to cabin zones; boarding baggage → hold 6 (then 5), transit passengers entered separately with their baggage → hold 7.
- **Seat map** (Domestic Airlines trim sheet, 74 Y, rows 1–19, zones 0a–0g): automatic seating from the OPS message, tap a seat to change it (black = adult, black with white circle = adult + infant, black triangle = child); seat-row index from the MANEX B zone tables; door seats 1C 1D 2A 2B and row 19: no child, no adult with infant, no wheelchair passenger (automatic seating respects it, manual changes are flagged); printable seating plan for the purser.
- Fuel index = 0 (company loadsheet): TOW and LAW index equal the ZFW index.

## System chapters
- 24 chapters with **190 check questions**. Each system chapter covers controls, cautions and the matching QRH section, with original training wording (`data/ch*.js` + `data/plus.js`).
- When unlocked, every system chapter also shows the **original system diagrams** (≈155 figures from the Dash 8-Q400 systems notes, plus the QRH schematics) and the **QRH checklists for that system**, one tap away.

## MEL guide and manual library
- **MEL guide** (like 737 STATION): pick the ATA chapter → the item → see repair category, number installed/required, (M)/(O), tick each dispatch condition, read the placard, the (O) operating procedure and the (M) maintenance procedure, and open the MEL page.
- **Library**: AFM, AOM and MEL Procedures, page by page, with chapter/section index, go-to-page, search across all manuals (with highlight), ← → keys, text size.
- **Search** in the menu covers the course notes and the manuals together; every course chapter has a "Find in AFM / AOM / MEL" button and a link to its MEL ATA chapter.

### Manuals are encrypted
The QRH, AFM, AOM and MEL are proprietary, so they are stored only as `pack.enc` (AES-256-GCM, PBKDF2-SHA256). Nobody can read them without the **crew password**. Open **🔑 Unlock manuals** (or MEL / Library) once and enter it: the manuals are saved on the device and work offline. Share the password privately with trainees, **never in this repo**.

## Install on a phone
1. Open the GitHub Pages link in **Safari** (iPhone) or **Chrome** (Android).
2. iPhone: **Share → Add to Home Screen**. Android: **menu → Install app**.
3. Check that the top badge shows **✓ Offline ready**.

## Content and disclaimer
The study notes are original training summaries written from the manufacturer's Q400 documentation (FCOM Vol 1 Ch 12, AOM, AFM). No manual pages are reproduced. **For training only — not for operational use.** The current approved AFM, FCOM, AOM, QRH, MEL and company manuals always take precedence.

## Editing a chapter
Each chapter is one file in `data/` (`ch01.js` to `ch24.js`):

```js
Q4.ch({n:10, id:"electrical", ata:"ATA 24", t:"Electrical", ref:"FCOM Vol 1 §12.5",
  lead:"…",
  sections:[{h:"Heading", p:["paragraph"], b:["bullet", "bullet"]}],
  keys:["key point"],
  quiz:[{q:"Question?", o:["A","B","C","D"], a:1, e:"Explanation"}]   // a = index of the right option
});
```

## Updating the app
After any change, bump `VERSION` in `sw.js` (for example `q400-v2`). Installed copies then show an **Update ↻** badge.

## Offline
- In the app, open **⇣ Save offline** (menu or top badge) and press **Save offline now**. The badge then shows **✓ Offline ready**.

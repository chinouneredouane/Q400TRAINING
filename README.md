# Q400 STATION

Offline pilot web app (PWA) for the **Dash 8-Q400 type-rating ground course** of Domestic Airlines.

- **24 chapters**: aircraft general, every system (ATA 21 to 80), mass and balance, performance and limitations.
- Each chapter: a lead, study sections, **Key to keep** points and a **chapter check** (pass mark 75%).
- **Final exam**: 40 questions drawn at random from all chapters, with a list of chapters to review.
- **Search** across all chapters.
- **Progress** saved on the device; **offline** once loaded (service worker).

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
- **PC copy without installation**: download `Q400-STATION-offline.zip` from the app, unzip, double-click `index.html`.
- After changing content, rebuild the ZIP with `python3 tools/make_zip.py`.

# Q400 STATION

Offline pilot web app (PWA) for the **Dash 8-Q400 type-rating ground course** of Domestic Airlines.

- **24 chapters**: aircraft general, every system (ATA 21 to 80), mass and balance, performance and limitations.
- Each chapter: a lead, study sections, **Key to keep** points and a **chapter check** (pass mark 75%).
- **Final exam**: 40 questions drawn at random from all chapters, with a list of chapters to review.
- **Search** across all chapters.
- **Progress** saved on the device; **offline** once loaded (service worker).

## MEL guide and manual library
- **MEL guide** (like 737 STATION): pick the ATA chapter → the item → see repair category, number installed/required, (M)/(O), tick each dispatch condition, read the placard, the (O) operating procedure and the (M) maintenance procedure, and open the MEL page.
- **Library**: AFM, AOM and MEL Procedures, page by page, with chapter/section index, go-to-page, search across all manuals (with highlight), ← → keys, text size.
- **Search** in the menu covers the course notes and the manuals together; every course chapter has a "Find in AFM / AOM / MEL" button and a link to its MEL ATA chapter.

### Manuals are encrypted
The AFM, AOM and MEL are proprietary, so they are stored only as `pack.enc` (AES-256-GCM, PBKDF2-SHA256). Nobody can read them without the **crew password**. Open **🔑 Unlock manuals** (or MEL / Library) once and enter it: the manuals are saved on the device and work offline. Share the password privately with trainees, **never in this repo**.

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
- **PC copy without installation**: download `Q400-STATION-offline.zip` from the app, unzip, double-click `index.html` (course and quizzes; the encrypted manuals need the web version).
- After changing content, rebuild the ZIP with `python3 tools/make_zip.py`.

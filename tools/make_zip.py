"""Rebuild Q400-STATION-offline.zip (run from the repo root after any change)."""
import os, zipfile
SKIP = {".git", "tools", "Q400-STATION-offline.zip"}
with zipfile.ZipFile("Q400-STATION-offline.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk("."):
        dirs[:] = [d for d in dirs if d not in SKIP]
        for f in files:
            if f in SKIP or f.startswith("."):
                continue
            p = os.path.join(root, f)
            z.write(p, os.path.join("Q400-STATION", os.path.relpath(p, ".")))
print("ok", os.path.getsize("Q400-STATION-offline.zip"), "bytes")

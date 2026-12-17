# Watermark scan/clean report

Generated: 2026-12-16T15:05:36.436Z

## Scope
- SOURCE_ASSETS PNGs scanned: **75** (all files under SOURCE_ASSETS/Batch 01..05)
- public/assets PNGs scanned: **170**
- Total PNGs scanned: **245**

## Method (automated, no OCR)
- Hashed each file (SHA-256) before/after.
- Loaded pixels via sharp (raw RGBA) and scanned a bottom-right ROI (scaled by image size).
- **Transparent-margin mode (conservative):** flagged only when a non-transparent cluster was isolated in the extreme bottom-right corner, separated by a transparent gap from all other content, near bottom/right edges, and main content existed elsewhere. Cleaned by setting alpha=0 inside padded bbox only.
- **Opaque mode (conservative):** flagged bright low-saturation pixels near bottom-right that contrasted with local background above; auto-cleaned only at confidence >= 0.75. Cleaned by inpainting masked pixels from a sampled patch above the bbox (1px dilated mask).
- No OCR installed/used; detection is pixel/geometry/contrast heuristic based. Gemini marks are typically a small star/"Gemini" wordmark in bottom-right; this targets that location/appearance.
- Originals were NOT modified. Cleaned copies written only under `qa/watermark-cleaned/`.

## Summary
- Detected (candidates): **3**
- Cleaned: **3** (source: 2, runtime: 1)
- Detected but skipped (low confidence / unsafe): **0**
- No watermark detected: **242**
- Errors: **0**

## Cleaned files
- `SOURCE_ASSETS/Batch 02/Gemini_Generated_Image_36a41d3ef31e64e7.png` (2720x1530) mode=transparent-margin conf=0.92 bbox=[2576,1386,2718,1526] changedPixels=9047 hashBefore=4854bb208ef5.. hashAfter=9d8bb3417032.. -> `qa/watermark-cleaned/source/Batch 02/Gemini_Generated_Image_36a41d3ef31e64e7.png`
- `SOURCE_ASSETS/Batch 02/Gemini_Generated_Image_bef09088e9e911f2.png` (2720x1530) mode=transparent-margin conf=0.92 bbox=[2576,1386,2719,1526] changedPixels=11079 hashBefore=caef12e1b9f7.. hashAfter=6a9af6fd19f8.. -> `qa/watermark-cleaned/source/Batch 02/Gemini_Generated_Image_bef09088e9e911f2.png`
- `public/assets/objects/ruins/pillar_base.png` (192x192) mode=transparent-margin conf=0.92 bbox=[168,163,187,182] changedPixels=177 hashBefore=801f4f11b724.. hashAfter=f52bfb71cf30.. -> `qa/watermark-cleaned/runtime/objects/ruins/pillar_base.png`

## Skipped / manual review
- (none)

## Limitations / verification notes
- Heuristic detection may miss faint/recolored/moved marks and can false-positive on legitimate bright corner content. Conservative thresholds were used; low-confidence candidates were not cleaned.
- Opaque inpainting samples nearby pixels; patched pixels are reconstructed (not original source content). Review cleaned copies before replacing originals.
- Transparent-margin cleaning only clears isolated corner clusters with transparent separation; it preserves sprite/content outside the detected bbox.
- No visual OCR confirmation possible (no OCR installed). Evidence is SHA-256 hashes, bbox coordinates, mask counts, and confidence in `manifest.json`.
- No originals were modified. No runtime/source asset files were renamed/overwritten.
## Manual review candidates (not auto-cleaned)
These had bottom-right bright/low-saturation pixel evidence but were **not** auto-cleaned (opaque/inpaint risk or ambiguity). No cleaned copies were made for these; originals untouched.
- `SOURCE_ASSETS/Batch 01/Gemini_Generated_Image_73812ef5af820124.png` — Bright low-sat cluster near bottom-right (bbox approx [2360,1370,2666,1476], count~9832). Looks watermark-like but on opaque/full image; inpaint would guess content. Not cleaned.
- `SOURCE_ASSETS/Batch 01/Gemini_Generated_Image_97a3037c24a0e3d4.png` — Bright cluster near bottom-right extending to edge (bbox approx [2360,1370,2719,1529], count~21178). Large/edge-touching; unsafe to inpaint. Not cleaned.
- `SOURCE_ASSETS/Batch 01/Gemini_Generated_Image_d1cc53b1967bec2d.png` — Small bright low-sat pixels near bottom-right (bbox approx [2365,1370,2608,1487], count~295). Possible small mark but confidence insufficient for auto-inpaint. Not cleaned.
- `SOURCE_ASSETS/Batch 03/Gemini_Generated_Image_bbf55a916f7f619c.png` — Small bright cluster near bottom-right (bbox approx [1577,941,1858,1003], count~60). Possible mark; too ambiguous for safe auto-clean. Not cleaned.
- `SOURCE_ASSETS/Batch 05/Gemini_Generated_Image_2869b5889001a993.png` — Bright pixels near bottom-right (bbox approx [1562,937,1860,1053], count~421). Possible mark; overlaps detailed area, unsafe to auto-inpaint. Not cleaned.
- `SOURCE_ASSETS/Batch 05/Gemini_Generated_Image_44cd3c07e2698bf7.png` — Bright strip near bottom-right (bbox approx [1560,1012,1864,1027], count~1087). Possible watermark/text strip; auto-inpaint risky on opaque image. Not cleaned.
- `public/assets/env/ch2_courtyard.png` — Very small bright cluster (count~14) near bottom-right edge area; likely not a Gemini watermark (could be scene detail). Not cleaned.

## Review note on cleaned runtime asset
- `public/assets/objects/ruins/pillar_base.png` was auto-cleaned (transparent-margin isolated corner cluster, 192x192). Small asset; confirm visually before using cleaned copy.

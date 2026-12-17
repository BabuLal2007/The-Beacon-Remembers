# Character Asset Mapping — *The Beacon Remembers*

## 1. Apprentice (Playable Protagonist)

| Role / State | Source File | Batch | Extraction / Layout | Scale & Anchor Notes |
|---|---|---|---|---|
| **Idle** | `Gemini_Generated_Image_95931f67a44c3053.png` | Batch 02 | 4×2 grid, 8 frames (includes subtle blink on frame 5) | Normalized 256×256 per frame, bottom-center foot anchor |
| **Walk** | `Gemini_Generated_Image_76a25583a87c5eec.png` | Batch 02 | 4×2 grid, 8 frames (right-facing; flipX for left) | Normalized 256×256 per frame, bottom-center foot anchor |
| **Run** | `Gemini_Generated_Image_0d37bf6333265c56.png` | Batch 02 | 4×2 grid, 8 frames (right-facing; flipX for left) | Normalized 256×256 per frame, bottom-center foot anchor |
| **Jump / Fall / Land** | `Gemini_Generated_Image_7178b0be88a327b0.png` | Batch 02 | 4×3 grid, 12 frames: 0–1 crouch/takeoff, 2–5 jump rise/apex, 6–9 fall, 10–11 land/stand | Scaled ~1.56× during normalization so character height matches Idle/Walk/Run identically |
| **Interact / Kneel / Push / Pull** | `Gemini_Generated_Image_be21dd3d99d5accb.png` | Batch 02 | 4×2 grid, 8 poses: reach(0), rune-touch(1), pull(2), push(3), recoil(4), brace(5), kneel(6), stand(7) | Normalized 256×256 per frame |
| **Lantern Raise & Activate** | `Gemini_Generated_Image_beea5bd7e994ff6e.png` | Batch 02 | 4×3 grid, 10 frames (cells 0–9; cells 10–11 empty); gridlines cropped out | Scaled & foot-aligned to 256×256 |
| **Dialogue Portraits** | `Gemini_Generated_Image_ac6884f0847ae6b6.png` | Batch 01 | 3 expressions (surprised, determined, worried) + front bust for neutral | Solid paper BG removed cleanly |

## 2. The Keeper (Elderly Guide NPC — Chapter 2 & Chapter 4 Memory)

| Role / State | Source File | Batch | Extraction / Layout | Notes |
|---|---|---|---|---|
| **Standing / Cane Idle & Poses** | `Gemini_Generated_Image_a5b321f624a8b047.png` | Batch 01 | Bottom-row 4 action poses (leaning on cane, holding key, pointing, reading letter) + front/3-4 standing turnaround | Paper BG (`#E2DFD8`) flood-filled to transparent; no dedicated multi-frame walk sheet was supplied, so Keeper uses subtle breathing/pose switches (leaning on cane -> holding key / pointing during dialogue) — documented honestly |
| **Dialogue Portraits (6 expressions)** | `Gemini_Generated_Image_a5b321f624a8b047.png` | Batch 01 | Top-right 3×2 grid: neutral, sorrowful, concerned, warm smile, shocked, stern | Extracted into individual transparent portraits |
| **Chapter 4 Memory Vision** | `Gemini_Generated_Image_e046a4e82491c9a1.png` | Batch 01 | Key story illustration of Keeper hologram at gear winch | Used in Ch.4 memory cutscene |

## 3. Memory Moth (Magical Companion — Chapters 1–4)

| Role / State | Source File | Batch | Extraction / Layout | Notes |
|---|---|---|---|---|
| **Hover / Wing-Flap** | `Gemini_Generated_Image_539b76e77feb664c.png` | Batch 02 | 4×2 grid, 8 frames | Front-facing gentle hover & wing-flap |
| **Side Flight / Dash / Perch** | `Gemini_Generated_Image_db37877014699ad3.png` | Batch 02 | Bottom-row poses (hover-turn, glide, dash, rock perch, magic swirl) | Paper BG removed cleanly |
| **Expression Portraits (4)** | `Gemini_Generated_Image_db37877014699ad3.png` | Batch 02 | Top-right 2×2 busts (curious, happy, startled, glowing) | Paper BG removed cleanly |

## 4. Drowned Echo (Supernatural Presence — Chapters 3–4)

| Role / State | Source File | Batch | Extraction / Layout | Notes |
|---|---|---|---|---|
| **Float / Drift** | `Gemini_Generated_Image_36a41d3ef31e64e7.png` | Batch 02 | 4×2 grid, 8 frames | Eerie drifting animation; watermark cropped |
| **Stalk / Reach / Recoil / Dissipate** | `Gemini_Generated_Image_bef09088e9e911f2.png` | Batch 02 | Bottom row: stalk(4), reach(5), lantern-recoil(6), dissipate into mist(7) | Used for environmental tension & lantern-repel/memory-pacification puzzle |
| **Concept Rejection Note** | `Gemini_Generated_Image_73812ef5af820124.png` | Batch 01 | Contains an older bearded hooded traveler concept | Marked reference-only; NOT used as protagonist |

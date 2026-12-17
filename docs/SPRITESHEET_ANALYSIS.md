# Spritesheet & Grid Validation Analysis — *The Beacon Remembers*

All animation sheets were pixel-scanned for alpha bounding boxes before slicing.

## Batch 02 Character Animation Sheets (2720×1530 RGBA)

| Sheet | Grid | Cell Size | Active Frames | Measured Content Height | Issues Found | Normalization Strategy |
|---|---|---|---|---|---|---|
| `95931f67a44c3053.png` (Apprentice Idle) | 4×2 | 680×765 | 8 | ~673–675 px (`botGap=24`) | None; clean alignment | Normalize to 256×256 per frame, bottom-center aligned |
| `76a25583a87c5eec.png` (Apprentice Walk) | 4×2 | 680×765 | 8 | ~647–661 px (`botGap=42–48`) | None; clean alignment | Normalize to 256×256 per frame, bottom-center aligned |
| `0d37bf6333265c56.png` (Apprentice Run) | 4×2 | 680×765 | 8 | ~623–635 px (`botGap=42–60`) | None; clean alignment | Normalize to 256×256 per frame, bottom-center aligned |
| `7178b0be88a327b0.png` (Apprentice Jump/Fall/Land) | 4×3 | 680×510 | 12 | ~339–457 px (`botGap=25–101`) | **Scale mismatch**: ~0.64× smaller than Idle/Walk/Run | Scale up by 1.56× relative to Idle height & foot-align in 256×256 |
| `be21dd3d99d5accb.png` (Apprentice Actions) | 4×2 | 680×765 | 8 | ~481–679 px (`botGap=32–44`) | Discrete poses (reach, rune-touch, pull, push, recoil, brace, kneel, stand) | Normalize to 256×256 per frame, bottom-center aligned |
| `beea5bd7e994ff6e.png` (Apprentice Lantern) | 4×3 | 680×510 | 10 (r2c2, r2c3 empty) | ~480 px inside grid box | **Dark 1–2px gridlines** separating every cell; 2 trailing empty cells | Inset-crop 8px from each cell edge to strip gridlines, scale & foot-align 10 frames into 256×256×10 |
| `539b76e77feb664c.png` (Memory Moth Fly) | 4×2 | 680×765 | 8 | ~497–587 px | Soft outer wing glow | Normalize to 192×192×8 centered |
| `36a41d3ef31e64e7.png` (Drowned Echo Float) | 4×2 | 680×765 | 8 | ~607–711 px | Tiny watermark star at (2718,1525) in cell r1c3 | Clear bottom-right 48×48 corner watermark; normalize to 256×256×8 |
| `bef09088e9e911f2.png` (Drowned Echo Actions) | 4×2 | 680×765 | 8 | ~571–699 px | Tiny watermark star bottom-right; r1c3 mist nears edge | Clear corner watermark; normalize to 256×256×8 |

## Batch 04 VFX & Object Sheets
- `2c8cac8428e10a45.png` (Gear Dissolve): 4×2, 8 frames, 680×765 -> 256×256×8.
- `bc0ff7719f341313.png` (Gear Reconstruct): 2336×1752, 4×3, 12 frames, 584×584 -> 256×256×12.
- `cd0a5daeca460b6b.png` (Beacon Flare): 4×2, 8 frames, 680×765 (clear corner watermark) -> 256×256×8.
- `f56abff5359d0a9e.png` (Memory Scan Ring): 4×2, 8 frames, 680×765 -> 256×256×8.
- `426adfa75d520b7a.png` (Batch 05 Icons): 2496×1664, 6×4, 416×416 per cell (clear tiny corner watermark in cell r3c5).

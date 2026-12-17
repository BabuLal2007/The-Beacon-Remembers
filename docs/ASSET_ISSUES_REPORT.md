# Asset Issues Report — *The Beacon Remembers*

1. **No Supplied Audio or Font Files**:
   - The workspace contains 75 PNG image files across `Batch 01`–`Batch 05` and **0 audio files** (`.mp3`, `.ogg`, `.wav`) and **0 custom font files**.
   - **Resolution**: Implement a rich procedural Web Audio API atmospheric synthesizer & SFX engine (ocean waves, wind, footsteps, lantern hum, memory chimes, Drowned Echo resonance, chapter ambient progressions) with zero external audio asset breakage, plus Google Fonts / serif fallback (`Cinzel` / `Cormorant Garamond` / `Georgia`) and complete recording-ready Voice-Over scripts (`src/data/voiceScripts.js` & `docs/AUDIO_IMPLEMENTATION_REPORT.md`).
2. **Gridlines Baked Into `beea5bd7e994ff6e.png` (Lantern Raise Sheet)**:
   - Thin dark lines run along the 4×3 cell boundaries, and cells (2,2) and (2,3) are empty.
   - **Resolution**: Non-destructive extractor crops 8px inside each cell boundary and outputs only the 10 valid frames.
3. **Scale Difference in `7178b0be88a327b0.png` (Apprentice Jump Sheet)**:
   - Jump frames occupy a 4×3 grid (510px tall cells) vs 4×2 (765px tall cells) in Idle/Walk/Run, making the character ~36% smaller if sliced naively.
   - **Resolution**: Non-destructive normalizer scales Jump frames uniformly to match Apprentice's standing height and aligns all frames to a consistent bottom-center foot pivot.
4. **Corner Watermark Marks**:
   - Most opaque illustrations and several transparent sheets (`36a41d3ef31e64e7.png`, `bef09088e9e911f2.png`, `cd0a5daeca460b6b.png`, `426adfa75d520b7a.png`) have a small four-point star mark in the extreme bottom-right corner.
   - **Resolution**: Stripped/masked automatically during non-destructive extraction into `public/assets/`.
5. **Solid Off-White Paper Backgrounds on Reference/Portrait Sheets**:
   - `a5b321f624a8b047.png` (Keeper), `ac6884f0847ae6b6.png` (Apprentice portraits), and `db37877014699ad3.png` (Moth portraits) have opaque paper backgrounds.
   - **Resolution**: Edge flood-fill transparency + feathering extracts clean transparent portraits and Keeper NPC poses.
6. **Keeper NPC Walk Animation Limitation**:
   - No multi-frame walk spritesheet was supplied for The Keeper (only turnaround/action poses in `a5b321f624a8b047.png`).
   - **Resolution**: Keeper is implemented as a stationary/gesture-animated NPC (switching cleanly between cane-leaning idle, key-holding, pointing, and reading poses with subtle breathing tween) and never uses fake/unrelated frames.
7. **Opaque Full-Scene Environment Illustrations**:
   - Most Batch 03 interiors/exteriors (e.g., Village Square, Cottage, Study, Lens Room) are single-layer 1920×1080 illustrations rather than tilemaps.
   - **Resolution**: Built dedicated invisible collision floors, walkable ramps/stairs, platform colliders, interactive hotspots, and foreground prop/lighting overlays tuned directly to each illustration's visible floor and geometry.
8. **Superseded Concept Art & Mockup Images**:
   - `73812ef5af820124.png` shows an older hooded bearded protagonist concept; Batch 05 mockups (`2869b5889001a993.png`, `44cd3c07e2698bf7.png`, etc.) have baked-in placeholder text. Kept as documentation/design reference only.

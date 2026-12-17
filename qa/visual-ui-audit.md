# Visual / UI Audit — The Beacon Remembers

**Scope:** code-only audit of `index.html`, `src/styles/main.css`, `src/ui/**`, `src/scenes/**`, `src/systems/{CinematicSystem,TransitionManager,DialogueSystem,PuzzleSystem}.js`, and `src/levels/**`. No artwork was visually inspected; findings come from DOM/CSS structure, Phaser display/depth values, breakpoints, and measurable layout arithmetic.

## Current architecture

- `index.html:14-18` defines three layers: `#game-container` (Phaser canvas), `#ui-overlay` (DOM UI, `z-index:20`, pointer-events off except controls), and `#transition-curtain` (`z-index:60`).
- Phaser is `1280x720`, `Scale.FIT`, centered (`src/main.js:13-22`; `src/config/gameConfig.js:1-3`). Canvas is constrained by `src/styles/main.css:45-57`; DOM overlay uses viewport `dvh` (`src/styles/main.css:36-43,59-65`).
- Most presentation is asset-driven: `ASSETS` loads spritesheets/images (`src/config/assetsManifest.js:5-171`; `src/scenes/PreloaderScene.js:48-64`). Scenes select textures by key: menu background `ch4_exterior_full`/`cin_opening` (`src/scenes/MainMenuScene.js:16-19`), chapter thumbnails (`src/config/chaptersConfig.js:1-42`; `src/scenes/ChapterSelectScene.js:42-60`), ending `cin_ending` (`src/scenes/EndingScene.js:12-23`), parallax layers (`src/levels/LevelBuilder.js:78-102`).
- DOM components share `.beacon-panel`, `.beacon-title`, `.beacon-btn` (`src/styles/main.css:89-145`). HUD is created once per gameplay scene (`src/ui/HUD.js:15-90`); dialogue, cinematics, inventory, settings, credits, puzzle and pause/chapter/ending cards are appended as later siblings to `#ui-overlay`, so sibling paint order generally places them above the HUD/menu.
- World depth order: parallax 1-4, props 10-13, interactables 18, waypoint badges 25, Keeper 26-27, Echo 27-28, player glow/player 29-30, moth 41-42, lantern VFX 44/46, weather 45, foreground 50 (`src/levels/LevelBuilder.js:79-102,135-147,196-232`; `src/systems/InteractionSystem.js:28-49`; `src/entities/Player.js:22-43`; `src/entities/MemoryMoth.js:6-11`; `src/entities/DrownedEcho.js:16-23`; `src/systems/LanternSystem.js:44-68`).

## Findings, ranked by impact

### P1 — High: likely visible / blocking

1. **Touch controls collide with the bottom HUD.** `src/ui/HUD.js:52-69` places Lantern/Journal buttons at the lower-left and the area tag at lower-right; `src/ui/HUD.js:86` appends `MobileControls` afterward. `.mobile-controls` is full-inset with `align-items:flex-end` and 18px bottom padding (`.touch-btn` 56-68px) at `src/styles/main.css:458-490`; `.hud-bottom` sits at the same bottom edge (`src/styles/main.css:251-256,182-190`). At a 390px-wide viewport, HUD padding is 10px and the left HUD buttons occupy roughly `x=10..112, y=h-56..h-10`; the left touch cluster occupies roughly `x=18..142, y=h-74..h-18`: a real overlap. Because touch controls are later siblings, taps may hit movement instead of Lantern/Journal.
   **Fix:** when `MobileControls.shouldShow()` is true, add a class to `.hud-root` and reserve a bottom safe zone (e.g. `padding-bottom: 92px` for `.hud-bottom`) or move the HUD action bar/area tag above the clusters. Do not change button handlers, only layout.

2. **Safe-area padding is declared but ineffective for full-inset children.** `#ui-overlay` sets `padding: env(safe-area-inset-*)` at `src/styles/main.css:59-65`, but every major child is absolutely positioned with `inset:0`: `.menu-screen` (`147-150`), `.hud-root` (`182-190`), `.dialogue-backdrop` (`316-325`), `.modal-backdrop` (`391-401`), `.mobile-controls` (`459-467`), `.cinematic-overlay` (`506-516`). Absolute insets resolve against the overlay's padding box, so the notch/home-indicator padding does not inset these layers.
   **Fix:** keep `#ui-overlay` padding at 0 and apply `inset: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)` to those layers, or insert a single positioned wrapper with those insets. Leave `#transition-curtain` full-bleed.

3. **Parallax/foreground layers can leave uncovered screen edges.** `LevelBuilder` sets each layer to configured display width and `scrollFactor` (`src/levels/LevelBuilder.js:79-101`). For camera scroll range `0..(worldWidth-1280)=0..640`, a layer of display width `W` and scroll factor `s` covers the 1280px viewport only if `W - 640*s >= 1280`. Configured sky layers are `W=1280,s=0.1` → right edge `1216` (64px gap) in `src/levels/Chapter1Shore.js:9-14`, `src/levels/Chapter3Passage.js:119-124`, `src/levels/Chapter4Beacon.js:9-14`. Foregrounds are `W=1920,s=1.12` → right edge `1203.2` (~77px gap) in `src/levels/Chapter1Shore.js:15`, `src/levels/Chapter3Passage.js:125`, `src/levels/Chapter4Beacon.js:15`. This is arithmetic from config, not image inspection.
   **Fix:** size layers to `1280 + 640*s` minimum (sky ≥1344, ch1 far ≥1446, ch1 sea ≥1568, foreground ≥2000) or tile/repeat them; preserve scroll factors and depth order.

4. **Short-landscape main menu can clip its own navigation.** `.menu-screen` is column flex with `space-between` and `overflow` not set (`src/styles/main.css:147-155`); logo `max-height:26vh` (`157-162`), nav has 5 buttons with 11px vertical padding + 10px gaps + 18px panel padding (`106-122,164-170`), footer 12px (`172-179`). At `844x390`, approximate minimum stack is nav ~265-300 + logo ~101 + footer ~14 + padding ~32 = ~412-447px > 390px; `#game-shell` clips overflow (`36-43`). Chapter-select and Continue add a sixth button (`src/scenes/MainMenuScene.js:49-55`).
   **Fix:** add a `@media (max-height:520px)` block: reduce logo to ~16vh, button padding to ~7px 14px, nav gap to 6px, allow `.menu-screen { overflow-y:auto }` or switch to a two-column arrangement. Keep all actions reachable.

5. **Pause → Settings → Escape resumes gameplay but leaves Settings visible.** `PauseScene` installs an unconditional Escape/P handler (`src/scenes/PauseScene.js:19-24`); Settings is opened by hiding the pause modal (`60-65`), but `SettingsModal` has only a Close click handler (`src/ui/SettingsModal.js:98-105`). Pressing Escape in Settings calls `resumeGame()` (`src/scenes/PauseScene.js:81-86`), which stops PauseScene and unblocks input, while the Settings backdrop remains appended above gameplay.
   **Fix:** give `SettingsModal` its own Escape handler that calls `close()` and `stopPropagation`, and have `PauseScene.resumeGame()` close any open settings modal before stopping. Preserve pause/resume semantics.

6. **Loading screen is authored in fixed Phaser pixels, not responsive units.** `src/scenes/PreloaderScene.js:10-37` uses title 40px, subtitle 22px, percent 14px, bar 460px inside a 1280x720 canvas; `Scale.FIT` (`src/main.js:19-22`) scales the whole canvas down. At `390x844`, scale ≈0.305: title ≈12px, subtitle ≈6.7px, percent ≈4.3px, bar ≈140px. There is no DXOM loading layer or media query.
   **Fix:** render loading UI as DOM in `#ui-overlay` using `clamp()` and percentage widths, driven by the existing `load.on('progress')`; or compute source font/bar sizes from `this.scale.displayScale`. Keep `loaderror` visible.

7. **Asset failures are silent.** `PreloaderScene` only `console.warn`s failures (`src/scenes/PreloaderScene.js:44-46`) and still starts MainMenu (`61-70`). Only the menu background has a fallback (`src/scenes/MainMenuScene.js:17-18`); ChapterSelect (`src/scenes/ChapterSelectScene.js:16`), Ending (`src/scenes/EndingScene.js:14`) and LevelBuilder (`src/levels/LevelBuilder.js:81-101`) use keys unconditionally. DOM `<img>` paths in HUD/mobile/dialogue/cinematics bypass the manifest (`src/ui/HUD.js:24,42,55,59`; `src/ui/MobileControls.js:32-38`; `src/systems/DialogueSystem.js:55-73`; `src/systems/CinematicSystem.js:32`).
   **Fix:** show a visible retry/error panel on `loaderror`, guard unguarded texture keys with a neutral generated texture, and centralize DOM UI asset URLs so a renamed asset fails in one place.

### P2 — Medium: noticeable polish / usability risk

8. **Cinematic overlay can exceed short landscape height.** `.cinematic-overlay` centers a flex column with `padding:20px` (`src/styles/main.css:506-516`); image `max-height:58vh` (`518-525`), caption `clamp(18px,2.2vw,24px)` plus 16px margin (`527-535`), buttons plus 18px margin (`src/systems/CinematicSystem.js:31-38`). At 844x390, image ≈226px + caption ~52-104 + buttons ~44 + margins/padding ~72 = 394-446px > 390px; shell clips it. No `overflow-y:auto`.
   **Fix:** use `max-height:min(58vh, calc(100dvh - 230px))`, cap caption `max-height` with overflow, and allow overlay scrolling on short viewports.

9. **Dialogue box has no height cap.** `.dialogue-box` is bottom-aligned with width `min(920px,96vw)` and no `max-height` (`src/styles/main.css:315-333`); `.dialogue-text` has `min-height:2.6em` but no max (`367-373`); choices wrap (`375-380`). At <=720px it becomes a tall column (`537-552`). Long lines can grow upward over the HUD/top of a short landscape viewport. There is also no visible focus state for advancing (`src/systems/DialogueSystem.js:42-51,129-133`).
   **Fix:** set `.dialogue-box { max-height: calc(100dvh - 48px); overflow-y:auto }`, keep the bottom gradient, shrink/shift portrait on `max-height` breakpoints, and add a clear "E/Enter/Space/Tap" affordance.

10. **Touch prompt copy still says `[E]`.** `HUD.setPrompt()` always renders `` `[E] ${label}` `` (`src/ui/HUD.js:103-111`), even when `MobileControls` is shown (`src/ui/MobileControls.js:13-24`) and the prompt pill itself is tappable (`src/ui/HUD.js:81-84`).
    **Fix:** branch on `this.mobileControls?.shouldShow()` / `(pointer:coarse)` and show `Tap: ${label}` or an icon; keep `[E]` on desktop.

11. **Jump can stick if a tap ends outside its button.** Hold buttons listen to `pointerup/pointercancel/pointerleave` (`src/ui/MobileControls.js:43-59`), but tap buttons only to `pointerup/pointercancel` (`61-76`). Add `pointerleave`, `lostpointercapture`, and `setPointerCapture` for symmetry; window blur already clears all (`9,78`).

12. **Chapter transitions rely on a small toast for chapter identity.** `advanceToChapter()` fades out/in 420ms, loads the area, then calls `hud.showToast(...)` (`src/scenes/GameplayScene.js:337-348`); `TransitionManager` is a plain black curtain (`src/systems/TransitionManager.js:6-26`; `src/styles/main.css:74-87`). No large chapter title card exists.
    **Fix:** add a short DOM title card above the canvas but below the curtain during the fade, then hand off to the existing toast. Do not alter `completeChapter`/`loadArea` timing.

13. **Locked chapter cards are double-dimmed.** `.chapter-card` gets inline `opacity:0.6` when locked (`src/scenes/ChapterSelectScene.js:43-58`); disabled `.beacon-btn` adds `opacity:0.42` (`src/styles/main.css:135-139`), so the label is effectively ~0.25 opacity. Locked text and badge are hard to read.
    **Fix:** remove card-level opacity; dim only the thumbnail (`filter:grayscale() brightness(.7)`) and keep badge/button text at full contrast.

14. **Ending uses a dialogue backdrop but a modal card.** `src/scenes/EndingScene.js:27-49` applies `.dialogue-backdrop`, which is bottom-aligned with a bottom-only gradient (`src/styles/main.css:315-325`), to a `.modal-card`. This is intentional-looking but inconsistent with centered modals and can place the ending card low on tall screens.
    **Fix:** use `.modal-backdrop` for ending (or add an `.ending-backdrop` variant with centered placement and full vignette); preserve the memory count and buttons.

15. **HUD refresh writes DOM every frame.** `src/scenes/GameplayScene.js:394` calls `hud.refresh()` each update; `src/ui/HUD.js:118-148` writes ~7 text/styles and calls `MobileControls.refreshVisibility()`, which re-evaluates `matchMedia` every time (`src/ui/MobileControls.js:13-18,83-87`).
    **Fix:** cache elements and last values, call `refreshVisibility()` only when the setting/capability changes. Keep gameplay updates unchanged.

16. **Dialogue speed is exposed; subtitles/visual effects are not.** `SettingsModal` exposes `textSpeed` and `mobileControls` (`src/ui/SettingsModal.js:34-49`) and `screenShake` (`50-53`), but `gameConfig.DEFAULT_SETTINGS` also defines `subtitles` and `visualEffects` (`src/config/gameConfig.js:18-29`) with no UI or consumers. `screenShake` has no runtime consumer anywhere in `src/**` (only config + checkbox). The checkbox is misleading.
    **Fix:** either wire `screenShake` into camera shake calls and add reduced-effects/subtitle controls, or remove the inert checkbox. Do not change puzzle timing.

### P3 — Low: consistency / accessibility

17. **Small UI text and uppercase display face at tiny sizes.** Examples: `.hud-icon-key` 9px (`src/styles/main.css:291-296`), `.hud-objective-label` 11px (`236-241`), `.dialogue-next-hint` 12px (`382-387`), `.menu-footer` 12px (`172-179`), `.portrait-warning` 11px (`554-566`), inventory item titles 11px (`src/ui/InventoryModal.js:46-50`), chapter subtitle 11px (`src/scenes/ChapterSelectScene.js:49-51`), puzzle slots 12px (`src/systems/PuzzleSystem.js:34-39`). These use `Cinzel`/`Cormorant` at small sizes; tabular/key labels would read better in `--font-ui`.
    **Fix:** raise hard minimums to 12px for keys/labels and use `var(--font-ui)` for `[E]`, `ESC`, counts and slot numbers.

18. **Fonts are remote and canvas text is not redrawn after they load.** `index.html:8-10` loads Cinzel/Cormorant with `display=swap`; no `document.fonts.ready` gate exists. `PreloaderScene` draws canvas text once with those families (`src/scenes/PreloaderScene.js:14-25`); Phaser text does not automatically re-measure when a webfont arrives. Offline/fallback metrics also change button wrapping.
    **Fix:** await `document.fonts.ready` before creating preloader canvas text, or self-host fonts / register them through Phaser's font loader, and redraw on `loadingfont` completion.

19. **Focus outline removed.** `.beacon-btn:focus-visible` sets `outline:none` and relies only on color/glow/transform (`src/styles/main.css:124-133`). Modals set `role="dialog"` but not `aria-modal="true"` and do not trap focus/restore it (`src/ui/SettingsModal.js:14`, `src/ui/InventoryModal.js:31`, `src/scenes/PauseScene.js:38`, `src/scenes/ChapterSelectScene.js:34`, `src/systems/PuzzleSystem.js:27`).
    **Fix:** restore a visible `outline:2px solid var(--cyan-memory)` and add focus trap/restore plus `aria-modal`; this does not affect mouse/touch layout.

20. **Infinite and large-area animations have no reduced-motion path.** `.hud-prompt-pill` pulses forever (`src/styles/main.css:298-313`), buttons translate on hover (`124-133`), menu/ending backgrounds tween 3%/4% (`src/scenes/MainMenuScene.js:20-29`, `src/scenes/EndingScene.js:15-23`), weather particles tween continuously (`src/levels/LevelBuilder.js:196-232`), dialogue typewriter is 9-34ms/char (`src/systems/DialogueSystem.js:89-91,135-148`). No `prefers-reduced-motion` handling exists in CSS or JS.
    **Fix:** add `@media (prefers-reduced-motion:reduce)` to disable CSS animation/transform; check `matchMedia` to skip ambient tweens/weather, and show dialogue lines instantly while preserving `textSpeed` for players who want it.

21. **Foreground depth may hide interaction feedback.** Foreground is depth 50 (`src/levels/LevelBuilder.js:96-101`) while badges are 25 (`src/systems/InteractionSystem.js:47-50`), the player is 30 (`src/entities/Player.js:25`), and lantern VFX are 44/46 (`src/systems/LanternSystem.js:44-68`). Any opaque foreground pixels over interactable coordinates can cover the sprite/marker/flare; exact overlap cannot be confirmed without viewing art.
    **Fix:** audit coordinates in `Chapter1Shore.js:15,20-64`, `Chapter3Passage.js:125,132-185`, `Chapter4Beacon.js:15,20-45`; either lower foreground below interactables or raise markers/VFX to 47-49 while keeping foreground above the player for depth.

22. **`setDisplaySize(w,720)` may stretch non-16:9 art.** It is used for parallax/background/foreground (`src/levels/LevelBuilder.js:81-101`), menu (`src/scenes/MainMenuScene.js:18`), chapter backdrop (`src/scenes/ChapterSelectScene.js:16`) and ending (`src/scenes/EndingScene.js:14`). If any source is not 16:9, the image is distorted. This is a risk, not a visual claim.
    **Fix:** verify source aspect ratios via metadata; use a cover/contain helper or author all full-screen layers at 16:9.

23. **Inventory opens without pausing the scene.** `InventoryModal.open()` blocks input (`src/ui/InventoryModal.js:11`) but no scene pause occurs; `GameplayScene.update()` still updates echoes/player/VFX while input is blocked (`src/scenes/GameplayScene.js:357-392`). The blurred card can sit over moving danger.
    **Fix:** pause the gameplay scene while the satchel is open and resume on close, mirroring `PauseScene` but without audio pause, or explicitly document that time continues.

## QA checklist (DOM / console / browser evaluate)

Use a real browser at `390x844`, `844x390`, `1280x720`, and a notched/device-emulation viewport. `window.__BEACON_GAME__`, `__BEACON_STATE__`, `__BEACON_INPUT__` are exposed at `src/main.js:43-48`.

| # | Check | Evaluate / expected |
|---|---|---|
| 1 | Layer order | `['ui-overlay','transition-curtain'].map(id=>({id,z:getComputedStyle(document.getElementById(id)).zIndex}))` → `20`, `60`; canvas has no higher z-index. |
| 2 | Safe area | Compare `document.getElementById('ui-overlay').getBoundingClientRect()` with `.menu-screen`/`.hud-root` rects on a notched viewport; child rect should inset by `env(safe-area-inset-*)`. Currently expected to match full overlay. |
| 3 | Canvas fit | `document.querySelector('#game-container canvas').getBoundingClientRect()` and `__BEACON_GAME__.scale.displaySize`; aspect should stay `1280/720`, centered. |
| 4 | Loading legibility | Throttle network; inspect Preloader text `style.fontSize` and `displayScale`; effective px = source px × scale should be ≥12px in both landscape/portrait. Currently fails at 390px width. |
| 5 | Asset errors | Console should have no `[Preloader] Missing or failed asset`; check `Object.keys(__BEACON_GAME__.texture.getTextureKeys())` against `ASSETS.images` keys. |
| 6 | Font readiness | `document.fonts.check('16px Cinzel')` and `document.fonts.check('16px "Cormorant Garamond"')` before Preloader text is drawn; verify no fallback remeasure. |
| 7 | Main menu short landscape | `document.querySelector('.menu-screen').scrollHeight <= innerHeight`; every `[data-action]` button rect must be inside viewport. |
| 8 | HUD/touch overlap | With `mobileControls:'always'` and gameplay active, compute rect intersection of `.hud-actions-bar` and `.touch-cluster`, and of `[data-role=area-tag]` with right cluster; expected intersection area `0`. |
| 9 | Prompt copy | `document.querySelector('[data-role=prompt]').textContent` on coarse pointer should not contain `[E]` if fix is applied. |
| 10 | Touch release | Hold Left, slide pointer off button, release; `__BEACON_INPUT__.virtual.left` / pressed class must clear. Same for jump. |
| 11 | Dialogue bounds | Start a long dialogue; `.dialogue-box` rect inside viewport and `scrollHeight <= clientHeight + 1`; choices remain clickable. |
| 12 | Dialogue speed | Set `textSpeed` to `fast`, start dialogue; typewriter interval should be ~9ms/char (`src/systems/DialogueSystem.js:90-91`). |
| 13 | Pause→Settings Escape | Open Pause → Settings → dispatch `KeyboardEvent('keydown',{code:'Escape'})`. Expect Settings removed and Gameplay still paused until Resume. Current bug: Settings remains, Gameplay resumes. |
| 14 | Modal input | For each `.modal-backdrop`, `getComputedStyle(el).pointerEvents === 'auto'`, dialog has `aria-modal=true`, Tab cycles inside, focus restored on close. |
| 15 | Chapter select | At 320px/844px, `.chapter-grid` scrolls without horizontal overflow; locked card text computed opacity is not compounded with disabled button opacity. |
| 16 | Cinematic bounds | Trigger opening cinematic at 844x390; `.cinematic-overlay.scrollHeight <= clientHeight` or overlay is scrollable; Continue/Skip rects visible. |
| 17 | Transition coverage | During `TransitionManager.fadeOut`, `#transition-curtain` rect covers viewport and computed opacity approaches 1; no DOM UI appears above it. |
| 18 | Chapter transition | Cross a chapter exit; verify new area loads only while curtain is opaque and chapter title is presented at readable size after fade-in. |
| 19 | Parallax coverage | In gameplay, for each `levelBuilder.spawnedNodes` layer with `scrollFactorX !== 1`, evaluate `__BEACON_GAME__.scene.getScene('GameplayScene').cameras.main.scrollX = 640`; require `displayWidth - 640*scrollFactorX >= 1280` for sky/far/sea and foreground. |
| 20 | Depth stack | List `levelBuilder.spawnedNodes`, player, moth, weather by `depth`; confirm parallax 1-4, actors 26-30, VFX 44-46, foreground 50. Confirm interactable markers are not behind foreground where they overlap. |
| 21 | Modal/HUD stacking | Open inventory/dialogue/cinematic; the newest `.modal-backdrop`/`.dialogue-backdrop`/`.cinematic-overlay` rect must receive `document.elementFromPoint(center)` and not the HUD button. |
| 22 | Reduced motion | Emulate `prefers-reduced-motion: reduce`; computed animation-name on `.hud-prompt-pill` should be `none`; background tweens should not run. |
| 23 | Screen-shake setting | Toggle Screen Shake off; verify a consumer exists and no `camera.shake` occurs. Current code has no consumer. |
| 24 | Per-frame DOM writes | Profile `hud.refresh`; after fix, unchanged state should cause no text/style mutations and `matchMedia` should not be called each frame. |

**Not verified by this audit:** actual artwork appearance, image aspect ratios, alpha/transparency of foreground overlays, subjective color harmony, and real-device touch behavior. Items marked as risks should be confirmed with the checklist before source changes.

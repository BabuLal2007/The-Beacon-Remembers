# Audio Audit — The Beacon Remembers (Phaser 3 + Vite)

Read-only audit. No source, asset, doc, test or `package.json` file was modified. Line numbers refer
to the working tree as inspected on 2026-12-16.

**Two statements required by the audio directive, stated first:**

1. **No human listening was performed.** No cue in this build has been heard by a person in the
   running game. Everything below describing sound is a description of code paths and synthesis
   parameters, not a claim about how it sounds. No loudness/true-peak measurement, master-bus tap,
   A/B render or speech-recognition check was run.
2. **No external audio assets were supplied.** There are no music, SFX, ambience or voice recordings
   in the workspace. `SOURCE_ASSETS/` and `public/assets/` contain 245 PNG files and **zero** audio
   files (`.mp3/.ogg/.wav/.m4a/.flac/.aac/.opus`); `dist/` also contains zero audio files.
   `docs/ASSET_ISSUES_REPORT.md:4-5` records "0 audio files" and the decision to implement a
   procedural Web Audio engine; `src/data/voiceScripts.js:1-6` says no voice recordings were supplied.
   `docs/AUDIO_IMPLEMENTATION_REPORT.md` is referenced at `docs/ASSET_ISSUES_REPORT.md:5` but does
   not exist in `docs/`.

## 1. Current architecture

**Verdict: procedural Web Audio only — nothing is file-backed.** One lazily created `AudioContext`
owns four parallel gain buses (`music`, `ambient`, `sfx`, `dialogue`) into a `masterGain` into
`ctx.destination` (`src/systems/AudioManager.js:23-47`, `:29-39`). There is no Phaser sound manager
use, no `this.sound.*`, no `new Audio()`, no `<audio>` element, no audio in `src/config/assetsManifest.js`,
and `PreloaderScene.preload()` loads only spritesheets and images (`src/scenes/PreloaderScene.js:48-59`).
`audioManager` is a module singleton (`src/systems/AudioManager.js:249`) imported by 14 files.

| Path | Implementation | Code |
| --- | --- | --- |
| BGM / chapter theme | 4 s brown-ish noise buffer + lowpass + LFO, plus a sine/triangle pad note every 3600 ms; scale keyed by chapter 0–4 | `AudioManager.js:81-166`, scales `:130-136`, timer `:165` |
| Ambience | Same chain as BGM: one noise source, one filter, one LFO; `baseFreq` and LFO rate/amount switch on chapter id | `AudioManager.js:88-127` (freq `:107`, LFO `:113-114`) |
| SFX | `playTone()` creates an oscillator + gain per cue, routes to `sfxGain` | `AudioManager.js:168-186`, cues `:188-241` |
| Voice | **No recordings and no playback.** `VOICE_SCRIPTS` is data only (`src/data/voiceScripts.js:7-41`), imported only by `tests/gameSystems.test.js:13` | `voiceScripts.js:1-6` |
| Dialogue | Speaker-pitched sine "blip" every 4th typed character, on the `dialogue` bus | `AudioManager.js:243-246`; `DialogueSystem.js:135-148` (blip `:141`) |
| UI | One shared `playUiClick()` (540→660 Hz, 70 ms) used by every menu, modal, dialogue advance, cinematic button and pause action | `AudioManager.js:201-203`; `MainMenuScene.js:66-96`, `SettingsModal.js:90,99`, `DialogueSystem.js:117,173`, `CinematicSystem.js:40,46,54`, `PauseScene.js:53,61,69,82`, `ChapterSelectScene.js:66,73`, `InventoryModal.js:69,78,88`, `CreditsModal.js:27`, `GameplayScene.js:180,186,220,327` |

Positive findings worth keeping: all four buses and the master exist; `applySettings()` uses
`setTargetAtTime` (no zipper clicks); `playTone()` schedules on `ctx.currentTime` with a 15 ms
attack; `stopAllLoops()` clears the pad interval and detaches tracked nodes
(`AudioManager.js:65-79`); chapter changes restart the bed (`GameplayScene.js:42,344`,
`EndingScene.js:25`); pause/menus call `setPaused`/`stopAllLoops` (`PauseScene.js:15,70,97`,
`EndingScene.js:53`).

## 2. Five volume controls, persistence, autoplay unlock

- Defaults: `masterVolume 0.85`, `musicVolume 0.72`, `ambientVolume 0.75`, `sfxVolume 0.85`,
  `dialogueVolume 0.85` (`src/config/gameConfig.js:18-23`; also `subtitles`, `textSpeed`,
  `screenShake`, `visualEffects`, `mobileControls` at `:24-28`).
- UI: five `input[type=range]` sliders at `src/ui/SettingsModal.js:22-26`; each `input` event calls
  `gameState.updateSettings()` then `audioManager.applySettings()` (`:69-75`).
- Application: `AudioManager.applySettings()` (`AudioManager.js:49-58`) multiplies each slider by a
  hard-coded trim: master ×1.0, music ×0.35, ambient ×0.28, sfx ×0.5,
  dialogue ×0.35 (with `?? 0.85` fallback). `setPaused(true)` multiplies **master only** by 0.25
  (`:52,60-63`) — it is a duck, not a mute, and existing pad notes keep ringing.
- Persistence: `GameStateManager.updateSettings()` (`GameStateManager.js:171-175`) →
  `SaveManager.saveSettings()` writes the merged settings to `localStorage` key
  `beacon_remembers_settings_v1` (`SaveManager.js:25-34`, key at `gameConfig.js:15`); load merges
  over defaults and tolerates missing/corrupt storage (`SaveManager.js:12-23`). This is sound.
- Autoplay unlock: `ensureContext()` is called from the **first menu-button click** via
  `unlockAudio()` → `startAmbience(0)` (`MainMenuScene.js:62,64-98`), which creates the context and
  calls `resume()` (`AudioManager.js:23-47`). There is no separate "tap for sound" prompt. However
  `BootScene.create()` calls `applySettings()` before any context exists (`BootScene.js:11-14`),
  which is a no-op (`AudioManager.js:50`); audio cannot start on the loading screen; there is no
  `resume()` on touch, `visibilitychange` or interruption; no `navigator.audioSession`; no refused-
  play/suspended-context counter; and if no `AudioContext` exists the manager silently returns null
  with no player-facing notice (`:24-28`). Because `resume()` is async, the synchronous
  `playUiClick()` immediately after `unlockAudio()` (`MainMenuScene.js:65-66` and siblings) is
  dropped by the `ctx.state !== 'running'` guard at `AudioManager.js:170`.

## 3. Gaps against the audio directive, ranked by impact

P1 — Highest impact
1. **No real audio anywhere.** The directive's shipped-build, loudness-manifest, take-bag,
   voice-casting, master-chain and listen-before-ship rules all presume recorded assets. This build
   has none; every cue is one oscillator and one envelope. Required: decide whether to (a) keep a
   deliberately chiptune-like procedural identity and document that no listening/measurement has
   happened, or (b) source/licence real beds, footsteps, one-shots and VO, then add a manifest,
   per-family loudness targets and an owner listening pass. Do not label current output "finished".
   Evidence: `AudioManager.js:81-246`, asset counts above, `docs/ASSET_ISSUES_REPORT.md:4-5`.
2. **No master chain, no limiter, no duck stage.** Four gains go straight to `destination`
   (`AudioManager.js:35-39`); there is no glue compressor, limiter, soft clip, duck gain or NaN/DC
   guard. Stacking `playMemoryCapture()`/`playReconstruct()` arpeggios (`:219-229`) can add up
   unbounded. Required: insert glue → make-up → limiter → soft clip ahead of `destination`, and give
   each bus a volume gain followed by a separate duck gain so slider and duck never fight.
3. **No dialogue ducking or mixing.** `dialogueGain` is just a fifth peer (`:33,38,57`); music and
   ambience play at full level under every line, and every "voice" is a 45 ms pitched blip
   (`:243-246`). Required: add music/ambience duck gains with a short lead and slow return, route
   real VO (when supplied) to a protected voice bus, and gate blips so they cannot fire on top of
   each other. `subtitles` default (`gameConfig.js:25`) is never read — either wire a toggle or
   remove the setting.
4. **Timing is on JS timers, not the audio clock.** Pad notes use `setInterval(..., 3600)`
   (`AudioManager.js:165`); lantern/scan/memory/reconstruct sequences use `setTimeout`
   (`:208,216,221,227`). These drift, throttle in background tabs, and keep firing after a scene
   change. Required: schedule each note against `ctx.currentTime`; keep timers only as short
   look-ahead wake-ups and cancel them in `stopAllLoops()`.
5. **Cleanup is incomplete on scene transitions.** `stopAllLoops()` (`:65-79`) does not track the
   pad oscillators created in `playPadNote()` (`:145-161`), so a note can ring up to ~4.6 s after a
   transition, and it cannot cancel the `setTimeout` arpeggios. `GameplayScene.cleanup()`
   (`GameplayScene.js:399-414`) never touches audio. `EndingScene.js:57-60` goes to ChapterSelect
   without `stopAllLoops()`, and `ChapterSelectScene.js:14-20` starts no bed, so Chapter 4
   ambience persists over that screen. `startAmbience()` early-returns when the chapter id is
   unchanged (`AudioManager.js:84`), so a checkpoint restart keeps the old bed. Required: call
   `stopAllLoops()` from every scene shutdown, track every scheduled node and timer, and give
   ChapterSelect its own theme.

P2 — Meaningful identity and feel gaps
6. **Chapter music identity is only a scale change.** `scales` at `AudioManager.js:130-136` differ,
   but instrumentation, rhythm, envelope and LFO are identical for all five themes (`:101-127,140-162`).
   BGM and ambience are created by the same function and stopped together (`:81-166`, `:65-79`), so
   they cannot crossfade or be mixed independently. Required: separate `startMusic()` from
   `startAmbience()`, give each chapter a distinct motif/instrumentation and tempo, and crossfade
   on `advanceToChapter()` (`GameplayScene.js:341-345`) instead of hard-stopping.
7. **No ambience per area.** `startAmbience()` accepts only a chapter id (`AudioManager.js:81`);
   the 15 playable areas in `src/levels/Chapter{1..4}*.js` get no distinct bed. Beach, sea-vault,
   village square, keeper's study, storm terrace, cliff ruins, lighthouse stairs and lens room all
   share one chapter-long noise loop. Required: key beds by `areaDef.id`, pass `areaDef.id` from
   `GameplayScene.loadArea()` (`:103-133`), and crossfade on portal transitions (`:327`).
8. **Lantern has no sustained audio identity.** Activation is two tones and deactivation one
   (`AudioManager.js:205-212`), scan is a two-note chime (`:214-217`); while the lantern is actually
   active and draining (`LanternSystem.js:76-82`) there is no hum/resonance, and recharge
   (`:83-88`) is silent. Required: a looped, gently filtered lantern bed on its own bus, faded in
   on `isActive()`, faded out at `:78-80`, plus distinct low-charge and recharge cues.
9. **Footsteps are only partly surface-synced.** A new `GameplayScene.footstepSurfaceFor()` maps
   `shore_beach→sand`, `broken_pier`/`cottage_ext`/`keeper_study→wood`, everything else→`stone`
   (`GameplayScene.js:135-139`) and the context object is now passed correctly (`:372-376`,
   `Player.js:120-124`). But `AudioManager.playFootstep()` ignores the `run` argument
   (`Player.js:164` passes it; `AudioManager.js:188-191` declares only `surface`), and
   `playLand(surface)` ignores its argument entirely (`Player.js:128`, `AudioManager.js:197-199`).
   All 12 other areas — including `memory_chamber`, `storm_terrace`, `cliff_ruins`, `upper_stairs`,
   `lens_room`, `village_square`, `memory_courtyard` — fall back to `stone`. Each step is the same
   60 ms triangle with ±35 Hz jitter (`:189-190`): no take bag, no walk/run difference, no noise
   texture. Required: accept `run` in `playFootstep`, use `surface` in `playLand`, expand the area
   map, and add pitched/textured take bags per surface with shuffled no-repeat playback.
10. **Puzzle/UI sounds lack hierarchy and beat sync.** `playUiClick()` is reused for menu,
    inventory, dialogue advance, cinematic, portal and inspect (`AudioManager.js:201-203` plus the
    call-site list in §1); fail is one descending tone (`:231-233`) while success reuses the
    reconstruct arpeggio (`:225-229`). Sounds fire on interaction (`GameplayScene.js:227,280,341`),
    not on the animation contact beat set by `triggerInteractAnim`/`triggerLanternAnim`
    (`Player.js:106-118`). Required: distinct confirm/fail/click cues, a single ranked confirmation
    channel, and beat data exported from the animation so each cue starts on the frame of contact.
11. **Cinematic audio is absent.** `CinematicSystem.play()` only plays UI clicks on its buttons
    (`CinematicSystem.js:31-55`); the previous scene's bed keeps running and nothing ducks, stings
    or fades for the three cinematics at `GameplayScene.js:79-89,224-237,306-317`. Required: a
    cinematic music/sting path with its own fade and duck, started when the overlay opens and
    released in `finish()` (`:18-23`).
12. **No voice pool, no protection classes, no repeat control.** Every `playTone()` creates an
    unbounded oscillator (`:168-186`); repeated steps, echo pulses (`DrownedEcho.js:55,85`) and
    moth chimes (`MemoryMoth.js:27`) use one tone with small random pitch. Required: a bounded voice
    pool with quietest-voice stealing, protected UI/dialogue/music, and shuffled bags with a
    no-immediate-repeat rule.

P3 — Verification and platform coverage
13. **No measurement or listening evidence.** No master tap, no loudness manifest, no per-family
    targets, no A/B clips, no "listened-by" registry, no smoke test that calls each public audio
    method and counts started sources. `tests/gameSystems.test.js:18-27` checks only that image
    paths exist; its `VOICE_SCRIPTS` import (`:13`) checks script data, not playback. Required: add
    an offline render/master-tap QA harness and an audio smoke test, then send named clips to the
    owner before any audio claim ships.
14. **Suspended contexts are silently dropped.** `playTone()` returns when `ctx.state !== 'running'`
    (`AudioManager.js:170`) with no counter and no retry, which is the exact failure mode that made
    rain and gunfire missing in the directive's reference games. Required: count refusals, retry on
    the next gesture, resume on `visibilitychange`/touch, and show a notice if audio is impossible.

## 4. Bottom line

The audio layer is a compact, self-contained procedural synth with working settings persistence and
a first-click unlock — a reasonable stand-in for a game with no supplied audio. It is **not** a
shipped-quality mix: no human has listened, no recorded assets exist, no master processing or
ducking exists, and several directive requirements (per-area beds, surface-accurate footsteps,
dialogue/cinematic mixing, timer-free scheduling, complete scene cleanup) are only partially met or
absent. Treat items 1–5 as release blockers before any audio claim is made.

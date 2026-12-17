/**
 * Recording-ready Voice-Over Script & Direction Sheet
 * Note: No external voice recordings were supplied in the 5 source batches.
 * This script prepares every spoken story line for studio recording while
 * keeping all in-game dialogue text and atmospheric speaker chimes active.
 */
export const VOICE_SCRIPTS = [
  {
    character: 'Apprentice',
    castingNotes: 'Young adult (18-24). Breathless curiosity early on, growing steadier and warmer by Chapter 4. Natural, intimate pacing.',
    lines: [
      { id: 'VO_APP_01', chapter: 1, cue: 'Opening Boat', direction: 'Quiet wonder over distant thunder', text: 'That sealed letter brought me across three leagues of open water… yet Havenmere looks asleep.' },
      { id: 'VO_APP_02', chapter: 1, cue: 'Lantern Discovery', direction: 'Awe, soft breath', text: 'Warm gold and sea-blue light inside antique brass… It hums like a remembered song.' },
      { id: 'VO_APP_03', chapter: 2, cue: 'Meeting the Keeper', direction: 'Respectful, searching', text: 'You’re the Keeper. Tell me—what broke the lighthouse, and where did everyone go?' },
      { id: 'VO_APP_04', chapter: 3, cue: 'Drowned Echo', direction: 'Shaken but compassionate', text: 'It isn’t a monster. It’s only trying to hold onto a name the fog took away.' },
      { id: 'VO_APP_05', chapter: 4, cue: 'Lens Room Climax', direction: 'Resolved, emotional', text: 'I won’t let your light go out, Keeper. Havenmere will remember.' }
    ]
  },
  {
    character: 'The Keeper',
    castingNotes: 'Elderly (65-75). Warm weathered baritone/alto, measured pauses, gentle dry humor mixed with quiet grief.',
    lines: [
      { id: 'VO_KEEP_01', chapter: 2, cue: 'Cottage Porch', direction: 'Warm recognition', text: 'So… the sea finally brought another pair of eyes. And that lantern knows your step already.' },
      { id: 'VO_KEEP_02', chapter: 2, cue: 'Explaining the Fracture', direction: 'Sorrowful, reflective', text: 'When the Fresnel lens cracked in the winter gale, our shared memories scattered with the glass.' },
      { id: 'VO_KEEP_03', chapter: 4, cue: 'Hologram Memory', direction: 'Echoed, tender farewell', text: 'Turn the crank, mend the lens, and let Havenmere remember.' }
    ]
  },
  {
    character: 'Drowned Echo',
    castingNotes: 'Whispered layered choral reverb, fragile and hollow rather than aggressive.',
    lines: [
      { id: 'VO_ECHO_01', chapter: 3, cue: 'Storm Terrace', direction: 'Distant tidal whisper', text: 'Cold water… who remembers our names in the dark?' },
      { id: 'VO_ECHO_02', chapter: 3, cue: 'Pacified', direction: 'Relieved exhale', text: 'Warmth… yes, the harbor bell… I remember now.' }
    ]
  },
  {
    character: 'Memory Moth',
    castingNotes: 'Non-verbal character. Communicates strictly via crystalline wing-chimes and expressive flight animations.',
    lines: []
  }
];

export const DIALOGUES = {
  ch1_boat: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_worried', text: 'The tide dragged my skiff onto the sand… That sealed letter in my coat led me here, yet no one waits on the shore.' },
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'Look up on the cliff—the lighthouse beam barely flickers. Something happened here, and the sea-cave ahead is glowing.' }
  ],
  ch1_signpost: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: '“Havenmere Harbor — Half a league east.” The paint is bleached by salt and years of silence.' }
  ],
  ch1_emblem_found: [
    { speaker: 'Memory Moth', portrait: 'p_moth_curious', text: '*The luminous moth circles a weathered brass emblem, chiming softly toward the sea-cave archway.*' },
    { speaker: 'Apprentice', portrait: 'p_apprentice_surprised', text: 'Hey there, little guide… Are you trying to show me the way inside that cave?' }
  ],
  ch1_lantern_found: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_surprised', text: 'This brass lantern—it isn’t burning oil. Warm gold and sea-blue light are swirling inside the glass!' },
    { speaker: 'Memory Moth', portrait: 'p_moth_happy', text: '*The Memory Moth flutters excitedly around the lantern, shedding bright golden dust.*' },
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'I can feel memories stirring whenever I raise it. Let’s press [F] (or tap Lantern) near that carved rune seal.' }
  ],
  ch1_seal_unlocked: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The rune seal answered the Lantern’s resonance! The heavy stone door to the harbor pier is open.' }
  ],
  ch1_pier_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_worried', text: 'I see it now—boats pulling away into the storm while timber planks splintered behind them.' },
    { speaker: 'Memory Moth', portrait: 'p_moth_glowing', text: '*The Moth weaves a bright arc toward the broken gap in the pier.*' }
  ],
  ch1_crane_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'Even in the evacuation, someone swung the harbor crane lantern out to guide stragglers home.' }
  ],
  ch1_pier_restored: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_surprised', text: 'The Memory Lantern wove the shattered planks back together in solid light! Now I can cross to the forgotten village.' }
  ],

  ch2_well_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_worried', text: 'A brass pocket watch, stopped at 11:42… When the beacon failed, the whole square went dark in an instant.' }
  ],
  ch2_village_lit: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'Warm light is returning to the cottage windows! Someone is still tending a hearth down by the coastal cabin.' }
  ],
  ch2_keeper_intro: [
    { speaker: 'The Keeper', portrait: 'p_keeper_concerned', text: 'So… the sea finally brought another pair of eyes. And that brass lantern in your hand—it knows your step already.' },
    {
      speaker: 'Apprentice',
      portrait: 'p_apprentice_neutral',
      text: 'You’re the Keeper of Havenmere. Why is the village empty, and what happened to the lighthouse?',
      choices: [
        { label: 'Ask about the island’s lost memories', next: 2 },
        { label: 'Ask how to reach the lighthouse', next: 3 }
      ]
    },
    { speaker: 'The Keeper', portrait: 'p_keeper_concerned', text: 'When the great Fresnel lens cracked during the winter gale, the island’s memories fractured with it. Folks left before the fog swallowed their names.' },
    { speaker: 'The Keeper', portrait: 'p_keeper_warm', text: 'The cliff bridge is broken, child. Step into my study behind me—use your Lantern on the locked desk to take my key and chart, then seek the garden gate.' }
  ],
  ch2_keeper_repeat: [
    { speaker: 'The Keeper', portrait: 'p_keeper_warm', text: 'My study door is open to you. Claim the key from the desk and follow the garden fountain toward the cliffs.' }
  ],
  ch2_study_map: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'The Keeper’s coastal chart marks three ancient memory shrines between the village garden and the lighthouse ridge.' }
  ],
  ch2_study_unlocked: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The Ornate Lighthouse Key and the Keeper’s Ledger! Now the fog-veiled courtyard gate in the village square will open.' }
  ],
  ch2_courtyard_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'A wooden sailboat, a rocking horse… This courtyard used to echo with families before the storm.' }
  ],
  ch2_gate_opened: [
    { speaker: 'Memory Moth', portrait: 'p_moth_happy', text: '*The fountain sparkles in gold and cyan as the iron garden gate swings wide toward the coastal cliffs.*' }
  ],

  ch3_echo_warn: [
    { speaker: 'Drowned Echo', portrait: 'p_echo', text: '…Cold… water… who remembers our names in the dark?…' },
    { speaker: 'Apprentice', portrait: 'p_apprentice_worried', text: 'That shape—it’s a Drowned Echo, born from forgotten grief! Raising my Memory Lantern [F] drives back its chill.' }
  ],
  ch3_echo_pacified: [
    { speaker: 'Drowned Echo', portrait: 'p_echo', text: '…Warmth… yes, the harbor bell… I remember now…' },
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'It didn’t want to harm me—it only needed its memory freed from the dark crystal.' }
  ],
  ch3_bridge_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'The old stone masons carved their promise into the keystone. One more burst of Lantern light should restore the arch!' }
  ],
  ch3_bridge_restored: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_surprised', text: 'Look at that glowing span! The Broken Passage is bridged again.' }
  ],
  ch3_ruin_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'This memory orb holds the courage of the apprentices who climbed this ridge before me. Now to purify the cliff shrine below.' }
  ],
  ch3_shrine_restored: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The cliffside Echo rests at last, and the rune tunnel leads straight to the lighthouse headland!' }
  ],

  ch4_trail_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: '“So long as one lamp burns with what we loved, no soul upon these waters is truly lost.” That was the Keeper’s own voice.' }
  ],
  ch4_door_opened: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The brass seal turned cleanly with the Keeper’s key. At last—inside the Last Beacon.' }
  ],
  ch4_found_gear: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'A heavy bronze drive gear! This belongs in the Lens Room clockwork at the top of the tower.' }
  ],
  ch4_hall_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'Clockmakers and sailors built this tower together—every gear tuned like a heartbeat.' }
  ],
  ch4_found_crank: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The brass winch crank! One step closer to restoring the beacon.' }
  ],
  ch4_found_fresnel: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_surprised', text: 'A curved Fresnel prism shard—still clear as the day it was ground!' }
  ],
  ch4_keeper_memory_found: [
    { speaker: 'The Keeper', portrait: 'p_keeper_warm', text: 'If you are seeing this echo of me, Apprentice, then my own watch has grown faint. Turn the crank, mend the lens, and let Havenmere remember.' },
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'I won’t let your light go out. Time to rebuild the central mechanism!' }
  ]
,
  ch1_rune_scanned: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'The rune drinks the lantern light... and the chamber answers.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'The seal remembers. The path below is waking.' }
  ],
  ch1_landing_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'A compass... still pointing, as if someone meant to return.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'A memory of arrival. Keep it. The road ahead will need every anchor.' }
  ],
  ch2_cottage_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'Lantern oil, warm as if hands just set it down.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'A hearth-memory. The cottage is not empty, only waiting.' }
  ],
  ch2_journal_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_worried', text: 'His journal... page after page about keeping the light alive.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'The Keeper left his promise in ink. Carry it gently.' }
  ],
  ch2_map_inspect: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'A sea chart marked with old routes and a circle around the lighthouse.' },
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'He was planning the climb, even at the end.' }
  ],
  ch2_fountain_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'A music box. Its tune is faint, but the memory is clear.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'A song for the courtyard. Let it play again.' }
  ],
  ch2_fountain_restored: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The fountain sings again. The whole courtyard feels lighter.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'The path to the cliffs will open to a steady heart.' }
  ],
  ch3_key_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'A rusty key, cold with sea-salt. It remembers a locked door above.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'A keeper\'s key. Not for a lock of iron alone.' }
  ],
  ch3_cavern_cleared: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The echo quiets. The cavern can breathe again.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'The lens-memory is free. The beacon stone will answer it.' }
  ],
  ch3_beacon_stone: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'The stone wakes with warm light. The way up is clear.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'The cliff remembers the lighthouse. Climb.' }
  ],
  ch4_gear_found: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'A copper gear, heavy and true. Part of the beacon mechanism.' }
  ],
  ch4_final_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_worried', text: 'His final journey... he climbed alone, but never stopped hoping.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'Hope is what brought you here too.' }
  ],
  ch4_crank_found: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_neutral', text: 'An iron crank. It still fits the mechanism\'s heart.' }
  ],
  ch4_fresnel_found: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'A Fresnel lens piece. The beacon\'s eye, waiting to see again.' }
  ],
  ch4_heart_memory: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_worried', text: 'This is it... the Keeper\'s final memory. The beacon was his promise.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'All memories gathered. The light can return.' }
  ],
  ch4_beacon_activated: [
    { speaker: 'Apprentice', portrait: 'p_apprentice_determined', text: 'Turn... please turn. For him. For everyone still out there.' },
    { speaker: 'The Moth', portrait: 'p_moth_glowing', text: 'The beacon remembers. Let it speak.' }
  ]

};

export const PUZZLES = {
  puz_ch1_vault_rune: {
    id: 'puz_ch1_vault_rune',
    title: 'Sunken Vault Seal',
    type: 'lantern_attune',
    objective: 'Attune the ancient rune seal with the Memory Lantern.',
    hint: 'Stand near the glowing seal and press [F] to raise the Memory Lantern, then [E] to attune.'
  },
  puz_ch1_pier_bridge: {
    id: 'puz_ch1_pier_bridge',
    title: 'Pier Memory Span',
    type: 'reconstruct',
    objective: 'Capture the pier departure crystal and restore the broken dock.',
    hint: 'Activate the Lantern [F] to reveal the cyan crystal left of the gap, then reconstruct the pier.'
  },
  puz_ch2_village_light: {
    id: 'puz_ch2_village_light',
    title: 'Village Square Hearth',
    type: 'reconstruct',
    objective: 'Recover the stopped pocket watch near the well and rekindle the village.',
    hint: 'Shine the Lantern [F] near the stone well to capture the pocket watch, then interact with the shrine.'
  },
  puz_ch2_study_desk: {
    id: 'puz_ch2_study_desk',
    title: 'Keeper’s Locked Desk',
    type: 'lantern_attune',
    objective: 'Use the Memory Lantern to reveal the hidden latch on the Keeper’s desk.',
    hint: 'Raise the Lantern [F] beside the desk and press [E] to unlock the Ornate Key.'
  },
  puz_ch2_fountain_ring: {
    id: 'puz_ch2_fountain_ring',
    title: 'Fountain Resonance Sequence',
    type: 'sequence',
    sequenceLength: 3,
    targetOrder: ['Dawn', 'Tide', 'Beacon'],
    objective: 'Align the three fountain memory runes in the order of the Keeper’s oath: Dawn -> Tide -> Beacon.',
    hint: 'Tap the three runes in order: Dawn, Tide, Beacon.'
  },
  puz_ch3_terrace_cage: {
    id: 'puz_ch3_terrace_cage',
    title: 'Caged Storm Memory',
    type: 'lantern_attune',
    objective: 'Shine the Memory Lantern on the caged dark crystal to soothe the Drowned Echo.',
    hint: 'Keep the Lantern raised [F] to hold back the Echo and interact [E] with the crystal cage.'
  },
  puz_ch3_bridge: {
    id: 'puz_ch3_bridge',
    title: 'The Shattered Arch',
    type: 'reconstruct',
    objective: 'Capture the mason crystal and reconstruct the stone bridge.',
    hint: 'Scan left of the bridge pedestal with [F], capture the cyan crystal, then rebuild the bridge.'
  },
  puz_ch3_ruin_shrine: {
    id: 'puz_ch3_ruin_shrine',
    title: 'Cliffside Shrine Purification',
    type: 'lantern_attune',
    objective: 'Recover the orb atop the stone ledges and purify the cliff shrine.',
    hint: 'Jump across the mossy ruin platforms to claim the memory orb, then light the shrine.'
  },
  puz_ch3_beacon_stone: {
    id: 'puz_ch3_beacon_stone',
    title: 'Beacon Stone Awakening',
    type: 'reconstruct',
    objective: 'Activate the cliff beacon stone to light the final ascent.',
    hint: 'Clear the cavern echo, then use the lantern at the beacon stone.'
  },
  puz_ch4_outer_door: {
    id: 'puz_ch4_outer_door',
    title: 'Lighthouse Seal',
    type: 'lantern_attune',
    objective: 'Resonate the brass hand seal with the Memory Lantern.',
    hint: 'Activate your Lantern [F] at the brass switch and press [E].'
  },
  puz_ch4_final_beacon: {
    id: 'puz_ch4_final_beacon',
    title: 'The Last Beacon Mechanism',
    type: 'sequence',
    targetOrder: ['Gear', 'Crank', 'Lens'],
    objective: 'Install the Brass Gear, Winch Crank, and Fresnel Lens Fragment in order to rekindle the beacon.',
    hint: 'Assemble: Brass Gear -> Winch Crank -> Fresnel Lens.'
  }
};

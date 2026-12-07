// Mothlight — dialogue.js
// One job: every line anyone says, and the NPC memory behind it.
// Miso the cat remembers whether you petted her, and the ending changes
// for it; the clock, the drawer and the lantern all answer in the same voice.
// Lines are [speaker, text] pairs; world.js queues them, main.js shows them.

export function catLines(state) {
  const f = state.flags;
  if (!f.talkedCat) {
    return [
      ['Miso', 'Mrrp. (The cat watches you with one amber eye. Her tail flicks toward the old clock.)'],
      ['Pip', 'Still here, Miso? Marlow is gone and the lamp is dark. The ferry comes at midnight.'],
      ['Miso', 'Mew. (She pads over and butts her head against your ankle. A purr starts up, low as a kettle.)'],
    ];
  }
  if (f.clockWound && f.wickDropped) {
    return f.petted
      ? [['Miso', 'Prrrt. (She nudges the fallen wick toward your boots with her nose. A job well shared, she seems to say.)']]
      : [['Miso', 'Mew. (She sits beside the fallen wick and looks at you, unimpressed. You could have said hello first.)']];
  }
  return f.petted
    ? [['Miso', 'Purrr… (Miso curls tighter on her cushion, keeping one eye on the clock. She trusts you. Mostly.)']]
    : [['Miso', 'Mrrp. (The cat yawns widely, showing every tooth, and goes back to watching the clock.)']];
}

export function clockLines(state) {
  const f = state.flags;
  if (f.clockWound) {
    return [['Pip', 'The clock is ticking again — half past eleven, chiming the hour. Somewhere above, something rattles on the shelf.']];
  }
  return [
    ['Pip', 'The grandfather clock has stopped at 11:55. Five minutes to midnight, and its pendulum hangs dead still.'],
    ['Pip', 'Marlow always said: a stopped clock is a lighthouse holding its breath. It needs winding — the winding key is shaped like a tiny lighthouse.'],
  ];
}

export function drawerLines(state) {
  const f = state.flags;
  if (f.drawerOpen) {
    return [['Pip', 'The drawer stands open and empty now. Marlow kept everything that mattered in here — and, apparently, nothing else.']];
  }
  return [['Pip', 'Locked. The drawer rattles when I shake it — something heavy slides inside. Marlow never locked it. Not ever.']];
}

export function noteLines() {
  return [
    ['Marlow\u2019s Note', '\u201cPip — if you\u2019re reading this, I\u2019ve gone up the hill to fetch the ferryman myself. The lamp wants three things: oil, a wick, and a spark. The clock keeps the lighthouse\u2019s time; wind it, and the house will remember the rest. Mind Miso. She knows more than I do.\u201d'],
    ['Pip', 'Oil, a wick, and a spark. And the clock, wound. Right. One thing at a time.'],
  ];
}

export function windowLines(state) {
  return state.scene === 'workshop'
    ? [
        ['Pip', 'Beyond the window the sea is black glass, and far out a small light bobs — the night ferry, the Night Heron, feeling its way toward a dark lighthouse.'],
        ['Pip', 'If the lamp isn\u2019t lit by midnight, she\u2019ll turn back. I can\u2019t let her turn back.'],
      ]
    : [
        ['Pip', 'From up here the whole bay is a bowl of dark water. The ferry\u2019s light is closer now — she\u2019s counting on us.'],
      ];
}

export function lanternLines(state) {
  const f = state.flags;
  if (f.lanternLit) return [['Pip', 'The great lamp burns steady and gold. Its beam is already sweeping the bay, slow as a heartbeat.']];
  if (!f.oilFilled && !f.wickInstalled) {
    return [['Pip', 'The great lantern: brass, glass, and dark. Its oil reservoir is empty and the wick-holder gapes open. It needs oil and a wick — then a spark.']];
  }
  if (!f.oilFilled) return [['Pip', 'The wick is in place, but the reservoir is dry. No oil, no flame.']];
  if (!f.wickInstalled) return [['Pip', 'The reservoir is full of oil, but there\u2019s no wick to carry the flame. The lamp can\u2019t burn without one.']];
  return [['Pip', 'Oil, full. Wick, set. One spark from the flint wheel and the night ferry will see us.']];
}

export function winLines(state) {
  const base = [
    ['Pip', 'The lamp catches — and the whole room turns to gold. The beam swings out over the bay, and far below, the Night Heron answers with her horn.'],
  ];
  if (state.flags.petted) {
    base.push(['Miso', 'Purrr… (Miso has followed you up the stairs after all, and curls at your feet in the warm light. Some keepers light the lamp alone. Not tonight.)']);
  } else {
    base.push(['Miso', 'Mew! (From the workshop below comes a small, satisfied meow — as if the cat had known all along how this would end.)']);
  }
  base.push(['Pip', 'Marlow will come home to a lit lighthouse. The night ferry is safe. The light is back.']);
  return base;
}

export function wrongUseLines(itemId, hotspotId) {
  const pair = `${itemId}:${hotspotId}`;
  const specific = {
    'brassKey:clock': ['Pip', 'The brass key doesn\u2019t fit the clock. The clock wants its own winding key — the little lighthouse-shaped one.'],
    'windingKey:drawer': ['Pip', 'The winding key is too fat for the drawer. That lock is a small brass one.'],
    'ironKey:drawer': ['Pip', 'The iron key won\u2019t even go in. The drawer\u2019s lock is much smaller than this.'],
    'oilCan:clock': ['Pip', 'I\u2019m not oiling the clock. Marlow would haunt me. Probably literally.'],
    'wick:clock': ['Pip', 'The wick belongs in the lamp, not the clock.'],
    'brassKey:door': ['Pip', 'The brass key turns halfway and sticks. This door wants a heavier key.'],
    'windingKey:door': ['Pip', 'The winding key just spins in the stair-door lock. Wrong key.'],
    'oilCan:lantern': ['Pip', 'Careful — the oil goes in the reservoir drum first, not poured over the lamp.'],
    'wick:reservoir': ['Pip', 'The wick would just drown in the drum. It goes in the lamp itself.'],
  };
  if (specific[pair]) return [specific[pair]];
  return [['Pip', 'That doesn\u2019t work here. Think, Pip — what does this actually need?']];
}

// Mothlight — state.js
// One job: the game's mutable state, and the only functions that change it.
// Everything the puzzles read or write lives here, so the logic in world.js
// never keeps a second copy of the truth.

import { ITEM_DEFS, SCENES } from './config.js';

export function createState() {
  return {
    screen: 'menu', // menu | playing | won
    scene: SCENES.WORKSHOP,
    pip: { x: 640, y: 0, facing: -1, walking: false, targetX: null, bob: 0 },
    inventory: [], // item ids, in pickup order
    selectedItem: null, // item id the player picked from the strip, or null
    flags: {
      drawerOpen: false, clockWound: false, wickDropped: false,
      doorUnlocked: false, oilFilled: false, wickInstalled: false,
      lanternLit: false, petted: false, talkedCat: false, noteRead: false,
    },
    dialogue: [], // queued { speaker, text } lines; the bar shows the first
    hover: null, // hotspot id under the cursor, or null
    focusIndex: -1, // keyboard focus into the current scene's hotspot list
    clicks: 0,
    puzzlesSolved: 0,
    startedAt: 0,
    elapsedSec: 0,
    muted: false,
    hoverLabel: '',
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id) && ITEM_DEFS[id]) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function setFlag(state, flag, value = true) {
  state.flags[flag] = value;
}

export function flag(state, name) {
  return !!state.flags[name];
}

export function queueDialogue(state, speaker, text) {
  state.dialogue.push({ speaker, text });
}

export function queueLines(state, lines) {
  for (const [speaker, text] of lines) queueDialogue(state, speaker, text);
}

export function shiftDialogue(state) {
  return state.dialogue.shift() ?? null;
}

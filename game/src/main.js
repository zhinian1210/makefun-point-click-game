// Mothlight — main.js
// One job: the game loop and the glue — start, walk, act, win, and the DOM
// around the canvas (dialogue bar, inventory strip, overlays, buttons).
// Puzzle meaning lives in world.js; painting lives in render.js.

import { FLOOR_Y, ITEM_DEFS, SCENES, STAGE_H, STAGE_W, UI, WALK_MAX_X, WALK_MIN_X, WALK_SPEED } from './config.js';
import { addItem, createState, flag, hasItem, queueLines, setFlag, shiftDialogue } from './state.js';
import { handleHotspot, handleUse } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { setMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const dialogueBar = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('dlgSpeaker');
const dialogueText = document.getElementById('dlgText');
const inventoryBar = document.getElementById('inventory');
const menuOverlay = document.getElementById('menuOverlay');
const endOverlay = document.getElementById('endOverlay');
const endTitle = document.getElementById('endTitle');
const endText = document.getElementById('endText');
const endStats = document.getElementById('endStats');
const sceneLabel = document.getElementById('sceneLabel');
const clockLabel = document.getElementById('clockLabel');
const selftestEl = document.getElementById('selftest');

const state = createState();
state.pip.y = FLOOR_Y;

// The pending action: Pip walks first, the effect runs on arrival.
let pending = null; // { hotspot } | null
let lastTs = 0;

const game = {
  state,
  walkTo(x) {
    const s = state;
    s.pip.targetX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
    s.pip.walking = true;
    pending = null;
  },
  useHotspot(hotspot) {
    const s = state;
    // Pip walks to the hotspot, then the action runs.
    s.pip.targetX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, hotspot.standX));
    s.pip.walking = true;
    pending = { hotspot };
  },
  // Immediate action, no walk: used by the scripted self-test (?selftest=1).
  actNow(hotspot) {
    const s = state;
    s.pip.x = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, hotspot.standX));
    s.pip.targetX = null;
    s.pip.walking = false;
    pending = null;
    runAction(hotspot);
  },
  start: startGame,
  advanceDialogue() {
    shiftDialogue(state);
    sfx.click();
    refreshDialogue();
  },
  refreshInventory,
  win() {
    state.screen = 'won';
    updateChrome();
    const mins = Math.floor(state.elapsedSec / 60);
    const secs = Math.floor(state.elapsedSec % 60);
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    endTitle.textContent = 'The Light Is Back · 灯亮了';
    endText.textContent = state.flags.petted
      ? 'The beam sweeps the bay and the Night Heron answers with her horn. Miso curls at your feet in the warm light — some keepers light the lamp alone. Not tonight.'
      : 'The beam sweeps the bay and the Night Heron answers with her horn. From the workshop below comes a small, satisfied meow.';
    endStats.textContent = `Time ${mm}:${ss} · Clicks ${state.clicks} · Puzzles solved ${state.puzzlesSolved} / 6`;
    endOverlay.classList.remove('hidden');
  },
};

function refreshDialogue() {
  const line = state.dialogue[0];
  if (!line) {
    dialogueBar.classList.add('hidden');
    return;
  }
  dialogueBar.classList.remove('hidden');
  dialogueSpeaker.textContent = line.speaker;
  dialogueText.textContent = line.text;
}

function itemIcon(id) {
  // Tiny inline SVGs, one per item: no image files, no network.
  const icons = {
    brassKey: '<svg viewBox="0 0 40 40"><circle cx="14" cy="14" r="8" fill="none" stroke="#e8c96a" stroke-width="3"/><path d="M20 20 L34 34 M28 26 L32 30 M32 22 L36 26" stroke="#e8c96a" stroke-width="3" fill="none"/></svg>',
    windingKey: '<svg viewBox="0 0 40 40"><path d="M20 6 L26 14 L20 34 L14 14 Z" fill="none" stroke="#e8c96a" stroke-width="3"/><circle cx="20" cy="20" r="4" fill="#e8c96a"/></svg>',
    ironKey: '<svg viewBox="0 0 40 40"><circle cx="13" cy="13" r="7" fill="none" stroke="#9aa8b8" stroke-width="3"/><path d="M18 18 L34 34 M27 27 L31 31" stroke="#9aa8b8" stroke-width="3"/></svg>',
    oilCan: '<svg viewBox="0 0 40 40"><rect x="8" y="16" width="20" height="14" rx="4" fill="#6a7a8a"/><path d="M28 20 L36 10" stroke="#6a7a8a" stroke-width="4"/><path d="M14 16 a6 6 0 0 1 8 -5" fill="none" stroke="#9aa8b8" stroke-width="3"/></svg>',
    wick: '<svg viewBox="0 0 40 40"><rect x="8" y="14" width="24" height="12" rx="6" fill="#f4ead0"/><path d="M12 18 h16 M12 22 h16" stroke="#c9b48a" stroke-width="2"/></svg>',
  };
  return icons[id] || '';
}

function refreshInventory() {
  inventoryBar.innerHTML = '';
  const label = document.createElement('div');
  label.className = 'inv-label';
  label.textContent = UI.inventoryLabel;
  inventoryBar.appendChild(label);
  for (const id of Object.keys(ITEM_DEFS)) {
    const owned = hasItem(state, id);
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot' + (owned ? ' owned' : '') + (state.selectedItem === id ? ' selected' : '');
    slot.disabled = !owned;
    slot.title = owned ? `${ITEM_DEFS[id].name} · ${ITEM_DEFS[id].nameZh} — ${ITEM_DEFS[id].desc}` : 'Empty slot';
    slot.innerHTML = owned
      ? `${itemIcon(id)}<span>${ITEM_DEFS[id].nameZh}</span>`
      : '<span class="empty">·</span>';
    slot.addEventListener('click', () => {
      if (!owned) return;
      state.selectedItem = state.selectedItem === id ? null : id;
      sfx.click();
      refreshInventory();
    });
    inventoryBar.appendChild(slot);
  }
  const hint = document.createElement('div');
  hint.className = 'inv-hint';
  hint.textContent = state.selectedItem
    ? `Using ${ITEM_DEFS[state.selectedItem].name} — click a glowing spot. (Click the item again to put it away.)`
    : UI.hintBar;
  inventoryBar.appendChild(hint);
}

function updateChrome() {
  sceneLabel.textContent = state.scene === SCENES.LANTERN
    ? 'The Lantern Room · 灯塔室'
    : 'The Keeper\u2019s Workshop · 守塔人工坊';
  clockLabel.textContent = flag(state, 'clockWound')
    ? 'Clock: ticking · 时钟走动中'
    : 'Clock: stopped 11:55 · 时钟停在 11:55';
}

function startGame() {
  state.screen = 'playing';
  state.startedAt = performance.now();
  state.elapsedSec = 0;
  menuOverlay.classList.add('hidden');
  queueLines(state, [
    ['Pip', 'Marlow is gone, the lamp is dark, and the night ferry comes at midnight. I\u2019m the keeper tonight. Let\u2019s see what the old man left me.'],
    ['Miso', 'Mrrp. (A grey cat watches from her cushion, tail flicking toward the grandfather clock.)'],
  ]);
  refreshDialogue();
  refreshInventory();
  sfx.pickup();
}

document.getElementById('btnStart').addEventListener('click', startGame);
document.getElementById('btnAgain').addEventListener('click', () => {
  location.reload();
});
document.getElementById('btnMute').addEventListener('click', (e) => {
  state.muted = !state.muted;
  setMuted(state.muted);
  e.currentTarget.textContent = state.muted ? '🔇 Sound off' : '🔊 Sound on';
});
dialogueBar.addEventListener('click', () => game.advanceDialogue());

bindInput(canvas, game);

function step(ts) {
  requestAnimationFrame(step);
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  const t = ts / 1000;

  if (state.screen === 'playing') {
    state.elapsedSec = (performance.now() - state.startedAt) / 1000;
    // walk
    const p = state.pip;
    if (p.targetX !== null) {
      const dx = p.targetX - p.x;
      if (Math.abs(dx) < 4) {
        p.x = p.targetX;
        p.targetX = null;
        p.walking = false;
        if (pending) {
          const job = pending;
          pending = null;
          runAction(job.hotspot);
        }
      } else {
        p.facing = dx > 0 ? 1 : -1;
        p.walking = true;
        p.x += Math.sign(dx) * WALK_SPEED * dt;
        if (Math.random() < dt * 6) sfx.step();
      }
    } else {
      p.walking = false;
    }
    refreshDialogue();
    updateChrome();
  }

  render(ctx, state, t);
}

function runAction(hotspot) {
  const s = state;
  if (s.selectedItem) {
    const itemId = s.selectedItem;
    s.selectedItem = null;
    refreshInventory();
    handleUse(game, itemId, hotspot);
  } else {
    handleHotspot(game, hotspot);
  }
  refreshDialogue();
  refreshInventory();
  updateChrome();
}

// -- boot: menu over a living workshop scene -------------------------------
refreshInventory();
updateChrome();
requestAnimationFrame(step);

// -- screenshot + self-test hooks (see shots.js) ---------------------------
import('./shots.js').then((m) => m.applyShot(game, { selftestEl }));

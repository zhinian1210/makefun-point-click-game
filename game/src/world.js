// Mothlight — world.js
// One job: what the world contains and what happens when Pip touches it.
// Hotspot tables describe each scene; handleHotspot and handleUse run the
// puzzles. A hotspot's `when` hides it until its moment arrives (the wick
// only exists after the clock is wound); `standX` is where Pip walks to.

import { SCENES } from './config.js';
import { addItem, flag, hasItem, queueLines, removeItem, setFlag } from './state.js';
import {
  catLines, clockLines, drawerLines, lanternLines, noteLines,
  winLines, windowLines, wrongUseLines,
} from './dialogue.js';
import { sfx } from './audio.js';

// -- hotspot tables -------------------------------------------------------
// rect: [x, y, w, h] on the 1280x800 stage. label: what the cursor says.
// verb: the action word. standX: where Pip stops to use it.

export const HOTSPOTS = {
  [SCENES.WORKSHOP]: [
    { id: 'window', rect: [88, 92, 176, 208], standX: 180, label: 'Window', verb: 'examine',
      action: (g) => queueLines(g.state, windowLines(g.state)) },
    { id: 'shelfKey', rect: [428, 246, 52, 54], standX: 455, label: 'Brass Key', verb: 'take',
      when: (s) => !hasItem(s, 'brassKey') && !flag(s, 'drawerOpen'),
      action: (g) => {
        addItem(g.state, 'brassKey');
        sfx.pickup();
        queueLines(g.state, [['Pip', 'The brass key — Marlow\u2019s spare. It was hanging on the shelf hook, right where he always left it.']]);
      } },
    { id: 'drawer', rect: [560, 462, 200, 96], standX: 660, label: 'Locked Drawer', verb: 'examine',
      action: (g) => queueLines(g.state, drawerLines(g.state)) },
    { id: 'clock', rect: [996, 176, 128, 448], standX: 1060, label: 'Grandfather Clock', verb: 'examine',
      action: (g) => queueLines(g.state, clockLines(g.state)) },
    { id: 'cat', rect: [826, 556, 140, 96], standX: 896, label: 'Miso the Cat', verb: 'talk',
      action: (g) => {
        const s = g.state;
        // Read the lines BEFORE setting the flags: catLines branches on
        // whether this is the first talk, and on whether Pip petted her.
        queueLines(s, catLines(s));
        setFlag(s, 'talkedCat');
        setFlag(s, 'petted');
        sfx.purr();
      } },
    { id: 'oilCan', rect: [246, 560, 84, 62], standX: 290, label: 'Oil Can', verb: 'take',
      when: (s) => !hasItem(s, 'oilCan'),
      action: (g) => {
        addItem(g.state, 'oilCan');
        sfx.pickup();
        queueLines(g.state, [['Pip', 'The oil can — half full, and it sloshes. The lamp will drink this gladly.']]);
      } },
    { id: 'wick', rect: [700, 618, 84, 44], standX: 742, label: 'Lantern Wick', verb: 'take',
      when: (s) => flag(s, 'wickDropped') && !hasItem(s, 'wick'),
      action: (g) => {
        addItem(g.state, 'wick');
        sfx.pickup();
        const s = g.state;
        queueLines(s, flag(s, 'petted')
          ? [['Pip', 'There it is — a fresh wick, knocked down from the top shelf. Good girl, Miso.']]
          : [['Pip', 'A fresh wick, shaken loose from the top shelf by the clock\u2019s chime. Lucky.']]);
      } },
    { id: 'door', rect: [1148, 258, 112, 386], standX: 1150, label: 'Stair Door', verb: 'enter',
      action: (g) => {
        const s = g.state;
        if (flag(s, 'doorUnlocked')) {
          s.scene = SCENES.LANTERN;
          s.pip.x = 1150;
          s.pip.targetX = 900;
          sfx.click();
          queueLines(s, [['Pip', 'Up the winding stair — the lantern room smells of cold brass and sea air.']]);
        } else {
          queueLines(s, [['Pip', 'The stair door is locked, and it\u2019s a heavy iron lock. The key for it must be somewhere in this room.']]);
        }
      } },
  ],
  [SCENES.LANTERN]: [
    { id: 'seaWindow', rect: [86, 84, 220, 240], standX: 196, label: 'Sea Window', verb: 'examine',
      action: (g) => queueLines(g.state, windowLines(g.state)) },
    { id: 'lantern', rect: [520, 176, 244, 388], standX: 642, label: 'The Great Lantern', verb: 'examine',
      action: (g) => queueLines(g.state, lanternLines(g.state)) },
    { id: 'reservoir', rect: [828, 476, 124, 148], standX: 890, label: 'Oil Reservoir', verb: 'examine',
      action: (g) => {
        const s = g.state;
        queueLines(s, flag(s, 'oilFilled')
          ? [['Pip', 'The reservoir drum is full to the brim. The lamp has its drink.']]
          : [['Pip', 'The oil drum stands empty, its tap dry. The oil can in my pack would fill it.']]);
      } },
    { id: 'striker', rect: [688, 556, 92, 66], standX: 734, label: 'Flint Striker', verb: 'light',
      action: (g) => tryLight(g) },
    { id: 'stairsBack', rect: [1108, 300, 116, 344], standX: 1150, label: 'Stairs Down', verb: 'enter',
      action: (g) => {
        const s = g.state;
        s.scene = SCENES.WORKSHOP;
        s.pip.x = 1150;
        s.pip.targetX = 980;
        sfx.click();
        queueLines(s, [['Pip', 'Back down in the workshop. The clock ticks on, patient as ever.']]);
      } },
  ],
};

export function visibleHotspots(state) {
  return HOTSPOTS[state.scene].filter((h) => !h.when || h.when(state));
}

export function hotspotAt(state, x, y) {
  for (const h of visibleHotspots(state)) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

// -- using an inventory item on a hotspot ---------------------------------

export function handleUse(g, itemId, hotspot) {
  const s = g.state;
  const key = `${itemId}:${hotspot.id}`;
  const solved = () => { s.puzzlesSolved += 1; };

  if (key === 'brassKey:drawer' && !flag(s, 'drawerOpen')) {
    setFlag(s, 'drawerOpen');
    removeItem(s, 'brassKey');
    addItem(s, 'windingKey');
    addItem(s, 'ironKey');
    sfx.unlock();
    solved();
    queueLines(s, [
      ['Pip', 'The brass key turns — and the drawer sighs open. Inside: a winding key shaped like a tiny lighthouse, a heavy iron key… and a folded note in Marlow\u2019s hand.'],
      ...noteLines(),
    ]);
    setFlag(s, 'noteRead');
    return true;
  }
  if (key === 'windingKey:clock' && !flag(s, 'clockWound')) {
    setFlag(s, 'clockWound');
    setFlag(s, 'wickDropped');
    sfx.chime();
    solved();
    queueLines(s, [
      ['Pip', 'The winding key fits. Three turns — and the clock wakes with a deep, golden chime. The pendulum swings, the gears remember their work…'],
      ...(flag(s, 'petted')
        ? [['Miso', 'Mrrp! (Miso leaps to the top shelf in one neat arc and bats something small and pale off the edge. It flutters down: a fresh lantern wick.)']]
        : [['Pip', '…and high on the top shelf, something rattles loose and flutters to the floor. A fresh lantern wick!']]),
    ]);
    return true;
  }
  if (key === 'ironKey:door' && !flag(s, 'doorUnlocked')) {
    setFlag(s, 'doorUnlocked');
    removeItem(s, 'ironKey');
    sfx.unlock();
    solved();
    queueLines(s, [['Pip', 'The iron key grinds, catches — and the stair door swings open on dark, salt-smelling steps. Up we go.']]);
    return true;
  }
  if (key === 'oilCan:reservoir' && !flag(s, 'oilFilled')) {
    setFlag(s, 'oilFilled');
    sfx.pour();
    solved();
    queueLines(s, [['Pip', 'Glug, glug… the oil can empties into the reservoir drum until it brims. One thing the lamp needed — done.']]);
    return true;
  }
  if (key === 'wick:lantern' && flag(s, 'oilFilled') && !flag(s, 'wickInstalled')) {
    setFlag(s, 'wickInstalled');
    removeItem(s, 'wick');
    sfx.click();
    solved();
    queueLines(s, [['Pip', 'The wick slides into its holder and drinks up the oil, darkening to the tip. Now — one spark.']]);
    return true;
  }
  if (key === 'wick:lantern' && !flag(s, 'oilFilled')) {
    queueLines(s, [['Pip', 'The wick is ready, but the reservoir is dry. Oil first, then the wick — Marlow\u2019s rule.']]);
    sfx.wrong();
    return true;
  }
  // Already-solved repeats get a gentle reminder, not a puzzle.
  if ((key === 'brassKey:drawer' && flag(s, 'drawerOpen')) ||
      (key === 'windingKey:clock' && flag(s, 'clockWound')) ||
      (key === 'ironKey:door' && flag(s, 'doorUnlocked')) ||
      (key === 'oilCan:reservoir' && flag(s, 'oilFilled')) ||
      (key === 'wick:lantern' && flag(s, 'wickInstalled'))) {
    queueLines(s, [['Pip', 'Already done — no need to do it twice.']]);
    return true;
  }
  queueLines(s, wrongUseLines(itemId, hotspot.id));
  sfx.wrong();
  return true;
}

// -- the flint striker: the last step --------------------------------------

function tryLight(g) {
  const s = g.state;
  if (flag(s, 'lanternLit')) {
    queueLines(s, [['Pip', 'It\u2019s already burning, bright and steady.']]);
    return;
  }
  if (!flag(s, 'oilFilled') || !flag(s, 'wickInstalled')) {
    queueLines(s, lanternLines(s));
    sfx.wrong();
    return;
  }
  setFlag(s, 'lanternLit');
  s.puzzlesSolved += 1;
  sfx.spark();
  setTimeout(() => sfx.win(), 350);
  queueLines(s, winLines(s));
  setTimeout(() => { g.win(); }, 4200);
}

// -- plain clicks (no item selected) ---------------------------------------

export function handleHotspot(g, hotspot) {
  hotspot.action(g);
}

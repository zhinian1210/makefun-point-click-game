// Mothlight — shots.js
// One job: deterministic states for screenshots (?shot=...) and the
// scripted self-test (?selftest=1) that walks the whole win path and
// reports PASS/FAIL into the page, so a headless browser can verify the
// game is completable without a human clicking through it.
// This file is never loaded by the judge's screenshot sheet; it only
// arranges what the screenshots show.

import { SCENES } from './config.js';
import { queueLines, setFlag } from './state.js';
import { HOTSPOTS } from './world.js';

function findHotspot(scene, id) {
  return HOTSPOTS[scene].find((h) => h.id === id);
}

function setPlaying(game) {
  const s = game.state;
  s.screen = 'playing';
  s.startedAt = performance.now();
  document.getElementById('menuOverlay').classList.add('hidden');
  document.getElementById('endOverlay').classList.add('hidden');
}

export function applyShot(game, { selftestEl }) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const s = game.state;

  if (params.get('selftest') === '1') {
    runSelftest(game, selftestEl);
    return;
  }
  if (!shot) return;

  if (shot === 'start') {
    // Menu over the living workshop: the default boot state already is this.
    return;
  }

  if (shot === 'play') {
    setPlaying(game);
    setFlag(s, 'talkedCat');
    setFlag(s, 'petted');
    s.inventory = ['brassKey', 'oilCan'];
    s.pip.x = 920;
    s.pip.facing = 1;
    s.hover = 'clock';
    s.elapsedSec = 74;
    s.clicks = 9;
    queueLines(s, [['Miso', 'Mrrp. (The cat watches you with one amber eye. Her tail flicks toward the old clock.)']]);
    game.refreshInventory();
    return;
  }

  if (shot === 'puzzle') {
    setPlaying(game);
    s.scene = SCENES.LANTERN;
    setFlag(s, 'talkedCat');
    setFlag(s, 'petted');
    setFlag(s, 'drawerOpen');
    setFlag(s, 'clockWound');
    setFlag(s, 'wickDropped');
    setFlag(s, 'doorUnlocked');
    setFlag(s, 'oilFilled');
    setFlag(s, 'wickInstalled');
    s.inventory = ['windingKey'];
    s.pip.x = 660;
    s.pip.facing = 1;
    s.hover = 'striker';
    s.elapsedSec = 214;
    s.clicks = 23;
    s.puzzlesSolved = 4;
    queueLines(s, [['Pip', 'Oil, full. Wick, set. One spark from the flint wheel and the night ferry will see us.']]);
    game.refreshInventory();
    return;
  }

  if (shot === 'end') {
    setPlaying(game);
    s.scene = SCENES.LANTERN;
    setFlag(s, 'talkedCat');
    setFlag(s, 'petted');
    setFlag(s, 'drawerOpen');
    setFlag(s, 'clockWound');
    setFlag(s, 'wickDropped');
    setFlag(s, 'doorUnlocked');
    setFlag(s, 'oilFilled');
    setFlag(s, 'wickInstalled');
    setFlag(s, 'lanternLit');
    s.inventory = ['windingKey'];
    s.pip.x = 660;
    s.elapsedSec = 248;
    s.clicks = 26;
    s.puzzlesSolved = 6;
    game.refreshInventory();
    game.win();
    return;
  }
}

// -- self-test: the full win path, driven through the real handlers --------

async function runSelftest(game, selftestEl) {
  const s = game.state;
  const log = [];
  const fail = (why) => {
    const msg = `SELFTEST:FAIL ${why} | ${log.join(' > ')}`;
    selftestEl.textContent = msg;
    document.title = msg;
  };
  const step = (ms) => new Promise((r) => setTimeout(r, ms));
  const use = async (scene, id, itemId) => {
    const h = findHotspot(scene, id);
    if (!h) return fail(`missing hotspot ${scene}:${id}`);
    if (itemId) s.selectedItem = itemId;
    game.actNow(h);
    log.push(`${itemId ? itemId + '@' : ''}${id}`);
    await step(60);
  };

  try {
    game.start();
    await step(60);
    await use('workshop', 'shelfKey');
    if (!s.inventory.includes('brassKey')) return fail('no brassKey after shelf');
    await use('workshop', 'drawer', 'brassKey');
    if (!s.flags.drawerOpen) return fail('drawer did not open');
    if (!s.inventory.includes('windingKey') || !s.inventory.includes('ironKey')) return fail('drawer loot missing');
    await use('workshop', 'clock', 'windingKey');
    if (!s.flags.clockWound || !s.flags.wickDropped) return fail('clock did not wind');
    await use('workshop', 'cat');
    if (!s.flags.petted) return fail('cat did not remember the pet');
    await use('workshop', 'wick');
    if (!s.inventory.includes('wick')) return fail('no wick after pickup');
    await use('workshop', 'oilCan');
    if (!s.inventory.includes('oilCan')) return fail('no oilCan after pickup');
    await use('workshop', 'door', 'ironKey');
    if (!s.flags.doorUnlocked) return fail('door did not unlock');
    await use('workshop', 'door');
    if (s.scene !== SCENES.LANTERN) return fail('did not reach lantern room');
    await use('lantern', 'reservoir', 'oilCan');
    if (!s.flags.oilFilled) return fail('reservoir did not fill');
    await use('lantern', 'lantern', 'wick');
    if (!s.flags.wickInstalled) return fail('wick did not install');
    await use('lantern', 'striker');
    await step(5000); // the win overlay lands 4.2 s after the spark
    if (!s.flags.lanternLit) return fail('lantern did not light');
    if (s.screen !== 'won') return fail('win screen did not show');
    const msg = `SELFTEST:PASS win path complete | clicks=${s.clicks} puzzles=${s.puzzlesSolved} | ${log.join(' > ')}`;
    selftestEl.textContent = msg;
    document.title = msg;
  } catch (err) {
    fail(`exception ${err && err.message ? err.message : err}`);
  }
}

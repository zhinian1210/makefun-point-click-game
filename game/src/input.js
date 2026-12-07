// Mothlight — input.js
// One job: turn mouse, touch and keyboard into game intentions.
// It hit-tests hotspots, moves the hover label, walks Pip to a hotspot and
// fires the action on arrival; it never decides what an action does —
// world.js owns that. Inventory clicks select an item instead of walking.

import { STAGE_H, STAGE_W } from './config.js';
import { hotspotAt, visibleHotspots } from './world.js';
import { sfx } from './audio.js';

export function bindInput(canvas, game) {
  const toStage = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * STAGE_W,
      y: ((e.clientY - r.top) / r.height) * STAGE_H,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const s = game.state;
    if (s.screen !== 'playing') { s.hover = null; return; }
    const p = toStage(e);
    const h = hotspotAt(s, p.x, p.y);
    s.hover = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => { game.state.hover = null; });

  canvas.addEventListener('click', (e) => {
    const s = game.state;
    if (s.screen !== 'playing') return;
    // A dialogue line showing: the click advances it, and does nothing else.
    if (s.dialogue.length > 0) { game.advanceDialogue(); return; }
    const p = toStage(e);
    const h = hotspotAt(s, p.x, p.y);
    if (!h) {
      // Clicked empty floor: walk there, and drop any selected item.
      s.selectedItem = null;
      game.walkTo(Math.max(70, Math.min(1210, p.x)));
      return;
    }
    s.clicks += 1;
    sfx.click();
    game.useHotspot(h);
  });

  window.addEventListener('keydown', (e) => {
    const s = game.state;
    if (s.screen !== 'playing') return;
    if (e.key === 'Escape') {
      if (s.dialogue.length > 0) { game.advanceDialogue(); return; }
      s.selectedItem = null;
      return;
    }
    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      const id = s.inventory[idx];
      if (id) {
        s.selectedItem = s.selectedItem === id ? null : id;
        sfx.click();
        game.refreshInventory();
      }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (s.dialogue.length > 0) { game.advanceDialogue(); e.preventDefault(); return; }
      const list = visibleHotspots(s);
      if (s.focusIndex >= 0 && list[s.focusIndex]) game.useHotspot(list[s.focusIndex]);
      e.preventDefault();
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const list = visibleHotspots(s);
      if (list.length === 0) return;
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      s.focusIndex = (s.focusIndex + dir + list.length) % list.length;
      s.hover = list[s.focusIndex].id;
      e.preventDefault();
    }
  });
}

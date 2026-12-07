// Mothlight — config.js
// One job: every tunable number and label the game shares, in one place.
// Canvas is a fixed 1280x800 stage; CSS scales it to the window.

export const STAGE_W = 1280;
export const STAGE_H = 800;
export const FLOOR_Y = 648; // where Pip's feet walk
export const WALK_MIN_X = 70;
export const WALK_MAX_X = 1210;
export const WALK_SPEED = 260; // px per second

export const SCENES = { WORKSHOP: 'workshop', LANTERN: 'lantern' };

export const ITEM_DEFS = {
  brassKey:   { name: 'Brass Key',   nameZh: '铜钥匙',   desc: 'Small, warm from the shelf. It smells faintly of oil.' },
  windingKey: { name: 'Winding Key', nameZh: '发条钥匙', desc: 'Heavy brass, shaped like a tiny lighthouse.' },
  ironKey:    { name: 'Iron Key',    nameZh: '铁钥匙',    desc: 'Cold and square-toothed. It belongs to a heavy door.' },
  oilCan:     { name: 'Oil Can',     nameZh: '油壶',      desc: 'Half full of lamp oil. It sloshes when you walk.' },
  wick:       { name: 'Lantern Wick', nameZh: '灯芯',     desc: 'A fresh cotton wick, still smelling of the loom.' },
};

export const VERBS = {
  take: 'Take', talk: 'Talk to', examine: 'Look at',
  unlock: 'Unlock', use: 'Use', open: 'Open', light: 'Light', enter: 'Climb',
};

export const UI = {
  title: 'MOTHLIGHT',
  subtitle: 'A Lantern Keeper\u2019s Tale · 灯塔守夜人',
  startButton: 'Begin the Night ▶',
  inventoryLabel: 'INVENTORY · 物品栏',
  hintBar: 'Click a glowing spot to walk there · Click an item, then a spot, to use it · ← → to browse spots, Enter to use',
};

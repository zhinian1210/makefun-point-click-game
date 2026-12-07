# Mothlight · 灯塔守夜人

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zhinian1210/makefun-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zhinian1210/makefun-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Mothlight is an original point-and-click adventure game that runs in a desktop browser, fully offline.

## The story

Old Marlow, keeper of the lighthouse, has vanished at dusk — and the great lamp is dark. The night ferry *Night Heron* comes at midnight, and she cannot find the bay without our light. You are Pip, the keeper's apprentice. Search the workshop, mind the cat, wind the clock, and light the lamp before midnight.

## How to play

- **Click a glowing spot** to walk Pip there and use it: take things, talk, examine, unlock.
- **Click an item in the inventory strip, then a spot**, to use that item there (for example, the winding key on the grandfather clock).
- **← →** browse the glowing spots, **Enter** to use one, **1–5** to pick an inventory item, **Esc** to put it away.
- Miso the cat remembers whether you petted her — the story's ending changes for it.

The puzzle chain: take the **brass key** → unlock the **drawer** (winding key + iron key + Marlow's note) → wind the **clock** (Miso drops the lantern wick) → take the **oil can** and the **wick** → unlock the **stair door** with the iron key → fill the **reservoir** with oil → fit the **wick** in the great lantern → strike the **flint wheel** and light the lamp.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Screenshots

Four real renders of the game, in play order: `1-start.jpg` (the dark lighthouse and the ferry's call), `2-play.jpg` (Pip in the workshop, Miso on the sill), `3-puzzle.jpg` (the grandfather clock at 11:55), `4-end.jpg` (the lamp lit, the ferry coming in).

Hand it in (outside the grader) with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Tech

- Pure static files under `game/` — no build step, no library, no network request. All art is drawn with canvas shapes in `game/src/render.js`; all sounds are synthesized live with WebAudio in `game/src/audio.js`.
- Source is split by job: `config.js` (tuning), `state.js` (state), `world.js` (scenes + puzzles), `dialogue.js` (lines + NPC memory), `render.js` (painting), `input.js` (mouse/keyboard), `audio.js` (sound), `main.js` (loop + DOM glue), `shots.js` (screenshot states + self-test).
- `?shot=start|play|puzzle|end` stages the four screenshots; `?selftest=1` runs the whole win path through the real handlers and reports PASS/FAIL in the page.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zhvgjsee&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Itachidor1/word-game-janzen-1/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Itachidor1/word-game-janzen-1/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# TYPESETTER — The Letterpress

A complete, original word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). It runs offline in a desktop browser from static files — no build step, no network requests, no copied art, music or names.

## The game

You run a 19th-century print shop. Orders arrive on cards, each asking for one word: a kind (ANIMAL, FRUIT, COLOUR, FOOD, PLACE or THING) and a length. Set the word from the order book with the metal type in your case, then print it.

- **Set letters** — click tiles in the type case or type A–Z. Backspace takes one back, Enter prints.
- **The twist — letters are metal type.** Every letter you print is USED UP: it leaves your case for good. A long word pays more but eats more type, and the foundry only sends fresh letters when an order is filled. Spend your type wisely.
- **RECASE** swaps one tile for a fresh letter (3 a day). **PASS** skips an order (2 a day). A delivery van brings one fresh tile every 25 seconds.
- **The day is 2½ minutes, 6 orders.** Coins are 10 per letter, +15 for a word of 6 letters or more. Fill all six before the clock runs out for the Master Printer rating.

Live feedback on every move: as you set letters the game tells you whether the word could be in the order book, what is wrong with it, or that it is ready to print.

## Controls

- **A–Z / click tiles** — set a letter on the composing stick
- **Backspace** — take the last letter back · **Esc** — clear the stick
- **Enter** — print the word

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/` — the playable game (static files, `index.html` + `styles.css` + `src/`)
  - `src/words.js` — the order book: every word a customer may order, by kind and length
  - `src/state.js` — the day: orders, the type case, the clock, deliveries
  - `src/scoring.js` — checking a word against its order, and what a print earns
  - `src/render.js` — painting the live state onto the page
  - `src/input.js` — keyboard + mouse
  - `src/shots.js` — staged screenshot scenes
  - `src/random.js` — seeded random
- `main.ts` — the make.fun hand-in program (Node 22)
- `screenshots/` — real renders of the game in a browser
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).

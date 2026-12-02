// The state of one day at the print shop: the orders, the type case, the clock, the coins.
// A day is 6 orders or 150 seconds, whichever comes first. Letters are physical metal type:
// printing a word consumes its letters, and the foundry only sends fresh type when an order
// is filled (or a delivery arrives), so the player must spend type wisely.
import { CATEGORIES, formableWords, lengthsFor, wordsFor } from './words.js';
import { createRandom } from './random.js';

export const DAY_SECONDS = 150;
export const ORDERS_PER_DAY = 6;
export const TRAY_SIZE = 16;
export const RECASE_USES = 3;
export const PASS_USES = 2;
export const DELIVERY_EVERY_SECONDS = 25;

/** How often each letter turns up in the foundry's deliveries (English frequency, roughly). */
const LETTER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

/** One tile in the type case. `used` means its letter is on the composing stick right now. */
function makeTile(letter, id) {
  return { id, letter, used: false };
}

function drawLetter(random) {
  return LETTER_BAG[random.int(LETTER_BAG.length)];
}

/** A fresh order: a random category and a random length that category has words for. */
function makeOrder(random, number) {
  const category = random.pick(CATEGORIES);
  const length = random.pick(lengthsFor(category));
  return { number, category, length };
}

/**
 * Make sure the tray can spell at least one word for this order: if nothing in the book fits
 * the tray, swap in the letters of one word that fits best, so a day is never unwinnable
 * because the foundry dealt the wrong type. The swapped-out letters are the cost of the fix.
 */
function ensureFormable(state, random) {
  const order = state.order;
  if (formableWords(order.category, order.length, state.tray).length > 0) return;
  const candidates = wordsFor(order.category, order.length);
  const word = random.pick(candidates);
  const need = {};
  for (const letter of word) need[letter] = (need[letter] ?? 0) + 1;
  const have = {};
  for (const tile of state.tray) have[tile.letter] = (have[tile.letter] ?? 0) + 1;
  const missing = [];
  for (const letter of Object.keys(need)) {
    const short = need[letter] - (have[letter] ?? 0);
    for (let i = 0; i < short; i += 1) missing.push(letter);
  }
  const free = state.tray.filter((tile) => !tile.used);
  const shuffled = random.shuffle(free);
  for (let i = 0; i < missing.length && i < shuffled.length; i += 1) {
    shuffled[i].letter = missing[i];
  }
}

/** A fresh day, before the player starts it. */
export function createGame(seed) {
  const random = createRandom(seed);
  const state = {
    seed,
    random,
    screen: 'title',
    secondsLeft: DAY_SECONDS,
    coins: 0,
    ordersDone: 0,
    order: null,
    nextOrder: null,
    tray: [],
    word: [],
    recaseLeft: RECASE_USES,
    passLeft: PASS_USES,
    printed: [],
    feedback: '',
    feedbackKind: 'hint',
    banner: '',
    bestWord: '',
    over: false,
    deliveryIn: DELIVERY_EVERY_SECONDS,
    nextTileId: TRAY_SIZE,
  };
  for (let i = 0; i < TRAY_SIZE; i += 1) state.tray.push(makeTile(drawLetter(random), i));
  state.order = makeOrder(random, 1);
  state.nextOrder = makeOrder(random, 2);
  ensureFormable(state, random);
  state.feedback = `Set letters from your type case — this order needs a ${state.order.length}-letter ${state.order.category}.`;
  return state;
}

/** Start the day: the clock runs and the first order is live. */
export function startDay(state) {
  state.screen = 'play';
}

/** The letters on the composing stick, as one word. */
export function currentWord(state) {
  return state.word.map((tile) => tile.letter).join('');
}

/** Take one letter from the case onto the stick, if the case holds it free. */
export function takeLetter(state, letter) {
  const tile = state.tray.find((t) => t.letter === letter && !t.used);
  if (!tile) return false;
  tile.used = true;
  state.word.push(tile);
  return true;
}

/** Put the last letter on the stick back in the case. */
export function takeBackLetter(state) {
  const tile = state.word.pop();
  if (!tile) return false;
  tile.used = false;
  return true;
}

/** Clear the stick, returning every letter to the case. */
export function clearWord(state) {
  while (state.word.length > 0) takeBackLetter(state);
}

/** Swap one free tile for a fresh letter from the foundry. */
export function recase(state) {
  if (state.recaseLeft <= 0) return false;
  const free = state.tray.filter((tile) => !tile.used);
  if (free.length === 0) return false;
  const tile = state.random.pick(free);
  tile.letter = drawLetter(state.random);
  state.recaseLeft -= 1;
  ensureFormable(state, state.random);
  return true;
}

/** Skip the current order and take the next one (the skipped order is gone for the day). */
export function passOrder(state) {
  if (state.passLeft <= 0) return false;
  state.passLeft -= 1;
  advanceOrder(state);
  return true;
}

/** Move to the next order: the queued one becomes live and a fresh one is queued. */
export function advanceOrder(state) {
  clearWord(state);
  state.ordersDone += 1;
  if (state.ordersDone >= ORDERS_PER_DAY) {
    endDay(state);
    return;
  }
  state.order = state.nextOrder;
  state.nextOrder = makeOrder(state.random, state.ordersDone + 2);
  ensureFormable(state, state.random);
}

/** The foundry restocks: add fresh tiles until the case is full again (at most `count`). */
export function restock(state, count) {
  let added = 0;
  while (state.tray.length < TRAY_SIZE && added < count) {
    state.tray.push(makeTile(drawLetter(state.random), state.nextTileId));
    state.nextTileId += 1;
    added += 1;
  }
  return added;
}

/** One second of the day passing: the clock and the delivery van. */
export function tick(state) {
  if (state.screen !== 'play' || state.over) return;
  state.secondsLeft -= 1;
  state.deliveryIn -= 1;
  if (state.deliveryIn <= 0) {
    state.deliveryIn = DELIVERY_EVERY_SECONDS;
    restock(state, 1);
  }
  if (state.secondsLeft <= 0) endDay(state);
}

export function endDay(state) {
  state.over = true;
  state.screen = 'end';
  clearWord(state);
}

/** The day's rating, by coins earned. */
export function dayRating(coins) {
  if (coins >= 300) return 'PRINT LEGEND';
  if (coins >= 200) return 'MASTER PRINTER';
  if (coins >= 100) return 'JOURNEYMAN';
  return 'APPRENTICE';
}

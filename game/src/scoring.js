// Scoring and the print: checking a word against the order, and what a good print earns.
// Coins are length x 10, plus 15 for a long word (6 letters or more). A printed word's
// letters are consumed — the type is set — and the foundry sends 2 fresh tiles in return.
import { bookCount, hasBookPrefix, isBookWord } from './words.js';
import { advanceOrder, clearWord, currentWord, restock } from './state.js';

export const LONG_WORD_BONUS = 15;
export const FOUNDRY_TILES = 2;

/** Coins a word of this length earns when it fills its order. */
export function coinsFor(length) {
  return length * 10 + (length >= 6 ? LONG_WORD_BONUS : 0);
}

/**
 * Why the word on the stick can or cannot be printed, as [ok, message, kind].
 * Every reason is spelled out on screen: the player always knows what is wrong.
 */
export function checkWord(state) {
  const word = currentWord(state);
  const order = state.order;
  if (word.length === 0) {
    return [false, `Set letters from your type case — this order needs a ${order.length}-letter ${order.category}.`, 'hint'];
  }
  if (word.length < order.length) {
    const lead = hasBookPrefix(word, order.category)
      ? `${word}… could be a${order.category === 'ANIMAL' ? 'n' : ''} ${order.category} — ${order.length - word.length} more letter${order.length - word.length === 1 ? '' : 's'} to go.`
      : `${word}… starts no ${order.category} in the order book — try another letter.`;
    return [false, lead, hasBookPrefix(word, order.category) ? 'hint' : 'bad'];
  }
  if (word.length > order.length) {
    return [false, `${word} is ${word.length} letters — this order needs exactly ${order.length}.`, 'bad'];
  }
  if (!isBookWord(word, order.category)) {
    return [false, `${word} is a fine word, but it is no ${order.category} in the order book — the book holds ${bookCount(order.category)} ${order.category} words.`, 'bad'];
  }
  return [true, `✓ ${word} is in the order book — press PRINT (or Enter)!`, 'good'];
}

/**
 * Print the word on the stick. On success the letters are consumed, the coins are paid,
 * fresh type arrives, and the next order comes in. On failure nothing is consumed and the
 * feedback says why. Returns true when an order was filled.
 */
export function printWord(state) {
  const [ok, message, kind] = checkWord(state);
  state.feedback = message;
  state.feedbackKind = kind;
  if (!ok) return false;
  const word = currentWord(state);
  const earned = coinsFor(word.length);
  state.coins += earned;
  state.printed.push({ word, category: state.order.category, coins: earned });
  if (!state.bestWord || word.length > state.bestWord.length) state.bestWord = word;
  // The type is set: the used tiles leave the case for good.
  const usedIds = new Set(state.word.map((tile) => tile.id));
  state.tray = state.tray.filter((tile) => !usedIds.has(tile.id));
  state.word = [];
  const fresh = restock(state, FOUNDRY_TILES);
  state.banner = `✓ PRINTED! ${word} · +${earned} coins · ${fresh} fresh tiles from the foundry`;
  advanceOrder(state);
  // The new order gets a fresh prompt; the old word's verdict must not linger.
  if (!state.over) refreshFeedback(state);
  return true;
}

/** Refresh the live feedback line after the stick changes (no print attempted). */
export function refreshFeedback(state) {
  const [, message, kind] = checkWord(state);
  state.feedback = message;
  state.feedbackKind = kind;
}

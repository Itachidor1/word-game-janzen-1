// The screenshot scenes behind ?shot=start|play|print|end. Each one plays the real rules
// forward from a fresh day, steered by a simple autopilot (take the longest word the tray can
// spell for the order, print it), so the frame is what a real day looks like and the same
// seed always gives the same frame.
import { formableWords } from './words.js';
import { createGame, endDay, passOrder, recase, startDay, takeLetter, tick } from './state.js';
import { printWord, refreshFeedback } from './scoring.js';

/** Fill the current order with the longest word the tray can spell for it. */
function autoFillOrder(state) {
  const order = state.order;
  const options = formableWords(order.category, order.length, state.tray)
    .sort((a, b) => b.length - a.length);
  if (options.length === 0) {
    if (state.recaseLeft > 0 && recase(state)) return autoFillOrder(state);
    if (state.passLeft > 0) return passOrder(state);
    return false;
  }
  for (const letter of options[0]) takeLetter(state, letter);
  return printWord(state);
}

/** Play the day forward until `orders` orders are filled (or the day ends). */
function playOrders(state, orders) {
  for (let i = 0; i < orders && !state.over; i += 1) {
    if (!autoFillOrder(state)) break;
    for (let s = 0; s < 12 && !state.over; s += 1) tick(state);
  }
  state.banner = '';
}

/**
 * Set `state` to the named scene (start, play, print or end; any other name is start).
 * The caller renders it and sets window.__shotReady.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'print' && name !== 'end') return state;
  startDay(state);
  if (name === 'play') {
    playOrders(state, 2);
    if (!state.over) {
      // A word half set on the stick, so the feedback and the empty slots show.
      const options = formableWords(state.order.category, state.order.length, state.tray);
      const word = options.sort((a, b) => b.length - a.length)[0];
      if (word) {
        for (const letter of word.slice(0, word.length - 2)) takeLetter(state, letter);
        refreshFeedback(state);
      }
      state.secondsLeft = 107;
    }
    return state;
  }
  if (name === 'print') {
    playOrders(state, 1);
    if (!state.over) {
      // Keep the PRINTED banner from the last print: it is the feedback the shot shows.
      const last = state.printed[state.printed.length - 1];
      if (last) state.banner = `✓ PRINTED! ${last.word} · +${last.coins} coins · fresh tiles from the foundry`;
      state.secondsLeft = 132;
    }
    return state;
  }
  // end: play the whole day out, then the report screen.
  playOrders(state, 6);
  let guard = 0;
  while (!state.over && guard < 200) {
    tick(state);
    guard += 1;
  }
  if (!state.over) endDay(state);
  return state;
}

export { createGame };

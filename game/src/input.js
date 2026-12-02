// Input: keyboard (A–Z to set a letter, Backspace to take one back, Enter to print,
// Escape to clear the stick) and the buttons on the play screen. Every action funnels
// through one handler, so keyboard and mouse can never disagree about the state.
import { clearWord, passOrder, recase, startDay, takeBackLetter, takeLetter } from './state.js';
import { printWord, refreshFeedback } from './scoring.js';
import { announce } from './render.js';

/** Wire the buttons and the keyboard to `state`; `repaint` re-renders after each action. */
export function createInput(state, repaint) {
  function after(keepBanner, message) {
    if (!keepBanner) state.banner = '';
    repaint();
    if (message) announce(message);
  }

  function setLetter(letter) {
    if (state.screen !== 'play' || state.over) return;
    if (!takeLetter(state, letter)) return;
    refreshFeedback(state);
    after();
  }

  function print() {
    if (state.screen !== 'play' || state.over) return;
    const filled = printWord(state);
    if (filled) {
      const last = state.printed[state.printed.length - 1];
      after(true, `Printed ${last.word} for ${last.coins} coins.`);
    } else {
      after(false, state.feedback);
    }
  }

  document.getElementById('startBtn').addEventListener('click', () => {
    startDay(state);
    state.banner = '';
    repaint();
    announce(`Day started. First order: a ${state.order.length}-letter ${state.order.category}.`);
  });

  document.getElementById('againBtn').addEventListener('click', () => {
    window.location.search = '';
    window.location.reload();
  });

  document.getElementById('printBtn').addEventListener('click', print);

  document.getElementById('clearBtn').addEventListener('click', () => {
    if (state.screen !== 'play') return;
    clearWord(state);
    refreshFeedback(state);
    after();
  });

  document.getElementById('recaseBtn').addEventListener('click', () => {
    if (state.screen !== 'play' || state.over) return;
    if (recase(state)) {
      refreshFeedback(state);
      after(null, 'Recased one tile for a fresh letter.');
    }
  });

  document.getElementById('passBtn').addEventListener('click', () => {
    if (state.screen !== 'play' || state.over) return;
    if (passOrder(state)) {
      refreshFeedback(state);
      after(null, `Passed. New order: a ${state.order.length}-letter ${state.order.category}.`);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen === 'title' && (event.code === 'Enter' || event.code === 'Space')) {
      event.preventDefault();
      document.getElementById('startBtn').click();
      return;
    }
    if (state.screen !== 'play' || state.over) return;
    if (/^Key[A-Z]$/.test(event.code)) {
      event.preventDefault();
      setLetter(event.code.slice(3));
    } else if (event.code === 'Backspace') {
      event.preventDefault();
      if (takeBackLetter(state)) {
        refreshFeedback(state);
        after();
      }
    } else if (event.code === 'Enter') {
      event.preventDefault();
      print();
    } else if (event.code === 'Escape') {
      event.preventDefault();
      clearWord(state);
      refreshFeedback(state);
      after();
    }
  });

  return { setLetter, print };
}

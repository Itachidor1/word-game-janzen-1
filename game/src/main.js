// Boot: one day, the clock, and the screens.
// ?seed=N fixes the day's orders and tiles. ?shot=start|play|print|end (with &seed=N) stages
// that scene instead of running the game, paints it, and sets window.__shotReady for a
// screenshot. No network, no sound, no storage: the whole game is the files under game/.
import { createGame, tick } from './state.js';
import { createInput } from './input.js';
import { announce, render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const state = createGame(seed);

let input;
function repaint() {
  render(state, (letter) => input.setLetter(letter));
}
input = createInput(state, repaint);

function runShot(name) {
  stageShot(name, state);
  repaint();
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}

function runGame() {
  repaint();
  announce('Typesetter. Press Enter or click Start the Day to begin.');
  // The day clock: one second at a time, paused while the tab is hidden.
  window.setInterval(() => {
    if (document.hidden || state.screen !== 'play' || state.over) return;
    tick(state);
    repaint();
    if (state.over) announce(`Day over. ${state.coins} coins, ${state.ordersDone} orders filled.`);
  }, 1000);
}

if (shot) runShot(shot);
else runGame();

// Rendering: the DOM is static in index.html; this module paints the live state onto it.
// Every number the player sees — clock, coins, orders, tiles, feedback — comes from here.
import { bookCount } from './words.js';
import { checkWord, coinsFor } from './scoring.js';
import { DAY_SECONDS, ORDERS_PER_DAY, currentWord, dayRating } from './state.js';

function $(id) {
  return document.getElementById(id);
}

function clockText(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** The order dots: ● filled, ○ open, for the six orders of the day. */
function dotsText(state) {
  let out = '';
  for (let i = 0; i < ORDERS_PER_DAY; i += 1) out += i < state.ordersDone ? '●' : '○';
  return out;
}

function renderTray(state, onTile) {
  const tray = $('tray');
  tray.textContent = '';
  for (const tile of state.tray) {
    const button = document.createElement('button');
    button.className = `tile${tile.used ? ' used' : ''}`;
    button.textContent = tile.letter;
    button.disabled = tile.used;
    button.setAttribute('aria-label', `letter ${tile.letter}`);
    button.addEventListener('click', () => onTile(tile.letter));
    tray.appendChild(button);
  }
}

function renderStick(state) {
  const stick = $('stick');
  stick.textContent = '';
  const word = state.word.map((tile) => tile.letter);
  const slots = Math.max(state.order.length, word.length);
  for (let i = 0; i < slots; i += 1) {
    const slot = document.createElement('div');
    slot.className = `slot${i < word.length ? '' : ' empty'}`;
    slot.textContent = word[i] ?? '';
    stick.appendChild(slot);
  }
}

function renderPrinted(state) {
  const list = $('printedList');
  list.textContent = '';
  if (state.printed.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Nothing off the press yet.';
    list.appendChild(li);
    return;
  }
  for (const item of state.printed) {
    const li = document.createElement('li');
    const word = document.createElement('b');
    word.textContent = item.word;
    li.appendChild(word);
    li.appendChild(document.createTextNode(` · ${item.category} `));
    const coins = document.createElement('span');
    coins.textContent = `+${item.coins}`;
    li.appendChild(coins);
    list.appendChild(li);
  }
}

function renderPlay(state, onTile) {
  $('clock').textContent = clockText(Math.max(0, state.secondsLeft));
  $('coins').textContent = String(state.coins);
  $('orders').textContent = `${state.ordersDone} / ${ORDERS_PER_DAY}`;
  $('orderNo').textContent = `ORDER № ${state.order.number}`;
  $('orderDots').textContent = dotsText(state);
  $('orderLength').textContent = String(state.order.length);
  $('orderCategory').textContent = state.order.category;
  $('orderBook').textContent = `The order book holds ${bookCount(state.order.category)} ${state.order.category} words.`;
  $('nextUp').textContent = state.nextOrder
    ? `Next up: a ${state.nextOrder.length}-letter ${state.nextOrder.category}`
    : 'Last order of the day.';
  renderStick(state);
  const feedback = $('feedback');
  feedback.textContent = state.feedback;
  feedback.className = `feedback ${state.feedbackKind}`;
  renderTray(state, onTile);
  renderPrinted(state);
  $('recaseLeft').textContent = String(state.recaseLeft);
  $('passLeft').textContent = String(state.passLeft);
  $('recaseBtn').disabled = state.recaseLeft <= 0;
  $('passBtn').disabled = state.passLeft <= 0;
  const banner = $('banner');
  if (state.banner) {
    banner.hidden = false;
    banner.textContent = state.banner;
  } else {
    banner.hidden = true;
  }
  // The PRINT button hints at the prize, but only when the word on the stick is printable.
  const word = currentWord(state);
  const [printable] = checkWord(state);
  $('printBtn').textContent = word.length > 0 && printable
    ? `⎙  PRINT “${word}” · +${coinsFor(word.length)}`
    : '⎙  PRINT';
}

function renderEnd(state) {
  $('endRating').textContent = dayRating(state.coins);
  $('endSummary').textContent =
    `You earned ${state.coins} coins and filled ${state.ordersDone} of ${ORDERS_PER_DAY} orders.`;
  $('endCoins').textContent = String(state.coins);
  $('endOrders').textContent = `${state.ordersDone} / ${ORDERS_PER_DAY}`;
  $('endBest').textContent = state.bestWord || '—';
  $('endTime').textContent = clockText(Math.max(0, state.secondsLeft));
  const list = $('endPrinted');
  list.textContent = '';
  if (state.printed.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No words made it off the press today.';
    list.appendChild(li);
    return;
  }
  for (const item of state.printed) {
    const li = document.createElement('li');
    const word = document.createElement('b');
    word.textContent = item.word;
    li.appendChild(word);
    li.appendChild(document.createTextNode(` · ${item.category} `));
    const coins = document.createElement('span');
    coins.textContent = `+${item.coins}`;
    li.appendChild(coins);
    list.appendChild(li);
  }
}

/** Show one screen and paint it. `onTile` is called with a letter when a tile is clicked. */
export function render(state, onTile) {
  $('screen-title').hidden = state.screen !== 'title';
  $('screen-play').hidden = state.screen !== 'play';
  $('screen-end').hidden = state.screen !== 'end';
  $('clock').textContent = clockText(Math.max(0, state.secondsLeft));
  $('coins').textContent = String(state.coins);
  $('orders').textContent = `${state.ordersDone} / ${ORDERS_PER_DAY}`;
  if (state.screen === 'play') renderPlay(state, onTile);
  else if (state.screen === 'end') renderEnd(state);
}

/** One line for screen readers about what just happened. */
export function announce(message) {
  $('status').textContent = message;
}

export { DAY_SECONDS };

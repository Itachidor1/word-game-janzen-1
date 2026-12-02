// The order book: every word a customer may order, grouped by what it is and how long it is.
// The print shop only sets words from this book, so a word is "valid" exactly when it is in the
// book under the order's category and length. Words are plain, common English, all capitals.
export const ORDER_BOOK = {
  ANIMAL: {
    3: ['CAT', 'DOG', 'FOX', 'OWL', 'BAT', 'PIG', 'COW', 'RAT', 'ANT', 'BEE', 'ELK', 'EMU', 'APE', 'EEL', 'HEN'],
    4: ['LION', 'BEAR', 'WOLF', 'DEER', 'GOAT', 'FROG', 'TOAD', 'CRAB', 'DUCK', 'SWAN', 'HAWK', 'CROW', 'MOLE', 'MULE', 'PUMA', 'LYNX', 'SEAL', 'MOTH'],
    5: ['TIGER', 'ZEBRA', 'HORSE', 'SHEEP', 'MOUSE', 'SNAKE', 'EAGLE', 'SHARK', 'WHALE', 'PANDA', 'KOALA', 'LLAMA', 'CAMEL', 'OTTER', 'ROBIN', 'GOOSE', 'GECKO'],
    6: ['MONKEY', 'JAGUAR', 'COUGAR', 'BEAVER', 'BADGER', 'DONKEY', 'TURKEY', 'PYTHON', 'COYOTE', 'WALRUS'],
    7: ['DOLPHIN', 'PENGUIN', 'GIRAFFE', 'BUFFALO', 'LEOPARD', 'CHEETAH', 'RACCOON', 'OSTRICH'],
  },
  FRUIT: {
    3: ['FIG'],
    4: ['PEAR', 'PLUM', 'KIWI', 'LIME', 'DATE'],
    5: ['APPLE', 'GRAPE', 'LEMON', 'MANGO', 'MELON', 'PEACH', 'BERRY', 'GUAVA'],
    6: ['BANANA', 'CHERRY', 'ORANGE', 'PAPAYA'],
    7: ['APRICOT', 'COCONUT'],
  },
  COLOUR: {
    3: ['RED'],
    4: ['BLUE', 'PINK', 'GOLD', 'GREY', 'GRAY', 'TEAL', 'ROSE'],
    5: ['GREEN', 'BLACK', 'WHITE', 'BROWN', 'CORAL', 'CREAM', 'IVORY', 'AMBER'],
    6: ['ORANGE', 'PURPLE', 'SILVER', 'VIOLET', 'MAROON', 'YELLOW', 'INDIGO'],
    7: ['MAGENTA', 'CRIMSON'],
  },
  FOOD: {
    3: ['PIE', 'EGG', 'HAM', 'JAM', 'TEA', 'SOY', 'RYE', 'OAT'],
    4: ['SOUP', 'RICE', 'CAKE', 'TACO', 'BEAN', 'CORN', 'PORK', 'BEEF', 'LAMB', 'FISH', 'MILK', 'SALT', 'SAGE', 'MINT'],
    5: ['BREAD', 'PASTA', 'PIZZA', 'HONEY', 'SUGAR', 'STEAK', 'BACON', 'CURRY', 'SALAD', 'BASIL'],
    6: ['CHEESE', 'PICKLE', 'BUTTER', 'CARROT', 'POTATO', 'TOMATO', 'GARLIC', 'NOODLE', 'BURGER', 'MUFFIN'],
    7: ['PANCAKE', 'POPCORN', 'SAUSAGE', 'CUPCAKE'],
  },
  PLACE: {
    3: ['INN', 'SPA', 'BAY', 'PUB', 'ZOO', 'GYM', 'LAB'],
    4: ['PARK', 'BANK', 'SHOP', 'FARM', 'PORT', 'TOWN', 'CITY', 'ISLE', 'CAVE', 'FORT', 'MALL', 'PIER', 'DOCK', 'LAKE', 'POND', 'HILL', 'ROAD'],
    5: ['BEACH', 'HOTEL', 'SCHOOL', 'FOREST', 'RIVER', 'OCEAN'],
    6: ['ISLAND', 'CASTLE', 'MARKET', 'BRIDGE', 'MUSEUM', 'CHURCH', 'VALLEY', 'DESERT', 'HARBOR', 'JUNGLE', 'MEADOW'],
    7: ['VILLAGE', 'AIRPORT', 'LIBRARY', 'THEATRE', 'STATION', 'KINGDOM'],
  },
  THING: {
    3: ['KEY', 'CUP', 'HAT', 'BOX', 'CAR', 'BED', 'PEN', 'FAN', 'MAP', 'BAG', 'BUS', 'CAP', 'JAR', 'NET', 'PIN', 'RUG', 'TOY'],
    4: ['BOOK', 'DESK', 'LAMP', 'DOOR', 'BELL', 'COAT', 'SHOE', 'SOCK', 'ROPE', 'ROCK', 'STAR', 'MOON', 'BOAT', 'KITE', 'DRUM'],
    5: ['CHAIR', 'TRAIN', 'GLOVE', 'TABLE', 'CLOCK', 'PHONE', 'PIANO', 'BRUSH'],
    6: ['GUITAR', 'CANDLE', 'SADDLE', 'ANCHOR', 'BOTTLE', 'PENCIL', 'MIRROR', 'LADDER', 'HAMMER', 'WALLET', 'CAMERA', 'ROCKET'],
    7: ['LANTERN', 'COMPASS', 'TRUMPET', 'DIAMOND', 'BALLOON', 'BICYCLE', 'STAPLER'],
  },
};

/** The categories, in the order the shop lists them. */
export const CATEGORIES = Object.keys(ORDER_BOOK);

/** Every length a category has words for. */
export function lengthsFor(category) {
  return Object.keys(ORDER_BOOK[category]).map(Number).sort((a, b) => a - b);
}

/** The words an order of this category and length may ask for. */
export function wordsFor(category, length) {
  return ORDER_BOOK[category][length] ?? [];
}

/** How many words the book holds for one category (shown on the order card). */
export function bookCount(category) {
  return lengthsFor(category).reduce((sum, length) => sum + wordsFor(category, length).length, 0);
}

/** True when `word` is in the book under this category (any length). */
export function isBookWord(word, category) {
  return lengthsFor(category).some((length) => wordsFor(category, length).includes(word));
}

/** True when some book word in this category starts with `prefix` (live typing feedback). */
export function hasBookPrefix(prefix, category) {
  if (prefix.length === 0) return true;
  return lengthsFor(category).some((length) => wordsFor(category, length).some((word) => word.startsWith(prefix)));
}

/** Every book word of this category and length the tray's letters can spell. */
export function formableWords(category, length, tray) {
  const counts = {};
  for (const tile of tray) counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  return wordsFor(category, length).filter((word) => {
    const need = {};
    for (const letter of word) need[letter] = (need[letter] ?? 0) + 1;
    return Object.keys(need).every((letter) => (counts[letter] ?? 0) >= need[letter]);
  });
}

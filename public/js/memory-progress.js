// When each memory card is due again, remembered in this browser.
const KEY = 'parleops.memory';

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

const cards = read();

export const getCard = (id) => cards[id];

export function saveCard(id, card) {
  cards[id] = card;
  try {
    localStorage.setItem(KEY, JSON.stringify(cards));
  } catch {
    // Private windows can refuse storage. The cards still work until reload.
  }
}

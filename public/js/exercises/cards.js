// Memory cards, one at a time. An item can set its own `ask` when a deck mixes kinds. A card you miss comes back at the end of the round.
import { french, h } from '../dom.js';
import { cardId, getCard, saveCard } from '../memory-progress.js';
import { readAloud } from '../read-aloud.js';
import { dayNumber, isDue, nextReview } from '../schedule.js';

const button = (text, onclick, lang) =>
  h('button', { type: 'button', class: 'button', lang, onclick }, text);

// Each kind of card has a front and the buttons under it.
// answer(knewIt, message) turns the card over.
const KINDS = {
  gender: ({ fr, en }) => {
    const [article, ...noun] = fr.split(' ');
    return {
      front: [french(noun.join(' '), 'card-word'), h('span', { class: 'en' }, en)],
      actions: (answer) =>
        ['un', 'une'].map((choice) =>
          button(
            choice,
            () => answer(choice === article, choice === article ? 'Correct.' : 'Not quite.'),
            'fr',
          ),
        ),
    };
  },
  phrase: ({ en }) => ({
    front: [
      h('span', { class: 'card-word' }, en),
      h('span', { class: 'en' }, 'Say it out loud first.'),
    ],
    actions: (answer) => [button('Show the French', () => answer())],
  }),
};

const inDays = (days) => (days === 1 ? 'tomorrow' : `in ${days} days`);

export function renderCards({ ask, items }) {
  const kindOf = (item) => item.ask ?? ask;
  const idOf = (item) => cardId(kindOf(item), item.fr);
  const today = dayNumber();
  const deck = h('div', { class: 'deck' });
  let queue = items.filter((item) => isDue(getCard(idOf(item)), today));
  let extraRound = false;

  // The buttons change with each step, so keep the keyboard on the new ones.
  const show = (...content) => {
    const hadFocus = deck.contains(document.activeElement);
    deck.replaceChildren(...content.flat());
    if (hadFocus) deck.querySelector('.fill-actions button')?.focus();
  };
  const actionRow = (...buttons) => h('div', { class: 'fill-actions' }, buttons);

  const rate = (item, knewIt) => {
    if (!extraRound) saveCard(idOf(item), nextReview(getCard(idOf(item)), knewIt, today));
    queue.shift();
    if (!knewIt) queue.push(item);
    showFront();
  };

  const showBack = (item, knewIt, message) => {
    const rated = knewIt !== undefined;
    show(
      h('p', { class: 'feedback', role: 'status' }, message ?? ''),
      h(
        'div',
        { class: 'example' },
        readAloud(item),
        h('div', {}, french(item.fr, 'card-word'), h('span', { class: 'en' }, item.en)),
      ),
      rated
        ? actionRow(button('Next', () => rate(item, knewIt)))
        : actionRow(
            button('I knew it', () => rate(item, true)),
            button('Not yet', () => rate(item, false)),
          ),
    );
  };

  const showDone = () => {
    const next = Math.min(...items.map((item) => getCard(idOf(item))?.due ?? today + 1));
    show(
      h('p', { role: 'status' }, `Done for today. The next card comes back ${inDays(next - today)}.`),
      actionRow(
        button('Practise them all again', () => {
          extraRound = true;
          queue = [...items];
          showFront();
        }),
      ),
    );
  };

  function showFront() {
    if (queue.length === 0) {
      showDone();
      return;
    }
    const [item] = queue;
    const { front, actions } = KINDS[kindOf(item)](item);
    show(
      h('p', { class: 'count' }, queue.length === 1 ? 'Last card' : `${queue.length} cards left`),
      h('p', { class: 'card-front' }, front),
      actionRow(...actions((knewIt, message) => showBack(item, knewIt, message))),
    );
  }

  showFront();
  return deck;
}

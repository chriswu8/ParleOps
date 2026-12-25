import { h } from '../dom.js';
import { renderCards } from '../exercises/cards.js';
import { cardId, getCard } from '../memory-progress.js';
import { dayNumber, isDue } from '../schedule.js';

// Every card the learner has met that is due, missed ones first. New cards wait in their unit.
export function dueCards(files, today = dayNumber()) {
  const found = new Map();
  for (const { exercises } of files) {
    for (const { type, ask, items } of exercises) {
      if (type !== 'cards') continue;
      for (const item of items) found.set(cardId(ask, item.fr), { ...item, ask });
    }
  }
  return [...found]
    .map(([id, item]) => ({ item, card: getCard(id) }))
    .filter(({ card }) => card && isDue(card, today))
    .sort((a, b) => a.card.box - b.card.box)
    .map(({ item }) => item);
}

export function renderReview(files) {
  const items = dueCards(files);
  return [
    h('h1', {}, 'Review'),
    ...(items.length > 0
      ? [
          h('p', { class: 'lead' }, 'Cards from all your units. Say each answer out loud before you look.'),
          renderCards({ items }),
          h('p', { class: 'actions' }, h('a', { class: 'button', href: '#/' }, 'Continue the lesson')),
        ]
      : [
          h(
            'p',
            { class: 'lead' },
            'Nothing is due today. Cards you answer in a Remember step come back here, just before you forget them.',
          ),
          h('p', {}, h('a', { class: 'button', href: '#/' }, 'Continue the lesson')),
        ]),
  ];
}

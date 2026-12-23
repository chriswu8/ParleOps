import { french, h } from '../dom.js';

function unitRow(unit) {
  const body = [
    h('span', { class: 'unit-number' }, String(unit.number)),
    h(
      'span',
      { class: 'unit-text' },
      french(unit.title, 'unit-title'),
      h('span', { class: 'unit-summary' }, unit.summary),
    ),
  ];
  return h(
    'li',
    {},
    unit.ready
      ? h('a', { class: 'unit-row', href: `#/${unit.id}/dialogue` }, body)
      : h('div', { class: 'unit-row is-planned' }, body, h('span', { class: 'tag' }, 'Planned')),
  );
}

export function renderHome(units) {
  return [
    h('h1', {}, 'French you can say out loud'),
    h(
      'p',
      { class: 'lead' },
      'Each unit has a dialogue, vocabulary, grammar notes, practice, writing and memory cards. ',
      'Press any speaker button, listen, then repeat.',
    ),
    h(
      'p',
      {},
      'Something does not make sense? ',
      h('a', { href: '#/articles' }, 'Read the supporting articles'),
      '.',
    ),
    h('ol', { class: 'unit-list' }, units.map(unitRow)),
  ];
}

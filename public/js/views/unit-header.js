import { french, h } from '../dom.js';

export function renderUnitHeader(unit, sections, activeId) {
  const links = Object.entries(sections).map(([id, { title }]) =>
    h(
      'a',
      { href: `#/${unit.id}/${id}`, 'aria-current': id === activeId ? 'page' : null },
      title,
    ),
  );
  return h(
    'div',
    { class: 'unit-header' },
    h('p', { class: 'unit-label' }, `Unit ${unit.number}`),
    h('h1', {}, french(unit.title)),
    h('p', { class: 'lead' }, unit.summary),
    h('nav', { class: 'tabs', 'aria-label': 'Unit sections' }, links),
  );
}

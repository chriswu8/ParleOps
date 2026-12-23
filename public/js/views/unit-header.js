import { french, h } from '../dom.js';
import { isDone, markDone } from '../progress.js';

export function renderUnitHeader(unit, sections, activeId) {
  const links = Object.entries(sections).map(([id, { title }]) => {
    const done = isDone(unit.id, id);
    return h(
      'li',
      { class: done ? 'is-done' : null },
      h(
        'a',
        {
          href: `#/${unit.id}/${id}`,
          'aria-current': id === activeId ? 'page' : null,
          'aria-label': done ? `${title}, finished` : null,
        },
        title,
      ),
    );
  });
  return h(
    'div',
    { class: 'unit-header' },
    h('p', { class: 'unit-label' }, h('a', { href: '#/course' }, 'Course'), `, Unit ${unit.number}`),
    h('h1', {}, french(unit.title)),
    h('p', { class: 'lead' }, unit.summary),
    h('nav', { 'aria-label': 'Steps in this unit' }, h('ol', { class: 'steps' }, links)),
  );
}

// The end of a step: mark it finished and go to the next one.
export function renderNextStep(unit, sections, activeId, nextUnit) {
  const ids = Object.keys(sections);
  const nextId = ids[ids.indexOf(activeId) + 1];
  const [href, text] = nextId
    ? [`#/${unit.id}/${nextId}`, `Next: ${sections[nextId].title}`]
    : nextUnit
      ? [`#/${nextUnit.id}/${ids[0]}`, `Next: Unit ${nextUnit.number}`]
      : ['#/course', 'Back to the course'];
  return h(
    'div',
    { class: 'next-step' },
    h('p', {}, 'Finished here? This step is then marked as done.'),
    h('a', { class: 'button is-main', href, onclick: () => markDone(unit.id, activeId) }, text),
  );
}

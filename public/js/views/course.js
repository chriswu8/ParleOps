import { french, h } from '../dom.js';
import { savedCards } from '../memory-progress.js';
import { hasStarted, isDone, isUnitDone, nextStep } from '../progress.js';
import { dayNumber, isDue } from '../schedule.js';

const link = (href, text, className = 'button') => h('a', { class: className, href }, text);

function continueCard(unit, step) {
  const started = hasStarted();
  return h(
    'section',
    { class: 'card is-panel course-card' },
    h('p', { class: 'course-note' }, `Unit ${unit.number}, ${step.title}`),
    h('h1', {}, french(unit.title)),
    h('p', { class: 'lead' }, unit.summary),
    link(step.href, started ? 'Continue' : 'Start speaking', 'button is-main'),
  );
}

function reviewCard() {
  const cards = savedCards();
  const today = dayNumber();
  const due = cards.filter((card) => isDue(card, today)).length;
  const [title, text] =
    due > 0
      ? [`${due} to review`, 'Words you missed come first. Words you know wait up to 30 days.']
      : cards.length > 0
        ? ['All caught up', 'Nothing is due today. Your cards come back when it is time.']
        : ['No cards yet', 'Cards you answer in a Remember step come back here, just before you forget them.'];
  return h(
    'section',
    { class: 'card course-card' },
    h('p', { class: 'course-note' }, 'From all your units'),
    h('h2', {}, title),
    h('p', { class: 'lead' }, text),
    due > 0 ? link('#/review', 'Review now') : null,
  );
}

function unitRow(unit, sectionIds, currentId) {
  const done = isUnitDone(unit.id, sectionIds);
  const current = unit.id === currentId;
  const state = done ? 'Finished' : current ? 'You are here' : unit.ready ? null : 'Planned';
  const body = [
    h('span', { class: 'stop', 'aria-hidden': 'true' }),
    h(
      'span',
      { class: 'unit-text' },
      h(
        'span',
        { class: 'unit-title' },
        h('span', { class: 'unit-number' }, String(unit.number)),
        ' ',
        french(unit.title),
      ),
      h('span', { class: 'unit-summary' }, unit.summary),
      state ? h('span', { class: 'unit-state' }, state) : null,
    ),
  ];
  return h(
    'li',
    { class: `unit${done ? ' is-done' : ''}${current ? ' is-current' : ''}` },
    unit.ready
      ? h('a', { class: 'unit-row', href: `#/${unit.id}/${sectionIds[0]}` }, body)
      : h('div', { class: 'unit-row' }, body),
  );
}

function stepRow(unit, [id, { title, about }], currentId) {
  const done = isDone(unit.id, id);
  return h(
    'li',
    { class: id === currentId ? 'is-current' : null },
    h(
      'a',
      { href: `#/${unit.id}/${id}` },
      h('span', {}, title),
      h('span', { class: 'count' }, done ? 'Done' : about),
    ),
  );
}

const lookUp = (href, title, text) =>
  h('li', {}, h('a', { href }, title), h('p', { class: 'setting' }, text));

export function renderCourse(units, sections) {
  const sectionIds = Object.keys(sections);
  const { unit, sectionId } = nextStep(units, sectionIds);
  const step = { title: sections[sectionId].title, href: `#/${unit.id}/${sectionId}` };
  return [
    h('div', { class: 'course-top' }, continueCard(unit, step), reviewCard()),
    h(
      'div',
      { class: 'course-body' },
      h(
        'div',
        { class: 'course-side' },
        h(
          'section',
          {},
          h('h2', {}, 'In this unit'),
          h(
            'ol',
            { class: 'step-list' },
            Object.entries(sections).map((section) => stepRow(unit, section, sectionId)),
          ),
        ),
        h(
          'section',
          {},
          h('h2', {}, 'Train your ear'),
          h(
            'ul',
            { class: 'look-up' },
            lookUp('#/ear', 'Tu or tout?', 'Two French vowels that sound alike in English'),
          ),
        ),
        h(
          'section',
          {},
          h('h2', {}, 'Look something up'),
          h(
            'ul',
            { class: 'look-up' },
            lookUp('#/expressions', 'Expressions', 'What they say and what they mean'),
            lookUp('#/articles', 'Supporting articles', 'Short answers when something does not make sense'),
          ),
        ),
      ),
      h(
        'section',
        {},
        h('h2', {}, 'All units'),
        h('ol', { class: 'course-line' }, units.map((item) => unitRow(item, sectionIds, unit.id))),
      ),
    ),
  ];
}

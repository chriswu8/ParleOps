import { h } from '../dom.js';
import { renderFill } from '../exercises/fill.js';
import { renderListen } from '../exercises/listen.js';
import { renderRepeat } from '../exercises/repeat.js';

const EXERCISES = { listen: renderListen, fill: renderFill, repeat: renderRepeat };

export function renderPractice({ exercises }) {
  return exercises.map(({ type, title, instructions, items }) =>
    h(
      'section',
      {},
      h('h2', {}, title),
      h('p', { class: 'setting' }, instructions),
      h('ol', { class: 'drills' }, items.map(EXERCISES[type])),
    ),
  );
}

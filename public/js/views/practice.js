import { h } from '../dom.js';
import { renderCards } from '../exercises/cards.js';
import { renderCopy } from '../exercises/copy.js';
import { renderFill } from '../exercises/fill.js';
import { renderGaps } from '../exercises/gaps.js';
import { renderListen } from '../exercises/listen.js';
import { renderRepeat } from '../exercises/repeat.js';
import { renderRewrite } from '../exercises/rewrite.js';
import { renderTableDrill } from '../exercises/table.js';

const EXERCISES = {
  listen: renderListen,
  fill: renderFill,
  repeat: renderRepeat,
  copy: renderCopy,
  gaps: renderGaps,
  rewrite: renderRewrite,
  table: renderTableDrill,
};

// Cards are shown one at a time. Every other type is a numbered list.
const renderItems = (exercise) =>
  exercise.type === 'cards'
    ? renderCards(exercise)
    : h('ol', { class: 'drills' }, exercise.items.map(EXERCISES[exercise.type]));

// The Practice, Writing and Memory pages are all lists of exercises.
export function renderPractice({ exercises }) {
  return exercises.map((exercise) =>
    h(
      'section',
      {},
      h('h2', {}, exercise.title),
      h('p', { class: 'setting' }, exercise.instructions),
      renderItems(exercise),
    ),
  );
}

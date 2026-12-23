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

// Speaking comes first. The other exercises keep the order of the file.
const speakingFirst = (exercises) => [
  ...exercises.filter(({ type }) => type === 'repeat'),
  ...exercises.filter(({ type }) => type !== 'repeat'),
];

// The Speak, Write and Remember steps are all lists of exercises.
export function renderPractice({ exercises }) {
  return speakingFirst(exercises).map((exercise) =>
    h(
      'section',
      { class: 'exercise' },
      h(
        'div',
        { class: 'exercise-intro' },
        h('h2', {}, exercise.title),
        h('p', { class: 'setting' }, exercise.instructions),
        exercise.type === 'repeat'
          ? h(
              'p',
              { class: 'setting' },
              'Or record yourself and compare. Your voice stays on this device, and the recording is gone when you leave the page.',
            )
          : null,
      ),
      renderItems(exercise),
    ),
  );
}

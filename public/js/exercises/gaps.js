// A short text with several gaps. Each gap is written as ___ in the prompt.
import { h } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { blankActions, createBlank } from './blanks.js';

export function renderGaps(item) {
  const parts = item.prompt.split('___');
  const blanks = item.answers.map((answer, index) =>
    createBlank(answer, `Gap ${index + 1}: ${item.hints[index]}`),
  );
  const result = h('ul', { class: 'examples', hidden: true }, exampleLine(item));
  const { actions, feedback, submit } = blankActions(blanks, {
    accents: item.accents,
    onDone: () => {
      result.hidden = false;
    },
  });
  const text = parts.map((part, index) => [
    part,
    blanks[index]?.input,
    blanks[index] ? h('span', { lang: 'en', class: 'hint' }, `(${item.hints[index]})`) : null,
  ]);
  return h(
    'li',
    { class: 'drill' },
    h('form', { onsubmit: submit }, h('p', { lang: 'fr', class: 'fr gaps' }, text), actions),
    feedback,
    result,
  );
}

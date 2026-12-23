// Rewrite a sentence with one change, such as a new subject or tense.
import { h, french } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { writeLine } from './write-line.js';

export function renderRewrite(item) {
  const result = h('ul', { class: 'examples', hidden: true }, exampleLine(item));
  const feedback = h('p', { class: 'feedback', role: 'status' });
  const form = writeLine({
    answers: [item.fr, ...(item.accept ?? [])],
    label: `Rewrite: ${item.from} ${item.change}`,
    skip: 'Show answer',
    accents: item.accents,
    onDone: (message) => {
      form.remove();
      feedback.textContent = message;
      result.hidden = false;
    },
  });
  return h(
    'li',
    { class: 'drill' },
    h('p', {}, french(item.from, 'fr')),
    h('p', { class: 'en' }, item.change),
    form,
    feedback,
    result,
  );
}

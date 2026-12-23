// Copy a sentence from the model, then write it again with only the English to help.
import { h } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { writeLine } from './write-line.js';

export function renderCopy(item) {
  const model = h('ul', { class: 'examples' }, exampleLine(item));
  const english = h('p', { class: 'en', hidden: true }, item.en);
  const feedback = h('p', { class: 'feedback', role: 'status' });

  const fromMemory = writeLine({
    answers: [item.fr],
    label: `Write in French: ${item.en}`,
    skip: 'Show answer',
    onDone: (message) => {
      fromMemory.remove();
      english.hidden = true;
      model.hidden = false;
      feedback.textContent = message;
    },
  });
  const copy = writeLine({
    answers: [item.fr],
    label: `Copy: ${item.fr}`,
    skip: 'I copied it on paper',
    onDone: (message) => {
      feedback.textContent = `${message} Now write it from memory.`.trim();
      model.hidden = true;
      english.hidden = false;
      copy.replaceWith(fromMemory);
      fromMemory.querySelector('textarea').focus();
    },
  });
  return h('li', { class: 'drill' }, model, english, feedback, copy);
}

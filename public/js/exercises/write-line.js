// A box to write one sentence in, with a Check button.
import { h } from '../dom.js';
import { checkSentence } from './check-sentence.js';

// skip is the label of the second button, for learners who write on paper.
// onDone(message) runs once the sentence is right or skipped.
export function writeLine({ answers, label, skip, accents, onDone }) {
  const input = h('textarea', {
    lang: 'fr',
    rows: '2',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    'aria-label': label,
    onkeydown: (event) => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      form.requestSubmit();
    },
  });
  const feedback = h('p', { class: 'feedback', role: 'status' });

  const check = (event) => {
    event.preventDefault();
    if (!input.value.trim()) return;
    const { outcome, answer, right } = checkSentence(input.value, answers);
    if (outcome === 'correct') onDone('Correct.');
    else if (outcome === 'accent' && accents) {
      feedback.textContent = 'The words are right. Now check the accents.';
    } else if (outcome === 'accent') onDone(`Correct. Watch the accents: ${answer}`);
    else if (right) feedback.textContent = `Good up to “${right}”. Check what comes next.`;
    else feedback.textContent = 'Not quite. Check the first word.';
  };

  const form = h(
    'form',
    { class: 'write', onsubmit: check },
    input,
    h(
      'span',
      { class: 'fill-actions' },
      h('button', { type: 'submit', class: 'button' }, 'Check'),
      h('button', { type: 'button', class: 'text-button', onclick: () => onDone('') }, skip),
    ),
    feedback,
  );
  return form;
}

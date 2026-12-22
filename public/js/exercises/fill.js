// Fill in the blank. The blank is written as ___ in the prompt.
import { h } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { checkAnswer } from './check-answer.js';

export function renderFill(item) {
  const [before, after] = item.prompt.split('___');
  const input = h('input', {
    type: 'text',
    lang: 'fr',
    size: String(Math.max(item.answer.length + 2, 6)),
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    'aria-label': `Missing word: ${item.hint}`,
  });
  const feedback = h('p', { class: 'feedback', role: 'status' });
  const result = h('ul', { class: 'examples', hidden: true }, exampleLine(item));

  const finish = (message) => {
    feedback.textContent = message;
    input.value = item.answer;
    input.disabled = true;
    actions.hidden = true;
    result.hidden = false;
  };
  const check = (event) => {
    event.preventDefault();
    if (!input.value.trim()) return;
    const outcome = checkAnswer(input.value, item.answer);
    if (outcome === 'correct') finish('Correct.');
    else if (outcome === 'accent') finish(`Correct. Watch the accents: ${item.answer}.`);
    else feedback.textContent = 'Not quite. Try again.';
  };

  const actions = h(
    'span',
    { class: 'fill-actions' },
    h('button', { type: 'submit', class: 'button' }, 'Check'),
    h(
      'button',
      {
        type: 'button',
        class: 'text-button',
        onclick: () => finish(`The answer is ${item.answer}.`),
      },
      'Show answer',
    ),
  );
  return h(
    'li',
    { class: 'drill' },
    h(
      'form',
      { class: 'fill', onsubmit: check },
      h('p', { lang: 'fr', class: 'fr' }, before, input, after),
      h('p', { class: 'en' }, item.hint),
      actions,
    ),
    feedback,
    result,
  );
}

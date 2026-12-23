// Several blanks that are checked together. Used by the texts and the tables.
import { h } from '../dom.js';
import { checkAnswer } from './check-answer.js';

export function createBlank(answer, label) {
  const input = h('input', {
    type: 'text',
    class: 'blank',
    lang: 'fr',
    size: String(Math.max(answer.length + 1, 5)),
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    'aria-label': label,
  });
  return { input, answer };
}

function fillIn({ input, answer }) {
  input.value = answer;
  input.disabled = true;
  input.classList.remove('is-wrong');
}

// Right answers are locked, so the learner only goes back to the others.
// When accents is true, a missing accent counts as a mistake.
export function blankActions(blanks, { accents = false, onDone } = {}) {
  const feedback = h('p', { class: 'feedback', role: 'status' });
  const finish = (message) => {
    feedback.textContent = message;
    actions.hidden = true;
    onDone?.();
  };

  const check = () => {
    const open = blanks.filter(({ input }) => !input.disabled);
    if (open.every(({ input }) => !input.value.trim())) return;
    for (const blank of open) {
      const { input, answer } = blank;
      const outcome = checkAnswer(input.value, answer);
      const right = outcome === 'correct' || (outcome === 'accent' && !accents);
      if (right) {
        fillIn(blank);
        input.classList.add('is-correct');
      } else {
        input.classList.toggle('is-wrong', input.value.trim() !== '');
      }
    }
    const left = blanks.filter(({ input }) => !input.disabled);
    if (left.length === 0) {
      finish('All correct.');
      return;
    }
    feedback.textContent = `${blanks.length - left.length} of ${blanks.length} correct. Try the others again.`;
    left[0].input.focus();
  };
  const showAll = () => {
    blanks.filter(({ input }) => !input.disabled).forEach(fillIn);
    finish('Here are the answers.');
  };

  const actions = h(
    'span',
    { class: 'fill-actions' },
    h('button', { type: 'submit', class: 'button' }, 'Check'),
    h('button', { type: 'button', class: 'text-button', onclick: showAll }, 'Show answers'),
  );
  const submit = (event) => {
    event.preventDefault();
    if (!actions.hidden) check();
  };
  return { actions, feedback, submit };
}

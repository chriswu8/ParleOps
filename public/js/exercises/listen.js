// Listen and identify: hear a sentence, then pick what was said.
import { h } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { playButton } from '../read-aloud.js';

export function renderListen(item) {
  const result = h('ul', { class: 'examples', hidden: true }, exampleLine(item));
  const feedback = h('p', { class: 'feedback', role: 'status' });
  const choices = item.choices.map((choice) =>
    h(
      'button',
      {
        type: 'button',
        class: 'choice',
        lang: item.choiceLang ?? 'fr',
        onclick: (event) => {
          const correct = choice === item.answer;
          event.currentTarget.classList.add(correct ? 'is-correct' : 'is-wrong');
          event.currentTarget.disabled = true;
          feedback.textContent = correct ? 'Correct.' : 'Not quite. Listen again.';
          if (!correct) return;
          choices.forEach((button) => (button.disabled = true));
          result.hidden = false;
        },
      },
      choice,
    ),
  );
  return h(
    'li',
    { class: 'drill' },
    playButton({
      label: 'Play the sentence',
      text: 'Listen',
      items: [item],
      className: 'button',
    }),
    h('div', { class: 'choices' }, choices),
    feedback,
    result,
  );
}

// Repeat after me: play the sentence, leave a gap to speak, play it again.
// The learner can also record the sentence and compare the two.
import { h } from '../dom.js';
import { frenchSentence } from '../french-sentence.js';
import { playButton, readAloud } from '../read-aloud.js';
import { sayIt } from '../say-it.js';

// Longer sentences need a longer pause to repeat.
const pauseFor = (text) => 1500 + text.length * 80;

export function renderRepeat(item) {
  const prompt = h('p', { class: 'feedback', role: 'status' });
  return h(
    'li',
    { class: 'drill' },
    h(
      'div',
      { class: 'repeat-line' },
      readAloud(item),
      h(
        'div',
        {},
        h('p', { lang: 'fr', class: 'fr' }, frenchSentence(item.fr)),
        h('p', { class: 'en' }, item.en),
        h('p', { class: 'tip' }, item.tip),
      ),
    ),
    h(
      'div',
      { class: 'repeat-actions' },
      playButton({
        label: `Repeat after me: ${item.fr}`,
        text: 'Repeat after me',
        items: [item, item],
        gap: pauseFor(item.fr),
        className: 'button',
        onItem: (index) => {
          prompt.textContent =
            index === 0 ? 'Listen, then say it in the pause.' : 'Compare with yours.';
        },
        onDone: () => {
          prompt.textContent = '';
        },
      }),
      sayIt(item, { note: false }),
    ),
    prompt,
  );
}

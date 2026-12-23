// The ear drill: hear a word, choose which of two it was, then say both.
import { french, h } from '../dom.js';
import { earSound, hardestPair, makeRound, ROUND } from '../ear-drill.js';
import { play } from '../player.js';
import { playButton } from '../read-aloud.js';
import { sayIt } from '../say-it.js';

const SIDES = ['front', 'back'];
const HOW = {
  front: ['Say *ee* and hold it.', 'Keep your tongue where it is, far forward.', 'Round your lips as if to whistle.'],
  back: ['Round your lips the same way.', 'Pull your tongue to the back of your mouth.', 'Say the vowel in *soup*, only shorter and tighter.'],
};

const line = (pair, side, voice) => ({ fr: pair[side].fr, clip: earSound(voice, pair[side]) });
const emphasis = (text) => text.split('*').map((part, i) => (i % 2 ? h('em', {}, part) : part));

function howTo(pair, side) {
  const word = pair[side];
  return h(
    'section',
    { class: 'mouth' },
    h(
      'div',
      { class: 'mouth-word' },
      playButton({ label: `Play ${word.fr}`, items: pair.voices.map((voice) => line(pair, side, voice)) }),
      h('h2', {}, french(word.fr)),
      h('span', { class: 'ipa count' }, `/${word.ipa}/`),
    ),
    h('ol', { class: 'mouth-steps' }, HOW[side].map((step) => h('li', {}, emphasis(step)))),
  );
}

function speakPair(pair) {
  const voice = pair.voices[0];
  return h(
    'div',
    { class: 'ear-speak' },
    SIDES.map((side) =>
      h(
        'section',
        {},
        h('h3', {}, french(pair[side].fr), h('span', { class: 'count' }, ` ${pair[side].en}`)),
        sayIt(line(pair, side, voice), { note: side === 'back' }),
      ),
    ),
  );
}

export function renderEar({ pairs }) {
  const deck = h('div', { class: 'deck ear-deck' });
  const speaking = h('section', { hidden: true });

  function finish(answers) {
    const right = answers.filter(({ correct }) => correct).length;
    const pair = hardestPair(answers);
    const target = pair ?? pairs[0];
    const again = h('button', { type: 'button', class: 'button', onclick: begin }, 'Another round');
    deck.replaceChildren(
      h('h2', {}, `${right} of ${ROUND} right`),
      h(
        'p',
        {},
        pair
          ? ['The hardest pair for you was ', french(pair.front.fr), ' and ', french(pair.back.fr), '. Now say both, below.']
          : 'You heard every one. Now say them yourself, below.',
      ),
      h('div', { class: 'choices' }, again),
    );
    speaking.replaceChildren(
      h('h2', {}, 'Now say them'),
      h('p', { class: 'lead' }, 'Record each word, then listen for the difference in your own voice.'),
      speakPair(target),
    );
    speaking.hidden = false;
    again.focus({ preventScroll: true });
  }

  function ask(round, index, answers) {
    const question = round[index];
    const { pair, side, voice } = question;
    const sound = line(pair, side, voice);
    const other = side === 'front' ? 'back' : 'front';
    const feedback = h('p', { class: 'feedback', role: 'status' });
    const after = h('div', { class: 'choices', hidden: true });
    const isLast = index === ROUND - 1;
    const next = h(
      'button',
      {
        type: 'button',
        class: 'button is-main',
        onclick: () => (isLast ? finish(answers) : ask(round, index + 1, answers)),
      },
      isLast ? 'See how you did' : 'Next word',
    );
    const buttons = SIDES.map((choice) =>
      h(
        'button',
        { type: 'button', class: 'choice ear-choice', onclick: () => answer(choice) },
        french(pair[choice].fr),
        h('span', { class: 'count' }, pair[choice].en),
      ),
    );

    function answer(choice) {
      const correct = choice === side;
      answers.push({ question, correct });
      buttons.forEach((button, i) => {
        button.disabled = true;
        if (SIDES[i] === side) button.classList.add('is-correct');
        else if (SIDES[i] === choice) button.classList.add('is-wrong');
      });
      feedback.replaceChildren(
        ...(correct
          ? ['Correct.']
          : ['It was ', french(pair[side].fr), side === 'front' ? ', with the tongue forward.' : ', with the tongue pulled back.']),
      );
      after.append(
        next,
        playButton({
          label: `Play ${pair[side].fr}, then ${pair[other].fr}`,
          text: 'Hear both',
          items: [sound, line(pair, other, voice)],
          className: 'button',
        }),
      );
      after.hidden = false;
      next.focus({ preventScroll: true });
    }

    deck.replaceChildren(
      h('p', { class: 'count' }, `${index + 1} of ${ROUND}`),
      playButton({ label: 'Play the word', text: 'Listen', items: [sound], className: 'button' }),
      h('div', { class: 'choices ear-choices' }, buttons),
      feedback,
      after,
    );
    if (index > 0) play([sound]).catch(() => {});
  }

  function begin() {
    speaking.hidden = true;
    speaking.replaceChildren();
    ask(makeRound(pairs), 0, []);
  }

  begin();
  return [
    h('h1', {}, french('Tu'), ' or ', french('tout'), '?'),
    h(
      'p',
      { class: 'lead' },
      'English has one vowel where French has two, so at first they can sound the same. Your lips do the same thing in both. Only your tongue moves.',
    ),
    h('div', { class: 'mouths' }, SIDES.map((side) => howTo(pairs[0], side))),
    h('h2', {}, 'Which word do you hear?'),
    h('p', { class: 'lead' }, 'Press Listen, then choose. The voice changes each time.'),
    deck,
    speaking,
  ];
}

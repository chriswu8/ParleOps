// The front page. Everything it shows is the real thing: the sounds play and the recorder works.
import { h, tiedFrench, withFrench } from '../dom.js';
import { compareMeanings } from '../explanations.js';
import { readAloud } from '../read-aloud.js';
import { sayIt } from '../say-it.js';

const FIRST_LINE = {
  fr: 'Comment allez-vous ?',
  ipa: 'kɔmɑ̃t‿alevu',
  say: 'koh-mah(n)-tah-lay-VOO',
  clip: 'clips/2095fe40845b.mp3',
  audio: 'audio/03.12/06.mp3',
  voice: 'female',
};

const SOUNDS = [
  ['tu, tout', '', 'A vowel English does not have', 'Your lips are round for both. Only your tongue moves.'],
  ['vin, vent, vont', '', 'Vowels through the nose', 'Three different words, and only the vowel changes.'],
  ['vous avez', 'vuz‿ave', 'Letters that wake up', 'The s in *vous* is silent. Before *avez* you say it, as a z.'],
  ['Je voudrais un café.', '', 'Rhythm', 'Say it in one breath, and let the last syllable carry the weight.'],
];

const MOMENTS = [
  ['Start without freezing', 'Say a sentence enough times and your mouth knows how it begins.'],
  ['Be understood the first time', 'Work on the sounds that change a word, so people hear the one you meant.'],
  ['Keep going', 'Practise words in groups, the way people say them, so a long answer stays steady.'],
];

const FIRST_LESSON = '#/unit-01/dialogue';
const button = (href, text, main) =>
  h('a', { class: main ? 'button is-main' : 'button', href }, text);

function strong(item) {
  const play = readAloud(item);
  play.classList.add('is-strong');
  return play;
}

const hero = () =>
  h(
    'section',
    { class: 'landing-hero band' },
    h('h1', {}, 'A French course you do out loud'),
    h(
      'div',
      {},
      h(
        'p',
        { class: 'lead' },
        'Hear a line, say it back, then listen to the two side by side. Every lesson is built around your voice.',
      ),
      h(
        'div',
        { class: 'actions' },
        button(FIRST_LESSON, 'Say your first line', true),
        button('#/course', 'See the course'),
      ),
    ),
  );

const tryIt = () =>
  h(
    'section',
    { class: 'band', 'aria-label': 'Try a line' },
    h(
      'div',
      { class: 'try-line' },
      h(
        'div',
        {},
        h('p', { class: 'try-note' }, 'Unit 1, line 3. Rachelle'),
        h('p', { lang: 'fr', class: 'try-fr' }, tiedFrench(FIRST_LINE.fr, FIRST_LINE.ipa)),
        h(
          'div',
          { class: 'try-sound' },
          strong(FIRST_LINE),
          h('p', {}, h('span', { class: 'ipa' }, `/${FIRST_LINE.ipa}/`), h('br'), FIRST_LINE.say),
        ),
      ),
      h(
        'div',
        { class: 'card' },
        sayIt(FIRST_LINE, { name: 'Rachelle', open: true }),
        h(
          'div',
          { class: 'try-tip' },
          h('h2', {}, 'Did your t reach the next word?'),
          h(
            'p',
            {},
            withFrench('The t in *comment* is usually silent. Before *allez* it wakes up and joins the vowel.'),
          ),
        ),
      ),
    ),
  );

const sounds = () =>
  h(
    'section',
    { class: 'band is-tall' },
    h('h2', {}, 'What your mouth will learn'),
    h(
      'p',
      { class: 'lead' },
      'Speaking lines come with a tip: what your mouth does, and what to listen for.',
    ),
    h(
      'ul',
      { class: 'sound-list' },
      SOUNDS.map(([fr, ipa, title, text]) =>
        h(
          'li',
          {},
          readAloud({ fr }),
          h('p', { lang: 'fr', class: 'sound-fr' }, tiedFrench(fr, ipa)),
          h('div', {}, h('h3', {}, title), h('p', {}, withFrench(text))),
        ),
      ),
    ),
  );

const moments = () =>
  h(
    'section',
    { class: 'is-panel-band' },
    h(
      'div',
      { class: 'band is-tall' },
      h('h2', {}, 'For whenever someone is listening'),
      h(
        'p',
        { class: 'lead' },
        'You know what you want to say. Now it has to come out clearly, with someone waiting for your answer. That is what you practise here. Where you use it is up to you.',
      ),
      h(
        'div',
        { class: 'moments' },
        MOMENTS.map(([title, text]) => h('div', {}, h('h3', {}, title), h('p', {}, text))),
      ),
    ),
  );

const meanings = () =>
  h(
    'section',
    { class: 'band is-tall know' },
    h(
      'div',
      {},
      h('h2', {}, 'Know what you are saying'),
      h(
        'p',
        { class: 'lead' },
        'It is easier to say a line with feeling when you know what it means. When the words say one thing and people mean another, you see both.',
      ),
      button('#/expressions/etre-aux-anges', 'Read the full entry'),
    ),
    h(
      'div',
      {},
      h(
        'div',
        { class: 'know-line' },
        h('p', { lang: 'fr', class: 'sound-fr' }, 'Elle est aux anges !'),
        strong({ fr: 'Elle est aux anges !' }),
      ),
      compareMeanings('She is at the angels', 'She’s over the moon!'),
    ),
  );

const closing = () =>
  h(
    'section',
    { class: 'band' },
    h(
      'div',
      { class: 'card closing' },
      h('h2', {}, 'Your first line takes one minute'),
      button(FIRST_LESSON, 'Say your first line', true),
    ),
  );

export const renderLanding = () => [hero(), tryIt(), sounds(), moments(), meanings(), closing()];

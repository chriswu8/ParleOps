import { h } from '../dom.js';
import { exampleLine, readAloud } from '../read-aloud.js';

function wordForm(form, inDialogue) {
  return h(
    'div',
    { class: 'word-form' },
    readAloud(form),
    h('span', { lang: 'fr', class: 'fr' }, form.fr),
    inDialogue ? h('span', { class: 'star', title: 'In the dialogue' }, '*') : null,
    form.gender ? h('span', { class: 'gender' }, form.gender) : null,
    h('span', { class: 'ipa' }, `/${form.ipa}/`),
    h('span', { class: 'say' }, form.say),
  );
}

function renderWord(word) {
  return h(
    'li',
    { class: 'word' },
    h(
      'div',
      { class: 'word-head' },
      word.forms.map((form) => wordForm(form, word.inDialogue)),
      h('p', { class: 'meaning' }, word.en),
    ),
    h('ul', { class: 'examples' }, word.examples.map(exampleLine)),
  );
}

export function renderVocabulary({ categories }) {
  return [
    h(
      'p',
      { class: 'setting' },
      'An asterisk (*) marks a word from the dialogue. In the simple spelling, ',
      'capitals show the syllable to lean on and (n) means the vowel goes through your nose.',
    ),
    ...categories.map(({ title, words }) =>
      h(
        'section',
        {},
        h('h2', {}, title),
        h('ul', { class: 'word-list' }, words.map(renderWord)),
      ),
    ),
  ];
}

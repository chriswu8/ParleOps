import { h } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { readAloud } from '../read-aloud.js';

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

function wordList(words) {
  return h('ul', { class: 'word-list' }, words.map(renderWord));
}

function renderCategory({ title, words }) {
  return h('section', {}, h('h2', {}, title), wordList(words));
}

// Extra categories stay closed, and their words are only built when one is opened.
function renderExtraCategory({ title, words }) {
  const details = h(
    'details',
    { class: 'more-words' },
    h('summary', {}, title, ' ', h('span', { class: 'count' }, `${words.length} words`)),
  );
  details.addEventListener('toggle', () => details.append(wordList(words)), { once: true });
  return details;
}

function renderExtraCategories(categories) {
  return h(
    'section',
    {},
    h('h2', {}, 'More words'),
    h('p', { class: 'setting' }, 'Open a group when you want to go further.'),
    categories.map(renderExtraCategory),
  );
}

export function renderVocabulary({ categories }) {
  const extra = categories.filter((category) => category.extra);
  return [
    h(
      'p',
      { class: 'setting' },
      'An asterisk (*) marks a word from the dialogue. In the simple spelling, ',
      'capitals show the syllable to lean on and (n) means the vowel goes through your nose.',
    ),
    ...categories.filter((category) => !category.extra).map(renderCategory),
    ...(extra.length > 0 ? [renderExtraCategories(extra)] : []),
  ];
}

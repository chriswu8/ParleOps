import { articleLinks } from '../articles.js';
import { h } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { explain, explanationFor, howItWorks, meaning } from '../explanations.js';
import { readAloud } from '../read-aloud.js';
import { itemId } from '../slug.js';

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

const wordId = ({ forms }) => itemId(forms[0].fr);

// An article already linked from the group is not linked again under each word.
function renderWord(word, groupArticles, targetId) {
  const id = wordId(word);
  const explanation = explanationFor(word.forms[0].fr);
  const examples = explanation.example
    ? [...word.examples, explanation.example]
    : word.examples;
  return h(
    'li',
    { class: 'word', id },
    h(
      'div',
      { class: 'word-head' },
      word.forms.map((form) => wordForm(form, word.inDialogue)),
      meaning(word.en, explanation),
    ),
    h(
      'div',
      { class: 'explanation' },
      explain(explanation),
      howItWorks(explanation, id === targetId),
    ),
    h('ul', { class: 'examples' }, examples.map(exampleLine)),
    articleLinks(explanation.articles?.filter((slug) => !groupArticles.includes(slug))),
  );
}

function groupContent({ words, articles = [] }, targetId) {
  return [
    articleLinks(articles),
    h('ul', { class: 'word-list' }, words.map((word) => renderWord(word, articles, targetId))),
  ].filter(Boolean);
}

function renderCategory(category, targetId) {
  return h('section', {}, h('h2', {}, category.title), groupContent(category, targetId));
}

// Extra categories stay closed, and their words are only built when one is opened.
// The one that holds the linked word starts open.
function renderExtraCategory(category, targetId) {
  const { title, words } = category;
  const details = h(
    'details',
    { class: 'more-words' },
    h('summary', {}, title, ' ', h('span', { class: 'count' }, `${words.length} words`)),
  );
  if (words.some((word) => wordId(word) === targetId)) {
    details.open = true;
    details.append(...groupContent(category, targetId));
  } else {
    details.addEventListener('toggle', () => details.append(...groupContent(category)), {
      once: true,
    });
  }
  return details;
}

function renderExtraCategories(categories, targetId) {
  return h(
    'section',
    {},
    h('h2', {}, 'More words'),
    h('p', { class: 'setting' }, 'Open a group when you want to go further.'),
    categories.map((category) => renderExtraCategory(category, targetId)),
  );
}

export function renderVocabulary({ categories }, targetId) {
  const extra = categories.filter((category) => category.extra);
  return [
    h(
      'p',
      { class: 'setting' },
      'An asterisk (*) marks a word from the dialogue. In the simple spelling, ',
      'capitals show the syllable to lean on and (n) means the vowel goes through your nose.',
    ),
    articleLinks(['reading-the-guide']) ?? '',
    ...categories
      .filter((category) => !category.extra)
      .map((category) => renderCategory(category, targetId)),
    ...(extra.length > 0 ? [renderExtraCategories(extra, targetId)] : []),
  ];
}

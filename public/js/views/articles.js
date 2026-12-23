import { h, withFrench } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { compareMeanings, mistake } from '../explanations.js';
import { lessonLink } from '../lesson-link.js';
import { renderTable } from './grammar.js';

const articleLink = ({ slug, title, summary }) =>
  h(
    'li',
    {},
    h(
      'a',
      { class: 'article-row', href: `#/articles/${slug}` },
      h('span', { class: 'article-title' }, title),
      h('span', { class: 'article-summary' }, summary),
    ),
  );

export function renderArticleList(articles) {
  const groups = [...new Set(articles.map(({ group }) => group))];
  return [
    h('h1', {}, 'Supporting articles'),
    h(
      'p',
      { class: 'lead' },
      `${articles.length} short articles. Each one explains a single idea that often `,
      'confuses beginners. Lessons and tips link to them when they help.',
    ),
    ...groups.map((group) =>
      h(
        'section',
        {},
        h('h2', {}, group),
        h('ul', { class: 'article-list' }, articles.filter((item) => item.group === group).map(articleLink)),
      ),
    ),
  ];
}

function example({ literal, ...item }) {
  const row = exampleLine(item);
  if (literal) {
    row.lastChild.append(h('span', { class: 'literal' }, `Word for word: “${literal}”`));
  }
  return row;
}

// Two pictures side by side: the French on the left, what it is about on the right.
function pictures({ literal, literalText, meaning, meaningText }) {
  const half = (picture, text) =>
    h(
      'div',
      { class: 'side' },
      h('span', { class: 'picture', 'aria-hidden': 'true' }, picture),
      h('span', {}, text),
    );
  return h('div', { class: 'compare' }, half(literal, literalText), half(meaning, meaningText));
}

// Each block of an article has one of these keys.
const BLOCKS = {
  text: (text) => h('p', {}, withFrench(text)),
  heading: (text) => h('h2', {}, text),
  list: (items) => h('ul', { class: 'bullets' }, items.map((item) => h('li', {}, withFrench(item)))),
  table: renderTable,
  examples: (items) => h('ul', { class: 'examples' }, items.map(example)),
  picture: pictures,
};

function renderBlock(block) {
  const [[type, value]] = Object.entries(block);
  return BLOCKS[type](value);
}

export function renderArticle(article, articles) {
  const related = articles.filter(
    ({ group, slug }) => group === article.group && slug !== article.slug,
  );
  return [
    h('p', { class: 'unit-label' }, h('a', { href: '#/articles' }, '← All articles')),
    h('h1', {}, article.title),
    h('p', { class: 'lead' }, article.summary),
    h('article', { class: 'article' }, article.body.map(renderBlock)),
    mistake(article.mistake),
    lessonLink(article.lesson),
    h('h2', {}, `More in “${article.group}”`),
    h('ul', { class: 'article-list' }, related.map(articleLink)),
  ];
}

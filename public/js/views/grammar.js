import { articleLinks } from '../articles.js';
import { h } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { itemId } from '../slug.js';

export function renderTable({ headers, rows }) {
  return h(
    'div',
    { class: 'table-wrap' },
    h(
      'table',
      {},
      h('thead', {}, h('tr', {}, headers.map((text) => h('th', { scope: 'col' }, text)))),
      h(
        'tbody',
        {},
        rows.map((cells) => h('tr', {}, cells.map((text) => h('td', {}, text)))),
      ),
    ),
  );
}

function renderPoint(point) {
  return h(
    'section',
    { class: 'point', id: itemId(point.title) },
    h(
      'div',
      {},
      h('h3', {}, point.title),
      point.body.map((text) => h('p', {}, text)),
      point.table ? renderTable(point.table) : null,
      articleLinks(point.articles),
    ),
    h('ul', { class: 'examples' }, point.examples.map(exampleLine)),
  );
}

export function renderGrammar({ grammar, expressions }) {
  return [
    h('h2', {}, 'Grammar'),
    ...grammar.map(renderPoint),
    h('h2', {}, 'Expression notes'),
    ...expressions.map(renderPoint),
  ];
}

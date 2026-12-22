import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slug } from '../public/js/slug.js';
import { readLessonFiles } from '../tools/lesson-files.mjs';

const files = await readLessonFiles();
const byName = new Map(files.map(({ name, data }) => [name.replaceAll('\\', '/'), data]));
const explanations = Object.entries(byName.get('explanations.json'));
const { articles } = byName.get('articles.json');
const slugs = new Set(articles.map((article) => article.slug));
const lessons = files.filter(({ name }) => /vocabulary|grammar/.test(name)).map(({ data }) => data);
const words = lessons
  .flatMap(({ categories = [] }) => categories)
  .flatMap((category) => category.words.map(({ forms }) => forms[0].fr));
const names = new Set(
  [...words, ...byName.get('expressions.json').expressions.map(({ fr }) => fr)].map(slug),
);

// Every list of article slugs, wherever it sits in the lesson files.
function* articleLists(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node.articles) && typeof node.articles[0] === 'string') yield node.articles;
  for (const child of Object.values(node)) yield* articleLists(child);
}

test('every explanation belongs to a word or an expression', () => {
  for (const [key, { headword }] of explanations) {
    assert.equal(key, slug(headword));
    assert.ok(names.has(key), key);
  }
});

test('every explanation has a meaning, and its parts are complete', () => {
  for (const [key, { meaning, words: parts = [], scene, example }] of explanations) {
    assert.ok(meaning, key);
    for (const { word, en } of parts) assert.ok(word && en, key);
    if (scene) assert.ok(scene.situation && scene.why && scene.lines.length >= 2, key);
    if (example) assert.ok(example.fr && example.en, key);
  }
});

test('every article link points to an article', () => {
  for (const { name, data } of files) {
    for (const list of articleLists(data)) {
      for (const item of list) assert.ok(slugs.has(item), `${name}: ${item}`);
    }
  }
});

test('every article is complete and its tables are regular', () => {
  assert.equal(slugs.size, articles.length);
  for (const { slug: id, title, summary, group, mistake, lesson, body } of articles) {
    assert.ok(title && summary && group && mistake && lesson, id);
    for (const { table } of body) {
      table?.rows.forEach((row) => assert.equal(row.length, table.headers.length, id));
    }
  }
});

test('every article links to a lesson that exists', () => {
  for (const { slug: id, lesson } of articles) {
    const [unit, section, item] = lesson.split('/');
    const data = byName.get(`${unit}/${section}.json`);
    const titles =
      section === 'vocabulary'
        ? data.categories.flatMap((category) => category.words.map(({ forms }) => forms[0].fr))
        : [...data.grammar, ...data.expressions].map(({ title }) => title);
    assert.ok(titles.some((title) => slug(title) === item), `${id}: ${lesson}`);
  }
});

test('every French mark that opens also closes', () => {
  const check = (node) => {
    if (typeof node === 'string') assert.equal(node.split('*').length % 2, 1, node);
    else if (node && typeof node === 'object') Object.values(node).forEach(check);
  };
  check(byName.get('explanations.json'));
  check(byName.get('articles.json'));
});

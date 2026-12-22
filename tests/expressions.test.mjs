import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMatcher } from '../public/js/expression-matcher.js';
import { slug } from '../public/js/slug.js';
import { readLessonFiles } from '../tools/lesson-files.mjs';

const files = await readLessonFiles();
const byName = new Map(files.map(({ name, data }) => [name.replaceAll('\\', '/'), data]));
const list = byName.get('expressions.json');
const split = createMatcher(list);
const found = (sentence) =>
  split(sentence)
    .filter(({ expression }) => expression)
    .map(({ text, expression }) => [text, expression.fr]);

test('an expression is found in any form of its verb', () => {
  assert.deepEqual(found('J’ai très faim.'), [['ai très faim', 'avoir faim']]);
  assert.deepEqual(found('Il n’a pas de chance.'), [['a pas de chance', 'avoir de la chance']]);
});

test('an expression can start the sentence or end in an apostrophe', () => {
  assert.deepEqual(found('Bien qu’il soit tard, je lis.'), [['Bien qu’', 'bien que']]);
});

test('part of a longer word is not an expression', () => {
  assert.deepEqual(found('Il a beaucoup de livres.'), []);
});

test('splitting a sentence keeps every letter', () => {
  const sentence = 'Tout à coup, il pleut des cordes !';
  assert.equal(split(sentence).map(({ text }) => text).join(''), sentence);
});

test('every expression has a meaning and two examples', () => {
  for (const { fr, en, examples } of list.expressions) {
    assert.ok(en, fr);
    assert.equal(examples.length, 2, fr);
  }
});

test('every lesson link points to a word or note that exists', () => {
  for (const { fr, lesson } of list.expressions) {
    if (!lesson) continue;
    const [unit, section, item] = lesson.split('/');
    const data = byName.get(`${unit}/${section}.json`);
    const names =
      section === 'vocabulary'
        ? data.categories.flatMap(({ words }) => words.map(({ forms }) => forms[0].fr))
        : [...data.grammar, ...data.expressions].map(({ title }) => title);
    assert.ok(names.some((name) => slug(name) === item), `${fr}: ${lesson}`);
  }
});

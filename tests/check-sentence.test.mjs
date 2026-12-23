import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkSentence } from '../public/js/exercises/check-sentence.js';

test('punctuation, capitals and no-break spaces do not count', () => {
  assert.equal(checkSentence('où es-tu', ['Où\u00a0es-tu\u00a0?']).outcome, 'correct');
});

test('missing accents are reported, and oe is accepted for œ', () => {
  assert.equal(checkSentence('ma soeur est la', ['Ma sœur est là.']).outcome, 'accent');
});

test('a mistake keeps the words that are right before it', () => {
  const result = checkSentence('Nous sommes à le parc', ['Nous sommes au parc.']);
  assert.deepEqual([result.outcome, result.right], ['wrong', 'Nous sommes']);
});

test('extra words are a mistake', () => {
  assert.equal(checkSentence('Il pleut ici', ['Il pleut.']).outcome, 'wrong');
});

test('any accepted answer is correct', () => {
  assert.equal(checkSentence('Je suis prête', ['Je suis prêt.', 'Je suis prête.']).outcome, 'correct');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkAnswer } from '../public/js/exercises/check-answer.js';

test('ignores case, outer spaces and apostrophe style', () => {
  assert.equal(checkAnswer(" M'appelle ", 'm’appelle'), 'correct');
});

test('reports a missing accent separately', () => {
  assert.equal(checkAnswer('etes', 'êtes'), 'accent');
});

test('rejects a different word', () => {
  assert.equal(checkAnswer('es', 'êtes'), 'wrong');
});

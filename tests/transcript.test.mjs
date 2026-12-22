import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeFrench,
  parseTranscript,
  toAudioPath,
  toSourcePath,
} from '../tools/transcript.mjs';

test('spacing, case and apostrophe style do not affect matching', () => {
  assert.equal(normalizeFrench('D’où êtes-vous ?'), normalizeFrench("d'où êtes-vous?"));
});

test('a question does not match the same words as a statement', () => {
  assert.notEqual(normalizeFrench('Il est ici ?'), normalizeFrench('Il est ici.'));
});

test('a transcript entry maps to an app path and back to its source file', () => {
  const index = parseTranscript('EXERCISE 3.13\n01 answer: Je vais bien, merci.\n');
  const path = toAudioPath(index.get(normalizeFrench('Je vais bien, merci.')));
  assert.equal(path, 'audio/03.13/01-answer.mp3');
  assert.equal(toSourcePath(path), 'Chapter 03/Exercise 03.13/01 answer.mp3');
});

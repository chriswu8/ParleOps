import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitLiaisons } from '../public/js/liaison.js';

const tied = (text, ipa) =>
  splitLiaisons(text, ipa).filter((part) => part.tied).map((part) => part.text);

test('ties the last letter of a word to the first letter of the next', () => {
  assert.deepEqual(splitLiaisons('Comment allez-vous', 'kɔmɑ̃t‿alevu'), [
    { text: 'Commen' },
    { text: 't a', tied: true },
    { text: 'llez-vous' },
  ]);
  assert.deepEqual(tied('je vous en prie', 'ʒə vuz‿ɑ̃ pʁi'), ['s e']);
});

test('finds two liaisons in one group of words', () => {
  assert.deepEqual(tied('C’est un ami', 'sɛt‿ɛ̃n‿ami'), ['t u', 'n a']);
});

test('ignores the space before a question mark', () => {
  assert.deepEqual(tied('Comment allez-vous ?', 'kɔmɑ̃t‿alevu'), ['t a']);
});

test('ties a one-letter word only once', () => {
  assert.deepEqual(tied('Il y a', 'il‿ij‿a'), ['l y']);
});

test('leaves the text alone when it cannot match the sounds', () => {
  assert.deepEqual(splitLiaisons('madame', 'madam'), [{ text: 'madame' }]);
  assert.deepEqual(splitLiaisons('ami', 'mɔ̃n‿ami'), [{ text: 'ami' }]);
});

test('never loses a letter', () => {
  for (const [text, ipa] of [
    ['Il y a', 'il‿ij‿a'],
    ['Quelle heure est-il', 'kɛl‿œʁ‿ɛtil'],
    ['quand est-ce que', 'kɑ̃t‿ɛskə'],
  ]) {
    assert.equal(splitLiaisons(text, ipa).map((part) => part.text).join(''), text);
  }
});

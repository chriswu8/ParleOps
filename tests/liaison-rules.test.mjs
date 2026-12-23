import assert from 'node:assert/strict';
import { test } from 'node:test';
import { requiredLiaisons, splitWords } from '../tools/liaison-rules.mjs';

const links = (text) => {
  const words = splitWords(text);
  return requiredLiaisons(text).map(
    ({ left, right, sound }) => `${words[left].text} ${sound} ${words[right].text}`,
  );
};

test('finds the liaisons that everyone makes', () => {
  for (const [text, expected] of [
    ['Comment allez-vous ?', ['Comment t allez']],
    ['les amis', ['les z amis']],
    ['Ils ont deux enfants.', ['Ils z ont', 'deux z enfants']],
    ['C’est un ami.', ['C’est t un', 'un n ami']],
    ['On en a assez.', ['On n en', 'en n a']],
    ['Quand il arrive', ['Quand t il']],
    ['Quelle heure est-il ?', ['est t il']],
    ['Allons-y !', ['Allons z y']],
    ['Prends-en un.', ['Prends z en']],
    ['les États-Unis', ['les z États', 'États z Unis']],
    ['de temps en temps', ['temps z en']],
    ['Je peux vous aider ?', ['vous z aider']],
    ['un grand homme', ['grand t homme']],
    ['Il a neuf ans.', ['neuf v ans']],
  ]) {
    assert.deepEqual(links(text), expected, text);
  }
});

test('changes the vowel in bon ami and Moyen Âge', () => {
  assert.deepEqual(links('Bon appétit !'), ['Bon N appétit']);
  assert.deepEqual(links('le Moyen Âge'), ['Moyen N Âge']);
});

test('makes no liaison where French forbids it', () => {
  for (const text of [
    'les haricots',
    'les héros',
    'un héros',
    'Il est onze heures.',
    'Marc et Inès',
    'Allez-vous en ville ?',
    'Donnez-les à Marie.',
    'Avez-vous un chien ?',
    'Le train est parti, et il pleut.',
    'Il vient chez nous à midi.',
    'Comment, allez-vous partir ?',
    'un yaourt',
  ]) {
    assert.deepEqual(links(text), [], text);
  }
});

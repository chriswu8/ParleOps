import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickVoice, voiceGender } from '../public/js/voices.js';

const voice = (name, lang) => ({ name, lang });
const denise = voice('Microsoft Denise Online (Natural) - French (France)', 'fr-FR');
const henri = voice('Microsoft Henri Online (Natural) - French (France)', 'fr-FR');
const sylvie = voice('Microsoft Sylvie Online (Natural) - French (Canada)', 'fr-CA');
const antoine = voice('Microsoft Antoine Online (Natural) - French (Canada)', 'fr-CA');
const david = voice('Microsoft David - English (United States)', 'en-US');

test('knows the gender of common French voices', () => {
  assert.equal(voiceGender(henri), 'male');
  assert.equal(voiceGender(denise), 'female');
  assert.equal(voiceGender({ name: 'Microsoft RemyMultilingual Online (Natural)' }), 'male');
  assert.equal(voiceGender({ name: 'Aurélie' }), 'female');
  assert.equal(voiceGender({ name: 'Google français' }), 'female');
  assert.equal(voiceGender({ name: 'Google français 3' }), 'male');
  assert.equal(voiceGender({ name: 'Pauline' }), 'unknown');
});

test('picks the right gender in the chosen accent', () => {
  const voices = [david, denise, sylvie, henri, antoine];
  assert.equal(pickVoice(voices, 'fr-FR', 'male'), henri);
  assert.equal(pickVoice(voices, 'fr-CA', 'male'), antoine);
  assert.equal(pickVoice(voices, 'fr-CA', 'female'), sylvie);
});

test('puts the gender before the accent', () => {
  assert.equal(pickVoice([sylvie, henri], 'fr-CA', 'male'), henri);
});

test('falls back to any French voice, never to another language', () => {
  assert.equal(pickVoice([david, denise], 'fr-CA', 'male'), denise);
  assert.equal(pickVoice([david], 'fr-FR', 'male'), undefined);
});

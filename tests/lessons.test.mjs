import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frenchItems, readLessonFiles } from '../tools/lesson-files.mjs';
import { toSourcePath } from '../tools/transcript.mjs';

const files = await readLessonFiles();
const byName = new Map(files.map(({ name, data }) => [name.replaceAll('\\', '/'), data]));
const readyUnits = byName.get('units.json').units.filter(({ ready }) => ready);

test('every ready unit has its four sections', () => {
  for (const { id } of readyUnits) {
    for (const section of ['dialogue', 'vocabulary', 'grammar', 'practice']) {
      assert.ok(byName.has(`${id}/${section}.json`), `${id}/${section}.json is missing`);
    }
  }
});

test('every audio path points to a recording name', () => {
  for (const { data } of files) {
    for (const { audio } of frenchItems(data)) if (audio) toSourcePath(audio);
  }
});

for (const { id } of readyUnits) {
  test(`${id}: every speaker has a male or female voice`, () => {
    const { speakers, lines } = byName.get(`${id}/dialogue.json`);
    for (const { speaker } of lines) {
      assert.ok(['male', 'female'].includes(speakers[speaker]), speaker);
    }
  });

  test(`${id}: every word has a pronunciation and 2 or 3 examples`, () => {
    for (const { words } of byName.get(`${id}/vocabulary.json`).categories) {
      for (const { forms, en, examples } of words) {
        const name = forms[0].fr;
        assert.ok(en, name);
        assert.ok(forms.every(({ ipa, say }) => ipa && say), name);
        assert.ok(examples.length >= 2 && examples.length <= 3, name);
      }
    }
  });

  test(`${id}: every exercise can be answered`, () => {
    for (const { type, items } of byName.get(`${id}/practice.json`).exercises) {
      for (const item of items) {
        if (type === 'listen') assert.ok(item.choices.includes(item.answer), item.fr);
        if (type === 'fill') {
          assert.equal(item.prompt.replace('___', item.answer), item.fr);
        }
      }
    }
  });
}

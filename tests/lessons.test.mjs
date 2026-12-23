import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frenchItems, readLessonFiles } from '../tools/lesson-files.mjs';
import { toSourcePath } from '../tools/transcript.mjs';

const files = await readLessonFiles();
const byName = new Map(files.map(({ name, data }) => [name.replaceAll('\\', '/'), data]));
const readyUnits = byName.get('units.json').units.filter(({ ready }) => ready);

test('every ready unit has all its sections', () => {
  for (const { id } of readyUnits) {
    for (const section of ['dialogue', 'vocabulary', 'grammar', 'practice', 'writing', 'memory']) {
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

  test(`${id}: every writing exercise can be answered and is new`, () => {
    const spoken = new Set(byName.get(`${id}/dialogue.json`).lines.map(({ fr }) => fr));
    for (const { type, items } of byName.get(`${id}/writing.json`).exercises) {
      for (const item of items) {
        assert.ok(item.fr && item.en, item.fr);
        assert.ok(!spoken.has(item.fr), `${item.fr} is in the dialogue`);
        if (type === 'rewrite') assert.ok(item.change && item.from !== item.fr, item.fr);
        if (type === 'gaps') {
          assert.equal(item.hints.length, item.answers.length);
          const filled = item.answers.reduce((text, word) => text.replace('___', word), item.prompt);
          assert.equal(filled, item.fr);
        }
      }
    }
  });

  test(`${id}: every memory exercise can be answered`, () => {
    for (const { type, ask, items } of byName.get(`${id}/memory.json`).exercises) {
      for (const item of items) {
        assert.ok(item.en, item.title ?? item.fr);
        if (ask === 'gender') assert.match(item.fr, /^une? /);
        if (type === 'table') assert.ok(item.rows.every((row) => row.length === 2 && row[1]));
        if (type === 'fill') assert.equal(item.prompt.replace('___', item.answer), item.fr);
      }
    }
  });
}

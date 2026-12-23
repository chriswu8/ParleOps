import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { clipKey, readClips, withVoices } from '../tools/clips.mjs';
import { readLessonFiles } from '../tools/lesson-files.mjs';
import { requiredLiaisons } from '../tools/liaison-rules.mjs';

const HOW = 'run tools/make-clips.py, then tools/link-clips.mjs';
const files = await readLessonFiles();
const clips = await readClips();
const byKey = new Map(clips.map((clip) => [clipKey(clip), clip]));
const SOUNDS = { N: 'n', r: 'ʁ' };

test('every line that needs a liaison plays a clip made for it', () => {
  for (const { name, data } of files) {
    for (const { item, voice } of withVoices(data)) {
      const needed = requiredLiaisons(item.fr).length > 0;
      const clip = byKey.get(clipKey({ fr: item.fr, voice }));
      assert.equal(item.clip, needed ? `clips/${clip?.file}` : undefined, `${name}: ${item.fr} (${HOW})`);
    }
  }
});

test('every clip was made with all its liaisons', () => {
  for (const { fr, sounds } of clips) {
    const made = [...sounds.matchAll(/(.)‿/gu)].map(([, sound]) => sound);
    const needed = requiredLiaisons(fr).map(({ sound }) => SOUNDS[sound] ?? sound);
    assert.deepEqual(made, needed, `${fr} ${sounds}`);
  }
});

test('the clips folder holds exactly the clips in the list', async () => {
  const folder = new URL('../public/clips/', import.meta.url);
  const found = (await readdir(folder)).filter((name) => name.endsWith('.mp3')).sort();
  assert.deepEqual(found, clips.map(({ file }) => file).sort());
});

// These end in a consonant that is always said, so any voice joins them to the next word.
const ALWAYS_SAID = /^(une|tarte|cet|huit|trente|jeune) /;

test('a liaison in the written guide is in the clip too', () => {
  const linked = /([ztnv])‿/g;
  for (const { data } of files) {
    for (const { item, voice } of withVoices(data)) {
      const guides = [...(item.guide ?? []), ...(item.ipa ? [{ word: item.fr, ipa: item.ipa }] : [])].filter(
        ({ word }) => !ALWAYS_SAID.test(word),
      );
      const written = guides.flatMap(({ ipa }) => [...ipa.matchAll(linked)].map(([, sound]) => sound));
      const clip = byKey.get(clipKey({ fr: item.fr, voice }));
      for (const sound of written) {
        assert.ok(clip, `${item.fr} is written with a liaison but has no clip (${HOW})`);
        assert.ok(clip.sounds.includes(`${sound}‿`), `${item.fr}: ${clip.sounds} has no ${sound}`);
      }
    }
  }
});

test('the front page plays the clip for its first line', async () => {
  const page = await readFile(new URL('../public/js/views/landing.js', import.meta.url), 'utf8');
  const path = page.match(/clip: '(.+)'/)[1];
  assert.equal(path, `clips/${byKey.get('female|Comment allez-vous ?').file}`);
  await access(new URL(`../public/${path}`, import.meta.url));
});

// Adds a "clip" path to every lesson line that needs a liaison.
// Run it after make-clips.py. Usage: node tools/link-clips.mjs
import { writeFile } from 'node:fs/promises';
import { clipKey, readClips, withVoices } from './clips.mjs';
import { readLessonFiles } from './lesson-files.mjs';

const clips = new Map((await readClips()).map((clip) => [clipKey(clip), clip]));
let linked = 0;
for (const { path, data } of await readLessonFiles()) {
  const before = JSON.stringify(data);
  for (const { item, voice } of withVoices(data)) {
    const clip = clips.get(clipKey({ fr: item.fr, voice }));
    if (clip) {
      item.clip = `clips/${clip.file}`;
      linked += 1;
    } else {
      delete item.clip;
    }
  }
  if (JSON.stringify(data) !== before) await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
}
console.log(`${linked} lines have a clip`);

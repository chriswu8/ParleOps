// Adds an "audio" path to every lesson sentence that has a recording.
// Usage: node tools/link-audio.mjs "<path to Voice Recordings>"
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { frenchItems, readLessonFiles } from './lesson-files.mjs';
import { normalizeFrench, parseTranscript, toAudioPath } from './transcript.mjs';

const source = process.argv[2];
if (!source) {
  console.error('Usage: node tools/link-audio.mjs "<path to Voice Recordings>"');
  process.exit(1);
}

const index = parseTranscript(await readFile(join(source, 'Transcript.txt'), 'utf8'));
for (const { name, path, data } of await readLessonFiles()) {
  let linked = 0;
  let total = 0;
  for (const item of frenchItems(data)) {
    total += 1;
    const recording = index.get(normalizeFrench(item.fr));
    if (recording) {
      item.audio = toAudioPath(recording);
      linked += 1;
    } else {
      delete item.audio;
    }
  }
  if (total === 0) continue;
  await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`${name}: ${linked} of ${total} have a recording`);
}

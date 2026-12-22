// Copies only the recordings that the lessons use into public/audio.
// Usage: node tools/sync-audio.mjs "<path to Voice Recordings>"
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { frenchItems, PUBLIC_DIR, readLessonFiles } from './lesson-files.mjs';
import { toSourcePath } from './transcript.mjs';

const source = process.argv[2];
if (!source) {
  console.error('Usage: node tools/sync-audio.mjs "<path to Voice Recordings>"');
  process.exit(1);
}

const paths = new Set();
for (const { data } of await readLessonFiles()) {
  for (const { audio } of frenchItems(data)) if (audio) paths.add(audio);
}
for (const path of paths) {
  const target = join(PUBLIC_DIR, path);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join(source, toSourcePath(path)), target);
}
console.log(`Copied ${paths.size} recordings to public/audio`);

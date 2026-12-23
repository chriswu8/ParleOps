// Prints every French line that needs a liaison, with the voice that says it, as JSON.
// tools/make-clips.py reads this. Usage: node tools/liaison-lines.mjs
import { fileURLToPath } from 'node:url';
import { clipVoice, withVoices } from './clips.mjs';
import { readLessonFiles } from './lesson-files.mjs';
import { requiredLiaisons, splitWords } from './liaison-rules.mjs';

export async function liaisonLines() {
  const found = new Map();
  for (const { data } of await readLessonFiles()) {
    for (const { item, voice } of withVoices(data)) {
      const liaisons = requiredLiaisons(item.fr);
      if (liaisons.length === 0) continue;
      const line = { fr: item.fr, voice: clipVoice(voice), liaisons };
      found.set(`${line.voice}|${line.fr}`, { ...line, words: splitWords(item.fr) });
    }
  }
  return [...found.values()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(await liaisonLines()));
}

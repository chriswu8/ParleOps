// Reads the recordings' Transcript.txt and indexes it by sentence.

// "Comment allez-vous?" and "Comment allez-vous ?" are the same sentence.
// A question mark is kept because it changes the intonation.
export function normalizeFrench(text) {
  const isQuestion = /\?\s*$/.test(text);
  const words = text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^\p{L}\p{N}'-]+/gu, ' ')
    .trim();
  return isQuestion ? `${words} ?` : words;
}

// Returns a Map of normalized sentence -> { exercise, item, part }.
export function parseTranscript(source) {
  const index = new Map();
  let exercise = null;
  for (const line of source.split(/\r?\n/)) {
    const heading = line.match(/^EXERCISE (\d+)\.(\d+)/);
    if (heading) {
      exercise = `${heading[1].padStart(2, '0')}.${heading[2].padStart(2, '0')}`;
      continue;
    }
    const entry = line.match(/^(\d+)(?: (question|answer))?: (.+)$/);
    if (!entry || !exercise) continue;
    const [, item, part, text] = entry;
    const key = normalizeFrench(text);
    if (!index.has(key)) index.set(key, { exercise, item, part });
  }
  return index;
}

// The path the app uses, for example "audio/03.13/01-answer.mp3".
export function toAudioPath({ exercise, item, part }) {
  return `audio/${exercise}/${item}${part ? `-${part}` : ''}.mp3`;
}

// The matching file inside the Voice Recordings folder.
export function toSourcePath(audioPath) {
  const match = audioPath.match(/^audio\/((\d+)\.\d+)\/(\d+)(?:-(question|answer))?\.mp3$/);
  if (!match) throw new Error(`Unexpected audio path: ${audioPath}`);
  const [, exercise, chapter, item, part] = match;
  return `Chapter ${chapter}/Exercise ${exercise}/${item}${part ? ` ${part}` : ''}.mp3`;
}

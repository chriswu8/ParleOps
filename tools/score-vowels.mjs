// Tests the tu and tout scorer on real recordings.
// Usage: node tools/score-vowels.mjs <folder of WAV files>
// The files come from the test page at #/lab. Each name starts with the word that was
// said, as in tu-1.wav. A person should first check that each word was said well.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { measureVowel, nameVowel } from '../public/js/vowel.js';
import { adviceFor } from '../public/js/take.js';

function readWav(bytes) {
  const samples = new Float32Array((bytes.length - 44) / 2);
  for (let i = 0; i < samples.length; i += 1) samples[i] = bytes.readInt16LE(44 + i * 2) / 32768;
  return { samples, rate: bytes.readUInt32LE(24) };
}

const folder = process.argv[2];
if (!folder) throw new Error('Give the folder that holds the recordings.');
const { pairs } = JSON.parse(await readFile(new URL('../public/data/ear.json', import.meta.url), 'utf8'));
const vowels = new Map(pairs.flatMap(({ front, back }) => [[front.fr, 'front'], [back.fr, 'back']]));
const counts = { right: 0, wrong: 0, unclear: 0, 'not scored': 0 };
for (const name of (await readdir(folder)).filter((file) => file.endsWith('.wav')).sort()) {
  const expected = vowels.get(name.split('-')[0]);
  if (!expected) continue;
  const take = readWav(await readFile(join(folder, name)));
  const measured = measureVowel(take.samples, take.rate);
  const heard = nameVowel(measured);
  const result = adviceFor(take) ? 'not scored' : heard === 'unclear' ? heard : heard === expected ? 'right' : 'wrong';
  counts[result] += 1;
  console.log(`${name}: ${result} (${measured ? `${measured.front.toFixed(1)} dB` : 'no vowel found'})`);
}
console.log(Object.entries(counts).map(([name, count]) => `${count} ${name}`).join(', '));

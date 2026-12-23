// Measures the last vowel of sounds with the app's own code, for tools/make-ear.py.
// Reads a list of {rate, path} from standard input. Each file is raw 32-bit samples.
import { readFileSync } from 'node:fs';
import { measureVowel } from '../public/js/vowel.js';

const found = JSON.parse(readFileSync(0, 'utf8')).map(({ rate, path }) => {
  const bytes = readFileSync(path);
  return measureVowel(new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)), rate);
});
console.log(JSON.stringify(found));

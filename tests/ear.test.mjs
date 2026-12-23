import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { earSound, hardestPair, makeRound, ROUND } from '../public/js/ear-drill.js';
import { measureVowel, nameVowel } from '../public/js/vowel.js';

const { pairs } = JSON.parse(await readFile(new URL('../public/data/ear.json', import.meta.url), 'utf8'));

// Always the same numbers, so a failure can be repeated.
function numbers(seed) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

test('a round is balanced and the voice changes every time', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const round = makeRound(pairs, numbers(seed));
    assert.equal(round.length, ROUND);
    assert.equal(round.filter(({ side }) => side === 'front').length, ROUND / 2);
    assert.equal(new Set(round.map(({ pair }) => pair)).size, pairs.length);
    round.forEach(({ pair, voice }, i) => {
      assert.ok(pair.voices.includes(voice));
      assert.notEqual(voice, round[i - 1]?.voice);
      assert.notEqual(pair, round[i - 1]?.pair);
    });
  }
});

test('finds the pair that was missed most', () => {
  const answer = (pair, correct) => ({ question: { pair }, correct });
  assert.equal(hardestPair([answer(pairs[0], true)]), null);
  const missed = [answer(pairs[0], false), answer(pairs[1], false), answer(pairs[1], false)];
  assert.equal(hardestPair(missed), pairs[1]);
});

test('every word has a sound in at least two voices, and no sound is left over', async () => {
  const needed = pairs.flatMap(({ front, back, voices }) => {
    assert.ok(voices.length >= 2, front.fr);
    assert.equal(front.ipa.at(-1), 'y');
    assert.equal(back.ipa, front.ipa.replace(/y$/, 'u'));
    return voices.flatMap((voice) => [front, back].map((word) => earSound(voice, word).replace('ear/', '')));
  });
  assert.deepEqual(await readdir(new URL('../public/ear/', import.meta.url)).then((names) => names.sort()), needed.sort());
});

// A tone with a hum and one strong resonance, which is close enough to a vowel to test with.
function vowelWith(resonance, rate = 16000) {
  const samples = Float32Array.from({ length: rate * 0.4 }, (_, i) => {
    let sum = 0;
    for (let pitch = 120; pitch < 3500; pitch += 120) {
      const near = Math.exp(-(((pitch - resonance) / 150) ** 2)) + Math.exp(-(((pitch - 300) / 150) ** 2));
      sum += (near + 0.01) * Math.sin((2 * Math.PI * pitch * i) / rate);
    }
    return sum * 0.05;
  });
  return measureVowel(samples, rate);
}

test('tells a front vowel from a back one, and admits when it cannot', () => {
  assert.equal(nameVowel(vowelWith(2000)), 'front');
  assert.equal(nameVowel(vowelWith(850)), 'back');
  assert.equal(nameVowel(measureVowel(new Float32Array(16000), 16000)), 'unclear');
  assert.equal(nameVowel({ front: -2, seconds: 0.2 }), 'unclear');
});

test('no page links to the scorer test page', async () => {
  const folder = new URL('../public/js/', import.meta.url);
  for (const name of (await readdir(folder, { recursive: true })).filter((file) => file.endsWith('.js'))) {
    assert.ok(!(await readFile(new URL(name, folder), 'utf8')).includes("'#/lab"), name);
  }
});

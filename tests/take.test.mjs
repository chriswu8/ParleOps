import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adviceFor, gainFor, speechPart, toWav } from '../public/js/take.js';

const rate = 16000;
// Half a second of quiet room, one second of sound, half a second of quiet room.
function take({ loud, room = 0.0005 }) {
  const samples = Float32Array.from({ length: rate * 2 }, (_, i) => {
    const speaking = i >= rate / 2 && i < rate * 1.5;
    const wave = Math.sin((2 * Math.PI * 220 * i) / rate) * (speaking ? loud : room);
    return Math.max(-1, Math.min(1, wave));
  });
  return { samples, rate };
}

test('a clear take needs no advice', () => {
  assert.equal(adviceFor(take({ loud: 0.3 })), null);
});

test('says what to fix in a bad take', () => {
  assert.match(adviceFor(take({ loud: 0.0003, room: 0 })), /Nothing was heard/);
  assert.match(adviceFor(take({ loud: 0.003 })), /very quiet/);
  assert.match(adviceFor(take({ loud: 3 })), /too loud/);
  assert.match(adviceFor(take({ loud: 0.3, room: 0.1 })), /noise/);
  assert.match(adviceFor({ samples: new Float32Array(800), rate }), /very short/);
});

test('finds the speech between the silences', () => {
  const { start, end } = speechPart(take({ loud: 0.3 }));
  assert.ok(Math.abs(start - rate / 2) <= rate * 0.02);
  assert.ok(Math.abs(end - rate * 1.5) <= rate * 0.02);
});

test('makes a quiet take louder and never cuts the wave off', () => {
  const quiet = take({ loud: 0.02 });
  assert.ok(gainFor(quiet) > 4);
  assert.ok(gainFor(take({ loud: 0.9 })) <= 1.06);
  assert.equal(gainFor({ samples: new Float32Array(rate), rate }), 1);
});

test('writes a WAV file that says what is in it', () => {
  const view = new DataView(toWav({ samples: Float32Array.of(0, 0.5, -2), rate }));
  const text = (at) => String.fromCharCode(...new Uint8Array(view.buffer, at, 4));
  assert.deepEqual([text(0), text(8), text(36)], ['RIFF', 'WAVE', 'data']);
  assert.equal(view.getUint32(24, true), rate);
  assert.equal(view.getUint32(40, true), 6);
  assert.deepEqual([0, 1, 2].map((i) => view.getInt16(44 + i * 2, true)), [0, 16384, -32767]);
});

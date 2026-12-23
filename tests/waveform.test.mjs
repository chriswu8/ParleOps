import assert from 'node:assert/strict';
import { test } from 'node:test';
import { peaks } from '../public/js/waveform.js';

test('finds the loudest point of each slice and scales it', () => {
  assert.deepEqual(peaks([0.1, -0.2, 0.4, 0, 0, 0.1], 3), [0.5, 1, 0.25]);
});

test('copes with silence and very short sounds', () => {
  assert.deepEqual(peaks([0, 0, 0, 0], 2), [0, 0]);
  assert.equal(peaks([0.5], 4).length, 4);
});

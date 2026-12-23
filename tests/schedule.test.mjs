import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isDue, nextReview } from '../public/js/schedule.js';

test('a new card is due', () => {
  assert.ok(isDue(undefined, 100));
});

test('a card you know waits longer each time, up to 30 days', () => {
  let card;
  const waits = [];
  for (let round = 0; round < 6; round += 1) {
    card = nextReview(card, true, 100);
    waits.push(card.due - 100);
  }
  assert.deepEqual(waits, [1, 3, 7, 14, 30, 30]);
});

test('a card you miss is due again today and starts over', () => {
  const card = nextReview({ box: 4, due: 100 }, false, 100);
  assert.ok(isDue(card, 100));
  assert.equal(nextReview(card, true, 100).due, 101);
});

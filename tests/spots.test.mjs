import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findSpot, getSpot, saveSpot, scrollToSpot } from '../public/js/spots.js';

// A page of items, each 100 px tall, scrolled down by some distance.
function page({ count, scrolled = 0, start = 0, chosen = -1 }) {
  const items = Array.from({ length: count }, (_, index) => ({
    parentElement: { closest: () => null },
    classList: { contains: () => index === chosen },
    getBoundingClientRect: () => {
      const top = start + index * 100 - scrolled;
      return { top, bottom: top + 100 };
    },
  }));
  return { querySelectorAll: (selector) => (selector === '.line' && chosen < 0 ? [] : items) };
}

test('a step that was only opened has no spot', () => {
  assert.equal(findSpot(page({ count: 5 }), 0), null);
});

test('goes back to the same item when the page above it is shorter', () => {
  const spot = findSpot(page({ count: 9, start: 300, scrolled: 650 }), 650);
  assert.deepEqual(spot, { index: 3, top: -50, line: 0 });
  assert.equal(scrollToSpot(page({ count: 9, start: 200 }), spot), 550);
});

test('remembers the chosen line without any scrolling', () => {
  assert.equal(findSpot(page({ count: 5, chosen: 2 }), 0).line, 2);
});

test('opens at the top when the item is gone or nothing was saved', () => {
  assert.equal(scrollToSpot(page({ count: 2 }), { index: 7, top: 0 }), 0);
  assert.equal(scrollToSpot(page({ count: 2 }), undefined), 0);
});

test('keeps one spot for each step, and forgets it when asked', () => {
  saveSpot('unit-01', 'dialogue', { index: 4, top: 10, line: 4 });
  assert.equal(getSpot('unit-01', 'dialogue').index, 4);
  assert.equal(getSpot('unit-01', 'grammar'), undefined);
  saveSpot('unit-01', 'dialogue', null);
  assert.equal(getSpot('unit-01', 'dialogue'), undefined);
});

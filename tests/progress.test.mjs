import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasStarted, isUnitDone, nextStep } from '../public/js/progress.js';

const units = ['unit-01', 'unit-02', 'unit-03'].map((id) => ({ id, ready: true }));
const sections = ['dialogue', 'vocabulary'];
const next = (state) => {
  const { unit, sectionId } = nextStep(units, sections, state);
  return `${unit.id}/${sectionId}`;
};

test('starts at the first step of the first unit', () => {
  assert.equal(next({ done: {} }), 'unit-01/dialogue');
  assert.equal(hasStarted({ done: {} }), false);
});

test('goes back to the step the learner stopped at', () => {
  const place = { unitId: 'unit-02', sectionId: 'vocabulary' };
  assert.equal(next({ place, done: {} }), 'unit-02/vocabulary');
});

test('skips finished steps and moves on to the next unit', () => {
  const place = { unitId: 'unit-02', sectionId: 'dialogue' };
  assert.equal(next({ place, done: { 'unit-02': ['dialogue'] } }), 'unit-02/vocabulary');
  assert.equal(next({ place, done: { 'unit-02': sections } }), 'unit-03/dialogue');
});

test('comes back for a unit that was skipped', () => {
  const place = { unitId: 'unit-03', sectionId: 'dialogue' };
  assert.equal(next({ place, done: { 'unit-03': sections } }), 'unit-01/dialogue');
});

test('still has somewhere to go when everything is finished', () => {
  const done = Object.fromEntries(units.map(({ id }) => [id, sections]));
  const place = { unitId: 'unit-02', sectionId: 'vocabulary' };
  assert.equal(next({ place, done }), 'unit-02/dialogue');
  assert.equal(isUnitDone('unit-02', sections, { done }), true);
});

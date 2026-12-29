import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseInsights, exerciseKey } from '../src/domain/insights.ts';
import type { Workout } from '../src/domain/workout.ts';
const base: Workout = { id: 'a', date: '2026-12-28', exercise: 'Bench Press', sets: 3, reps: 10, weight: 40, notes: '' };
test('normalizes case and whitespace without merging distinct exercises', () => {
  assert.equal(exerciseKey(' Bench   PRESS '), 'bench press');
  assert.notEqual(exerciseKey('Incline Bench Press'), exerciseKey('Bench Press'));
});
test('aggregates dates, sets, volume and highest logged weight independently', () => {
  const next = { ...base, id: 'b', exercise: 'bench  press', sets: 2, reps: 5, weight: 55 };
  const old = { ...base, id: 'c', date: '2026-12-26', sets: 1, reps: 4, weight: 60 };
  const [result] = exerciseInsights([old, next, base]);
  assert.equal(result.key, 'bench press');
  assert.equal(result.entries, 3);
  assert.equal(result.days, 2);
  assert.equal(result.sets, 6);
  assert.equal(result.maxWeight, 60);
  assert.equal(result.volume, 1990);
  assert.equal(result.lastDate, base.date);
});
test('supports empty logs and unweighted exercise without an invented record', () => {
  assert.deepEqual(exerciseInsights([]), []);
  const [result] = exerciseInsights([{ ...base, exercise: 'Push-up', weight: 0 }]);
  assert.equal(result.maxWeight, 0);
  assert.equal(result.volume, 0);
});
test('orders exercise summaries by latest logged date and does not mutate inputs', () => {
  const old = { ...base, id: 'old', exercise: 'Row', date: '2026-12-20' };
  const list = [old, base];
  assert.deepEqual(exerciseInsights(list).map(x => x.name), ['Bench Press', 'Row']);
  assert.deepEqual(list, [old, base]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkout, parseWorkout, validDate, volume } from '../src/domain/workout.ts';

const draft = { date: '2026-12-27', exercise: ' Squat ', sets: 3, reps: 8, weight: 60, notes: '' };
test('normalizes a valid workout and calculates total volume', () => {
  const w = createWorkout(draft, 'a');
  assert.equal(w.exercise, 'Squat');
  assert.equal(volume(w), 1440);
});
test('rejects malformed dates and non-integer sets', () => {
  assert.equal(validDate('2026-02-30'), false);
  assert.equal(validDate('2024-02-29'), true);
  assert.equal(parseWorkout({ ...draft, id: 'a', sets: 1.5 }), null);
});
test('accepts bodyweight and rejects infinite or negative weights', () => {
  assert.equal(createWorkout({ ...draft, weight: 0 }, 'a').weight, 0);
  for (const weight of [-1, Infinity, NaN]) assert.throws(() => createWorkout({ ...draft, weight }, 'a'));
});
test('rejects blank exercises and oversized notes', () => {
  assert.throws(() => createWorkout({ ...draft, exercise: '  ' }, 'a'));
  assert.throws(() => createWorkout({ ...draft, notes: 'x'.repeat(241) }, 'a'));
});

test('repeating a workout creates an editable new-day draft without copying identity or notes', async () => {
  const { repeatWorkout } = await import('../src/domain/workout.ts');
  const original = { id: 'original', date: '2026-12-28', exercise: 'Deadlift', sets: 3, reps: 5, weight: 100, notes: 'Old note' };
  const repeated = repeatWorkout(original, '2026-12-29');
  assert.deepEqual(repeated, { date: '2026-12-29', exercise: 'Deadlift', sets: 3, reps: 5, weight: 100, notes: '' });
  repeated.weight = 105;
  assert.equal(original.weight, 100);
});
